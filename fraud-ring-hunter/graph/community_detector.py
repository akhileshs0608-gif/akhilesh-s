"""
Graph Community Detection and Coordinated Ring Discovery.
Uses shared-infrastructure bipartite projection and connected component analysis.
"""
import networkx as nx
from typing import List, Dict, Any, Set
import pandas as pd
from core.database import get_connection

class CommunityDetector:
    """Discovers tightly coordinated clusters via shared infrastructure."""

    def __init__(self, network_builder):
        self.builder = network_builder

    def detect_candidate_rings(self, min_shared_entities: int = 1) -> List[Dict[str, Any]]:
        """
        Project graph on shared infrastructure (Devices, IPs, Cards) to find customer collusion communities.
        """
        conn = get_connection()
        try:
            # Query all (customer, entity) links
            links_df = pd.read_sql_query("""
                SELECT customer_id, device_id, ip_address, card_id
                FROM transactions
            """, conn)

            # Build Customer-Customer graph based on shared devices, IPs, cards
            collusion_G = nx.Graph()

            # 1. Shared Devices
            device_groups = links_df.groupby("device_id")["customer_id"].unique()
            for did, custs in device_groups.items():
                if len(custs) >= 2:
                    cust_list = list(custs)
                    for i in range(len(cust_list)):
                        for j in range(i + 1, len(cust_list)):
                            c1, c2 = cust_list[i], cust_list[j]
                            if collusion_G.has_edge(c1, c2):
                                collusion_G[c1][c2]["shared_devices"].add(did)
                                collusion_G[c1][c2]["weight"] += 2.0
                            else:
                                collusion_G.add_edge(c1, c2, shared_devices={did}, shared_ips=set(), shared_cards=set(), weight=2.0)

            # 2. Shared IPs
            ip_groups = links_df.groupby("ip_address")["customer_id"].unique()
            for ip, custs in ip_groups.items():
                if len(custs) >= 2:
                    cust_list = list(custs)
                    for i in range(len(cust_list)):
                        for j in range(i + 1, len(cust_list)):
                            c1, c2 = cust_list[i], cust_list[j]
                            if collusion_G.has_edge(c1, c2):
                                collusion_G[c1][c2]["shared_ips"].add(ip)
                                collusion_G[c1][c2]["weight"] += 1.5
                            else:
                                collusion_G.add_edge(c1, c2, shared_devices=set(), shared_ips={ip}, shared_cards=set(), weight=1.5)

            # 3. Shared Cards
            card_groups = links_df.groupby("card_id")["customer_id"].unique()
            for card, custs in card_groups.items():
                if len(custs) >= 2:
                    cust_list = list(custs)
                    for i in range(len(cust_list)):
                        for j in range(i + 1, len(cust_list)):
                            c1, c2 = cust_list[i], cust_list[j]
                            if collusion_G.has_edge(c1, c2):
                                collusion_G[c1][c2]["shared_cards"].add(card)
                                collusion_G[c1][c2]["weight"] += 3.0
                            else:
                                collusion_G.add_edge(c1, c2, shared_devices=set(), shared_ips=set(), shared_cards={card}, weight=3.0)

            # Extract connected components (potential rings)
            components = list(nx.connected_components(collusion_G))
            # Filter to components with at least 3 accounts or strong shared infrastructure
            rings = []
            for comp_idx, comp in enumerate(sorted(components, key=len, reverse=True)):
                if len(comp) < 3:
                    continue

                sub = collusion_G.subgraph(comp)
                all_shared_devs = set()
                all_shared_ips = set()
                all_shared_cards = set()

                for u, v, data in sub.edges(data=True):
                    all_shared_devs.update(data.get("shared_devices", set()))
                    all_shared_ips.update(data.get("shared_ips", set()))
                    all_shared_cards.update(data.get("shared_cards", set()))

                density = nx.density(sub)
                
                rings.append({
                    "cluster_index": comp_idx + 1,
                    "accounts": list(comp),
                    "account_count": len(comp),
                    "shared_devices_count": len(all_shared_devs),
                    "shared_ips_count": len(all_shared_ips),
                    "shared_cards_count": len(all_shared_cards),
                    "graph_density": round(float(density), 3),
                    "shared_devices": list(all_shared_devs),
                    "shared_ips": list(all_shared_ips),
                })

            return rings
        finally:
            conn.close()
