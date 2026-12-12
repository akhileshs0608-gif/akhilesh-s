"""
Configuration settings for the Student Distraction Monitor.
All thresholds, alert texts, and Telegram credentials can be customized here.
"""
import os

# Base directory
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# YOLO model path (local weights)
YOLO_MODEL_PATH = os.path.join(BASE_DIR, "yolov8n.pt")

# Set YOLO config dir to avoid AppData permissions restrictions
os.environ["YOLO_CONFIG_DIR"] = BASE_DIR

# Camera Configuration
CAMERA_INDEX = 0             # Default webcam (change to 1 or 2 if using external USB cam)
FRAME_WIDTH = 1280           # Desired camera width
FRAME_HEIGHT = 720           # Desired camera height
TARGET_FPS = 30

# Detection Thresholds
PHONE_CONFIDENCE_THRESHOLD = 0.40   # Minimum YOLO confidence for phone detection
FACE_MIN_NEIGHBORS = 5               # Haar cascade sensitivity for face

# Distraction Timing (in seconds)
# Set to 60 for production (1 minute) as requested by user.
# For quick testing, you can change this to 5 or 10 seconds!
PHONE_DISTRACTION_LIMIT_SECONDS = 60.0

# Alert Cooldown (in seconds)
# Prevents sending 100 alerts repeatedly while the phone remains in hand.
# Once an alert is triggered, another won't fire until cooldown expires or phone is put away.
ALERT_COOLDOWN_SECONDS = 30.0

# Voice Alert Configuration
VOICE_ALERT_TEXT = "Hey, what are you doing? Continue your learning!"
VOICE_ALERT_WAV = os.path.join(BASE_DIR, "voice_alert.wav")
ALARM_BEEP_WAV = os.path.join(BASE_DIR, "alarm_beep.wav")

# Telegram Bot Configuration
# 1. Open Telegram and search for @BotFather
# 2. Send /newbot and follow instructions to get your BOT TOKEN
# 3. Search for @userinfobot to get your numeric CHAT ID
# 4. Paste them here:
TELEGRAM_BOT_TOKEN = "YOUR_TELEGRAM_BOT_TOKEN_HERE"
TELEGRAM_CHAT_ID = "YOUR_TELEGRAM_CHAT_ID_HERE"

# Telegram Notification Settings
TELEGRAM_SEND_MESSAGE = True       # Send text alert
TELEGRAM_SEND_AUDIO_ALARM = True   # Send audible alarm beep sound to parent
TELEGRAM_SEND_SNAPSHOT = True      # Send photo snapshot of distraction to parent

# Alert Messages
TELEGRAM_ALERT_TITLE = "🚨 *STUDENT DISTRACTION ALARM!*"
TELEGRAM_ALERT_MESSAGE = (
    "🚨 *STUDENT DISTRACTION ALARM!*\n\n"
    "⚠️ *Alert to Parents:* Your son is doing something else instead of studying!\n"
    "📱 *Reason:* Mobile phone detected in hand for over *{duration:.1f} seconds*.\n"
    "⏰ *Time:* {timestamp}\n\n"
    "🔊 Voice reminder triggered on student computer.\n"
    "🔔 Listen to the attached alarm beep sound and review the snapshot."
)
