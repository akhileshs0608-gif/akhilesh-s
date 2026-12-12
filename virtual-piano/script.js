(() => {
  // 26-key chromatic layout (C3 to C#5): every piano key maps to an alphabet letter A–Z
  const ALPHABET_KEYS = [
    { note: "C3",  midi: 48, type: "white", key: "z" },
    { note: "C#3", midi: 49, type: "black", key: "a" },
    { note: "D3",  midi: 50, type: "white", key: "x" },
    { note: "D#3", midi: 51, type: "black", key: "s" },
    { note: "E3",  midi: 52, type: "white", key: "c" },
    { note: "F3",  midi: 53, type: "white", key: "v" },
    { note: "F#3", midi: 54, type: "black", key: "d" },
    { note: "G3",  midi: 55, type: "white", key: "b" },
    { note: "G#3", midi: 56, type: "black", key: "f" },
    { note: "A3",  midi: 57, type: "white", key: "n" },
    { note: "A#3", midi: 58, type: "black", key: "g" },
    { note: "B3",  midi: 59, type: "white", key: "m" },

    { note: "C4",  midi: 60, type: "white", key: "q" },
    { note: "C#4", midi: 61, type: "black", key: "h" },
    { note: "D4",  midi: 62, type: "white", key: "w" },
    { note: "D#4", midi: 63, type: "black", key: "j" },
    { note: "E4",  midi: 64, type: "white", key: "e" },
    { note: "F4",  midi: 65, type: "white", key: "r" },
    { note: "F#4", midi: 66, type: "black", key: "k" },
    { note: "G4",  midi: 67, type: "white", key: "t" },
    { note: "G#4", midi: 68, type: "black", key: "l" },
    { note: "A4",  midi: 69, type: "white", key: "y" },
    { note: "A#4", midi: 70, type: "black", key: "p" },
    { note: "B4",  midi: 71, type: "white", key: "u" },

    { note: "C5",  midi: 72, type: "white", key: "i" },
    { note: "C#5", midi: 73, type: "black", key: "o" }
  ];

  // Classic DAW/QWERTY layout for users who prefer number-row sharps
  const CLASSIC_KEYS = [
    { note: "C3",  midi: 48, type: "white", key: "z" },
    { note: "C#3", midi: 49, type: "black", key: "s" },
    { note: "D3",  midi: 50, type: "white", key: "x" },
    { note: "D#3", midi: 51, type: "black", key: "d" },
    { note: "E3",  midi: 52, type: "white", key: "c" },
    { note: "F3",  midi: 53, type: "white", key: "v" },
    { note: "F#3", midi: 54, type: "black", key: "g" },
    { note: "G3",  midi: 55, type: "white", key: "b" },
    { note: "G#3", midi: 56, type: "black", key: "h" },
    { note: "A3",  midi: 57, type: "white", key: "n" },
    { note: "A#3", midi: 58, type: "black", key: "j" },
    { note: "B3",  midi: 59, type: "white", key: "m" },

    { note: "C4",  midi: 60, type: "white", key: "q" },
    { note: "C#4", midi: 61, type: "black", key: "2" },
    { note: "D4",  midi: 62, type: "white", key: "w" },
    { note: "D#4", midi: 63, type: "black", key: "3" },
    { note: "E4",  midi: 64, type: "white", key: "e" },
    { note: "F4",  midi: 65, type: "white", key: "r" },
    { note: "F#4", midi: 66, type: "black", key: "5" },
    { note: "G4",  midi: 67, type: "white", key: "t" },
    { note: "G#4", midi: 68, type: "black", key: "6" },
    { note: "A4",  midi: 69, type: "white", key: "y" },
    { note: "A#4", midi: 70, type: "black", key: "7" },
    { note: "B4",  midi: 71, type: "white", key: "u" },

    { note: "C5",  midi: 72, type: "white", key: "i" },
    { note: "C#5", midi: 73, type: "black", key: "9" }
  ];

  const pianoEl = document.getElementById("piano");
  const activeNotesEl = document.getElementById("active-notes");
  const octaveDisplayEl = document.getElementById("octave-display");
  const soundSelect = document.getElementById("sound-select");
  const layoutSelect = document.getElementById("layout-select");
  const octDownBtn = document.getElementById("oct-down");
  const octUpBtn = document.getElementById("oct-up");
  const sustainBtn = document.getElementById("sustain-btn");
  const volumeSlider = document.getElementById("volume-slider");
  const practiceToggleBtn = document.getElementById("practice-toggle-btn");
  const practicePanel = document.getElementById("practice-panel");
  const practiceProgressBadge = document.getElementById("practice-progress-badge");
  const bgmListEl = document.getElementById("bgm-list");
  const practiceActiveEl = document.getElementById("practice-active");
  const demoBtn = document.getElementById("demo-btn");
  const restartRunBtn = document.getElementById("restart-run-btn");
  const backListBtn = document.getElementById("back-list-btn");
  const noteTrackEl = document.getElementById("note-track");
  const coachChatEl = document.getElementById("coach-chat");

  const TARGET_RUNS = 10;
  const BGM_LIBRARY = [
    {
      id: "master-jd",
      title: "Master — JD Intro BGM",
      meta: "Action Hook • 11 notes",
      tempoMs: 230,
      keys: ["e", "e", "e", "y", "t", "k", "y", "t", "k", "t", "k"]
    },
    {
      id: "master-letter",
      title: "Master — The Letter BGM",
      meta: "Emotional Hook • 8 notes",
      tempoMs: 360,
      keys: ["n", "m", "q", "w", "e", "e", "r", "e"]
    },
    {
      id: "master-vaathi",
      title: "Master — Vaathi Coming",
      meta: "Main Hook • 8 notes",
      tempoMs: 260,
      keys: ["e", "e", "t", "y", "t", "e", "w", "e"]
    },
    {
      id: "jailer-hukum",
      title: "Jailer — Hukum BGM",
      meta: "Thalaivar Hook • 9 notes",
      tempoMs: 220,
      keys: ["w", "w", "w", "w", "g", "n", "n", "g", "n"]
    },
    {
      id: "dude-oorum-blood",
      title: "Dude — Oorum Blood BGM",
      meta: "Oorum Blood Hook • 11 notes",
      tempoMs: 250,
      keys: ["p", "l", "k", "r", "r", "k", "l", "p", "l", "k", "r"]
    },
    {
      id: "interstellar",
      title: "Interstellar — Main Riff",
      meta: "Arpeggio Hook • 8 notes",
      tempoMs: 300,
      keys: ["y", "e", "y", "e", "u", "e", "u", "e"]
    }
  ];

  let audioCtx = null;
  let masterGain = null;
  let currentLayout = ALPHABET_KEYS;
  let octaveShift = 0;
  let sustain = false;
  let isPointerDown = false;

  let practiceOpen = false;
  let selectedBgm = null;
  let stepIndex = 0;
  let cleanRuns = 0;
  let runHadMistake = false;
  let demoTimers = [];
  const bgmProgress = {};

  const activeVoices = new Map(); // midi -> { stop: fn, note: string }
  const sustainedNotes = new Set();
  const keyToElement = new Map();
  const keyToConfig = new Map();

  function ensureAudio() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContext();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = parseFloat(volumeSlider.value);
      masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
  }

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function shiftNoteLabel(note, shift) {
    const match = note.match(/^([A-G]#?)(\d)$/);
    if (!match) return note;
    return `${match[1]}${parseInt(match[2], 10) + shift}`;
  }

  function startVoice(midi, noteLabel) {
    ensureAudio();
    if (activeVoices.has(midi)) {
      stopVoiceImmediate(midi);
    }

    const now = audioCtx.currentTime;
    const freq = midiToFreq(midi);
    const tone = soundSelect.value;

    const voiceGain = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";

    const oscs = [];

    if (tone === "piano") {
      const o1 = audioCtx.createOscillator();
      const o2 = audioCtx.createOscillator();
      const g2 = audioCtx.createGain();
      o1.type = "triangle";
      o2.type = "sine";
      o1.frequency.setValueAtTime(freq, now);
      o2.frequency.setValueAtTime(freq * 2, now);
      g2.gain.setValueAtTime(0.28, now);

      filter.frequency.setValueAtTime(Math.min(freq * 6, 8000), now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.8, 350), now + 1.2);

      voiceGain.gain.setValueAtTime(0.001, now);
      voiceGain.gain.linearRampToValueAtTime(0.55, now + 0.012);
      voiceGain.gain.exponentialRampToValueAtTime(0.18, now + 0.45);
      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 2.8);

      o1.connect(filter);
      o2.connect(g2);
      g2.connect(filter);
      oscs.push(o1, o2);
    } else if (tone === "epiano") {
      const o1 = audioCtx.createOscillator();
      const o2 = audioCtx.createOscillator();
      const g2 = audioCtx.createGain();
      o1.type = "sine";
      o2.type = "triangle";
      o1.frequency.setValueAtTime(freq, now);
      o2.frequency.setValueAtTime(freq * 3, now);
      g2.gain.setValueAtTime(0.16, now);
      g2.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

      filter.frequency.setValueAtTime(4500, now);

      voiceGain.gain.setValueAtTime(0.001, now);
      voiceGain.gain.linearRampToValueAtTime(0.5, now + 0.01);
      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 2.4);

      o1.connect(filter);
      o2.connect(g2);
      g2.connect(filter);
      oscs.push(o1, o2);
    } else if (tone === "synth") {
      const o1 = audioCtx.createOscillator();
      const o2 = audioCtx.createOscillator();
      o1.type = "sawtooth";
      o2.type = "sawtooth";
      o1.frequency.setValueAtTime(freq, now);
      o2.frequency.setValueAtTime(freq * 1.004, now);

      filter.frequency.setValueAtTime(1800, now);
      filter.Q.value = 2;

      voiceGain.gain.setValueAtTime(0.001, now);
      voiceGain.gain.linearRampToValueAtTime(0.28, now + 0.06);
      voiceGain.gain.linearRampToValueAtTime(0.2, now + 0.3);

      o1.connect(filter);
      o2.connect(filter);
      oscs.push(o1, o2);
    } else {
      // chiptune
      const o1 = audioCtx.createOscillator();
      o1.type = "square";
      o1.frequency.setValueAtTime(freq, now);
      filter.frequency.setValueAtTime(5000, now);

      voiceGain.gain.setValueAtTime(0.001, now);
      voiceGain.gain.linearRampToValueAtTime(0.22, now + 0.008);
      voiceGain.gain.linearRampToValueAtTime(0.14, now + 0.12);

      o1.connect(filter);
      oscs.push(o1);
    }

    filter.connect(voiceGain);
    voiceGain.connect(masterGain);
    oscs.forEach((o) => o.start(now));

    const stop = () => {
      const t = audioCtx.currentTime;
      voiceGain.gain.cancelScheduledValues(t);
      voiceGain.gain.setValueAtTime(Math.max(voiceGain.gain.value, 0.001), t);
      voiceGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      oscs.forEach((o) => {
        try {
          o.stop(t + 0.2);
        } catch (_) {}
      });
    };

    activeVoices.set(midi, { stop, note: noteLabel });
    updateDisplay();
  }

  function stopVoiceImmediate(midi) {
    const voice = activeVoices.get(midi);
    if (!voice) return;
    voice.stop();
    activeVoices.delete(midi);
    sustainedNotes.delete(midi);
    updateDisplay();
  }

  function releaseNote(midi) {
    if (sustain) {
      sustainedNotes.add(midi);
      return;
    }
    stopVoiceImmediate(midi);
  }

  function flushSustained() {
    for (const midi of Array.from(sustainedNotes)) {
      stopVoiceImmediate(midi);
    }
  }

  function updateDisplay() {
    const notes = Array.from(activeVoices.values()).map((v) => v.note);
    activeNotesEl.textContent = notes.length ? notes.join(" ") : "—";
    octaveDisplayEl.textContent = octaveShift > 0 ? `+${octaveShift}` : `${octaveShift}`;
  }

  function pressKeyByConfig(cfg, fromDemo = false) {
    const el = keyToElement.get(cfg.key);
    if (!el || el.classList.contains("active")) return;
    el.classList.add("active");
    const shiftedMidi = cfg.midi + octaveShift * 12;
    const shiftedNote = shiftNoteLabel(cfg.note, octaveShift);
    el.dataset.activeMidi = String(shiftedMidi);
    startVoice(shiftedMidi, shiftedNote);

    if (!fromDemo && practiceOpen && selectedBgm) {
      handlePracticeInput(cfg.key, el);
    }
  }

  function releaseKeyByConfig(cfg) {
    const el = keyToElement.get(cfg.key);
    if (!el || !el.classList.contains("active")) return;
    el.classList.remove("active");
    const midi = parseInt(el.dataset.activeMidi || String(cfg.midi), 10);
    releaseNote(midi);
  }

  function renderPiano() {
    pianoEl.innerHTML = "";
    keyToElement.clear();
    keyToConfig.clear();

    const whiteKeys = currentLayout.filter((k) => k.type === "white");
    const whiteWidthPct = 100 / whiteKeys.length;
    const blackWidthPct = whiteWidthPct * 0.62;

    let whiteIndex = 0;
    currentLayout.forEach((cfg) => {
      const el = document.createElement("div");
      el.className = `key ${cfg.type}`;
      el.dataset.key = cfg.key;
      el.setAttribute("role", "button");
      el.setAttribute("aria-label", `Note ${cfg.note}, keyboard key ${cfg.key.toUpperCase()}`);

      if (cfg.type === "white") {
        el.style.left = `${whiteIndex * whiteWidthPct}%`;
        el.style.width = `${whiteWidthPct}%`;
        whiteIndex += 1;
      } else {
        el.style.left = `${whiteIndex * whiteWidthPct - blackWidthPct / 2}%`;
        el.style.width = `${blackWidthPct}%`;
      }

      const shortcut = document.createElement("span");
      shortcut.className = "key-shortcut";
      shortcut.textContent = cfg.key.toUpperCase();

      const noteLabel = document.createElement("span");
      noteLabel.className = "key-note";
      noteLabel.textContent = shiftNoteLabel(cfg.note, octaveShift);

      el.appendChild(shortcut);
      el.appendChild(noteLabel);

      el.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        isPointerDown = true;
        pressKeyByConfig(cfg);
      });

      el.addEventListener("pointerenter", () => {
        if (isPointerDown) pressKeyByConfig(cfg);
      });

      el.addEventListener("pointerleave", () => {
        if (isPointerDown) releaseKeyByConfig(cfg);
      });

      el.addEventListener("pointerup", () => {
        releaseKeyByConfig(cfg);
      });

      pianoEl.appendChild(el);
      keyToElement.set(cfg.key, el);
      keyToConfig.set(cfg.key, cfg);
    });
  }

  window.addEventListener("pointerup", () => {
    isPointerDown = false;
  });

  window.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.code === "Space") {
      e.preventDefault();
      if (!sustain) {
        sustain = true;
        sustainBtn.setAttribute("aria-pressed", "true");
      }
      return;
    }

    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setOctave(octaveShift - 1);
      return;
    }

    if (e.key === "ArrowRight") {
      e.preventDefault();
      setOctave(octaveShift + 1);
      return;
    }

    if (e.repeat) return;

    const k = e.key.toLowerCase();
    const cfg = keyToConfig.get(k);
    if (cfg) {
      e.preventDefault();
      pressKeyByConfig(cfg);
    }
  });

  window.addEventListener("keyup", (e) => {
    if (e.code === "Space") {
      sustain = false;
      sustainBtn.setAttribute("aria-pressed", "false");
      flushSustained();
      return;
    }

    const k = e.key.toLowerCase();
    const cfg = keyToConfig.get(k);
    if (cfg) {
      releaseKeyByConfig(cfg);
    }
  });

  function setOctave(next) {
    octaveShift = Math.max(-2, Math.min(2, next));
    renderPiano();
    updateDisplay();
  }

  octDownBtn.addEventListener("click", () => setOctave(octaveShift - 1));
  octUpBtn.addEventListener("click", () => setOctave(octaveShift + 1));

  sustainBtn.addEventListener("click", () => {
    sustain = !sustain;
    sustainBtn.setAttribute("aria-pressed", String(sustain));
    if (!sustain) flushSustained();
  });

  volumeSlider.addEventListener("input", () => {
    if (masterGain && audioCtx) {
      masterGain.gain.setTargetAtTime(parseFloat(volumeSlider.value), audioCtx.currentTime, 0.02);
    }
  });

  layoutSelect.addEventListener("change", () => {
    currentLayout = layoutSelect.value === "classic" ? CLASSIC_KEYS : ALPHABET_KEYS;
    renderPiano();
    updatePracticeTargetKey();
  });

  function addCoachMsg(text, kind = "") {
    const msg = document.createElement("div");
    msg.className = `coach-msg ${kind}`.trim();
    msg.textContent = text;
    coachChatEl.appendChild(msg);
    while (coachChatEl.children.length > 20) {
      coachChatEl.removeChild(coachChatEl.firstChild);
    }
    coachChatEl.scrollTop = coachChatEl.scrollHeight;
  }

  function stopDemo() {
    demoTimers.forEach((id) => clearTimeout(id));
    demoTimers = [];
    demoBtn.textContent = "▶ Demo";
  }

  function updatePracticeTargetKey() {
    keyToElement.forEach((el) => el.classList.remove("target"));
    if (!practiceOpen || !selectedBgm) return;
    const expectedKey = selectedBgm.keys[stepIndex];
    const targetEl = keyToElement.get(expectedKey);
    if (targetEl) targetEl.classList.add("target");
  }

  function renderNoteTrack() {
    if (!selectedBgm) return;
    noteTrackEl.innerHTML = "";
    selectedBgm.keys.forEach((k, idx) => {
      const chip = document.createElement("span");
      chip.className = "note-chip";
      if (idx < stepIndex) chip.classList.add("done");
      else if (idx === stepIndex) chip.classList.add("current");
      chip.textContent = k.toUpperCase();
      noteTrackEl.appendChild(chip);
    });
    const currentChip = noteTrackEl.querySelector(".note-chip.current");
    if (currentChip) {
      currentChip.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
    updatePracticeTargetKey();
  }

  function renderBgmList() {
    bgmListEl.innerHTML = "";
    BGM_LIBRARY.forEach((bgm) => {
      const count = bgmProgress[bgm.id] || 0;
      const card = document.createElement("button");
      card.type = "button";
      card.className = "bgm-card";
      card.innerHTML = `
        <div>
          <div class="bgm-title">${bgm.title}</div>
          <div class="bgm-meta">${bgm.meta}</div>
        </div>
        <span class="bgm-badge ${count >= TARGET_RUNS ? "mastered" : ""}">${count}/${TARGET_RUNS}</span>
      `;
      card.addEventListener("click", () => startBgmPractice(bgm));
      bgmListEl.appendChild(card);
    });
  }

  function startBgmPractice(bgm) {
    stopDemo();
    if (layoutSelect.value !== "alphabet") {
      layoutSelect.value = "alphabet";
      currentLayout = ALPHABET_KEYS;
      renderPiano();
    }
    selectedBgm = bgm;
    stepIndex = 0;
    runHadMistake = false;
    cleanRuns = bgmProgress[bgm.id] || 0;
    practiceProgressBadge.textContent = `${cleanRuns} / ${TARGET_RUNS}`;

    bgmListEl.classList.add("hidden");
    practiceActiveEl.classList.remove("hidden");
    coachChatEl.innerHTML = "";
    addCoachMsg(`Let's practice "${bgm.title}"!`, "info");
    addCoachMsg(`Press ${bgm.keys[0].toUpperCase()} (highlighted in green) to start. Goal: ${TARGET_RUNS} clean runs.`);
    renderNoteTrack();
  }

  function handlePracticeInput(pressedKey, keyEl) {
    if (demoTimers.length) stopDemo();
    const expectedKey = selectedBgm.keys[stepIndex];

    if (pressedKey === expectedKey) {
      stepIndex += 1;
      if (stepIndex >= selectedBgm.keys.length) {
        if (!runHadMistake) {
          cleanRuns += 1;
          bgmProgress[selectedBgm.id] = cleanRuns;
          practiceProgressBadge.textContent = `${cleanRuns} / ${TARGET_RUNS}`;
          if (cleanRuns >= TARGET_RUNS) {
            addCoachMsg(`🎉 ${TARGET_RUNS}/${TARGET_RUNS} Mastered! You nailed ${selectedBgm.title}!`, "good");
          } else if (cleanRuns === 5) {
            addCoachMsg(`🔥 5/${TARGET_RUNS} clean runs! Halfway there — keep that rhythm!`, "good");
          } else {
            addCoachMsg(`✓ Clean run ${cleanRuns}/${TARGET_RUNS} complete! Go again.`, "good");
          }
        } else {
          addCoachMsg(`Run finished with mistakes — let's do a clean one! (${cleanRuns}/${TARGET_RUNS})`, "warn");
        }
        stepIndex = 0;
        runHadMistake = false;
      }
      renderNoteTrack();
    } else {
      runHadMistake = true;
      keyEl.classList.add("wrong-flash");
      setTimeout(() => keyEl.classList.remove("wrong-flash"), 220);
      addCoachMsg(`Oops! Pressed ${pressedKey.toUpperCase()} — expected ${expectedKey.toUpperCase()}.`, "warn");
    }
  }

  practiceToggleBtn.addEventListener("click", () => {
    practiceOpen = !practiceOpen;
    practiceToggleBtn.setAttribute("aria-pressed", String(practiceOpen));
    practicePanel.classList.toggle("hidden", !practiceOpen);
    if (practiceOpen) {
      renderBgmList();
      updatePracticeTargetKey();
    } else {
      stopDemo();
      keyToElement.forEach((el) => el.classList.remove("target"));
    }
  });

  backListBtn.addEventListener("click", () => {
    stopDemo();
    selectedBgm = null;
    practiceActiveEl.classList.add("hidden");
    bgmListEl.classList.remove("hidden");
    practiceProgressBadge.textContent = `0 / ${TARGET_RUNS}`;
    renderBgmList();
    updatePracticeTargetKey();
  });

  restartRunBtn.addEventListener("click", () => {
    if (!selectedBgm) return;
    stopDemo();
    stepIndex = 0;
    runHadMistake = false;
    addCoachMsg(`Run restarted! Press ${selectedBgm.keys[0].toUpperCase()} to begin.`, "info");
    renderNoteTrack();
  });

  demoBtn.addEventListener("click", () => {
    if (!selectedBgm) return;
    if (demoTimers.length) {
      stopDemo();
      return;
    }
    demoBtn.textContent = "■ Stop";
    addCoachMsg(`Playing demo of ${selectedBgm.title}...`, "info");
    selectedBgm.keys.forEach((k, idx) => {
      const t1 = setTimeout(() => {
        const cfg = keyToConfig.get(k);
        if (cfg) {
          pressKeyByConfig(cfg, true);
          const t2 = setTimeout(() => releaseKeyByConfig(cfg), selectedBgm.tempoMs * 0.75);
          demoTimers.push(t2);
        }
      }, idx * selectedBgm.tempoMs);
      demoTimers.push(t1);
    });
    const endTimer = setTimeout(() => {
      demoBtn.textContent = "▶ Demo";
      demoTimers = [];
      addCoachMsg(`Your turn! Press ${selectedBgm.keys[stepIndex].toUpperCase()} to play.`);
    }, selectedBgm.keys.length * selectedBgm.tempoMs + 100);
    demoTimers.push(endTimer);
  });

  renderPiano();
  updateDisplay();
})();
