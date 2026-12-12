"""
AI Investigator View: Autonomous Case Forensics & Interactive Forensic Chatbot.
"""
import streamlit as st
from agent.investigator import FraudInvestigationAgent
from core.database import get_all_fraud_rings
from pages_ui.audio_narrator import render_page_audio_narrator

def render_ai_investigator():
    st.markdown("""
    <div style="margin-bottom: 20px;">
        <h2 style="margin: 0; font-weight: 700; color: #FFFFFF;">🤖 AI Investigator</h2>
        <p style="color: #94A3B8; margin-top: 4px;">
            Autonomous Generative AI fraud detective equipped with database, graph, and entity relationship tools.
        </p>
    </div>
    """, unsafe_allow_html=True)

    # Multilingual AI Voice Narrator
    render_page_audio_narrator("ai_investigator", "AI Investigator")


    agent = FraudInvestigationAgent()
    all_rings = get_all_fraud_rings()
    ring_ids = [r["ring_id"] for r in all_rings]

    # Two operational modes
    mode = st.radio(
        "Investigation Mode",
        ["Autonomous Ring Dossier", "Interactive Forensic Chat"],
        horizontal=True
    )

    # -------------------------------------------------------------
    # MODE 1: Autonomous Ring Dossier
    # -------------------------------------------------------------
    if mode == "Autonomous Ring Dossier":
        st.markdown("##### Select Syndicate for Autonomous Multi-Tool Forensics")

        col1, col2 = st.columns([2, 1.4])
        default_ring_idx = 0
        if "selected_ring_id" in st.session_state and st.session_state["selected_ring_id"] in ring_ids:
            default_ring_idx = ring_ids.index(st.session_state["selected_ring_id"])

        with col1:
            chosen_ring = st.selectbox("Target Fraud Ring", ring_ids, index=default_ring_idx, key="ai_target_ring")
        with col2:
            st.markdown("<div style='height: 28px;'></div>", unsafe_allow_html=True)
            launch = st.button("Run Autonomous Investigation ⚡", type="primary", use_container_width=True)

        if launch or ("last_ai_dossier_ring" in st.session_state and st.session_state["last_ai_dossier_ring"] == chosen_ring):
            st.session_state["last_ai_dossier_ring"] = chosen_ring
            
            with st.spinner(f"Agent interrogating graph database, evaluating devices and scoring risk for {chosen_ring}..."):
                res = agent.query(f"Investigate fraud ring {chosen_ring}", context_ring_id=chosen_ring)
            
            # Show tool calling trace
            with st.expander("🛠️ Tool Execution Trace (Autonomous Agent Audit)", expanded=False):
                for step in res.get("trace", []):
                    st.code(f"EXECUTE: {step.get('tool', 'step')} | ARGS: {step.get('args', {})}")
                st.caption(f"Reasoning Model: {res.get('model_used', 'Local Engine')}")

            # Render Formatted AI Report
            st.markdown(f"""
            <div style="background: #131722; border: 1px solid #1E293B; border-radius: 8px; padding: 25px; margin-top: 15px;">
            """, unsafe_allow_html=True)
            st.markdown(res["response"])
            st.markdown("</div>", unsafe_allow_html=True)

    # -------------------------------------------------------------
    # MODE 2: Interactive Forensic Chat
    # -------------------------------------------------------------
    else:
        st.markdown("##### Ask the AI Fraud Investigator Anything")
        st.caption("Ask natural questions about customers, shared devices, suspicious IPs, or financial loss.")

        # Quick Suggestion Chips
        st.markdown("**Quick Prompts:**")
        q_cols = st.columns(3)
        with q_cols[0]:
            if st.button("Why is customer C-1100 suspicious?"):
                st.session_state["chat_input_val"] = "Why is customer C-1100 suspicious?"
            if st.button("Which fraud ring has highest financial impact?"):
                st.session_state["chat_input_val"] = "Which fraud ring has the highest financial impact?"
        with q_cols[1]:
            if st.button("Show accounts connected to DEV-1092"):
                st.session_state["chat_input_val"] = "Show me all accounts connected to Device DEV-1092."
            if st.button("Why was FR-1031 classified high risk?"):
                st.session_state["chat_input_val"] = "Why was FR-1031 classified as high risk?"
        with q_cols[2]:
            if st.button("Find accounts sharing IP 103.45.12.88"):
                st.session_state["chat_input_val"] = "Find suspicious accounts sharing IP 103.45.12.88"
            if st.button("Generate report for FR-1029"):
                st.session_state["chat_input_val"] = "Generate an investigation report for FR-1029"

        # Chat history state
        if "messages" not in st.session_state:
            st.session_state.messages = [
                {"role": "assistant", "content": "Hello Investigator. I am ready to analyze transaction graphs, shared hardware fingerprints, and coordinated fraud syndicates. How can I assist your investigation today?"}
            ]

        # Display chat messages
        for message in st.session_state.messages:
            with st.chat_message(message["role"]):
                st.markdown(message["content"])

        # Chat input
        default_prompt = st.session_state.pop("chat_input_val", None)
        user_prompt = st.chat_input("Enter your forensic question...") or default_prompt

        if user_prompt:
            st.session_state.messages.append({"role": "user", "content": user_prompt})
            with st.chat_message("user"):
                st.markdown(user_prompt)

            with st.chat_message("assistant"):
                with st.spinner("Investigating network evidence..."):
                    res = agent.query(user_prompt)
                    st.markdown(res["response"])
                    if res.get("trace"):
                        with st.expander("Tool Calls Executed", expanded=False):
                            for t in res["trace"]:
                                st.write(t)

            st.session_state.messages.append({"role": "assistant", "content": res["response"]})
