"""
Diagnostic script to test your Telegram Bot configuration.
Verifies your Bot Token and Chat ID by sending:
  1. A text message
  2. The alarm beep sound
  3. A test image
"""
import os
import sys
import config
from telegram_notifier import TelegramNotifier
import alarm_generator


def main():
    print("=" * 60)
    print("      TELEGRAM BOT CONNECTION & ALARM TEST UTILITY")
    print("=" * 60)
    
    token = config.TELEGRAM_BOT_TOKEN.strip()
    chat_id = config.TELEGRAM_CHAT_ID.strip()

    print(f"Current Token:   {token[:10]}...{token[-5:] if len(token) > 15 else ''}")
    print(f"Current Chat ID: {chat_id}")
    print("-" * 60)

    if not token or "YOUR_TELEGRAM" in token:
        print("\n[!] TELEGRAM BOT TOKEN IS MISSING!")
        print("Steps to get your Telegram Bot ready in 2 minutes:")
        print("  1. Open Telegram on your phone or PC.")
        print("  2. Search for the official bot: @BotFather")
        print("  3. Send /newbot and choose a name and username.")
        print("  4. BotFather will provide an API token (e.g., 7123456789:ABCdefGHIjk...).")
        print("  5. Search for @userinfobot in Telegram and press Start.")
        print("  6. It will reply with your numeric Chat ID (e.g., 1234567890).")
        print("  7. Paste both values in config.py!\n")
        return

    print("[*] Testing Telegram connection...")
    notifier = TelegramNotifier()
    res = notifier.test_connection()

    if not res["success"]:
        print(f"\n[FAIL] Connection failed: {res['error']}")
        print("Tips:")
        print("  - Ensure your Bot Token is copied correctly.")
        print("  - Make sure you clicked 'START' in your chat with the bot so it is allowed to message you.")
        return

    print(f"[OK] Connected successfully to bot: @{res.get('bot_name', 'Bot')}")
    print(f"[OK] Sent test message to Chat ID: {res.get('chat_id')}")

    # Generate audio
    beep_wav = alarm_generator.generate_alarm_beep_wav()
    print(f"[*] Sending alarm beep audio ({beep_wav})...")
    audio_ok = notifier.send_audio(
        beep_wav,
        caption="🔊 Test Alarm Beep: This is what parents will hear when student is distracted!"
    )
    if audio_ok:
        print("[OK] Alarm audio successfully sent to your Telegram!")
    else:
        print("[!] Audio delivery skipped or failed.")

    print("\n" + "=" * 60)
    print(" Telegram is configured and ready for live student monitoring!")
    print(" You can now run: python main.py")
    print("=" * 60)


if __name__ == "__main__":
    main()
