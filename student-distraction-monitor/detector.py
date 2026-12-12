"""
Vision detection module for student monitoring.
Combines:
  1. YOLOv8 object detection for 'cell phone' and 'person'
  2. OpenCV Face and Eye cascade detection to verify student presence and engagement
  3. Real-time timer and distraction state manager
"""
import os
import time
import cv2
import config

try:
    from ultralytics import YOLO
    YOLO_AVAILABLE = True
except Exception as e:
    YOLO_AVAILABLE = False
    print(f"[Warning] Ultralytics YOLO not available: {e}")


class DistractionDetector:
    def __init__(self):
        # 1. Load YOLO model
        self.yolo_model = None
        if YOLO_AVAILABLE and os.path.exists(config.YOLO_MODEL_PATH):
            try:
                print(f"[Detector] Loading YOLO model from {config.YOLO_MODEL_PATH}...")
                self.yolo_model = YOLO(config.YOLO_MODEL_PATH)
                print("[Detector] YOLO model ready.")
            except Exception as e:
                print(f"[Detector Error] Failed to load YOLO: {e}")

        # 2. Load OpenCV Face & Eye Cascades
        self.face_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
        )
        self.eye_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_eye.xml'
        )

        # Timers and state
        self.phone_start_time = None
        self.cumulative_phone_time = 0.0
        self.last_detection_timestamp = time.time()
        self.last_alert_timestamp = 0.0
        self.no_phone_grace_start = None
        
        # Distraction flags
        self.is_distracted = False
        self.alert_triggered = False

    def reset_timer(self):
        """Resets the distraction timer."""
        self.phone_start_time = None
        self.cumulative_phone_time = 0.0
        self.no_phone_grace_start = None
        self.is_distracted = False
        self.alert_triggered = False

    def process_frame(self, frame):
        """
        Analyzes a single camera frame.
        Returns a dict with detection results and updated metrics.
        """
        current_time = time.time()
        dt = current_time - self.last_detection_timestamp
        self.last_detection_timestamp = current_time

        h, w, _ = frame.shape
        phone_boxes = []
        face_boxes = []
        person_boxes = []
        phone_detected = False
        face_detected = False

        # --- A. Face Detection via OpenCV Haar Cascades ---
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        faces = self.face_cascade.detectMultiScale(
            gray,
            scaleFactor=1.2,
            minNeighbors=config.FACE_MIN_NEIGHBORS,
            minSize=(60, 60)
        )
        if len(faces) > 0:
            face_detected = True
            for (fx, fy, fw, fh) in faces:
                face_boxes.append((fx, fy, fx + fw, fy + fh))

        # --- B. YOLOv8 Detection (Phone & Person) ---
        if self.yolo_model is not None:
            # Run inference; filter classes 0 (person) and 67 (cell phone)
            # COCO class 67: cell phone, class 0: person
            results = self.yolo_model.predict(
                frame,
                classes=[0, 67],
                conf=config.PHONE_CONFIDENCE_THRESHOLD,
                verbose=False
            )
            for r in results:
                for box in r.boxes:
                    cls_id = int(box.cls[0].item())
                    conf = float(box.conf[0].item())
                    coords = [int(v) for v in box.xyxy[0].tolist()]

                    if cls_id == 67:  # Cell phone
                        phone_detected = True
                        phone_boxes.append((*coords, conf))
                    elif cls_id == 0:  # Person
                        person_boxes.append((*coords, conf))

        # --- C. Phone Timer Logic ---
        if phone_detected:
            # Phone is actively being seen
            self.no_phone_grace_start = None
            if self.phone_start_time is None:
                self.phone_start_time = current_time
            self.cumulative_phone_time += dt
        else:
            # Give a small 2-second grace period for quick hand movements/occlusion
            if self.cumulative_phone_time > 0:
                if self.no_phone_grace_start is None:
                    self.no_phone_grace_start = current_time
                elif (current_time - self.no_phone_grace_start) > 3.0:
                    # After 3 seconds without phone, gently reset or reduce
                    self.cumulative_phone_time = max(0.0, self.cumulative_phone_time - dt * 2)
                    if self.cumulative_phone_time <= 0:
                        self.reset_timer()

        # Check if threshold reached
        limit = config.PHONE_DISTRACTION_LIMIT_SECONDS
        self.is_distracted = self.cumulative_phone_time >= limit

        # Check if new alert should be triggered
        trigger_new_alert = False
        time_since_last_alert = current_time - self.last_alert_timestamp
        
        if self.is_distracted:
            if time_since_last_alert >= config.ALERT_COOLDOWN_SECONDS:
                trigger_new_alert = True
                self.last_alert_timestamp = current_time
                self.alert_triggered = True

        # Determine status label and color
        if self.is_distracted:
            status_text = "ALARM: STUDENT DISTRACTED!"
            status_color = (0, 0, 255)  # Red (BGR)
        elif phone_detected:
            status_text = f"PHONE DETECTED ({self.cumulative_phone_time:.1f}s / {limit:.0f}s)"
            status_color = (0, 165, 255)  # Orange
        elif not face_detected:
            status_text = "LOOKING AWAY / NO FACE DETECTED"
            status_color = (0, 215, 255)  # Yellow
        else:
            status_text = "STUDYING - FOCUSED"
            status_color = (0, 255, 0)  # Green

        return {
            "phone_detected": phone_detected,
            "phone_boxes": phone_boxes,
            "face_detected": face_detected,
            "face_boxes": face_boxes,
            "person_boxes": person_boxes,
            "cumulative_phone_time": self.cumulative_phone_time,
            "limit_seconds": limit,
            "is_distracted": self.is_distracted,
            "trigger_new_alert": trigger_new_alert,
            "status_text": status_text,
            "status_color": status_color
        }
