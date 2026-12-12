# 🩺 MediSense AI Doctor - Multilingual Lab Report Scanner & Health Advisor

MediSense AI Doctor is an intelligent, patient-centric Medical AI system that scans diagnostic laboratory and medical reports (PDFs, scans, or photos), asks the patient for their preferred language, and translates complex medical metrics into clear, empathetic explanations, deficiency detections, tailored food diets, and practical physician consultation checklists.

---

## ✨ Key Capabilities

1. **Multimodal Report Ingestion**:
   - Accepts PDF reports, scanned photos (PNG, JPG, WEBP), and live mobile/webcam photos.
   - Built-in one-click **⚡ Load Sample Lab Report** for immediate testing (includes a verified panel with Vitamin D deficiency, Iron deficiency anemia, and borderline cholesterol).

2. **Multilingual Explanation**:
   - Prominently prompts: *"In which language would you like me to explain your lab report?"*
   - Supports 13+ languages:
     - English
     - Hindi (हिंदी)
     - Telugu (తెలుగు)
     - Tamil (தமிழ்)
     - Bengali (বাংলা)
     - Marathi (मराठी)
     - Gujarati (ગુજરાતી)
     - Kannada (ಕನ್ನಡ)
     - Malayalam (മലയാളം)
     - Spanish (Español)
     - French (Français)
     - German (Deutsch)
     - Arabic (العربية)

3. **Nutritional Deficiency & Disease Risk Detection**:
   - Automatically detects low/high markers (e.g., Vitamin D, B12, Hemoglobin/Ferritin, HbA1c/Glucose, Thyroid TSH, Lipid Profile).
   - Identifies nutritional deficiencies and metabolic health flags.
   - Clarifies symptoms the patient may be experiencing in everyday life.

4. **Tailored Food & Dietary Prescription**:
   - **Foods to Eat**: Exact nutrient-dense foods that replenish detected deficiencies.
   - **Foods to Avoid**: Specific foods or habits to restrict with medical rationale.
   - **Sample Daily Meal Schedule**: Breakfast, Lunch, Evening Snack, and Dinner suggestions tailored to the findings.

5. **Audio Voice Readout (Text-to-Speech)**:
   - Patients can press **🔊 Listen to Doctor's Explanation** to hear the report read aloud in their selected language.

6. **Doctor Consultation Checklist**:
   - 4-6 specific, high-value questions to bring to the patient's in-person doctor appointment.

7. **Interactive AI Doctor Chat**:
   - Direct follow-up conversation with the AI doctor in the chosen language.

8. **Export & Download**:
   - Download the complete patient-friendly summary and diet plan as a **PDF** or **Text** report.

---

## 🚀 How to Run

1. Open PowerShell and navigate to the project directory:
   `powershell
   cd C:\Users\deepa\.gemini\antigravity\scratch\ai_doctor
   `

2. (Optional) Set your Gemini API key in an environment variable or in a .env file:
   `powershell
   ="your_api_key_here"
   `
   *(You can also paste the API key directly into the sidebar in the browser).*

3. Start the application:
   `powershell
   streamlit run app.py
   `

4. Open your browser at http://localhost:8501.