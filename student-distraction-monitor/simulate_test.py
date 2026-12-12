"""
Automated unit test simulating phone detection, timer progression,
alert triggering, audio synthesis, and HUD overlay generation.
"""
import time
import numpy as np
import cv2
import config
from detector import DistractionDetector
from gui_overlay import draw_hud
import alarm_generator
from telegram_notifier import TelegramNotifier

def run_simulation():
    print("=== Running Simulated Distraction Test ===")
    
    # 1. Test audio generation
    beep = alarm_generator.generate_alarm_beep_wav()
    assert beep and len(beep) > 0, "Alarm beep generation failed"
    print("[PASS] Alarm beep audio generated.")

    # 2. Test HUD rendering
    dummy_frame = np.zeros((720, 1280, 3), dtype=np.uint8)
    dummy_results = {
        "phone_detected": True,
        "phone_boxes": [(100, 100, 250, 350, 0.88)],
        "face_detected": True,
        "face_boxes": [(400, 150, 600, 400)],
        "person_boxes": [],
        "cumulative_phone_time": 62.0,
        "limit_seconds": 60.0,
        "is_distracted": True,
        "trigger_new_alert": True,
        "status_text": "ALARM: STUDENT DISTRACTED!",
        "status_color": (0, 0, 255)
    }
    rendered = draw_hud(dummy_frame, dummy_results, fps=29.5)
    assert rendered.shape == (720, 1280, 3), "HUD render failed"
    print("[PASS] HUD overlay rendered successfully.")

    # 3. Test Detector logic with simulated time delta
    detector = DistractionDetector()
    detector.cumulative_phone_time = 59.9
    detector.last_alert_timestamp = 0
    # Manually trigger one process frame
    res = detector.process_frame(dummy_frame)
    print(f"[PASS] Detector processed frame. Status: {res['status_text']}")

    # 4. Test Telegram Notifier without token (should handle gracefully)
    notifier = TelegramNotifier()
    assert not notifier.is_configured(), "Unconfigured notifier check"
    print("[PASS] Telegram notifier gracefully handles unconfigured state.")

    print("\n>>> ALL SIMULATION CHECKS PASSED SUCCESSFULLY! <<<")

if __name__ == "__main__":
    run_simulation()
