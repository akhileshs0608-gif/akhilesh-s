// WEBAUDIO SCI-FI SOUND SYNTHESIZER
class JarvisSoundEngine {
    constructor() {
        this.ctx = null;
        this.enabled = true;
    }

    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }

    playPinch() {
        if (!this.enabled || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(1400, now + 0.08);

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.08);
    }

    playReset() {
        if (!this.enabled || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(260, now + 0.18);

        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.18);
    }

    playBlast() {
        if (!this.enabled || !this.ctx) return;
        const now = this.ctx.currentTime;
        
        // 1. High-frequency energy discharge
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(1600, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.45);

        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.45);

        // 2. Low-frequency repulsor sub-bass boom
        const sub = this.ctx.createOscillator();
        const subGain = this.ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(120, now);
        sub.frequency.exponentialRampToValueAtTime(30, now + 0.5);

        subGain.gain.setValueAtTime(0.5, now);
        subGain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

        sub.connect(subGain);
        subGain.connect(this.ctx.destination);
        sub.start(now);
        sub.stop(now + 0.5);
    }
}

// GESTURE CONTROLLER & MEDIAPIPE ORCHESTRATION
class IronManGestureController {
    constructor(hologram) {
        this.hologram = hologram;
        this.sound = new JarvisSoundEngine();

        this.videoEl = document.getElementById('webcam-feed');
        this.canvasEl = document.getElementById('landmark-canvas');
        this.canvasCtx = this.canvasEl.getContext('2d');

        // UI Telemetry elements
        this.trackingStatusEl = document.getElementById('tracking-status');
        this.trackingDotEl = document.getElementById('tracking-dot');
        this.gestureBadgeEl = document.getElementById('current-gesture');
        this.handCountTagEl = document.getElementById('hand-count-tag');
        this.chargeBarEl = document.getElementById('repulsor-charge-bar');
        this.repulsorStatusEl = document.getElementById('repulsor-status');

        // Gesture state
        this.repulsorCharge = 0;
        this.lastGesture = '';
        this.prevHandSize = null;
        this.camera = null;

        this.setupAudioButton();
        this.setupPermissionModal();
    }

    setupAudioButton() {
        const btn = document.getElementById('audio-toggle-btn');
        if (btn) {
            btn.addEventListener('click', () => {
                this.sound.init();
                const on = this.sound.toggle();
                btn.innerText = on ? 'SOUND ON' : 'SOUND MUTED';
                btn.classList.toggle('active', on);
            });
        }
    }

    setupPermissionModal() {
        const launchBtn = document.getElementById('launch-btn');
        const modal = document.getElementById('permission-screen');

        launchBtn.addEventListener('click', async () => {
            this.sound.init();
            modal.classList.add('hidden');
            await this.startHandTracking();
        });
    }

    async startHandTracking() {
        this.trackingStatusEl.innerText = 'ACTIVATING OPTICAL SENSORS...';

        // 1. Initialize MediaPipe Hands
        const hands = new Hands({
            locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
        });

        hands.setOptions({
            maxNumHands: 1,
            modelComplexity: 1,
            minDetectionConfidence: 0.65,
            minTrackingConfidence: 0.65
        });

        hands.onResults((results) => this.onHandResults(results));

        // 2. Camera feed stream
        this.camera = new Camera(this.videoEl, {
            onFrame: async () => {
                await hands.send({ image: this.videoEl });
            },
            width: 320,
            height: 240
        });

        try {
            await this.camera.start();
            this.trackingStatusEl.innerText = 'OPTICAL SENSORS ACTIVE';
            this.trackingDotEl.classList.add('active');
        } catch (err) {
            console.error('Webcam access error:', err);
            this.trackingStatusEl.innerText = 'CAMERA ACCESS DENIED';
            this.trackingStatusEl.style.color = '#ff3355';
        }
    }

    onHandResults(results) {
        // Match canvas dimensions to webcam
        if (this.canvasEl.width !== this.videoEl.videoWidth) {
            this.canvasEl.width = this.videoEl.videoWidth || 320;
            this.canvasEl.height = this.videoEl.videoHeight || 240;
        }

        this.canvasCtx.clearRect(0, 0, this.canvasEl.width, this.canvasEl.height);

        if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
            this.onNoHands();
            return;
        }

        // We track the primary active hand
        const landmarks = results.multiHandLandmarks[0];
        this.handCountTagEl.innerText = 'HAND LOCKED';
        this.handCountTagEl.style.color = '#00ff88';

        // Draw HUD skeletal overlays on mini radar
        this.drawHandRadarOverlay(landmarks);

        // Process Gestures
        this.processIronManGestures(landmarks);
    }

    onNoHands() {
        this.handCountTagEl.innerText = 'NO HAND';
        this.handCountTagEl.style.color = '#79a8c7';
        this.gestureBadgeEl.innerText = 'AWAITING HAND';
        this.gestureBadgeEl.className = 'gesture-badge';
        this.repulsorCharge = Math.max(0, this.repulsorCharge - 0.05);
        this.chargeBarEl.style.width = `${this.repulsorCharge * 100}%`;
        this.repulsorStatusEl.innerText = 'REPULSOR IDLE';
        this.prevHandSize = null;
    }

    drawHandRadarOverlay(landmarks) {
        // Draw bones
        drawConnectors(this.canvasCtx, landmarks, HAND_CONNECTIONS, {
            color: '#00f0ff',
            lineWidth: 2
        });

        // Draw glowing joints
        drawLandmarks(this.canvasCtx, landmarks, {
            color: '#ffffff',
            fillColor: '#00f0ff',
            lineWidth: 1,
            radius: 3
        });
    }

    processIronManGestures(lm) {
        // Key 3D Landmarks:
        // 0: Wrist
        // 4: Thumb tip
        // 8: Index tip
        // 12: Middle tip
        // 16: Ring tip
        // 20: Pinky tip
        // 9: Middle MCP (Knuckle)

        // 1. Palm Center & Rotation
        // Because camera is mirrored in CSS (scaleX(-1)), invert X for natural intuitive mapping:
        // Moving hand right rotates right, moving hand up tilts up.
        const palmX = 1.0 - (lm[0].x + lm[9].x) / 2;
        const palmY = (lm[0].y + lm[9].y) / 2;

        const targetYaw = (palmX - 0.5) * 2.8;    // Left / Right turn
        const targetPitch = (palmY - 0.5) * 2.2;  // Up / Down tilt
        this.hologram.setTargetRotation(targetPitch, targetYaw);

        // 2. Depth / Zoom calculation (Hand scale in frame)
        // Distance between wrist (0) and middle knuckle (9)
        const handSize = Math.hypot(lm[9].x - lm[0].x, lm[9].y - lm[0].y);
        // Base normal hand size is roughly ~0.22. Closer hand expands up to ~0.45.
        const zoomFactor = 0.5 + (handSize / 0.22) * 0.55;
        this.hologram.setTargetZoom(zoomFactor);

        // 3. Pinch Detection (Thumb Tip #4 to Index Tip #8)
        const pinchDist = Math.hypot(lm[4].x - lm[8].x, lm[4].y - lm[8].y);
        const isPinching = pinchDist < 0.055;

        // 4. Fist Detection (Fingertips curled toward wrist)
        const d8 = Math.hypot(lm[8].x - lm[0].x, lm[8].y - lm[0].y);
        const d12 = Math.hypot(lm[12].x - lm[0].x, lm[12].y - lm[0].y);
        const d16 = Math.hypot(lm[16].x - lm[0].x, lm[16].y - lm[0].y);
        const d20 = Math.hypot(lm[20].x - lm[0].x, lm[20].y - lm[0].y);
        const isFist = (d8 < handSize * 0.95 && d12 < handSize * 0.95 && d16 < handSize * 0.95 && d20 < handSize * 0.95);

        // 5. Open Palm Detection (All fingers extended away from wrist)
        const isOpenPalm = (d8 > handSize * 1.3 && d12 > handSize * 1.3 && d16 > handSize * 1.3 && d20 > handSize * 1.3);

        // 6. State Machine Evaluation
        if (isPinching) {
            // PINCH: Grab & Explode CAD layers!
            this.gestureBadgeEl.innerText = 'PINCH: DISASSEMBLE CAD';
            this.gestureBadgeEl.className = 'gesture-badge pinch';
            this.hologram.setExplodeRatio(1.0);

            if (this.lastGesture !== 'pinch') {
                this.sound.playPinch();
            }
            this.lastGesture = 'pinch';
            this.repulsorCharge = 0;

        } else if (isFist) {
            // FIST: Snap Reset orientation
            this.gestureBadgeEl.innerText = 'FIST: SNAP RESET';
            this.gestureBadgeEl.className = 'gesture-badge';
            this.hologram.resetOrientation();

            if (this.lastGesture !== 'fist') {
                this.sound.playReset();
            }
            this.lastGesture = 'fist';
            this.repulsorCharge = 0;

        } else if (isOpenPalm) {
            // Check for Repulsor Blast forward thrust
            let forwardThrust = false;
            if (this.prevHandSize !== null) {
                const growthRate = handSize - this.prevHandSize;
                if (growthRate > 0.035) { // Rapid forward push toward camera
                    forwardThrust = true;
                }
            }
            this.prevHandSize = handSize;

            // Charge repulsor while holding palm open
            this.repulsorCharge = Math.min(1.0, this.repulsorCharge + 0.05);

            if (forwardThrust || this.repulsorCharge >= 0.98) {
                // BLAST!
                this.gestureBadgeEl.innerText = '💥 REPULSOR BLAST!';
                this.gestureBadgeEl.className = 'gesture-badge blast';
                this.hologram.triggerRepulsorBlast();
                this.sound.playBlast();
                this.repulsorCharge = 0;
                this.repulsorStatusEl.innerText = 'DISCHARGE FIRED!';
            } else {
                this.gestureBadgeEl.innerText = 'OPEN PALM: CHARGING REPULSOR';
                this.gestureBadgeEl.className = 'gesture-badge';
                this.hologram.setExplodeRatio(0.0);
                this.repulsorStatusEl.innerText = `CHARGING: ${Math.round(this.repulsorCharge * 100)}%`;
            }
            this.lastGesture = 'open';

        } else {
            // Neutral Glide
            this.gestureBadgeEl.innerText = 'TRACKING: GLIDE';
            this.gestureBadgeEl.className = 'gesture-badge';
            this.hologram.setExplodeRatio(0.0);
            this.repulsorCharge = Math.max(0, this.repulsorCharge - 0.03);
            this.repulsorStatusEl.innerText = 'REPULSOR IDLE';
            this.lastGesture = 'glide';
            this.prevHandSize = handSize;
        }

        // Update charge bar HUD
        this.chargeBarEl.style.width = `${this.repulsorCharge * 100}%`;
    }
}

// BOOTSTRAP APP ON LOAD
window.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize 3D Hologram
    const holo = new IronManHologram('canvas-container');

    // 2. Initialize Gesture Controller
    window.jarvisController = new IronManGestureController(holo);
});
