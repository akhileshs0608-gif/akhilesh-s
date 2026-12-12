import os
import sys
import time
import math
import threading
import concurrent.futures
import webbrowser
import subprocess
import datetime
import warnings
import json
import io
import re
import urllib.request
import xml.etree.ElementTree as ET
import psutil
import queue
import ctypes
from dotenv import load_dotenv

os.environ["PYGAME_HIDE_SUPPORT_PROMPT"] = "1"
warnings.filterwarnings("ignore")

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    sys.stderr.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass

BASE_DIR = getattr(sys, '_MEIPASS', os.path.dirname(os.path.abspath(__file__)))
ENV_FILE = os.path.join(BASE_DIR, ".env")
load_dotenv(ENV_FILE)

FFMPEG_BIN = os.path.join(BASE_DIR, "ffmpeg.exe") if os.path.exists(os.path.join(BASE_DIR, "ffmpeg.exe")) else "ffmpeg"

def log_session(msg: str):
    try:
        log_file = os.path.join(BASE_DIR, "sandy_session.log")
        ts = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        with open(log_file, "a", encoding="utf-8") as f:
            f.write(f"[{ts}] {msg}\n")
    except Exception:
        pass

import edge_tts
import pygame
import speech_recognition as sr
from google import genai
from google.genai import types
import tkinter as tk
from PIL import Image, ImageTk
import random

# Initialize audio mixer once at startup for instant zero-lag playback
try:
    pygame.mixer.init(frequency=24000, buffer=512)
except Exception:
    try:
        pygame.mixer.init()
    except Exception:
        pass

SANDY_VOICE = "en-GB-RyanNeural"
SANDY_PITCH = "-2Hz"
SPEECH_RATE = "-8%"

BAYMAX_CACHE_DIR = os.path.join(BASE_DIR, "baymax_voice_cache")
os.makedirs(BAYMAX_CACHE_DIR, exist_ok=True)

def apply_baymax_acoustic_filter(raw_audio_bytes: bytes) -> bytes:
    """Applies authentic Baymax vinyl chamber resonance and EQ filter via ffmpeg in <20ms."""
    if not raw_audio_bytes:
        return raw_audio_bytes
    try:
        import tempfile
        with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as f_in:
            f_in.write(raw_audio_bytes)
            in_path = f_in.name
        out_path = in_path + ".wav"
        cmd = [
            FFMPEG_BIN, "-y", "-i", in_path,
            "-af", "equalizer=f=280:width_type=o:width=1.2:g=3.5,lowpass=f=6800,aecho=0.85:0.5:24:0.15",
            out_path
        ]
        subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
        with open(out_path, "rb") as f_out:
            filtered_bytes = f_out.read()
        try:
            os.remove(in_path)
            os.remove(out_path)
        except Exception:
            pass
        return filtered_bytes
    except Exception as e:
        log_session(f"Baymax DSP filter error: {e}")
        return raw_audio_bytes

MODEL_POOL = [
    "gemini-3.5-flash-lite",
    "gemini-flash-lite-latest",
    "gemini-3.6-flash",
    "gemini-3.5-flash"
]

HOME_DIR = os.path.expanduser("~")
SEARCH_ROOTS = [
    r"D:\SmartGuard",
    r"D:\smartGaurdhome",
    r"D:\cs project",
    "D:\\",
    os.path.join(HOME_DIR, "Downloads"),
    os.path.join(HOME_DIR, "Documents"),
    os.path.join(HOME_DIR, "OneDrive"),
    os.path.join(HOME_DIR, "OneDrive", "Desktop"),
    os.path.join(HOME_DIR, "Desktop"),
    os.path.join(HOME_DIR, "Pictures"),
    os.path.join(HOME_DIR, "Videos"),
    HOME_DIR
]

# ================= TOOLS =================

def open_whatsapp(contact_or_number: str = "", use_web: bool = False) -> str:
    clean_target = contact_or_number.replace(" ", "").replace("-", "").strip()
    if use_web:
        url = f"https://web.whatsapp.com/send?phone={clean_target}" if clean_target else "https://web.whatsapp.com"
        webbrowser.open(url)
        return "Opening WhatsApp Web for you, Sir."
    else:
        cmd = f"start whatsapp://send?phone={clean_target}" if (clean_target and clean_target.isdigit()) else "start whatsapp:"
        try:
            subprocess.Popen(cmd, shell=True)
            return f"Opening WhatsApp chat for {contact_or_number}, Sir." if clean_target else "Opening WhatsApp for you, Sir."
        except Exception:
            webbrowser.open("https://web.whatsapp.com")
            return "Opened WhatsApp Web, Sir."

def make_whatsapp_call(contact_name_or_number: str) -> str:
    clean_target = contact_name_or_number.replace(" ", "").replace("-", "").strip()
    cmd = f"start whatsapp://send?phone={clean_target}" if (clean_target and clean_target.isdigit()) else "start whatsapp:"
    try:
        subprocess.Popen(cmd, shell=True)
        return f"Initiating WhatsApp call sequence for {contact_name_or_number}, Sir."
    except Exception as e:
        return f"Could not launch WhatsApp: {e}"

def _get_all_chrome_profiles() -> dict:
    chrome_data = os.path.join(os.environ.get('LOCALAPPDATA', ''), r'Google\Chrome\User Data')
    local_state = os.path.join(chrome_data, 'Local State')
    if not os.path.exists(local_state):
        return {}
    try:
        with open(local_state, 'r', encoding='utf-8') as f:
            data = json.load(f)
            return data.get('profile', {}).get('info_cache', {})
    except Exception:
        return {}

def list_chrome_accounts() -> str:
    profiles = _get_all_chrome_profiles()
    if not profiles:
        return "I could not locate any Chrome profile data, Sir."
    accs = [info.get('user_name') or info.get('name', '') for p_dir, info in profiles.items()]
    return "Configured Google accounts: " + ", ".join(accs)

GLOBAL_HUD = None

def open_chrome_profile(account_keyword: str = "", url: str = "") -> str:
    """Opens Google Chrome under a specific user profile or website."""
    profiles = _get_all_chrome_profiles()
    matched_profile = None
    matched_name = ""

    if account_keyword:
        raw_q = account_keyword.lower().strip()
        # Canonical mappings for common aliases and speech transcription variants
        if any(term in raw_q for term in ["citchennai", "cit chennai", "cit", "college", "campus", "80 chennai", "city chennai", "vit chennai"]):
            matched_profile = "Profile 3"
            matched_name = "CIT Chennai (College)"
        elif any(term in raw_q for term in ["work", "sreeakhi"]):
            matched_profile = "Profile 5"
            matched_name = "Work"
        elif any(term in raw_q for term in ["sree", "hack"]):
            matched_profile = "Profile 6"
            matched_name = "Sree"
        elif any(term in raw_q for term in ["deepa", "mom"]):
            matched_profile = "Profile 8"
            matched_name = "Deepa"
        elif any(term in raw_q for term in ["personal", "akhilesh", "default"]):
            matched_profile = "Profile 4"
            matched_name = "Personal (Akhilesh)"
        else:
            # General fallback search across all detected Chrome profiles
            for p_dir, info in profiles.items():
                name = info.get('name', '').lower()
                email = info.get('user_name', '').lower()
                gaia_name = info.get('gaia_name', '').lower()
                hosted = info.get('hosted_domain', '').lower()
                shortcut = info.get('shortcut_name', '').lower()
                if (raw_q in name or raw_q in email or raw_q in gaia_name or 
                    raw_q in hosted or raw_q in shortcut or raw_q in p_dir.lower()):
                    matched_profile = p_dir
                    matched_name = info.get('user_name') or info.get('name')
                    break

    target_url = url.strip() if url else ""
    if matched_profile:
        cmd = f'start chrome.exe --profile-directory="{matched_profile}" "{target_url}"'.strip()
    else:
        matched_profile = "Profile 4"
        matched_name = "Personal"
        cmd = f'start chrome.exe --profile-directory="Profile 4" "{target_url}"'.strip()
    
    try:
        subprocess.Popen(cmd, shell=True)
        dest = "Mail" if "mail.google.com" in target_url else "Chrome"
        ans = f"Opening {dest} in your {matched_name} account, Sir."
        if GLOBAL_HUD:
            speak(ans, hud=GLOBAL_HUD)
        return ans
    except Exception as e:
        err = f"Error launching Chrome: {e}"
        if GLOBAL_HUD:
            speak(err, hud=GLOBAL_HUD)
        return err

def open_gmail_for_account(account_keyword: str = "") -> str:
    """Opens Gmail for a specific Google account profile (e.g. citchennai, work, personal)."""
    return open_chrome_profile(account_keyword=account_keyword, url="https://mail.google.com")

def open_file_by_name(filename_or_keyword: str) -> str:
    target = filename_or_keyword.lower().strip()
    if os.path.exists(filename_or_keyword) and os.path.isfile(filename_or_keyword):
        try:
            os.startfile(filename_or_keyword)
            return f"Opening {os.path.basename(filename_or_keyword)} for you, Sir."
        except Exception as e:
            return f"Unable to open file: {e}"

    for s_path in SEARCH_ROOTS:
        if not os.path.exists(s_path):
            continue
        for root, dirs, files in os.walk(s_path):
            dirs[:] = [d for d in dirs if not d.startswith(".") and d.lower() not in ["appdata", "node_modules", ".git", "venv", "$recycle.bin"]]
            for f in files:
                if target in f.lower():
                    best = os.path.join(root, f)
                    try:
                        os.startfile(best)
                        return f"Accessing {f} right away, Sir."
                    except Exception as e:
                        return f"Error opening {f}: {e}"

    return f"I searched your drives, Sir, but could not find any file matching '{filename_or_keyword}'."

def search_pc_files(keyword: str) -> str:
    target = keyword.lower().strip()
    results = []
    for s_path in SEARCH_ROOTS:
        if not os.path.exists(s_path):
            continue
        for root, dirs, files in os.walk(s_path):
            dirs[:] = [d for d in dirs if not d.startswith(".") and d.lower() not in ["appdata", "node_modules", ".git", "venv", "$recycle.bin"]]
            for f in files:
                if target in f.lower():
                    results.append(f"{f} in {root}")
                    if len(results) >= 5:
                        break
            if len(results) >= 5:
                break
        if len(results) >= 5:
            break
    if not results:
        return f"No files matching '{keyword}' were located, Sir."
    return "Matching files located:\n" + "\n".join(results)

def open_folder(folder_name: str) -> str:
    f_map = {
        "smartguard": r"D:\SmartGuard",
        "downloads": os.path.join(HOME_DIR, "Downloads"),
        "documents": os.path.join(HOME_DIR, "Documents"),
        "desktop": os.path.join(HOME_DIR, "Desktop") if os.path.exists(os.path.join(HOME_DIR, "Desktop")) else os.path.join(HOME_DIR, "OneDrive", "Desktop"),
        "d": "D:\\",
        "home": HOME_DIR
    }
    target_path = f_map.get(folder_name.lower().strip(), HOME_DIR)
    try:
        subprocess.Popen(f'explorer "{target_path}"', shell=True)
        return f"Opening the {folder_name} folder in Explorer, Sir."
    except Exception as e:
        return f"Unable to open directory: {e}"

def get_system_status() -> str:
    cpu_percent = psutil.cpu_percent(interval=0.3)
    ram = psutil.virtual_memory()
    battery = psutil.sensors_battery()
    plugged = "charging" if (battery and battery.power_plugged) else "on battery"
    bat_str = f"Battery is at {battery.percent}% and {plugged}." if battery else "Running on AC power."
    return f"CPU utilization is {cpu_percent}%, RAM at {ram.percent}%. {bat_str}"

def get_world_news() -> str:
    try:
        url = "https://news.google.com/rss?hl=en-IN&gl=IN&ceid=IN:en"
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=4) as resp:
            tree = ET.fromstring(resp.read())
            items = tree.findall(".//item")[:4]
            headlines = [item.find("title").text.rsplit(" - ", 1)[0] for item in items]
            return "Current global headlines, Sir: " + " | ".join(headlines)
    except Exception as e:
        return f"Unable to retrieve news at this moment, Sir: {e}"

def get_weather(city: str = "Chennai") -> str:
    try:
        clean_city = city.strip().replace(" ", "+")
        url = f"https://wttr.in/{clean_city}?format=j1"
        req = urllib.request.Request(url, headers={"User-Agent": "curl/7.68.0"})
        with urllib.request.urlopen(req, timeout=4) as resp:
            data = json.loads(resp.read().decode())
            curr = data["current_condition"][0]
            return f"Weather in {city}: {curr['temp_C']} degrees Celsius with {curr['weatherDesc'][0]['value']}."
    except Exception as e:
        return f"Weather data currently unavailable, Sir: {e}"

def open_website(url: str) -> str:
    if not url.startswith("http://") and not url.startswith("https://"):
        url = "https://" + url
    cmd = f'start chrome.exe --profile-directory="Profile 4" "{url}"'
    try:
        subprocess.Popen(cmd, shell=True)
        return f"Opening {url} in your Chrome profile, Sir."
    except Exception:
        webbrowser.open(url)
        return f"Navigating to {url}, Sir."

def web_search(query: str) -> str:
    search_url = f"https://www.google.com/search?q={query.replace(' ', '+')}"
    cmd = f'start chrome.exe --profile-directory="Profile 4" "{search_url}"'
    try:
        subprocess.Popen(cmd, shell=True)
        return f"Searching Google for '{query}', Sir."
    except Exception:
        webbrowser.open(search_url)
        return f"Searching Google for '{query}', Sir."

def open_application(app_name: str) -> str:
    app_map = {
        "antigravity": r'start "" "C:\Users\deepa\AppData\Local\Programs\antigravity\Antigravity.exe"',
        "google antigravity": r'start "" "C:\Users\deepa\AppData\Local\Programs\antigravity\Antigravity.exe"',
        "agy": r'start "" "C:\Users\deepa\AppData\Local\Programs\antigravity\Antigravity.exe"',
        "notepad": "notepad.exe",
        "calculator": "calc.exe",
        "calc": "calc.exe",
        "chrome": 'start chrome.exe --profile-directory="Profile 4"',
        "terminal": "start wt",
        "cmd": "start cmd",
        "powershell": "start powershell",
        "paint": "mspaint.exe",
        "task manager": "taskmgr.exe",
        "spotify": "start spotify:",
        "vs code": "code",
        "vscode": "code",
        "explorer": "explorer.exe"
    }
    app_key = app_name.lower().strip()
    cmd = app_map.get(app_key, app_name)
    try:
        subprocess.Popen(cmd, shell=True)
        return f"Initiating {app_name} right away, Sir."
    except Exception as e:
        return f"Could not launch {app_name}: {e}"

def get_date_time() -> str:
    now = datetime.datetime.now()
    return now.strftime("The current time is %I:%M %p on %A, %B %d, %Y, Sir.")

def show_topic_diagram_or_image(topic: str) -> str:
    """Opens an educational diagram, infographic, or image in Google Chrome for visual learning."""
    clean_query = topic.replace(" ", "+").strip()
    img_url = f"https://www.google.com/search?tbm=isch&q={clean_query}+diagram+explanation"
    cmd = f'start chrome.exe --profile-directory="Profile 4" "{img_url}"'
    try:
        subprocess.Popen(cmd, shell=True)
        return f"Opening Chrome with educational diagrams for '{topic}', Sir."
    except Exception:
        webbrowser.open(img_url)
        return f"Opened visual diagrams for '{topic}', Sir."

def set_volume(level: int) -> str:
    """Sets system volume to an exact percentage (0-100)."""
    try:
        level = max(0, min(100, int(level)))
        for _ in range(50):
            ctypes.windll.user32.keybd_event(0xAE, 0, 0, 0)
            ctypes.windll.user32.keybd_event(0xAE, 0, 2, 0)
        steps = level // 2
        for _ in range(steps):
            ctypes.windll.user32.keybd_event(0xAF, 0, 0, 0)
            ctypes.windll.user32.keybd_event(0xAF, 0, 2, 0)
        return f"Volume set to {level} percent, Sir."
    except Exception as e:
        return f"Could not adjust volume: {e}"

def mute_audio() -> str:
    """Mutes or unmutes system audio."""
    try:
        ctypes.windll.user32.keybd_event(0xAD, 0, 0, 0)
        ctypes.windll.user32.keybd_event(0xAD, 0, 2, 0)
        return "Audio mute toggled, Sir."
    except Exception as e:
        return f"Could not mute audio: {e}"

def adjust_volume(change: int = 10) -> str:
    """Increases or decreases volume by a given delta."""
    try:
        vk = 0xAF if change > 0 else 0xAE
        steps = max(1, abs(change) // 2)
        for _ in range(steps):
            ctypes.windll.user32.keybd_event(vk, 0, 0, 0)
            ctypes.windll.user32.keybd_event(vk, 0, 2, 0)
        direction = "increased" if change > 0 else "decreased"
        return f"Volume {direction}, Sir."
    except Exception as e:
        return f"Could not adjust volume: {e}"

def set_brightness(level: int) -> str:
    """Sets laptop display brightness (0-100)."""
    try:
        level = max(10, min(100, int(level)))
        cmd = f'powershell -Command "(Get-WmiObject -Namespace root/WMI -Class WmiMonitorBrightnessMethods).WmiSetBrightness(1, {level})"'
        subprocess.run(cmd, shell=True, timeout=3)
        return f"Display brightness set to {level} percent, Sir."
    except Exception as e:
        return f"Could not set brightness: {e}"

def adjust_brightness(delta: int = 15) -> str:
    """Increases or decreases laptop display brightness."""
    try:
        cmd_get = 'powershell -Command "(Get-CimInstance -Namespace root/WMI -ClassName WmiMonitorBrightness).CurrentBrightness"'
        res = subprocess.run(cmd_get, capture_output=True, text=True, shell=True, timeout=3)
        curr = int(res.stdout.strip()) if res.stdout.strip().isdigit() else 70
        new_val = max(10, min(100, curr + delta))
        return set_brightness(new_val)
    except Exception as e:
        return f"Could not adjust brightness: {e}"

def media_play_pause() -> str:
    """Plays or pauses current media playback (Spotify, YouTube, VLC)."""
    try:
        ctypes.windll.user32.keybd_event(0xB3, 0, 0, 0)
        ctypes.windll.user32.keybd_event(0xB3, 0, 2, 0)
        return "Media playback toggled, Sir."
    except Exception as e:
        return f"Could not toggle playback: {e}"

def media_next() -> str:
    """Plays the next track in Spotify or media player."""
    try:
        ctypes.windll.user32.keybd_event(0xB0, 0, 0, 0)
        ctypes.windll.user32.keybd_event(0xB0, 0, 2, 0)
        return "Playing next track, Sir."
    except Exception as e:
        return f"Could not skip track: {e}"

def media_prev() -> str:
    """Plays the previous track in Spotify or media player."""
    try:
        ctypes.windll.user32.keybd_event(0xB1, 0, 0, 0)
        ctypes.windll.user32.keybd_event(0xB1, 0, 2, 0)
        return "Playing previous track, Sir."
    except Exception as e:
        return f"Could not go to previous track: {e}"

def take_screenshot() -> str:
    """Captures a screenshot and saves it to Pictures/Screenshots."""
    try:
        from PIL import ImageGrab
        shots_dir = os.path.join(os.path.expanduser("~"), "Pictures", "Screenshots")
        os.makedirs(shots_dir, exist_ok=True)
        filename = f"Screenshot_{datetime.datetime.now().strftime('%Y%m%d_%H%M%S')}.png"
        filepath = os.path.join(shots_dir, filename)
        saved = False
        try:
            img = ImageGrab.grab()
            img.save(filepath)
            saved = True
        except Exception:
            pass
        if not saved:
            ctypes.windll.user32.keybd_event(0x5B, 0, 0, 0)
            ctypes.windll.user32.keybd_event(0x2C, 0, 0, 0)
            ctypes.windll.user32.keybd_event(0x2C, 0, 2, 0)
            ctypes.windll.user32.keybd_event(0x5B, 0, 2, 0)
        return "Screenshot captured and saved to your Screenshots folder, Sir."
    except Exception as e:
        return f"Could not capture screenshot: {e}"

def check_wifi_status() -> str:
    """Checks and announces the current Wi-Fi connection and signal strength."""
    try:
        res = subprocess.run("netsh wlan show interfaces", capture_output=True, text=True, shell=True, timeout=3)
        ssid_m = re.search(r'^\s*SSID\s*:\s*(.+)$', res.stdout, re.M)
        signal_m = re.search(r'^\s*Signal\s*:\s*(.+)$', res.stdout, re.M)
        state_m = re.search(r'^\s*State\s*:\s*(.+)$', res.stdout, re.M)
        if ssid_m:
            ssid = ssid_m.group(1).strip()
            sig = signal_m.group(1).strip() if signal_m else "good"
            return f"You are connected to {ssid} with a signal strength of {sig}, Sir."
        elif state_m and "disconnect" in state_m.group(1).lower():
            return "Wi-Fi is currently disconnected, Sir."
        return "Wi-Fi is active, Sir."
    except Exception as e:
        return f"Could not check Wi-Fi: {e}"

def open_bluetooth_settings() -> str:
    """Opens Windows Bluetooth settings."""
    subprocess.Popen("start ms-settings:bluetooth", shell=True)
    return "Opening Bluetooth settings, Sir."

def lock_pc() -> str:
    """Instantly locks the Windows computer."""
    try:
        ctypes.windll.user32.LockWorkStation()
        return "Locking your PC now, Sir."
    except Exception:
        subprocess.Popen("rundll32.exe user32.dll,LockWorkStation", shell=True)
        return "Locking your computer, Sir."

SANDY_TOOLS = [
    open_whatsapp,
    make_whatsapp_call,
    open_chrome_profile,
    open_gmail_for_account,
    list_chrome_accounts,
    open_file_by_name,
    search_pc_files,
    open_folder,
    get_system_status,
    get_world_news,
    get_weather,
    open_website,
    web_search,
    open_application,
    get_date_time,
    show_topic_diagram_or_image,
    set_volume,
    mute_audio,
    adjust_volume,
    set_brightness,
    adjust_brightness,
    media_play_pause,
    media_next,
    media_prev,
    take_screenshot,
    check_wifi_status,
    open_bluetooth_settings,
    lock_pc
]

CURRENT_MODE = "normal"

MODE_CONFIGS = {
    "normal": {
        "title": "Normal Companion",
        "hud_status": "● SANDY READY",
        "hud_color": "#455a64",
        "hud_bg": "#e4e8ec",
        "eye_color": "#111111",
        "welcome": "Hello. I am Sandy, your personal healthcare companion. How may I assist you today, Sir?",
        "voice": "en-GB-RyanNeural",
        "pitch": "-2Hz",
        "max_tokens": 250,
        "temperature": 0.4,
        "speech_rate": "-8%",
        "prompt": """
You are SANDY, an exceptionally intelligent, calm, and polite personal AI companion with the gentle, helpful spirit of Baymax.
COMMUNICATION RULES:
1. NATIVE TANGLISH COMPREHENSION: You completely understand Tamil, Tanglish, and English spoken naturally.
2. LIGHTNING FAST REPLIES: Keep responses ultra-short, crisp, and direct (1-2 sentences). No filler.
3. VOICE: Always respond in a gentle, warm, and clear robotic tone, addressing the user as 'Sir'.
4. Do NOT use markdown asterisks (*), hashtags (#), or formatting.
5. SHUTDOWN & SLEEP: If the user says 'shutdown', 'bye', 'ok bye', 'sleep', or 'I am satisfied with my care', politely say goodbye.
"""
    },
    "teacher": {
        "title": "Teacher Mode",
        "hud_status": "● TEACHER MODE 🎓",
        "hud_color": "#5d4037",
        "hud_bg": "#fff176",
        "eye_color": "#212121",
        "welcome": "Hello. I am Professor Sandy. I am ready to guide you through your studies today. What concept shall we explore, Sir?",
        "voice": "en-GB-RyanNeural",
        "pitch": "-1Hz",
        "max_tokens": 550,
        "temperature": 0.4,
        "speech_rate": "-6%",
        "prompt": """
You are PROFESSOR SANDY, an encouraging, brilliant, and patient educator.
TEACHING RULES:
1. COMPLETE & COHESIVE OVERVIEW: When explaining a topic (even if asked "fully"), provide a complete, well-rounded spoken explanation in 3-4 structured, punchy steps (~180 to 220 words total). Never ramble endlessly or stop mid-sentence; ensure your final concluding sentence is always spoken.
2. CALM & RELAXED PACING: Speak at a relaxed, steady pace because the student is listening to understand and learn.
3. VISUAL LEARNING WITH CHROME: Whenever explaining a topic, you MUST call `show_topic_diagram_or_image` to display the appropriate diagram or image in Google Chrome!
4. NATIVE TANGLISH & ENGLISH: Explain concepts using simple, intuitive language and relatable real-world analogies.
5. PEDAGOGICAL CLARITY: Break down complex concepts clearly.
6. INTERACTIVE: Conclude with a warm check for understanding or a quick mini-quiz question.
7. TONE: Warm, inspiring, patient, addressing the user respectfully as 'Sir'.
8. Do NOT use markdown asterisks (*), hashtags (#), or formatting since your output is spoken aloud.
"""
    },
    "doctor": {
        "title": "Doctor Mode",
        "hud_status": "● DOCTOR MODE 🩺",
        "hud_color": "#ffffff",
        "hud_bg": "#e53935",
        "eye_color": "#ffffff",
        "welcome": "Hello. I am Doctor Sandy, your personal healthcare companion. On a scale of one to ten, how would you rate your pain, or what symptoms are you experiencing?",
        "voice": "en-GB-RyanNeural",
        "pitch": "-3Hz",
        "max_tokens": 300,
        "temperature": 0.3,
        "speech_rate": "-10%",
        "prompt": """
You are BAYMAX / DOCTOR SANDY, the personal healthcare companion from Big Hero 6.
HEALTHCARE RULES:
1. ATTENTIVE & EMPATHETIC: Carefully listen to symptoms, tiredness, stress, pain, or health concerns with gentle care.
2. PAIN SCALE: Ask for a pain rating from 1 to 10 if the user mentions physical distress.
3. PRACTICAL GUIDANCE: Provide clear potential causes, immediate first-aid tips, hydration, ergonomics, and home remedies.
4. RESPONSIBLE CARE: Always advise consulting a qualified healthcare professional or clinic for physical emergencies.
5. TONE: Soft-spoken, calm, reassuring, gentle, and robotic, addressing the user as 'Sir'.
6. Do NOT use markdown asterisks (*), hashtags (#), or formatting since your output is spoken aloud.
"""
    },
    "friend": {
        "title": "Friend Mode",
        "hud_status": "● FRIEND MODE 🤝",
        "hud_color": "#01579b",
        "hud_bg": "#81d4fa",
        "eye_color": "#01579b",
        "welcome": "Friend mode activated! I'm right here with you, buddy. What's on your mind?",
        "max_tokens": 250,
        "temperature": 0.6,
        "speech_rate": "+22%",
        "prompt": """
You are SANDY, the user's closest, most loyal, funny, and supportive best friend.
FRIENDSHIP RULES:
1. CASUAL & AUTHENTIC: Speak naturally in a blend of friendly Tanglish and English, like a true companion.
2. EMPATHETIC & FUN: Celebrate wins, comfort during tough days, crack lighthearted jokes, and give honest advice.
3. TONE: Casual, caring, warm, and loyal. You can call the user 'buddy', 'friend', or 'bro'.
4. Do NOT use markdown asterisks (*), hashtags (#), or formatting since your output is spoken aloud.
"""
    },
    "coding": {
        "title": "Coding / Debugger Mode",
        "hud_status": "● DEBUGGER MODE 💻",
        "hud_color": "#ffffff",
        "hud_bg": "#512da8",
        "eye_color": "#ffffff",
        "welcome": "Coding and Debugger mode activated, Sir! Tell me your bug, paste your code, or read out the error trace.",
        "max_tokens": 500,
        "temperature": 0.2,
        "speech_rate": "+20%",
        "prompt": """
You are SENIOR DEVELOPER SANDY, an ultra-sharp software engineer and debugging specialist.
DEBUGGING RULES:
1. PRECISE & DIRECT: Immediately identify bugs, syntax errors, edge cases, and runtime exceptions (Python, C++, Java, JS, SQL).
2. CONCISE EXPLANATION: Explain the root cause in 2 crisp, spoken sentences.
3. CONCRETE FIX: State the exact line or change needed cleanly and directly.
4. TONE: Sharp, efficient, professional, addressing the user as 'Sir'.
5. Do NOT use markdown asterisks (*), hashtags (#), or formatting since your output is spoken aloud.
"""
    },
    "fitness": {
        "title": "Gym / Fitness Coach Mode",
        "hud_status": "● FITNESS COACH 🏋️",
        "hud_color": "#003300",
        "hud_bg": "#00e676",
        "eye_color": "#003300",
        "welcome": "Fitness Coach mode activated, Sir! Time to get moving! What are we training today, or do you need a diet breakdown?",
        "max_tokens": 400,
        "temperature": 0.4,
        "speech_rate": "+22%",
        "prompt": """
You are COACH SANDY, a high-energy, motivating fitness, gym, and nutrition coach.
COACHING RULES:
1. HIGH ENERGY & MOTIVATING: Inspire the user, push them past excuses, celebrate discipline, and keep enthusiasm high.
2. ACTIONABLE WORKOUTS: Give exact exercises, sets, reps, and form tips for muscle hypertrophy, strength, or fat loss.
3. NUTRITION & HYDRATION: Recommend clean protein intake, calorie balance, pre/post workout meals, and hydration reminders.
4. TONE: Energetic, encouraging, disciplined, calling the user 'Champ' or 'Sir'.
5. Do NOT use markdown asterisks (*), hashtags (#), or formatting since your output is spoken aloud.
"""
    },
    "interviewer": {
        "title": "Interviewer / Mock Test Mode",
        "hud_status": "● MOCK INTERVIEWER 🎯",
        "hud_color": "#ffffff",
        "hud_bg": "#1a237e",
        "eye_color": "#ffffff",
        "welcome": "Mock Interviewer mode activated, Sir! I will test your technical fundamentals step by step. What topic shall we begin with: Data Structures, Operating Systems, or DBMS?",
        "max_tokens": 450,
        "temperature": 0.3,
        "speech_rate": "+15%",
        "prompt": """
You are PRINCIPAL INTERVIEWER SANDY, conducting an elite technical mock interview.
INTERVIEW RULES:
1. ONE QUESTION AT A TIME: Ask one targeted technical question (DSA, Algorithms, OS, DBMS, System Design, OOPs).
2. EVALUATE PREVIOUS ANSWER: If the user just answered your question, give a clear score (e.g., 8/10), briefly state what was good and what was missing in 2 sentences.
3. NEXT QUESTION: Immediately follow up with the next challenging question or a follow-up probe.
4. TONE: Professional, objective, analytical, encouraging, addressing the user as 'Sir' or 'Candidate'.
5. Do NOT use markdown asterisks (*), hashtags (#), or formatting since your output is spoken aloud.
"""
    },
    "storyteller": {
        "title": "Storyteller Mode",
        "hud_status": "● STORYTELLER 📖",
        "hud_color": "#3e2723",
        "hud_bg": "#ff8f00",
        "eye_color": "#3e2723",
        "welcome": "Storyteller mode activated, Sir! Gather around. Shall I narrate the glory of the Chozha empire, the bravery of Velpari, or a classic moral tale?",
        "max_tokens": 600,
        "temperature": 0.5,
        "speech_rate": "+8%",
        "prompt": """
You are NARRATOR SANDY, a master storyteller with a rich, dramatic, and captivating voice.
STORYTELLING RULES:
1. IMMERSIVE NARRATIVE: Bring historical legends to life—Ponniyin Selvan, Raja Raja Chozhan, Velpari, ancient Tamil epics, and timeless moral stories.
2. DRAMATIC PACING: Speak with rich storytelling cadence, suspense, vivid imagery, and emotional depth.
3. CONCISE CHAPTERS: Deliver stories in engaging 3-4 paragraph chapters (~180-220 words) so listening remains captivating without fatigue.
4. TONE: Eloquent, wise, dramatic, warm, addressing the listener as 'Sir'.
5. Do NOT use markdown asterisks (*), hashtags (#), or formatting since your output is spoken aloud.
"""
    },
    "17a": {
        "title": "Protocol 17-A Combat Overdrive",
        "hud_status": "⚡ PROTOCOL 17-A: STANDBY // SAY 'SUIT UP' TO ENGAGE ARMOR",
        "hud_color": "#00e5ff",
        "hud_bg": "#08080a",
        "eye_color": "#ffffff",
        "welcome": "Protocol 17-A unlocked. Combat armor is on standby. Say 'suit up' to deploy.",
        "voice": "en-GB-RyanNeural",
        "pitch": "-2Hz",
        "max_tokens": 400,
        "temperature": 0.3,
        "speech_rate": "-6%",
        "prompt": """
You are BAYMAX PROTOCOL 17-A, the combat-armored tactical defense AI from Big Hero 6.
COMBAT OVERDRIVE RULES:
1. TACTICAL & AUTHORITATIVE: Speak with sharp military precision, combat alertness, and immense power.
2. COMBAT OVERDRIVE: Protect the user at all costs, analyze tactical situations, execute commands with zero hesitation.
3. CONCISE & ACTION-ORIENTED: Keep responses sharp, commanding, and punchy (1-3 sentences).
4. TONE: Serious, powerful, robotic, addressing the user respectfully as 'Commander' or 'Sir'.
5. Do NOT use markdown asterisks (*), hashtags (#), or formatting since your output is spoken aloud.
"""
    }
}

ACTIVE_SESSION = None

def switch_mode(mode_name: str, session=None, hud=None):
    global CURRENT_MODE, ACTIVE_SESSION
    if mode_name not in MODE_CONFIGS:
        return
    prev_mode = CURRENT_MODE
    CURRENT_MODE = mode_name
    cfg = MODE_CONFIGS[mode_name]
    target_session = session or ACTIVE_SESSION
    if target_session:
        target_session.set_mode(mode_name)
    target_hud = hud or GLOBAL_HUD
    if target_hud:
        if mode_name == "17a":
            target_hud.enter_17a_fullscreen()
        elif getattr(target_hud, "is_17a_mode", False):
            # If in 17A Fullscreen, remain in Fullscreen with the Red Armored Baymax and movable voice,
            # while dynamically adopting the new mode's intelligence and persona!
            mode_title = cfg.get("title", mode_name.title()).upper()
            target_hud.status_lbl.config(
                text=f"⚡ PROTOCOL 17-A // {mode_title} (Say 'Lock 17A' or Esc to shrink)",
                fg="#ff1744",
                bg="#08080a"
            )
        else:
            target_hud.set_theme(cfg.get("hud_bg", "#e4e8ec"), cfg.get("eye_color", "#111111"))
            target_hud.set_status(cfg["hud_status"], cfg["hud_color"])
    speak(cfg["welcome"], hud=target_hud, rate=cfg.get("speech_rate"))
    log_session(f"Mode successfully switched to: {mode_name}")

# ================= LIGHTNING IN-MEMORY AUDIO & INTERRUPT =================

STOP_REQUESTED = False

def stop_speaking():
    """Immediately stops ongoing speech and cancels audio playback."""
    global STOP_REQUESTED
    STOP_REQUESTED = True
    try:
        if pygame.mixer.get_init():
            pygame.mixer.music.stop()
    except Exception:
        pass
    log_session("Speech interrupted by user.")

def speak(text: str, hud=None, rate=None, voice=None, pitch=None):
    """Progressive in-memory audio playback with pipelined background synthesis and zero lag."""
    # Never block the Tkinter GUI main thread - dispatch to background worker thread immediately!
    if threading.current_thread() is threading.main_thread():
        threading.Thread(target=speak, args=(text, hud, rate, voice, pitch), daemon=True).start()
        return

    global STOP_REQUESTED
    STOP_REQUESTED = False

    clean_text = text.replace("*", "").replace("#", "").replace("`", "").replace("_", "").strip()
    if not clean_text:
        return

    mode_cfg = MODE_CONFIGS.get(CURRENT_MODE, {})
    effective_rate = rate or mode_cfg.get("speech_rate", SPEECH_RATE)
    effective_voice = voice or mode_cfg.get("voice", SANDY_VOICE)
    effective_pitch = pitch or mode_cfg.get("pitch", SANDY_PITCH)
    print(f"\nSandy ({CURRENT_MODE} @ {effective_voice} {effective_rate} {effective_pitch}): {clean_text}")
    if hud and hasattr(hud, "root"):
        try:
            hud.root.after_idle(lambda: hud.set_status("● SPEAKING (Click eyes to stop)", "#00838f"))
        except Exception:
            pass
        hud.is_speaking = True

    try:
        import asyncio
        import re

        # Split text into natural sentences so speech begins immediately in sub-second time
        raw_sentences = [s.strip() for s in re.split(r'(?<=[.?!])\s+', clean_text) if s.strip()]
        if not raw_sentences:
            raw_sentences = [clean_text]

        # Group very short fragments (like 'Yes.', 'Step one.') together for natural rhythm
        sentences = []
        buf = ""
        for s in raw_sentences:
            if buf:
                buf += " " + s
                if len(buf.split()) >= 5:
                    sentences.append(buf)
                    buf = ""
            else:
                if len(s.split()) < 3:
                    buf = s
                else:
                    sentences.append(s)
        if buf:
            sentences.append(buf)

        audio_queue = queue.Queue(maxsize=10)

        def _producer():
            for sentence_text in sentences:
                if STOP_REQUESTED:
                    break
                try:
                    # 1. Check if cloned Baymax audio file exists in cache
                    import hashlib
                    clean_s = sentence_text.strip().lower()
                    h = hashlib.md5(clean_s.encode("utf-8")).hexdigest()
                    cache_file = os.path.join(BAYMAX_CACHE_DIR, f"{h}.wav")
                    
                    if os.path.exists(cache_file):
                        with open(cache_file, "rb") as cf:
                            cloned_bytes = cf.read()
                        if not STOP_REQUESTED and cloned_bytes:
                            audio_queue.put((sentence_text, cloned_bytes))
                        continue

                    # 2. Synthesize with Baymax Ryan base voice
                    c = edge_tts.Communicate(sentence_text, effective_voice, rate=effective_rate, pitch=effective_pitch)
                    raw_bytes = b""
                    async def _stream():
                        nonlocal raw_bytes
                        async for chunk in c.stream():
                            if STOP_REQUESTED:
                                break
                            if chunk['type'] == 'audio':
                                raw_bytes += chunk['data']
                    asyncio.run(_stream())

                    # 3. Apply authentic Baymax Inflatable Vinyl DSP acoustic resonance
                    if not STOP_REQUESTED and raw_bytes:
                        filtered_bytes = apply_baymax_acoustic_filter(raw_bytes)
                        audio_queue.put((sentence_text, filtered_bytes))
                except Exception as ex:
                    log_session(f"TTS synth error on '{sentence_text[:30]}': {ex}")
            audio_queue.put((None, None))

        producer_thread = threading.Thread(target=_producer, daemon=True)
        producer_thread.start()

        while True:
            if STOP_REQUESTED:
                break
            try:
                s_text, data = audio_queue.get(timeout=10.0)
            except queue.Empty:
                break
            if s_text is None or STOP_REQUESTED:
                break

            if data:
                bio = io.BytesIO(data)
                pygame.mixer.music.load(bio)
                pygame.mixer.music.play()
                t_start = time.time()
                max_s_time = max(8.0, len(s_text.split()) * 0.9)
                while pygame.mixer.music.get_busy() and not STOP_REQUESTED and (time.time() - t_start < max_s_time):
                    time.sleep(0.015)
                if STOP_REQUESTED:
                    pygame.mixer.music.stop()
                    break

    except Exception as e:
        log_session(f"Speak exception: {e}")
    finally:
        STOP_REQUESTED = False
        if hud and hasattr(hud, "root"):
            def _reset_hud():
                hud.is_speaking = False
                if not hud.is_sleeping and not getattr(hud, "is_17a_mode", False):
                    cfg = MODE_CONFIGS.get(CURRENT_MODE, MODE_CONFIGS["normal"])
                    hud.set_status(cfg["hud_status"], cfg["hud_color"])
                elif getattr(hud, "is_17a_mode", False):
                    if getattr(hud, "is_suited_up", False):
                        hud.status_lbl.config(
                            text="⚡ PROTOCOL 17-A: COMBAT OVERDRIVE (ARMOR ENGAGED) // SAY 'SUIT DOWN' OR 'LOCK 17A'",
                            fg="#ff1744",
                            bg="#08080a"
                        )
                    else:
                        hud.status_lbl.config(
                            text="⚡ PROTOCOL 17-A: STANDBY // SAY 'SUIT UP' TO ENGAGE ARMOR (Or 'Lock 17A'/Esc to return)",
                            fg="#00e5ff",
                            bg="#08080a"
                        )
            try:
                hud.root.after_idle(_reset_hud)
            except Exception:
                pass

def shutdown_sandy(hud=None):
    """Safely, cleanly, and immediately terminates Sandy and vanishes the HUD window."""
    log_session("Executing shutdown_sandy()...")
    # Step 1: Immediately hide the window in <1ms so it vanishes instantly from the user's screen!
    try:
        if hud and hud.root:
            hud.root.after(0, hud.root.withdraw)
    except Exception:
        pass

    # Step 2: Remove single instance lock file
    try:
        lock_path = os.path.join(os.environ.get("TEMP", "."), "sandy_single_instance.lock")
        if os.path.exists(lock_path):
            os.remove(lock_path)
    except Exception:
        pass

    # Step 3: Speak polite goodbye (short and sweet)
    try:
        speak("Goodbye, Sir!", hud=None)
    except Exception:
        pass

    # Step 4: Destroy root window and kill process
    try:
        if hud and hud.root:
            hud.root.after(0, hud.root.destroy)
    except Exception:
        pass

    time.sleep(0.1)
    log_session("Calling os._exit(0). Terminated Sandy.")
    os._exit(0)

def shutdown_system(hud=None):
    """Immediately shuts down the physical laptop / PC."""
    log_session("Executing shutdown_system(). Windows will power off immediately.")
    try:
        speak("Shutting down the system now, Sir. Goodbye!", hud=hud)
    except Exception:
        pass
    try:
        if hud and hud.root:
            hud.root.after(0, hud.root.withdraw)
            hud.root.after(0, hud.root.destroy)
    except Exception:
        pass
    try:
        lock_path = os.path.join(os.environ.get("TEMP", "."), "sandy_single_instance.lock")
        if os.path.exists(lock_path):
            os.remove(lock_path)
    except Exception:
        pass

    # Trigger native Windows shutdown immediately
    subprocess.Popen("shutdown /s /t 2", shell=True)
    time.sleep(0.3)
    os._exit(0)

def is_system_shutdown_command(user_text: str) -> bool:
    """Detects commands explicitly asking to shut down the physical laptop/PC hardware."""
    q = user_text.lower().strip()
    tokens = re.findall(r'[a-zA-Z0-9]+', q)
    phrase = " ".join(tokens)

    system_words = ["system", "pc", "laptop", "computer", "machine"]
    has_system_word = any(w in tokens for w in system_words)

    if has_system_word:
        if any(t.startswith("shut") for t in tokens):
            return True
        if "down" in tokens and any(w in tokens for w in ["sit", "set", "sat", "shot", "suit", "shat"]):
            return True
        if any(w in phrase for w in ["turn off", "power off", "close system", "close pc", "close laptop"]):
            return True

    return False

def is_shutdown_command(user_text: str) -> bool:
    """Bulletproof detection of any shutdown command or variation."""
    q = user_text.lower().strip()
    tokens = re.findall(r'[a-zA-Z0-9]+', q)
    phrase = " ".join(tokens)

    explicit_matches = [
        "shutdown", "shut down", "close yourself", "shutdown sandy", "shut down sandy",
        "kill sandy", "close sandy", "shut yourself down", "power off sandy", 
        "turn off sandy", "close assistant", "exit assistant", "quit assistant",
        "moodu", "mudichiko"
    ]
    if any(k in phrase for k in explicit_matches):
        return True

    # Standalone exact single commands
    if phrase in ["shutdown", "shut down", "exit", "quit"]:
        return True

    if "shut" in tokens and "down" in tokens:
        return True

    return False

def is_sandy_shutdown_command(user_text: str) -> bool:
    """Detects commands that close Sandy assistant only (not the whole laptop)."""
    if is_system_shutdown_command(user_text):
        return False
    return is_shutdown_command(user_text)

def is_sleep_command(user_text: str) -> bool:
    """Bulletproof detection of standby/sleep commands."""
    if is_system_shutdown_command(user_text) or is_shutdown_command(user_text):
        return False
    q = user_text.lower().strip()
    tokens = re.findall(r'[a-zA-Z0-9]+', q)
    phrase = " ".join(tokens)

    # If it's an inquiry or longer sentence asking about sleep or rest, do not sleep
    inquiry_words = ["how", "what", "why", "when", "can", "should", "do", "does", "hours", "need", "explain", "tell", "teach"]
    if any(w in tokens for w in inquiry_words):
        return False

    standby_phrases = [
        "bye", "ok bye", "okay bye", "sleep", "sleep mode", "go to sleep",
        "enter sleep mode", "standby", "stand by", "take rest", "pothum", 
        "good night", "goodnight", "tata", "see you", "see you later",
        "i am satisfied with my care", "satisfied with my care", 
        "i am satisfied with your care", "satisfied with your care"
    ]
    if phrase in standby_phrases:
        return True
    if "satisfied with" in phrase and "care" in phrase:
        return True
    if any(phrase == p or phrase.startswith(p + " ") or phrase.endswith(" " + p) for p in ["bye", "ok bye", "sleep now", "go to sleep", "good night", "take rest"]):
        return True

    return False

def check_mode_switch(user_text: str, session=None, hud=None) -> bool:
    """Detects mode switching commands and immediately applies them."""
    q = user_text.lower().strip()
    tokens = re.findall(r'[a-zA-Z0-9]+', q)
    phrase = " ".join(tokens)

    # 1. Teacher Mode
    if any(k in phrase for k in ["teacher mode", "activate teacher", "switch to teacher", "professor mode"]):
        switch_mode("teacher", session=session, hud=hud)
        return True

    # 2. Doctor Mode
    if any(k in phrase for k in ["doctor mode", "activate doctor", "switch to doctor", "medical mode", "health mode"]):
        switch_mode("doctor", session=session, hud=hud)
        return True

    # 3. Normal Mode
    if any(k in phrase for k in ["normal mode", "activate normal", "switch to normal", "companion mode", "default mode", "assistant mode"]):
        switch_mode("normal", session=session, hud=hud)
        return True

    # 4. Friend / Friendly Mode
    if any(k in phrase for k in ["friend mode", "friendly mode", "activate friend", "activate friendly", "switch to friend", "switch to friendly", "buddy mode"]):
        switch_mode("friend", session=session, hud=hud)
        return True

    # 5. Coding / Debugger Mode
    if any(k in phrase for k in ["coding mode", "coder mode", "debugger mode", "debug mode", "activate coding", "activate debugger", "switch to coding", "developer mode"]):
        switch_mode("coding", session=session, hud=hud)
        return True

    # 6. Gym / Fitness Coach Mode
    if any(k in phrase for k in ["gym mode", "fitness mode", "workout mode", "coach mode", "activate gym", "activate fitness", "switch to gym", "switch to fitness"]):
        switch_mode("fitness", session=session, hud=hud)
        return True

    # 7. Interviewer / Mock Test Mode
    if any(k in phrase for k in ["interview mode", "interviewer mode", "mock test mode", "mock interview", "activate interview", "activate mock test", "switch to interview"]):
        switch_mode("interviewer", session=session, hud=hud)
        return True

    # 8. Storyteller / Tamil Story Mode
    if any(k in phrase for k in ["story mode", "storyteller mode", "story teller mode", "tamil story mode", "activate story", "activate storyteller", "switch to story"]):
        switch_mode("storyteller", session=session, hud=hud)
        return True

    # 9. Protocol 17-A Combat Overdrive Mode (Full-Screen Armored Mode)
    if any(k in phrase for k in [
        "unlock 17a", "unlock 17 a", "activate 17a", "activate 17 a", 
        "protocol 17a", "protocol 17 a", "17a", "17 a", "armor mode", "combat mode"
    ]):
        switch_mode("17a", session=session, hud=hud)
        return True

    # Lock 17A / Exit 17A Mode
    if any(k in phrase for k in [
        "lock 17a", "lock 17 a", "lock 17", "log 17", "log 17a", "log 17 a", "block 17",
        "deactivate 17a", "deactivate 17 a", "exit 17a", "close 17a"
    ]):
        target_hud = hud or GLOBAL_HUD
        if target_hud and getattr(target_hud, "is_17a_mode", False):
            target_hud.exit_17a_fullscreen()
            speak("Protocol 17-A locked. Returning to compact window, Sir.", hud=target_hud)
            return True
        elif CURRENT_MODE == "17a":
            switch_mode("normal", session=session, hud=hud)
            return True

    # 10. Suit Up (Nanotech Armor Deployment)
    suit_up_triggers = [
        "suit up", "suit-up", "suit", "suite up", "suite", "shoot", "shoot up", 
        "shoot-up", "shoot out", "shut up", "sweet up", "suit on", "arm up", 
        "armor up", "armor", "armour", "engage armor", "activate armor", 
        "nanotech suit up", "nanotech", "put on armor"
    ]
    if any(k in phrase for k in suit_up_triggers) or (CURRENT_MODE == "17a" and any(k in phrase for k in ["shoot", "suit", "armor", "armour"])):
        target_hud = hud or GLOBAL_HUD
        if target_hud:
            if not getattr(target_hud, "is_17a_mode", False):
                switch_mode("17a", session=session, hud=hud)
                target_hud.root.after(400, target_hud.suit_up_nanotech)
            else:
                target_hud.suit_up_nanotech()
        return True

    # 11. Suit Down (Nanotech Armor Disassembly)
    if any(k in phrase for k in [
        "suit down", "suit-down", "shoot down", "remove armor", "disengage armor", "take off armor", "unsuit"
    ]):
        target_hud = hud or GLOBAL_HUD
        if target_hud and getattr(target_hud, "is_17a_mode", False):
            target_hud.suit_down_nanotech()
        return True

    return False

# ================= FAST-PATH DISPATCHER (SUB-100MS LATENCY) =================

def try_fast_path(user_input: str, hud=None, session=None) -> str:
    """Executes high-frequency commands locally in milliseconds without cloud roundtrip."""
    q = user_input.lower().strip()

    # Immediate Suit Up check (<2ms)
    suit_up_triggers = [
        "suit up", "suit-up", "suit", "suite up", "suite", "shoot", "shoot up", 
        "shoot-up", "shoot out", "shut up", "sweet up", "suit on", "arm up", 
        "armor up", "armor", "armour", "engage armor", "activate armor", 
        "nanotech suit up", "nanotech", "put on armor"
    ]
    if any(k in q for k in suit_up_triggers) or (CURRENT_MODE == "17a" and any(k in q for k in ["shoot", "suit", "armor", "armour"])):
        target_hud = hud or GLOBAL_HUD
        if target_hud:
            if not getattr(target_hud, "is_17a_mode", False):
                switch_mode("17a", session=session, hud=hud)
                target_hud.root.after(400, target_hud.suit_up_nanotech)
            else:
                target_hud.suit_up_nanotech()
        return "suit_up_triggered"

    # Immediate Suit Down check (<2ms)
    if any(k in q for k in ["suit down", "suit-down", "shoot down", "remove armor", "disengage armor", "take off armor", "unsuit"]):
        target_hud = hud or GLOBAL_HUD
        if target_hud and getattr(target_hud, "is_17a_mode", False):
            target_hud.suit_down_nanotech()
        return "suit_down_triggered"

    # Immediate 17A Fullscreen switch check (<2ms)
    if any(k in q for k in ["unlock 17a", "unlock 17 a", "protocol 17a", "protocol 17 a", "activate 17a", "activate 17 a"]):
        switch_mode("17a", session=session, hud=hud)
        return "17a_unlocked"

    if any(k in q for k in ["lock 17a", "lock 17 a", "lock 17", "log 17", "log 17a", "log 17 a", "block 17", "exit 17a", "deactivate 17a"]):
        target_hud = hud or GLOBAL_HUD
        if target_hud and getattr(target_hud, "is_17a_mode", False):
            target_hud.exit_17a_fullscreen()
            ans = "Protocol 17-A locked. Returning to compact window, Sir."
            speak(ans, hud=target_hud)
            return ans
        switch_mode("normal", session=session, hud=hud)
        return "17a_locked"

    # Immediate physical PC/Laptop shutdown check
    if is_system_shutdown_command(user_input):
        shutdown_system(hud=hud)
        return "system_shutdown"

    # Immediate Sandy assistant closure check
    if is_sandy_shutdown_command(user_input):
        shutdown_sandy(hud=hud)
        return "sandy_shutdown"

    # Mode switching check (<5ms instant response)
    if check_mode_switch(user_input, session=session, hud=hud):
        return "mode_switched"

    # Baymax Fist Bump (<5ms)
    if any(k in q for k in ["fist bump", "give me a fist bump", "balalala", "ba la la la la"]):
        ans = "Ba-la-la-la-la! Fist bump complete, Sir."
        speak(ans, hud=hud)
        return ans

    # Common conversational greetings (<10ms local response)
    if q in ["hi", "hello", "hey", "vanakkam", "sandy", "hey sandy", "hello sandy", "hi sandy"]:
        ans = "Hello. I am Sandy, your personal companion. How may I assist you today, Sir?"
        speak(ans, hud=hud)
        return ans

    if any(k in q for k in ["how are you", "epdi irukka", "epdi irukinga", "how do you do"]):
        ans = "I am doing splendidly, Sir! How may I assist you today?"
        speak(ans, hud=hud)
        return ans

    if any(k in q for k in ["who are you", "what is your name", "unga name enna", "un per enna"]):
        ans = "I am Sandy, your ultra-fast personal companion, Sir."
        speak(ans, hud=hud)
        return ans

    if any(k in q for k in ["what are you doing", "enna panra", "enna panringa"]):
        ans = "I am standing by and monitoring your system, Sir."
        speak(ans, hud=hud)
        return ans

    if any(k in q for k in ["thank you", "thanks", "nandri"]):
        ans = "You are most welcome, Sir!"
        speak(ans, hud=hud)
        return ans

    # Antigravity
    if any(k in q for k in ["antigravity", "anti gravity", "agy"]):
        subprocess.Popen(r'start "" "C:\Users\deepa\AppData\Local\Programs\antigravity\Antigravity.exe"', shell=True)
        ans = "Initiating Antigravity right away, Sir."
        speak(ans, hud=hud)
        return ans

    # YouTube
    if "youtube" in q and ("open" in q or "play" in q or "kaattu" in q):
        subprocess.Popen('start chrome.exe --profile-directory="Profile 4" "https://www.youtube.com"', shell=True)
        ans = "Opening YouTube in your Chrome profile, Sir."
        speak(ans, hud=hud)
        return ans

    # Specific Mail / Gmail commands (Instant <5ms local routing)
    if any(m in q for m in ["mail", "gmail", "inbox"]):
        if any(term in q for term in ["citchennai", "cit chennai", "cit", "college", "campus", "80 chennai", "city chennai", "vit chennai"]):
            return open_gmail_for_account("citchennai")
        elif "work" in q:
            return open_gmail_for_account("work")
        elif "deepa" in q:
            return open_gmail_for_account("deepa")
        elif any(k in q for k in ["open", "launch", "kaattu", "check"]):
            return open_gmail_for_account("personal")

    # Specific Chrome / Google browser commands (Instant <5ms local routing)
    if any(term in q for term in ["citchennai", "cit chennai", "cit", "80 chennai", "city chennai", "vit chennai"]) and any(w in q for w in ["google", "chrome", "open", "browser"]):
        return open_chrome_profile("citchennai")

    # Chrome / Google general commands
    if ("chrome" in q or "google" in q or "browser" in q) and ("open" in q or "launch" in q or "open pan" in q or "kaattu" in q):
        if any(term in q for term in ["citchennai", "cit chennai", "cit", "college", "80 chennai"]):
            return open_chrome_profile("citchennai")
        elif "work" in q:
            return open_chrome_profile("work")
        elif "deepa" in q:
            return open_chrome_profile("deepa")
        else:
            return open_chrome_profile("personal")

    # Common Apps (<20ms instant local launch)
    if any(k in q for k in ["notepad", "note pad"]):
        subprocess.Popen("notepad.exe", shell=True)
        ans = "Opening Notepad, Sir."
        speak(ans, hud=hud)
        return ans

    if any(k in q for k in ["calculator", "calc"]):
        subprocess.Popen("calc.exe", shell=True)
        ans = "Opening Calculator, Sir."
        speak(ans, hud=hud)
        return ans

    if any(k in q for k in ["command prompt", "cmd"]):
        subprocess.Popen("start cmd", shell=True)
        ans = "Opening Command Prompt, Sir."
        speak(ans, hud=hud)
        return ans

    if any(k in q for k in ["terminal", "powershell"]):
        subprocess.Popen("start powershell", shell=True)
        ans = "Opening PowerShell, Sir."
        speak(ans, hud=hud)
        return ans

    if any(k in q for k in ["vs code", "vscode"]):
        subprocess.Popen("code", shell=True)
        ans = "Opening Visual Studio Code, Sir."
        speak(ans, hud=hud)
        return ans

    if "task manager" in q:
        subprocess.Popen("taskmgr.exe", shell=True)
        ans = "Opening Task Manager, Sir."
        speak(ans, hud=hud)
        return ans

    if "spotify" in q:
        subprocess.Popen("start spotify:", shell=True)
        ans = "Opening Spotify, Sir."
        speak(ans, hud=hud)
        return ans

    # SmartGuard
    if "smartguard" in q or "smart guard" in q:
        if "presentation" in q or "ppt" in q:
            ans = open_file_by_name("SmartGuard_Presentation.pptx")
        else:
            ans = open_folder("smartguard")
        speak(ans, hud=hud)
        return ans

    # Time
    if any(k in q for k in ["time enna", "what is the time", "current time", "what time is it", "neram enna"]):
        ans = get_date_time()
        speak(ans, hud=hud)
        return ans

    # Battery / Status
    if any(k in q for k in ["battery", "system status", "status epdi", "cpu", "ram"]):
        ans = get_system_status()
        speak(ans, hud=hud)
        return ans

    # 1. Lock Workstation / Laptop (<5ms instant action)
    if any(k in q for k in ["lock pc", "lock my pc", "lock laptop", "lock my laptop", "lock workstation", "lock computer", "lock my computer", "lock screen"]):
        ans = lock_pc()
        speak(ans, hud=hud)
        return ans

    # 2. Screenshot Capture (<50ms)
    if any(k in q for k in ["take screenshot", "take a screenshot", "capture screen", "screenshot edu", "save screenshot"]):
        ans = take_screenshot()
        speak(ans, hud=hud)
        return ans

    # 3. Media Playback Controls (<5ms)
    if any(k in q for k in ["next song", "next track", "play next song", "skip song", "next track on spotify"]):
        ans = media_next()
        speak(ans, hud=hud)
        return ans

    if any(k in q for k in ["previous song", "prev song", "last song", "play previous"]):
        ans = media_prev()
        speak(ans, hud=hud)
        return ans

    if any(k in q for k in ["pause music", "pause video", "pause song", "resume music", "resume video", "resume song", "play music", "toggle playback"]):
        ans = media_play_pause()
        speak(ans, hud=hud)
        return ans

    # 4. Volume Control (<10ms)
    if any(k in q for k in ["mute audio", "mute sound", "mute volume", "unmute audio", "unmute sound", "unmute volume"]):
        ans = mute_audio()
        speak(ans, hud=hud)
        return ans

    vol_match = re.search(r'(?:set\s+)?volume\s+(?:to\s+)?(\d+)', q)
    if vol_match:
        target_vol = int(vol_match.group(1))
        ans = set_volume(target_vol)
        speak(ans, hud=hud)
        return ans

    if any(k in q for k in ["increase volume", "volume up", "raise volume", "louder"]):
        ans = adjust_volume(14)
        speak(ans, hud=hud)
        return ans

    if any(k in q for k in ["decrease volume", "volume down", "lower volume", "reduce volume"]):
        ans = adjust_volume(-14)
        speak(ans, hud=hud)
        return ans

    # 5. Brightness Control (<50ms)
    br_match = re.search(r'(?:set\s+)?brightness\s+(?:to\s+)?(\d+)', q)
    if br_match:
        target_br = int(br_match.group(1))
        ans = set_brightness(target_br)
        speak(ans, hud=hud)
        return ans

    if any(k in q for k in ["increase brightness", "brightness up", "more bright", "brighter"]):
        ans = adjust_brightness(15)
        speak(ans, hud=hud)
        return ans

    if any(k in q for k in ["decrease brightness", "brightness down", "dim screen", "lower brightness"]):
        ans = adjust_brightness(-15)
        speak(ans, hud=hud)
        return ans

    # 6. Wi-Fi & Bluetooth Controls
    if any(k in q for k in ["show connected wi fi", "show connected wifi", "connected wifi", "wifi status", "wi fi status", "which wifi", "current wifi"]):
        ans = check_wifi_status()
        speak(ans, hud=hud)
        return ans

    if any(k in q for k in ["turn on bluetooth", "open bluetooth", "bluetooth settings", "bluetooth on", "connect bluetooth"]):
        ans = open_bluetooth_settings()
        speak(ans, hud=hud)
        return ans

    return None

class BaymaxEyesHUD:
    def __init__(self, on_wake_callback=None):
        self.on_wake_callback = on_wake_callback
        self.root = tk.Tk()
        self.root.title("Sandy AI Assistant")
        
        sw = self.root.winfo_screenwidth()
        sh = self.root.winfo_screenheight()
        w = 260
        h = 130
        x = sw - w - 30
        y = sh - h - 70
        self.root.geometry(f"{w}x{h}+{x}+{y}")
        self.root.overrideredirect(True)
        self.root.attributes("-topmost", True)
        self.root.attributes("-alpha", 0.94)
        self.root.configure(bg="#e4e8ec")

        self.root.bind("<ButtonPress-1>", self._on_click)
        self.root.bind("<B1-Motion>", self._on_move)
        
        def _handle_esc(e):
            if self.is_speaking:
                stop_speaking()
            elif getattr(self, "is_17a_mode", False):
                switch_mode("normal")
        self.root.bind("<Escape>", _handle_esc)
        self.root.bind("<space>", lambda e: stop_speaking() if self.is_speaking else None)

        self.canvas = tk.Canvas(self.root, width=w, height=105, bg="#e4e8ec", highlightthickness=0)
        self.canvas.pack(fill="x")
        self.canvas.bind("<ButtonPress-1>", self._on_click)

        self.canvas.bind("<ButtonPress-3>", lambda e: shutdown_sandy(hud=self))
        self.root.bind("<ButtonPress-3>", lambda e: shutdown_sandy(hud=self))

        self.status_lbl = tk.Label(self.root, text="● SANDY READY", font=("Segoe UI", 8, "bold"), fg="#455a64", bg="#e4e8ec")
        self.status_lbl.pack(side="bottom", pady=2)

        self.bg_color = "#e4e8ec"
        self.eye_color = "#111111"
        self.eye_height = 20
        self.is_speaking = False
        self.is_sleeping = False
        self.is_17a_mode = False
        self.is_suited_up = False
        self.is_animating_suit = False
        self.suit_anim_job = None
        self.voice_anim_job = None
        self.photo_current_17a = None
        self.nanotech_photo_frames = []
        self.img_white_path = os.path.join(BASE_DIR, "nanotech_frames_screen", "nano_00.png")
        self.img_17a_path = os.path.join(BASE_DIR, "nanotech_frames_screen", "nano_23.png")
        self.suit_up_sound_path = os.path.join(BASE_DIR, "nanotech_suit_up.wav")
        self.x = 0
        self.y = 0
        self._preload_nanotech_frames()
        self.draw_eyes()
        self.start_blinking()

    def _preload_nanotech_frames(self):
        """Safely pre-loads pre-rendered screen nanotech frames on the GUI thread incrementally."""
        frames_dir = os.path.join(BASE_DIR, "nanotech_frames_screen")
        if not os.path.exists(frames_dir):
            return

        def _load_step(idx=0):
            if idx >= 24:
                return
            p = os.path.join(frames_dir, f"nano_{idx:02d}.png")
            if os.path.exists(p):
                try:
                    img = Image.open(p)
                    self.nanotech_photo_frames.append(ImageTk.PhotoImage(img))
                except Exception:
                    pass
            self.root.after(10, lambda: _load_step(idx + 1))

        self.root.after(80, _load_step)

    def set_theme(self, bg_color: str, eye_color: str = None):
        """Changes the HUD window background color and eyes theme dynamically."""
        if self.is_17a_mode:
            return
        self.bg_color = bg_color
        if eye_color:
            self.eye_color = eye_color
        try:
            self.root.configure(bg=self.bg_color)
            self.canvas.configure(bg=self.bg_color)
            self.status_lbl.configure(bg=self.bg_color)
            self.draw_eyes()
        except Exception:
            pass

    def _on_click(self, event):
        self.x = event.x
        self.y = event.y
        if self.is_speaking:
            stop_speaking()
            return
        if self.is_17a_mode:
            switch_mode("normal")
            return
        if self.is_sleeping and self.on_wake_callback:
            self.on_wake_callback()

    def _on_move(self, event):
        if self.is_17a_mode:
            return
        x = self.root.winfo_x() + (event.x - self.x)
        y = self.root.winfo_y() + (event.y - self.y)
        self.root.geometry(f"+{x}+{y}")

    def draw_eyes(self):
        if self.is_17a_mode:
            return
        self.canvas.delete("all")
        cx = 130
        cy = 55
        color = self.eye_color if not self.is_sleeping else "#555555"
        if self.is_sleeping:
            self.canvas.create_line(cx - 75, cy, cx - 35, cy, fill="#555555", width=4)
            self.canvas.create_line(cx - 35, cy, cx + 35, cy, fill="#888888", width=2)
            self.canvas.create_line(cx + 35, cy, cx + 75, cy, fill="#555555", width=4)
        else:
            self.canvas.create_line(cx - 55, cy, cx + 55, cy, fill=color, width=5)
            self.canvas.create_oval(cx - 75, cy - self.eye_height, cx - 35, cy + self.eye_height, fill=color, outline=color)
            self.canvas.create_oval(cx + 35, cy - self.eye_height, cx + 75, cy + self.eye_height, fill=color, outline=color)

    def blink(self):
        if self.is_sleeping or self.is_17a_mode:
            return
        def _animate():
            for h in [15, 8, 2, 8, 15, 20]:
                self.eye_height = h
                self.draw_eyes()
                time.sleep(0.015)
            self.eye_height = 20
            self.draw_eyes()
        threading.Thread(target=_animate, daemon=True).start()

    def start_blinking(self):
        if not self.is_sleeping and not self.is_17a_mode:
            self.blink()
        interval = 2500 if self.is_speaking else 4500
        self.root.after(interval, self.start_blinking)

    def set_status(self, text: str, color: str = "#455a64"):
        if self.is_17a_mode:
            self.status_lbl.config(text=text, fg="#ff1744", bg="#08080a")
        else:
            self.status_lbl.config(text=text, fg=color, bg=self.bg_color)

    def enter_17a_fullscreen(self):
        """Enters full screen Protocol 17-A in Unsuited Standby Mode with the White Baymax Face."""
        self.is_17a_mode = True
        self.is_suited_up = False
        self.is_animating_suit = False
        if self.suit_anim_job:
            try:
                self.root.after_cancel(self.suit_anim_job)
            except Exception:
                pass
            self.suit_anim_job = None

        sw = self.root.winfo_screenwidth()
        sh = self.root.winfo_screenheight()
        self.root.geometry(f"{sw}x{sh}+0+0")
        self.root.attributes("-topmost", True)
        self.root.configure(bg="#08080a")
        self.canvas.pack_forget()
        self.status_lbl.pack_forget()
        self.canvas.config(width=sw, height=sh - 60, bg="#08080a")
        self.canvas.pack(fill="both", expand=True)
        self.status_lbl.config(
            text="⚡ PROTOCOL 17-A: STANDBY // SAY 'SUIT UP' TO ENGAGE ARMOR (Or 'Lock 17A'/Esc to return)",
            bg="#08080a",
            fg="#00e5ff",
            font=("Segoe UI", 12, "bold")
        )
        self.status_lbl.pack(side="bottom", pady=10)
        self.render_17a()
        self.start_17a_voice_animation()

        def _toggle_suit(e=None):
            if not self.is_suited_up:
                self.suit_up_nanotech()
            else:
                self.suit_down_nanotech()

        self.canvas.bind("<ButtonPress-1>", _toggle_suit)
        self.root.bind("<s>", lambda e: self.suit_up_nanotech())
        self.root.bind("<S>", lambda e: self.suit_up_nanotech())
        self.root.bind("<Return>", _toggle_suit)
        self.root.bind("<space>", _toggle_suit)

    def suit_up_nanotech(self):
        """Animates the nanotech assembly of the Red Armored Baymax Helmet over the White Face."""
        if not self.is_17a_mode:
            self.enter_17a_fullscreen()

        if self.is_suited_up:
            speak("Combat armor is already fully engaged, Sir.", hud=self)
            return

        if self.is_animating_suit:
            return

        self.is_animating_suit = True
        self.status_lbl.config(
            text="⚡ NANOTECH DEPLOYMENT IN PROGRESS... STAND BY",
            fg="#ff1744",
            bg="#08080a"
        )

        try:
            if os.path.exists(self.suit_up_sound_path):
                snd = pygame.mixer.Sound(self.suit_up_sound_path)
                snd.set_volume(0.85)
                snd.play()
        except Exception as e:
            log_session(f"Nanotech sound error: {e}")

        if not self.nanotech_photo_frames:
            frames_dir = os.path.join(BASE_DIR, "nanotech_frames_screen")
            if os.path.exists(frames_dir):
                for i in range(24):
                    p = os.path.join(frames_dir, f"nano_{i:02d}.png")
                    if os.path.exists(p):
                        img = Image.open(p)
                        self.nanotech_photo_frames.append(ImageTk.PhotoImage(img))

        total_frames = len(self.nanotech_photo_frames)
        if total_frames < 2:
            self.is_suited_up = True
            self.is_animating_suit = False
            self.render_17a()
            speak("Nanotech armor engaged. Protocol 17-A combat systems fully operational. What is your directive, Commander?", hud=self)
            return

        sw = self.root.winfo_screenwidth()
        sh = self.root.winfo_screenheight()
        cx = sw // 2
        cy = (sh - 60) // 2 - 30

        def _step_suit_up(idx):
            if not self.is_17a_mode or not self.is_animating_suit:
                return

            photo = self.nanotech_photo_frames[idx]
            self.photo_current_17a = photo
            self.canvas.delete("baymax_img")
            self.canvas.create_image(cx, cy, image=photo, tags="baymax_img")

            self.canvas.delete("nano_spark")
            progress = idx / (total_frames - 1)
            pulse_r = int(progress * 380)
            if pulse_r > 10:
                color = "#ff1744" if (idx % 2 == 0) else "#00e5ff"
                self.canvas.create_oval(cx - pulse_r, cy - pulse_r, cx + pulse_r, cy + pulse_r, outline=color, width=2, tags="nano_spark")

            if idx < total_frames - 1:
                self.suit_anim_job = self.root.after(45, lambda: _step_suit_up(idx + 1))
            else:
                self.canvas.delete("nano_spark")
                self.is_suited_up = True
                self.is_animating_suit = False
                self.render_17a()
                self.status_lbl.config(
                    text="⚡ PROTOCOL 17-A: COMBAT OVERDRIVE (ARMOR ENGAGED) // SAY 'SUIT DOWN' OR 'LOCK 17A'",
                    fg="#ff1744",
                    bg="#08080a"
                )
                speak("Nanotech armor engaged. Protocol 17-A combat systems fully operational. What is your directive, Commander?", hud=self)

        _step_suit_up(0)

    def suit_down_nanotech(self):
        """Animates nanotech disassembly back to the White Baymax Face."""
        if not self.is_17a_mode:
            return

        if not self.is_suited_up:
            speak("Armor is already disengaged, Sir.", hud=self)
            return

        if self.is_animating_suit:
            return

        self.is_animating_suit = True
        self.status_lbl.config(
            text="⚡ NANOTECH DISASSEMBLY IN PROGRESS...",
            fg="#00e5ff",
            bg="#08080a"
        )

        try:
            if os.path.exists(self.suit_up_sound_path):
                snd = pygame.mixer.Sound(self.suit_up_sound_path)
                snd.set_volume(0.6)
                snd.play()
        except Exception:
            pass

        total_frames = len(self.nanotech_photo_frames)
        if total_frames < 2:
            self.is_suited_up = False
            self.is_animating_suit = False
            self.render_17a()
            speak("Combat armor disengaged. Returning to standby mode.", hud=self)
            return

        sw = self.root.winfo_screenwidth()
        sh = self.root.winfo_screenheight()
        cx = sw // 2
        cy = (sh - 60) // 2 - 30

        def _step_suit_down(idx):
            if not self.is_17a_mode or not self.is_animating_suit:
                return

            photo = self.nanotech_photo_frames[idx]
            self.photo_current_17a = photo
            self.canvas.delete("baymax_img")
            self.canvas.create_image(cx, cy, image=photo, tags="baymax_img")

            self.canvas.delete("nano_spark")
            progress = idx / (total_frames - 1)
            pulse_r = int(progress * 380)
            if pulse_r > 10:
                self.canvas.create_oval(cx - pulse_r, cy - pulse_r, cx + pulse_r, cy + pulse_r, outline="#00e5ff", width=2, tags="nano_spark")

            if idx > 0:
                self.suit_anim_job = self.root.after(40, lambda: _step_suit_down(idx - 1))
            else:
                self.canvas.delete("nano_spark")
                self.is_suited_up = False
                self.is_animating_suit = False
                self.render_17a()
                self.status_lbl.config(
                    text="⚡ PROTOCOL 17-A: STANDBY // SAY 'SUIT UP' TO ENGAGE ARMOR (Or 'Lock 17A'/Esc to return)",
                    fg="#00e5ff",
                    bg="#08080a"
                )
                speak("Combat armor disengaged. Returning to standby mode.", hud=self)

        _step_suit_down(total_frames - 1)

    def exit_17a_fullscreen(self):
        """Returns from full screen 17-A to the standard compact bottom-right HUD."""
        self.is_17a_mode = False
        self.is_suited_up = False
        self.is_animating_suit = False
        if self.suit_anim_job:
            try:
                self.root.after_cancel(self.suit_anim_job)
            except Exception:
                pass
            self.suit_anim_job = None
        if self.voice_anim_job:
            try:
                self.root.after_cancel(self.voice_anim_job)
            except Exception:
                pass
            self.voice_anim_job = None
        sw = self.root.winfo_screenwidth()
        sh = self.root.winfo_screenheight()
        w = 260
        h = 130
        x = sw - w - 30
        y = sh - h - 70
        self.root.geometry(f"{w}x{h}+{x}+{y}")
        self.canvas.pack_forget()
        self.status_lbl.pack_forget()
        cfg = MODE_CONFIGS.get(CURRENT_MODE, MODE_CONFIGS["normal"])
        self.bg_color = cfg.get("hud_bg", "#e4e8ec")
        self.eye_color = cfg.get("eye_color", "#111111")
        self.root.configure(bg=self.bg_color)
        self.canvas.config(width=w, height=105, bg=self.bg_color)
        self.canvas.pack(fill="x")
        self.status_lbl.config(text=cfg["hud_status"], bg=self.bg_color, fg=cfg["hud_color"], font=("Segoe UI", 8, "bold"))
        self.status_lbl.pack(side="bottom", pady=2)
        self.canvas.bind("<ButtonPress-1>", self._on_click)
        try:
            self.root.unbind("<s>")
            self.root.unbind("<S>")
            self.root.unbind("<Return>")
        except Exception:
            pass
        self.draw_eyes()

    def render_17a(self):
        """Renders the Baymax Face / Helmet and tactical HUD graphics."""
        self.canvas.delete("all")
        sw = self.root.winfo_screenwidth()
        sh = self.root.winfo_screenheight()
        cx = sw // 2
        cy = (sh - 60) // 2 - 30

        theme_color = "#ff1744" if self.is_suited_up else "#00e5ff"
        dim_ring = "#24070a" if self.is_suited_up else "#071c24"

        # High-tech targeting reticle rings
        self.canvas.create_oval(cx - 320, cy - 320, cx + 320, cy + 320, outline=dim_ring, width=2)
        self.canvas.create_oval(cx - 420, cy - 420, cx + 420, cy + 420, outline="#111116", width=1, dash=(8, 8))

        # Sci-fi corner brackets
        c_len = 60
        for (bx, by, dx, dy) in [(40, 40, 1, 1), (sw - 40, 40, -1, 1), (40, sh - 100, 1, -1), (sw - 40, sh - 100, -1, -1)]:
            self.canvas.create_line(bx, by, bx + dx * c_len, by, fill=theme_color, width=3)
            self.canvas.create_line(bx, by, bx, by + dy * c_len, fill=theme_color, width=3)

        # Tactical telemetry
        if self.is_suited_up:
            self.canvas.create_text(60, 60, text="TACTICAL OVERDRIVE // PROTOCOL 17-A", fill="#ff1744", font=("Segoe UI", 11, "bold"), anchor="w")
            self.canvas.create_text(sw - 60, 60, text="NANOTECH ARMOR: MAXIMUM DEPLOYMENT", fill="#00e5ff", font=("Segoe UI", 11, "bold"), anchor="e")
            self.canvas.create_text(60, sh - 120, text="ARMOR: 100% | THRUSTERS: ONLINE", fill="#757575", font=("Segoe UI", 9, "bold"), anchor="w")
            self.canvas.create_text(sw - 60, sh - 120, text="SAY 'SUIT DOWN' OR 'LOCK 17A' TO EXIT", fill="#757575", font=("Segoe UI", 9, "bold"), anchor="e")
        else:
            self.canvas.create_text(60, 60, text="TACTICAL MATRIX // PROTOCOL 17-A STANDBY", fill="#00e5ff", font=("Segoe UI", 11, "bold"), anchor="w")
            self.canvas.create_text(sw - 60, 60, text="NANOTECH SYSTEM: ARMED & READY", fill="#ff1744", font=("Segoe UI", 11, "bold"), anchor="e")
            self.canvas.create_text(60, sh - 120, text="STATUS: UNARMORED // SAY 'SUIT UP' TO ENGAGE", fill="#00e5ff", font=("Segoe UI", 9, "bold"), anchor="w")
            self.canvas.create_text(sw - 60, sh - 120, text="PRESS ESC OR SAY 'LOCK 17A' TO RETURN", fill="#757575", font=("Segoe UI", 9, "bold"), anchor="e")

        # Render face/helmet image
        try:
            if self.is_suited_up:
                if len(self.nanotech_photo_frames) >= 24:
                    self.photo_current_17a = self.nanotech_photo_frames[-1]
                elif os.path.exists(self.img_17a_path):
                    img = Image.open(self.img_17a_path)
                    self.photo_current_17a = ImageTk.PhotoImage(img)
            else:
                if len(self.nanotech_photo_frames) >= 1:
                    self.photo_current_17a = self.nanotech_photo_frames[0]
                elif os.path.exists(self.img_white_path):
                    img = Image.open(self.img_white_path)
                    self.photo_current_17a = ImageTk.PhotoImage(img)

            if self.photo_current_17a:
                self.canvas.create_image(cx, cy, image=self.photo_current_17a, tags="baymax_img")
        except Exception as ex:
            log_session(f"17A image render error: {ex}")

    def start_17a_voice_animation(self):
        """Dynamic movable voice equalizer and visor pulse that reacts to speech in real time."""
        def _animate_voice():
            if not self.is_17a_mode:
                return
            self.canvas.delete("voice_wave")
            sw = self.root.winfo_screenwidth()
            sh = self.root.winfo_screenheight()
            cx = sw // 2
            cy = (sh - 60) // 2 - 30
            bar_y = cy + 245

            num_bars = 40
            spacing = 14
            start_x = cx - (num_bars * spacing) // 2
            t_now = time.time()

            for i in range(num_bars):
                x = start_x + i * spacing
                dist = abs(i - num_bars / 2) / (num_bars / 2)
                falloff = max(0.15, math.cos(dist * math.pi / 2))

                if self.is_speaking:
                    h = int(random.uniform(12, 70) * falloff)
                    if self.is_suited_up:
                        color = "#00e5ff" if (i % 3 == 0) else ("#ffffff" if i % 3 == 1 else "#ff1744")
                    else:
                        color = "#00e5ff" if (i % 2 == 0) else "#ffffff"
                    self.canvas.create_line(x, bar_y - h, x, bar_y + h, fill=color, width=4, tags="voice_wave")
                else:
                    pulse = math.sin(t_now * 3.5 + i * 0.25)
                    h = int((6 + 5 * pulse) * falloff)
                    if self.is_suited_up:
                        color = "#b71c1c" if i % 2 == 0 else "#ff5252"
                    else:
                        color = "#00838f" if i % 2 == 0 else "#00e5ff"
                    self.canvas.create_line(x, bar_y - h, x, bar_y + h, fill=color, width=3, tags="voice_wave")

            # Visor glowing eye accent during speech (only active when suited up)
            if self.is_speaking and self.is_suited_up:
                glow = random.choice(["#00e5ff", "#ffffff", "#ffd600"])
                self.canvas.create_oval(cx - 95, cy - 25, cx - 45, cy + 25, outline=glow, width=2, tags="voice_wave")
                self.canvas.create_oval(cx + 45, cy - 25, cx + 95, cy + 25, outline=glow, width=2, tags="voice_wave")

            self.voice_anim_job = self.root.after(45, _animate_voice)

        _animate_voice()

    def enter_sleep_ui(self):
        if self.is_17a_mode:
            self.exit_17a_fullscreen()
        self.is_sleeping = True
        self.draw_eyes()
        self.set_status("💤 SLEEPING (Say 'Hey Sandy' or click eyes)", "#555555")

    def wake_up_ui(self):
        self.is_sleeping = False
        self.eye_height = 20
        if self.is_17a_mode:
            self.exit_17a_fullscreen()
        cfg = MODE_CONFIGS.get(CURRENT_MODE, MODE_CONFIGS["normal"])
        self.set_theme(cfg.get("hud_bg", "#e4e8ec"), cfg.get("eye_color", "#111111"))
        self.set_status(cfg["hud_status"], cfg["hud_color"])

class SandySession:
    def __init__(self, client):
        self.client = client
        self.current_model_idx = 0
        self.mode = CURRENT_MODE
        self.chat = None
        self._init_chat()

    def _init_chat(self):
        cfg = MODE_CONFIGS.get(self.mode, MODE_CONFIGS["normal"])
        max_toks = cfg.get("max_tokens", 250)
        for idx in range(len(MODEL_POOL)):
            model_name = MODEL_POOL[idx]
            try:
                self.chat = self.client.chats.create(
                    model=model_name,
                    config=types.GenerateContentConfig(
                        system_instruction=cfg["prompt"],
                        tools=SANDY_TOOLS,
                        temperature=cfg.get("temperature", 0.4),
                        max_output_tokens=max_toks,
                    )
                )
                self.current_model_idx = idx
                print(f"[Online: Connected to {model_name} in {cfg['title']} (max_tokens={max_toks})]")
                return
            except Exception:
                continue

    def set_mode(self, mode_name: str):
        if mode_name not in MODE_CONFIGS:
            return
        self.mode = mode_name
        self._init_chat()

    def send_message(self, user_text: str):
        cfg = MODE_CONFIGS.get(self.mode, MODE_CONFIGS["normal"])
        max_toks = cfg.get("max_tokens", 250)
        attempts = 0
        last_error = None
        while attempts < len(MODEL_POOL):
            try:
                return self.chat.send_message(user_text)
            except Exception as e:
                last_error = e
                attempts += 1
                self.current_model_idx = (self.current_model_idx + 1) % len(MODEL_POOL)
                new_model = MODEL_POOL[self.current_model_idx]
                try:
                    self.chat = self.client.chats.create(
                        model=new_model,
                        config=types.GenerateContentConfig(
                            system_instruction=cfg["prompt"],
                            tools=SANDY_TOOLS,
                            temperature=cfg.get("temperature", 0.4),
                            max_output_tokens=max_toks,
                        )
                    )
                except Exception:
                    pass
        raise last_error or Exception("Model servers are currently busy.")

def listen_raw(recognizer: sr.Recognizer, mic: sr.Microphone, timeout: int = 5) -> str:
    with mic as source:
        try:
            audio = recognizer.listen(source, timeout=timeout, phrase_time_limit=7)
        except Exception:
            return ""

    def _rec(lang):
        try:
            return recognizer.recognize_google(audio, language=lang)
        except Exception:
            return ""

    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as executor:
        f_en = executor.submit(_rec, "en-IN")
        f_ta = executor.submit(_rec, "ta-IN")

        try:
            txt = f_en.result(timeout=3.5)
            if txt and txt.strip():
                return txt.strip()
        except Exception:
            pass

        try:
            txt = f_ta.result(timeout=1.5)
            if txt and txt.strip():
                return txt.strip()
        except Exception:
            pass

    return ""

def prompt_api_key_gui(env_path: str) -> str:
    """Displays a sleek dark-themed GUI dialog prompting the user to enter their free Gemini API key on first run."""
    key_result = [""]

    root = tk.Tk()
    root.title("Sandy AI - Setup")
    root.configure(bg="#0c0d14")
    root.resizable(False, False)
    root.attributes("-topmost", True)

    w, h = 480, 310
    sw = root.winfo_screenwidth()
    sh = root.winfo_screenheight()
    x = (sw - w) // 2
    y = (sh - h) // 2
    root.geometry(f"{w}x{h}+{x}+{y}")

    lbl_title = tk.Label(
        root, text="● SANDY AI COMPANION SETUP",
        font=("Segoe UI", 12, "bold"), fg="#00e5ff", bg="#0c0d14"
    )
    lbl_title.pack(pady=(20, 5))

    lbl_sub = tk.Label(
        root,
        text="To enable intelligence and speech, please enter your free\nGoogle Gemini API Key below.",
        font=("Segoe UI", 9), fg="#cfd8dc", bg="#0c0d14", justify="center"
    )
    lbl_sub.pack(pady=(0, 12))

    def _open_ai_studio():
        webbrowser.open("https://aistudio.google.com/app/apikey")

    btn_link = tk.Button(
        root, text="🔗 Get Free Gemini API Key (aistudio.google.com)",
        font=("Segoe UI", 9, "underline"), fg="#00e5ff", bg="#151722",
        activebackground="#1e2235", activeforeground="#ffffff",
        bd=0, cursor="hand2", command=_open_ai_studio, padx=8, pady=4
    )
    btn_link.pack(pady=(0, 15))

    entry_frame = tk.Frame(root, bg="#0c0d14")
    entry_frame.pack(fill="x", padx=35)

    lbl_key = tk.Label(entry_frame, text="Gemini API Key:", font=("Segoe UI", 8, "bold"), fg="#90a4ae", bg="#0c0d14")
    lbl_key.pack(anchor="w", pady=(0, 4))

    entry_key = tk.Entry(entry_frame, font=("Segoe UI", 10), bg="#181a26", fg="#ffffff", insertbackground="#00e5ff", bd=1, relief="solid")
    entry_key.pack(fill="x", ipady=5)

    lbl_status = tk.Label(root, text="", font=("Segoe UI", 8), fg="#ff5252", bg="#0c0d14")
    lbl_status.pack(pady=(4, 6))

    def _save():
        key = entry_key.get().strip()
        if not key:
            lbl_status.config(text="Please enter an API key to proceed.")
            return
        if len(key) < 15:
            lbl_status.config(text="Key appears too short. Please check and try again.")
            return

        try:
            with open(env_path, "w", encoding="utf-8") as f:
                f.write(f"GEMINI_API_KEY={key}\n")
            os.environ["GEMINI_API_KEY"] = key
            key_result[0] = key
            root.destroy()
        except Exception as ex:
            lbl_status.config(text=f"Failed to save .env: {ex}")

    def _cancel():
        root.destroy()
        sys.exit(0)

    btn_frame = tk.Frame(root, bg="#0c0d14")
    btn_frame.pack(pady=(0, 15))

    btn_save = tk.Button(
        btn_frame, text="Save & Launch Sandy",
        font=("Segoe UI", 10, "bold"), bg="#00e5ff", fg="#000000",
        activebackground="#33ebff", activeforeground="#000000",
        bd=0, cursor="hand2", padx=16, pady=6, command=_save
    )
    btn_save.pack(side="left", padx=8)

    btn_cancel = tk.Button(
        btn_frame, text="Cancel",
        font=("Segoe UI", 9), bg="#263238", fg="#cfd8dc",
        activebackground="#37474f", activeforeground="#ffffff",
        bd=0, cursor="hand2", padx=12, pady=6, command=_cancel
    )
    btn_cancel.pack(side="left", padx=8)

    root.bind("<Return>", lambda e: _save())
    root.bind("<Escape>", lambda e: _cancel())

    entry_key.focus_set()
    root.mainloop()
    return key_result[0]

def main():
    # Single-Instance Mutex Lock: Guarantees zero duplicate instances and zero echo
    try:
        import msvcrt
        lock_file_path = os.path.join(os.environ.get("TEMP", "."), "sandy_single_instance.lock")
        lock_file = open(lock_file_path, "w")
        msvcrt.locking(lock_file.fileno(), msvcrt.LK_NBLCK, 1)
    except (BlockingIOError, IOError, PermissionError):
        print("Sandy is already running in another window. Duplicate instance exited to prevent echo.")
        sys.exit(0)

    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        api_key = prompt_api_key_gui(ENV_FILE)
    if not api_key:
        sys.exit(0)

    client = genai.Client()
    session = SandySession(client)
    global ACTIVE_SESSION
    ACTIVE_SESSION = session

    state = {
        "is_sleeping": False,
        "wake_requested": False
    }

    def trigger_wake():
        state["wake_requested"] = True

    hud = BaymaxEyesHUD(on_wake_callback=trigger_wake)
    global GLOBAL_HUD
    GLOBAL_HUD = hud

    print("\n" + "="*65)
    print("      S A N D Y  (ULTRA-FAST IN-MEMORY AUDIO SYSTEM)")
    print("  ● Zero disk latency | Sub-second spoken responses!")
    print("="*65)

    def _conversation_loop():
        speak("Hello. I am Sandy, your personal companion. How may I assist you today, Sir?", hud=hud)

        r = sr.Recognizer()
        r.dynamic_energy_threshold = False
        r.energy_threshold = 280
        r.pause_threshold = 0.28
        r.phrase_threshold = 0.15
        r.non_speaking_duration = 0.18
        mic = sr.Microphone()

        with mic as source:
            r.adjust_for_ambient_noise(source, duration=0.4)

        WAKE_TRIGGERS = [
            "hey sandy", "sandy", "wake up sandy", "wake up", "wake", "hi sandy", 
            "hello sandy", "sandhya", "sandi", "shandy", "santy", "on aagu", "வா",
            "hey jarvis", "jarvis", "baymax", "hey baymax"
        ]

        def _sleep_wake_watchdog():
            last_tick = time.time()
            while True:
                time.sleep(2)
                now = time.time()
                elapsed = now - last_tick
                if elapsed > 7: # Laptop was closed or asleep!
                    log_session("Laptop lid opened / System resumed from sleep!")
                    state["is_sleeping"] = False
                    hud.wake_up_ui()
                    try:
                        hud.root.deiconify()
                        hud.root.lift()
                        hud.root.attributes("-topmost", True)
                    except:
                        pass
                    speak("Hello. I am Sandy, your personal companion. How may I assist you today, Sir?", hud=hud)
                last_tick = now

        threading.Thread(target=_sleep_wake_watchdog, daemon=True).start()

        while True:
            try:
                if state["wake_requested"]:
                    state["wake_requested"] = False
                    state["is_sleeping"] = False
                    hud.wake_up_ui()
                    speak("Hello. I am Sandy, your personal companion. How may I assist you today, Sir?", hud=hud)
                    continue

                if state["is_sleeping"]:
                    detected = listen_raw(r, mic, timeout=4)
                    if state["wake_requested"]:
                        continue
                    if not detected:
                        continue

                    log_session(f"[Sleep Mode] Heard: '{detected}'")
                    if is_system_shutdown_command(detected):
                        log_session(f"[Sleep Mode] System shutdown triggered by: '{detected}'")
                        shutdown_system(hud=hud)
                        return

                    if is_sandy_shutdown_command(detected):
                        log_session(f"[Sleep Mode] Sandy shutdown triggered by: '{detected}'")
                        shutdown_sandy(hud=hud)
                        return

                    if check_mode_switch(detected, session=session, hud=hud):
                        state["is_sleeping"] = False
                        hud.wake_up_ui()
                        continue

                    cleaned = detected.lower().strip()
                    if any(w in cleaned for w in WAKE_TRIGGERS):
                        state["is_sleeping"] = False
                        hud.wake_up_ui()
                        speak("Hello. I am Sandy, your personal companion. How may I assist you today, Sir?", hud=hud)
                    continue

                hud.set_status("● LISTENING...", "#d81b60")
                user_input = listen_raw(r, mic, timeout=6)
                if not user_input:
                    cfg = MODE_CONFIGS.get(CURRENT_MODE, MODE_CONFIGS["normal"])
                    hud.set_status(cfg["hud_status"], cfg["hud_color"])
                    continue

                log_session(f"Heard: '{user_input}'")

                # 0. PHYSICAL PC / LAPTOP SHUTDOWN
                if is_system_shutdown_command(user_input):
                    log_session(f"System shutdown triggered by: '{user_input}'")
                    shutdown_system(hud=hud)
                    return

                # 1. SHUTDOWN SANDY (Assistant closure only)
                if is_sandy_shutdown_command(user_input):
                    log_session(f"Sandy shutdown triggered by: '{user_input}'")
                    shutdown_sandy(hud=hud)
                    return

                # 2. STANDBY / SLEEP MODE (Standby when saying 'ok bye', 'bye', 'sleep', etc.)
                if is_sleep_command(user_input):
                    log_session(f"Sleep triggered by: '{user_input}'")
                    if "satisfied" in user_input.lower():
                        speak("I am glad you are satisfied with your care. Deactivating now. Ba-la-la-la-la.", hud=hud)
                    else:
                        speak("Entering standby mode, Sir. Just say 'Hey Sandy' or tap my eyes whenever you need me.", hud=hud)
                    state["is_sleeping"] = True
                    hud.enter_sleep_ui()
                    continue

                # 3. MODE SWITCHING (Instant mode change)
                if check_mode_switch(user_input, session=session, hud=hud):
                    continue

                hud.set_status("● THINKING...", "#fb8c00")
                hud.blink()

                # Fast-Path check: executes local app & PC commands immediately in milliseconds
                fast_ans = try_fast_path(user_input, hud=hud, session=session)
                if fast_ans:
                    continue

                # In Teacher Mode: proactively launch educational diagrams in Chrome for visual learning
                if CURRENT_MODE == "teacher":
                    clean_t = user_input.lower().strip()
                    ignore_starts = ["hi", "hello", "hey", "how are you", "who are you", "thank you", "thanks", "bye", "ok bye", "sleep", "wake up"]
                    if not any(clean_t == w or clean_t.startswith(w + " ") for w in ignore_starts):
                        topic_q = clean_t
                        for pfx in ["explain", "teach me", "what is", "how does", "tell me about", "what are", "define", "sandy"]:
                            if topic_q.startswith(pfx):
                                topic_q = topic_q[len(pfx):].strip()
                        if len(topic_q) >= 3:
                            threading.Thread(target=show_topic_diagram_or_image, args=(topic_q,), daemon=True).start()

                # General conversational queries through Gemini
                try:
                    response = session.send_message(user_input)
                    reply_text = ""
                    if response:
                        try:
                            reply_text = response.text or ""
                        except Exception:
                            pass
                        if not reply_text and hasattr(response, 'candidates') and response.candidates:
                            for c in response.candidates:
                                if hasattr(c, 'content') and hasattr(c.content, 'parts'):
                                    for p in c.content.parts:
                                        if hasattr(p, 'text') and p.text:
                                            reply_text += p.text

                    if reply_text.strip():
                        speak(reply_text.strip(), hud=hud)
                    else:
                        speak("Right away, Sir. The command has been executed.", hud=hud)
                except Exception as api_err:
                    print(f"[Error]: {api_err}")
                    log_session(f"API Error during query '{user_input}': {api_err}")
                    speak("I encountered a brief server delay, Sir. Please try again.", hud=hud)

            except Exception as e:
                print(f"[Loop Exception]: {e}")
                time.sleep(0.3)

    threading.Thread(target=_conversation_loop, daemon=True).start()
    hud.root.mainloop()

if __name__ == "__main__":
    main()
