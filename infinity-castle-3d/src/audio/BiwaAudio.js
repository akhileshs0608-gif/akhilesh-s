/**
 * Synthesized Web Audio soundscape for the Infinity Castle:
 * - Iconic Nakime Biwa Twang ("BENG!!") with authentic sawari buzz, bachi wood-slap,
 *   waveshaper metallic resonance, and cavernous wooden hall reverberation
 * - Dramatic opening double-strum + sliding wooden Shoji doors reveal sound
 * - Subtle ambient castle wind & dark Hirajoshi pentatonic drone
 */

export class BiwaAudio {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.masterGain = null;
    this.ambientNodes = null;
    this.reverbBuffer = null;
    this.sawariCurve = null;
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.82;
    this.masterGain.connect(this.ctx.destination);

    // Cavernous wooden castle hall impulse response
    this.reverbBuffer = this._createHallImpulse(3.2, 2.2);
    // Authentic Japanese Biwa "sawari" buzzing bridge waveshaper curve
    this.sawariCurve = this._createSawariCurve(38);
  }

  _createHallImpulse(duration, decay) {
    const rate = this.ctx.sampleRate;
    const length = Math.floor(rate * duration);
    const impulse = this.ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, decay);
        data[i] = (Math.random() * 2 - 1) * env * 0.6;
      }
    }
    return impulse;
  }

  _createSawariCurve(amount) {
    const samples = 1024;
    const curve = new Float32Array(samples);
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  }

  /**
   * Attempts to unlock audio without ever hanging on Chrome's suspended resume() promise.
   * When called outside a user gesture, races resume() against a 160ms timeout.
   * Returns true if AudioContext is actively running.
   */
  async unlockAndEnable(fromUserGesture = false) {
    this.init();
    if (!this.ctx) return false;
    try {
      if (this.ctx.state === 'suspended') {
        const resumePromise = this.ctx.resume();
        if (fromUserGesture) {
          await Promise.race([
            resumePromise,
            new Promise((resolve) => setTimeout(resolve, 400)),
          ]);
        } else {
          // Chrome leaves ctx.resume() pending forever if autoplay is blocked;
          // race with a short timeout so the UI never hangs!
          await Promise.race([
            resumePromise,
            new Promise((resolve) => setTimeout(resolve, 160)),
          ]);
        }
      }
    } catch (_) {
      return false;
    }
    if (this.ctx.state === 'running') {
      this.enabled = true;
      this._startAmbient();
      return true;
    }
    return false;
  }

  toggle() {
    this.init();
    if (!this.ctx) return false;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this.enabled = !this.enabled;
    if (this.enabled) {
      this._startAmbient();
      this.playBiwaStrum(0.95);
    } else {
      this._stopAmbient();
    }
    return this.enabled;
  }

  ensureActiveForInteraction() {
    if (!this.enabled) return false;
    if (!this.ctx) this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx && this.ctx.state === 'running';
  }

  _startAmbient() {
    if (!this.ctx || this.ambientNodes) return;
    const now = this.ctx.currentTime;

    const ambGain = this.ctx.createGain();
    ambGain.gain.setValueAtTime(0.0001, now);
    ambGain.gain.exponentialRampToValueAtTime(0.085, now + 2.4);
    ambGain.connect(this.masterGain);

    // Dark Hirajoshi castle resonance drone (D2 + A2)
    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = 73.42;

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 110.0;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 210;

    // Cavernous infinity chasm airflow
    const noiseLen = this.ctx.sampleRate * 3;
    const noiseBuf = this.ctx.createBuffer(1, noiseLen, this.ctx.sampleRate);
    const out = noiseBuf.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) out[i] = Math.random() * 2 - 1;

    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuf;
    noise.loop = true;

    const windFilter = this.ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 250;
    windFilter.Q.value = 2.5;

    const windGain = this.ctx.createGain();
    windGain.gain.value = 0.14;

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(ambGain);

    noise.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(ambGain);

    osc1.start();
    osc2.start();
    noise.start();

    this.ambientNodes = { osc1, osc2, noise, ambGain };
  }

  _stopAmbient() {
    if (!this.ambientNodes || !this.ctx) return;
    const { osc1, osc2, noise, ambGain } = this.ambientNodes;
    const now = this.ctx.currentTime;
    ambGain.gain.cancelScheduledValues(now);
    ambGain.gain.setValueAtTime(Math.max(0.0001, ambGain.gain.value), now);
    ambGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    setTimeout(() => {
      try {
        osc1.stop();
        osc2.stop();
        noise.stop();
      } catch (_) {}
    }, 500);
    this.ambientNodes = null;
  }

  /**
   * Core single Nakime Biwa pluck ("BENG!") scheduled at `startTime` with pitch `baseFreq`.
   */
  _triggerSingleBiwaNote(startTime, baseFreq, intensity = 1.0, withTimberRumble = true) {
    const ctx = this.ctx;

    // Cavernous hall reverb send
    const convolver = ctx.createConvolver();
    convolver.buffer = this.reverbBuffer;
    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.65 * intensity;
    convolver.connect(wetGain);
    wetGain.connect(this.masterGain);

    // 1. Primary plucked silk string with sharp initial tension snap (+14% -> root)
    const osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(baseFreq * 1.14, startTime);
    osc1.frequency.exponentialRampToValueAtTime(baseFreq, startTime + 0.048);
    osc1.frequency.exponentialRampToValueAtTime(baseFreq * 0.99, startTime + 1.65);

    // 2. Sympathetic upper octave sawari buzz harmonic
    const osc2 = ctx.createOscillator();
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(baseFreq * 2.04, startTime);
    osc2.frequency.exponentialRampToValueAtTime(baseFreq * 1.996, startTime + 0.07);

    // 3. Deep wooden chest resonance sub-harmonic
    const subOsc = ctx.createOscillator();
    subOsc.type = 'triangle';
    subOsc.frequency.setValueAtTime(baseFreq * 0.5, startTime);

    // Sawari metallic-buzz waveshaper (gives the unmistakable Demon Slayer Biwa twang!)
    const shaper = ctx.createWaveShaper();
    shaper.curve = this.sawariCurve;
    shaper.oversample = '2x';

    // Hollow wooden body nasal formant sweep
    const formant = ctx.createBiquadFilter();
    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(1780, startTime);
    formant.frequency.exponentialRampToValueAtTime(480, startTime + 0.85);
    formant.Q.value = 2.4;

    // High-shelf metallic string sheen
    const sheen = ctx.createBiquadFilter();
    sheen.type = 'peaking';
    sheen.frequency.value = 2400;
    sheen.gain.value = 6;

    // Crisp wooden plectrum (bachi) slap hitting the Biwa soundboard!
    const bachiLen = Math.floor(ctx.sampleRate * 0.055);
    const bachiBuf = ctx.createBuffer(1, bachiLen, ctx.sampleRate);
    const bachiData = bachiBuf.getChannelData(0);
    for (let i = 0; i < bachiLen; i++) {
      bachiData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bachiLen, 2.0);
    }
    const bachi = ctx.createBufferSource();
    bachi.buffer = bachiBuf;
    const bachiFilter = ctx.createBiquadFilter();
    bachiFilter.type = 'bandpass';
    bachiFilter.frequency.value = 1850;
    bachiFilter.Q.value = 1.3;
    const bachiGain = ctx.createGain();
    bachiGain.gain.value = 1.25 * intensity;

    // Sharp percussive attack + dramatic lingering twang decay
    const strGain = ctx.createGain();
    strGain.gain.setValueAtTime(0.0001, startTime);
    strGain.gain.linearRampToValueAtTime(0.75 * intensity, startTime + 0.006);
    strGain.gain.exponentialRampToValueAtTime(0.26 * intensity, startTime + 0.22);
    strGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.95);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.0001, startTime);
    subGain.gain.linearRampToValueAtTime(0.32 * intensity, startTime + 0.01);
    subGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.9);

    osc1.connect(shaper);
    osc2.connect(shaper);
    shaper.connect(formant);
    formant.connect(sheen);
    sheen.connect(strGain);

    subOsc.connect(subGain);
    subGain.connect(this.masterGain);
    subGain.connect(convolver);

    bachi.connect(bachiFilter);
    bachiFilter.connect(bachiGain);
    bachiGain.connect(this.masterGain);
    bachiGain.connect(convolver);

    strGain.connect(this.masterGain);
    strGain.connect(convolver);

    osc1.start(startTime);
    osc2.start(startTime);
    subOsc.start(startTime);
    bachi.start(startTime);
    osc1.stop(startTime + 2.05);
    osc2.stop(startTime + 2.05);
    subOsc.stop(startTime + 1.0);

    // Massive sliding wooden chambers / shoji rumble
    if (withTimberRumble) {
      const rumbleLen = Math.floor(ctx.sampleRate * 0.95);
      const rumbleBuf = ctx.createBuffer(1, rumbleLen, ctx.sampleRate);
      const rData = rumbleBuf.getChannelData(0);
      for (let i = 0; i < rumbleLen; i++) {
        const env = Math.sin((i / rumbleLen) * Math.PI);
        rData[i] = (Math.random() * 2 - 1) * env * 0.5;
      }
      const rumble = ctx.createBufferSource();
      rumble.buffer = rumbleBuf;
      const rFilter = ctx.createBiquadFilter();
      rFilter.type = 'lowpass';
      rFilter.frequency.setValueAtTime(240, startTime + 0.05);
      rFilter.frequency.linearRampToValueAtTime(90, startTime + 0.95);

      const rGain = ctx.createGain();
      rGain.gain.value = 0.28 * intensity;
      rumble.connect(rFilter);
      rFilter.connect(rGain);
      rGain.connect(this.masterGain);
      rumble.start(startTime + 0.04);
    }
  }

  /**
   * Iconic Opening Entrance Sequence when the website opens!
   * Plays Nakime's signature spine-tingling double Biwa strum ("BENG!! ... BEEEENG!!")
   * paired with heavy wooden Shoji doors sliding open across the fortress.
   */
  playNakimeOpening() {
    if (!this.ensureActiveForInteraction()) return;
    const now = this.ctx.currentTime;

    // 1st crisp Biwa strike (Eb3 — tense summons!)
    this._triggerSingleBiwaNote(now + 0.02, 155.56, 0.95, false);

    // 2nd heavy resonant Biwa slam (D3 — gates of Infinity Castle tear open!)
    this._triggerSingleBiwaNote(now + 0.34, 146.83, 1.15, true);

    // Sliding wooden Shoji door friction sweep + timber stop clack
    const slideDur = 0.95;
    const slideLen = Math.floor(this.ctx.sampleRate * slideDur);
    const slideBuf = this.ctx.createBuffer(1, slideLen, this.ctx.sampleRate);
    const sData = slideBuf.getChannelData(0);
    for (let i = 0; i < slideLen; i++) {
      const t = i / slideLen;
      const env = Math.sin(t * Math.PI) * 0.65;
      sData[i] = (Math.random() * 2 - 1) * env;
    }
    const slide = this.ctx.createBufferSource();
    slide.buffer = slideBuf;
    const sFilter = this.ctx.createBiquadFilter();
    sFilter.type = 'bandpass';
    sFilter.frequency.setValueAtTime(620, now + 0.28);
    sFilter.frequency.exponentialRampToValueAtTime(280, now + 0.28 + slideDur);
    sFilter.Q.value = 2.0;

    const sGain = this.ctx.createGain();
    sGain.gain.value = 0.22;
    slide.connect(sFilter);
    sFilter.connect(sGain);
    sGain.connect(this.masterGain);
    slide.start(now + 0.28);
  }

  /**
   * Iconic Nakime Biwa Twang ("BENG!") + massive wooden architecture shifting sound.
   */
  playBiwaStrum(intensity = 1.0) {
    if (!this.ensureActiveForInteraction()) return;
    const roots = [146.83, 155.56, 196.0, 130.81];
    const baseFreq = roots[Math.floor(Math.random() * roots.length)];
    this._triggerSingleBiwaNote(this.ctx.currentTime, baseFreq, intensity, true);
  }

  /**
   * Subtle wooden clack for UI transitions & character switches.
   */
  playWoodTap() {
    if (!this.ensureActiveForInteraction()) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.05);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.07);
  }
}
