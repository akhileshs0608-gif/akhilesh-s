import os

alert_code = """\"\"\"
SmartGuard - Alert & Notification Module
Handles intruder snapshot recording, security incident logging,
and real-time Telegram / SMS notification dispatching with cooldown management.
\"\"\"

import os
import time
import datetime
import cv2
import requests
import threading

try:
    import winsound
    HAS_WINSOUND = True
except ImportError:
    HAS_WINSOUND = False

class SmartGuardAlertSystem:
    def __init__(self,
                 captures_dir="captures",
                 telegram_token="",
                 telegram_chat_id="",
                 cooldown_seconds=10):
        
        self.captures_dir = captures_dir
        self.telegram_token = telegram_token
        self.telegram_chat_id = telegram_chat_id
        self.cooldown_seconds = cooldown_seconds
        self.last_alert_time = 0
        self.log_file = os.path.join(self.captures_dir, "security_log.csv")

        os.makedirs(self.captures_dir, exist_ok=True)
        self._init_log_file()

    def _init_log_file(self):
        if not os.path.exists(self.log_file):
            with open(self.log_file, "w", encoding="utf-8") as f:
                f.write("Timestamp,Event_Type,Threat_Level,Image_Path,Status\\n")

    def can_trigger_alert(self):
        return (time.time() - self.last_alert_time) >= self.cooldown_seconds

    def play_buzzer(self):
        def _beep():
            if HAS_WINSOUND:
                try:
                    for _ in range(3):
                        winsound.Beep(2500, 200)
                        time.sleep(0.05)
                except Exception:
                    pass
        threading.Thread(target=_beep, daemon=True).start()

    def trigger_intruder_alert(self, frame, label="UNKNOWN INTRUDER"):
        if not self.can_trigger_alert():
            return None

        self.last_alert_time = time.time()
        now = datetime.datetime.now()
        timestamp_str = now.strftime("%Y%m%d_%H%M%S")
        readable_time = now.strftime("%Y-%m-%d %H:%M:%S")

        image_filename = f"INTRUDER_{timestamp_str}.jpg"
        image_path = os.path.join(self.captures_dir, image_filename)
        cv2.imwrite(image_path, frame)
        print(f"[SECURITY ALERT] Intruder snapshot saved: {image_path}")

        self.play_buzzer()

        with open(self.log_file, "a", encoding="utf-8") as f:
            f.write(f"{readable_time},Unauthorized Intruder,CRITICAL,{image_path},Dispatched\\n")

        if self.telegram_token and self.telegram_chat_id:
            threading.Thread(target=self._send_telegram_alert,
                             args=(image_path, readable_time, label),
                             daemon=True).start()
        else:
            print("[INFO] Telegram not configured. Alert logged locally.")

        return image_path

    def _send_telegram_alert(self, image_path, time_str, label):
        try:
            caption = (
                f"ALERT: SMARTGUARD SECURITY\\n\\n"
                f"Threat Detected: {label}\\n"
                f"Time: {time_str}\\n"
                f"Location: Home Perimeter\\n"
                f"Status: Armed"
            )
            
            url = f"https://api.telegram.org/bot{self.telegram_token}/sendPhoto"
            with open(image_path, "rb") as photo:
                payload = {"chat_id": self.telegram_chat_id, "caption": caption}
                files = {"photo": photo}
                response = requests.post(url, data=payload, files=files, timeout=10)
                if response.status_code == 200:
                    print("[INFO] Telegram alert dispatched successfully!")
                else:
                    print(f"[WARN] Telegram API error: {response.text}")
        except Exception as e:
            print(f"[ERROR] Failed to send Telegram alert: {e}")
"""

main_code = """\"\"\"
SmartGuard - Main Integrated AI Security Application
Real-Time Surveillance combining:
1. YOLOv8 Human vs. Animal/Pet Detection
2. Facial Recognition for Identity Verification
3. Automatic Intruder Capture & Alert Dispatching
4. Professional On-Screen Security HUD
\"\"\"

import time
import datetime
import cv2
import numpy as np

from detection_module import SmartGuardDetector
from face_module import SmartGuardFaceRecognizer
from alert_system import SmartGuardAlertSystem

def draw_hud(frame, system_armed, fps, status_msg, status_color):
    h, w, _ = frame.shape
    
    header = frame.copy()
    cv2.rectangle(header, (0, 0), (w, 50), (20, 20, 20), -1)
    cv2.addWeighted(header, 0.75, frame, 0.25, 0, frame)

    current_time = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    mode_text = "[ ARMED ]" if system_armed else "[ DISARMED ]"
    mode_color = (0, 0, 255) if system_armed else (180, 180, 180)

    cv2.putText(frame, "SMARTGUARD AI SURVEILLANCE", (15, 32),
                cv2.FONT_HERSHEY_DUPLEX, 0.7, (255, 255, 255), 2)
    cv2.putText(frame, mode_text, (410, 32),
                cv2.FONT_HERSHEY_DUPLEX, 0.7, mode_color, 2)
    cv2.putText(frame, f"FPS: {int(fps)}", (w - 110, 32),
                cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 255), 1)

    footer = frame.copy()
    cv2.rectangle(footer, (0, h - 45), (w, h), (20, 20, 20), -1)
    cv2.addWeighted(footer, 0.75, frame, 0.25, 0, frame)

    cv2.putText(frame, f"STATUS: {status_msg}", (15, h - 16),
                cv2.FONT_HERSHEY_SIMPLEX, 0.65, status_color, 2)
    cv2.putText(frame, current_time, (w - 210, h - 16),
                cv2.FONT_HERSHEY_SIMPLEX, 0.55, (200, 200, 200), 1)

    return frame

def run_smartguard():
    print("=" * 60)
    print("       SMARTGUARD: AI HOME SECURITY SYSTEM")
    print("       Human vs. Animal AI + Face Recognition")
    print("=" * 60)

    detector = SmartGuardDetector(model_path="yolov8n.pt", conf_threshold=0.45)
    face_recognizer = SmartGuardFaceRecognizer(known_faces_dir="known_faces")
    alert_system = SmartGuardAlertSystem(
        captures_dir="captures",
        telegram_token="",
        telegram_chat_id="",
        cooldown_seconds=10
    )

    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print("[ERROR] Could not open webcam.")
        return

    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 1280)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 720)

    system_armed = True
    prev_time = time.time()

    print("[INFO] System active.")
    print("[CONTROLS]:")
    print("  - Press q to Quit")
    print("  - Press a to Toggle Armed / Disarmed Mode")
    print("  - Press s to Save Manual Snapshot")

    while True:
        ret, frame = cap.read()
        if not ret:
            print("[WARN] Frame drop detected.")
            break

        curr_time = time.time()
        fps = 1.0 / (curr_time - prev_time) if (curr_time - prev_time) > 0 else 30
        prev_time = curr_time

        humans, animals = detector.detect_frame(frame)

        status_msg = "PERIMETER SECURE - SCANNING..."
        status_color = (0, 255, 0)

        for pet in animals:
            x1, y1, x2, y2 = pet["box"]
            cv2.rectangle(frame, (x1, y1), (x2, y2), (255, 200, 0), 2)
            cv2.putText(frame, f"PET: {pet['type']} (NON-THREAT)", (x1, max(y1 - 10, 20)),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 200, 0), 2)
            
            if len(humans) == 0:
                status_msg = f"PET DETECTED: {pet['type']} - ALARM SUPPRESSED"
                status_color = (255, 200, 0)

        intruder_detected = False

        for human in humans:
            x1, y1, x2, y2 = human["box"]
            
            is_known, person_name, face_box = face_recognizer.analyze_human_crop(frame, (x1, y1, x2, y2))

            if is_known:
                box_color = (0, 255, 0)
                label = f"{person_name} [AUTHORIZED]"
                status_msg = f"AUTHORIZED ACCESS: {person_name}"
                status_color = (0, 255, 0)
            else:
                box_color = (0, 0, 255)
                label = "CRITICAL: UNAUTHORIZED INTRUDER"
                status_msg = "INTRUDER DETECTED - ALARM TRIGGERED!"
                status_color = (0, 0, 255)
                intruder_detected = True

            cv2.rectangle(frame, (x1, y1), (x2, y2), box_color, 2)
            cv2.putText(frame, label, (x1, max(y1 - 10, 20)),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.65, box_color, 2)

            if face_box is not None:
                fx1, fy1, fx2, fy2 = face_box
                cv2.rectangle(frame, (fx1, fy1), (fx2, fy2), box_color, 1)

        if intruder_detected and system_armed:
            alert_system.trigger_intruder_alert(frame, label="Unauthorized Intruder")

        annotated_frame = draw_hud(frame, system_armed, fps, status_msg, status_color)

        cv2.imshow("SmartGuard - AI Surveillance System", annotated_frame)

        key = cv2.waitKey(1) & 0xFF
        if key == ord('q'):
            break
        elif key == ord('a'):
            system_armed = not system_armed
            print(f"[INFO] System Armed Status toggled: {system_armed}")
        elif key == ord('s'):
            manual_path = f"captures/MANUAL_{int(time.time())}.jpg"
            cv2.imwrite(manual_path, frame)
            print(f"[INFO] Manual snapshot saved to: {manual_path}")

    cap.release()
    cv2.destroyAllWindows()
    print("[INFO] SmartGuard system shutdown cleanly.")

if __name__ == "__main__":
    run_smartguard()
"""

with open(r"D:\SmartGuard\alert_system.py", "w", encoding="utf-8") as f:
    f.write(alert_code)

with open(r"D:\SmartGuard\main.py", "w", encoding="utf-8") as f:
    f.write(main_code)

print("Files updated successfully")
