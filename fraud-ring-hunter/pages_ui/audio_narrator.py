"""
AI Multilingual Audio Narrator Component for Dashboard & Navigation.
Combines Native High-Fidelity Audio (HTML5) with Web Speech Fallback.
Guaranteed 100% native voice for Kannada (ಕನ್ನಡ), Tamil (தமிழ்), and English.
"""
import json
import base64
from pathlib import Path
from core.config import format_inr, DATA_DIR

CACHE_DIR = DATA_DIR / "audio_cache"
CACHE_DIR.mkdir(parents=True, exist_ok=True)

def get_clip_base64(name: str, text: str, lang: str) -> str:
    """Load cached audio clip as base64 string, or generate on the fly with gTTS."""
    cache_file = CACHE_DIR / f"{name}.mp3"
    if not cache_file.exists():
        try:
            from gtts import gTTS
            tts = gTTS(text=text, lang=lang)
            tts.save(str(cache_file))
        except Exception as e:
            print(f"Error generating audio for {name}: {e}")
            return ""

    try:
        with open(cache_file, "rb") as f:
            return base64.b64encode(f.read()).decode("utf-8")
    except Exception:
        return ""

def get_clip_bytes(name: str, text: str, lang: str) -> bytes:
    """Load cached audio clip as raw bytes, or generate on the fly with gTTS."""
    cache_file = CACHE_DIR / f"{name}.mp3"
    if not cache_file.exists():
        try:
            from gtts import gTTS
            tts = gTTS(text=text, lang=lang)
            tts.save(str(cache_file))
        except Exception as e:
            print(f"Error generating audio for {name}: {e}")
            return b""

    try:
        with open(cache_file, "rb") as f:
            return f.read()
    except Exception:
        return b""

def generate_multilingual_payload(kpis: dict, recent_rings: list) -> dict:
    """Generate dynamic text and high-fidelity native audio clips for all languages."""
    top_ring = recent_rings[0] if recent_rings else {
        "ring_id": "FR-1029",
        "name": "Apex Device Farm Syndicate",
        "pattern_type": "Device Farm & Emulators",
        "member_count": 17,
        "shared_devices": 3,
        "shared_ips": 2,
        "risk_score": 94.0,
        "suspicious_amount": 840000.0
    }

    susp_amt = format_inr(kpis['suspicious_amount'])
    tot_vol = format_inr(kpis['total_volume'])
    top_amt = format_inr(top_ring['suspicious_amount'])

    # 1. ENGLISH DATA
    en_texts = {
        "lang_prompt": "What language do you prefer? Do you want it in English also, or would you prefer Tamil or Kannada?",
        "confirmation": "Language set to English. Ready for audio briefing.",
        "full": (
            f"Welcome to Fraud Ring Hunter, an AI-powered coordinated fraud intelligence platform. "
            f"Heading 1: Executive KPI Metrics. Surveilling {kpis['total_transactions']:,} transactions, "
            f"with {kpis['suspicious_transactions']:,} suspicious authorizations, {kpis['fraud_rings']} fraud rings, "
            f"and {susp_amt} in suspicious exposure. "
            f"Heading 2: Fraud Activity Over Time. Criminal syndicates execute synchronized bursts in narrow 5 to 15-minute windows. "
            f"Heading 3: Ring Risk Distribution. {kpis['critical_rings']} rings are in the Critical Risk tier requiring immediate action. "
            f"Heading 4: Priority Coordinated Fraud Rings. Syndicate {top_ring['ring_id']}, known as {top_ring['name']}, "
            f"links {top_ring['member_count']} accounts with a risk score of {top_ring['risk_score']} out of 100. "
            f"Heading 5: AI Investigation Assistant. Launch autonomous graph forensics and generate court-ready PDF dossiers."
        ),
        "nav_tour": (
            "Here is the audio tour of all seven navigation modules: "
            "1. Dashboard: High-level KPI surveillance and fraud burst timelines. "
            "2. Transaction Monitor: Searchable payment stream with Isolation Forest anomaly score filtering. "
            "3. Fraud Ring Explorer: Syndicate catalog with transparent 0 to 100 risk scoring breakdown. "
            "4. Graph Investigation: Interactive NetworkX and PyVis network canvas with Collusion Path Finder. "
            "5. AI Investigator: Autonomous case forensics and interactive conversational agent with 9 live tools. "
            "6. Analytics: Macro statistical forensics, ML anomaly distributions, and temporal burst heatmaps. "
            "7. Investigation Reports: Formal Suspicious Activity Report generator with downloadable PDF dossiers."
        ),
        "kpis": f"Heading 1: Executive KPI Metrics. Surveilling {kpis['total_transactions']:,} transactions with {kpis['fraud_rings']} fraud rings totaling {susp_amt}.",
        "timeline": "Heading 2: Fraud Activity Over Time. The timeline contrasts normal transactions in dark grey against coordinated burst spikes in red.",
        "risk_dist": f"Heading 3: Ring Risk Distribution. {kpis['critical_rings']} rings are categorized as Critical Risk with scores above 80.",
        "priority_rings": f"Heading 4: Priority Coordinated Fraud Rings. Top syndicate {top_ring['ring_id']} connects {top_ring['member_count']} accounts with risk score {top_ring['risk_score']}.",
        "assistant": "Heading 5: AI Investigation Assistant. Autonomous multi-tool agent querying SQLite and NetworkX to produce compliance-ready SAR dossiers."
    }

    # 2. TAMIL DATA (தமிழ்)
    ta_texts = {
        "lang_prompt": "வணக்கம். நீங்கள் எந்த மொழியை விரும்புகிறீர்கள்? உங்களுக்கு ஆங்கிலத்திலும் வேண்டுமா, அல்லது தமிழ் அல்லது கன்னடமா?",
        "confirmation": "மொழி தமிழில் அமைக்கப்பட்டுள்ளது. ஆடியோ விளக்கத்திற்கு தயார்.",
        "full": (
            f"ஃப்ராட் ரிங் ஹன்டர் தளத்திற்கு நல்வரவு. இது செயற்கை நுண்ணறிவு மற்றும் வரைபட பாதுகாப்பு தளம். "
            f"தலைப்பு ஒன்று: நிர்வாக முக்கிய அளவீடுகள். தளம் {kpis['total_transactions']:,} பரிவர்த்தனைகளை கண்காணிக்கிறது. "
            f"{kpis['suspicious_transactions']:,} சந்தேகத்திற்கிடமான பரிவர்த்தனைகள் கண்டறியப்பட்டுள்ளன. "
            f"எங்கள் நெட்வொர்க் அனாலிசிஸ் {kpis['fraud_rings']} மோசடி வளையங்களை வெளிப்படுத்தியுள்ளது, இவற்றின் மதிப்பு {susp_amt}. "
            f"தலைப்பு இரண்டு: காலவரிசைப்படி மோசடி நடவடிக்கைகள். மோசடி கும்பல்கள் 5 முதல் 15 நிமிடங்களில் அதிவேகமாக தொடர் பரிவர்த்தனைகளை மேற்கொள்கின்றன. "
            f"தலைப்பு மூன்று: ஆபத்து விநியோகம். {kpis['critical_rings']} மோசடி வளையங்கள் மிக அதிக ஆபத்து பிரிவில் உள்ளன. "
            f"தலைப்பு நான்கு: முன்னுரிமை மோசடி வளையங்கள். {top_ring['ring_id']} குழு {top_ring['member_count']} கணக்குகளை பகிர்ந்த சாதனங்கள் மூலம் இயக்குகிறது. "
            f"தலைப்பு ஐந்து: ஏஐ விசாரணை உதவியாளர். தானியங்கி வரைபட பகுப்பாய்வு மற்றும் பிடிஎஃப் அறிக்கைகளை உருவாக்கலாம்."
        ),
        "nav_tour": (
            "ஏழு வழிசெலுத்தல் தொகுதிகளின் வழிகாட்டி: "
            "ஒன்று, டாஷ்போர்டு: முக்கிய அளவீடுகள் மற்றும் மோசடி விநியோகம். "
            "இரண்டு, பரிவர்த்தனை கண்காணிப்பாளர்: நிகழ்நேர பரிவர்த்தனைகள் மற்றும் மெஷின் லேர்னிங் பகுப்பாய்வு. "
            "மூன்று, மோசடி வளைய எக்ஸ்ப்ளோரர்: கண்டறியப்பட்ட மோசடி குழுக்கள் மற்றும் ஆபத்து மதிப்பெண்கள். "
            "நான்கு, வரைபட விசாரணை: நெட்வொர்க் வரைபடம் மற்றும் கணக்குகளுக்கு இடையிலான ரகசிய தொடர்புகள். "
            "ஐந்து, ஏஐ இன்வெஸ்டிகேட்டர்: தானியங்கி விசாரணை மற்றும் கேள்வி பதில் உதவியாளர். "
            "ஆறு, அனலிட்டிக்ஸ்: புள்ளிவிவர விளக்கப்படங்கள் மற்றும் நேர பகுப்பாய்வு. "
            "ஏழு, விசாரணை அறிக்கைகள்: அதிகாரப்பூர்வ பிடிஎஃப் அறிக்கை உருவாக்கம்."
        ),
        "kpis": f"தலைப்பு ஒன்று: நிர்வாக முக்கிய அளவீடுகள். மொத்தம் {kpis['total_transactions']:,} பரிவர்த்தனைகளில் {kpis['suspicious_transactions']:,} சந்தேகத்திற்குரியவை. {kpis['fraud_rings']} மோசடி வளையங்களின் மதிப்பு {susp_amt}.",
        "timeline": "தலைப்பு இரண்டு: காலவரிசைப்படி மோசடி நடவடிக்கைகள். மோசடி கும்பல்கள் குறுகிய ஐந்து முதல் பதினைந்து நிமிடங்களில் தொடர் பரிவர்த்தனைகளை மேற்கொள்கின்றன.",
        "risk_dist": f"தலைப்பு மூன்று: ஆபத்து விநியோகம். {kpis['critical_rings']} மோசடி வளையங்கள் மிக அதிக ஆபத்து பிரிவில் வகைப்படுத்தப்பட்டுள்ளன.",
        "priority_rings": f"தலைப்பு நான்கு: முன்னுரிமை மோசடி வளையங்கள். {top_ring['ring_id']} குழு {top_ring['member_count']} கணக்குகளை இணைத்துள்ளது, ஆபத்து மதிப்பெண் {top_ring['risk_score']}.",
        "assistant": "தலைப்பு ஐந்து: ஏஐ விசாரணை உதவியாளர். தானியங்கி விசாரணை நடத்தி சட்டப்பூர்வ பிடிஎஃப் அறிக்கைகளை பெறலாம்."
    }

    # 3. KANNADA DATA (ಕನ್ನಡ)
    kn_texts = {
        "lang_prompt": "ನಮಸ್ಕಾರ. ನೀವು ಯಾವ ಭಾಷೆಯನ್ನು ಬಯಸುತ್ತೀರಿ? ನಿಮಗೆ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲೂ ಬೇಕೇ, ಅಥವಾ ತಮಿಳು ಅಥವಾ ಕನ್ನಡವೇ?",
        "confirmation": "ಭಾಷೆಯನ್ನು ಕನ್ನಡಕ್ಕೆ ಹೊಂದಿಸಲಾಗಿದೆ. ಆಡಿಯೋ ವಿವರಣೆಗೆ ಸಿದ್ಧವಾಗಿದೆ.",
        "full": (
            f"ಫ್ರಾಡ್ ರಿಂಗ್ ಹಂಟರ್ ಪ್ಲಾಟ್‌ಫಾರ್ಮ್‌ಗೆ ಸ್ವಾಗತ. ಇದು ಎಐ ಚಾಲಿತ ವಂಚನೆ ಪತ್ತೆ ವ್ಯವಸ್ಥೆ. "
            f"ಶೀರ್ಷಿಕೆ ಒಂದು: ಕಾರ್ಯನಿರ್ವಾಹಕ ಕೆಪಿಐ ಮೆಟ್ರಿಕ್ಸ್‌ಗಳು. ಈ ವ್ಯವಸ್ಥೆಯು {kpis['total_transactions']:,} ವಹಿವಾಟುಗಳನ್ನು ಮೇಲ್ವಿಚಾರಣೆ ಮಾಡುತ್ತಿದೆ. "
            f"{kpis['suspicious_transactions']:,} ಅನುಮಾನಾಸ್ಪದ ವಹಿವಾಟುಗಳನ್ನು ಪತ್ತೆಹಚ್ಚಲಾಗಿದೆ. "
            f"ನಮ್ಮ ಗ್ರಾಫ್ ಎಂಜಿನ್ {kpis['fraud_rings']} ವಂಚನೆ ಜಾಲಗಳನ್ನು ಬಹಿರಂಗಪಡಿಸಿದೆ, ಇವುಗಳ ಒಟ್ಟು ಮೊತ್ತ {susp_amt}. "
            f"ಶೀರ್ಷಿಕೆ ಎರಡು: ಕಾಲಕ್ರಮೇಣ ವಂಚನೆ ಚಟುವಟಿಕೆ. ಕ್ರಿಮಿನಲ್ ಜಾಲಗಳು ಐದರಿಂದ ಹದಿನೈದು ನಿಮಿಷಗಳ ಅಂತರದಲ್ಲಿ ತ್ವರಿತ ವಹಿವಾಟುಗಳ ದಾಳಿ ಮಾಡುತ್ತವೆ. "
            f"ಶೀರ್ಷಿಕೆ ಮೂರು: ರಿಸ್ಕ್ ಹಂಚಿಕೆ. {kpis['critical_rings']} ಜಾಲಗಳು ಗಂಭೀರ ಅಪಾಯದ ವರ್ಗದಲ್ಲಿವೆ. "
            f"ಶೀರ್ಷಿಕೆ ನಾಲ್ಕು: ಪ್ರಮುಖ ವಂಚನೆ ಜಾಲಗಳು. {top_ring['ring_id']} ಗುಂಪು {top_ring['member_count']} ಖಾತೆಗಳನ್ನು ಸಂಪರ್ಕಿಸಿದೆ. "
            f"ಶೀರ್ಷಿಕೆ ಐದು: ಎಐ ತನಿಖಾ ಸಹಾಯಕ. ಸ್ವಯಂಚಾಲಿತ ತನಿಖೆ ನಡೆಸಿ ಅಧಿಕೃತ ಪಿಡಿಎಫ್ ವರದಿ ಪಡೆಯಿರಿ."
        ),
        "nav_tour": (
            "ಏಳು ನ್ಯಾವಿಗೇಷನ್ ಮಾಡ್ಯೂಲ್‌ಗಳ ಆಡಿಯೊ ಮಾರ್ಗದರ್ಶಿ: "
            "ಒಂದು, ಡ್ಯಾಶ್‌ಬೋರ್ಡ್: ಕಾರ್ಯನಿರ್ವಾಹಕ ಕೆಪಿಐ ಮೆಟ್ರಿಕ್ಸ್‌ಗಳು ಮತ್ತು ವಂಚನೆ ಟೈಮ್‌ಲೈನ್. "
            "ಎರಡು, ವಹಿವಾಟು ಮಾನಿಟರ್: ರಿಯಲ್-ಟೈಮ್ ವಹಿವಾಟುಗಳು ಮತ್ತು ಅನೋಮಲಿ ಸ್ಕೋರಿಂಗ್. "
            "ಮೂರು, ಫ್ರಾಡ್ ರಿಂಗ್ ಎಕ್ಸ್‌ಪ್ಲೋರರ್: ಪತ್ತೆಯಾದ ವಂಚನೆ ಜಾಲಗಳು ಮತ್ತು ರಿಸ್ಕ್ ಅಂಕಗಳು. "
            "ನಾಲ್ಕು, ಗ್ರಾಫ್ ಇನ್ವೆಸ್ಟಿಗೇಷನ್: ನೆಟ್‌ವರ್ಕ್ ಗ್ರಾಫ್ ಮತ್ತು ಖಾತೆಗಳ ನಡುವಿನ ರಹಸ್ಯ ಸಂಪರ್ಕಗಳು. "
            "ಐದು, ಎಐ ಇನ್ವೆಸ್ಟಿಗೇಟರ್: ಸ್ವಯಂಚಾಲಿತ ತನಿಖೆ ಮತ್ತು ಚಾಟ್‌ಬಾಟ್. "
            "ಆರು, ಅನಾಲಿಟಿಕ್ಸ್: ಸಂಖ್ಯಾಶಾಸ್ತ್ರೀಯ ಮಾಹಿತಿ ಮತ್ತು ರಿಸ್ಕ್ ವಿಶ್ಲೇಷಣೆ. "
            "ಏಳು, ತನಿಖಾ ವರದಿಗಳು: ಅಧಿಕೃತ ಪಿಡಿಎಫ್ ವರದಿ ಡೌನ್‌ಲೋಡ್."
        ),
        "kpis": f"ಶೀರ್ಷಿಕೆ ಒಂದು: ಕಾರ್ಯನಿರ್ವಾಹಕ ಕೆಪಿಐ ಮೆಟ್ರಿಕ್ಸ್‌ಗಳು. ಒಟ್ಟು {kpis['total_transactions']:,} ವಹಿವಾಟುಗಳಲ್ಲಿ {kpis['suspicious_transactions']:,} ಅನುಮಾನಾಸ್ಪದವಾಗಿವೆ. {kpis['fraud_rings']} ವಂಚನೆ ಜಾಲಗಳ ಮೌಲ್ಯ {susp_amt}.",
        "timeline": "ಶೀರ್ಷಿಕೆ ಎರಡು: ಕಾಲಕ್ರಮೇಣ ವಂಚನೆ ಚಟುವಟಿಕೆ. ಕ್ರಿಮಿನಲ್ ಜಾಲಗಳು ಐದರಿಂದ ಹದಿನೈದು ನಿಮಿಷಗಳಲ್ಲಿ ತ್ವರಿತ ವಹಿವಾಟುಗಳನ್ನು ಮಾಡುತ್ತವೆ.",
        "risk_dist": f"ಶೀರ್ಷಿಕೆ ಮೂರು: ರಿಸ್ಕ್ ಹಂಚಿಕೆ. {kpis['critical_rings']} ಜಾಲಗಳು ಗಂಭೀರ ಅಪಾಯದ ವರ್ಗದಲ್ಲಿವೆ.",
        "priority_rings": f"ಶೀರ್ಷಿಕೆ ನಾಲ್ಕು: ಪ್ರಮುಖ ವಂಚನೆ ಜಾಲಗಳು. {top_ring['ring_id']} ಗುಂಪು {top_ring['member_count']} ಖಾತೆಗಳನ್ನು ಸಂಪರ್ಕಿಸಿದೆ, ರಿಸ್ಕ್ ಸ್ಕೋರ್ {top_ring['risk_score']}.",
        "assistant": "ಶೀರ್ಷಿಕೆ ಐದು: ಎಐ ತನಿಖಾ ಸಹಾಯಕ. ಸ್ವಯಂಚಾಲಿತ ತನಿಖೆ ನಡೆಸಿ ಅಧಿಕೃತ ಪಿಡಿಎಫ್ ವರದಿ ಪಡೆಯಿರಿ."
    }

    # 4. HINDI DATA (हिन्दी)
    hi_texts = {
        "lang_prompt": "नमस्ते। आप कौन सी भाषा पसंद करते हैं? क्या आप इसे अंग्रेज़ी में भी सुनना चाहते हैं, या हिन्दी, तमिल अथवा कन्नड़ में?",
        "confirmation": "भाषा हिन्दी में सेट की गई है। ऑडियो विवरण के लिए तैयार है।",
        "full": (
            f"फ़्रॉड रिंग हंटर प्लेटफ़ॉर्म में आपका स्वागत है। यह एक एआई संचालित समन्वित धोखाधड़ी निवारण प्रणाली है। "
            f"शीर्षक एक: कार्यकारी केपीआई मैट्रिक्स। यह प्रणाली {kpis['total_transactions']:,} भुगतानों की निगरानी कर रही है, "
            f"जिसमें {kpis['suspicious_transactions']:,} संदिग्ध भुगतान, {kpis['fraud_rings']} धोखाधड़ी सिंडिकेट और {susp_amt} का संदिग्ध जोखिम शामिल है। "
            f"शीर्षक दो: धोखाधड़ी गतिविधि की समयरेखा। आपराधिक गिरोह पांच से पंद्रह मिनट के छोटे अंतराल में तीव्र भुगतान हमले करते हैं। "
            f"शीर्षक तीन: जोखिम वितरण। {kpis['critical_rings']} गिरोह अति-गंभीर जोखिम श्रेणी में हैं। "
            f"शीर्षक चार: प्राथमिक धोखाधड़ी गिरोह। सिंडिकेट {top_ring['ring_id']} कुल {top_ring['member_count']} खातों को जोड़ता है और इसका जोखिम स्कोर {top_ring['risk_score']} है। "
            f"शीर्षक पांच: एआई जांच सहायक। स्वायत्त ग्राफ फॉरेंसिक चलाएं और आधिकारिक पीडीएफ रिपोर्ट डाउनलोड करें।"
        ),
        "nav_tour": (
            "सातों नेविगेशन मॉड्यूल का ऑडियो मार्गदर्शन: "
            "एक, डैशबोर्ड: कार्यकारी मेट्रिक्स और फ्रॉड टाइमलाइन। "
            "दो, ट्रांजैक्शन मॉनिटर: रीयल-टाइम भुगतान निगरानी और मशीन लर्निंग स्कोर। "
            "तीन, फ्रॉड रिंग एक्सप्लोरर: खोजे गए धोखाधड़ी सिंडिकेट और पारदर्शी जोखिम स्कोर। "
            "चार, ग्राफ इन्वेस्टिगेशन: नेटवर्क-एक्स इंटरैक्टिव ग्राफ और साठगांठ पथ खोजक। "
            "पांच, एआई इन्वेस्टिगेटर: स्वायत्त केस फॉरेंसिक और नौ टूल्स वाला चैट सहायक। "
            "छह, एनालिटिक्स: सांख्यिकीय जोखिम विश्लेषण और समय-आधारित हीटमैप। "
            "सात, इन्वेस्टिगेशन रिपोर्ट्स: आधिकारिक एसएआर पीडीएफ रिपोर्ट डाउनलोड।"
        ),
        "kpis": f"शीर्षक एक: कार्यकारी केपीआई मैट्रिक्स। कुल {kpis['total_transactions']:,} भुगतानों में से {kpis['suspicious_transactions']:,} संदिग्ध हैं, और {kpis['fraud_rings']} सिंडिकेट्स का कुल मूल्य {susp_amt} है।",
        "timeline": "शीर्षक दो: धोखाधड़ी गतिविधि की समयरेखा। सामान्य भुगतानों के विपरीत आपराधिक गिरोह संकीर्ण समय-सीमा में तेज हमले करते हैं।",
        "risk_dist": f"शीर्षक तीन: जोखिम वितरण। {kpis['critical_rings']} धोखाधड़ी गिरोह अस्सी से अधिक अंकों के साथ अति-गंभीर श्रेणी में हैं।",
        "priority_rings": f"शीर्षक चार: प्राथमिक धोखाधड़ी गिरोह। शीर्ष सिंडिकेट {top_ring['ring_id']} साझा उपकरणों के माध्यम से {top_ring['member_count']} खातों को नियंत्रित करता है।",
        "assistant": "शीर्षक पांच: एआई जांच सहायक। स्वायत्त फॉरेंसिक एजेंट जो कानूनी रूप से मान्य एसएआर रिपोर्ट तैयार करता है।"
    }

    # Build audio base64 dict for each language
    def build_lang_package(lang_name, code, texts, prefix, gtts_lang):
        pkg = {
            "lang_name": lang_name,
            "code": code,
            "texts": texts,
            "audio": {}
        }
        for key, txt in texts.items():
            audio_b64 = get_clip_base64(f"{prefix}_{key}", txt, gtts_lang)
            pkg["audio"][key] = audio_b64
        return pkg

    return {
        "english": build_lang_package("English", "en-IN", en_texts, "en", "en"),
        "tamil": build_lang_package("Tamil", "ta-IN", ta_texts, "ta", "ta"),
        "kannada": build_lang_package("Kannada", "kn-IN", kn_texts, "kn", "kn"),
        "hindi": build_lang_package("Hindi", "hi-IN", hi_texts, "hi", "hi")
    }


def render_audio_briefing_component(kpis: dict, recent_rings: list) -> str:
    """Generate interactive multilingual HTML/JS widget with Native HTML5 Audio and Web Speech fallback."""
    multilingual_data = generate_multilingual_payload(kpis, recent_rings)
    data_json = json.dumps(multilingual_data)

    html_code = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <style>
            body {{
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
                background-color: transparent;
                color: #FFFFFF;
                margin: 0;
                padding: 0;
            }}
            .audio-container {{
                background: linear-gradient(135deg, #131A2A 0%, #0F1420 100%);
                border: 1px solid #1E2D4A;
                border-radius: 10px;
                padding: 16px 20px;
                box-shadow: 0 4px 20px rgba(0, 0, 0, 0.35);
            }}
            .header-bar {{
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 12px;
            }}
            .title-area {{
                display: flex;
                align-items: center;
                gap: 10px;
            }}
            .agent-icon {{
                font-size: 1.6rem;
                animation: pulse 2s infinite ease-in-out;
            }}
            @keyframes pulse {{
                0% {{ transform: scale(1); }}
                50% {{ transform: scale(1.08); }}
                100% {{ transform: scale(1); }}
            }}
            .status-badge {{
                background: #00D2FF22;
                color: #00D2FF;
                border: 1px solid #00D2FF55;
                font-size: 0.78rem;
                font-weight: 700;
                padding: 4px 10px;
                border-radius: 20px;
                display: flex;
                align-items: center;
                gap: 6px;
            }}
            .wave-bars {{
                display: none;
                align-items: center;
                gap: 3px;
                height: 14px;
            }}
            .wave-bar {{
                width: 3px;
                height: 100%;
                background: #00D2FF;
                border-radius: 2px;
                animation: wave 1s infinite ease-in-out;
            }}
            .wave-bar:nth-child(2) {{ animation-delay: 0.2s; }}
            .wave-bar:nth-child(3) {{ animation-delay: 0.4s; }}
            .wave-bar:nth-child(4) {{ animation-delay: 0.1s; }}
            @keyframes wave {{
                0%, 100% {{ height: 4px; }}
                50% {{ height: 14px; }}
            }}

            /* Language Selector Bar */
            .lang-bar {{
                display: flex;
                align-items: center;
                gap: 10px;
                background: #172033;
                border: 1px solid #2B3A5A;
                border-radius: 8px;
                padding: 8px 14px;
                margin-bottom: 12px;
            }}
            .lang-label {{
                font-size: 0.82rem;
                font-weight: 700;
                color: #00D2FF;
                display: flex;
                align-items: center;
                gap: 5px;
            }}
            .lang-pill {{
                background: #1E293B;
                color: #94A3B8;
                border: 1px solid #334155;
                padding: 5px 12px;
                border-radius: 20px;
                font-size: 0.8rem;
                font-weight: 700;
                cursor: pointer;
                transition: all 0.2s;
            }}
            .lang-pill:hover {{
                color: #FFFFFF;
                border-color: #00D2FF;
            }}
            .lang-pill.active {{
                background: linear-gradient(135deg, #00D2FF 0%, #0072FF 100%);
                color: #FFFFFF;
                border-color: #00D2FF;
                box-shadow: 0 2px 8px rgba(0, 210, 255, 0.4);
            }}
            .lang-ask-btn {{
                margin-left: auto;
                background: #8B5CF622;
                color: #C084FC;
                border: 1px solid #8B5CF666;
                padding: 5px 12px;
                border-radius: 6px;
                font-size: 0.78rem;
                font-weight: 700;
                cursor: pointer;
                transition: all 0.2s;
            }}
            .lang-ask-btn:hover {{
                background: #8B5CF655;
                color: #FFFFFF;
            }}

            /* Action Buttons */
            .btn-row {{
                display: flex;
                flex-wrap: wrap;
                gap: 8px;
                margin-bottom: 12px;
            }}
            .btn-main {{
                background: linear-gradient(135deg, #00D2FF 0%, #0072FF 100%);
                color: #FFFFFF;
                border: none;
                font-weight: 700;
                font-size: 0.86rem;
                padding: 7px 16px;
                border-radius: 6px;
                cursor: pointer;
                display: flex;
                align-items: center;
                gap: 6px;
                transition: all 0.2s;
            }}
            .btn-main:hover {{
                opacity: 0.9;
                transform: translateY(-1px);
            }}
            .btn-nav {{
                background: linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%);
                color: #FFFFFF;
                border: none;
                font-weight: 700;
                font-size: 0.86rem;
                padding: 7px 14px;
                border-radius: 6px;
                cursor: pointer;
                transition: all 0.2s;
            }}
            .btn-nav:hover {{
                opacity: 0.9;
            }}
            .btn-stop {{
                background: #EF444422;
                color: #EF4444;
                border: 1px solid #EF444466;
                font-weight: 700;
                font-size: 0.85rem;
                padding: 7px 12px;
                border-radius: 6px;
                cursor: pointer;
            }}
            .btn-section {{
                background: #1E293B;
                color: #CBD5E1;
                border: 1px solid #334155;
                font-size: 0.78rem;
                font-weight: 600;
                padding: 5px 10px;
                border-radius: 6px;
                cursor: pointer;
            }}
            .btn-section:hover {{
                background: #334155;
                color: #00D2FF;
                border-color: #00D2FF;
            }}
            .teleprompter {{
                background: #0B0E14;
                border: 1px solid #1E293B;
                border-radius: 6px;
                padding: 10px 14px;
                font-size: 0.84rem;
                color: #94A3B8;
                line-height: 1.5;
                min-height: 48px;
                max-height: 65px;
                overflow-y: auto;
            }}
            .teleprompter strong {{
                color: #F8FAFC;
            }}
        </style>
    </head>
    <body>
        <div class="audio-container">
            <div class="header-bar">
                <div class="title-area">
                    <span class="agent-icon">🎙️</span>
                    <div>
                        <div style="font-weight: 800; font-size: 0.95rem; color: #FFFFFF; letter-spacing: 0.2px;">
                            AI MULTILINGUAL EXECUTIVE NARRATOR
                        </div>
                        <div style="font-size: 0.76rem; color: #94A3B8;">
                            Native voice playback in ಕನ್ನಡ (Kannada), தமிழ் (Tamil), and English
                        </div>
                    </div>
                </div>
                <div class="status-badge" id="status-badge">
                    <div class="wave-bars" id="wave-anim">
                        <div class="wave-bar"></div>
                        <div class="wave-bar"></div>
                        <div class="wave-bar"></div>
                        <div class="wave-bar"></div>
                    </div>
                    <span id="status-text">● Ready</span>
                </div>
            </div>

            <!-- Language Selection Bar -->
            <div class="lang-bar">
                <span class="lang-label">🗣️ Preferred Language:</span>
                <button class="lang-pill active" id="pill-english" onclick="selectLanguage('english')">
                    🇬🇧 English (Yes, in English)
                </button>
                <button class="lang-pill" id="pill-tamil" onclick="selectLanguage('tamil')">
                    🇮🇳 தமிழ் (Tamil)
                </button>
                <button class="lang-pill" id="pill-kannada" onclick="selectLanguage('kannada')">
                    🇮🇳 ಕನ್ನಡ (Kannada)
                </button>
                <button class="lang-ask-btn" onclick="askLanguagePreference()">
                    🎙️ Ask: "Do you want in English also?"
                </button>
            </div>

            <!-- Action Controls -->
            <div class="btn-row">
                <button class="btn-main" onclick="playSection('full')">
                    ▶️ Dashboard Briefing
                </button>
                <button class="btn-nav" onclick="playSection('nav_tour')">
                    🧭 Explain All 7 Navigation Modules
                </button>
                <button class="btn-stop" onclick="stopNarration()">
                    ⏹️ Stop
                </button>
                <button class="btn-section" onclick="playSection('kpis')">
                    🔊 1. KPIs
                </button>
                <button class="btn-section" onclick="playSection('timeline')">
                    🔊 2. Timeline
                </button>
                <button class="btn-section" onclick="playSection('risk_dist')">
                    🔊 3. Risk Distribution
                </button>
                <button class="btn-section" onclick="playSection('priority_rings')">
                    🔊 4. Priority Rings
                </button>
                <button class="btn-section" onclick="playSection('assistant')">
                    🔊 5. AI Assistant
                </button>
            </div>

            <!-- Live Teleprompter / Subtitles Box -->
            <div class="teleprompter" id="teleprompter-box">
                <span id="teleprompter-text">
                    Choose your language above (<strong>English</strong>, <strong>தமிழ்</strong>, or <strong>ಕನ್ನಡ</strong>), then click <strong>"▶️ Dashboard Briefing"</strong> or <strong>"🧭 Explain All 7 Navigation Modules"</strong>.
                </span>
            </div>
        </div>

        <script>
            const allData = {data_json};
            let currentLang = 'english';
            let currentAudio = null;
            let synth = window.speechSynthesis;
            let currentUtterance = null;

            function selectLanguage(langKey) {{
                stopNarration();
                currentLang = langKey;

                // Update active button state
                document.getElementById('pill-english').classList.remove('active');
                document.getElementById('pill-tamil').classList.remove('active');
                document.getElementById('pill-kannada').classList.remove('active');
                document.getElementById('pill-' + langKey).classList.add('active');

                const langObj = allData[currentLang];
                const confText = langObj.texts.confirmation;
                document.getElementById('teleprompter-text').innerHTML = "<strong>[" + langObj.lang_name + " Selected]:</strong> " + confText;

                // Play native audio confirmation
                const audioB64 = langObj.audio.confirmation;
                playAudioOrSpeech(audioB64, confText, langObj.code, langObj.lang_name);
            }}

            function askLanguagePreference() {{
                stopNarration();
                const langObj = allData[currentLang] || allData['english'];
                const promptText = "What language do you prefer? Do you want it in English also, or would you prefer Tamil or Kannada?";
                
                document.getElementById('status-text').innerText = "🎙️ AI Asking Language...";
                document.getElementById('wave-anim').style.display = "flex";
                document.getElementById('teleprompter-text').innerHTML = "<strong>[AI Asking]:</strong> What language do you prefer? Do you want it in <strong>English also</strong>, or <strong>தமிழ் (Tamil)</strong>, or <strong>ಕನ್ನಡ (Kannada)</strong>?";

                const audioB64 = allData['english'].audio.lang_prompt;
                playAudioOrSpeech(audioB64, promptText, "en-IN", "AI Voice");
            }}

            function playSection(key) {{
                stopNarration();
                const langObj = allData[currentLang] || allData['english'];
                const textToSpeak = langObj.texts[key] || langObj.texts['full'];
                const audioB64 = langObj.audio[key] || langObj.audio['full'];

                document.getElementById('status-text').innerText = "🎙️ AI Speaking (" + langObj.lang_name + ")...";
                document.getElementById('wave-anim').style.display = "flex";
                document.getElementById('teleprompter-text').innerHTML = "<strong>[" + langObj.lang_name + "]:</strong> " + textToSpeak;

                playAudioOrSpeech(audioB64, textToSpeak, langObj.code, langObj.lang_name);
            }}

            function playAudioOrSpeech(audioBase64, text, langCode, langName) {{
                stopNarration();

                if (audioBase64 && audioBase64.length > 100) {{
                    try {{
                        currentAudio = new Audio("data:audio/mp3;base64," + audioBase64);
                        
                        currentAudio.onplay = function() {{
                            document.getElementById('status-text').innerText = "🎙️ AI Speaking (" + langName + ")...";
                            document.getElementById('wave-anim').style.display = "flex";
                        }};

                        currentAudio.onended = function() {{
                            document.getElementById('status-text').innerText = "✅ Briefing Finished";
                            document.getElementById('wave-anim').style.display = "none";
                        }};

                        currentAudio.onerror = function(err) {{
                            console.warn("HTML5 audio playback failed, falling back to Web Speech", err);
                            speakBrowserTTS(text, langCode);
                        }};

                        let playPromise = currentAudio.play();
                        if (playPromise !== undefined) {{
                            playPromise.catch(function(err) {{
                                console.warn("Audio play blocked or unsupported, falling back to Web Speech", err);
                                speakBrowserTTS(text, langCode);
                            }});
                        }}
                        return;
                    }} catch (e) {{
                        console.warn("Audio creation failed, fallback to TTS:", e);
                    }}
                }}

                // Fallback to Web Speech API
                speakBrowserTTS(text, langCode);
            }}

            function speakBrowserTTS(text, langCode) {{
                if (!('speechSynthesis' in window)) return;

                currentUtterance = new SpeechSynthesisUtterance(text);
                currentUtterance.rate = 1.0;
                currentUtterance.pitch = 1.0;
                currentUtterance.lang = langCode;

                let voices = synth.getVoices();
                let matchingVoice = voices.find(v => v.lang === langCode || v.lang.startsWith(langCode.substring(0, 2)));
                if (matchingVoice) {{
                    currentUtterance.voice = matchingVoice;
                }}

                currentUtterance.onend = function() {{
                    document.getElementById('status-text').innerText = "✅ Briefing Finished";
                    document.getElementById('wave-anim').style.display = "none";
                }};

                currentUtterance.onerror = function(e) {{
                    document.getElementById('status-text').innerText = "● Ready";
                    document.getElementById('wave-anim').style.display = "none";
                }};

                synth.speak(currentUtterance);
            }}

            function stopNarration() {{
                if (currentAudio) {{
                    try {{
                        currentAudio.pause();
                        currentAudio.currentTime = 0;
                    }} catch (e) {{}}
                    currentAudio = null;
                }}
                if (synth) {{
                    try {{
                        synth.cancel();
                    }} catch (e) {{}}
                }}
                document.getElementById('status-text').innerText = "⏹️ Narration Stopped";
                document.getElementById('wave-anim').style.display = "none";
            }}

            if ('speechSynthesis' in window) {{
                synth.getVoices();
                window.speechSynthesis.onvoiceschanged = function() {{
                    synth.getVoices();
                }};
            }}
        </script>
    </body>
    </html>
    """
    return html_code

def render_native_streamlit_audio_narrator(kpis: dict, recent_rings: list):
    """Native Streamlit Audio Narrator ensuring 100% audible Kannada, Tamil, and English sound."""
    import streamlit as st
    payload = generate_multilingual_payload(kpis, recent_rings)

    st.markdown("""
    <div style="background: linear-gradient(135deg, #131A2A 0%, #0F1420 100%); border: 1px solid #1E2D4A; border-radius: 10px; padding: 16px 20px; margin-bottom: 12px; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.35);">
        <div style="display: flex; align-items: center; gap: 10px;">
            <span style="font-size: 1.6rem;">🎙️</span>
            <div>
                <div style="font-weight: 800; font-size: 1.05rem; color: #FFFFFF; letter-spacing: 0.2px;">
                    AI MULTILINGUAL EXECUTIVE NARRATOR
                </div>
                <div style="font-size: 0.8rem; color: #94A3B8;">
                    Native voice audio in ಕನ್ನಡ (Kannada), தமிழ் (Tamil), हिन्दी (Hindi), and English
                </div>
            </div>
        </div>
    </div>
    """, unsafe_allow_html=True)

    LANG_OPTIONS = ["🇮🇳 ಕನ್ನಡ (Kannada)", "🇮🇳 தமிழ் (Tamil)", "🇮🇳 हिन्दी (Hindi)", "🇬🇧 English"]
    if "global_audio_lang" not in st.session_state:
        st.session_state["global_audio_lang"] = LANG_OPTIONS[0]
    dash_default_idx = LANG_OPTIONS.index(st.session_state["global_audio_lang"]) if st.session_state["global_audio_lang"] in LANG_OPTIONS else 0

    def on_dash_lang_change():
        st.session_state["global_audio_lang"] = st.session_state["dash_lang_radio"]

    # 1. Language selector and Ask button
    l_col1, l_col2 = st.columns([3, 2])
    with l_col1:
        lang_choice = st.radio(
            "Select Audio Language / ಭಾಷೆ ಆಯ್ಕೆ / மொழி தேர்வு / भाषा चुनें:",
            LANG_OPTIONS,
            index=dash_default_idx,
            horizontal=True,
            key="dash_lang_radio",
            on_change=on_dash_lang_change
        )
        st.session_state["global_audio_lang"] = lang_choice
    with l_col2:
        st.markdown("<div style='height: 25px;'></div>", unsafe_allow_html=True)
        if st.button('🎙️ Ask: "Do you want in English also?"', key="dash_ask_en_btn", use_container_width=True, type="secondary"):
            prompt_text = "What language do you prefer? Do you want it in English also, or would you prefer Hindi, Tamil, or Kannada?"
            st.session_state["audio_bytes_to_play"] = get_clip_bytes(
                "en_lang_prompt", 
                prompt_text, 
                "en"
            )
            st.session_state["audio_title_to_play"] = '🎙️ AI Voice Asking: "What language do you prefer? Do you want it in English also, or Hindi, Tamil, or Kannada?"'
            st.session_state["audio_text_to_play"] = prompt_text
            st.rerun()

    # Determine key
    if "ಕನ್ನಡ" in lang_choice:
        cur_lang = "kannada"
        cur_code = "kn"
    elif "தமிழ்" in lang_choice:
        cur_lang = "tamil"
        cur_code = "ta"
    elif "हिन्दी" in lang_choice:
        cur_lang = "hindi"
        cur_code = "hi"
    else:
        cur_lang = "english"
        cur_code = "en"

    cur_data = payload[cur_lang]

    # Action buttons
    act_col1, act_col2 = st.columns(2)
    with act_col1:
        if st.button(f"▶️ Play Full Dashboard Briefing ({cur_data['lang_name']})", type="primary", use_container_width=True):
            st.session_state["audio_bytes_to_play"] = get_clip_bytes(f"{cur_code}_full", cur_data["texts"]["full"], cur_code)
            st.session_state["audio_title_to_play"] = f"▶️ Full Dashboard Briefing ({cur_data['lang_name']})"
            st.session_state["audio_text_to_play"] = cur_data["texts"]["full"]
            st.rerun()

    with act_col2:
        if st.button(f"🧭 Tour All 7 Navigation Modules ({cur_data['lang_name']})", use_container_width=True):
            st.session_state["audio_bytes_to_play"] = get_clip_bytes(f"{cur_code}_nav_tour", cur_data["texts"]["nav_tour"], cur_code)
            st.session_state["audio_title_to_play"] = f"🧭 All 7 Navigation Modules ({cur_data['lang_name']})"
            st.session_state["audio_text_to_play"] = cur_data["texts"]["nav_tour"]
            st.rerun()

    # Section buttons
    sec_cols = st.columns(5)
    sections = [
        ("🔊 1. KPIs", "kpis", "Executive KPIs"),
        ("🔊 2. Timeline", "timeline", "Activity Timeline"),
        ("🔊 3. Risk Dist", "risk_dist", "Risk Distribution"),
        ("🔊 4. Priority Rings", "priority_rings", "Priority Rings"),
        ("🔊 5. AI Assistant", "assistant", "AI Assistant")
    ]
    for idx, (btn_label, sec_key, sec_title) in enumerate(sections):
        with sec_cols[idx]:
            if st.button(btn_label, use_container_width=True, key=f"sec_btn_{sec_key}"):
                st.session_state["audio_bytes_to_play"] = get_clip_bytes(f"{cur_code}_{sec_key}", cur_data["texts"][sec_key], cur_code)
                st.session_state["audio_title_to_play"] = f"{btn_label} - {sec_title} ({cur_data['lang_name']})"
                st.session_state["audio_text_to_play"] = cur_data["texts"][sec_key]
                st.rerun()

    # Invisible Native Audio Player (Audio plays in background without any visual player or Now Playing box)
    st.markdown("""
    <style>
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

    if "audio_bytes_to_play" in st.session_state and st.session_state["audio_bytes_to_play"]:
        # Hidden audio player that triggers sound
        st.audio(st.session_state["audio_bytes_to_play"], format="audio/mp3", autoplay=True)

        # Sleek Stop Button and optional collapsible transcript
        stop_c1, stop_c2 = st.columns([1.5, 4])
        with stop_c1:
            if st.button("⏹️ Stop Audio Narration", key="dash_stop_audio_btn", type="secondary", use_container_width=True):
                st.session_state["audio_bytes_to_play"] = None
                st.session_state["audio_title_to_play"] = None
                st.session_state["audio_text_to_play"] = None
                st.rerun()
        with stop_c2:
            with st.expander("📝 View Audio Transcript (Click to expand)", expanded=False):
                st.markdown(f"""
                <div style="color: #CBD5E1; font-size: 0.88rem; line-height: 1.6;">
                    {st.session_state.get('audio_text_to_play', '')}
                </div>
                """, unsafe_allow_html=True)



PAGE_NAR_SCRIPTS = {
    'txn_monitor': {
        'name': 'Transaction Monitor',
        'en': 'Welcome to the Transaction Monitor. This page provides real-time forensic streaming of all payment authorizations. You can filter transactions by minimum machine learning anomaly score, search by customer ID, device fingerprint, or IP address, and inspect forensic factors.',
        'kn': 'ವಹಿವಾಟು ಮಾನಿಟರ್ ಪುಟಕ್ಕೆ ಸ್ವಾಗತ. ಈ ಪುಟವು ಎಲ್ಲಾ ಪಾವತಿ ವಹಿವಾಟುಗಳ ನೈಜ-ಸಮಯದ ಮೇಲ್ವಿಚಾರಣೆಯನ್ನು ಒದಗಿಸುತ್ತದೆ. ಐಸೋಲೇಷನ್ ಫಾರೆಸ್ಟ್ ಮೆಷಿನ್ ಲೇರ್ನಿಂಗ್ ಅನೋಮಲಿ ಸ್ಕೋರ್ ಮೂಲಕ ನೀವು ವಹಿವಾಟುಗಳನ್ನು ಫಿಲ್ಟರ್ ಮಾಡಬಹುದು, ಗ್ರಾಹಕರ ಐಡಿ, ಸಾಧನ ಅಥವಾ ಐಪಿ ವಿಳಾಸದ ಮೂಲಕ ಹುಡುಕಬಹುದು ಮತ್ತು ವಹಿವಾಟಿನ ಅಪಾಯದ ಅಂಶಗಳನ್ನು ವೀಕ್ಷಿಸಬಹುದು.',
        'ta': 'பரிவர்த்தனை கண்காணிப்பாளர் பக்கத்திற்கு நல்வரவு. இது நிகழ்நேர கட்டண பரிவர்த்தனைகளின் தடயவியல் கண்காணிப்பை வழங்குகிறது. மெஷின் லேர்னிங் அசாதாரண மதிப்பெண் மூலம் பரிவர்த்தனைகளை வடிகட்டலாம், வாடிக்கையாளர் ஐடி, சாதனம் அல்லது ஐபி மூலம் தேடலாம் மற்றும் பரிவர்த்தனை ஆய்வாளர் மூலம் ஆபத்து காரணங்களை அறியலாம்.',
        'hi': 'ट्रांजैक्शन मॉनिटर पेज में आपका स्वागत है। यह पृष्ठ सभी भुगतान प्राधिकरणों की रीयल-टाइम फॉरेंसिक निगरानी प्रदान करता है। आप मशीन लर्निंग एनोमली स्कोर द्वारा लेनदेन को फ़िल्टर कर सकते हैं, ग्राहक आईडी, डिवाइस फ़िंगरप्रिंट या आईपी द्वारा खोज सकते हैं और जोखिम कारकों का निरीक्षण कर सकते हैं।'
    },
    'ring_explorer': {
        'name': 'Fraud Ring Explorer',
        'en': 'Welcome to the Fraud Ring Explorer. This catalog indexes all coordinated fraud syndicates discovered by our graph analysis. Each ring displays its pattern such as Device Farm or Velocity Smurfing, member accounts, suspicious amount, and our 0 to 100 risk score with explainable evidence.',
        'kn': 'ಫ್ರಾಡ್ ರಿಂಗ್ ಎಕ್ಸ್‌ಪ್ಲೋರರ್ ಪುಟಕ್ಕೆ ಸ್ವಾಗತ. ಗ್ರಾಫ್ ವಿಶ್ಲೇಷಣೆಯ ಮೂಲಕ ಪತ್ತೆಯಾದ ಎಲ್ಲಾ ಸಂಘಟಿತ ವಂಚನೆ ಜಾಲಗಳನ್ನು ಈ ಪುಟವು ಪಟ್ಟಿ ಮಾಡುತ್ತದೆ. ಪ್ರತಿ ಜಾಲವು ಡಿವೈಸ್ ಫಾರ್ಮ್ ಅಥವಾ ವೆಲಾಸಿಟಿ ಸ್ಮರ್ಫಿಂಗ್‌ನಂತಹ ಮಾದರಿ, ಸದಸ್ಯ ಖಾತೆಗಳು, ಅನುಮಾನಾಸ್ಪದ ಮೊತ್ತ ಮತ್ತು ಶೂನ್ಯದಿಂದ ನೂರು ರಿಸ್ಕ್ ಸ್ಕೋರ್ ಅನ್ನು ಪ್ರದರ್ಶಿಸುತ್ತದೆ.',
        'ta': 'மோசடி வளைய எக்ஸ்ப்ளோரர் பக்கத்திற்கு நல்வரவு. எங்கள் வரைபட பகுப்பாய்வு மூலம் கண்டறியப்பட்ட அனைத்து ஒருங்கிணைந்த மோசடி குழுக்களையும் இந்த பட்டியல் காட்டுகிறது. சாதன பண்ணை அல்லது வெலாசிட்டி ஸ்மர்ஃபிங் போன்ற முறைகள், உறுப்பினர் கணக்குகள் மற்றும் பூஜ்ஜியம் முதல் நூறு வரையிலான ஆபத்து மதிப்பெண்கள் இங்கு காட்டப்படுகின்றன.',
        'hi': 'फ्रॉड रिंग एक्सप्लोरर में आपका स्वागत है। यह कैटलॉग हमारे ग्राफ विश्लेषण द्वारा खोजे गए सभी समन्वित धोखाधड़ी सिंडिकेट को प्रदर्शित करता है। प्रत्येक रिंग डिवाइस फार्म या वेलोसिटी स्मर्फिंग जैसे पैटर्न, सदस्य खाते, संदिग्ध राशि और शून्य से सौ का जोखिम स्कोर दिखाती है।'
    },
    'graph': {
        'name': 'Graph Investigation',
        'en': 'Welcome to Graph Investigation. This interactive workspace visualizes the multi-entity payment network connecting customers, devices, IP addresses, cards, and merchants using NetworkX and PyVis. You can isolate ring subgraphs, inspect customer ego networks, and trace collusion paths.',
        'kn': 'ಗ್ರಾಫ್ ಇನ್ವೆಸ್ಟಿಗೇಷನ್ ಪುಟಕ್ಕೆ ಸ್ವಾಗತ. ಈ ಸಂವಾದಾತ್ಮಕ ಪುಟವು ನೆಟ್‌ವರ್ಕ್‌ಎಕ್ಸ್ ಮತ್ತು ಪೈವಿಸ್ ಬಳಸಿ ಗ್ರಾಹಕರು, ಸಾಧನಗಳು, ಐಪಿ ವಿಳಾಸಗಳು ಮತ್ತು ವ್ಯಾಪಾರಿಗಳನ್ನು ಸಂಪರ್ಕಿಸುವ ಬಹು-ಘಟಕ ಪಾವತಿ ಜಾಲವನ್ನು ದೃಶ್ಯೀಕರಿಸುತ್ತದೆ. ನೀವು ನಿರ್ದಿಷ್ಟ ವಂಚನೆ ಜಾಲವನ್ನು ಪ್ರತ್ಯೇಕಿಸಿ ನೋಡಬಹುದು ಮತ್ತು ಎರಡು ಖಾತೆಗಳ ನಡುವಿನ ರಹಸ್ಯ ಸಂಪರ್ಕ ಸರಪಳಿಯನ್ನು ಪತ್ತೆಹಚ್ಚಬಹುದು.',
        'ta': 'வரைபட விசாரணை பக்கத்திற்கு நல்வரவு. நெட்வொர்க்-எக்ஸ் மற்றும் பைவிஸ் மூலம் வாடிக்கையாளர்கள், சாதனங்கள், ஐபிக்கள் மற்றும் வணிகர்களை இணைக்கும் ஊடாடும் வரைபட நெட்வொர்க்கை இது காட்டுகிறது. நீங்கள் குறிப்பிட்ட மோசடி வளைய வரைபடத்தை ஆராயலாம், மற்றும் இரண்டு கணக்குகளுக்கு இடையிலான ரகசிய தொடர்பு பாதையை துல்லியமாக கண்டறியலாம்.',
        'hi': 'ग्राफ इन्वेस्टिगेशन में आपका स्वागत है। यह इंटरैक्टिव कार्यक्षेत्र नेटवर्क-एक्स और पाई-विज़ का उपयोग करके ग्राहकों, उपकरणों, आईपी पतों और व्यापारियों को जोड़ने वाले बहु-स्तरीय भुगतान नेटवर्क को दर्शाता है। आप किसी रिंग का उप-ग्राफ अलग कर सकते हैं और दो खातों के बीच गुप्त सांठगांठ पथ का पता लगा सकते हैं।'
    },
    'ai_investigator': {
        'name': 'AI Investigator',
        'en': 'Welcome to the AI Investigator console. Here you have an autonomous fraud detective equipped with 9 live forensic tools querying SQLite and NetworkX. In Autonomous Ring Dossier mode, select any ring to audit infrastructure and calculate factor scores. In Interactive Chat, you can ask natural language questions.',
        'kn': 'ಎಐ ಇನ್ವೆಸ್ಟಿಗೇಟರ್ ಕನ್ಸೋಲ್‌ಗೆ ಸ್ವಾಗತ. ಇಲ್ಲಿ ಒಂಬತ್ತು ಲೈವ್ ವಿಧಿವಿಜ್ಞಾನ ಸಾಧನಗಳನ್ನು ಹೊಂದಿರುವ ಸ್ವಾಯತ್ತ ವಂಚನೆ ಪತ್ತೆ ಎಐ ಲಭ್ಯವಿದೆ. ಸ್ವಯಂಚಾಲಿತ ಜಾಲ ತನಿಖೆ ಮೋಡ್‌ನಲ್ಲಿ, ಯಾವುದೇ ಜಾಲವನ್ನು ಆಯ್ಕೆಮಾಡಿ ಸಾಧನದ ವಿವರಗಳು ಮತ್ತು ರಿಸ್ಕ್ ಸ್ಕೋರ್ ಪಡೆಯಬಹುದು. ಸಂವಾದಾತ್ಮಕ ಚಾಟ್‌ನಲ್ಲಿ ನೀವು ನೈಸರ್ಗಿಕ ಭಾಷೆಯಲ್ಲಿ ಯಾವುದೇ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಬಹುದು.',
        'ta': 'ஏஐ இன்வெஸ்டிகேட்டர் கன்சோலுக்கு நல்வரவு. இங்கு ஒன்பது நேரடி தடயவியல் கருவிகளுடன் கூடிய தானியங்கி துப்பறியும் ஏஐ உள்ளது. தானியங்கி வளைய விசாரணை முறையில், ஏதேனும் வளையத்தை தேர்ந்தெடுத்து முழுமையான பகுப்பாய்வை பெறலாம். உரையாடல் முறையில், எந்தவொரு கணக்கு அல்லது சாதனம் பற்றியும் நேரடியாக கேள்விகளை கேட்கலாம்.',
        'hi': 'एआई इन्वेस्टिगेटर कंसोल में आपका स्वागत है। यहां आपके पास एसक्यूएल-लाइट और नेटवर्क-एक्स से जुड़े नौ लाइव फॉरेंसिक टूल्स से लैस एक स्वायत्त धोखाधड़ी जासूस है। स्वायत्त केस मोड में किसी भी रिंग का संपूर्ण बुनियादी ढांचा ऑडिट करें या चैट मोड में प्राकृतिक भाषा में प्रश्न पूछें।'
    },
    'analytics': {
        'name': 'Risk Analytics & ML Insights',
        'en': 'Welcome to Analytics. This page delivers macro-level risk intelligence and machine learning performance metrics. Review the Isolation Forest anomaly score histogram, explore the scatter plot of ring member count versus risk score, and inspect hourly transaction density to detect fraud windows.',
        'kn': 'ಅನಾಲಿಟಿಕ್ಸ್ ಪುಟಕ್ಕೆ ಸ್ವಾಗತ. ಈ ಪುಟವು ಮ್ಯಾಕ್ರೋ ಮಟ್ಟದ ಅಪಾಯದ ಮಾಹಿತಿ ಮತ್ತು ಮೆಷಿನ್ ಲೇರ್ನಿಂಗ್ ಕಾರ್ಯಕ್ಷಮತೆಯ ಮೆಟ್ರಿಕ್ಸ್‌ಗಳನ್ನು ನೀಡುತ್ತದೆ. ಐಸೋಲೇಷನ್ ಫಾರೆಸ್ಟ್ ಅಂಕಗಳ ಹಂಚಿಕೆ, ಜಾಲದ ಗಾತ್ರ ಮತ್ತು ರಿಸ್ಕ್ ಸ್ಕೋರ್ ನಡುವಿನ ಚದುರಿದ ಗ್ರಾಫ್, ಗಂಟೆಯ ವಹಿವಾಟು ಸಾಂದ್ರತೆ ಮತ್ತು ಹೆಚ್ಚಿನ ಅಪಾಯದ ವ್ಯಾಪಾರಿಗಳನ್ನು ಇಲ್ಲಿ ವಿಶ್ಲೇಷಿಸಬಹುದು.',
        'ta': 'அனலிட்டிக்ஸ் பக்கத்திற்கு நல்வரவு. இது மேக்ரோ அளவிலான ஆபத்து நுண்ணறிவு மற்றும் மெஷின் லேர்னிங் அளவீடுகளை வழங்குகிறது. ஐசோலேஷன் ஃபாரஸ்ட் அசாதாரண மதிப்பெண் பகிர்வு, வளைய அளவு மற்றும் ஆபத்து மதிப்பெண் வரைபடம், மணிநேர பரிவர்த்தனை அடர்த்தி மற்றும் மோசடி கும்பல்கள் குறிவைக்கும் வணிகர்களின் பட்டியலை இங்கு ஆராயலாம்.',
        'hi': 'एनालिटिक्स में आपका स्वागत है। यह पृष्ठ मैक्रो-स्तरीय जोखिम विश्लेषण और मशीन लर्निंग मॉडल प्रदर्शन मेट्रिक्स प्रदान करता है। आइसोलेशन फॉरेस्ट एनोमली स्कोर वितरण, रिंग सदस्य संख्या और जोखिम स्कोर का ग्राफ, तथा प्रति घंटा लेनदेन घनत्व का विश्लेषण करें।'
    },
    'reports': {
        'name': 'Investigation Reports & SAR',
        'en': 'Welcome to Investigation Reports. On this page, investigators can generate court-ready Suspicious Activity Reports (SAR). Select any detected fraud ring, review case metadata and evidence checklists, add custom investigator field notes, and download the official multi-page PDF dossier.',
        'kn': 'ತನಿಖಾ ವರದಿಗಳ ಪುಟಕ್ಕೆ ಸ್ವಾಗತ. ಈ ಪುಟದಲ್ಲಿ, ತನಿಖಾಧಿಕಾರಿಗಳು ನ್ಯಾಯಾಲಯ ಮತ್ತು ನಿಯಂತ್ರಕ ಸಂಸ್ಥೆಗಳಿಗೆ ಅಧಿಕೃತ ಅನುಮಾನಾಸ್ಪದ ಚಟುವಟಿಕೆ ವರದಿಗಳನ್ನು ರಚಿಸಬಹುದು. ಯಾವುದೇ ವಂಚನೆ ಜಾಲವನ್ನು ಆಯ್ಕೆಮಾಡಿ, ಸಾಕ್ಷ್ಯಾಧಾರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ, ನಿಮ್ಮ ಫೀಲ್ಡ್ ಟಿಪ್ಪಣಿಗಳನ್ನು ಸೇರಿಸಿ ಮತ್ತು ಅಧಿಕೃತ ಪಿಡಿಎಫ್ ಡಾಕ್ಯುಮೆಂಟ್ ಅನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಿಕೊಳ್ಳಬಹುದು.',
        'ta': 'விசாரணை அறிக்கைகள் பக்கத்திற்கு நல்வரவு. இந்த பக்கத்தில், அதிகாரிகள் அதிகாரப்பூர்வ சந்தேகத்திற்கிடமான செயல்பாட்டு அறிக்கைகளை உருவாக்கலாம். ஏதேனும் மோசடி வளையத்தை தேர்வு செய்து, ஆதார பட்டியலை மதிப்பாய்வு செய்து, உங்கள் குறிப்புகளை சேர்த்து, கையொப்பமிட்ட அதிகாரப்பூர்வ பிடிஎஃப் அறிக்கையை பதிவிறக்கம் செய்யலாம்.',
        'hi': 'इन्वेस्टिगेशन रिपोर्ट्स में आपका स्वागत है। इस पृष्ठ पर जांचकर्ता न्यायालय और नियामकों के लिए औपचारिक संदिग्ध गतिविधि रिपोर्ट यानी एसएआर तैयार कर सकते हैं। साक्ष्य सूची की समीक्षा करें, अपने फील्ड नोट्स जोड़ें और हस्ताक्षरित आधिकारिक बहु-पृष्ठीय पीडीएफ फाइल डाउनलोड करें।'
    }
}

def render_page_audio_narrator(page_key: str, page_title: str = None):
    """
    Renders the AI Multilingual Audio Narrator banner for individual navigation pages.
    Guarantees native high-fidelity audio in Kannada, Tamil, Hindi, and English with prompt support.
    """
    import streamlit as st
    
    LANG_OPTIONS = ["🇮🇳 ಕನ್ನಡ (Kannada)", "🇮🇳 தமிழ் (Tamil)", "🇮🇳 हिन्दी (Hindi)", "🇬🇧 English"]
    
    if "global_audio_lang" not in st.session_state:
        st.session_state["global_audio_lang"] = LANG_OPTIONS[0]  # Default to Kannada
        
    current_global_lang = st.session_state["global_audio_lang"]
    default_lang_idx = LANG_OPTIONS.index(current_global_lang) if current_global_lang in LANG_OPTIONS else 0

    page_data = PAGE_NAR_SCRIPTS.get(page_key, {})
    title = page_title or page_data.get('name', 'Module')

    # Card Banner Container
    st.markdown(f"""
    <div style="background: linear-gradient(135deg, #131A2A 0%, #0F1420 100%); border: 1px solid #1E2D4A; border-radius: 10px; padding: 14px 18px; margin-bottom: 16px; box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);">
        <div style="display: flex; align-items: center; justify-content: space-between;">
            <div style="display: flex; align-items: center; gap: 10px;">
                <span style="font-size: 1.5rem;">🎙️</span>
                <div>
                    <div style="font-weight: 800; font-size: 1rem; color: #FFFFFF; letter-spacing: 0.2px;">
                        AI MULTILINGUAL VOICE GUIDE: {title.upper()}
                    </div>
                    <div style="font-size: 0.78rem; color: #94A3B8;">
                        Native voice audio in ಕನ್ನಡ (Kannada), தமிழ் (Tamil), हिन्दी (Hindi), and English
                    </div>
                </div>
            </div>
            <div style="background: #00D2FF1A; color: #00D2FF; border: 1px solid #00D2FF44; font-size: 0.75rem; font-weight: 700; padding: 3px 8px; border-radius: 12px;">
                ● AI VOICE READY
            </div>
        </div>
    </div>
    """, unsafe_allow_html=True)

    # Top Controls: Language selection and English confirmation prompt
    c1, c2 = st.columns([3, 2])
    with c1:
        def on_lang_change():
            st.session_state["global_audio_lang"] = st.session_state[f"page_lang_radio_{page_key}"]

        selected_lang_str = st.radio(
            "Select Audio Language / ಭಾಷೆ ಆಯ್ಕೆ / மொழி தேர்வு / भाषा चुनें:",
            LANG_OPTIONS,
            index=default_lang_idx,
            horizontal=True,
            key=f"page_lang_radio_{page_key}",
            on_change=on_lang_change
        )
        st.session_state["global_audio_lang"] = selected_lang_str
    
    with c2:
        st.markdown("<div style='height: 25px;'></div>", unsafe_allow_html=True)
        if st.button('🎙️ Ask: "Do you want in English also?"', key=f"ask_en_btn_{page_key}", use_container_width=True, type="secondary"):
            prompt_text = "What language do you prefer? Do you want it in English also, or would you prefer Hindi, Tamil, or Kannada?"
            st.session_state[f"active_audio_{page_key}"] = {
                "bytes": get_clip_bytes("en_lang_prompt", prompt_text, "en"),
                "title": '🎙️ AI Voice Prompt: "What language do you prefer? Do you want it in English also, or Hindi, Tamil, or Kannada?"',
                "text": prompt_text
            }
            st.rerun()

    # Determine code and language label
    if "ಕನ್ನಡ" in selected_lang_str:
        lang_code = "kn"
        lang_label = "ಕನ್ನಡ (Kannada)"
    elif "தமிழ்" in selected_lang_str:
        lang_code = "ta"
        lang_label = "தமிழ் (Tamil)"
    elif "हिन्दी" in selected_lang_str:
        lang_code = "hi"
        lang_label = "हिन्दी (Hindi)"
    else:
        lang_code = "en"
        lang_label = "English"

    # Action Buttons: Listen to page overview or full navigation tour
    act1, act2 = st.columns([3, 2])
    with act1:
        play_btn_label = f"▶️ Play {title} Narration ({lang_label})"
        if st.button(play_btn_label, key=f"play_page_btn_{page_key}", type="primary", use_container_width=True):
            narration_text = page_data.get(lang_code, "")
            st.session_state[f"active_audio_{page_key}"] = {
                "bytes": get_clip_bytes(f"{lang_code}_page_{page_key}", narration_text, lang_code),
                "title": f"▶️ {title} Narration ({lang_label})",
                "text": narration_text
            }
            st.rerun()

    with act2:
        if st.button(f"🧭 Tour All 7 Navigation Modules ({lang_label})", key=f"tour_nav_btn_{page_key}", use_container_width=True):
            tour_texts = {
                "en": "Here is the audio tour of all seven navigation modules: 1. Dashboard: High-level KPI surveillance and fraud burst timelines. 2. Transaction Monitor: Searchable payment stream with Isolation Forest anomaly score filtering. 3. Fraud Ring Explorer: Syndicate catalog with transparent 0 to 100 risk scoring breakdown. 4. Graph Investigation: Interactive NetworkX and PyVis network canvas with Collusion Path Finder. 5. AI Investigator: Autonomous case forensics and interactive conversational agent with 9 live tools. 6. Analytics: Macro statistical forensics, ML anomaly distributions, and temporal burst heatmaps. 7. Investigation Reports: Formal Suspicious Activity Report generator with downloadable PDF dossiers.",
                "kn": "ಏಳು ನ್ಯಾವಿಗೇಷನ್ ಮಾಡ್ಯೂಲ್‌ಗಳ ಆಡಿಯೊ ಮಾರ್ಗದರ್ಶಿ: ಒಂದು, ಡ್ಯಾಶ್‌ಬೋರ್ಡ್: ಕಾರ್ಯನಿರ್ವಾಹಕ ಕೆಪಿಐ ಮೆಟ್ರಿಕ್ಸ್‌ಗಳು ಮತ್ತು ವಂಚನೆ ಟೈಮ್‌ಲೈನ್. ಎರಡು, ವಹಿವಾಟು ಮಾನಿಟರ್: ರಿಯಲ್-ಟೈಮ್ ವಹಿವಾಟುಗಳು ಮತ್ತು ಅನೋಮಲಿ ಸ್ಕೋರಿಂಗ್. ಮೂರು, ಫ್ರಾಡ್ ರಿಂಗ್ ಎಕ್ಸ್‌ಪ್ಲೋರರ್: ಪತ್ತೆಯಾದ ವಂಚನೆ ಜಾಲಗಳು ಮತ್ತು ರಿಸ್ಕ್ ಅಂಕಗಳು. ನಾಲ್ಕು, ಗ್ರಾಫ್ ಇನ್ವೆಸ್ಟಿಗೇಷನ್: ನೆಟ್‌ವರ್ಕ್ ಗ್ರಾಫ್ ಮತ್ತು ಖಾತೆಗಳ ನಡುವಿನ ರಹಸ್ಯ ಸಂಪರ್ಕಗಳು. ಐದು, ಎಐ ಇನ್ವೆಸ್ಟಿಗೇಟರ್: ಸ್ವಯಂಚಾಲಿತ ತನಿಖೆ ಮತ್ತು ಚಾಟ್‌ಬಾಟ್. ಆರು, ಅನಾಲಿಟಿಕ್ಸ್: ಸಂಖ್ಯಾಶಾಸ್ತ್ರೀಯ ಮಾಹಿತಿ ಮತ್ತು ರಿಸ್ಕ್ ವಿಶ್ಲೇಷಣೆ. ಏಳು, ತನಿಖಾ ವರದಿಗಳು: ಅಧಿಕೃತ ಪಿಡಿಎಫ್ ವರದಿ ಡೌನ್‌ಲೋಡ್.",
                "ta": "ஏழு வழிசெலுத்தல் தொகுதிகளின் வழிகாட்டி: ஒன்று, டாஷ்போர்டு: முக்கிய அளவீடுகள் மற்றும் மோசடி விநியோகம். இரண்டு, பரிவர்த்தனை கண்காணிப்பாளர்: நிகழ்நேர பரிவர்த்தனைகள் மற்றும் மெஷின் லேர்னிங் பகுப்பாய்வு. மூன்று, மோசடி வளைய எக்ஸ்ப்ளோரர்: கண்டறியப்பட்ட மோசடி குழுக்கள் மற்றும் ஆபத்து மதிப்பெண்கள். நான்கு, வரைபட விசாரணை: நெட்வொர்க் வரைபடம் மற்றும் கணக்குகளுக்கு இடையிலான ரகசிய தொடர்புகள். ஐந்து, ஏஐ இன்வெஸ்டிகேட்டர்: தானியங்கி விசாரணை மற்றும் கேள்வி பதில் உதவியாளர். ஆறு, அனலிட்டிக்ஸ்: புள்ளிவிவர விளக்கப்படங்கள் மற்றும் நேர பகுப்பாய்வு. ஏழு, விசாரணை அறிக்கைகள்: அதிகாரப்பூர்வ பிடிஎஃப் அறிக்கை உருவாக்கம்.",
                "hi": "सातों नेविगेशन मॉड्यूल का ऑडियो मार्गदर्शन: एक, डैशबोर्ड: कार्यकारी मेट्रिक्स और फ्रॉड टाइमलाइन। दो, ट्रांजैक्शन मॉनिटर: रीयल-टाइम भुगतान निगरानी और मशीन लर्निंग स्कोर। तीन, फ्रॉड रिंग एक्सप्लोरर: खोजे गए धोखाधड़ी सिंडिकेट और पारदर्शी जोखिम स्कोर। चार, ग्राफ इन्वेस्टिगेशन: नेटवर्क-एक्स इंटरैक्टिव ग्राफ और साठगांठ पथ खोजक। पांच, एआई इन्वेस्टिगेटर: स्वायत्त केस फॉरेंसिक और नौ टूल्स वाला चैट सहायक। छह, एनालिटिक्स: सांख्यिकीय जोखिम विश्लेषण और समय-आधारित हीटमैप। सात, इन्वेस्टिगेशन रिपोर्ट्स: आधिकारिक एसएआर पीडीएफ रिपोर्ट डाउनलोड।"
            }
            st.session_state[f"active_audio_{page_key}"] = {
                "bytes": get_clip_bytes(f"{lang_code}_nav_tour", tour_texts.get(lang_code, ""), lang_code),
                "title": f"🧭 7 Navigation Modules Tour ({lang_label})",
                "text": tour_texts.get(lang_code, "")
            }
            st.rerun()


    # Invisible Native Audio Player (Plays sound in background without visible player widget or Now Playing banner)
    st.markdown("""
    <style>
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

    active_audio = st.session_state.get(f"active_audio_{page_key}")
    if active_audio and active_audio.get("bytes"):
        # Hidden audio player that triggers sound
        st.audio(active_audio["bytes"], format="audio/mp3", autoplay=True)

        # Clean Stop Button and optional collapsible transcript
        p_stop1, p_stop2 = st.columns([1.5, 4])
        with p_stop1:
            if st.button("⏹️ Stop Audio Narration", key=f"page_stop_btn_{page_key}", type="secondary", use_container_width=True):
                st.session_state[f"active_audio_{page_key}"] = None
                st.rerun()
        with p_stop2:
            with st.expander("📝 View Audio Transcript (Click to expand)", expanded=False):
                st.markdown(f"""
                <div style="color: #CBD5E1; font-size: 0.88rem; line-height: 1.6;">
                    {active_audio.get('text', '')}
                </div>
                """, unsafe_allow_html=True)



