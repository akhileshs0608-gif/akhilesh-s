# 🎓 Skillearium Kids AI Academy — Small Class Interactive Studio

A gamified, interactive AI learning platform engineered specifically for **small cohorts (10–35 students)**. Built with **React, TypeScript, Vite, Tailwind CSS, and Web Audio/Speech APIs**.

---

## 🌟 The 6 Core Pedagogical Methods

1. **"Fix the Broken AI" (Reverse Diagnostic Debugging):**
   * Students act like AI detectives investigating a crime scene (e.g. *Luigi's Confused Pizza Bot* or *The Castle Secret Code Leak*).
   * Instead of shallow multiple-choice guessing, students rewrite buggy system prompts and test them against automated unit test suites.
2. **AI Socratic Simulator ("Boss Battle" Interview):**
   * Multi-turn chat simulator where students defend their architectural reasoning to a skeptical lead engineer (*Chief Architect Nova*).
   * Evaluates logic, understanding of next-token probabilities, and system prompt guardrails.
3. **Automated Proof-of-Work Portfolio:**
   * Every completed lab, fixed prompt, and defeated boss auto-compiles into a live, public-ready portfolio page (`@aarav-chen`).
   * Replaces meaningless points and virtual XP with real, shareable engineering artifacts for resumes, parents, and mentors.
4. **"Learn → Use Today" (Daily Micro-Utility):**
   * Practical tools students can test in class and copy to use immediately in their daily life (e.g., *The 5-Year-Old Homework Explainer* and *Polite Teacher Note Drafter*).
5. **Social Prompt Battles & Peer Reviews (Class Arena):**
   * Students submit creative prompts to solve a weekly challenge, test each other's outputs, and vote on the most clever prompt structures.
6. **Cognitive Spaced Repetition (Smart Memory Engine):**
   * A 60-second daily warm-up puzzle scheduled right before memory decay occurs, locking core AI concepts (tokens, temperature, hallucinations) into permanent mastery.

---

## 👩‍🏫 The AI Assistant Teacher: "Teacher Clara"

* **Soft Female Voice Narration:** Built using the native `SpeechSynthesis` Web API with natural pitch and pacing tuned for young learners.
* **✋ "Ask a Doubt in Between!" Button:**
  * Students can tap this button at **any point** during a lesson or puzzle.
  * **Pauses audio narration gracefully**.
  * Context-aware doubt solver answers with friendly, real-world metaphors (e.g. explaining prompt constraints like bowling alley bumpers 🎳, or tokens like Lego bricks 🏰).
  * Smooth resume button returns to the lesson.
* **Audio & Visual Feedback:** Native Web Audio API sound synthesis (chimes, pops, fanfares) and canvas celebration confetti.

---

## 🚀 How to Run Locally

### Option 1: Double-click
Double-click `run.bat` in this folder.

### Option 2: Command Line
```powershell
cd C:\Users\deepa\.gemini\antigravity\scratch\skillearium-classroom
.\node_modules\.bin\vite.cmd --host 0.0.0.0 --port 3000
```
Then open your browser at:
👉 **`http://localhost:3000`**

---

## 📂 Project Architecture

```
skillearium-classroom/
├── index.html                   # HTML entry with Fredoka & Nunito typography + Tailwind CDN
├── run.bat                      # One-click Windows startup script
├── src/
│   ├── main.tsx                 # React DOM root
│   ├── App.tsx                  # Master application orchestrator
│   ├── types/
│   │   └── index.ts             # Type definitions for puzzles, bosses, portfolios & cards
│   ├── data/
│   │   └── curriculum.ts        # Lesson data, test cases, and Teacher Clara's doubt KB
│   ├── utils/
│   │   └── audio.ts             # Web Audio SFX synth, Web Speech Clara TTS, Confetti
│   └── components/
│       ├── TeacherClara.tsx     # Voice assistant + prominent "Ask a Doubt" modal
│       ├── BrokenAILab.tsx      # Method 1: Reverse diagnostic debugging workbench
│       ├── SocraticBattle.tsx   # Method 2: Socratic boss battle simulator
│       ├── PortfolioView.tsx    # Method 3: Proof-of-work auto-compiled portfolio
│       ├── MicroUtilityLab.tsx  # Method 4: Daily take-home micro utilities
│       ├── PromptBattleArena.tsx# Method 5: Social prompt duels & peer voting
│       ├── SpacedWarmupModal.tsx# Method 6: 60s spaced memory warm-up engine
│       └── InstructorCockpit.tsx# Teacher dashboard: live doubts & student roster
```
