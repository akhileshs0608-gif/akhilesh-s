# -*- coding: utf-8 -*-
"""
MediSense AI Doctor - Sample Lab Report Generator
Generates realistic sample lab reports (PNG image and PDF) with deficiencies
(Vitamin D deficiency, Iron deficiency anemia, Borderline cholesterol)
so users can immediately test the application.
"""

from PIL import Image, ImageDraw
import os
import io
from fpdf import FPDF


def create_sample_lab_report_image() -> bytes:
    """
    Creates a realistic medical diagnostic lab report as a PNG image.
    """
    width, height = 850, 1100
    image = Image.new("RGB", (width, height), color=(255, 255, 255))
    draw = ImageDraw.Draw(image)

    # Header Background Banner
    draw.rectangle([(0, 0), (width, 100)], fill=(24, 76, 120))

    # Header text
    draw.text((30, 25), "METROPOLIS CLINICAL DIAGNOSTIC LABS", fill=(255, 255, 255))
    draw.text((30, 55), "Accredited Laboratory - ISO 15189 Certified", fill=(200, 225, 255))
    draw.text((600, 35), "EMERGENCY / ROUTINE", fill=(255, 215, 0))

    # Patient info box
    draw.rectangle([(30, 120), (820, 200)], outline=(200, 200, 200), width=1)
    draw.text((45, 135), "Patient Name: Rajesh Sharma", fill=(30, 30, 30))
    draw.text((45, 160), "Age / Gender: 34 Y / Male", fill=(30, 30, 30))
    draw.text((320, 135), "Referred By: Dr. S. K. Mehta, MD", fill=(30, 30, 30))
    draw.text((320, 160), "Sample Date : 07-Sep-2026 08:30 AM", fill=(30, 30, 30))
    draw.text((600, 135), "Patient ID: MET-98421", fill=(30, 30, 30))
    draw.text((600, 160), "Report Date: 07-Sep-2026 04:15 PM", fill=(30, 30, 30))

    # Test Section 1: Complete Blood Count & Iron Panel
    y = 220
    draw.rectangle([(30, y), (820, y + 30)], fill=(235, 243, 250))
    draw.text((40, y + 7), "COMPLETE HEMOGRAM & NUTRITIONAL DEFICIENCY PANEL", fill=(24, 76, 120))
    y += 40

    # Table Header
    draw.line([(30, y), (820, y)], fill=(180, 180, 180), width=2)
    y += 8
    draw.text((45, y), "TEST DESCRIPTION", fill=(80, 80, 80))
    draw.text((320, y), "OBSERVED VALUE", fill=(80, 80, 80))
    draw.text((480, y), "UNIT", fill=(80, 80, 80))
    draw.text((600, y), "REFERENCE INTERVAL", fill=(80, 80, 80))
    y += 22
    draw.line([(30, y), (820, y)], fill=(180, 180, 180), width=1)
    y += 12

    rows = [
        ("Hemoglobin (Hb)", "10.2", "g/dL", "13.0 - 17.0", True, "LOW"),
        ("RBC Count", "3.85", "mill/cumm", "4.50 - 5.50", True, "LOW"),
        ("PCV / Hematocrit", "32.0", "%", "40.0 - 50.0", True, "LOW"),
        ("MCV", "72.4", "fL", "80.0 - 100.0", True, "LOW"),
        ("MCH", "24.1", "pg", "27.0 - 32.0", True, "LOW"),
        ("Total Leukocyte Count (WBC)", "6,800", "/cumm", "4,000 - 11,000", False, "NORMAL"),
        ("Platelet Count", "210,000", "/cumm", "150,000 - 450,000", False, "NORMAL"),
        ("Serum Ferritin (Iron Reserve)", "12.5", "ng/mL", "30.0 - 400.0", True, "DEFICIENT"),
        ("25-Hydroxy Vitamin D", "11.4", "ng/mL", "30.0 - 100.0", True, "DEFICIENT"),
        ("Vitamin B12 (Cyanocobalamin)", "182", "pg/mL", "211 - 911", True, "LOW"),
    ]

    for item, val, unit, ref, is_abnormal, flag in rows:
        fill_color = (200, 0, 0) if is_abnormal else (30, 30, 30)
        draw.text((45, y), item, fill=(30, 30, 30))
        draw.text((320, y), f"{val}  [{flag}]" if is_abnormal else val, fill=fill_color)
        draw.text((480, y), unit, fill=(50, 50, 50))
        draw.text((600, y), ref, fill=(50, 50, 50))
        y += 26

    # Test Section 2: Metabolic & Lipid Panel
    y += 15
    draw.rectangle([(30, y), (820, y + 30)], fill=(235, 243, 250))
    draw.text((40, y + 7), "LIPID PROFILE & GLUCOSE METABOLISM", fill=(24, 76, 120))
    y += 40

    draw.line([(30, y), (820, y)], fill=(180, 180, 180), width=1)
    y += 10

    rows_metabolic = [
        ("Fasting Blood Glucose", "106", "mg/dL", "70 - 99", True, "HIGH / IMPAIRED"),
        ("HbA1c (Glycated Hemoglobin)", "5.8", "%", "4.0 - 5.6", True, "PREDIABETIC"),
        ("Total Cholesterol", "228", "mg/dL", "< 200", True, "BORDERLINE HIGH"),
        ("Triglycerides", "195", "mg/dL", "< 150", True, "ELEVATED"),
        ("HDL (Good Cholesterol)", "38", "mg/dL", "> 40", True, "LOW"),
        ("LDL (Bad Cholesterol)", "142", "mg/dL", "< 100", True, "HIGH"),
        ("Serum Creatinine", "0.95", "mg/dL", "0.70 - 1.20", False, "NORMAL"),
        ("Serum TSH (Thyroid)", "3.1", "uIU/mL", "0.40 - 4.50", False, "NORMAL"),
    ]

    for item, val, unit, ref, is_abnormal, flag in rows_metabolic:
        fill_color = (200, 0, 0) if is_abnormal else (30, 30, 30)
        draw.text((45, y), item, fill=(30, 30, 30))
        draw.text((320, y), f"{val}  [{flag}]" if is_abnormal else val, fill=fill_color)
        draw.text((480, y), unit, fill=(50, 50, 50))
        draw.text((600, y), ref, fill=(50, 50, 50))
        y += 26

    # Notes & Signatures
    y += 20
    draw.line([(30, y), (820, y)], fill=(200, 200, 200), width=1)
    y += 15
    draw.text((45, y), "CLINICAL REMARKS: Microcytic hypochromic picture with severe Vitamin D & Ferritin deficiency.", fill=(180, 0, 0))
    y += 20
    draw.text((45, y), "Borderline dyslipidemia and impaired fasting glucose detected. Clinical correlation advised.", fill=(80, 80, 80))

    # Signature line
    draw.text((600, 1030), "Dr. Ananya Roy, MD", fill=(30, 30, 30))
    draw.text((600, 1050), "Consultant Pathologist (Reg: 45892)", fill=(100, 100, 100))

    output = io.BytesIO()
    image.save(output, format="PNG")
    output.seek(0)
    return output.getvalue()


def create_sample_lab_report_pdf() -> bytes:
    """
    Creates a realistic diagnostic PDF document report.
    """
    pdf = FPDF()
    pdf.add_page()
    pdf.set_font("Helvetica", "B", 15)
    pdf.set_text_color(24, 76, 120)
    pdf.cell(w=0, h=10, text="METROPOLIS CLINICAL DIAGNOSTIC LABS", ln=1, align="C")
    pdf.set_font("Helvetica", "I", 9)
    pdf.set_text_color(100, 100, 100)
    pdf.cell(w=0, h=6, text="Accredited Diagnostic Laboratory - ISO 15189 Certified", ln=1, align="C")
    pdf.line(10, 26, 200, 26)
    pdf.ln(5)

    pdf.set_font("Helvetica", "", 10)
    pdf.set_text_color(30, 30, 30)
    pdf.cell(w=0, h=6, text="Patient: Rajesh Sharma | Age: 34 Y / Male | Ref: Dr. S.K. Mehta, MD", ln=1)
    pdf.cell(w=0, h=6, text="Date: 07-Sep-2026 | ID: MET-98421 | Panel: Comprehensive Health Screen", ln=1)
    pdf.ln(4)

    pdf.set_font("Helvetica", "B", 11)
    pdf.set_text_color(24, 76, 120)
    pdf.cell(w=0, h=7, text="TEST RESULTS & OBSERVED PARAMETERS", ln=1)
    pdf.ln(2)

    tests = [
        ("Hemoglobin (Hb)", "10.2 g/dL", "13.0 - 17.0", "LOW"),
        ("Serum Ferritin", "12.5 ng/mL", "30.0 - 400.0", "DEFICIENT"),
        ("25-OH Vitamin D", "11.4 ng/mL", "30.0 - 100.0", "DEFICIENT"),
        ("Vitamin B12", "182 pg/mL", "211 - 911", "LOW"),
        ("Fasting Blood Glucose", "106 mg/dL", "70 - 99", "HIGH"),
        ("HbA1c", "5.8 %", "4.0 - 5.6", "PREDIABETIC"),
        ("Total Cholesterol", "228 mg/dL", "< 200", "HIGH"),
        ("Triglycerides", "195 mg/dL", "< 150", "HIGH"),
        ("LDL Cholesterol", "142 mg/dL", "< 100", "HIGH"),
        ("Serum Creatinine", "0.95 mg/dL", "0.70 - 1.20", "NORMAL"),
    ]

    pdf.set_font("Helvetica", "B", 9)
    pdf.cell(70, 6, "Test Name", border=1)
    pdf.cell(40, 6, "Observed", border=1)
    pdf.cell(45, 6, "Reference", border=1)
    pdf.cell(35, 6, "Status", border=1, ln=1)

    pdf.set_font("Helvetica", "", 9)
    for name, val, ref, stat in tests:
        pdf.cell(70, 6, name, border=1)
        pdf.cell(40, 6, val, border=1)
        pdf.cell(45, 6, ref, border=1)
        pdf.cell(35, 6, stat, border=1, ln=1)

    pdf.ln(5)
    pdf.set_font("Helvetica", "I", 8)
    pdf.multi_cell(w=0, h=5, text="Pathologist Remarks: Microcytic hypochromic indices with pronounced Vitamin D and Ferritin deficiency. Clinical follow-up recommended.")

    return bytes(pdf.output())


if __name__ == "__main__":
    png_bytes = create_sample_lab_report_image()
    with open(r"C:\Users\deepa\.gemini\antigravity\scratch\ai_doctor\sample_lab_report.png", "wb") as f:
        f.write(png_bytes)
    
    pdf_bytes = create_sample_lab_report_pdf()
    with open(r"C:\Users\deepa\.gemini\antigravity\scratch\ai_doctor\sample_lab_report.pdf", "wb") as f:
        f.write(pdf_bytes)
    print("Sample PNG and PDF lab reports generated successfully.")