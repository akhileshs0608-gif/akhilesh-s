"""
Executive Dashboard View for Fraud Ring Hunter with AI Audio Voice Narration.
"""
import streamlit as st
import streamlit.components.v1 as components
import plotly.express as px
import plotly.graph_objects as go
import pandas as pd

from core.database import get_dashboard_kpis, get_recent_fraud_rings, get_connection
from core.config import format_inr, get_risk_tier
from pages_ui.audio_narrator import render_native_streamlit_audio_narrator

def render_dashboard(set_page_callback=None):
    st.markdown("""
    <div style="margin-bottom: 20px;">
        <h1 style="margin: 0; font-size: 2.2rem; font-weight: 800; color: #FFFFFF; letter-spacing: -0.5px;">
            FRAUD RING HUNTER
        </h1>
        <p style="margin-top: 4px; color: #94A3B8; font-size: 1.05rem;">
            AI-Powered Coordinated Fraud Intelligence & Graph Security Platform
        </p>
    </div>
    """, unsafe_allow_html=True)

    # 1. Fetch Global KPIs and Recent Rings
    kpis = get_dashboard_kpis()
    recent_rings = get_recent_fraud_rings(limit=6)

    # 2. Render Native Streamlit AI Executive Voice Narrator Widget
    render_native_streamlit_audio_narrator(kpis, recent_rings)

    st.markdown("<div style='height: 15px;'></div>", unsafe_allow_html=True)

    # 3. Section 1: Executive KPI Metrics
    st.markdown("<h4 style='color: #F1F5F9; margin-bottom: 12px;'>1. Executive KPI Metrics</h4>", unsafe_allow_html=True)

    c1, c2, c3, c4, c5 = st.columns(5)
    with c1:
        st.markdown(f"""
        <div class="kpi-card">
            <div class="kpi-title">TOTAL TRANSACTIONS</div>
            <div class="kpi-value">{kpis['total_transactions']:,}</div>
            <div class="kpi-subtext">✓ Active Live Stream</div>
        </div>
        """, unsafe_allow_html=True)

    with c2:
        st.markdown(f"""
        <div class="kpi-card" style="border-left: 4px solid #EF4444;">
            <div class="kpi-title">SUSPICIOUS TXNS</div>
            <div class="kpi-value" style="color: #EF4444;">{kpis['suspicious_transactions']:,}</div>
            <div class="kpi-subtext" style="color: #F87171;">⚠️ Anomaly Score &gt; 0.70</div>
        </div>
        """, unsafe_allow_html=True)

    with c3:
        st.markdown(f"""
        <div class="kpi-card" style="border-left: 4px solid #F59E0B;">
            <div class="kpi-title">FRAUD RINGS DETECTED</div>
            <div class="kpi-value" style="color: #F59E0B;">{kpis['fraud_rings']}</div>
            <div class="kpi-subtext">{kpis['critical_rings']} Critical | {kpis['high_risk_rings']} High</div>
        </div>
        """, unsafe_allow_html=True)

    with c4:
        st.markdown(f"""
        <div class="kpi-card" style="border-left: 4px solid #00D2FF;">
            <div class="kpi-title">SUSPICIOUS AMOUNT</div>
            <div class="kpi-value" style="color: #00D2FF;">{format_inr(kpis['suspicious_amount'])}</div>
            <div class="kpi-subtext">Total Vol: {format_inr(kpis['total_volume'])}</div>
        </div>
        """, unsafe_allow_html=True)

    with c5:
        st.markdown(f"""
        <div class="kpi-card" style="border-left: 4px solid #A855F7;">
            <div class="kpi-title">HIGH-RISK ACCOUNTS</div>
            <div class="kpi-value" style="color: #C084FC;">{kpis['high_risk_customers']}</div>
            <div class="kpi-subtext">{kpis['high_risk_merchants']} Collusive Merchants</div>
        </div>
        """, unsafe_allow_html=True)

    st.markdown("<div style='height: 25px;'></div>", unsafe_allow_html=True)

    # 4. Charts Row: Section 2 and Section 3
    ch1, ch2 = st.columns([3, 2])

    with ch1:
        st.markdown("<h4 style='color: #F1F5F9; margin-bottom: 8px;'>2. Fraud Activity Over Time</h4>", unsafe_allow_html=True)
        conn = get_connection()
        try:
            timeline_df = pd.read_sql_query("""
                SELECT substr(timestamp, 1, 13) || ':00' as hour_bucket,
                       COUNT(*) as total_txns,
                       SUM(CASE WHEN is_fraud_ring=1 OR anomaly_score > 0.7 THEN 1 ELSE 0 END) as susp_txns,
                       SUM(CASE WHEN is_fraud_ring=1 OR anomaly_score > 0.7 THEN amount ELSE 0 END) as susp_volume
                FROM transactions
                GROUP BY hour_bucket
                ORDER BY hour_bucket ASC
                LIMIT 48
            """, conn)
        finally:
            conn.close()

        if len(timeline_df) > 0:
            fig_time = go.Figure()
            fig_time.add_trace(go.Bar(
                x=timeline_df["hour_bucket"],
                y=timeline_df["total_txns"],
                name="Normal Transactions",
                marker_color="#334155",
                opacity=0.7
            ))
            fig_time.add_trace(go.Scatter(
                x=timeline_df["hour_bucket"],
                y=timeline_df["susp_txns"],
                name="Suspicious Burst Volume",
                mode="lines+markers",
                line=dict(color="#EF4444", width=3),
                marker=dict(size=6, color="#EF4444")
            ))
            fig_time.update_layout(
                paper_bgcolor="#131722",
                plot_bgcolor="#131722",
                margin=dict(l=30, r=20, t=30, b=30),
                legend=dict(orientation="h", yanchor="bottom", y=1.02, xanchor="right", x=1, font=dict(color="#CBD5E1")),
                font=dict(color="#94A3B8"),
                xaxis=dict(showgrid=False, tickfont=dict(size=10)),
                yaxis=dict(showgrid=True, gridcolor="#1E293B"),
                height=320
            )
            st.plotly_chart(fig_time, use_container_width=True)
        else:
            st.info("No timeline data found.")

    with ch2:
        st.markdown("<h4 style='color: #F1F5F9; margin-bottom: 8px;'>3. Ring Risk Distribution</h4>", unsafe_allow_html=True)
        conn = get_connection()
        try:
            dist_df = pd.read_sql_query("SELECT risk_tier, COUNT(*) as count FROM fraud_rings GROUP BY risk_tier", conn)
        finally:
            conn.close()

        if len(dist_df) > 0:
            color_map = {
                "CRITICAL": "#EF4444",
                "HIGH": "#F97316",
                "MEDIUM": "#F59E0B",
                "LOW": "#10B981"
            }
            fig_pie = px.pie(
                dist_df,
                values="count",
                names="risk_tier",
                hole=0.6,
                color="risk_tier",
                color_discrete_map=color_map
            )
            fig_pie.update_traces(textinfo="label+percent", textfont=dict(size=12, color="#FFFFFF"))
            fig_pie.update_layout(
                paper_bgcolor="#131722",
                plot_bgcolor="#131722",
                margin=dict(l=10, r=10, t=30, b=10),
                showlegend=False,
                font=dict(color="#CBD5E1"),
                height=320,
                annotations=[dict(text=f"{kpis['fraud_rings']}<br>Rings", x=0.5, y=0.5, font_size=18, font_color="#FFFFFF", showarrow=False)]
            )
            st.plotly_chart(fig_pie, use_container_width=True)
        else:
            st.info("No distribution data.")

    # 5. Section 4: Priority Coordinated Fraud Rings
    st.markdown("<div style='height: 25px;'></div>", unsafe_allow_html=True)
    st.markdown("<h4 style='color: #F1F5F9; margin-bottom: 12px;'>4. Priority Coordinated Fraud Rings</h4>", unsafe_allow_html=True)

    if recent_rings:
        for ring in recent_rings:
            tier_color = "#EF4444" if ring["risk_tier"] == "CRITICAL" else ("#F97316" if ring["risk_tier"] == "HIGH" else "#F59E0B")
            
            with st.container():
                rc1, rc2, rc3, rc4, rc5, rc6 = st.columns([1.2, 2.5, 1.2, 1.5, 1.2, 1.5])
                with rc1:
                    st.markdown(f"**`{ring['ring_id']}`**")
                with rc2:
                    st.markdown(f"**{ring['name']}**<br><span style='color: #94A3B8; font-size: 0.85rem;'>{ring['pattern_type']}</span>", unsafe_allow_html=True)
                with rc3:
                    st.markdown(f"<span style='background: {tier_color}22; color: {tier_color}; padding: 3px 8px; border-radius: 4px; font-weight: 700;'>{ring['risk_tier']}</span>", unsafe_allow_html=True)
                with rc4:
                    st.markdown(f"Risk: **{ring['risk_score']}/100**<br><span style='color: #94A3B8; font-size: 0.85rem;'>{ring['member_count']} Accounts</span>", unsafe_allow_html=True)
                with rc5:
                    st.markdown(f"**{format_inr(ring['suspicious_amount'])}**")
                with rc6:
                    if st.button("Investigate 🕵️", key=f"inv_{ring['ring_id']}"):
                        st.session_state["selected_ring_id"] = ring["ring_id"]
                        if set_page_callback:
                            set_page_callback("🤖 AI Investigator")
                        st.rerun()
                st.markdown("<hr style='margin: 6px 0; border: 0; border-top: 1px solid #1E293B;'>", unsafe_allow_html=True)

    # 6. Section 5: AI Investigation Assistant Banner
    st.markdown("<div style='height: 25px;'></div>", unsafe_allow_html=True)
    st.markdown("<h4 style='color: #F1F5F9; margin-bottom: 8px;'>5. AI Investigation Assistant</h4>", unsafe_allow_html=True)
    st.markdown("""
    <div style="background: linear-gradient(135deg, #1E2235 0%, #151A28 100%); border: 1px solid #2B354C; border-radius: 8px; padding: 20px; display: flex; justify-content: space-between; align-items: center;">
        <div>
            <h4 style="margin: 0; color: #00D2FF; font-size: 1.15rem;">🤖 Launch AI Investigation Assistant</h4>
            <p style="margin: 4px 0 0 0; color: #94A3B8; font-size: 0.95rem;">
                Run autonomous network forensics, interrogate shared device clusters, and generate court-ready SAR dossiers.
            </p>
        </div>
    </div>
    """, unsafe_allow_html=True)
