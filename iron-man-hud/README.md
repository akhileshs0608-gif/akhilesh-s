# JARVIS // Iron Man 3D Holographic HUD

An interactive 3D Iron Man Arc Reactor & sci-fi HUD controlled in real time by your laptop webcam and hand gestures!

## Quick Start (Windows)

1. Double click `start.bat` (or open a terminal and run `python server.py`).
2. Your browser will open to `http://localhost:8000`.
3. Click **"INITIALIZE PROTOCOL"** and allow camera access.
4. Raise your hand in front of your webcam to take control!

## Controls & Gestures

| Gesture | Movement | Action |
| :--- | :--- | :--- |
| 🖐️ **Open Palm** | Move hand up/down/left/right | Steers and glides the 3D Arc Reactor |
| 📏 **Push / Pull** | Move hand closer / farther from camera | Zooms hologram in and out |
| 🤏 **Pinch** | Bring thumb and index fingertips together | **Disassembles CAD layers** (Exploded view) |
| 💥 **Repulsor Blast** | Hold open palm facing screen or thrust forward | Charges & fires **Repulsor Energy Blast** with audio |
| ✊ **Fist** | Clench fingers into a fist | Snaps orientation back to center |

## Architecture & Tech Stack

* **Rendering Engine**: Three.js (r128) WebGL
* **Computer Vision**: Google MediaPipe Hands (21 3D landmarks tracking at 60 FPS)
* **Audio**: Web Audio API real-time sound synthesizer (no external audio files needed)
* **Local Server**: Lightweight Python HTTP server for webcam origin security
