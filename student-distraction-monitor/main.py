"""
Main application runner for Student Distraction Monitor.

Features:
  1. Opens webcam and continuously analyzes student engagement & phone usage.
  2. Tracks phone usage: if used for > 1 min (configurable), flags student as distracted.
  3. Plays sudden loud voice alert: "Hey, what are you doing? Continue your learning!"
  4. Concurrently triggers Telegram bot alert with:
       - Urgent text warning to parents
       - High-pitched alarm beep sound
       - Snapshot photo taken from the camera
"""
import os
import sys
import time
import cv2
import config
from detector import DistractionDetector
from telegram_notifier import TelegramNotifier
import alarm_generator


def print_banner():
    print("=" * 65)
    print("        STUDENT DISTRACTION MONITOR & PARENT ALARM SYSTEM        ")
    print("=" * 65)
    print(f"[*] Phone Distraction Limit: {config.PHONE_DISTRACTION_LIMIT_SECONDS:.0f} seconds")
    print(f"[*] Alert Cooldown:          {config.ALERT_COOLDOWN_SECONDS:.0f} seconds")
    print(f"[*] Voice Alert Phrase:      \"{config.VOICE_ALERT_TEXT}\"")
    print(f"[*] Local YOLO Model:        {config.YOLO_MODEL_PATH}")
    
    bot_configured = bool(
        config.TELEGRAM_BOT_TOKEN 
        and config.TELEGRAM_CHAT_ID 
        and "YOUR_TELEGRAM" not in config.TELEGRAM_BOT_TOKEN
    )
    if bot_configured:
        print("[*] Telegram Bot:            Configured (Alerts active)")
    else:
        print("[!] Telegram Bot:            NOT CONFIGURED YET (Demo/Local mode)")
        print("    -> Edit config.py to add TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID")
        print("    -> Run python test_telegram.py to verify your bot setup")
    print("-" * 65)
    print("Controls in camera window:")
    print("  [Q] or [ESC] : Quit application")
    print("  [R]          : Reset distraction timer")
    print("  [T]          : Manually test Voice & Telegram Alarm right now")
    print("=" * 65 + "\n")


def main():
    print_banner()

    # Pre-generate / ensure audio files exist
    alarm_generator.generate_alarm_beep_wav()
    alarm_generator.generate_voice_alert_wav()

    # Initialize components
    print("[1/3] Initializing Distraction Detector...")
    detector = DistractionDetector()

    print("[2/3] Initializing Telegram Notifier...")
    notifier = TelegramNotifier()

    print(f"[3/3] Opening Webcam (Index {config.CAMERA_INDEX})...")
    cap = cv2.VideoCapture(config.CAMERA_INDEX)

    if not cap.isOpened():
        print(f"\n[ERROR] Unable to open camera at index {config.CAMERA_INDEX}!")
        print("If you have an external webcam, try changing CAMERA_INDEX in config.py to 1 or 2.")
        return

    # Try setting resolution
    cap.set(cv2.CAP_PROP_FRAME_WIDTH, config.FRAME_WIDTH)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, config.FRAME_HEIGHT)

    window_name = "Student Distraction Monitor - Press [Q] to Quit"
    cv2.namedWindow(window_name, cv2.WINDOW_NORMAL)
    cv2.resizeWindow(window_name, 1024, 600)

    from gui_overlay import draw_hud

    prev_frame_time = time.time()
    fps = 30.0

    print("\n>>> MONITOR RUNNING! Press 'Q' in the camera window to exit. <<<\n")

    try:
        while True:
            ret, frame = cap.read()
            if not ret or frame is None:
                print("[Warning] Empty frame received from webcam. Retrying...")
                time.sleep(0.1)
                continue

            current_time = time.time()
            fps = 0.9 * fps + 0.1 * (1.0 / max(0.001, (current_time - prev_frame_time)))
            prev_frame_time = current_time

            # 1. Analyze Frame for Phone & Face
            results = detector.process_frame(frame)

            # 2. Check if Alert Triggered
            if results["trigger_new_alert"]:
                print("\n" + "!" * 65)
                print(f"[ALERT TRIGGERED] Student distracted with phone for {results['cumulative_phone_time']:.1f}s!")
                print(">> Playing Voice Alert: \"Hey, what are you doing? Continue your learning!\"")
                print(">> Sounding Local Emergency Alarm Beep...")
                print(">> Dispatching Telegram Alarm & Snapshot to Parents...")
                print("!" * 65 + "\n")

                # A. Local Sound & Voice
                alarm_generator.trigger_local_alarm()

                # B. Telegram Notification to Parents
                notifier.notify_parent_async(frame, results["cumulative_phone_time"])

            # 3. Draw HUD on Frame
            annotated_frame = draw_hud(frame, results, fps=fps)

            # 4. Display Window
            cv2.imshow(window_name, annotated_frame)

            # 5. Handle Keyboard Input
            key = cv2.waitKey(1) & 0xFF
            if key == ord('q') or key == ord('Q') or key == 27:  # 'q' or ESC
                print("[*] Exit requested by user.")
                break
            elif key == ord('r') or key == ord('R'):
                detector.reset_timer()
                print("[*] Timer reset by user.")
            elif key == ord('t') or key == ord('T'):
                print("\n[Manual Test] Triggering test alert now...")
                alarm_generator.trigger_local_alarm()
                notifier.notify_parent_async(frame, 60.0)

    except KeyboardInterrupt:
        print("\n[*] Stopped by user interrupt.")
    finally:
        cap.release()
        cv2.destroyAllWindows()
        print("[*] Camera released and windows closed. Goodbye!")


if __name__ == "__main__":
    main()
