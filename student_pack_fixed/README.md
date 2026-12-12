# 🎓 SmartGuard: Student Study Focus & Anti-Distraction Shield

AI-powered real-time study focus monitor that verifies student presence, detects head-turn distractions (looking left/right away from screen > 10s), and flags continuous cell phone usage (> 20s). When distracted, it triggers an instant voice reprimand and dispatches an alarm siren beep and snapshot proof directly to parents on Telegram!

---

## 📦 Required Files Included:
1. `student_distraction_monitor.py` - Main active study monitoring application with HUD.
2. `register_student.py` - Student enrollment wizard (Name, Grade, Parent Telegram ID + 5-sample face scan).
3. `yolov8n.pt` - Lightweight YOLOv8 deep learning model for real-time cell phone detection.
4. `requirements_student_guard.txt` - Python dependencies list.
5. `README_STUDENT_GUARD.md` - This guide.

---

## ⚡ Quick Setup Instructions for Teammates:

### Step 1: Install Python Libraries
Open PowerShell or Command Prompt and run:
```bash
pip install ultralytics opencv-python numpy requests
```

---

### Step 2: Register Student Profile & Face (One-Time)
Run the enrollment wizard to register the student's name, class, and parent's Telegram Chat ID:
```bash
python register_student.py
```
* Enter Student Full Name, Grade/Class, and Parent Telegram ID.
* Look directly into the webcam inside the green box to capture 5 face samples.
* It will automatically train the biometric model and send a confirmation to the parent's phone.

---

### Step 3: Run the Active Study Focus Monitor
```bash
python student_distraction_monitor.py
```

---

## 🎮 How the System Works:
1. **Attendance Lock:** Once the student's face is seen on camera, attendance is locked as **`PRESENT`** for the entire session.
2. **Head Turned Left/Right (> 10s):** If the student turns their head away from the screen for 10 seconds, it triggers the distraction alert.
3. **Phone Usage (> 20s):** If the student holds or uses their cell phone for 20 seconds, it triggers the distraction alert.
4. **On Distraction Trigger:**
   * 🗣️ Speaks aloud: *"Hey, what are you doing? Continue your learning!"*
   * 🔊 Sounds an audio alarm on PC.
   * 📱 Sends an instant Telegram alert with photo snapshot + audio alarm siren beep to the parent's phone!

---

## ⌨️ Live Keyboard Controls:
* **`q`** : Quit application cleanly.
* **`r`** : Reset distraction timers back to 0.
* **`t`** : **Test Mode** (Instantly tests voice reprimand + parent Telegram alert without waiting).
