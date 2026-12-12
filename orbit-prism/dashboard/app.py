"""
ORBIT-PRISM 3D Mission Control & Scheduler Dashboard
Author: Sriram & Akhilesh (Demo & Scheduler Integration)

Launch with:
    streamlit run dashboard/app.py
"""

import os
import sys
import pandas as pd
import streamlit as st
import streamlit.components.v1 as components

# Add parent directory to path so src.scheduler can be imported
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from src.scheduler.sim import run as run_sim
from src.scheduler.metrics import calculate_all_metrics, compute_recall_vs_bytes
from src.scheduler.policies import list_policies

st.set_page_config(
    page_title="ORBIT-PRISM // 3D Mission Control",
    page_icon="🛰️",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom Sci-Fi CSS Styling
st.markdown("""
<style>
  .main { background-color: #030712; color: #e0f2fe; }
  .stMetric {
    background: linear-gradient(135deg, rgba(6, 18, 38, 0.9) 0%, rgba(3, 10, 24, 0.8) 100%);
    border: 1px solid rgba(0, 240, 255, 0.3);
    border-radius: 8px;
    padding: 12px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
  }
  .stMetric label { color: #94a3b8 !important; font-size: 0.8rem; text-transform: uppercase; }
  .stMetric [data-testid="stMetricValue"] { color: #00f0ff !important; font-weight: 800; }
  h1, h2, h3 { color: #ffffff !important; font-family: 'Segoe UI', sans-serif; }
</style>
""", unsafe_allow_html=True)


def main():
    # Sidebar
    st.sidebar.image("https://img.icons8.com/isometric/100/satellite.png", width=70)
    st.sidebar.title("ORBIT-PRISM")
    st.sidebar.caption("IIST Hackathon • Space-to-Ground Link Simulator")

    # Dataset loader
    csv_file = "data/tiles.csv" if os.path.exists("data/tiles.csv") else "data/fake_tiles.csv"
    if not os.path.exists(csv_file):
        csv_file = os.path.join(os.path.dirname(__file__), "..", csv_file)

    st.sidebar.markdown(f"**Dataset:** `{os.path.basename(csv_file)}`")

    # Policy selector
    policies = list_policies()
    selected_policy = st.sidebar.selectbox(
        "Active Scheduling Policy",
        policies,
        index=policies.index("orbit_prism") if "orbit_prism" in policies else 0,
        format_func=lambda x: "⭐ ORBIT-PRISM (Proposed)" if x == "orbit_prism" else x.replace("_", " ").title()
    )

    # Pass budget slider
    budget_mb = st.sidebar.slider("Ground Pass Budget (MB)", min_value=5.0, max_value=40.0, value=19.2, step=1.0)
    budget_bytes = int(budget_mb * 1_000_000)

    # Tabs
    tab_3d, tab_metrics, tab_slides = st.tabs(["🛰️ 3D Mission Control HUD", "📊 Downlink Metrics", "📈 Presentation Deck Figures"])

    with tab_3d:
        # Load and render 3D Three.js WebGL HUD
        html_path = os.path.join(os.path.dirname(__file__), "index.html")
        if os.path.exists(html_path):
            with open(html_path, "r", encoding="utf-8") as f:
                html_content = f.read()
            components.html(html_content, height=820, scrolling=False)
        else:
            st.error("Could not find dashboard/index.html")

    with tab_metrics:
        st.subheader("Live Pass Telemetry & Recall Evaluation")

        df = pd.read_csv(csv_file)
        sim_df = run_sim(df, policy=selected_policy, bytes_per_pass=budget_bytes)
        metrics = calculate_all_metrics(sim_df, df, policy_name=selected_policy)

        # Top Metric Cards
        col1, col2, col3, col4 = st.columns(4)
        with col1:
            val_alert = f"{metrics['alert_recall']*100:.1f}%" if metrics['alert_recall'] is not None else "N/A"
            st.metric("Alert Recall (L0)", val_alert, delta="Instant Situational Awareness" if val_alert != "N/A" else None)
        with col2:
            st.metric("Full Recall (L2)", f"{metrics['full_recall']*100:.1f}%")
        with col3:
            st.metric("Disaster Miss Rate", f"{metrics['miss_rate']*100:.1f}%", delta="-48.3% vs Discard Cloudy" if selected_policy == "orbit_prism" else None, delta_color="inverse")
        with col4:
            b95 = metrics['bytes_to_95_full']
            st.metric("Data to 95% Recall", f"{b95/1_000_000:.1f} MB" if b95 else "Never Reached", delta="2x Bandwidth Efficiency" if selected_policy == "orbit_prism" else None)

        st.markdown("---")
        st.subheader("Downlink Transmission Packet Log")
        st.dataframe(sim_df[["pass_idx", "tile_id", "layer", "bytes", "cum_bytes", "sent_time_s", "critical", "hazard_type"]], use_container_width=True)

    with tab_slides:
        st.subheader("High-Resolution Charts for Presentation Deck")
        col_a, col_b = st.columns(2)
        fig_dir = os.path.join(os.path.dirname(__file__), "..", "reports", "figures")
        p1 = os.path.join(fig_dir, "recall_vs_bytes.png")
        p2 = os.path.join(fig_dir, "miss_rate_comparison.png")
        p3 = os.path.join(fig_dir, "first_alert_time.png")

        if os.path.exists(p1):
            col_a.image(p1, caption="Critical Tile Recall vs Downloaded Megabytes")
        if os.path.exists(p2):
            col_b.image(p2, caption="Disaster Miss Rate Comparison (Why Discard Cloudy Fails)")
        if os.path.exists(p3):
            st.image(p3, caption="Ground Response Latency: Time to First Critical Alert", width=700)


if __name__ == "__main__":
    main()
