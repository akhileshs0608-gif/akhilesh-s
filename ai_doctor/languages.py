# -*- coding: utf-8 -*-
"""
Language definitions and prompts for MediSense AI Doctor.
"""

SUPPORTED_LANGUAGES = {
    "English": {
        "code": "en",
        "label": "English",
        "native": "English",
        "greeting": "Hello! I have reviewed your lab report. Here is a clear, patient-friendly summary and personalized health advice.",
        "prompt_question": "In which language would you like me to explain your lab report?",
    },
    "Hindi (हिंदी)": {
        "code": "hi",
        "label": "Hindi",
        "native": "हिंदी",
        "greeting": "नमस्ते! मैंने आपकी लैब रिपोर्ट की समीक्षा की है। यहाँ आपके लिए आसान भाषा में रिपोर्ट का सारांश और आहार सलाह दी गई है।",
        "prompt_question": "आप किस भाषा में अपनी लैब रिपोर्ट का सारांश और सलाह समझना चाहते हैं?",
    },
    "Telugu (తెలుగు)": {
        "code": "te",
        "label": "Telugu",
        "native": "తెలుగు",
        "greeting": "నమస్కారం! నేను మీ ల్యాబ్ రిపోర్టును పరిశీలించాను. ఇక్కడ మీకు అర్థమయ్యే రీతిలో సారాంశం మరియు ఆహార సలహాలు ఉన్నాయి.",
        "prompt_question": "మీ ల్యాబ్ నివేదిక వివరాలను మీరు ఏ భాషలో తెలుసుకోవాలనుకుంటున్నారు?",
    },
    "Tamil (தமிழ்)": {
        "code": "ta",
        "label": "Tamil",
        "native": "தமிழ்",
        "greeting": "வணக்கம்! உங்கள் மருத்துவ பரிசோதனை அறிக்கையை நான் ஆய்வு செய்துள்ளேன். எளிய முறையில் விளக்கமும் உணவு ஆலோசனையும் இதோ.",
        "prompt_question": "உங்கள் மருத்துவ அறிக்கையை எந்த மொழியில் விளக்க வேண்டும் என்று விரும்புகிறீர்கள்?",
    },
    "Bengali (বাংলা)": {
        "code": "bn",
        "label": "Bengali",
        "native": "বাংলা",
        "greeting": "নমস্কার! আমি আপনার ল্যাব রিপোর্টটি বিশ্লেষণ করেছি। এখানে আপনার জন্য সহজ ভাষায় সারসংক্ষেপ এবং খাদ্য পরামর্শ রয়েছে।",
        "prompt_question": "আপনি কোন ভাষায় আপনার ল্যাব রিপোর্টের ব্যাখ্যা পেতে চান?",
    },
    "Marathi (मराठी)": {
        "code": "mr",
        "label": "Marathi",
        "native": "मराठी",
        "greeting": "नमस्कार! मी आपल्या लॅब रिपोर्टचे विश्लेषण केले आहे. येथे आपल्यासाठी सोप्या भाषेत सारांश आणि आहाराचा सल्ला दिला आहे.",
        "prompt_question": "आपल्याला लॅब रिपोर्टचा सारांश कोणत्या भाषेत समजून घ्यायचा आहे?",
    },
    "Gujarati (ગુજરાતી)": {
        "code": "gu",
        "label": "Gujarati",
        "native": "ગુજરાતી",
        "greeting": "નમસ્તે! મેં તમારા લેબ રિપોર્ટની સમીક્ષા કરી છે. અહીં તમારા માટે સરળ ભાષામાં સારાંશ અને આહાર માર્ગદર્શન આપેલ છે.",
        "prompt_question": "તમે કઈ ભાષામાં તમારા લેબ રિપોર્ટનો સારાંશ અને સલાહ મેળવવા માંગો છો?",
    },
    "Kannada (ಕನ್ನಡ)": {
        "code": "kn",
        "label": "Kannada",
        "native": "ಕನ್ನಡ",
        "greeting": "ನಮಸ್ಕಾರ! ನಿಮ್ಮ ಲ್ಯಾಬ್ ವರದಿಯನ್ನು ನಾನು ಪರಿಶೀಲಿಸಿದ್ದೇನೆ. ಸುಲಭವಾಗಿ ಅರ್ಥವಾಗುವಂತೆ ಸಾರಾಂಶ ಮತ್ತು ಆಹಾರ ಸಲಹೆಗಳು ಇಲ್ಲಿವೆ.",
        "prompt_question": "ನಿಮ್ಮ ಲ್ಯಾಬ್ ವರದಿಯ ಸಾರಾಂಶವನ್ನು ನೀವು ಯಾವ ಭಾಷೆಯಲ್ಲಿ ತಿಳಿಯಲು ಬಯಸುತ್ತೀರಿ?",
    },
    "Malayalam (മലയാളം)": {
        "code": "ml",
        "label": "Malayalam",
        "native": "മലയാളം",
        "greeting": "നമസ്കാരം! നിങ്ങളുടെ ലാബ് റിപ്പോർട്ട് ഞാൻ വിശദമായി പരിശോധിച്ചു. ലളിതമായ സംഗ്രഹവും ഭക്ഷണ നിർദ്దేశങ്ങളും താഴെ നൽകുന്നു.",
        "prompt_question": "ഏത് ഭാഷയിലാണ് നിങ്ങളുടെ ലാബ് റിപ്പോർട്ട് വിശദീകരിക്കേണ്ടത്?",
    },
    "Spanish (Español)": {
        "code": "es",
        "label": "Spanish",
        "native": "Español",
        "greeting": "¡Hola! He revisado los resultados de su laboratorio. Aquí tiene un resumen claro y recomendaciones nutricionales.",
        "prompt_question": "¿En qué idioma le gustaría que le explique su informe de laboratorio?",
    },
    "French (Français)": {
        "code": "fr",
        "label": "French",
        "native": "Français",
        "greeting": "Bonjour ! J'ai examiné vos analyses médicales. Voici un résumé clair avec des conseils nutritionnels adaptés.",
        "prompt_question": "Dans quelle langue souhaitez-vous que j'explique votre rapport de laboratoire ?",
    },
    "German (Deutsch)": {
        "code": "de",
        "label": "German",
        "native": "Deutsch",
        "greeting": "Hallo! Ich habe Ihre Laborergebnisse überprüft. Hier ist eine verständliche Zusammenfassung und Ernährungsempfehlungen.",
        "prompt_question": "In welcher Sprache möchten Sie die Erklärung Ihres Laborberichts erhalten?",
    },
    "Arabic (العربية)": {
        "code": "ar",
        "label": "Arabic",
        "native": "العربية",
        "greeting": "مرحبًا! لقد راجعت تقرير الفحوصات الطبية الخاص بك. إليك ملخصًا مبسطًا مع نصائح غذائية مناسبة.",
        "prompt_question": "بأي لغة تفضل أن أشرح لك نتائج تقريرك الطبي؟",
    },
}