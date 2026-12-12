"""
Analytics View for Macro Risk Intelligence and ML Model Forensics.
"""
import streamlit as st
import plotly.express as px
import plotly.graph_objects as go
import pandas as pd

from core.database import get_connection
from core.config import format_inr
from pages_ui.audio_narrator import render_page_audio_narrator

def render_analytics():
    st.markdown("""
    <div style="margin-bottom: 20px;">
        <h2 style="margin: 0; font-weight: 700; color: #FFFFFF;">📊 Risk Analytics & ML Insights</h2>
        <p style="color: #94A3B8; margin-top: 4px;">
            Macro statistical profiling, ML anomaly distribution, and topology risk metrics.
        </p>
    </div>
    """, unsafe_allow_html=True)

    # Multilingual AI Voice Narrator
    render_page_audio_narrator("analytics", "Risk Analytics & ML Insights")


    conn = get_connection()
    try:
        # Load sample data for charts
        txns_df = pd.read_sql_query("SELECT amount, transaction_status, payment_method, is_fraud_ring, anomaly_score, substr(timestamp, 12, 2) as hour FROM transactions LIMIT 8000", conn)
        rings_df = pd.read_sql_query("SELECT ring_id, pattern_type, member_count, risk_score, risk_tier, suspicious_amount, shared_devices, shared_ips FROM fraud_rings", conn)
        merch_df = pd.read_sql_query("""
            SELECT m.name, m.category, m.risk_score, 
                   COUNT(t.transaction_id) as txn_count,
                   SUM(t.amount) as volume,
                   SUM(CASE WHEN t.is_fraud_ring=1 THEN 1 ELSE 0 END) as ring_txns
            FROM merchants m
            JOIN transactions t ON m.merchant_id = t.merchant_id
            GROUP BY m.merchant_id
            ORDER BY ring_txns DESC, m.risk_score DESC
            LIMIT 15
        """, conn)
    finally:
        conn.close()

    # 1. Top Row: ML Anomaly Distribution & Community Size vs Risk
    c1, c2 = st.columns(2)

    with c1:
        st.markdown("<h4 style='color: #F1F5F9;'>ML Anomaly Score Distribution</h4>", unsafe_allow_html=True)
        fig_hist = px.histogram(
            txns_df,
            x="anomaly_score",
            color="is_fraud_ring",
            nbins=40,
            color_discrete_map={0: "#3B82F6", 1: "#EF4444"},
            labels={"is_fraud_ring": "Coordinated Ring", "anomaly_score": "Isolation Forest Score"},
            barmode="overlay",
            opacity=0.75
        )
        fig_hist.update_layout(
            paper_bgcolor="#131722",
            plot_bgcolor="#131722",
            font=dict(color="#CBD5E1"),
            legend=dict(orientation="h", yanchor="bottom", y=1.02, xanchor="right", x=1),
            margin=dict(l=20, r=20, t=30, b=20),
            height=320,
            xaxis=dict(gridcolor="#1E293B"),
            yaxis=dict(gridcolor="#1E293B")
        )
        st.plotly_chart(fig_hist, use_container_width=True)

    with c2:
        st.markdown("<h4 style='color: #F1F5F9;'>Ring Size vs Risk Score</h4>", unsafe_allow_html=True)
        fig_scatter = px.scatter(
            rings_df,
            x="member_count",
            y="risk_score",
            size="suspicious_amount",
            color="risk_tier",
            hover_name="ring_id",
            color_discrete_map={"CRITICAL": "#EF4444", "HIGH": "#F97316", "MEDIUM": "#F59E0B", "LOW": "#10B981"},
            labels={"member_count": "Connected Accounts in Ring", "risk_score": "Risk Score (0-100)"}
        )
        fig_scatter.update_layout(
            paper_bgcolor="#131722",
            plot_bgcolor="#131722",
            font=dict(color="#CBD5E1"),
            legend=dict(orientation="h", yanchor="bottom", y=1.02, xanchor="right", x=1),
            margin=dict(l=20, r=20, t=30, b=20),
            height=320,
            xaxis=dict(gridcolor="#1E293B"),
            yaxis=dict(gridcolor="#1E293B")
        )
        st.plotly_chart(fig_scatter, use_container_width=True)

    # 2. Bottom Row: Temporal Heatmap & High-Risk Merchants
    st.markdown("<div style='height: 15px;'></div>", unsafe_allow_html=True)
    c3, c4 = st.columns(2)

    with c3:
        st.markdown("<h4 style='color: #F1F5F9;'>Hourly Transaction Density</h4>", unsafe_allow_html=True)
        hourly_df = txns_df.groupby("hour").agg(
            total=("anomaly_score", "count"),
            suspicious=("is_fraud_ring", "sum")
        ).reset_index()

        fig_bar = go.Figure()
        fig_bar.add_trace(go.Bar(
            x=hourly_df["hour"],
            y=hourly_df["total"],
            name="Normal Traffic",
            marker_color="#334155"
        ))
        fig_bar.add_trace(go.Bar(
            x=hourly_df["hour"],
            y=hourly_df["suspicious"],
            name="Coordinated Burst",
            marker_color="#EF4444"
        ))
        fig_bar.update_layout(
            barmode="stack",
            paper_bgcolor="#131722",
            plot_bgcolor="#131722",
            font=dict(color="#CBD5E1"),
            legend=dict(orientation="h", yanchor="bottom", y=1.02, xanchor="right", x=1),
            margin=dict(l=20, r=20, t=30, b=20),
            height=320,
            xaxis=dict(title="Hour of Day (24h)", gridcolor="#1E293B"),
            yaxis=dict(gridcolor="#1E293B")
        )
        st.plotly_chart(fig_bar, use_container_width=True)

    with c4:
        st.markdown("<h4 style='color: #F1F5F9;'>Top Merchants Targeted by Syndicates</h4>", unsafe_allow_html=True)
        merch_display = merch_df.copy()
        merch_display["volume"] = merch_display["volume"].apply(format_inr)
        st.dataframe(
            merch_display.rename(columns={
                "name": "Merchant Name",
                "category": "Category",
                "risk_score": "Risk",
                "txn_count": "Total Txns",
                "volume": "Volume",
                "ring_txns": "Syndicate Txns"
            }),
            use_container_width=True,
            hide_index=True,
            height=300
        )
