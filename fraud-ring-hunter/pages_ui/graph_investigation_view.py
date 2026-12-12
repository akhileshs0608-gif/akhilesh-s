"""
Graph Investigation View: Interactive Multi-Entity Network Visualizer & Pathfinder.
"""
import streamlit as st
import streamlit.components.v1 as components
import pandas as pd
import networkx as nx

from graph.network_builder import NetworkBuilder
from graph.visualizer import render_pyvis_network, render_plotly_network
from core.database import get_all_fraud_rings, get_connection
from core.config import ENTITY_COLORS, format_inr
from agent.tools import get_customer_profile, get_related_accounts
from pages_ui.audio_narrator import render_page_audio_narrator

@st.cache_resource
def get_cached_network_builder():
    builder = NetworkBuilder()
    builder.build_graph_from_db(limit_txns=4000)
    return builder

def render_graph_investigation():
    st.markdown("""
    <div style="margin-bottom: 20px;">
        <h2 style="margin: 0; font-weight: 700; color: #FFFFFF;">🕸️ Graph Investigation</h2>
        <p style="color: #94A3B8; margin-top: 4px;">
            Interactive force-directed graph revealing hidden shared infrastructure, proxy hubs, and collusion chains.
        </p>
    </div>
    """, unsafe_allow_html=True)

    # Multilingual AI Voice Narrator
    render_page_audio_narrator("graph", "Graph Investigation")


    builder = get_cached_network_builder()
    all_rings = get_all_fraud_rings()
    ring_ids = [r["ring_id"] for r in all_rings]

    # Mode Selection Tabs
    tab_ring, tab_ego, tab_path = st.tabs([
        "🕸️ Fraud Ring Subgraph", 
        "👤 Customer Ego-Network", 
        "⚡ Collusion Path Finder"
    ])

    # -------------------------------------------------------------
    # TAB 1: Ring Subgraph
    # -------------------------------------------------------------
    with tab_ring:
        col1, col2, col3 = st.columns([2, 2, 1.5])
        default_ring_idx = 0
        if "selected_ring_id" in st.session_state and st.session_state["selected_ring_id"] in ring_ids:
            default_ring_idx = ring_ids.index(st.session_state["selected_ring_id"])

        with col1:
            chosen_ring = st.selectbox("Select Fraud Ring", ring_ids, index=default_ring_idx, key="graph_ring_sel")
        with col2:
            render_engine = st.radio("Rendering Engine", ["Interactive PyVis (Force)", "Fast Plotly 2D"], horizontal=True)
        with col3:
            enable_physics = st.checkbox("Live Physics Simulation", value=True)

        # Extract subgraph
        subgraph = builder.get_subgraph_for_ring(chosen_ring)
        
        # Ring legend bar
        st.markdown(f"""
        <div style="display: flex; gap: 15px; margin-bottom: 12px; font-size: 0.85rem; color: #CBD5E1;">
            <span>🔵 Customer</span>
            <span>🔴 High-Risk Customer</span>
            <span>🟠 Device</span>
            <span>🟣 IP Address</span>
            <span>🟡 Card</span>
            <span>🟢 Merchant</span>
            <span style="margin-left: auto; font-weight: 600;">Nodes: {len(subgraph.nodes())} | Edges: {len(subgraph.edges())}</span>
        </div>
        """, unsafe_allow_html=True)

        if len(subgraph) == 0:
            st.warning(f"No graph relationships found for ring {chosen_ring}.")
        else:
            if render_engine.startswith("Interactive PyVis"):
                html_str = render_pyvis_network(subgraph, height="600px", physics=enable_physics, dark_mode=True)
                components.html(html_str, height=620, scrolling=False)
            else:
                fig = render_plotly_network(subgraph, title=f"Coordinated Network: {chosen_ring}")
                st.plotly_chart(fig, use_container_width=True)

    # -------------------------------------------------------------
    # TAB 2: Customer Ego-Network
    # -------------------------------------------------------------
    with tab_ego:
        c1, c2 = st.columns([2, 1])
        with c1:
            target_cust = st.text_input("Enter Customer ID for Neighborhood Inspection", value="C-1100")
        with c2:
            radius = st.selectbox("Ego Radius (Hops)", [1, 2], index=0)

        if st.button("Inspect Customer Network 🔎"):
            ego_g = builder.get_ego_network(target_cust.strip().upper(), radius=radius)
            if len(ego_g) == 0:
                st.warning(f"Customer {target_cust} not located in graph.")
            else:
                st.success(f"Extracted {len(ego_g.nodes())} entities connected within {radius} hops of `{target_cust}`.")
                html_ego = render_pyvis_network(ego_g, height="550px", physics=True, dark_mode=True)
                components.html(html_ego, height=570)

    # -------------------------------------------------------------
    # TAB 3: Collusion Path Finder
    # -------------------------------------------------------------
    with tab_path:
        st.markdown("##### Discover Hidden Collusion Paths Between Seemingly Independent Accounts")
        st.caption("Traces the shortest connection chain (e.g. Account A → Shared Device → Account B)")

        pc1, pc2 = st.columns(2)
        with pc1:
            cust_a = st.text_input("Source Customer ID", value="C-1100")
        with pc2:
            cust_b = st.text_input("Target Customer ID", value="C-1101")

        if st.button("Trace Collusion Chain ⚡"):
            path = builder.find_shortest_collusion_path(cust_a.strip().upper(), cust_b.strip().upper())
            if not path:
                st.info(f"No direct collusion path discovered between `{cust_a}` and `{cust_b}` within analyzed transactions.")
            else:
                st.success(f"Chain Discovered! Length: {len(path) - 1} hops.")
                
                # Render step-by-step visual breadcrumb
                chain_html = ""
                for idx, step in enumerate(path):
                    node_id = step["node"]
                    ntype = step["type"]
                    chain_html += f"""
                    <div style="display: inline-block; background: #1E293B; border: 1px solid #334155; padding: 8px 14px; border-radius: 6px; margin: 4px;">
                        <span style="color: #94A3B8; font-size: 0.75rem;">{ntype.upper()}</span><br>
                        <strong><code>{node_id}</code></strong>
                    </div>
                    """
                    if idx < len(path) - 1:
                        chain_html += "<span style='font-size: 1.2rem; color: #EF4444; margin: 0 4px;'>➔</span>"
                
                st.markdown(f"<div style='margin: 15px 0;'>{chain_html}</div>", unsafe_allow_html=True)

    # -------------------------------------------------------------
    # Node Inspector Card
    # -------------------------------------------------------------
    st.markdown("<div style='height: 20px;'></div>", unsafe_allow_html=True)
    st.markdown("<h4 style='color: #F1F5F9;'>🔎 Entity Inspector</h4>", unsafe_allow_html=True)

    inspect_col1, inspect_col2 = st.columns([1.5, 2.5])
    with inspect_col1:
        inspect_id = st.text_input("Inspect Entity ID (Customer / Device / IP)", value="C-1100")
    
    with inspect_col2:
        if inspect_id.startswith("C-"):
            prof_res = get_customer_profile(inspect_id)
            if prof_res.get("status") == "success":
                prof = prof_res["profile"]
                rel = get_related_accounts(inspect_id)
                st.markdown(f"""
                <div style="background: #131722; border: 1px solid #1E293B; border-radius: 8px; padding: 16px;">
                    <h5 style="margin: 0 0 8px 0; color: #00D2FF;">CUSTOMER {inspect_id}</h5>
                    <p style="margin: 2px 0;"><strong>Name:</strong> {prof['name']} | <strong>City:</strong> {prof['registered_city']}</p>
                    <p style="margin: 2px 0;"><strong>Risk Score:</strong> <span style="color: #EF4444; font-weight: 700;">{prof['risk_score']} / 100 ({prof['risk_tier']})</span></p>
                    <p style="margin: 2px 0;"><strong>Devices:</strong> {prof['device_count']} | <strong>IP Addresses:</strong> {prof['ip_count']} | <strong>Cards:</strong> {prof['card_count']}</p>
                    <p style="margin: 2px 0;"><strong>Transactions:</strong> {prof['transaction_count']} ({prof['total_spent_formatted']})</p>
                    <p style="margin: 2px 0; color: #F59E0B;"><strong>Connected Suspicious Accounts:</strong> {rel.get('total_related_accounts', 0)} accounts</p>
                </div>
                """, unsafe_allow_html=True)
            else:
                st.info("Customer not found.")
        elif inspect_id.startswith("DEV-"):
            from agent.tools import get_device_connections
            d_res = get_device_connections(inspect_id)
            st.markdown(f"""
            <div style="background: #131722; border: 1px solid #1E293B; border-radius: 8px; padding: 16px;">
                <h5 style="margin: 0 0 8px 0; color: #F59E0B;">DEVICE {inspect_id}</h5>
                <p style="margin: 2px 0;"><strong>Accounts Linked:</strong> {d_res['connected_accounts_count']} accounts</p>
                <p style="margin: 2px 0;"><strong>Total Transactions:</strong> {d_res['total_transactions']}</p>
                <p style="margin: 2px 0;"><strong>Suspicious Sharing:</strong> {'⚠️ YES' if d_res['is_suspicious_sharing'] else 'Normal'}</p>
            </div>
            """, unsafe_allow_html=True)
        else:
            st.info("Enter a Customer (C-xxxx), Device (DEV-xxxx), or IP address above.")
