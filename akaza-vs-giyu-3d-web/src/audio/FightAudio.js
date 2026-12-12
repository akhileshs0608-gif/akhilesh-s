/**
 * Synthesized Web Audio Fight Soundscape for Akaza vs Giyu & Tanjiro:
 * - Destructive Death: Compass Needle crystalline deployment chime + sub-drop
 * - Soryu Martial-Arts Air-Type shockwave punch impact
 * - Water Breathing flowing blade swoosh & steel chime
 * - Hinokami Kagura blazing solar flame slash
 * - Deep Infinity Castle midnight tension ambience
 */

export class FightAudio {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.master = null;
    this.ambient = null;
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.75;
    this.master.connect(this.ctx.destination);
  }

  async toggle() {
    this.init();
    if (!this.ctx) return false;
    if (this.ctx.state === 'suspended') {
      await Promise.race([this.ctx.resume(), new Promise((r) => setTimeout(r, 300))]);
    }
    this.enabled = !this.enabled;
    if (this.enabled) {
      this._startAmbience();
      this.playCompassDeploy();
    } else {
      this._stopAmbience();
    }
    return this.enabled;
  }

  _ready() {
    if (!this.enabled || !this.ctx) return false;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx.state === 'running';
  }

  _startAmbience() {
    if (!this.ctx || this.ambient) return;
    const now = this.ctx.currentTime;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.08, now + 1.8);
    g.connect(this.master);

    const o1 = this.ctx.createOscillator();
    o1.type = 'sine';
    o1.frequency.value = 55; // Deep A1 tension sub

    const o2 = this.ctx.createOscillator();
    o2.type = 'triangle';
    o2.frequency.value = 82.41; // E2 fifth

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 180;

    o1.connect(lp);
    o2.connect(lp);
    lp.connect(g);
    o1.start();
    o2.start();
    this.ambient = { o1, o2, g };
  }

  _stopAmbience() {
    if (!this.ambient || !this.ctx) return;
    const { o1, o2, g } = this.ambient;
    const now = this.ctx.currentTime;
    g.gain.cancelScheduledValues(now);
    g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
    setTimeout(() => {
      try {
        o1.stop();
        o2.stop();
      } catch (_) {}
    }, 400);
    this.ambient = null;
  }

  /** Akaza's Destructive Death: Compass Needle crystalline bloom + sub-bass slam */
  playCompassDeploy() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;

    // Crystalline snowflake chime
    [523.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.045);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now + i * 0.045);
      gain.gain.linearRampToValueAtTime(0.18, now + i * 0.045 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.045 + 1.15);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now + i * 0.045);
      osc.stop(now + i * 0.045 + 1.2);
    });

    // Deep martial-arts stance bass impact
    const sub = this.ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(125, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.55);
    const subG = this.ctx.createGain();
    subG.gain.setValueAtTime(0.55, now);
    subG.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
    sub.connect(subG);
    subG.connect(this.master);
    sub.start(now);
    sub.stop(now + 0.7);
  }

  /** Explosive Air-Type / Clash Shockwave Impact */
  playClashImpact() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;

    // Sub boom
    const sub = this.ctx.createOscillator();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(160, now);
    sub.frequency.exponentialRampToValueAtTime(28, now + 0.42);
    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(0.65, now);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
    sub.connect(sg);
    sg.connect(this.master);
    sub.start(now);
    sub.stop(now + 0.52);

    // Steel blade clash + flame/water burst noise
    const len = Math.floor(this.ctx.sampleRate * 0.45);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.8);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1900, now);
    bp.frequency.exponentialRampToValueAtTime(360, now + 0.42);
    const ng = this.ctx.createGain();
    ng.gain.value = 0.42;
    noise.connect(bp);
    bp.connect(ng);
    ng.connect(this.master);
    noise.start(now);
  }

  /** Subtle Katana Water/Fire Whoosh for camera focus switches */
  playBladeFocus() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.14);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.12, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.18);
  }
}
