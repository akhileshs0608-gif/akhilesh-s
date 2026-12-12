# -*- coding: utf-8 -*-
"""
MediSense AI Doctor - Streamlit Web Application
Specialized for: Deficiencies & Health Problems with Authentic Indian Food, Vegetable & Fruit Prescriptions.
"""

import streamlit as st
import os
import io
from pathlib import Path
from PIL import Image
from dotenv import load_dotenv

ENV_PATH = Path(__file__).parent / ".env"
load_dotenv(dotenv_path=ENV_PATH)

from languages import SUPPORTED_LANGUAGES
from analyzer import analyze_lab_report, ask_ai_doctor
from services import generate_audio_speech, generate_text_summary, generate_pdf_report
from sample_generator import create_sample_lab_report_image

st.set_page_config(
    page_title="MediSense AI Doctor - Indian Nutrition & Lab Scanner",
    page_icon="🩺",
    layout="wide",
    initial_sidebar_state="expanded"
)

st.markdown("""
<style>
    .main { background-color: #f8fafc; }
    .stApp { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
    .app-header {
        background: linear-gradient(135deg, #0f4c81 0%, #1e70b8 50%, #20948b 100%);
        padding: 24px 30px;
        border-radius: 16px;
        color: white;
        margin-bottom: 24px;
        box-shadow: 0 4px 14px rgba(15, 76, 129, 0.15);
    }
    .app-header h1 { color: white; margin: 0; font-size: 2.1rem; font-weight: 700; }
    .app-header p { color: #e2e8f0; margin-top: 6px; font-size: 1.05rem; }
    .urgency-badge-attention {
        background-color: #fef08a;
        color: #854d0e;
        padding: 6px 14px;
        border-radius: 20px;
        font-weight: 600;
    }
    .urgency-badge-urgent {
        background-color: #fee2e2;
        color: #991b1b;
        padding: 6px 14px;
        border-radius: 20px;
        font-weight: 600;
    }
    .urgency-badge-normal {
        background-color: #def7ec;
        color: #03543f;
        padding: 6px 14px;
        border-radius: 20px;
        font-weight: 600;
    }
</style>
""", unsafe_allow_html=True)

if "analysis_result" not in st.session_state:
    st.session_state["analysis_result"] = None
if "selected_language" not in st.session_state:
    st.session_state["selected_language"] = "English"
if "report_bytes" not in st.session_state:
    st.session_state["report_bytes"] = None
if "report_mime" not in st.session_state:
    st.session_state["report_mime"] = None
if "chat_history" not in st.session_state:
    st.session_state["chat_history"] = []
if "audio_bytes" not in st.session_state:
    st.session_state["audio_bytes"] = None

with st.sidebar:
    st.markdown("### ⚙️ Settings & API Key")
    stored_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY") or ""
    
    user_api_key = st.text_input("Gemini API Key", value=stored_key, type="password")
    
    col_save, col_clear = st.columns([1, 1])
    with col_save:
        if st.button("💾 Save Key", use_container_width=True):
            if user_api_key.strip():
                with open(ENV_PATH, "w", encoding="utf-8") as env_f:
                    env_f.write(f"GEMINI_API_KEY={user_api_key.strip()}\n")
                os.environ["GEMINI_API_KEY"] = user_api_key.strip()
                st.success("Saved permanently!")
    with col_clear:
        if st.button("🗑️ Remove", use_container_width=True):
            if ENV_PATH.exists():
                os.remove(ENV_PATH)
            if "GEMINI_API_KEY" in os.environ:
                del os.environ["GEMINI_API_KEY"]
            st.info("Removed.")

    active_api_key = user_api_key.strip() or stored_key
    if active_api_key:
        st.caption("✅ API Key active.")
    else:
        st.warning("⚠️ Enter Gemini API Key.")

    st.markdown("---")
    st.markdown("### 🧪 Quick Test Sample")
    st.info("Test with verified lab report (Vitamin D, Iron Anemia, Cholesterol & Glucose).")
    if st.button("⚡ Load Sample Lab Report", use_container_width=True):
        sample_png = create_sample_lab_report_image()
        st.session_state["report_bytes"] = sample_png
        st.session_state["report_mime"] = "image/png"
        st.session_state["analysis_result"] = None
        st.session_state["audio_bytes"] = None
        st.session_state["chat_history"] = []
        st.success("Loaded diagnostic panel!")

st.markdown("""
<div class="app-header">
    <h1>🩺 MediSense AI Doctor</h1>
    <p>Clinical Deficiency & Health Problem Diagnosis with Authentic Indian Food, Vegetable & Fruit Prescriptions</p>
</div>
""", unsafe_allow_html=True)

col_left, col_right = st.columns([1.1, 1.3], gap="large")

with col_left:
    st.markdown("### 🗣️ Step 1: In Which Language Should I Explain?")
    lang_names = list(SUPPORTED_LANGUAGES.keys())
    selected_lang_name = st.selectbox(
        "Select your preferred language for the explanation & Indian diet plan:",
        options=lang_names,
        index=lang_names.index(st.session_state.get("selected_language", "English"))
    )
    st.session_state["selected_language"] = selected_lang_name
    lang_info = SUPPORTED_LANGUAGES[selected_lang_name]
    st.info(f"**{lang_info['prompt_question']}**\n\n*{lang_info['greeting']}*")

    st.markdown("### 📄 Step 2: Scan or Upload Lab Report")
    upload_mode = st.radio("Choose upload method:", ["📁 Upload File (PDF / Images)", "📷 Take Photo with Camera"], horizontal=True)

    if upload_mode == "📁 Upload File (PDF / Images)":
        uploaded_file = st.file_uploader("Upload lab report (PDF, PNG, JPG, JPEG, WEBP)", type=["pdf", "png", "jpg", "jpeg", "webp"])
        if uploaded_file is not None:
            st.session_state["report_bytes"] = uploaded_file.read()
            st.session_state["report_mime"] = uploaded_file.type or ("application/pdf" if uploaded_file.name.lower().endswith(".pdf") else "image/png")
    else:
        camera_img = st.camera_input("Take photo of lab report")
        if camera_img is not None:
            st.session_state["report_bytes"] = camera_img.read()
            st.session_state["report_mime"] = "image/jpeg"

    patient_notes = st.text_input("Optional symptoms: (e.g. extreme fatigue, body aches, dizziness)", placeholder="e.g. Feeling tired lately...")

    analyze_clicked = st.button(
        f"🩺 Scan & Explain Report in {lang_info['native']}",
        type="primary",
        use_container_width=True,
        disabled=(st.session_state.get("report_bytes") is None)
    )

with col_right:
    st.markdown("### 🔍 Document Preview")
    current_bytes = st.session_state.get("report_bytes")
    current_mime = st.session_state.get("report_mime")
    if current_bytes:
        if current_mime and current_mime.startswith("image/"):
            img = Image.open(io.BytesIO(current_bytes))
            st.image(img, caption="Scanned Lab Report", use_container_width=True)
        elif current_mime == "application/pdf":
            st.success(f"📄 PDF Report Loaded ({len(current_bytes)/1024:.1f} KB). Ready for analysis.")
    else:
        st.markdown("""
        <div style="border: 2px dashed #cbd5e1; border-radius: 12px; padding: 40px 20px; text-align: center; color: #64748b; background: white;">
            <p style="font-size: 2.2rem; margin-bottom: 8px;">📑</p>
            <h4>No Lab Report Uploaded Yet</h4>
            <p>Upload a report or click <b>'⚡ Load Sample Lab Report'</b> in the sidebar.</p>
        </div>
        """, unsafe_allow_html=True)

if analyze_clicked:
    if not active_api_key:
        st.error("❌ Please provide a Gemini API Key in the sidebar.")
    elif current_bytes is None:
        st.error("❌ Please upload a lab report file or photo first.")
    else:
        with st.spinner(f"🩺 MediSense AI Doctor is thoroughly reading your lab report, identifying your exact deficiencies and problems, and designing your Indian food diet in {selected_lang_name}..."):
            try:
                result = analyze_lab_report(
                    api_key=active_api_key,
                    file_bytes=current_bytes,
                    mime_type=current_mime,
                    language_name=selected_lang_name,
                    additional_notes=patient_notes
                )
                st.session_state["analysis_result"] = result
                st.session_state["chat_history"] = []
                
                voice_text = result.get("doctor_voice_explanation") or ""
                if voice_text:
                    audio_data = generate_audio_speech(voice_text, lang_code=lang_info["code"])
                    st.session_state["audio_bytes"] = audio_data

                st.success("✅ Analysis Complete! Clinical breakdown and Indian food prescriptions are ready below.")
            except Exception as e:
                st.error(f"❌ Error during analysis: {str(e)}")

data = st.session_state.get("analysis_result")

if data:
    st.markdown("---")
    st.markdown("## 📊 Clinical Deficiencies, Health Problems & Indian Nutrition Guide")

    urgency = data.get("urgency_level", "Attention")
    urgency_class = "urgency-badge-normal" if urgency == "Normal" else ("urgency-badge-urgent" if urgency == "Urgent" else "urgency-badge-attention")
    urgency_symbol = "🟢" if urgency == "Normal" else ("🔴" if urgency == "Urgent" else "🟡")

    with st.container(border=True):
        c_status, c_panel = st.columns([1, 1])
        with c_status:
            st.markdown(f"<span class='{urgency_class}'>{urgency_symbol} Status: {urgency}</span>", unsafe_allow_html=True)
            st.write(data.get('urgency_explanation', ''))
        with c_panel:
            st.write(f"**Diagnostic Panel:** {data.get('test_panel_name', 'Diagnostic Health Screen')}")

    tab_consultation, tab_breakdown, tab_diet_chart, tab_doctor, tab_chat = st.tabs([
        "🔊 Doctor's Voice Explanation",
        "🔬 Deficiencies & Problems (Indian Food Advice)",
        "🥗 Complete Indian Daily Diet Chart",
        "📋 Doctor Checklist & Download PDF",
        "💬 Ask AI Doctor (Follow-up)"
    ])

    # TAB 1: DOCTOR CONSULTATION
    with tab_consultation:
        col_p1, col_p2, col_p3 = st.columns(3)
        with col_p1:
            st.metric("Patient Name", data.get("patient_name", "Patient"))
        with col_p2:
            st.metric("Age / Gender", data.get("patient_age_sex", "Not specified"))
        with col_p3:
            st.metric("Report Date", data.get("report_date", "Not specified"))

        st.markdown("---")
        st.markdown("### 🔊 Listen to Doctor's Spoken Consultation")
        
        audio_stream = st.session_state.get("audio_bytes")
        if audio_stream:
            st.audio(audio_stream, format="audio/mp3", autoplay=True)
        else:
            if st.button("🔊 Re-generate Voice Explanation"):
                with st.spinner("Synthesizing speech..."):
                    spoken_text = data.get("doctor_voice_explanation", "")
                    audio_stream = generate_audio_speech(spoken_text, lang_code=SUPPORTED_LANGUAGES[st.session_state["selected_language"]]["code"])
                    st.session_state["audio_bytes"] = audio_stream
                    if audio_stream:
                        st.audio(audio_stream, format="audio/mp3", autoplay=True)

        doctor_speech = data.get("doctor_voice_explanation", "")
        if doctor_speech:
            with st.container(border=True):
                st.markdown("#### 🩺 AI Doctor Consultation:")
                st.write(doctor_speech)

    # TAB 2: DEFICIENCIES & HEALTH PROBLEMS WITH INDIAN FOOD PRESCRIPTION
    with tab_breakdown:
        st.markdown("### 🔬 Patient's Exact Deficiencies, Health Problems & Targeted Indian Food Prescription")
        st.write("Below is every disease and deficiency detected from your lab report, paired with authentic Indian vegetables, fruits, and home remedies:")

        breakdown = data.get("disease_deficiency_breakdown", [])
        if breakdown:
            for idx, item in enumerate(breakdown, 1):
                prob_name = item.get("problem_or_disease", f"Condition {idx}")
                defic_desc = item.get("deficiency_and_lab_findings", "")
                symptoms = item.get("patient_symptoms_and_harm", "")
                veggies = item.get("indian_vegetables_and_greens", [])
                fruits = item.get("indian_fruits_and_dryfruits", [])
                meals = item.get("indian_foods_and_dals_to_eat", [])
                avoid = item.get("foods_to_strictly_avoid", [])
                med_advice = item.get("doctor_medical_advice", "")

                with st.container(border=True):
                    st.subheader(f"{idx}. 🩺 {prob_name}")
                    
                    st.markdown(f"🩸 **Exact Deficiency & Lab Evidence:** `{defic_desc}`")
                    st.markdown(f"⚠️ **Symptoms Patient is Having & Bodily Harm:** {symptoms}")
                    
                    if veggies:
                        st.markdown("**🥬 Indian Leafy Greens & Vegetables to Eat:**")
                        st.markdown(" ".join([f"`🥬 {v}`" for v in veggies]))
                    
                    if fruits:
                        st.markdown("**🍎 Indian Fruits & Dry Fruits to Eat:**")
                        st.markdown(" ".join([f"`🍎 {f}`" for f in fruits]))

                    if meals:
                        st.markdown("**🍛 Indian Dals, Grains & Meals to Include:**")
                        st.markdown(" ".join([f"`🍛 {m}`" for m in meals]))

                    if avoid:
                        st.markdown("**🚫 Indian Foods to Strictly Avoid:**")
                        st.markdown(" ".join([f"`🚫 {a}`" for a in avoid]))

                    if med_advice:
                        st.info(f"💡 **Actionable Doctor's Advice:** {med_advice}")
        else:
            st.info("No specific disease or deficiency patterns detected.")

    # TAB 3: COMPLETE INDIAN DAILY DIET CHART
    with tab_diet_chart:
        st.markdown("### 🥗 Personalized Indian Daily Meal Diet Chart")
        st.write("A customized Indian daily timetable formulated to cure your deficiencies, boost hemoglobin & vitamins, and balance blood sugar and cholesterol:")

        diet_chart = data.get("indian_diet_chart", {})
        if diet_chart:
            c1, c2 = st.columns(2, gap="medium")
            
            with c1:
                with st.container(border=True):
                    st.markdown("#### 🌅 Early Morning Booster")
                    st.write(diet_chart.get('early_morning', 'Soaked almonds, walnuts & warm methi water'))
                
                with st.container(border=True):
                    st.markdown("#### 🍳 Nutritious Indian Breakfast")
                    st.write(diet_chart.get('breakfast', 'Ragi dosa or Idli with drumstick keerai sambar, or vegetable oats upma'))

                with st.container(border=True):
                    st.markdown("#### 🍎 Mid-Morning Fresh Fruit")
                    st.write(diet_chart.get('mid_morning_fruit', 'Pomegranate (Anaar), Amla, Guava or Papaya'))

                with st.container(border=True):
                    st.markdown("#### 🥗 Balanced Indian Lunch Thali")
                    st.write(diet_chart.get('lunch', 'Millet roti or brown rice, palak moong dal, beetroot salad, and fresh buttermilk'))

            with c2:
                with st.container(border=True):
                    st.markdown("#### 🍵 Healthy Indian Evening Snack")
                    st.write(diet_chart.get('evening_snack', 'Roasted chana / sundal (chickpeas) or makhana with green tea'))

                with st.container(border=True):
                    st.markdown("#### 🌙 Light Nourishing Indian Dinner")
                    st.write(diet_chart.get('dinner', 'Vegetable moong dal khichdi or multigrain phulka with lauki/paneer sabzi and warm soup'))

                with st.container(border=True):
                    st.markdown("#### 🥛 Bedtime Routine")
                    st.write(diet_chart.get('bedtime', 'Warm haldi (turmeric) milk with a pinch of black pepper'))

                with st.container(border=True):
                    st.markdown("#### 💧 Indian Cooking & Lifestyle Habits")
                    st.write(diet_chart.get('hydration_and_habits', 'Drink 2.5L water daily; get 15-20 mins morning sun; cook in cast-iron kadai to boost iron.'))
        else:
            st.info("Diet schedule not formulated.")

    # TAB 4: DOCTOR CHECKLIST & DOWNLOAD
    with tab_doctor:
        st.markdown("### 🩺 Questions to Ask Your In-Person Doctor")
        questions = data.get("questions_to_ask_doctor", [])
        if questions:
            for i, q in enumerate(questions, 1):
                st.markdown(f"**{i}.** [ ] {q}")

        st.markdown("---")
        st.markdown("### 📥 Download Complete Patient Health Report")
        col_dl1, col_dl2 = st.columns(2)
        with col_dl1:
            txt_report = generate_text_summary(data, st.session_state["selected_language"])
            st.download_button(
                label="📄 Download Summary as Text File",
                data=txt_report,
                file_name="MediSense_Patient_Report.txt",
                mime="text/plain",
                use_container_width=True
            )
        with col_dl2:
            try:
                pdf_bytes = generate_pdf_report(data, st.session_state["selected_language"])
            except Exception:
                pdf_bytes = None
            if pdf_bytes:
                st.download_button(
                    label="📕 Download Formatted PDF Report",
                    data=pdf_bytes,
                    file_name="MediSense_Patient_Report.pdf",
                    mime="application/pdf",
                    use_container_width=True
                )
            else:
                st.caption("Full report available as Text download on the left.")

    # TAB 5: CHAT WITH DOCTOR
    with tab_chat:
        st.markdown(f"### 💬 Ask Follow-up Questions in {st.session_state['selected_language']}")
        for msg in st.session_state["chat_history"]:
            with st.chat_message(msg["role"]):
                st.markdown(msg["content"])

        user_query = st.chat_input(f"Type your question in {st.session_state['selected_language']} (e.g. Can I eat moringa leaves daily?)...")
        if user_query:
            st.session_state["chat_history"].append({"role": "user", "content": user_query})
            with st.chat_message("user"):
                st.markdown(user_query)

            if not active_api_key:
                st.error("Please enter Gemini API Key.")
            else:
                with st.chat_message("assistant"):
                    with st.spinner("Doctor is replying..."):
                        reply = ask_ai_doctor(
                            api_key=active_api_key,
                            report_context=data,
                            chat_history=st.session_state["chat_history"][:-1],
                            user_question=user_query,
                            language_name=st.session_state["selected_language"]
                        )
                        st.markdown(reply)
                        st.session_state["chat_history"].append({"role": "assistant", "content": reply})

    st.markdown("---")
    st.markdown(f"""
    <div style="background-color: #f1f5f9; padding: 14px 18px; border-radius: 8px; font-size: 0.85rem; color: #64748b; text-align: center;">
        ⚖️ <b>Medical Disclaimer:</b> {data.get('medical_disclaimer', 'This report is generated by MediSense AI for educational purposes. Please consult your physician for medical diagnosis.')}
    </div>
    """, unsafe_allow_html=True)