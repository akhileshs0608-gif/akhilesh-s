"""
Fraud Ring Explorer View for In-Depth Syndicate Investigation.
"""
import streamlit as st
import pandas as pd
import json

from core.database import get_all_fraud_rings, get_ring_by_id, get_connection
from core.config import format_inr, get_risk_tier
from scoring.risk_scorer import FraudRingScorer
from pages_ui.audio_narrator import render_page_audio_narrator

def render_fraud_ring_explorer(set_page_callback=None):
    st.markdown("""
    <div style="margin-bottom: 20px;">
        <h2 style="margin: 0; font-weight: 700; color: #FFFFFF;">🕵️ Fraud Ring Explorer</h2>
        <p style="color: #94A3B8; margin-top: 4px;">
            Catalog of coordinated entity rings detected via graph clustering, shared device farms, and temporal velocity.
        </p>
    </div>
    """, unsafe_allow_html=True)

    # Multilingual AI Voice Narrator
    render_page_audio_narrator("ring_explorer", "Fraud Ring Explorer")


    all_rings = get_all_fraud_rings()
    if not all_rings:
        st.warning("No fraud rings detected in the current dataset.")
        return

    # 1. Summary Cards
    s1, s2, s3, s4 = st.columns(4)
    with s1:
        st.metric("Total Rings Detected", len(all_rings))
    with s2:
        crit_count = sum(1 for r in all_rings if r["risk_tier"] == "CRITICAL")
        st.metric("Critical Rings", crit_count)
    with s3:
        high_count = sum(1 for r in all_rings if r["risk_tier"] == "HIGH")
        st.metric("High-Risk Rings", high_count)
    with s4:
        total_susp = sum(r["suspicious_amount"] for r in all_rings)
        st.metric("Total Suspicious Exposure", format_inr(total_susp))

    st.markdown("<div style='height: 10px;'></div>", unsafe_allow_html=True)

    # 2. Main Directory Table
    ring_table_data = []
    for r in all_rings:
        tier_badge = f"🔴 {r['risk_tier']}" if r['risk_tier'] == "CRITICAL" else (f"🟠 {r['risk_tier']}" if r['risk_tier'] == "HIGH" else f"🟡 {r['risk_tier']}")
        ring_table_data.append({
            "Ring ID": r["ring_id"],
            "Syndicate Name": r["name"],
            "Pattern Topology": r["pattern_type"],
            "Accounts": r["member_count"],
            "Risk Score": f"{r['risk_score']}/100",
            "Risk Tier": tier_badge,
            "Suspicious Amount": format_inr(r["suspicious_amount"]),
            "Shared Devs": r["shared_devices"],
            "Shared IPs": r["shared_ips"],
            "Status": r["status"]
        })

    table_df = pd.DataFrame(ring_table_data)
    st.dataframe(table_df, use_container_width=True, hide_index=True, height=280)

    # 3. Dedicated Deep-Dive Ring Dossier
    st.markdown("<div style='height: 20px;'></div>", unsafe_allow_html=True)
    st.markdown("<h3 style='color: #F1F5F9;'>🔎 Detailed Ring Forensics & Evidence</h3>", unsafe_allow_html=True)

    # Select ring
    ring_ids = [r["ring_id"] for r in all_rings]
    default_index = 0
    if "selected_ring_id" in st.session_state and st.session_state["selected_ring_id"] in ring_ids:
        default_index = ring_ids.index(st.session_state["selected_ring_id"])

    selected_ring_id = st.selectbox("Select Fraud Ring to Inspect", ring_ids, index=default_index)
    ring_details = get_ring_by_id(selected_ring_id)

    if not ring_details:
        st.info("Select a ring above.")
        return

    # Update session state
    st.session_state["selected_ring_id"] = selected_ring_id

    # Compute live granular score breakdown
    score_details = FraudRingScorer.calculate_for_ring_id(selected_ring_id)

    # Risk Meter & Header
    rc1, rc2 = st.columns([2, 1.2])
    with rc1:
        tier_color = "#EF4444" if ring_details["risk_tier"] == "CRITICAL" else ("#F97316" if ring_details["risk_tier"] == "HIGH" else "#F59E0B")
        st.markdown(f"""
        <div style="background: #131722; border: 1px solid #1E293B; border-radius: 8px; padding: 20px;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <h3 style="margin: 0; color: #FFFFFF;">{ring_details['name']} (<code>{selected_ring_id}</code>)</h3>
                    <p style="margin: 4px 0 0 0; color: #94A3B8;">Pattern: <strong>{ring_details['pattern_type']}</strong> | Status: <span style="color: #00D2FF;">{ring_details['status']}</span></p>
                </div>
                <div style="text-align: right;">
                    <span style="background: {tier_color}22; color: {tier_color}; font-size: 1.1rem; padding: 6px 14px; border-radius: 6px; font-weight: 800;">
                        {ring_details['risk_tier']}
                    </span>
                </div>
            </div>
            <div style="margin-top: 15px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                    <span style="font-weight: 600; color: #CBD5E1;">FRAUD RING RISK SCORE</span>
                    <span style="font-weight: 800; color: {tier_color}; font-size: 1.2rem;">{score_details['total_score']} / 100</span>
                </div>
                <div style="font-family: monospace; font-size: 1.3rem; color: {tier_color}; letter-spacing: 2px;">
                    {score_details['ascii_bar']}
                </div>
            </div>
        </div>
        """, unsafe_allow_html=True)

    with rc2:
        st.markdown(f"""
        <div style="background: #131722; border: 1px solid #1E293B; border-radius: 8px; padding: 20px;">
            <h5 style="margin: 0 0 10px 0; color: #00D2FF;">Ring Infrastructure</h5>
            <p style="margin: 4px 0;"><strong>Member Accounts:</strong> {ring_details['member_count']}</p>
            <p style="margin: 4px 0;"><strong>Shared Devices:</strong> {ring_details['shared_devices']}</p>
            <p style="margin: 4px 0;"><strong>Shared IP Subnets:</strong> {ring_details['shared_ips']}</p>
            <p style="margin: 4px 0;"><strong>Suspicious Volume:</strong> <span style="color: #EF4444; font-weight: 700;">{format_inr(ring_details['suspicious_amount'])}</span></p>
            <div style="margin-top: 15px; display: flex; gap: 10px;">
        """, unsafe_allow_html=True)
        
        btn_col1, btn_col2 = st.columns(2)
        with btn_col1:
            if st.button("Graph 🕸️", use_container_width=True):
                if set_page_callback:
                    set_page_callback("🕸️ Graph Investigation")
                st.rerun()
        with btn_col2:
            if st.button("AI Agent 🤖", use_container_width=True):
                if set_page_callback:
                    set_page_callback("🤖 AI Investigator")
                st.rerun()

        st.markdown("</div></div>", unsafe_allow_html=True)

    # 4. Explainable AI: View Evidence
    st.markdown("<div style='height: 15px;'></div>", unsafe_allow_html=True)
    with st.expander("🔎 WHY THIS RING IS SUSPICIOUS (Explainable AI Attribution)", expanded=True):
        st.markdown("##### Forensic Factor Breakdown")
        
        # Breakdown columns
        bd = score_details.get("breakdown", {})
        bc1, bc2, bc3, bc4 = st.columns(4)
        with bc1:
            st.metric("Shared Device Score", f"+{bd.get('shared_device', 0):.0f} / 25")
            st.metric("Shared IP Score", f"+{bd.get('shared_ip', 0):.0f} / 20")
        with bc2:
            st.metric("Amount Similarity", f"+{bd.get('similar_amount', 0):.0f} / 15")
            st.metric("Rapid Burst Score", f"+{bd.get('rapid_transactions', 0):.0f} / 15")
        with bc3:
            st.metric("Merchant Collusion", f"+{bd.get('unusual_merchant', 0):.0f} / 10")
            st.metric("Geographic Anomaly", f"+{bd.get('geographic_anomaly', 0):.0f} / 10")
        with bc4:
            st.metric("Historical Signal", f"+{bd.get('historical_signal', 0):.0f} / 5")
            st.metric("Total Risk", f"{score_details['total_score']:.0f} / 100")

        st.markdown("<div style='height: 10px;'></div>", unsafe_allow_html=True)
        st.markdown("##### Evidence Checklist")
        for ev in score_details.get("evidence", []):
            st.markdown(f"- ✓ **{ev}**")

    # 5. Member Accounts Table
    with st.expander("👥 Member Accounts Dossier", expanded=False):
        conn = get_connection()
        try:
            members_df = pd.read_sql_query("""
                SELECT c.customer_id as "Customer ID", 
                       c.name as "Account Name", 
                       c.registered_city as "City", 
                       c.account_age_days as "Account Age (Days)", 
                       c.risk_score as "Risk Score", 
                       c.risk_tier as "Risk Tier",
                       m.role_in_ring as "Syndicate Role"
                FROM ring_members m
                JOIN customers c ON m.customer_id = c.customer_id
                WHERE m.ring_id = ?
            """, conn, params=[selected_ring_id])
            st.dataframe(members_df, use_container_width=True, hide_index=True)
        finally:
            conn.close()
