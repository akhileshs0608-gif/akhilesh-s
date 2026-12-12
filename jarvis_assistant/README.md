# J.A.R.V.I.S. (Just A Rather Very Intelligent System)

An autonomous, interactive AI desktop assistant powered by Google Gemini and Edge TTS.

## Features
- **Tony Stark's J.A.R.V.I.S. Persona**: Speaks with a calm, polite British accent, addressing you as "Sir".
- **Natural Voice Synthesis**: Powered by Microsoft Edge Neural British male voice (`en-GB-RyanNeural`).
- **Dual Interaction Modes**:
  - **Voice Mode**: Speak through your microphone using speech recognition.
  - **Text Mode**: Type directly in the terminal if you prefer quiet operation.
- **Autonomous Tool Calling**:
  - `get_system_status`: Monitors CPU utilization, RAM usage, and battery/power levels.
  - `open_application`: Launches local apps (Notepad, Calculator, Chrome, Spotify, Terminal, Paint, VS Code, etc.).
  - `web_search`: Performs web searches on Google.
  - `open_website`: Opens any website directly in your browser.
  - `get_date_time`: Provides accurate local time and date.

## Quick Start

### 1. Add your Gemini API Key
Create a `.env` file in this directory or edit the existing one:
```env
GEMINI_API_KEY=AIzaSy...your_actual_key_here...
```

### 2. Run J.A.R.V.I.S.
In your terminal, navigate to this folder and run:
```bash
python jarvis.py
```

Choose:
- Press `1` for **Voice Mode** (Talk through your mic)
- Press `2` for **Text Mode** (Type in console)
