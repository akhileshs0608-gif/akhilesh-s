"""
NetworkX Graph Builder for Heterogeneous Payment & Entity Networks.
Constructs nodes (Customer, Device, IP, Card, Merchant) and multi-relational edges.
"""
import networkx as nx
import pandas as pd
from typing import Dict, Any, List, Optional, Tuple

from core.database import get_connection
from core.config import ENTITY_COLORS, ENTITY_ICONS

class NetworkBuilder:
    """Constructs and queries the heterogeneous payment entity graph."""

    def __init__(self):
        self.G = nx.Graph()
        self._is_built = False

    def build_graph_from_db(self, limit_txns: int = 5000) -> nx.Graph:
        """
        Build NetworkX graph from database records.
        """
        conn = get_connection()
        try:
            self.G = nx.Graph()

            # 1. Fetch transactions (prioritizing suspicious and recent)
            txns_df = pd.read_sql_query(f"""
                SELECT transaction_id, customer_id, merchant_id, card_id, device_id, 
                       ip_address, amount, timestamp, location, is_fraud_ring, ring_id, anomaly_score
                FROM transactions
                ORDER BY (is_fraud_ring * 10 + anomaly_score) DESC, timestamp DESC
                LIMIT {limit_txns}
            """, conn)

            # 2. Fetch customer metadata
            cust_df = pd.read_sql_query("SELECT customer_id, name, risk_score, risk_tier, ring_id, registered_city FROM customers", conn)
            cust_meta = {r["customer_id"]: dict(r) for _, r in cust_df.iterrows()}

            # 3. Add Customer Nodes
            for cid in txns_df["customer_id"].unique():
                meta = cust_meta.get(cid, {})
                risk = meta.get("risk_score", 0.0)
                tier = meta.get("risk_tier", "LOW")
                r_id = meta.get("ring_id")
                
                color = ENTITY_COLORS["customer_high_risk"] if tier in ("HIGH", "CRITICAL") else ENTITY_COLORS["customer"]
                self.G.add_node(
                    cid,
                    entity_type="customer",
                    label=cid,
                    title=f"👤 {cid} ({meta.get('name', 'User')})<br>Risk: {risk}/100 ({tier})<br>Ring: {r_id or 'None'}",
                    risk_score=risk,
                    risk_tier=tier,
                    ring_id=r_id,
                    color=color,
                    size=16 if tier in ("HIGH", "CRITICAL") else 12
                )

            # 4. Add Device Nodes & Edges
            for did in txns_df["device_id"].unique():
                self.G.add_node(
                    did,
                    entity_type="device",
                    label=did,
                    title=f"📱 Device: {did}",
                    color=ENTITY_COLORS["device"],
                    size=14
                )

            # 5. Add IP Nodes & Edges
            for ip in txns_df["ip_address"].unique():
                self.G.add_node(
                    ip,
                    entity_type="ip",
                    label=ip,
                    title=f"🌐 IP Address: {ip}",
                    color=ENTITY_COLORS["ip"],
                    size=13
                )

            # 6. Add Card Nodes & Edges
            for card in txns_df["card_id"].unique():
                self.G.add_node(
                    card,
                    entity_type="card",
                    label=card,
                    title=f"💳 Card: {card}",
                    color=ENTITY_COLORS["card"],
                    size=12
                )

            # 7. Add Merchant Nodes
            for mid in txns_df["merchant_id"].unique():
                self.G.add_node(
                    mid,
                    entity_type="merchant",
                    label=mid,
                    title=f"🏪 Merchant: {mid}",
                    color=ENTITY_COLORS["merchant"],
                    size=16
                )

            # 8. Add Multi-relational Edges with weights
            for _, row in txns_df.iterrows():
                cid = row["customer_id"]
                did = row["device_id"]
                ip = row["ip_address"]
                card = row["card_id"]
                mid = row["merchant_id"]

                # Customer - Device
                if self.G.has_edge(cid, did):
                    self.G[cid][did]["weight"] += 1
                else:
                    self.G.add_edge(cid, did, relation="USES_DEVICE", weight=1, color="#F59E0B")

                # Customer - IP
                if self.G.has_edge(cid, ip):
                    self.G[cid][ip]["weight"] += 1
                else:
                    self.G.add_edge(cid, ip, relation="USES_IP", weight=1, color="#8B5CF6")

                # Customer - Card
                if self.G.has_edge(cid, card):
                    self.G[cid][card]["weight"] += 1
                else:
                    self.G.add_edge(cid, card, relation="USES_CARD", weight=1, color="#EAB308")

                # Customer - Merchant
                if self.G.has_edge(cid, mid):
                    self.G[cid][mid]["weight"] += 1
                    self.G[cid][mid]["total_amount"] += row["amount"]
                else:
                    self.G.add_edge(cid, mid, relation="TRANSACTS_WITH", weight=1, total_amount=row["amount"], color="#10B981")

            self._is_built = True
            return self.G
        finally:
            conn.close()

    def get_subgraph_for_ring(self, ring_id: str) -> nx.Graph:
        """Extract the exact connected subgraph for a specific fraud ring."""
        conn = get_connection()
        try:
            # Get member customer IDs
            members = conn.execute("SELECT customer_id FROM ring_members WHERE ring_id = ?", (ring_id,)).fetchall()
            member_ids = {m["customer_id"] for m in members}

            if not member_ids:
                return nx.Graph()

            # Ensure graph is built
            if not self._is_built or len(self.G) == 0:
                self.build_graph_from_db(limit_txns=6000)

            # Find all nodes directly connected to any of the ring members
            nodes_to_include = set(member_ids)
            for cid in member_ids:
                if cid in self.G:
                    for neighbor in self.G.neighbors(cid):
                        nodes_to_include.add(neighbor)

            subgraph = self.G.subgraph(nodes_to_include).copy()
            return subgraph
        finally:
            conn.close()

    def get_ego_network(self, node_id: str, radius: int = 1) -> nx.Graph:
        """Extract k-hop ego network around a specific node."""
        if not self._is_built or len(self.G) == 0:
            self.build_graph_from_db(limit_txns=5000)

        if node_id not in self.G:
            return nx.Graph()

        return nx.ego_graph(self.G, node_id, radius=radius)

    def find_shortest_collusion_path(self, source_id: str, target_id: str) -> Optional[List[Dict[str, Any]]]:
        """Find the shortest connection path between two suspect accounts."""
        if not self._is_built or len(self.G) == 0:
            self.build_graph_from_db(limit_txns=5000)

        if source_id not in self.G or target_id not in self.G:
            return None

        try:
            path = nx.shortest_path(self.G, source=source_id, target=target_id)
            path_details = []
            for node in path:
                attrs = self.G.nodes[node]
                path_details.append({
                    "node": node,
                    "type": attrs.get("entity_type", "unknown"),
                    "label": attrs.get("label", node),
                    "risk": attrs.get("risk_score", None)
                })
            return path_details
        except nx.NetworkXNoPath:
            return None
