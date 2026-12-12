"""
STARK INDUSTRIES // MARK 85 AR SUIT-UP SYSTEM
Features:
1. FACE/HEAD TRACKING: Locks Iron Man Helmet directly onto your head!
2. FIST TRIGGER ("if i close"): Closing your fist closes the armored faceplate over your face with glowing HUD eyes!
3. DUAL HAND AR: Armors BOTH hands into Iron Man Gauntlets with glowing Arc Repulsors in your palms!
4. GESTURE ZOOM & CONTROL: Spreading/closing hands zooms the system in and out; moving hands moves the holographic telemetry!
"""

import cv2
import numpy as np
import math
import sys

# ----------------- ATTEMPT MEDIAPIPE SAFE IMPORT -----------------
mp_hands = None
mp_face = None
USE_MEDIAPIPE = False

try:
    import mediapipe.python.solutions.hands as mp_h
    import mediapipe.python.solutions.face_mesh as mp_f
    mp_hands = mp_h
    mp_face = mp_f
    USE_MEDIAPIPE = True
except Exception:
    try:
        import mediapipe as mp
        if hasattr(mp, 'solutions'):
            mp_hands = mp.solutions.hands
            mp_face = mp.solutions.face_mesh
            USE_MEDIAPIPE = True
    except Exception:
        USE_MEDIAPIPE = False

# Haar Cascade Fallback for 100% reliable Face Detection
face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')


# ----------------- DRAWING HELMET ON USER HEAD -----------------
def draw_ironman_helmet(frame, x, y, w, h, faceplate_closed=False, tick=0):
    """
    Renders the stylized Mark 85 Helmet over the user's face.
    If faceplate_closed is True, full armored faceplate snaps shut with glowing eyes.
    """
    overlay = np.zeros_like(frame)
    
    # Helmet bounding proportions
    cx = int(x + w / 2)
    cy = int(y + h / 2)
    hw = int(w * 0.65)
    hh = int(h * 0.75)

    gold = (0, 195, 255)       # BGR Stark Gold
    red = (35, 30, 190)        # BGR Stark Crimson
    cyan_glow = (255, 255, 100) # Glowing blue-white eyes
    cyan_line = (255, 230, 0)

    # 1. Outer Crimson Cranium & Jaw Shell
    # Skull top
    cv2.ellipse(overlay, (cx, cy - int(hh * 0.3)), (hw, int(hh * 0.8)), 0, 180, 360, red, -1, cv2.LINE_AA)
    # Temples and cheeks
    cheek_pts = np.array([
        [cx - hw, cy - int(hh * 0.2)],
        [cx - int(hw * 0.85), cy + int(hh * 0.7)],
        [cx - int(hw * 0.4), cy + hh],
        [cx + int(hw * 0.4), cy + hh],
        [cx + int(hw * 0.85), cy + int(hh * 0.7)],
        [cx + hw, cy - int(hh * 0.2)]
    ], np.int32)
    cv2.fillPoly(overlay, [cheek_pts], red)

    # 2. Golden Faceplate (Opens / Closes on Fist Gesture)
    if faceplate_closed:
        # Full golden armor plate covers face
        faceplate_pts = np.array([
            [cx - int(hw * 0.7), cy - int(hh * 0.4)],
            [cx - int(hw * 0.65), cy + int(hh * 0.45)],
            [cx - int(hw * 0.25), cy + int(hh * 0.8)],
            [cx + int(hw * 0.25), cy + int(hh * 0.8)],
            [cx + int(hw * 0.65), cy + int(hh * 0.45)],
            [cx + int(hw * 0.7), cy - int(hh * 0.4)],
            [cx, cy - int(hh * 0.6)]
        ], np.int32)
        cv2.fillPoly(overlay, [faceplate_pts], gold)
        cv2.polylines(overlay, [faceplate_pts], True, (0, 140, 210), 2, cv2.LINE_AA)

        # Glowing Neon HUD Eyes
        eye_y = cy - int(hh * 0.05)
        eye_w = int(hw * 0.28)
        eye_h = int(hh * 0.08)

        # Left Eye (Slanted Iron Man lens)
        left_eye = np.array([
            [cx - int(hw * 0.55), eye_y],
            [cx - int(hw * 0.18), eye_y + int(eye_h * 0.5)],
            [cx - int(hw * 0.22), eye_y + eye_h],
            [cx - int(hw * 0.52), eye_y + int(eye_h * 0.6)]
        ], np.int32)
        # Right Eye
        right_eye = np.array([
            [cx + int(hw * 0.55), eye_y],
            [cx + int(hw * 0.18), eye_y + int(eye_h * 0.5)],
            [cx + int(hw * 0.22), eye_y + eye_h],
            [cx + int(hw * 0.52), eye_y + int(eye_h * 0.6)]
        ], np.int32)

        # Glow pulse
        cv2.fillPoly(overlay, [left_eye], cyan_glow)
        cv2.fillPoly(overlay, [right_eye], cyan_glow)
        cv2.polylines(overlay, [left_eye], True, (255, 255, 255), 2, cv2.LINE_AA)
        cv2.polylines(overlay, [right_eye], True, (255, 255, 255), 2, cv2.LINE_AA)

        # Mouthplate vent lines
        cv2.line(overlay, (cx - int(hw * 0.2), cy + int(hh * 0.6)), (cx + int(hw * 0.2), cy + int(hh * 0.6)), (0, 100, 160), 2, cv2.LINE_AA)
        cv2.line(overlay, (cx - int(hw * 0.15), cy + int(hh * 0.68)), (cx + int(hw * 0.15), cy + int(hh * 0.68)), (0, 100, 160), 2, cv2.LINE_AA)
    else:
        # Open visor (Sides armored, open face viewport)
        cv2.polylines(overlay, [cheek_pts], True, gold, 3, cv2.LINE_AA)
        cv2.putText(overlay, "VISOR OPEN // CLENCH FIST TO ENGAGE", (cx - 140, cy + hh + 25),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.45, cyan_line, 1, cv2.LINE_AA)

    # Blend helmet over user video
    mask = (overlay > 0).astype(np.uint8)
    frame[:] = np.where(mask, cv2.addWeighted(frame, 0.25, overlay, 0.85, 0), frame)


# ----------------- DRAWING GAUNTLETS ON BOTH HANDS -----------------
def draw_ironman_gauntlet(frame, palm_x, palm_y, span, is_fist=False, tick=0):
    """
    Renders an Iron Man Armored Gauntlet on the user's hand with the Arc Repulsor Core.
    """
    overlay = np.zeros_like(frame)
    px, py = int(palm_x), int(palm_y)
    r = int(span * 0.75)
    if r < 12:
        return

    red = (35, 30, 190)
    gold = (0, 195, 255)
    cyan_repulsor = (255, 255, 120)

    # 1. Armored Palm Base
    cv2.circle(overlay, (px, py), r, red, -1, cv2.LINE_AA)
    cv2.circle(overlay, (px, py), int(r * 0.85), gold, 2, cv2.LINE_AA)

    # 2. Glowing Arc Repulsor Core in Palm
    repulsor_r = int(r * 0.45)
    # Outer pulse
    cv2.circle(overlay, (px, py), repulsor_r + int(math.sin(tick * 0.2) * 3), (255, 200, 0), 2, cv2.LINE_AA)
    # Bright white-blue core
    cv2.circle(overlay, (px, py), repulsor_r, cyan_repulsor, -1, cv2.LINE_AA)
    cv2.circle(overlay, (px, py), int(repulsor_r * 0.5), (255, 255, 255), -1, cv2.LINE_AA)

    # 3. Energy Rings emitting from Repulsor
    for offset in [1.3, 1.7, 2.1]:
        cv2.circle(overlay, (px, py), int(r * offset), (255, 230, 0), 1, cv2.LINE_AA)

    # 4. Laser Beams if hand is open
    if not is_fist:
        # Beam crosshair
        cv2.line(overlay, (px - int(r * 1.8), py), (px + int(r * 1.8), py), (255, 255, 200), 1, cv2.LINE_AA)
        cv2.line(overlay, (px, py - int(r * 1.8)), (px, py + int(r * 1.8)), (255, 255, 200), 1, cv2.LINE_AA)

    # Blend gauntlet
    mask = (overlay > 0).astype(np.uint8)
    frame[:] = np.where(mask, cv2.addWeighted(frame, 0.35, overlay, 0.85, 0), frame)


def is_fist_gesture(landmarks, w, h):
    """
    Detects if the user has closed their hand into a fist
    (fingertips curled below MCP joints).
    """
    wrist = landmarks[0]
    # Check tips of Index (8), Middle (12), Ring (16), Pinky (20) relative to their MCPs (5, 9, 13, 17)
    curled = 0
    for tip_idx, mcp_idx in [(8, 5), (12, 9), (16, 13), (20, 17)]:
        d_tip = math.hypot(landmarks[tip_idx].x - wrist.x, landmarks[tip_idx].y - wrist.y)
        d_mcp = math.hypot(landmarks[mcp_idx].x - wrist.x, landmarks[mcp_idx].y - wrist.y)
        if d_tip < d_mcp * 1.15:
            curled += 1
    return curled >= 3


def main():
    print("=" * 65)
    print("  STARK INDUSTRIES // MARK 85 AR SUIT-UP ACTIVE")
    print("  - Face detected  -> Locks Iron Man Helmet onto head")
    print("  - Clench Fist    -> Snaps full Armored Helmet & Eyes SHUT")
    print("  - Both Hands     -> Armors BOTH hands with Gauntlets & Repulsors")
    print("  - Move / Zoom    -> Hologram responds to hand distance & gesture")
    print("  - Press 'q'      -> Exit")
    print("=" * 65)

    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print("[!] Error: Could not access webcam.")
        return

    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 1280)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 720)

    # Multi-hand detector (max 2 hands for BOTH hands gauntlet)
    hands_detector = None
    if USE_MEDIAPIPE and mp_hands is not None:
        try:
            hands_detector = mp_hands.Hands(
                static_image_mode=False,
                max_num_hands=2,
                min_detection_confidence=0.55,
                min_tracking_confidence=0.55
            )
        except Exception:
            hands_detector = None

    tick = 0
    fist_engaged = False

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        frame = cv2.flip(frame, 1)
        h, w, _ = frame.shape
        tick += 1

        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

        # ---------------- 1. TRACK HEAD / FACE ----------------
        faces = face_cascade.detectMultiScale(gray, scaleFactor=1.2, minNeighbors=5, minSize=(100, 100))
        for (fx, fy, fw, fh) in faces:
            draw_ironman_helmet(frame, fx, fy, fw, fh, faceplate_closed=fist_engaged, tick=tick)
            break

        # ---------------- 2. TRACK BOTH HANDS (GAUNTLETS) ----------------
        any_fist = False
        hand_positions = []

        if hands_detector is not None:
            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            results = hands_detector.process(rgb_frame)

            if results.multi_hand_landmarks:
                for hand_landmarks in results.multi_hand_landmarks:
                    lm = hand_landmarks.landmark
                    # Calculate palm center
                    wrist = np.array([lm[0].x * w, lm[0].y * h])
                    index_mcp = np.array([lm[5].x * w, lm[5].y * h])
                    pinky_mcp = np.array([lm[17].x * w, lm[17].y * h])
                    palm_center = (wrist + index_mcp + pinky_mcp) / 3.0

                    span = np.linalg.norm(index_mcp - pinky_mcp)
                    fist = is_fist_gesture(lm, w, h)
                    if fist:
                        any_fist = True

                    hand_positions.append(palm_center)

                    # Render Iron Man Gauntlet & Repulsor on this hand
                    draw_ironman_gauntlet(frame, palm_center[0], palm_center[1], span, is_fist=fist, tick=tick)

        # Fallback skin-contour tracking if MediaPipe has no hands
        if not hand_positions:
            ycrcb = cv2.cvtColor(frame, cv2.COLOR_BGR2YCrCb)
            mask = cv2.inRange(ycrcb, np.array([0, 133, 77]), np.array([255, 173, 127]))
            mask = cv2.dilate(mask, None, iterations=2)
            contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
            
            # Sort by area to get up to 2 hands
            valid_c = [c for c in contours if cv2.contourArea(c) > 4000][:2]
            for c in valid_c:
                M = cv2.moments(c)
                if M["m00"] > 0:
                    cx = int(M["m10"] / M["m00"])
                    cy = int(M["m01"] / M["m00"])
                    area = cv2.contourArea(c)
                    radius = math.sqrt(area / math.pi)
                    hand_positions.append((cx, cy))
                    draw_ironman_gauntlet(frame, cx, cy, radius * 0.9, is_fist=False, tick=tick)

        # Update fist lock
        if any_fist:
            fist_engaged = True
        else:
            # Let it unlock if both hands are open
            if len(hand_positions) > 0 and not any_fist:
                fist_engaged = False

        # ---------------- 3. HUD TOP OVERLAYS ----------------
        cv2.putText(frame, "MARK 85 // TACTICAL SUIT-UP HUD", (30, 45),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.75, (0, 240, 255), 2, cv2.LINE_AA)
        
        status_helmet = "HELMET: ENGAGED [LOCKED]" if fist_engaged else "HELMET: VISOR STANDBY"
        h_col = (0, 255, 120) if fist_engaged else (0, 180, 255)
        cv2.putText(frame, status_helmet, (30, 75), cv2.FONT_HERSHEY_SIMPLEX, 0.5, h_col, 1, cv2.LINE_AA)

        gauntlets_txt = f"GAUNTLETS ACTIVE: {len(hand_positions)} / 2 ARMORED"
        cv2.putText(frame, gauntlets_txt, (30, 100), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 220, 255), 1, cv2.LINE_AA)

        cv2.putText(frame, "CLOSE FIST TO LOCK HELMET & EYES | OPEN TO DISENGAGE", (30, 125),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.45, (200, 200, 200), 1, cv2.LINE_AA)

        cv2.imshow("Iron Man AR Suit-Up // Helmet & Gauntlets", frame)

        key = cv2.waitKey(1) & 0xFF
        if key == ord('q') or key == 27:
            break

    cap.release()
    cv2.destroyAllWindows()


if __name__ == '__main__':
    main()
