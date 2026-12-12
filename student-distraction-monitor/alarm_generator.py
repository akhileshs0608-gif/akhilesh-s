"""
Audio generator and player for voice reminder and alarm beep sound.
Uses Python's standard libraries and native Windows SAPI to generate
crystal-clear audio files without needing external cloud APIs.
"""
import os
import wave
import struct
import math
import threading
import config

try:
    import pygame
    pygame.mixer.init()
    PYGAME_MIXER_AVAILABLE = True
except Exception:
    PYGAME_MIXER_AVAILABLE = False


def generate_alarm_beep_wav(output_path: str = config.ALARM_BEEP_WAV, duration_sec: float = 2.5):
    """
    Synthesizes a distinct, loud two-tone pulsing emergency alarm sound
    (alternating 880 Hz and 1175 Hz with sharp beeps).
    """
    sample_rate = 44100
    total_samples = int(sample_rate * duration_sec)
    freqs = [880, 1175]  # A5 and D6 notes for an urgent alarm
    
    with wave.open(output_path, 'w') as wav:
        wav.setnchannels(1)        # Mono
        wav.setsampwidth(2)        # 16-bit
        wav.setframerate(sample_rate)
        
        for i in range(total_samples):
            t = i / sample_rate
            # Alternate tone every 0.25 seconds
            f = freqs[int(t * 4) % 2]
            # Pulse amplitude (0.125s beep, short pause)
            pulse = 1.0 if ((t * 8) % 1) < 0.85 else 0.0
            
            amp = 0.85 * pulse * math.sin(2 * math.pi * f * t)
            # Clip and convert to 16-bit signed integer
            val = max(-32767, min(32767, int(amp * 32767)))
            wav.writeframes(struct.pack('<h', val))
            
    return output_path


def generate_voice_alert_wav(text: str = config.VOICE_ALERT_TEXT, output_path: str = config.VOICE_ALERT_WAV):
    """
    Synthesizes the spoken warning phrase using Windows SAPI5 offline speech engine
    and saves it to a WAV file.
    """
    try:
        import win32com.client
        speaker = win32com.client.Dispatch("SAPI.SpVoice")
        fs = win32com.client.Dispatch("SAPI.SpFileStream")
        # 3 = SSFMCreateForWrite
        fs.Open(output_path, 3)
        speaker.AudioOutputStream = fs
        speaker.Speak(text)
        fs.Close()
        return output_path
    except Exception as e:
        print(f"[Warning] Could not generate voice WAV via SAPI: {e}")
        return None


def play_audio_file(file_path: str):
    """Plays an audio file asynchronously without blocking the video capture loop."""
    def _play():
        if PYGAME_MIXER_AVAILABLE and os.path.exists(file_path):
            try:
                sound = pygame.mixer.Sound(file_path)
                sound.play()
                return
            except Exception as e:
                print(f"[Audio Error] pygame play failed: {e}")
        
        # Fallback to winsound on Windows
        try:
            import winsound
            winsound.PlaySound(file_path, winsound.SND_FILENAME | winsound.SND_ASYNC)
        except Exception as e:
            print(f"[Audio Error] winsound play failed: {e}")

    threading.Thread(target=_play, daemon=True).start()


def speak_voice_live(text: str = config.VOICE_ALERT_TEXT):
    """
    Speaks the voice alert live through the computer speaker in a background thread.
    Also plays the alarm beep right after or concurrently.
    """
    def _speak():
        # First play voice alert WAV or live SAPI
        if os.path.exists(config.VOICE_ALERT_WAV):
            play_audio_file(config.VOICE_ALERT_WAV)
        else:
            try:
                import win32com.client
                speaker = win32com.client.Dispatch("SAPI.SpVoice")
                speaker.Speak(text)
            except Exception as e:
                print(f"[Voice Error] Live speak failed: {e}")

    threading.Thread(target=_speak, daemon=True).start()


def trigger_local_alarm():
    """Triggers both voice alert and local alarm beep simultaneously."""
    # Play voice
    speak_voice_live(config.VOICE_ALERT_TEXT)
    
    # Also play local alarm beep
    if os.path.exists(config.ALARM_BEEP_WAV):
        play_audio_file(config.ALARM_BEEP_WAV)


# Ensure audio files exist on module load
if not os.path.exists(config.ALARM_BEEP_WAV):
    generate_alarm_beep_wav(config.ALARM_BEEP_WAV)

if not os.path.exists(config.VOICE_ALERT_WAV):
    generate_voice_alert_wav(config.VOICE_ALERT_TEXT, config.VOICE_ALERT_WAV)


if __name__ == "__main__":
    print("Testing audio generator...")
    beep = generate_alarm_beep_wav()
    print(f"Generated alarm beep: {beep} ({os.path.getsize(beep)} bytes)")
    voice = generate_voice_alert_wav()
    print(f"Generated voice alert: {voice} ({os.path.getsize(voice)} bytes)")
    print("Triggering local alarm test...")
    trigger_local_alarm()
