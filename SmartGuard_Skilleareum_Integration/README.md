# 🛡️ SmartGuard × Skilleareum (Zero-Modification Integration)

Integrates your AI Student Distraction Monitoring system (`D:\SmartGuard\student_distraction_monitor.py` logic) with **Skilleareum** (both live https://skilleareum.ai and local `D:\skilleareum\skilleareum-web-app`) **without modifying a single file inside Skilleareum**.

## How to Run (2 Quick Steps)

### Step 1: Load the Browser Extension (One-Time, 15 seconds)
1. Open Chrome (`chrome://extensions/`) or Edge (`edge://extensions/`).
2. Enable **Developer mode** (top-right toggle).
3. Click **Load unpacked** and select this folder:
   `C:\Users\deepa\.gemini\antigravity\scratch\SmartGuard_Skilleareum_Integration\chrome_extension`

### Step 2: Start the Local AI Monitoring Bridge Server
Run in PowerShell or Command Prompt (or double-click `start_bridge.bat`):
```bash
python C:\Users\deepa\.gemini\antigravity\scratch\SmartGuard_Skilleareum_Integration\smartguard_bridge_server.py
```

### Step 3: Use Skilleareum Normally!
1. Open https://skilleareum.ai (or your local Skilleareum app at `http://localhost:3000` / `http://localhost:5173`).
2. Log in to the student account.
3. Click **any course, mini-game, task, or assessment** (`/AILearningWeb`, `/AIGameWeb`, `/games/...`, `/AISkillQuestWeb`, `/AiSpaceWeb`, `/AIFactVaultWeb`, `/DailyBlogsWeb`, `/SpinWheelWeb`, `/AIValidationAssessmentWeb`, etc.).
4. **SmartGuard AI Shield auto-activates** in the bottom-right corner:
   - Locks **`PRESENT (LOCKED)`** once the student's face is captured.
   - Monitors **Head Turn Left/Right (`10s` limit)** and **Cell Phone Usage (`20s` limit)**.
   - Triggers voice reprimand (*"Hey, what are you doing? Continue your learning!"*) + local beep + Telegram parent snapshot & siren audio beep on breach.
   - Automatically stops monitoring when the student logs out or closes the tab.
