"""
Modern graphical HUD overlay renderer for OpenCV webcam window.
Displays bounding boxes, timer bars, status badges, and alert banners.
"""
import cv2
import time
import math


def draw_hud(frame, results, fps: float = 0.0):
    """
    Draws professional UI elements onto the camera frame:
      - Top status bar with color-coded badge
      - Distraction progress meter (0s to 60s)
      - Bounding boxes for Phone and Face
      - Flashing alert banner when student is distracted
      - Control hints at bottom
    """
    h, w, _ = frame.shape
    out = frame.copy()

    # 1. Semi-transparent Top Header Bar
    overlay = out.copy()
    cv2.rectangle(overlay, (0, 0), (w, 75), (20, 20, 20), -1)
    cv2.addWeighted(overlay, 0.75, out, 0.25, 0, out)

    # Title & FPS
    cv2.putText(
        out,
        "STUDENT AI MONITOR",
        (20, 32),
        cv2.FONT_HERSHEY_DUPLEX,
        0.8,
        (255, 255, 255),
        2
    )
    cv2.putText(
        out,
        f"FPS: {fps:.1f}",
        (w - 140, 32),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.6,
        (180, 180, 180),
        1
    )

    # Status Badge
    status_text = results["status_text"]
    status_color = results["status_color"]
    badge_x = 320
    badge_w = 340
    cv2.rectangle(out, (badge_x, 10), (badge_x + badge_w, 45), status_color, -1)
    cv2.putText(
        out,
        status_text,
        (badge_x + 12, 34),
        cv2.FONT_HERSHEY_DUPLEX,
        0.55,
        (0, 0, 0) if status_color == (0, 255, 0) or status_color == (0, 215, 255) else (255, 255, 255),
        2
    )

    # 2. Phone Usage Progress Bar
    phone_time = results["cumulative_phone_time"]
    limit_time = results["limit_seconds"]
    ratio = min(1.0, max(0.0, phone_time / max(1.0, limit_time)))

    bar_x = 20
    bar_y = 52
    bar_w = w - 40
    bar_h = 14

    # Background track
    cv2.rectangle(out, (bar_x, bar_y), (bar_x + bar_w, bar_y + bar_h), (50, 50, 50), -1)
    
    # Active fill
    fill_w = int(bar_w * ratio)
    if fill_w > 0:
        # Fill color smoothly transitions from Green -> Orange -> Red
        if ratio < 0.5:
            fill_color = (0, 255, 0)  # Green
        elif ratio < 0.85:
            fill_color = (0, 165, 255)  # Orange
        else:
            fill_color = (0, 0, 255)  # Red
        cv2.rectangle(out, (bar_x, bar_y), (bar_x + fill_w, bar_y + bar_h), fill_color, -1)

    # Outline
    cv2.rectangle(out, (bar_x, bar_y), (bar_x + bar_w, bar_y + bar_h), (120, 120, 120), 1)

    # Progress text
    progress_str = f"Phone Usage: {phone_time:.1f}s / {limit_time:.0f}s"
    cv2.putText(
        out,
        progress_str,
        (bar_x + 5, bar_y - 4),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.45,
        (220, 220, 220),
        1
    )

    # 3. Draw Bounding Boxes
    # A. Face Boxes
    for (fx1, fy1, fx2, fy2) in results["face_boxes"]:
        cv2.rectangle(out, (fx1, fy1), (fx2, fy2), (0, 255, 120), 2)
        cv2.putText(
            out,
            "Face / Student",
            (fx1, max(20, fy1 - 8)),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.55,
            (0, 255, 120),
            2
        )

    # B. Phone Boxes
    for (px1, py1, px2, py2, conf) in results["phone_boxes"]:
        # High-visibility pulsing border
        cv2.rectangle(out, (px1, py1), (px2, py2), (0, 0, 255), 3)
        tag = f"PHONE ({conf:.0%})"
        # Tag background
        cv2.rectangle(out, (px1, max(0, py1 - 25)), (px1 + 140, py1), (0, 0, 255), -1)
        cv2.putText(
            out,
            tag,
            (px1 + 5, py1 - 7),
            cv2.FONT_HERSHEY_DUPLEX,
            0.5,
            (255, 255, 255),
            1
        )

    # 4. Flashing Alert Banner if Distracted
    if results["is_distracted"]:
        # Flash every 0.5s
        if int(time.time() * 2) % 2 == 0:
            banner_h = 110
            banner_y = int(h / 2) - int(banner_h / 2)
            banner_overlay = out.copy()
            cv2.rectangle(banner_overlay, (0, banner_y), (w, banner_y + banner_h), (0, 0, 200), -1)
            cv2.addWeighted(banner_overlay, 0.85, out, 0.15, 0, out)

            line1 = "HEY, WHAT ARE YOU DOING? CONTINUE YOUR LEARNING!"
            line2 = "ALARM SOUND & SNAPSHOT SENT TO PARENTS VIA TELEGRAM!"

            cv2.putText(
                out,
                line1,
                (max(20, int(w / 2 - len(line1) * 9)), banner_y + 45),
                cv2.FONT_HERSHEY_DUPLEX,
                0.85,
                (255, 255, 255),
                2
            )
            cv2.putText(
                out,
                line2,
                (max(20, int(w / 2 - len(line2) * 8)), banner_y + 85),
                cv2.FONT_HERSHEY_DUPLEX,
                0.70,
                (0, 255, 255),
                2
            )

    # 5. Bottom Instructions Bar
    bottom_y = h - 35
    bottom_overlay = out.copy()
    cv2.rectangle(bottom_overlay, (0, bottom_y), (w, h), (15, 15, 15), -1)
    cv2.addWeighted(bottom_overlay, 0.8, out, 0.2, 0, out)

    instructions = "[Q] Quit   |   [R] Reset Timer   |   [T] Test Voice & Telegram Alarm Now"
    cv2.putText(
        out,
        instructions,
        (25, h - 12),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.52,
        (200, 200, 200),
        1
    )

    return out
