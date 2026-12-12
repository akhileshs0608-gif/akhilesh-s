"""
Student Study Focus & Distraction Guard
Portable version: works on any laptop/computer without hardcoded user paths.
"""

import os
import sys
import time
import math
import wave
import struct
import json
import threading
import subprocess
import cv2
import requests
import numpy as np

# Dynamic directories based on current script location (Works on ANY laptop!)
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
SCRATCH_DIR = os.path.join(SCRIPT_DIR, "scratch")
DATA_BASE_DIR = os.path.join(SCRIPT_DIR, "student_data")
STUDENT_PROFILE_FILE = os.path.join(DATA_BASE_DIR, "student_profile.json")
LBPH_MODEL_PATH = os.path.join(DATA_BASE_DIR, "student_face_model.yml")
CAPTURES_DIR = os.path.join(DATA_BASE_DIR, "captures")
YOLO_MODEL_PATH = os.path.join(SCRIPT_DIR, "yolov8n.pt")

os.environ["YOLO_CONFIG_DIR"] = SCRATCH_DIR
os.makedirs(SCRATCH_DIR, exist_ok=True)
os.makedirs(CAPTURES_DIR, exist_ok=True)

from ultralytics import YOLO

# Default Bot Credentials from SmartGuard
TELEGRAM_BOT_TOKEN = "YOUR_TELEGRAM_BOT_TOKEN"
TELEGRAM_CHAT_ID = "8238730050"
STUDENT_NAME = "Student"
STUDENT_GRADE = "10th Standard"

if os.path.exists(STUDENT_PROFILE_FILE):
    try:
        with open(STUDENT_PROFILE_FILE, "r", encoding="utf-8") as f:
            prof = json.load(f)
            STUDENT_NAME = prof.get("name", STUDENT_NAME)
            STUDENT_GRADE = prof.get("grade", STUDENT_GRADE)
            TELEGRAM_CHAT_ID = str(prof.get("parent_chat_id", TELEGRAM_CHAT_ID))
    except Exception:
        pass

# DISTRACTION THRESHOLDS
PHONE_DISTRACTION_LIMIT_SEC = 20.0       # Phone usage limit: 20 seconds
TURN_HEAD_DISTRACTION_LIMIT_SEC = 10.0   # Turning head left/right away from screen: 10 seconds

BEEP_WAV_PATH = os.path.join(SCRATCH_DIR, "parent_alarm_beep.wav")

def generate_beep_file():
    sample_rate = 44100
    duration_sec = 2.5
    total_samples = int(sample_rate * duration_sec)
    with wave.open(BEEP_WAV_PATH, "w") as wav_file:
        wav_file.setnchannels(1)
        wav_file.setsampwidth(2)
        wav_file.setframerate(sample_rate)
        frames = bytearray()
        for i in range(total_samples):
            t = i / sample_rate
            freq = 1200.0 if (int(t / 0.25) % 2 == 0) else 880.0
            sample_val = int(32767 * 0.65 * math.sin(2 * math.pi * freq * t))
            frames.extend(struct.pack("<h", sample_val))
        wav_file.writeframes(frames)

if not os.path.exists(BEEP_WAV_PATH):
    generate_beep_file()

def speak_voice_warning(text="Hey, what are you doing? Continue your learning!"):
    def _speak():
        clean_text = text.replace('"', '').replace("'", "")
        ps_cmd = f'$v = New-Object -ComObject SAPI.SpVoice; $v.Rate = 0; $v.Speak("{clean_text}")'
        try:
            subprocess.run(["powershell", "-NoProfile", "-Command", ps_cmd], check=False)
        except Exception as e:
            print(f"[VOICE ERROR]: {e}")
    threading.Thread(target=_speak, daemon=True).start()

def send_telegram_parent_alert(snapshot_path, reason="Continuous Cell Phone Usage"):
    def _send():
        timestamp_str = time.strftime("%Y-%m-%d %I:%M:%S %p")
        caption = (
            "🚨 *STUDENT DISTRACTION ALARM*\n\n"
            f"👤 *Student:* `{STUDENT_NAME}` ({STUDENT_GRADE})\n"
            f"⚠️ *Warning:* {reason}\n"
            f"🕒 *Timestamp:* `{timestamp_str}`\n"
            "🔊 *System Action:* Desk voice reprimand issued + alarm audio sent to parent phone."
        )
        photo_url = f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/sendPhoto"
        try:
            with open(snapshot_path, "rb") as p_file:
                requests.post(
                    photo_url,
                    data={"chat_id": TELEGRAM_CHAT_ID, "caption": caption, "parse_mode": "Markdown"},
                    files={"photo": p_file},
                    timeout=10
                )
            print("[TELEGRAM] Snapshot alert sent to parents successfully.")
        except Exception as e:
            print(f"[TELEGRAM ERROR - PHOTO]: {e}")

        audio_url = f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/sendAudio"
        try:
            with open(BEEP_WAV_PATH, "rb") as a_file:
                requests.post(
                    audio_url,
                    data={
                        "chat_id": TELEGRAM_CHAT_ID,
                        "title": "DISTRACTION ALARM BEEP",
                        "performer": f"{STUDENT_NAME} Focus Guard"
                    },
                    files={"audio": ("alarm_beep.wav", a_file, "audio/wav")},
                    timeout=10
                )
            print("[TELEGRAM] Alarm audio beep delivered to parents' phone!")
        except Exception as e:
            print(f"[TELEGRAM ERROR - AUDIO]: {e}")

    threading.Thread(target=_send, daemon=True).start()

def play_local_beep():
    def _beep():
        try:
            import winsound
            for _ in range(3):
                winsound.Beep(1200, 200)
                time.sleep(0.08)
        except Exception:
            pass
    threading.Thread(target=_beep, daemon=True).start()

def main():
    print("=" * 70)
    print("      🎓 SMARTGUARD: ACTIVE STUDENT STUDY FOCUS GUARD")
    print("=" * 70)
    print(f"[*] Student: {STUDENT_NAME} ({STUDENT_GRADE})")
    print(f"[*] Parent Telegram ID: {TELEGRAM_CHAT_ID}")
    print(f"[*] Head Turn Left/Right Distraction Limit: {TURN_HEAD_DISTRACTION_LIMIT_SEC}s")
    print(f"[*] Phone Usage Distraction Limit: {PHONE_DISTRACTION_LIMIT_SEC}s")
    print("[*] Rules: Once marked PRESENT, attendance stays locked.")
    print("[*] Controls: [q] Quit  |  [r] Reset Timers  |  [t] Test Voice/Beep\n")

    if not os.path.exists(YOLO_MODEL_PATH):
        print(f"[ERROR] Could not find YOLO model at {YOLO_MODEL_PATH}")
        return

    print("[INFO] Loading YOLOv8 object detector...")
    model = YOLO(YOLO_MODEL_PATH)

    frontal_face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
    profile_face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_profileface.xml")

    print("[INFO] Starting Camera Stream...")
    cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)
    if not cap.isOpened():
        cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print("[ERROR] Could not access camera.")
        return

    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 1280)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 720)

    student_marked_present = False
    phone_start_time = None
    accumulated_phone_time = 0.0
    turn_start_time = None
    accumulated_turn_time = 0.0
    last_frame_time = time.time()
    alert_triggered = False
    alert_cooldown = 0

    cv2.namedWindow("SmartGuard - Student Focus Monitor", cv2.WINDOW_NORMAL)

    while True:
        ret, frame = cap.read()
        if not ret:
            time.sleep(0.05)
            continue

        current_time = time.time()
        last_frame_time = current_time

        display_frame = frame.copy()
        h, w, _ = display_frame.shape
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        
        frontal_faces = frontal_face_cascade.detectMultiScale(gray, scaleFactor=1.15, minNeighbors=5, minSize=(90, 90))

        if len(frontal_faces) > 0 and not student_marked_present:
            student_marked_present = True
            print(f"[ATTENDANCE LOCKED]: {STUDENT_NAME} is confirmed PRESENT!")

        looking_at_screen = False
        turning_left_right = False
        detected_box = None
        face_direction_label = "FOCUSED ON SCREEN"
        status_color = (0, 255, 128)

        if len(frontal_faces) > 0:
            faces_sorted = sorted(frontal_faces, key=lambda f: f[2] * f[3], reverse=True)
            fx, fy, fw, fh = faces_sorted[0]
            detected_box = (fx, fy, fw, fh)
            looking_at_screen = True
            face_direction_label = "FOCUSED ON SCREEN"
            status_color = (0, 255, 128)
        else:
            profiles_right = profile_face_cascade.detectMultiScale(gray, scaleFactor=1.15, minNeighbors=4, minSize=(80, 80))
            gray_flipped = cv2.flip(gray, 1)
            profiles_left = profile_face_cascade.detectMultiScale(gray_flipped, scaleFactor=1.15, minNeighbors=4, minSize=(80, 80))

            if len(profiles_right) > 0:
                turning_left_right = True
                px, py, pw, ph = profiles_right[0]
                detected_box = (px, py, pw, ph)
                face_direction_label = "HEAD TURNED RIGHT"
                status_color = (0, 165, 255)
            elif len(profiles_left) > 0:
                turning_left_right = True
                px, py, pw, ph = profiles_left[0]
                px = w - px - pw
                detected_box = (px, py, pw, ph)
                face_direction_label = "HEAD TURNED LEFT"
                status_color = (0, 165, 255)
            else:
                if student_marked_present:
                    turning_left_right = True
                    face_direction_label = "TURNED AWAY FROM SCREEN"
                    status_color = (0, 165, 255)

        if detected_box:
            bx, by, bw, bh = detected_box
            cv2.rectangle(display_frame, (bx, by), (bx + bw, by + bh), status_color, 2)
            cv2.putText(display_frame, f"STATUS: PRESENT | {face_direction_label}", (bx, by - 10),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.55, status_color, 2)

        if turning_left_right and student_marked_present:
            if turn_start_time is None:
                turn_start_time = current_time
            accumulated_turn_time = current_time - turn_start_time
        else:
            if looking_at_screen:
                turn_start_time = None
                accumulated_turn_time = 0.0

        phone_detected = False
        results = model.predict(frame, conf=0.35, classes=[67], verbose=False)
        for r in results:
            for box in r.boxes:
                if int(box.cls[0]) == 67:
                    phone_detected = True
                    bx1, by1, bx2, by2 = map(int, box.xyxy[0])
                    conf = float(box.conf[0])
                    cv2.rectangle(display_frame, (bx1, by1), (bx2, by2), (0, 0, 255), 3)
                    cv2.putText(display_frame, f"PHONE DETECTED ({int(conf*100)}%)", (bx1, by1 - 10),
                                cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 255), 2)

        if phone_detected:
            if phone_start_time is None:
                phone_start_time = current_time
            accumulated_phone_time = current_time - phone_start_time
        else:
            if phone_start_time is not None:
                if current_time - (phone_start_time + accumulated_phone_time) > 2.0:
                    phone_start_time = None
                    accumulated_phone_time = 0.0

        distraction_reason = None
        if accumulated_phone_time >= PHONE_DISTRACTION_LIMIT_SEC:
            distraction_reason = f"Using Cell Phone for {accumulated_phone_time:.0f}s (Limit: {PHONE_DISTRACTION_LIMIT_SEC:.0f}s)"
        elif accumulated_turn_time >= TURN_HEAD_DISTRACTION_LIMIT_SEC:
            distraction_reason = f"Turned Left/Right Away from Screen for {accumulated_turn_time:.0f}s (Limit: {TURN_HEAD_DISTRACTION_LIMIT_SEC:.0f}s)"

        if distraction_reason and not alert_triggered and (current_time - alert_cooldown > 15):
            alert_triggered = True
            alert_cooldown = current_time

            print("\n" + "!" * 70)
            print(f"[🚨 DISTRACTION ALARM] {distraction_reason}")
            print("[ACTION 1]: Voice reprimand -> 'Hey, what are you doing? Continue your learning!'")
            print(f"[ACTION 2]: Dispatching alert + audio alarm beep to parents ({TELEGRAM_CHAT_ID})...")
            print("!" * 70 + "\n")

            snap_filename = f"DISTRACTION_{time.strftime('%Y%m%d_%H%M%S')}.jpg"
            snap_path = os.path.join(CAPTURES_DIR, snap_filename)
            cv2.imwrite(snap_path, frame)

            speak_voice_warning("Hey, what are you doing? Continue your learning!")
            play_local_beep()
            send_telegram_parent_alert(snap_path, reason=distraction_reason)

        if not distraction_reason and alert_triggered:
            if accumulated_phone_time == 0 and accumulated_turn_time == 0:
                alert_triggered = False

        # Heads-Up Display
        overlay = display_frame.copy()
        cv2.rectangle(overlay, (0, 0), (w, 85), (20, 24, 33), -1)
        cv2.addWeighted(overlay, 0.85, display_frame, 0.15, 0, display_frame)

        att_str = "PRESENT (LOCKED)" if student_marked_present else "WAITING FOR STUDENT..."
        att_col = (0, 255, 128) if student_marked_present else (0, 215, 255)

        status_line1 = f"STUDENT: {STUDENT_NAME.upper()} ({STUDENT_GRADE})  |  ATTENDANCE: {att_str}"
        cv2.putText(display_frame, status_line1, (20, 30),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.68, (255, 255, 255), 2)

        if alert_triggered:
            status_line2 = f"🚨 DISTRACTED: {distraction_reason.upper()}!"
            col_l2 = (0, 0, 255)
        elif phone_detected:
            status_line2 = f"WARNING: PHONE IN HAND ({accumulated_phone_time:.1f}s / {PHONE_DISTRACTION_LIMIT_SEC:.0f}s)"
            col_l2 = (0, 165, 255)
        elif turning_left_right:
            status_line2 = f"WARNING: {face_direction_label} ({accumulated_turn_time:.1f}s / {TURN_HEAD_DISTRACTION_LIMIT_SEC:.0f}s)"
            col_l2 = (0, 215, 255)
        elif looking_at_screen:
            status_line2 = "STATUS: ATTENTIVE & FOCUSED ON SCREEN"
            col_l2 = (0, 255, 128)
        else:
            status_line2 = "STATUS: MONITORING IN PROGRESS"
            col_l2 = (0, 255, 128)

        cv2.putText(display_frame, status_line2, (20, 65),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.65, col_l2, 2)

        # Timers
        cv2.putText(display_frame, f"Head Turn: {accumulated_turn_time:.1f}s / {TURN_HEAD_DISTRACTION_LIMIT_SEC:.0f}s", (w - 380, 28),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.52, (255, 255, 255), 1)
        bw = 360
        prog1 = min(1.0, accumulated_turn_time / TURN_HEAD_DISTRACTION_LIMIT_SEC)
        cv2.rectangle(display_frame, (w - 380, 34), (w - 380 + bw, 44), (70, 70, 70), -1)
        cv2.rectangle(display_frame, (w - 380, 34), (w - 380 + int(bw * prog1), 44), (0, 165, 255) if prog1 < 1.0 else (0, 0, 255), -1)

        cv2.putText(display_frame, f"Phone Use: {accumulated_phone_time:.1f}s / {PHONE_DISTRACTION_LIMIT_SEC:.0f}s", (w - 380, 60),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.52, (255, 255, 255), 1)
        prog2 = min(1.0, accumulated_phone_time / PHONE_DISTRACTION_LIMIT_SEC)
        cv2.rectangle(display_frame, (w - 380, 66), (w - 380 + bw, 76), (70, 70, 70), -1)
        cv2.rectangle(display_frame, (w - 380, 66), (w - 380 + int(bw * prog2), 76), (0, 255, 128) if prog2 < 0.6 else ((0, 165, 255) if prog2 < 1.0 else (0, 0, 255)), -1)

        cv2.putText(display_frame, "[q]: Quit   [r]: Reset Timers   [t]: Test Voice & Beep Alarm", (20, h - 20),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.55, (200, 200, 200), 1)

        if alert_triggered and (int(current_time * 3) % 2 == 0):
            cv2.rectangle(display_frame, (0, h - 60), (w, h), (0, 0, 255), -1)
            cv2.putText(display_frame, "VOICE REPRIMAND & TELEGRAM PARENT ALARM ACTIVE!", (w // 2 - 320, h - 20),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.75, (255, 255, 255), 2)

        cv2.imshow("SmartGuard - Student Focus Monitor", display_frame)

        key = cv2.waitKey(1) & 0xFF
        if key == ord('q'):
            break
        elif key == ord('r'):
            phone_start_time = None
            accumulated_phone_time = 0.0
            turn_start_time = None
            accumulated_turn_time = 0.0
            alert_triggered = False
            print("[INFO] Timers reset.")
        elif key == ord('t'):
            speak_voice_warning("Hey, what are you doing? Continue your learning!")
            play_local_beep()
            t_path = os.path.join(CAPTURES_DIR, "MANUAL_TEST.jpg")
            cv2.imwrite(t_path, frame)
            send_telegram_parent_alert(t_path, reason="Manual Test Alert Triggered")

    cap.release()
    cv2.destroyAllWindows()
    print("[INFO] Shutdown safely.")

if __name__ == "__main__":
    main()
