"""
PDF Report Generator using fpdf2 for Fintech Suspicious Activity Reports (SAR).
"""
import io
from fpdf import FPDF
from typing import Dict, Any, List
from datetime import datetime

from core.config import format_inr
from agent.tools import generate_investigation_report

class SARReportPDF(FPDF):
    """Custom PDF class for Fintech Fraud Investigation Dossiers."""

    def header(self):
        self.set_fill_color(14, 17, 23) # Dark Navy / Slate
        self.rect(0, 0, 210, 24, 'F')
        self.set_font('Helvetica', 'B', 13)
        self.set_text_color(255, 255, 255)
        self.set_xy(10, 5)
        self.cell(self.epw, 7, 'FRAUD RING HUNTER | FINTECH INTELLIGENCE DOSSIER', ln=1, align='L')
        self.set_font('Helvetica', 'I', 8)
        self.set_text_color(156, 163, 175)
        self.set_xy(10, 13)
        self.cell(self.epw, 5, 'CONFIDENTIAL // LAW ENFORCEMENT & COMPLIANCE SAR BRIEFING', ln=1, align='L')
        self.set_y(28)

    def footer(self):
        self.set_y(-15)
        self.set_font('Helvetica', 'I', 8)
        self.set_text_color(107, 114, 128)
        self.cell(self.epw, 10, f'Page {self.page_no()} | Generated on {datetime.now().strftime("%Y-%m-%d %H:%M:%S")} | Anti-Fraud Division', align='C')

def create_fraud_report_pdf(ring_id: str, investigator_notes: str = "") -> bytes:
    """
    Generate professional PDF bytes for a fraud ring.
    """
    report_data = generate_investigation_report(ring_id)
    if report_data.get("status") != "success":
        raise ValueError(f"Ring {ring_id} not found.")

    pdf = SARReportPDF(orientation='P', unit='mm', format='A4')
    pdf.set_margins(12, 28, 12)
    pdf.add_page()
    pdf.set_auto_page_break(auto=True, margin=18)

    epw = pdf.epw

    # 1. Report Title & Meta
    pdf.set_font('Helvetica', 'B', 16)
    pdf.set_text_color(17, 24, 39)
    pdf.cell(epw, 9, f"FRAUD INVESTIGATION REPORT: {ring_id}", ln=1)

    pdf.set_font('Helvetica', '', 9)
    pdf.set_text_color(75, 85, 99)
    pdf.cell(epw, 5, f"Syndicate Name: {report_data['ring_name']}  |  Topology: {report_data['pattern_type']}", ln=1)
    pdf.cell(epw, 5, f"Report ID: {report_data['report_id']}  |  Classification: STRICTLY CONFIDENTIAL", ln=1)
    pdf.ln(3)

    # 2. Risk Badge & Executive Metrics Box
    risk_score = report_data['risk_score']
    risk_tier = report_data['risk_tier']

    if risk_tier == 'CRITICAL':
        pdf.set_fill_color(254, 226, 226)
        pdf.set_text_color(185, 28, 28)
    elif risk_tier == 'HIGH':
        pdf.set_fill_color(255, 237, 213)
        pdf.set_text_color(194, 65, 12)
    else:
        pdf.set_fill_color(254, 243, 199)
        pdf.set_text_color(180, 83, 9)

    pdf.set_font('Helvetica', 'B', 11)
    pdf.cell(epw, 8, f"  RISK ASSESSMENT: {risk_tier} (SCORE: {risk_score}/100)", ln=1, fill=True)
    pdf.ln(3)

    # Metrics Table
    pdf.set_font('Helvetica', 'B', 8)
    pdf.set_text_color(31, 41, 55)
    pdf.set_fill_color(243, 244, 246)

    col_w = epw / 4.0
    pdf.cell(col_w, 7, "Accounts Involved", 1, 0, 'C', True)
    pdf.cell(col_w, 7, "Txns Analyzed", 1, 0, 'C', True)
    pdf.cell(col_w, 7, "Suspicious Txns", 1, 0, 'C', True)
    pdf.cell(col_w, 7, "Suspicious Volume", 1, 1, 'C', True)

    pdf.set_font('Helvetica', '', 9)
    susp_amt_clean = report_data['suspicious_amount_formatted'].replace('₹', 'INR ')
    pdf.cell(col_w, 7, str(report_data['accounts_involved']), 1, 0, 'C')
    pdf.cell(col_w, 7, str(report_data['transactions_analyzed']), 1, 0, 'C')
    pdf.cell(col_w, 7, str(report_data['suspicious_transactions']), 1, 0, 'C')
    pdf.cell(col_w, 7, susp_amt_clean, 1, 1, 'C')
    pdf.ln(4)

    # 3. Connected Infrastructure
    pdf.set_font('Helvetica', 'B', 11)
    pdf.set_text_color(17, 24, 39)
    pdf.cell(epw, 7, "CONNECTED INFRASTRUCTURE FINGERPRINT", ln=1)
    
    inf = report_data.get("connected_infrastructure", {})
    pdf.set_font('Helvetica', '', 9)
    pdf.set_text_color(55, 65, 81)

    dev_str = ", ".join(inf.get("devices", [])[:4]) or "None"
    ip_str = ", ".join(inf.get("ip_addresses", [])[:4]) or "None"
    merch_str = ", ".join(inf.get("merchants", [])[:3]) or "None"

    pdf.multi_cell(epw, 5, f"- Shared Hardware Devices ({len(inf.get('devices', []))}): {dev_str}")
    pdf.multi_cell(epw, 5, f"- Shared Network IPs ({len(inf.get('ip_addresses', []))}): {ip_str}")
    pdf.multi_cell(epw, 5, f"- Collusive Merchants ({len(inf.get('merchants', []))}): {merch_str}")
    pdf.ln(3)

    # 4. Key Evidence
    pdf.set_font('Helvetica', 'B', 11)
    pdf.set_text_color(17, 24, 39)
    pdf.cell(epw, 7, "PRIMARY FORENSIC EVIDENCE", ln=1)

    pdf.set_font('Helvetica', '', 9)
    pdf.set_text_color(55, 65, 81)
    for ev in report_data.get("key_evidence", []):
        clean_ev = ev.replace('₹', 'INR ')
        pdf.multi_cell(epw, 5, f"[X] {clean_ev}")
    pdf.ln(3)

    # 5. AI Assessment & Conclusion
    pdf.set_font('Helvetica', 'B', 11)
    pdf.set_text_color(17, 24, 39)
    pdf.cell(epw, 7, "AI INVESTIGATION ASSESSMENT", ln=1)

    pdf.set_font('Helvetica', 'I', 9)
    pdf.set_text_color(31, 41, 55)
    clean_ai = report_data.get("ai_assessment", "").replace('₹', 'INR ')
    pdf.multi_cell(epw, 5, clean_ai)
    pdf.ln(3)

    # 6. Recommended Action
    pdf.set_font('Helvetica', 'B', 11)
    pdf.set_text_color(17, 24, 39)
    pdf.cell(epw, 7, "RECOMMENDED COMPLIANCE ACTIONS", ln=1)

    pdf.set_font('Helvetica', '', 9)
    pdf.set_text_color(55, 65, 81)
    pdf.multi_cell(epw, 5, report_data.get("recommended_action", ""))
    pdf.ln(3)

    # 7. Investigator Notes if any
    if investigator_notes:
        pdf.set_font('Helvetica', 'B', 11)
        pdf.set_text_color(17, 24, 39)
        pdf.cell(epw, 7, "INVESTIGATOR FIELD NOTES", ln=1)
        pdf.set_font('Helvetica', '', 9)
        pdf.set_text_color(55, 65, 81)
        pdf.multi_cell(epw, 5, investigator_notes)
        pdf.ln(3)

    # 8. Sign-off block
    pdf.ln(4)
    pdf.set_font('Helvetica', 'B', 8)
    pdf.cell(epw / 2, 5, "Investigator Signature: ______________________", 0, 0, 'L')
    pdf.cell(epw / 2, 5, "Compliance Officer: ______________________", 0, 1, 'R')

    return bytes(pdf.output())
