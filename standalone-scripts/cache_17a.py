import asyncio, os, hashlib, subprocess, tempfile
import edge_tts

def apply_baymax_acoustic_filter(raw_audio_bytes: bytes) -> bytes:
    with tempfile.NamedTemporaryFile(suffix='.mp3', delete=False) as f_in:
        f_in.write(raw_audio_bytes)
        in_path = f_in.name
    out_path = in_path + '.wav'
    cmd = [
        'ffmpeg', '-y', '-i', in_path,
        '-af', 'equalizer=f=280:width_type=o:width=1.2:g=3.5,lowpass=f=6800,aecho=0.85:0.5:24:0.15',
        out_path
    ]
    subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    with open(out_path, 'rb') as f_out:
        filtered = f_out.read()
    try:
        os.remove(in_path)
        os.remove(out_path)
    except Exception:
        pass
    return filtered

phrases = [
    "Protocol 17-A unlocked. Combat armor is on standby. Say 'suit up' to deploy.",
    "Nanotech armor engaged. Protocol 17-A combat systems fully operational. What is your directive, Commander?",
    "Combat armor disengaged. Returning to standby mode.",
    "Protocol 17-A locked. Returning to compact window, Sir."
]

cache_dir = r"C:\Users\deepa\jarvis_assistant\baymax_voice_cache"
os.makedirs(cache_dir, exist_ok=True)

async def gen():
    for p in phrases:
        h = hashlib.md5(p.strip().lower().encode('utf-8')).hexdigest()
        target = os.path.join(cache_dir, f"{h}.wav")
        if not os.path.exists(target):
            tts = edge_tts.Communicate(p, "en-GB-RyanNeural", pitch="-2Hz", rate="-6%")
            raw = b""
            async for chunk in tts.stream():
                if chunk["type"] == "audio":
                    raw += chunk["data"]
            filt = apply_baymax_acoustic_filter(raw)
            with open(target, "wb") as f:
                f.write(filt)
            print(f"Cached: {p[:35]} -> {h}.wav")
        else:
            print(f"Already cached: {h}.wav")

asyncio.run(gen())
