import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { FightArena } from './FightArena.js';
import {
  AkazaVsGiyuChoreography,
  FIGHT_DURATION,
  FIGHT_CHAPTERS,
} from './FightersRig.js';

export class FightEngine {
  constructor(canvas, { onTimeUpdate, onFighterClick } = {}) {
    this.canvas = canvas;
    this.onTimeUpdate = onTimeUpdate;
    this.onFighterClick = onFighterClick;

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.clock = new THREE.Clock();
    this.elapsed = 0;

    // Interactive 1:46 Cinema Timeline State (starts right at the iconic 0:19 Akaza Soryu stance!)
    this.fightTime = 19.0;
    this.isPlaying = true;
    this.playbackSpeed = 1.0;
    this.activeFocus = 'akaza';
    this.isGlidingCamera = false;
    this.glideGoalPos = new THREE.Vector3();
    this.glideGoalTarget = new THREE.Vector3();
    this.keys = new Set();
    this.cameraShake = 0;

    this._initRenderer();
    this._initScene();
    this._initPostProcessing();
    this._initControls();
    this._bindEvents();

    // Start in iconic Akaza hero close-up framing (matching the uploaded screenshot!)
    this.focusFighter('akaza', true);
    this._animate();
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(46, this.width / this.height, 0.2, 190);
    this.camera.position.set(0.45, 2.6, 1.35);

    this.arena = new FightArena(this.scene);
    this.fight = new AkazaVsGiyuChoreography(this.scene);
    this.raycaster = new THREE.Raycaster();
  }

  _initPostProcessing() {
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(this.width, this.height),
      0.66,
      0.52,
      0.72
    );
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());
  }

  _initControls() {
    // Always-enabled ultra-smooth 3D Orbit + Close-Up Zoom controls!
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.minDistance = 1.75; // Zoom super close to inspect Akaza's eyes/tattoos or Giyu's katana!
    this.controls.maxDistance = 42;
    this.controls.maxPolarAngle = Math.PI * 0.88;
    this.controls.rotateSpeed = 0.8;
    this.controls.zoomSpeed = 0.95;
    this.controls.panSpeed = 0.85;

    // Immediately hand 100% control to user the moment they drag or zoom
    this.controls.addEventListener('start', () => {
      this.isGlidingCamera = false;
    });
  }

  _bindEvents() {
    window.addEventListener('resize', () => {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.camera.aspect = this.width / this.height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(this.width, this.height);
      this.composer.setSize(this.width, this.height);
      this.bloomPass.setSize(this.width, this.height);
    });

    // Click directly on Akaza, Giyu, or Tanjiro in 3D space to zoom closely into them!
    let downPos = { x: 0, y: 0 };
    this.canvas.addEventListener('pointerdown', (e) => {
      downPos = { x: e.clientX, y: e.clientY };
    });
    this.canvas.addEventListener('pointerup', (e) => {
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;
      const ndc = new THREE.Vector2(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1
      );
      this.raycaster.setFromCamera(ndc, this.camera);
      const hits = this.raycaster.intersectObjects(this.fight.interactiveFighters, true);
      if (hits.length > 0) {
        let obj = hits[0].object;
        while (obj && !obj.userData?.fighterId) obj = obj.parent;
        if (obj?.userData?.fighterId) {
          this.focusFighter(obj.userData.fighterId);
          if (this.onFighterClick) this.onFighterClick(obj.userData.fighterId);
        }
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT') return;
      this.keys.add(e.code);
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });
  }

  focusFighter(fighterId, immediate = false) {
    this.activeFocus = fighterId;
    const f = this.fight.getFocusTarget(fighterId);
    this.glideGoalTarget.copy(f.lookAt);
    this.glideGoalPos.copy(f.lookAt).add(f.offset);

    if (immediate) {
      this.camera.position.copy(this.glideGoalPos);
      this.controls.target.copy(this.glideGoalTarget);
      this.controls.update();
      this.isGlidingCamera = false;
    } else {
      this.isGlidingCamera = true;
    }
  }

  setPlaying(playing) {
    this.isPlaying = playing;
  }

  togglePlay() {
    this.isPlaying = !this.isPlaying;
    return this.isPlaying;
  }

  setSpeed(speed) {
    this.playbackSpeed = speed;
  }

  seekTo(seconds) {
    this.fightTime = Math.max(0, Math.min(FIGHT_DURATION, seconds));
    this.fight.evaluateAtTime(this.fightTime);
  }

  triggerImpactFlash() {
    this.cameraShake = 0.52;
    this.bloomPass.strength = 1.25;
  }

  _updateKeyboardFlight(dt) {
    const speed = 9.5 * dt;
    const forward = new THREE.Vector3();
    this.camera.getWorldDirection(forward);
    const right = new THREE.Vector3().crossVectors(forward, this.camera.up).normalize();
    const move = new THREE.Vector3();

    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) move.add(forward);
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) move.sub(forward);
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) move.add(right);
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) move.sub(right);
    if (this.keys.has('KeyE')) move.y += 1;
    if (this.keys.has('KeyQ')) move.y -= 1;

    if (move.lengthSq() > 0) {
      this.isGlidingCamera = false;
      move.normalize().multiplyScalar(speed);
      this.camera.position.add(move);
      this.controls.target.add(move);
    }
  }

  _animate() {
    requestAnimationFrame(() => this._animate());

    const delta = Math.min(this.clock.getDelta(), 0.05);
    this.elapsed += delta;

    // Advance interactive fight timeline (or hold crisp freeze-frame when paused!)
    if (this.isPlaying) {
      this.fightTime = (this.fightTime + delta * this.playbackSpeed) % FIGHT_DURATION;
    }
    this.fight.evaluateAtTime(this.fightTime);
    this.arena.update(this.elapsed, delta, this.fight.clashIntensity);

    // Smoothly track focused character if camera glide is active
    if (this.isGlidingCamera) {
      const f = this.fight.getFocusTarget(this.activeFocus);
      this.glideGoalTarget.copy(f.lookAt);
      this.glideGoalPos.copy(f.lookAt).add(f.offset);

      const k = 1 - Math.exp(-4.2 * delta);
      this.camera.position.lerp(this.glideGoalPos, k);
      this.controls.target.lerp(this.glideGoalTarget, k);

      if (this.camera.position.distanceTo(this.glideGoalPos) < 0.08) {
        this.isGlidingCamera = false;
      }
    }

    this._updateKeyboardFlight(delta);
    this.controls.update();

    // Smooth bloom settle & subtle clash shake
    const targetBloom = 0.64 + this.fight.clashIntensity * 0.24;
    this.bloomPass.strength = THREE.MathUtils.lerp(this.bloomPass.strength, targetBloom, 1 - Math.exp(-5 * delta));

    if (this.cameraShake > 0) {
      this.cameraShake = Math.max(0, this.cameraShake - delta * 2.2);
      this.camera.position.x += (Math.random() - 0.5) * this.cameraShake * 0.22;
      this.camera.position.y += (Math.random() - 0.5) * this.cameraShake * 0.22;
    }

    // Notify Cinema UI timeline bar
    if (this.onTimeUpdate) {
      const activeChapter =
        FIGHT_CHAPTERS.find((c) => this.fightTime >= c.start && this.fightTime < c.end) ||
        FIGHT_CHAPTERS[0];
      this.onTimeUpdate(this.fightTime, FIGHT_DURATION, activeChapter);
    }

    this.composer.render();
  }
}
