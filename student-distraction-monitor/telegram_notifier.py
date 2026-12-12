"""
Telegram notification module for parents.
Sends:
 1. Instant text alert: 'Your son is doing something else!'
 2. Alarm beep audio file (playable directly in Telegram so parent's phone rings/beeps)
 3. Snapshot photo taken directly from the webcam showing the distraction
"""
import os
import cv2
import requests
import datetime
import threading
import config


class TelegramNotifier:
    def __init__(self, bot_token: str = None, chat_id: str = None):
        self.bot_token = bot_token or config.TELEGRAM_BOT_TOKEN
        self.chat_id = chat_id or config.TELEGRAM_CHAT_ID
        self.base_url = f"https://api.telegram.org/bot{self.bot_token}"

    def is_configured(self) -> bool:
        """Checks if user has configured the token and chat ID."""
        return bool(
            self.bot_token 
            and self.chat_id 
            and "YOUR_TELEGRAM" not in self.bot_token 
            and "YOUR_TELEGRAM" not in self.chat_id
        )

    def test_connection(self) -> dict:
        """
        Tests the Telegram Bot Token and Chat ID.
        Returns a dict with 'success': bool, 'bot_name': str, 'error': str.
        """
        if not self.is_configured():
            return {
                "success": False,
                "error": "Bot token or Chat ID is not configured in config.py"
            }
        
        try:
            # 1. Check getMe
            me_resp = requests.get(f"{self.base_url}/getMe", timeout=6)
            if me_resp.status_code != 200:
                return {
                    "success": False,
                    "error": f"Invalid bot token (HTTP {me_resp.status_code}): {me_resp.text}"
                }
            bot_data = me_resp.json().get("result", {})
            bot_username = bot_data.get("username", "UnknownBot")

            # 2. Send test message
            msg_resp = requests.post(
                f"{self.base_url}/sendMessage",
                json={
                    "chat_id": self.chat_id,
                    "text": "🟢 *Student Monitor:* Telegram connection test successful!",
                    "parse_mode": "Markdown"
                },
                timeout=6
            )
            if msg_resp.status_code != 200:
                return {
                    "success": False,
                    "bot_name": bot_username,
                    "error": f"Failed to send to Chat ID {self.chat_id} (HTTP {msg_resp.status_code}): {msg_resp.text}"
                }

            return {
                "success": True,
                "bot_name": bot_username,
                "chat_id": self.chat_id
            }
        except Exception as e:
            return {"success": False, "error": str(e)}

    def send_message(self, text: str) -> bool:
        """Sends a text message to Telegram."""
        if not self.is_configured():
            print("[Telegram] Bot not configured. Skipping message send.")
            return False

        try:
            url = f"{self.base_url}/sendMessage"
            payload = {
                "chat_id": self.chat_id,
                "text": text,
                "parse_mode": "Markdown"
            }
            res = requests.post(url, json=payload, timeout=8)
            if res.status_code == 200:
                print("[Telegram] Alert message sent successfully.")
                return True
            else:
                print(f"[Telegram Error] Message send failed ({res.status_code}): {res.text}")
                return False
        except Exception as e:
            print(f"[Telegram Exception] {e}")
            return False

    def send_audio(self, audio_path: str, caption: str = "🔊 Alarm Beep Sound") -> bool:
        """Sends an audio file so the parent can hear the beep alarm."""
        if not self.is_configured() or not os.path.exists(audio_path):
            return False

        try:
            url = f"{self.base_url}/sendAudio"
            with open(audio_path, 'rb') as f:
                files = {'audio': f}
                data = {
                    'chat_id': self.chat_id,
                    'caption': caption,
                    'title': 'Distraction Alarm Beep'
                }
                res = requests.post(url, data=data, files=files, timeout=12)
                return res.status_code == 200
        except Exception as e:
            print(f"[Telegram Audio Error] {e}")
            return False

    def send_photo(self, photo_bytes, caption: str = "") -> bool:
        """Sends a snapshot photo taken during distraction."""
        if not self.is_configured():
            return False

        try:
            url = f"{self.base_url}/sendPhoto"
            files = {'photo': ('snapshot.jpg', photo_bytes, 'image/jpeg')}
            data = {'chat_id': self.chat_id, 'caption': caption, 'parse_mode': 'Markdown'}
            res = requests.post(url, data=data, files=files, timeout=12)
            return res.status_code == 200
        except Exception as e:
            print(f"[Telegram Photo Error] {e}")
            return False

    def notify_parent_async(self, frame, duration_sec: float):
        """
        Dispatches all Telegram alerts (message, audio beep, and photo snapshot)
        in a background worker thread so the camera feed never stutters.
        """
        def _worker():
            if not self.is_configured():
                print("\n[Telegram Alert] *** TELEGRAM BOT NOT CONFIGURED ***")
                print("To receive alarms on your phone, set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in config.py")
                return

            now_str = datetime.datetime.now().strftime("%Y-%m-%d %I:%M:%S %p")
            msg_text = config.TELEGRAM_ALERT_MESSAGE.format(
                duration=duration_sec,
                timestamp=now_str
            )

            # 1. Send Text Alert
            if config.TELEGRAM_SEND_MESSAGE:
                self.send_message(msg_text)

            # 2. Send Alarm Beep Audio
            if config.TELEGRAM_SEND_AUDIO_ALARM and os.path.exists(config.ALARM_BEEP_WAV):
                print("[Telegram] Sending alarm beep sound to parent...")
                self.send_audio(
                    config.ALARM_BEEP_WAV,
                    caption="🚨 *LOUD ALARM SOUND:* Student has been distracted on their phone for >1 min!"
                )

            # 3. Send Snapshot Photo
            if config.TELEGRAM_SEND_SNAPSHOT and frame is not None:
                print("[Telegram] Sending snapshot image to parent...")
                # Encode frame to JPEG
                success, buffer = cv2.imencode('.jpg', frame)
                if success:
                    self.send_photo(
                        buffer.tobytes(),
                        caption=f"📸 *Snapshot Proof:* Captured at {now_str}\nPhone usage: {duration_sec:.1f}s"
                    )

        threading.Thread(target=_worker, daemon=True).start()
