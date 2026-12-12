# -*- coding: utf-8 -*-
"""
MediSense AI Doctor - Indian Food & Clinical Deficiency Engine
Explicitly identifies patient deficiencies and problems, and prescribes authentic
Indian foods, vegetables, fruits, and an Indian daily diet chart.
"""

import json
import io
from typing import Optional, Dict, Any, List
from pydantic import BaseModel, Field
from PIL import Image
from google import genai
from google.genai import types
import pypdf


class DiseaseDeficiencyDietPair(BaseModel):
    problem_or_disease: str = Field(
        description="The exact clinical disease, problem, or health risk the patient has (e.g. Iron Deficiency Anemia, Severe Vitamin D Deficiency, Prediabetes, High Cholesterol / Dyslipidemia)"
    )
    deficiency_and_lab_findings: str = Field(
        description="The exact deficiency and abnormal lab parameters observed with values (e.g. Low Ferritin 12.5 ng/mL, Low Hemoglobin 10.2 g/dL)"
    )
    patient_symptoms_and_harm: str = Field(
        description="The exact symptoms, discomfort, and bodily harm the patient is facing (e.g. Extreme fatigue, weakness, dizziness, bone ache, risk to heart/organs) in the chosen language"
    )
    indian_vegetables_and_greens: List[str] = Field(
        description="Specific Indian vegetables and leafy greens (keerai/saag) that cure this condition"
    )
    indian_fruits_and_dryfruits: List[str] = Field(
        description="Specific Indian fruits and nuts/dry fruits that cure this condition"
    )
    indian_foods_and_dals_to_eat: List[str] = Field(
        description="Specific Indian meals, dals, grains (millets/ragi), and foods to eat"
    )
    foods_to_strictly_avoid: List[str] = Field(
        description="Specific Indian foods, snacks, oils, or habits to strictly avoid (e.g. deep fried vadas, maida, excess tea with meals, sweets)"
    )
    doctor_medical_advice: str = Field(
        description="Specific medical advice and next steps in the chosen language"
    )


class IndianDailyDietChart(BaseModel):
    early_morning: str = Field(description="Traditional Indian early morning booster (e.g. soaked almonds & walnuts, methi water, or warm lemon water) in the chosen language")
    breakfast: str = Field(description="Nutritious Indian breakfast (e.g. Ragi dosa, vegetable oats upma, idli with sambar & drumstick leaves, or boiled eggs with sprouts) in the chosen language")
    mid_morning_fruit: str = Field(description="Targeted fresh Indian fruit (e.g. Pomegranate/Anaar, Guava, Amla, Papaya, Jamun) in the chosen language")
    lunch: str = Field(description="Traditional balanced Indian thali (e.g. brown rice/millet roti, palak dal or moringa keerai, salad with cucumber/beetroot, and fresh curd/buttermilk) in the chosen language")
    evening_snack: str = Field(description="Healthy Indian evening snack (e.g. roasted chana / sundal, makhana, or green tea with roasted seeds) in the chosen language")
    dinner: str = Field(description="Light, wholesome Indian dinner (e.g. moong dal khichdi with vegetables, vegetable soup, or multigrain roti with lauki/paneer sabzi) in the chosen language")
    bedtime: str = Field(description="Indian bedtime routine (e.g. warm haldi milk / fortified milk with a pinch of black pepper) in the chosen language")
    hydration_and_habits: str = Field(description="Water intake, morning sunlight for Vitamin D, and Indian cooking tips (e.g. using cast-iron kadai) in the chosen language")


class DoctorReport(BaseModel):
    patient_name: str = Field(description="Patient's name from report or Patient")
    patient_age_sex: str = Field(description="Patient's age and sex (e.g. 34 Y / Male)")
    report_date: str = Field(description="Date of report or sample")
    test_panel_name: str = Field(description="Diagnostic test panel name")
    urgency_level: str = Field(description="Normal, Attention, or Urgent")
    urgency_explanation: str = Field(description="Clear status sentence explaining the severity in the chosen language")
    doctor_voice_explanation: str = Field(
        description=(
            "The AI Doctor's spoken consultation in the chosen language. "
            "Must sound like an empathetic Indian doctor talking directly to the patient: "
            "1. Greet the patient warmly by name. "
            "2. Clearly explain each DEFICIENCY and the exact HEALTH PROBLEM it is causing in their body (e.g., 'Mr. Rajesh, you have Iron Deficiency Anemia causing your fatigue, your Vitamin D is severely low affecting your bones, and your blood sugar is in the prediabetic stage'). "
            "3. Prescribe specific INDIAN vegetables (like drumstick leaves, spinach), Indian fruits (like pomegranate, amla), and home-cooked meals to cure them. "
            "4. Clearly tell them what Indian snacks/sweets to avoid (e.g., fried pakoras, sugary sweets, tea right after food). "
            "5. Walk through the daily Indian diet chart and advise doctor follow-up. "
            "DO NOT include JSON, code, or syntax brackets."
        )
    )
    disease_deficiency_breakdown: List[DiseaseDeficiencyDietPair] = Field(
        description="List of all diseases/problems paired with exact deficiencies, Indian vegetables, fruits, foods to eat and avoid"
    )
    indian_diet_chart: IndianDailyDietChart = Field(
        description="Complete meal-by-meal Indian daily diet chart"
    )
    questions_to_ask_doctor: List[str] = Field(
        description="Questions to ask their doctor in the chosen language"
    )
    medical_disclaimer: str = Field(
        description="Medical disclaimer in the chosen language"
    )


def optimize_image_for_fast_upload(img_bytes: bytes, max_dim: int = 1500) -> tuple[bytes, str]:
    """Downscales oversized photos to optimize network upload speed."""
    try:
        img = Image.open(io.BytesIO(img_bytes))
        if img.mode in ("RGBA", "P"):
            img = img.convert("RGB")
        w, h = img.size
        if max(w, h) > max_dim:
            scale = max_dim / max(w, h)
            new_size = (int(w * scale), int(h * scale))
            img = img.resize(new_size, Image.Resampling.LANCZOS)
        out = io.BytesIO()
        img.save(out, format="JPEG", quality=85, optimize=True)
        return out.getvalue(), "image/jpeg"
    except Exception:
        return img_bytes, "image/jpeg"


def extract_pdf_text(pdf_bytes: bytes) -> str:
    """Extracts text from PDF."""
    try:
        reader = pypdf.PdfReader(io.BytesIO(pdf_bytes))
        pages_text = []
        for i, page in enumerate(reader.pages[:6]):
            t = page.extract_text()
            if t:
                pages_text.append(f"--- PAGE {i+1} ---\n{t}")
        return "\n\n".join(pages_text)
    except Exception as e:
        return f"[Error: {e}]"


MODELS = ["gemini-3.5-flash", "gemini-3.7-flash", "gemini-flash-latest", "gemini-2.5-pro"]


def analyze_lab_report(
    api_key: str,
    file_bytes: bytes,
    mime_type: str,
    language_name: str,
    additional_notes: str = ""
) -> Dict[str, Any]:
    """
    Analyzes lab reports focusing strictly on:
    1. Identifying Deficiencies and the exact Problems/Diseases they cause.
    2. Prescribing Indian foods, vegetables, fruits, and an Indian diet chart.
    """
    if not api_key:
        raise ValueError("Please provide a valid Gemini API Key.")

    client = genai.Client(api_key=api_key)

    doctor_instructions = f"""
You are MediSense AI Doctor, an expert, compassionate physician specializing in clinical diagnostics and Indian nutritional therapy.
Analyze this medical lab report thoroughly.

MANDATORY CLINICAL & NUTRITIONAL GUIDELINES:
1. TARGET LANGUAGE: {language_name}.
   Write ALL explanations, deficiency names, health problems, food names, diet chart, and spoken consultation in {language_name}.
   (You may keep medical unit abbreviations or test names in English in parentheses for clinical clarity).

2. CLEARLY EXPLAIN THE DEFICIENCIES & THE PATIENT'S PROBLEMS:
   For every abnormal test result, explain:
   - What is the exact DEFICIENCY? (e.g. Iron deficiency with Ferritin 12.5 ng/mL; Severe Vitamin D deficiency 11.4 ng/mL; Low Vitamin B12 182 pg/mL).
   - What is the exact HEALTH PROBLEM / DISEASE? (e.g. Microcytic Iron Deficiency Anemia; Weak bones & fatigue; Prediabetes with elevated glucose; Dyslipidemia with high LDL/triglycerides).
   - What are the real symptoms the patient is experiencing? (e.g. fatigue, hair loss, muscle cramps, dizziness, shortness of breath, long-term heart and metabolic risks).

3. PRESCRIBE AUTHENTIC INDIAN FOODS, VEGETABLES & FRUITS:
   All food advice MUST focus on traditional, nutrient-rich INDIAN ingredients readily available in Indian markets and kitchens:
   - Indian Leafy Greens & Vegetables: Murungai keerai (Drumstick/Moringa leaves), Palak (Spinach), Methi (Fenugreek leaves), Beetroot, Bitter gourd (Karela/Pavakkai), Lauki (Bottle gourd), Beans, Sundakkai.
   - Indian Fruits: Pomegranate (Maadulai/Anaar), Amla (Indian gooseberry - rich in Vitamin C to absorb iron), Guava (Koyya/Amrood), Papaya, Jamun, Citrus fruits.
   - Indian Dals, Grains & Nuts: Moong dal, Kala chana, Sundal, Ragi / Millets, Soaked almonds, Walnuts, Dates (Khajoor), Flaxseeds (Alasi), Curd/Buttermilk.
   - Indian Foods to Avoid: Deep-fried snacks (Vadas, Samosas, Bhajis, Bajjis), refined white flour (Maida), white sugar sweets (Mithai), Vanaspati/palm oil, drinking chai/tea immediately after lunch/dinner (as tannins block iron absorption).

4. COMPLETE MEAL-BY-MEAL INDIAN DAILY DIET CHART:
   Provide an authentic Indian daily meal timetable:
   - Early Morning (e.g. Soaked almonds/walnuts or warm methi water)
   - Breakfast (e.g. Ragi dosa / Idli with drumstick keerai sambar / Vegetable oats upma)
   - Mid-Morning Fruit (e.g. Pomegranate, Amla, or Guava)
   - Balanced Lunch (e.g. Millet roti / brown rice with palak moong dal, beetroot salad, and fresh buttermilk)
   - Evening Snack (e.g. Roasted chana / sundal with herbal tea)
   - Light Dinner (e.g. Vegetable khichdi / soup / multigrain phulka with lauki sabzi)
   - Bedtime (e.g. Warm haldi milk / fortified milk)

5. SPOKEN DOCTOR CONSULTATION ('doctor_voice_explanation'):
   Must be spoken directly to the patient in {language_name}:
   - Address patient warmly by name.
   - Explain what deficiencies were found and what problems they cause in their body.
   - Prescribe the Indian vegetables, fruits, and meals they must eat to heal.
   - Warn them about Indian fried foods/sweets/tea to avoid.
   - Walk through their daily diet chart and give encouraging advice for their doctor appointment.
   - DO NOT include JSON, code, or syntax brackets.
"""

    if additional_notes:
        doctor_instructions += f"\nPatient reported symptoms: {additional_notes}"

    contents = []
    if mime_type.startswith("image/"):
        fast_bytes, fast_mime = optimize_image_for_fast_upload(file_bytes)
        contents.append(types.Part.from_bytes(data=fast_bytes, mime_type=fast_mime))
        contents.append(doctor_instructions)
    elif mime_type == "application/pdf":
        try:
            contents.append(types.Part.from_bytes(data=file_bytes, mime_type="application/pdf"))
            txt = extract_pdf_text(file_bytes)
            if txt and not txt.startswith("[Error"):
                contents.append(f"Extracted PDF Text:\n{txt[:4000]}")
            contents.append(doctor_instructions)
        except Exception:
            txt = extract_pdf_text(file_bytes)
            contents.append(f"Lab Report:\n{txt[:4000]}\n\n{doctor_instructions}")
    else:
        contents.append(f"Lab Report Content:\n{file_bytes.decode('utf-8', errors='ignore')[:4000]}\n\n{doctor_instructions}")

    config = types.GenerateContentConfig(
        response_mime_type="application/json",
        response_schema=DoctorReport,
        temperature=0.2
    )

    last_error = None
    for model_name in MODELS:
        try:
            response = client.models.generate_content(
                model=model_name,
                contents=contents,
                config=config
            )
            raw_text = response.text.strip()
            parsed_data = json.loads(raw_text)
            return parsed_data
        except Exception as e:
            last_error = e
            continue

    raise RuntimeError(f"Could not complete analysis: {last_error}")


def ask_ai_doctor(
    api_key: str,
    report_context: Dict[str, Any],
    chat_history: List[Dict[str, str]],
    user_question: str,
    language_name: str
) -> str:
    """Answers patient follow-up questions."""
    if not api_key:
        raise ValueError("Please provide a valid Gemini API Key.")

    client = genai.Client(api_key=api_key)
    context_str = json.dumps(report_context, ensure_ascii=False)

    doctor_sys = (
        f"You are MediSense AI Doctor speaking directly with your patient in {language_name}.\n"
        f"Patient lab report context: {context_str}\n"
        f"Focus on explaining deficiencies, health problems, and prescribing healthy Indian home foods, vegetables, and fruits in {language_name}."
    )

    contents = []
    for msg in chat_history[-4:]:
        role = "user" if msg["role"] == "user" else "model"
        contents.append(types.Content(role=role, parts=[types.Part.from_text(text=msg["content"])]))
    contents.append(types.Content(role="user", parts=[types.Part.from_text(text=user_question)]))

    for model_name in MODELS:
        try:
            response = client.models.generate_content(
                model=model_name,
                contents=contents,
                config=types.GenerateContentConfig(
                    system_instruction=doctor_sys,
                    temperature=0.3
                )
            )
            return response.text.strip()
        except Exception:
            continue

    return "Please consult your physician for clinical advice."