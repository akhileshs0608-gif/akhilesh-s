# JARVIS // Windows Desktop Hand-Gesture Controller

Control your laptop's real Windows mouse cursor, clicks, scrolling, drag-and-drop, and media playback across all apps with mid-air hand movements!

---

## 🚀 How to Run

### Method A: One-Click (Recommended)
Double-click `run.bat` in this folder. It will install dependencies (`opencv-python`, `mediapipe`, `pyautogui`) and launch immediately.

### Method B: Via PowerShell / CMD
```powershell
# 1. Install dependencies (one-time)
pip install opencv-python mediapipe pyautogui numpy

# 2. Run controller
python C:\Users\deepa\.gemini\antigravity\scratch\iron-man-desktop\jarvis_mouse.py
```

---

## 🖐️ Dedicated 5-Finger Gestures Reference

| Finger | Pose / Action | Windows Action |
| :--- | :--- | :--- |
| ☝️ **Index Finger** | Point & move Index tip | **Moves Windows Mouse Cursor** smoothly across screen |
| 🖕 **Middle Finger** | Raise or tap Middle finger | **Left Click / Select** (instant click with visual ripple) |
| 💍 **Ring Finger** | Raise or tap Ring finger | **Right Click** (Context Menu) |
| 🤙 **Pinky Finger** | Raise Pinky & move hand up/down | **Scrolls webpages & documents** smoothly |
| 🤙 **Pinky Tap** | Quick tap of Pinky finger | **Play / Pause Media** (YouTube, Spotify, VLC) |
| 👍 **Thumb** | Stick Thumb Out / Tuck In | **Drag & Drop** (Thumb Out = Mouse Down, Tuck In = Mouse Up) |
| ❌ **Exit** | Press `q` or `ESC` in camera window | Safely closes the controller |
