# 🎓 AI Student Distraction Monitor & Parent Alarm System

An intelligent AI monitoring system that runs with your webcam while studying. It actively verifies whether the student is paying attention or distracted. If the student uses a mobile phone for more than 1 minute (or looks away), the system immediately:
1. **Shouts a local voice prompt**: *"Hey, what are you doing? Continue your learning!"*
2. **Sounds an emergency alarm beep** locally through speakers.
3. **Sends an instant alert to parents via a Telegram Bot**:
   - 🚨 **Urgent Message**: *"Your son is doing something else instead of studying!"*
   - 🔊 **Alarm Beep Audio**: Plays an urgent alarm tone directly on the parent's phone.
   - 📸 **Live Photo Snapshot**: Camera proof of the student holding the phone.

---

## 🚀 Key Features

- **YOLOv8 Real-Time Object Detection**: Tracks cell phones (`COCO class 67`) and people (`COCO class 0`) with bounding boxes and confidence scores.
- **Face & Engagement Tracking**: Detects frontal face and eye presence using OpenCV Haar Cascades. Detects if the student looks down or leaves the desk.
- **Smart Distraction Timer**:
  - Accumulates phone usage time (default: 60 seconds / 1 minute).
  - Displays a visual live HUD progress bar: `Phone Usage: 42.5s / 60s`.
  - Configurable cooldown to prevent alert flooding.
- **Offline Voice Engine**: Uses native Windows Speech Synthesis (`SAPI5`) to speak aloud with zero lag and no cloud API required.
- **Loud Two-Tone Alarm Beep**: Programmatically synthesized 880 Hz / 1175 Hz pulsing siren.
- **Telegram Parent Notifications**: Fully integrated Telegram Bot sending text, audio beep, and captured photo snapshot.

---

## 📁 Project Structure

```
student-distraction-monitor/
├── config.py             # Settings (Telegram token, timer threshold, alerts)
├── detector.py           # YOLOv8 + OpenCV face & phone detector
├── alarm_generator.py    # Generates alarm sound & voice synthesis
├── telegram_notifier.py  # Telegram Bot API wrapper for message, audio & snapshot
├── gui_overlay.py        # Modern OpenCV Heads-Up Display (HUD)
├── main.py               # Main real-time webcam monitor
├── test_telegram.py      # Quick Telegram bot verification script
├── yolov8n.pt            # Pre-trained YOLOv8 nano model weights
├── voice_alert.wav       # Synthesized voice reminder audio
├── alarm_beep.wav        # Synthesized alarm beep audio
└── README.md             # Documentation
```

---

## ⚡ Quick Start

### 1. Configure Telegram (Takes 2 Minutes)
To receive alerts and alarm sounds on your (or the parents') phone:

1. Open Telegram and search for **[@BotFather](https://t.me/botfather)**.
2. Send `/newbot`, give it a display name (e.g. `Study Monitor`) and a username (e.g. `my_study_alarm_bot`).
3. BotFather will reply with your **Bot Token** (looks like: `7123456789:ABCdefGHIjklmn...`).
4. Now search for your newly created bot in Telegram and click **START**.
5. Search for **[@userinfobot](https://t.me/userinfobot)** in Telegram and click **START**. It will send you your numeric **Chat ID** (e.g. `123456789`).
6. Open `config.py` and paste both values:
   ```python
   TELEGRAM_BOT_TOKEN = "7123456789:ABCdefGHIjklmn..."
   TELEGRAM_CHAT_ID = "123456789"
   ```

### 2. Test Telegram Bot Connection
Before launching the camera, verify your bot:
```powershell
python test_telegram.py
```
*If configured properly, your Telegram app will instantly ring with a test message and the alarm beep sound!*

### 3. Launch the Monitor
```powershell
python main.py
```

---

## 🎮 Live Keyboard Controls (In Camera Window)

| Key | Action |
|-----|--------|
| **`[Q]`** or **`[ESC]`** | Quit and close camera |
| **`[R]`** | Reset distraction timer to 0 seconds |
| **`[T]`** | **Test Now**: Immediately triggers the voice alert, local beep, and Telegram message/photo |

---

## ⚙️ Customization (in `config.py`)

- **Change Distraction Time Limit**:
  ```python
  # Set to 5 or 10 for quick testing, or 60 for full 1 minute
  PHONE_DISTRACTION_LIMIT_SECONDS = 60.0
  ```

- **Change Voice Reminder Text**:
  ```python
  VOICE_ALERT_TEXT = "Hey, what are you doing? Continue your learning!"
  ```

- **Change Parent Message**:
  ```python
  TELEGRAM_ALERT_MESSAGE = (
      "🚨 *STUDENT DISTRACTION ALARM!*\n\n"
      "⚠️ *Alert to Parents:* Your son is doing something else instead of studying!\n"
      "📱 *Reason:* Mobile phone detected in hand for over *{duration:.1f} seconds*.\n"
  )
  ```

- **Switch Camera**:
  ```python
  CAMERA_INDEX = 0  # 0 for built-in webcam, 1 for external USB camera
  ```
