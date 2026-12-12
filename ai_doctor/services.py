# -*- coding: utf-8 -*-
"""
MediSense AI Doctor - Ancillary Services (Indian Nutrition Edition)
Handles Text-to-Speech (gTTS) audio synthesis and PDF report generation.
"""

import io
from typing import Optional, Dict, Any
from gtts import gTTS
from fpdf import FPDF
import os


def generate_audio_speech(text: str, lang_code: str = "en") -> Optional[bytes]:
    """Generates MP3 audio narration using gTTS."""
    if not text or not text.strip():
        return None
    try:
        truncated_text = text[:450].strip()
        tts = gTTS(text=truncated_text, lang=lang_code, slow=False)
        audio_buffer = io.BytesIO()
        tts.write_to_fp(audio_buffer)
        audio_buffer.seek(0)
        return audio_buffer.getvalue()
    except Exception as e:
        safe_msg = str(e).encode('ascii', errors='replace').decode('ascii')
        print(f"[gTTS Audio Warning]: {safe_msg}")
        try:
            tts = gTTS(text=text[:300], lang="en", slow=False)
            audio_buffer = io.BytesIO()
            tts.write_to_fp(audio_buffer)
            audio_buffer.seek(0)
            return audio_buffer.getvalue()
        except Exception:
            return None


def generate_text_summary(data: Dict[str, Any], language_label: str) -> str:
    """Generates formatted text report with Indian food recommendations & deficiency explanations."""
    lines = []
    lines.append("=" * 70)
    lines.append(f"MEDISENSE AI DOCTOR - CLINICAL EVALUATION & INDIAN DIET REPORT ({language_label})")
    lines.append("=" * 70)
    lines.append(f"Patient Name: {data.get('patient_name', 'Patient')}")
    lines.append(f"Age / Gender: {data.get('patient_age_sex', 'Not specified')}")
    lines.append(f"Report Date : {data.get('report_date', 'Not specified')}")
    lines.append(f"Test Panel  : {data.get('test_panel_name', 'Not specified')}")
    lines.append(f"Urgency     : {data.get('urgency_level', 'Attention')}")
    if data.get("urgency_explanation"):
        lines.append(f"Status Note : {data.get('urgency_explanation')}")
    lines.append("-" * 70)

    doc_speech = data.get("doctor_voice_explanation", "")
    if doc_speech:
        lines.append("\n[DOCTOR'S CLINICAL CONSULTATION]")
        lines.append(doc_speech)
        lines.append("-" * 70)

    breakdown = data.get("disease_deficiency_breakdown", [])
    if breakdown:
        lines.append("\n[DEFICIENCIES, HEALTH PROBLEMS & TARGETED INDIAN FOOD PRESCRIPTION]")
        for idx, item in enumerate(breakdown, 1):
            lines.append(f"\n{idx}. HEALTH PROBLEM / DISEASE: {item.get('problem_or_disease')}")
            lines.append(f"   DEFICIENCY & LAB MARKERS : {item.get('deficiency_and_lab_findings')}")
            if item.get("patient_symptoms_and_harm"):
                lines.append(f"   Symptoms & Bodily Harm   : {item.get('patient_symptoms_and_harm')}")
            
            veggies = item.get("indian_vegetables_and_greens", [])
            if veggies:
                lines.append(f"   🥬 Indian Veggies/Greens : {', '.join(veggies)}")

            fruits = item.get("indian_fruits_and_dryfruits", [])
            if fruits:
                lines.append(f"   🍎 Indian Fruits/Dryfruits: {', '.join(fruits)}")

            meals_eat = item.get("indian_foods_and_dals_to_eat", [])
            if meals_eat:
                lines.append(f"   🍛 Indian Dals/Meals     : {', '.join(meals_eat)}")

            avoid = item.get("foods_to_strictly_avoid", [])
            if avoid:
                lines.append(f"   🚫 Strictly Avoid        : {', '.join(avoid)}")

            if item.get("doctor_medical_advice"):
                lines.append(f"   💡 Doctor's Medical Advice: {item.get('doctor_medical_advice')}")

    diet_chart = data.get("indian_diet_chart", {})
    if diet_chart:
        lines.append("\n\n" + "-" * 70)
        lines.append("[COMPLETE INDIAN DAILY MEAL DIET CHART]")
        lines.append("-" * 70)
        if diet_chart.get("early_morning"):
            lines.append(f"🌅 Early Morning     : {diet_chart.get('early_morning')}")
        if diet_chart.get("breakfast"):
            lines.append(f"🍳 Indian Breakfast  : {diet_chart.get('breakfast')}")
        if diet_chart.get("mid_morning_fruit"):
            lines.append(f"🍎 Mid-Morning Fruit : {diet_chart.get('mid_morning_fruit')}")
        if diet_chart.get("lunch"):
            lines.append(f"🥗 Balanced Thali    : {diet_chart.get('lunch')}")
        if diet_chart.get("evening_snack"):
            lines.append(f"🍵 Evening Snack     : {diet_chart.get('evening_snack')}")
        if diet_chart.get("dinner"):
            lines.append(f"🌙 Light Dinner      : {diet_chart.get('dinner')}")
        if diet_chart.get("bedtime"):
            lines.append(f"🥛 Bedtime Drink     : {diet_chart.get('bedtime')}")
        if diet_chart.get("hydration_and_habits"):
            lines.append(f"💧 Habits & Sunlight : {diet_chart.get('hydration_and_habits')}")

    questions = data.get("questions_to_ask_doctor", [])
    if questions:
        lines.append("\n\n" + "-" * 70)
        lines.append("[QUESTIONS TO ASK YOUR IN-PERSON DOCTOR]")
        lines.append("-" * 70)
        for i, q in enumerate(questions, 1):
            lines.append(f"{i}. [ ] {q}")

    lines.append("\n" + "=" * 70)
    lines.append(f"DISCLAIMER: {data.get('medical_disclaimer', 'For educational guidance only. Consult a physician.')}")
    lines.append("=" * 70)

    return "\n".join(lines)


def get_best_font_for_language(language_label: str) -> str:
    """Returns the optimal Windows TTF/TTC font path."""
    indic_langs = ["Tamil", "Hindi", "Telugu", "Bengali", "Marathi", "Gujarati", "Kannada", "Malayalam", "தமிழ்", "हिंदी", "తెలుగు", "বাংলা"]
    if any(k in language_label for k in indic_langs):
        if os.path.exists("C:/Windows/Fonts/Nirmala.ttc"):
            return "C:/Windows/Fonts/Nirmala.ttc"
        if os.path.exists("C:/Windows/Fonts/latha.ttf"):
            return "C:/Windows/Fonts/latha.ttf"
    if os.path.exists("C:/Windows/Fonts/segoeui.ttf"):
        return "C:/Windows/Fonts/segoeui.ttf"
    if os.path.exists("C:/Windows/Fonts/arial.ttf"):
        return "C:/Windows/Fonts/arial.ttf"
    return ""


def clean_pdf_text(text: Any) -> str:
    if not text:
        return ""
    return str(text).replace("\r", "").replace("\t", "    ")


def generate_pdf_report(data: Dict[str, Any], language_label: str) -> Optional[bytes]:
    """Generates PDF report with Indian food prescription & deficiency details."""
    try:
        pdf = FPDF()
        pdf.set_auto_page_break(auto=True, margin=15)
        pdf.add_page()
        
        font_path = get_best_font_for_language(language_label)
        font_name = "DocFont"
        has_unicode_font = False

        if font_path and os.path.exists(font_path):
            try:
                pdf.add_font(font_name, "", font_path)
                pdf.set_font(font_name, "", 15)
                has_unicode_font = True
            except Exception:
                has_unicode_font = False

        if not has_unicode_font:
            font_name = "Helvetica"
            pdf.set_font(font_name, "B", 15)

        pdf.set_text_color(24, 76, 120)
        pdf.cell(w=0, h=10, text="MediSense AI Doctor - Clinical & Indian Diet Report", ln=1, align="C")
        pdf.set_draw_color(200, 220, 240)
        pdf.line(10, 22, 200, 22)
        pdf.ln(4)

        pdf.set_font(font_name, "", 10)
        pdf.set_text_color(60, 60, 60)
        info_line = f"Patient: {clean_pdf_text(data.get('patient_name'))} | Age: {clean_pdf_text(data.get('patient_age_sex'))} | Date: {clean_pdf_text(data.get('report_date'))} | Urgency: {clean_pdf_text(data.get('urgency_level'))}"
        pdf.multi_cell(w=0, h=6, text=info_line)
        pdf.ln(4)

        doc_speech = clean_pdf_text(data.get("doctor_voice_explanation", ""))
        if doc_speech:
            pdf.set_font(font_name, "", 12)
            pdf.set_text_color(24, 76, 120)
            pdf.cell(w=0, h=7, text="1. Doctor's Clinical Explanation & Deficiencies", ln=1)
            pdf.set_font(font_name, "", 9)
            pdf.set_text_color(30, 30, 30)
            pdf.multi_cell(w=0, h=5, text=doc_speech)
            pdf.ln(4)

        breakdown = data.get("disease_deficiency_breakdown", [])
        if breakdown:
            pdf.set_font(font_name, "", 12)
            pdf.set_text_color(24, 76, 120)
            pdf.cell(w=0, h=7, text="2. Deficiencies, Diseases & Indian Food Solutions", ln=1)
            pdf.set_font(font_name, "", 9)
            pdf.set_text_color(30, 30, 30)

            for idx, item in enumerate(breakdown, 1):
                prob = clean_pdf_text(item.get('problem_or_disease'))
                defic = clean_pdf_text(item.get('deficiency_and_lab_findings'))
                pdf.multi_cell(w=0, h=5, text=f"({idx}) Problem: {prob} | Deficiency: {defic}")
                
                veggies = item.get('indian_vegetables_and_greens', [])
                if veggies:
                    pdf.multi_cell(w=0, h=5, text=f"    * Indian Veggies/Greens: {', '.join(clean_pdf_text(x) for x in veggies)}")

                fruits = item.get('indian_fruits_and_dryfruits', [])
                if fruits:
                    pdf.multi_cell(w=0, h=5, text=f"    * Indian Fruits: {', '.join(clean_pdf_text(x) for x in fruits)}")

                avoid = item.get('foods_to_strictly_avoid', [])
                if avoid:
                    pdf.multi_cell(w=0, h=5, text=f"    * Strictly Avoid: {', '.join(clean_pdf_text(x) for x in avoid)}")
                pdf.ln(2)
            pdf.ln(2)

        diet_chart = data.get("indian_diet_chart", {})
        if diet_chart:
            pdf.set_font(font_name, "", 12)
            pdf.set_text_color(24, 76, 120)
            pdf.cell(w=0, h=7, text="3. Complete Indian Daily Diet Chart", ln=1)
            pdf.set_font(font_name, "", 9)
            pdf.set_text_color(30, 30, 30)
            
            meals = [
                ("Early Morning", diet_chart.get('early_morning')),
                ("Breakfast", diet_chart.get('breakfast')),
                ("Mid-Morning Fruit", diet_chart.get('mid_morning_fruit')),
                ("Lunch Thali", diet_chart.get('lunch')),
                ("Evening Snack", diet_chart.get('evening_snack')),
                ("Dinner", diet_chart.get('dinner')),
                ("Bedtime", diet_chart.get('bedtime')),
            ]
            for label, meal_val in meals:
                if meal_val:
                    pdf.multi_cell(w=0, h=5, text=f" * {label}: {clean_pdf_text(meal_val)}")
            pdf.ln(4)

        questions = data.get("questions_to_ask_doctor", [])
        if questions:
            pdf.set_font(font_name, "", 12)
            pdf.set_text_color(24, 76, 120)
            pdf.cell(w=0, h=7, text="4. Questions to Ask Your Doctor", ln=1)
            pdf.set_font(font_name, "", 9)
            pdf.set_text_color(30, 30, 30)
            for i, q in enumerate(questions, 1):
                pdf.multi_cell(w=0, h=5, text=f"{i}. [ ] {clean_pdf_text(q)}")
            pdf.ln(3)

        pdf.set_font(font_name, "", 8)
        pdf.set_text_color(120, 120, 120)
        disclaimer = clean_pdf_text(data.get("medical_disclaimer", "Disclaimer: For patient education. Consult a physician."))
        pdf.multi_cell(w=0, h=4, text=f"Disclaimer: {disclaimer}")

        return bytes(pdf.output())
    except Exception as e:
        safe_msg = str(e).encode('ascii', errors='replace').decode('ascii')
        print(f"[PDF Export Error]: {safe_msg}")
        return None