"""
Transaction Monitor View for Real-time Forensic Surveillance.
"""
import streamlit as st
import pandas as pd

from core.database import query_transactions, get_all_fraud_rings, get_connection
from core.config import format_inr
from ml.anomaly_detector import AnomalyDetector
from pages_ui.audio_narrator import render_page_audio_narrator

def render_transaction_monitor():
    st.markdown("""
    <div style="margin-bottom: 20px;">
        <h2 style="margin: 0; font-weight: 700; color: #FFFFFF;">🔍 Transaction Monitor</h2>
        <p style="color: #94A3B8; margin-top: 4px;">
            High-throughput payment surveillance stream with ML anomaly scoring & network collusion flags.
        </p>
    </div>
    """, unsafe_allow_html=True)

    # Multilingual AI Voice Narrator
    render_page_audio_narrator("txn_monitor", "Transaction Monitor")


    # Filter Bar
    all_rings = get_all_fraud_rings()
    ring_options = ["ALL"] + [r["ring_id"] for r in all_rings]

    col1, col2, col3, col4 = st.columns([2, 1.5, 1.5, 2.5])
    with col1:
        selected_ring = st.selectbox("Filter by Fraud Ring", ring_options, index=0)
    with col2:
        selected_status = st.selectbox("Status", ["ALL", "SUCCESS", "FAILED"])
    with col3:
        min_anomaly = st.slider("Min Anomaly Score", 0.0, 1.0, 0.0, 0.05)
    with col4:
        search_query = st.text_input("Search ID / Cust / Device / IP", placeholder="e.g. C-1100, DEV-1092, 103.45...")

    ring_param = None if selected_ring == "ALL" else selected_ring
    
    # Query database
    df = query_transactions(
        limit=150,
        ring_id=ring_param,
        status=selected_status,
        min_anomaly=min_anomaly,
        search=search_query.strip() if search_query else None
    )

    # Top summary chips
    sc1, sc2, sc3, sc4 = st.columns(4)
    with sc1:
        st.metric("Transactions Displayed", len(df))
    with sc2:
        high_anom_cnt = (df["anomaly_score"] >= 0.70).sum() if len(df) > 0 else 0
        st.metric("High Anomaly (>0.70)", high_anom_cnt)
    with sc3:
        ring_txn_cnt = (df["is_fraud_ring"] == 1).sum() if len(df) > 0 else 0
        st.metric("Linked to Fraud Rings", ring_txn_cnt)
    with sc4:
        sum_vol = df["amount"].sum() if len(df) > 0 else 0
        st.metric("Batch Volume", format_inr(sum_vol))

    st.markdown("<div style='height: 10px;'></div>", unsafe_allow_html=True)

    if len(df) == 0:
        st.warning("No transactions matched the specified criteria.")
        return

    # Prepare display table
    display_df = df.copy()
    display_df["amount_formatted"] = display_df["amount"].apply(format_inr)
    display_df["anomaly_display"] = display_df["anomaly_score"].apply(
        lambda s: f"🔴 {s:.2f}" if s >= 0.75 else (f"🟠 {s:.2f}" if s >= 0.50 else f"🟢 {s:.2f}")
    )
    display_df["ring_display"] = display_df["ring_id"].apply(lambda r: f"🕸️ {r}" if pd.notna(r) and r else "-")

    cols_to_show = [
        "transaction_id", "timestamp", "customer_id", "merchant_id", 
        "amount_formatted", "payment_method", "transaction_status", 
        "anomaly_display", "ring_display", "device_id", "ip_address"
    ]
    rename_dict = {
        "transaction_id": "Txn ID",
        "timestamp": "Timestamp",
        "customer_id": "Customer",
        "merchant_id": "Merchant",
        "amount_formatted": "Amount",
        "payment_method": "Method",
        "transaction_status": "Status",
        "anomaly_display": "Anomaly Score",
        "ring_display": "Fraud Ring",
        "device_id": "Device",
        "ip_address": "IP Address"
    }

    st.dataframe(
        display_df[cols_to_show].rename(columns=rename_dict),
        use_container_width=True,
        hide_index=True,
        height=400
    )

    # Forensic Inspection Drawer
    st.markdown("<div style='height: 15px;'></div>", unsafe_allow_html=True)
    st.markdown("<h4 style='color: #F1F5F9;'>🔬 Forensic Transaction Inspector</h4>", unsafe_allow_html=True)

    selected_txn_id = st.selectbox("Select Transaction to Inspect Forensic Factors", df["transaction_id"].tolist())
    if selected_txn_id:
        txn_row = df[df["transaction_id"] == selected_txn_id].iloc[0]
        
        ic1, ic2 = st.columns([1.5, 2.5])
        with ic1:
            st.markdown(f"""
            <div style="background: #131722; border: 1px solid #1E293B; border-radius: 8px; padding: 16px;">
                <h5 style="margin: 0 0 10px 0; color: #00D2FF;">Transaction Details</h5>
                <p style="margin: 4px 0;"><strong>ID:</strong> <code>{txn_row['transaction_id']}</code></p>
                <p style="margin: 4px 0;"><strong>Customer:</strong> <code>{txn_row['customer_id']}</code></p>
                <p style="margin: 4px 0;"><strong>Amount:</strong> {format_inr(txn_row['amount'])}</p>
                <p style="margin: 4px 0;"><strong>Merchant:</strong> <code>{txn_row['merchant_id']}</code></p>
                <p style="margin: 4px 0;"><strong>Device:</strong> <code>{txn_row['device_id']}</code></p>
                <p style="margin: 4px 0;"><strong>IP:</strong> <code>{txn_row['ip_address']}</code></p>
                <p style="margin: 4px 0;"><strong>Location:</strong> {txn_row['location']}</p>
                <p style="margin: 4px 0;"><strong>Ring Tag:</strong> {txn_row['ring_id'] or 'None'}</p>
            </div>
            """, unsafe_allow_html=True)

        with ic2:
            detector = AnomalyDetector()
            explanation = detector.explain_transaction_anomaly(txn_row)
            
            anom_val = txn_row['anomaly_score']
            badge_color = "#EF4444" if anom_val >= 0.70 else ("#F59E0B" if anom_val >= 0.40 else "#10B981")
            
            st.markdown(f"""
            <div style="background: #131722; border: 1px solid #1E293B; border-radius: 8px; padding: 16px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                    <h5 style="margin: 0; color: #FFFFFF;">Forensic Anomaly Attribution</h5>
                    <span style="background: {badge_color}22; color: {badge_color}; padding: 4px 10px; border-radius: 6px; font-weight: 700;">
                        Score: {anom_val:.2f} / 1.00
                    </span>
                </div>
                <div style="margin-bottom: 10px;">
                    <strong>Identified Risk Signals:</strong>
                </div>
            """, unsafe_allow_html=True)

            for factor in explanation["key_factors"]:
                st.markdown(f"- ⚠️ **{factor}**")

            st.markdown(f"""
                <div style="margin-top: 14px; padding-top: 8px; border-top: 1px solid #1E293B; font-size: 0.85rem; color: #94A3B8;">
                    Evaluated against account baseline and 15,000 peer payment trajectories.
                </div>
            </div>
            """, unsafe_allow_html=True)
