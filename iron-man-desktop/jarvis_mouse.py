"""
JARVIS // Windows Desktop Hand-Gesture Controller (High-Performance Video Mode)
Individual 5-Finger Custom Controls:
1. Index Finger  (☝️) : Move Mouse Cursor
2. Middle Finger (🖕) : Left Click / Select (Tap / Raise Middle Finger)
3. Ring Finger   (💍) : Right Click / Context Menu (Tap / Raise Ring Finger)
4. Pinky Finger  (🤙) : Scroll Up/Down (Move hand) | Quick Tap = Play/Pause Media
5. Thumb         (👍) : Drag & Drop (Thumb Out = Mouse Down, Tuck In = Mouse Up)
"""

import os
import sys
import time
import math
import urllib.request
import cv2
import numpy as np
import pyautogui

# Configure PyAutoGUI
pyautogui.FAILSAFE = False
pyautogui.PAUSE = 0.001

# ----------------- CONFIGURATION -----------------
CAM_WIDTH, CAM_HEIGHT = 640, 480
FRAME_REDUCTION = 85        # Active cursor boundary box
SMOOTHENING = 4.0           # Smoothing factor (lower = more responsive)
MODEL_URL = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task"
MODEL_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "hand_landmarker.task")

# ==========================================================
# UNIVERSAL HAND DETECTOR (High-Speed Video Mode)
# ==========================================================
class UniversalHandTracker:
    def __init__(self):
        self.mode = None
        self.detector = None
        self.last_timestamp_ms = 0

        # 1. Try Classic MediaPipe Solutions
        try:
            import mediapipe as mp
            if hasattr(mp, 'solutions') and hasattr(mp.solutions, 'hands'):
                self.mp_hands = mp.solutions.hands
                self.mp_draw = mp.solutions.drawing_utils
                self.detector = self.mp_hands.Hands(
                    max_num_hands=1,
                    min_detection_confidence=0.6,
                    min_tracking_confidence=0.6
                )
                self.mode = "SOLUTIONS"
                print("[+] Loaded MediaPipe Solutions Engine.")
                return
        except Exception:
            pass

        # 2. Try Modern MediaPipe Tasks API (High-Speed Video Mode)
        try:
            import mediapipe as mp
            from mediapipe.tasks import python
            from mediapipe.tasks.python import vision

            if not os.path.exists(MODEL_PATH):
                print(f"[*] Downloading Hand Model Asset (~8MB)...")
                try:
                    urllib.request.urlretrieve(MODEL_URL, MODEL_PATH)
                    print("[+] Download complete.")
                except Exception as dl_err:
                    print(f"[-] Model download notice: {dl_err}")

            if os.path.exists(MODEL_PATH):
                base_options = python.BaseOptions(model_asset_path=MODEL_PATH)
                options = vision.HandLandmarkerOptions(
                    base_options=base_options,
                    running_mode=vision.RunningMode.VIDEO,  # Fast tracking between frames
                    num_hands=1,
                    min_hand_detection_confidence=0.55,
                    min_hand_presence_confidence=0.55,
                    min_tracking_confidence=0.55
                )
                self.detector = vision.HandLandmarker.create_from_options(options)
                self.mp = mp
                self.mode = "TASKS_VIDEO"
                print("[+] Loaded MediaPipe High-Speed Video Engine.")
                return
        except Exception as e:
            print(f"[-] MediaPipe Tasks notice: {e}")

        # 3. Pure OpenCV Vision Fallback
        print("[!] Activating Pure OpenCV Vision Engine.")
        self.mode = "OPENCV_FALLBACK"

    def find_hands(self, img):
        h, w, _ = img.shape
        lm_list = []

        if self.mode == "SOLUTIONS":
            img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
            results = self.detector.process(img_rgb)
            if results.multi_hand_landmarks:
                my_hand = results.multi_hand_landmarks[0]
                for id, lm in enumerate(my_hand.landmark):
                    cx, cy = int(lm.x * w), int(lm.y * h)
                    lm_list.append([id, cx, cy])
                self.mp_draw.draw_landmarks(
                    img, my_hand, self.mp_hands.HAND_CONNECTIONS,
                    self.mp_draw.DrawingSpec(color=(0, 240, 255), thickness=2, circle_radius=2),
                    self.mp_draw.DrawingSpec(color=(255, 255, 255), thickness=2, circle_radius=3)
                )

        elif self.mode == "TASKS_VIDEO":
            # Downscale frame for ultra-fast landmark processing
            small_img = cv2.resize(img, (320, 240))
            img_rgb = cv2.cvtColor(small_img, cv2.COLOR_BGR2RGB)
            mp_image = self.mp.Image(image_format=self.mp.ImageFormat.SRGB, data=img_rgb)

            # Monotonically increasing timestamp for VIDEO mode
            ts_ms = int(time.time() * 1000)
            if ts_ms <= self.last_timestamp_ms:
                ts_ms = self.last_timestamp_ms + 1
            self.last_timestamp_ms = ts_ms

            detection_result = self.detector.detect_for_video(mp_image, ts_ms)

            if detection_result.hand_landmarks and len(detection_result.hand_landmarks) > 0:
                hand_lms = detection_result.hand_landmarks[0]
                for id, lm in enumerate(hand_lms):
                    # Normalized landmarks map to full original camera width/height
                    cx, cy = int(lm.x * w), int(lm.y * h)
                    lm_list.append([id, cx, cy])

                # Draw futuristic skeletal connections
                connections = [
                    (0,1),(1,2),(2,3),(3,4),
                    (0,5),(5,6),(6,7),(7,8),
                    (5,9),(9,10),(10,11),(11,12),
                    (9,13),(13,14),(14,15),(15,16),
                    (13,17),(17,18),(18,19),(19,20),
                    (0,17)
                ]
                for p1, p2 in connections:
                    cv2.line(img, (lm_list[p1][1], lm_list[p1][2]), (lm_list[p2][1], lm_list[p2][2]), (0, 240, 255), 2)
                for pt in lm_list:
                    cv2.circle(img, (pt[1], pt[2]), 3, (255, 255, 255), cv2.FILLED)

        elif self.mode == "OPENCV_FALLBACK":
            ycrcb = cv2.cvtColor(img, cv2.COLOR_BGR2YCrCb)
            mask = cv2.inRange(ycrcb, np.array([0, 133, 77]), np.array([255, 173, 127]))
            mask = cv2.GaussianBlur(mask, (5, 5), 0)
            contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
            if contours:
                c = max(contours, key=cv2.contourArea)
                if cv2.contourArea(c) > 3000:
                    topmost = tuple(c[c[:, :, 1].argmin()][0])
                    bottommost = tuple(c[c[:, :, 1].argmax()][0])
                    leftmost = tuple(c[c[:, :, 0].argmin()][0])

                    for i in range(21):
                        if i == 8:
                            lm_list.append([8, topmost[0], topmost[1]])
                        elif i == 4:
                            lm_list.append([4, leftmost[0], leftmost[1]])
                        elif i == 0:
                            lm_list.append([0, bottommost[0], bottommost[1]])
                        else:
                            lm_list.append([i, topmost[0], topmost[1] + (i * 5)])
                    cv2.circle(img, topmost, 8, (0, 255, 0), cv2.FILLED)

        return lm_list

# ==========================================================
# CUSTOM JARVIS MOUSE CONTROLLER
# ==========================================================
class CustomJarvisController:
    def __init__(self):
        self.screen_w, self.screen_h = pyautogui.size()

        # Camera
        self.cap = cv2.VideoCapture(0)
        self.cap.set(cv2.CAP_PROP_FRAME_WIDTH, CAM_WIDTH)
        self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, CAM_HEIGHT)

        # Tracker
        self.tracker = UniversalHandTracker()

        # Cursor smoothing
        self.prev_x, self.prev_y = self.screen_w // 2, self.screen_h // 2
        self.curr_x, self.curr_y = self.prev_x, self.prev_y

        # Individual finger tracking states
        self.prev_middle_up = False
        self.prev_ring_up = False
        self.prev_pinky_up = False
        self.is_dragging = False

        # Timers & Cooldowns
        self.last_left_click = 0
        self.last_right_click = 0
        self.last_media_toggle = 0
        self.pinky_start_time = 0
        self.pinky_moved_distance = 0

        # Scrolling
        self.prev_scroll_y = None
        self.prev_frame_time = 0

        # Action banner for HUD feedback
        self.action_banner = ""
        self.action_banner_time = 0
        self.action_banner_color = (0, 255, 0)

    def get_finger_status(self, lm_list):
        if len(lm_list) < 21:
            return [False] * 5

        fingers = []
        # Thumb: Distance from tip (4) to middle finger base MCP (9) vs thumb joint (2) to MCP (9)
        d_tip = math.hypot(lm_list[4][1] - lm_list[9][1], lm_list[4][2] - lm_list[9][2])
        d_base = math.hypot(lm_list[2][1] - lm_list[9][1], lm_list[2][2] - lm_list[9][2])
        fingers.append(d_tip > d_base * 1.35)

        # 4 Fingers: Index (8), Middle (12), Ring (16), Pinky (20)
        for tip, pip in [(8, 6), (12, 10), (16, 14), (20, 18)]:
            fingers.append(lm_list[tip][2] < lm_list[pip][2])

        return fingers

    def run(self):
        print("=" * 70)
        print("  JARVIS // 5-FINGER CUSTOM DESKTOP CONTROLLER ONLINE  ")
        print("=" * 70)
        print("[*] YOUR 5-FINGER CONTROLS:")
        print("    1. Index Finger  (☝️) : Move Mouse Cursor smoothly")
        print("    2. Middle Finger (🖕) : Left Click / Select (Raise / Tap)")
        print("    3. Ring Finger   (💍) : Right Click / Context Menu (Raise / Tap)")
        print("    4. Pinky Finger  (🤙) : Scroll Up/Down | Quick Tap = Play/Pause Media")
        print("    5. Thumb         (👍) : Drag & Drop (Stick Out = Down, Tuck In = Up)")
        print("    - Exit                : Press 'q' or ESC in camera window")
        print("=" * 70)

        try:
            while self.cap.isOpened():
                success, img = self.cap.read()
                if not success:
                    print("Failed to read frame from webcam.")
                    break

                img = cv2.flip(img, 1)
                h, w, _ = img.shape

                # Find Hand Landmarks
                lm_list = self.tracker.find_hands(img)

                # Draw Active Tracking Boundary Box
                cv2.rectangle(
                    img,
                    (FRAME_REDUCTION, FRAME_REDUCTION),
                    (w - FRAME_REDUCTION, h - FRAME_REDUCTION),
                    (0, 200, 255), 1
                )

                now = time.time()

                if len(lm_list) >= 21:
                    fingers = self.get_finger_status(lm_list)
                    thumb_up, index_up, middle_up, ring_up, pinky_up = fingers

                    # Landmark positions
                    thumb_x, thumb_y = lm_list[4][1], lm_list[4][2]
                    index_x, index_y = lm_list[8][1], lm_list[8][2]
                    middle_x, middle_y = lm_list[12][1], lm_list[12][2]
                    ring_x, ring_y = lm_list[16][1], lm_list[16][2]
                    pinky_x, pinky_y = lm_list[20][1], lm_list[20][2]

                    # ----------------------------------------------------
                    # 1. THUMB (👍): DRAG & DROP
                    # ----------------------------------------------------
                    if thumb_up:
                        if not self.is_dragging:
                            pyautogui.mouseDown()
                            self.is_dragging = True
                            self.action_banner = "THUMB: MOUSE DOWN (DRAGGING)"
                            self.action_banner_color = (0, 200, 255)
                            self.action_banner_time = now
                            print("[*] Thumb Out -> Mouse DOWN (Drag Start)")
                        cv2.circle(img, (thumb_x, thumb_y), 14, (0, 200, 255), cv2.FILLED)
                        cv2.putText(img, "DRAG", (thumb_x - 20, thumb_y - 18), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 200, 255), 2)
                    else:
                        if self.is_dragging:
                            pyautogui.mouseUp()
                            self.is_dragging = False
                            self.action_banner = "THUMB: MOUSE UP (DROPPED)"
                            self.action_banner_color = (0, 255, 128)
                            self.action_banner_time = now
                            print("[*] Thumb In -> Mouse UP (Dropped)")

                    # ----------------------------------------------------
                    # 2. MIDDLE FINGER (🖕): LEFT CLICK / SELECT
                    # ----------------------------------------------------
                    if middle_up and not self.prev_middle_up:
                        if now - self.last_left_click > 0.22:
                            pyautogui.click()
                            self.last_left_click = now
                            self.action_banner = "MIDDLE FINGER: LEFT CLICK / SELECT"
                            self.action_banner_color = (0, 255, 0)
                            self.action_banner_time = now
                            print("[*] Middle Finger -> Left Click / Select")
                    if middle_up:
                        cv2.circle(img, (middle_x, middle_y), 12, (0, 255, 0), cv2.FILLED)
                        cv2.putText(img, "CLICK", (middle_x - 20, middle_y - 18), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 255, 0), 2)
                    self.prev_middle_up = middle_up

                    # ----------------------------------------------------
                    # 3. RING FINGER (💍): RIGHT CLICK / CONTEXT MENU
                    # ----------------------------------------------------
                    if ring_up and not self.prev_ring_up:
                        if now - self.last_right_click > 0.30:
                            pyautogui.rightClick()
                            self.last_right_click = now
                            self.action_banner = "RING FINGER: RIGHT CLICK"
                            self.action_banner_color = (0, 140, 255)
                            self.action_banner_time = now
                            print("[*] Ring Finger -> Right Click (Context Menu)")
                    if ring_up:
                        cv2.circle(img, (ring_x, ring_y), 12, (0, 140, 255), cv2.FILLED)
                        cv2.putText(img, "RIGHT-CLICK", (ring_x - 35, ring_y - 18), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 140, 255), 2)
                    self.prev_ring_up = ring_up

                    # ----------------------------------------------------
                    # 4. PINKY FINGER (🤙): SCROLL & MEDIA PLAY/PAUSE
                    # ----------------------------------------------------
                    if pinky_up:
                        if not self.prev_pinky_up:
                            self.pinky_start_time = now
                            self.pinky_moved_distance = 0
                            self.prev_scroll_y = pinky_y

                        if self.prev_scroll_y is not None:
                            diff = self.prev_scroll_y - pinky_y
                            self.pinky_moved_distance += abs(diff)
                            if abs(diff) > 3:
                                pyautogui.scroll(int(diff * 3.8))
                        self.prev_scroll_y = pinky_y

                        cv2.circle(img, (pinky_x, pinky_y), 12, (255, 0, 230), cv2.FILLED)
                        cv2.putText(img, "SCROLL", (pinky_x - 25, pinky_y - 18), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (255, 0, 230), 2)
                    else:
                        if self.prev_pinky_up:
                            # Quick pinky tap (<0.45s and minimal hand movement) -> Spacebar
                            duration = now - self.pinky_start_time
                            if duration < 0.45 and self.pinky_moved_distance < 25:
                                if now - self.last_media_toggle > 0.5:
                                    pyautogui.press('space')
                                    self.last_media_toggle = now
                                    self.action_banner = "PINKY TAP: PLAY / PAUSE (SPACE)"
                                    self.action_banner_color = (255, 100, 255)
                                    self.action_banner_time = now
                                    print("[*] Pinky Tap -> Play/Pause Media (Space)")
                            self.prev_scroll_y = None
                    self.prev_pinky_up = pinky_up

                    # ----------------------------------------------------
                    # 5. INDEX FINGER (☝️): CURSOR MOVEMENT
                    # ----------------------------------------------------
                    if index_up:
                        target_x = np.interp(index_x, (FRAME_REDUCTION, w - FRAME_REDUCTION), (0, self.screen_w))
                        target_y = np.interp(index_y, (FRAME_REDUCTION, h - FRAME_REDUCTION), (0, self.screen_h))

                        self.curr_x = self.prev_x + (target_x - self.prev_x) / SMOOTHENING
                        self.curr_y = self.prev_y + (target_y - self.prev_y) / SMOOTHENING

                        pyautogui.moveTo(self.curr_x, self.curr_y)
                        self.prev_x, self.prev_y = self.curr_x, self.curr_y

                        cv2.circle(img, (index_x, index_y), 10, (255, 240, 0), 2)
                        cv2.circle(img, (index_x, index_y), 3, (255, 240, 0), cv2.FILLED)
                        cv2.putText(img, "CURSOR", (index_x - 25, index_y - 16), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (255, 240, 0), 2)

                else:
                    # Hand lost - release drag safely
                    if self.is_dragging:
                        pyautogui.mouseUp()
                        self.is_dragging = False
                    self.prev_scroll_y = None

                # Calculate FPS
                curr_time = time.time()
                fps = 1.0 / (curr_time - self.prev_frame_time) if curr_time != self.prev_frame_time else 30
                self.prev_frame_time = curr_time

                # HUD Top Bar
                cv2.rectangle(img, (0, 0), (w, 38), (10, 20, 30), cv2.FILLED)
                cv2.line(img, (0, 38), (w, 38), (0, 240, 255), 1)

                if time.time() - self.action_banner_time < 1.0 and self.action_banner:
                    display_text = self.action_banner
                    display_color = self.action_banner_color
                elif len(lm_list) >= 21:
                    display_text = "JARVIS: 5-FINGER CONTROLLER ACTIVE"
                    display_color = (0, 240, 255)
                else:
                    display_text = "JARVIS: SHOW HAND TO BEGIN"
                    display_color = (120, 120, 120)

                cv2.putText(img, display_text, (14, 26), cv2.FONT_HERSHEY_SIMPLEX, 0.58, display_color, 2)
                cv2.putText(img, f"FPS: {int(fps)}", (w - 100, 26), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (0, 255, 128), 1)

                # HUD Bottom Bar Guide
                cv2.rectangle(img, (0, h - 28), (w, h), (10, 20, 30), cv2.FILLED)
                cv2.line(img, (0, h - 28), (w, h - 28), (0, 240, 255), 1)
                cv2.putText(
                    img, "Index: Move | Middle: Click | Ring: R-Click | Pinky: Scroll/Play | Thumb: Drag",
                    (8, h - 9), cv2.FONT_HERSHEY_SIMPLEX, 0.38, (170, 210, 230), 1
                )

                cv2.imshow("JARVIS // 5-Finger Desktop Controller", img)

                key = cv2.waitKey(1) & 0xFF
                if key == ord('q') or key == 27:
                    break

        except KeyboardInterrupt:
            pass
        finally:
            if self.is_dragging:
                pyautogui.mouseUp()
            self.cap.release()
            cv2.destroyAllWindows()
            print("\n[*] JARVIS safely closed.")

if __name__ == "__main__":
    controller = CustomJarvisController()
    controller.run()
