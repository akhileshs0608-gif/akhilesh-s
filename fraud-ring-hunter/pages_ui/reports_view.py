"""
Investigation Reports View for Official SAR Dossier Export.
"""
import streamlit as st
from core.database import get_all_fraud_rings
from agent.tools import generate_investigation_report
from reporting.report_generator import create_fraud_report_pdf
from core.config import format_inr
from pages_ui.audio_narrator import render_page_audio_narrator

def render_reports():
    st.markdown("""
    <div style="margin-bottom: 20px;">
        <h2 style="margin: 0; font-weight: 700; color: #FFFFFF;">📄 Investigation Reports & SAR Export</h2>
        <p style="color: #94A3B8; margin-top: 4px;">
            Generate formal Suspicious Activity Reports (SAR) with complete forensic evidence chains and PDF export.
        </p>
    </div>
    """, unsafe_allow_html=True)

    # Multilingual AI Voice Narrator
    render_page_audio_narrator("reports", "Investigation Reports & SAR")


    all_rings = get_all_fraud_rings()
    ring_ids = [r["ring_id"] for r in all_rings]

    col1, col2 = st.columns([2, 2])
    default_idx = 0
    if "selected_ring_id" in st.session_state and st.session_state["selected_ring_id"] in ring_ids:
        default_idx = ring_ids.index(st.session_state["selected_ring_id"])

    with col1:
        chosen_ring = st.selectbox("Select Fraud Ring for SAR Dossier", ring_ids, index=default_idx)
    with col2:
        investigator_notes = st.text_input("Investigator Field Notes (Optional)", placeholder="e.g. Case escalated to Federal FIU / Banking Ombudsman")

    # Generate Report
    report_data = generate_investigation_report(chosen_ring)
    if report_data.get("status") != "success":
        st.error("Failed to load report data.")
        return

    # PDF generation button
    pdf_bytes = None
    try:
        pdf_bytes = create_fraud_report_pdf(chosen_ring, investigator_notes)
    except Exception as e:
        st.error(f"Error compiling PDF: {e}")

    # Action bar
    st.markdown("<div style='height: 10px;'></div>", unsafe_allow_html=True)
    b_col1, b_col2, b_col3 = st.columns([2, 2, 2])
    with b_col1:
        if pdf_bytes:
            st.download_button(
                label="📥 Download Official SAR Dossier (PDF)",
                data=pdf_bytes,
                file_name=f"SAR_Report_{chosen_ring}.pdf",
                mime="application/pdf",
                type="primary",
                use_container_width=True
            )

    # Dossier Document Preview
    st.markdown("<div style='height: 20px;'></div>", unsafe_allow_html=True)
    st.markdown("<h4 style='color: #F1F5F9;'>SAR Document Preview</h4>", unsafe_allow_html=True)

    tier_color = "#EF4444" if report_data["risk_tier"] == "CRITICAL" else "#F97316"
    inf = report_data.get("connected_infrastructure", {})

    st.markdown(f"""
    <div style="background: #131722; border: 1px solid #1E293B; border-radius: 8px; padding: 30px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
        <div style="border-bottom: 2px solid #334155; padding-bottom: 12px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: flex-end;">
            <div>
                <h3 style="margin: 0; color: #FFFFFF; letter-spacing: 0.5px;">SUSPICIOUS ACTIVITY REPORT (SAR)</h3>
                <p style="margin: 4px 0 0 0; color: #94A3B8; font-size: 0.9rem;">CONFIDENTIAL FORENSIC DOSSIER // FINANCIAL CRIMES ENFORCEMENT</p>
            </div>
            <div style="text-align: right;">
                <span style="background: {tier_color}22; color: {tier_color}; padding: 6px 14px; border-radius: 6px; font-weight: 800; font-size: 1rem;">
                    {report_data['risk_tier']} (SCORE: {report_data['risk_score']}/100)
                </span>
            </div>
        </div>

        <table style="width: 100%; margin-bottom: 20px; border-collapse: collapse;">
            <tr style="border-bottom: 1px solid #1E293B;">
                <td style="padding: 8px 0; color: #94A3B8; width: 25%;">Case Report ID:</td>
                <td style="padding: 8px 0; color: #FFFFFF;"><code>{report_data['report_id']}</code></td>
                <td style="padding: 8px 0; color: #94A3B8; width: 25%;">Syndicate Name:</td>
                <td style="padding: 8px 0; color: #FFFFFF;"><strong>{report_data['ring_name']}</strong></td>
            </tr>
            <tr style="border-bottom: 1px solid #1E293B;">
                <td style="padding: 8px 0; color: #94A3B8;">Topology Pattern:</td>
                <td style="padding: 8px 0; color: #FFFFFF;">{report_data['pattern_type']}</td>
                <td style="padding: 8px 0; color: #94A3B8;">Target Ring ID:</td>
                <td style="padding: 8px 0; color: #FFFFFF;"><code>{report_data['ring_id']}</code></td>
            </tr>
            <tr style="border-bottom: 1px solid #1E293B;">
                <td style="padding: 8px 0; color: #94A3B8;">Accounts Involved:</td>
                <td style="padding: 8px 0; color: #FFFFFF;"><strong>{report_data['accounts_involved']}</strong></td>
                <td style="padding: 8px 0; color: #94A3B8;">Suspicious Exposure:</td>
                <td style="padding: 8px 0; color: #EF4444; font-weight: 700;">{report_data['suspicious_amount_formatted']}</td>
            </tr>
        </table>

        <h4 style="color: #00D2FF; margin: 15px 0 8px 0;">Connected Infrastructure Fingerprint</h4>
        <ul style="color: #CBD5E1; margin-top: 4px;">
            <li><strong>Shared Physical Devices ({len(inf.get('devices', []))}):</strong> <code>{', '.join(inf.get('devices', [])[:4])}</code></li>
            <li><strong>Shared IP/Proxy Subnets ({len(inf.get('ip_addresses', []))}):</strong> <code>{', '.join(inf.get('ip_addresses', [])[:4])}</code></li>
            <li><strong>Channeled Merchants ({len(inf.get('merchants', []))}):</strong> <code>{', '.join(inf.get('merchants', [])[:3])}</code></li>
        </ul>

        <h4 style="color: #00D2FF; margin: 18px 0 8px 0;">Primary Forensic Evidence</h4>
    """, unsafe_allow_html=True)

    for ev in report_data.get("key_evidence", []):
        st.markdown(f"- ⚠️ **{ev}**")

    st.markdown(f"""
        <h4 style="color: #00D2FF; margin: 18px 0 8px 0;">AI Investigative Assessment</h4>
        <p style="color: #E2E8F0; line-height: 1.6; font-style: italic;">
            "{report_data['ai_assessment']}"
        </p>

        <h4 style="color: #00D2FF; margin: 18px 0 8px 0;">Recommended Enforcement Actions</h4>
        <p style="color: #E2E8F0; line-height: 1.6;">
            {report_data['recommended_action']}
        </p>
    """, unsafe_allow_html=True)

    if investigator_notes:
        st.markdown(f"""
        <h4 style="color: #F59E0B; margin: 18px 0 8px 0;">Investigator Field Notes</h4>
        <p style="color: #FDE68A;">{investigator_notes}</p>
        """, unsafe_allow_html=True)

    st.markdown("</div>", unsafe_allow_html=True)
