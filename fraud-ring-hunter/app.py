"""
Fraud Ring Hunter — AI-Powered Coordinated Fraud Detection Platform.
Main Streamlit Application Entry Point.
"""
import streamlit as st
import os

from core.database import is_database_seeded, get_dashboard_kpis
from data.generator import generate_synthetic_dataset
from ml.anomaly_detector import AnomalyDetector
from pages_ui.dashboard_view import render_dashboard
from pages_ui.transaction_monitor_view import render_transaction_monitor
from pages_ui.fraud_ring_explorer_view import render_fraud_ring_explorer
from pages_ui.graph_investigation_view import render_graph_investigation
from pages_ui.ai_investigator_view import render_ai_investigator
from pages_ui.analytics_view import render_analytics
from pages_ui.reports_view import render_reports

# 1. Page Configuration
st.set_page_config(
    page_title="Fraud Ring Hunter | AI Fraud Intelligence",
    page_icon="🕸️",
    layout="wide",
    initial_sidebar_state="expanded"
)

# 2. Modern Fintech Dark Theme Styling
st.markdown("""
<style>
    /* Dark Backgrounds */
    .stApp {
        background-color: #0B0E14;
        color: #F8FAFC;
    }
    
    /* KPI Card Style */
    .kpi-card {
        background: #131722;
        border: 1px solid #1E293B;
        border-radius: 8px;
        padding: 16px 18px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
    }
    .kpi-title {
        color: #94A3B8;
        font-size: 0.78rem;
        font-weight: 700;
        letter-spacing: 0.8px;
        text-transform: uppercase;
    }
    .kpi-value {
        color: #FFFFFF;
        font-size: 1.7rem;
        font-weight: 800;
        margin: 6px 0 2px 0;
        letter-spacing: -0.5px;
    }
    .kpi-subtext {
        font-size: 0.8rem;
        color: #64748B;
        font-weight: 500;
    }

    /* Primary Accent Buttons */
    .stButton>button {
        border-radius: 6px;
        font-weight: 600;
        transition: all 0.2s ease;
    }
    .stButton>button:hover {
        border-color: #00D2FF;
        color: #00D2FF;
    }

    /* Sidebar Styling */
    section[data-testid="stSidebar"] {
        background-color: #0E121B !important;
        border-right: 1px solid #1E293B;
    }

    /* Hide unnecessary streamlit chrome */
    #MainMenu {visibility: hidden;}
    footer {visibility: hidden;}

    /* Invisible Audio Player (sound plays without visual player widget) */
    div[data-testid="stAudio"], div[data-testid="stAudio"] audio {
        position: fixed !important;
        left: -9999px !important;
        top: -9999px !important;
        width: 1px !important;
        height: 1px !important;
        opacity: 0 !important;
        pointer-events: none !important;
        visibility: hidden !important;
    }
</style>
""", unsafe_allow_html=True)

# 3. Database Initialization & Seeding on First Run
if not is_database_seeded():
    with st.spinner("Initializing SQLite database & generating 16,000+ synthetic transactions with 18 planted fraud rings..."):
        generate_synthetic_dataset(num_customers=2200, target_transactions=16000)
        st.toast("Fitting Isolation Forest ML anomaly detector...", icon="🧠")
        detector = AnomalyDetector()
        detector.update_database_anomaly_scores()
        st.success("Platform initialized successfully!")
        st.rerun()

# 4. Sidebar Branding & Navigation
with st.sidebar:
    st.markdown("""
    <div style="padding: 10px 0 20px 0;">
        <div style="display: flex; align-items: center; gap: 10px;">
            <span style="font-size: 1.8rem;">🕸️</span>
            <div>
                <h3 style="margin: 0; font-size: 1.25rem; font-weight: 800; color: #FFFFFF; letter-spacing: -0.3px;">
                    FRAUD RING HUNTER
                </h3>
                <span style="color: #10B981; font-size: 0.75rem; font-weight: 700;">● SYSTEM ACTIVE (LIVE)</span>
            </div>
        </div>
        <p style="margin-top: 8px; font-size: 0.82rem; color: #94A3B8;">
            AI-Powered Coordinated Syndicate Detection Platform
        </p>
    </div>
    """, unsafe_allow_html=True)

    PAGES = [
        "🏠 Dashboard",
        "🔍 Transaction Monitor",
        "🕵️ Fraud Ring Explorer",
        "🕸️ Graph Investigation",
        "🤖 AI Investigator",
        "📊 Analytics",
        "📄 Investigation Reports",
    ]

    # Handle cross-page navigation state
    if "current_page" not in st.session_state:
        st.session_state["current_page"] = "🏠 Dashboard"

    def on_page_change():
        st.session_state["current_page"] = st.session_state["page_selector"]

    current_idx = PAGES.index(st.session_state["current_page"]) if st.session_state["current_page"] in PAGES else 0
    selected_page = st.radio(
        "Navigation",
        PAGES,
        index=current_idx,
        key="page_selector",
        on_change=on_page_change
    )

    st.markdown("<hr style='border: 0; border-top: 1px solid #1E293B; margin: 25px 0 15px 0;'>", unsafe_allow_html=True)
    
    # Platform status widget
    kpis = get_dashboard_kpis()
    st.markdown(f"""
    <div style="font-size: 0.8rem; color: #94A3B8;">
        <div><strong>Txns Indexed:</strong> {kpis['total_transactions']:,}</div>
        <div><strong>Active Rings:</strong> {kpis['fraud_rings']} detected</div>
        <div><strong>ML Engine:</strong> Isolation Forest</div>
        <div><strong>Graph Engine:</strong> NetworkX 3.5</div>
        <div><strong>GenAI Model:</strong> Gemini 2.5 Flash / Heuristic</div>
    </div>
    """, unsafe_allow_html=True)

    st.markdown("<div style='height: 15px;'></div>", unsafe_allow_html=True)
    if st.button("🔄 Reset & Reseed Data", use_container_width=True):
        with st.spinner("Regenerating dataset and retraining ML models..."):
            generate_synthetic_dataset(num_customers=2200, target_transactions=16000)
            detector = AnomalyDetector()
            detector.update_database_anomaly_scores()
            st.toast("Database reset complete!", icon="✅")
            st.rerun()

def navigate_to(page_name: str):
    st.session_state["current_page"] = page_name

# 5. Page Router
active_page = st.session_state["current_page"]

if active_page == "🏠 Dashboard":
    render_dashboard(set_page_callback=navigate_to)
elif active_page == "🔍 Transaction Monitor":
    render_transaction_monitor()
elif active_page == "🕵️ Fraud Ring Explorer":
    render_fraud_ring_explorer(set_page_callback=navigate_to)
elif active_page == "🕸️ Graph Investigation":
    render_graph_investigation()
elif active_page == "🤖 AI Investigator":
    render_ai_investigator()
elif active_page == "📊 Analytics":
    render_analytics()
elif active_page == "📄 Investigation Reports":
    render_reports()
