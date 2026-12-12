"""
Student Study Focus Guard - Step 1: Student Enrollment & Face Registration Wizard
Portable version: works on any laptop/computer without hardcoded user paths.
"""

import os
import sys
import time
import json
import cv2
import requests
import numpy as np

# Ensure clean UTF-8 on Windows
if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass

# Dynamic directory based on current script folder (Works on ANY laptop)
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_BASE_DIR = os.path.join(SCRIPT_DIR, "student_data")
STUDENTS_FACE_DIR = os.path.join(DATA_BASE_DIR, "registered_faces")
STUDENT_PROFILE_FILE = os.path.join(DATA_BASE_DIR, "student_profile.json")
LBPH_MODEL_PATH = os.path.join(DATA_BASE_DIR, "student_face_model.yml")

os.makedirs(STUDENTS_FACE_DIR, exist_ok=True)

# Default Parent Telegram bot settings
TELEGRAM_BOT_TOKEN = "YOUR_TELEGRAM_BOT_TOKEN"
DEFAULT_PARENT_CHAT_ID = "8238730050"

def load_existing_profile():
    if os.path.exists(STUDENT_PROFILE_FILE):
        try:
            with open(STUDENT_PROFILE_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            pass
    return None

def save_profile(profile_data):
    with open(STUDENT_PROFILE_FILE, "w", encoding="utf-8") as f:
        json.dump(profile_data, f, indent=2)

def send_telegram_linking_confirmation(student_name, grade, parent_chat_id, face_photo_path):
    caption = (
        "🎉 *STUDENT BIOMETRIC ENROLLMENT SUCCESSFUL!*\n\n"
        f"👤 *Student Name:* `{student_name}`\n"
        f"🏫 *Grade / Class:* `{grade}`\n"
        f"📱 *Parent Linked:* `{parent_chat_id}`\n"
        "🛡️ *System Status:* Ready to Monitor Study Sessions\n\n"
        "SmartGuard will now guard their study desk. If they are distracted on their phone "
        "for more than 20s or look away for more than 10s, you will receive an instant alarm alert & siren audio beep."
    )
    url = f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/sendPhoto"
    try:
        with open(face_photo_path, "rb") as p_file:
            resp = requests.post(
                url,
                data={"chat_id": parent_chat_id, "caption": caption, "parse_mode": "Markdown"},
                files={"photo": p_file},
                timeout=12
            )
            if resp.status_code == 200:
                print(f"\n[TELEGRAM] ✅ Linking confirmation alert sent to parent's phone ({parent_chat_id})!")
            else:
                print(f"[WARN] Telegram response: {resp.text}")
    except Exception as e:
        print(f"[WARN] Failed to send Telegram activation message: {e}")

def capture_student_face(student_name, grade):
    clean_name = "".join(c for c in student_name if c.isalnum() or c in (" ", "_", "-")).strip()
    print("\n" + "=" * 70)
    print(f"  📸 BIOMETRIC FACE ENROLLMENT: {clean_name.upper()} ({grade.upper()})")
    print("=" * 70)
    print("[INSTRUCTIONS]:")
    print("  1. Look directly into the camera.")
    print("  2. Center your face inside the GREEN alignment guide box.")
    print("  3. The camera will automatically capture 5 high-accuracy face samples.")
    print("  4. Press 'q' to cancel anytime.\n")

    cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)
    if not cap.isOpened():
        cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print("[ERROR] Cannot access webcam.")
        return None

    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 1280)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 720)

    face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

    samples_captured = 0
    total_samples = 5
    last_capture_time = 0
    primary_photo_path = None

    cv2.namedWindow("SmartGuard - Student Face Registration", cv2.WINDOW_NORMAL)

    while samples_captured < total_samples:
        ret, frame = cap.read()
        if not ret:
            break

        display_frame = frame.copy()
        h, w, _ = display_frame.shape
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        faces = face_cascade.detectMultiScale(gray, scaleFactor=1.15, minNeighbors=5, minSize=(100, 100))

        # Top Banner
        overlay = display_frame.copy()
        cv2.rectangle(overlay, (0, 0), (w, 80), (15, 23, 42), -1)
        cv2.addWeighted(overlay, 0.85, display_frame, 0.15, 0, display_frame)

        cv2.putText(display_frame, f"ENROLLING: {clean_name.upper()} ({grade})", (25, 32),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.75, (255, 255, 255), 2)
        cv2.putText(display_frame, f"Samples Captured: {samples_captured} / {total_samples}", (25, 65),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.65, (0, 255, 128), 2)

        # Progress bar
        bar_x = w - 360
        bar_y = 35
        bar_w = 320
        bar_h = 20
        cv2.rectangle(display_frame, (bar_x, bar_y), (bar_x + bar_w, bar_y + bar_h), (60, 60, 60), -1)
        progress = samples_captured / total_samples
        cv2.rectangle(display_frame, (bar_x, bar_y), (bar_x + int(bar_w * progress), bar_y + bar_h), (0, 230, 115), -1)
        cv2.rectangle(display_frame, (bar_x, bar_y), (bar_x + bar_w, bar_y + bar_h), (255, 255, 255), 1)

        # Center target guide
        guide_w, guide_h = 280, 320
        gx1, gy1 = (w - guide_w) // 2, (h - guide_h) // 2
        cv2.rectangle(display_frame, (gx1, gy1), (gx1 + guide_w, gy1 + guide_h), (120, 120, 120), 1)

        if len(faces) > 0:
            faces_sorted = sorted(faces, key=lambda f: f[2] * f[3], reverse=True)
            fx, fy, fw, fh = faces_sorted[0]

            box_color = (0, 255, 128)
            cv2.rectangle(display_frame, (fx, fy), (fx + fw, fy + fh), box_color, 2)
            cv2.putText(display_frame, "FACE ALIGNED - HOLD STILL", (fx, fy - 12),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.6, box_color, 2)

            now = time.time()
            if now - last_capture_time >= 0.7:
                samples_captured += 1
                last_capture_time = now

                face_crop = gray[fy:fy + fh, fx:fx + fw]
                face_crop = cv2.resize(face_crop, (200, 200))
                sample_filename = f"{clean_name}_sample_{samples_captured}.jpg"
                sample_path = os.path.join(STUDENTS_FACE_DIR, sample_filename)
                cv2.imwrite(sample_path, face_crop)

                if samples_captured == 1:
                    primary_photo_path = os.path.join(STUDENTS_FACE_DIR, f"{clean_name}_primary.jpg")
                    cv2.imwrite(primary_photo_path, frame)

                flash = np.full_like(display_frame, 255)
                cv2.addWeighted(flash, 0.4, display_frame, 0.6, 0, display_frame)
        else:
            cv2.putText(display_frame, "LOOK AT CAMERA TO ALIGN FACE", (w // 2 - 200, h - 30),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 165, 255), 2)

        cv2.imshow("SmartGuard - Student Face Registration", display_frame)

        key = cv2.waitKey(1) & 0xFF
        if key == ord('q'):
            print("\n[INFO] Enrollment cancelled by user.")
            cap.release()
            cv2.destroyAllWindows()
            return None

    cap.release()
    cv2.destroyAllWindows()

    print(f"\n[SUCCESS] Captured all {total_samples} face samples for {clean_name}!")
    return primary_photo_path

def train_biometric_model(student_name):
    print("[INFO] Training on-device LBPH Face Recognizer...")
    face_samples = []
    labels = []

    clean_name = "".join(c for c in student_name if c.isalnum() or c in (" ", "_", "-")).strip()
    for fname in os.listdir(STUDENTS_FACE_DIR):
        if fname.startswith(clean_name) and "sample" in fname and fname.endswith(".jpg"):
            fpath = os.path.join(STUDENTS_FACE_DIR, fname)
            img = cv2.imread(fpath, cv2.IMREAD_GRAYSCALE)
            if img is not None:
                face_samples.append(img)
                labels.append(1)

    if len(face_samples) >= 3:
        recognizer = cv2.face.LBPHFaceRecognizer_create()
        recognizer.train(face_samples, np.array(labels))
        recognizer.save(LBPH_MODEL_PATH)
        print("[SUCCESS] Biometric face recognition model trained and saved successfully!")
        return True
    else:
        print("[WARN] Not enough face samples found to train model.")
        return False

def run_enrollment_wizard():
    print("\n" + "=" * 70)
    print("      🎓 SMARTGUARD: STUDENT STUDY FOCUS SYSTEM")
    print("      STEP 1: STUDENT ENROLLMENT & FACE REGISTRATION WIZARD")
    print("=" * 70)

    existing = load_existing_profile()
    default_name = existing.get("name", "Student") if existing else "Student"
    default_grade = existing.get("grade", "10th Standard") if existing else "10th Standard"
    default_chat = existing.get("parent_chat_id", DEFAULT_PARENT_CHAT_ID) if existing else DEFAULT_PARENT_CHAT_ID

    print("\n[FIELD 1/3] STUDENT FULL NAME")
    name_input = input(f"Enter Student Full Name [{default_name}]: ").strip()
    student_name = name_input if name_input else default_name

    print("\n[FIELD 2/3] GRADE / CLASS")
    grade_input = input(f"Enter Grade / Class [{default_grade}]: ").strip()
    grade = grade_input if grade_input else default_grade

    print("\n[FIELD 3/3] PARENT TELEGRAM CHAT ID")
    chat_input = input(f"Enter Parent Telegram Chat ID [{default_chat}]: ").strip()
    parent_chat_id = chat_input if chat_input else default_chat

    print("\n" + "-" * 70)
    print(f"👉 Ready to scan face for: {student_name} ({grade})")
    input("Press ENTER to open webcam and begin face scanning...")

    primary_photo = capture_student_face(student_name, grade)
    if not primary_photo:
        print("[ERROR] Face registration could not be completed.")
        return

    train_biometric_model(student_name)

    profile_data = {
        "name": student_name,
        "grade": grade,
        "parent_chat_id": parent_chat_id,
        "registered_at": time.strftime("%Y-%m-%d %I:%M:%S %p"),
        "primary_photo": primary_photo,
        "enrollment_completed": True
    }
    save_profile(profile_data)
    print(f"[DATA] Saved student profile to {STUDENT_PROFILE_FILE}")

    print(f"\n[INFO] Sending activation confirmation to parent's Telegram ({parent_chat_id})...")
    send_telegram_linking_confirmation(student_name, grade, parent_chat_id, primary_photo)

    print("\n" + "=" * 70)
    print("🎉 STUDENT ENROLLMENT COMPLETE!")
    print(f"   👤 Student   : {student_name}")
    print(f"   🏫 Grade     : {grade}")
    print(f"   📱 Parent ID : {parent_chat_id}")
    print("=" * 70)
    print("\nNext: Run `python student_distraction_monitor.py` to start active study guarding!")

if __name__ == "__main__":
    run_enrollment_wizard()
