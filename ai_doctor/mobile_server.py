# -*- coding: utf-8 -*-
"""
MediSense AI Doctor - Mobile App Backend Server
Serves the smartphone web application with PWA installation, native camera scanning,
floating audio player, and FastAPI clinical endpoints.
"""

import os
import io
import qrcode
from pathlib import Path
from dotenv import load_dotenv

ENV_PATH = Path(__file__).parent / ".env"
load_dotenv(dotenv_path=ENV_PATH)

from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Request
from fastapi.responses import HTMLResponse, StreamingResponse, JSONResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, Dict, Any

from languages import SUPPORTED_LANGUAGES
from analyzer import analyze_lab_report, ask_ai_doctor
from services import generate_audio_speech
from sample_generator import create_sample_lab_report_image

app = FastAPI(title="MediSense AI Doctor Mobile API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

STATIC_DIR = Path(__file__).parent / "mobile" / "static"
TEMPLATES_DIR = Path(__file__).parent / "mobile" / "templates"

app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")


def generate_qr_code(url: str):
    """Generates a QR Code image for the phone to scan."""
    qr = qrcode.QRCode(box_size=8, border=2)
    qr.add_data(url)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#0f172a", back_color="#ffffff")
    qr_path = STATIC_DIR / "qr.png"
    img.save(str(qr_path))
    print(f"Generated QR Code for: {url} at {qr_path}")


@app.get("/", response_class=HTMLResponse)
async def index():
    html_path = TEMPLATES_DIR / "index.html"
    with open(html_path, "r", encoding="utf-8") as f:
        return f.read()


@app.post("/api/analyze")
async def api_analyze(
    file: UploadFile = File(...),
    language: str = Form("Tamil (தமிழ்)"),
    symptoms: Optional[str] = Form("")
):
    api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
    if not api_key:
        return JSONResponse(status_code=400, content={"error": "Gemini API key not configured on server."})

    file_bytes = await file.read()
    mime_type = file.content_type or ("application/pdf" if file.filename.lower().endswith(".pdf") else "image/png")

    try:
        report_data = analyze_lab_report(
            api_key=api_key,
            file_bytes=file_bytes,
            mime_type=mime_type,
            language_name=language,
            additional_notes=symptoms or ""
        )
        return report_data
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})


@app.get("/api/sample")
async def api_sample(language: str = "Tamil (தமிழ்)"):
    api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
    if not api_key:
        return JSONResponse(status_code=400, content={"error": "Gemini API key not configured on server."})

    sample_png = create_sample_lab_report_image()
    try:
        report_data = analyze_lab_report(
            api_key=api_key,
            file_bytes=sample_png,
            mime_type="image/png",
            language_name=language,
            additional_notes="Feeling exhausted lately and body weakness"
        )
        return report_data
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})


@app.get("/api/audio")
async def api_audio(text: str, lang: str = "English"):
    lang_code = "en"
    for k, v in SUPPORTED_LANGUAGES.items():
        if k == lang or v.get("native") in lang or v.get("label") in lang:
            lang_code = v["code"]
            break

    audio_bytes = generate_audio_speech(text, lang_code=lang_code)
    if not audio_bytes:
        raise HTTPException(status_code=500, detail="Could not generate audio")

    return StreamingResponse(io.BytesIO(audio_bytes), media_type="audio/mp3")


class ChatRequest(BaseModel):
    question: str
    context: Optional[Dict[str, Any]] = None
    language: str = "Tamil (தமிழ்)"


@app.post("/api/chat")
async def api_chat(req: ChatRequest):
    api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
    if not api_key:
        return {"reply": "Please configure API key."}

    reply = ask_ai_doctor(
        api_key=api_key,
        report_context=req.context or {},
        chat_history=[],
        user_question=req.question,
        language_name=req.language
    )
    return {"reply": reply}


if __name__ == "__main__":
    import uvicorn
    # Generate QR Code for Mobile URL
    mobile_url = "http://192.168.1.14:8000"
    generate_qr_code(mobile_url)
    print("\n" + "=" * 55)
    print(" MediSense AI Doctor Mobile App Server Running!")
    print(f" Open on your smartphone: {mobile_url}")
    print("=" * 55 + "\n")
    uvicorn.run(app, host="0.0.0.0", port=8000)