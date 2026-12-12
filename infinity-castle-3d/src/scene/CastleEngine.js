import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { InfinityCastleWorld } from './InfinityCastleWorld.js';

/**
 * 5 cinematic camera vantage points corresponding to the website's 5 spatial chapters.
 */
export const CHAPTER_CAMERAS = [
  // 0: The Threshold — monumental wide hero vantage gazing across the Infinity Castle & central showdown
  {
    pos: new THREE.Vector3(0, 6.2, 27.5),
    lookAt: new THREE.Vector3(0, -0.8, 4.0),
    roll: 0,
    fov: 54,
  },
  // 1: Inverted Corridors — dramatic Dutch-angled plunge past staircases & inverted pagodas
  {
    pos: new THREE.Vector3(-19, 17, 17),
    lookAt: new THREE.Vector3(4, -6, -4),
    roll: -0.14,
    fov: 58,
  },
  // 2: The Shoji Chambers — intimate architectural glide along glowing paper verandas
  {
    pos: new THREE.Vector3(21, 0.5, 19),
    lookAt: new THREE.Vector3(-12, 1.5, 4),
    roll: 0.06,
    fov: 50,
  },
  // 3: Final Showdown & Biwa Sanctuary — dramatic wide arena angle framing ALL 10 Slayers, Hashiras & Upper Moons!
  {
    pos: new THREE.Vector3(0.0, 5.2, 21.5),
    lookAt: new THREE.Vector3(0, -1.4, 5.2),
    roll: 0,
    fov: 52,
  },
  // 4: Free 3D Explore / Portal Archive — dramatic deep chasm vista ready for free flight
  {
    pos: new THREE.Vector3(-18, 4.5, 22),
    lookAt: new THREE.Vector3(0, -1.2, 5.5),
    roll: 0,
    fov: 56,
  },
];

export class CastleEngine {
  constructor(canvas, { onChamberClick, onCharacterClick, onTelemetry } = {}) {
    this.canvas = canvas;
    this.onChamberClick = onChamberClick;
    this.onCharacterClick = onCharacterClick;
    this.onTelemetry = onTelemetry;

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.clock = new THREE.Clock();
    this.elapsed = 0;

    this.currentChapter = 0;
    this.freeExplore = false;
    this.gravityInverted = false;
    this.baseBloomStrength = 0.68;
    this.focusedCharacterView = null;

    this.mouseNDC = new THREE.Vector2(0, 0);
    this.smoothMouse = new THREE.Vector2(0, 0);
    this.keys = new Set();

    // Camera transition targets
    this.camPos = CHAPTER_CAMERAS[0].pos.clone();
    this.camLookAt = CHAPTER_CAMERAS[0].lookAt.clone();
    this.currentRoll = 0;
    this.targetRoll = 0;
    this.cameraShake = 0;

    this._initRenderer();
    this._initScene();
    this._initPostProcessing();
    this._initControls();
    this._bindEvents();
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
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(54, this.width / this.height, 0.3, 240);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLookAt);

    // Subtle warm lantern attached near viewer for foreground timber highlights
    this.viewerLight = new THREE.PointLight(0xffb560, 1.5, 26, 1.5);
    this.camera.add(this.viewerLight);
    this.scene.add(this.camera);

    this.world = new InfinityCastleWorld(this.scene);
    this.raycaster = new THREE.Raycaster();
  }

  _initPostProcessing() {
    this.composer = new EffectComposer(this.renderer);
    const renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(renderPass);

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(this.width, this.height),
      this.baseBloomStrength,
      0.55, // soft wide halation radius
      0.72 // threshold so dark timber stays rich while shoji & lanterns glow!
    );
    this.composer.addPass(this.bloomPass);

    const outputPass = new OutputPass();
    this.composer.addPass(outputPass);
  }

  _initControls() {
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.maxDistance = 68;
    this.controls.minDistance = 4;
    this.controls.rotateSpeed = 0.72;
    this.controls.zoomSpeed = 0.9;
    this.controls.target.copy(this.camLookAt);
    this.controls.enabled = false;
  }

  _bindEvents() {
    window.addEventListener('resize', () => this._onResize());

    window.addEventListener('pointermove', (e) => {
      this.mouseNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouseNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    // Click directly on a 3D pavilion in the canvas to trigger a local Biwa resonance ripple!
    let pointerDownPos = { x: 0, y: 0 };
    this.canvas.addEventListener('pointerdown', (e) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    });
    this.canvas.addEventListener('pointerup', (e) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return; // Ignore orbit drags
      this._handleCanvasClick(e);
    });

    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      this.keys.add(e.code);
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });
  }

  _handleCanvasClick(e) {
    const ndc = new THREE.Vector2(
      (e.clientX / window.innerWidth) * 2 - 1,
      -(e.clientY / window.innerHeight) * 2 + 1
    );
    this.raycaster.setFromCamera(ndc, this.camera);
    const hits = this.raycaster.intersectObjects(this.world.interactiveMeshes, true);
    if (hits.length > 0) {
      const hitPoint = hits[0].point;
      let obj = hits[0].object;
      while (obj && !obj.userData?.interactive) obj = obj.parent;

      // Clicked directly on a Demon Slayer / Upper Moon 3D character!
      if (obj?.userData?.characterId && this.world.showdown) {
        const charId = obj.userData.characterId;
        this.world.showdown.pulseCharacter(charId);
        const view = this.focusCharacter(charId);
        if (this.onCharacterClick && view?.meta) {
          this.onCharacterClick(view.meta);
        }
        return;
      }

      const chamberName = obj?.userData?.name || 'Shoji Pavilion';
      this.triggerShift(null, hitPoint);
      if (this.onChamberClick) {
        this.onChamberClick(chamberName);
      }
    }
  }

  _onResize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.width, this.height);
    this.composer.setSize(this.width, this.height);
    this.bloomPass.setSize(this.width, this.height);
  }

  setChapter(index) {
    const clamped = Math.max(0, Math.min(CHAPTER_CAMERAS.length - 1, index));
    this.currentChapter = clamped;
    this.focusedCharacterView = null;
    const preset = CHAPTER_CAMERAS[clamped];
    this.targetRoll = this.gravityInverted ? Math.PI : preset.roll;
    if (!this.freeExplore) {
      this.controls.target.copy(preset.lookAt);
    }
  }

  /**
   * Smoothly focuses the 3D camera onto a specific character (or clears focus if null).
   */
  focusCharacter(characterId) {
    if (!characterId || !this.world.showdown) {
      this.focusedCharacterView = null;
      return null;
    }
    const view = this.world.showdown.getCharacterFocusView(characterId);
    if (!view) return null;

    this.world.showdown.pulseCharacter(characterId);
    if (this.freeExplore) {
      this.setFreeExplore(false);
    }
    this.gravityInverted = false;
    this.focusedCharacterView = view;
    this.targetRoll = 0;
    return view;
  }

  setFreeExplore(enabled) {
    this.freeExplore = enabled;
    this.controls.enabled = enabled;
    if (enabled) {
      this.gravityInverted = false;
      this.targetRoll = 0;
      this.camera.up.set(0, 1, 0);
      this.controls.target.copy(this.camLookAt);
      this.controls.update();
    }
  }

  toggleGravityFlip() {
    this.gravityInverted = !this.gravityInverted;
    if (this.freeExplore) {
      this.setFreeExplore(false);
    }
    this.targetRoll = this.gravityInverted
      ? Math.PI
      : CHAPTER_CAMERAS[this.currentChapter].roll;
    this.triggerShift(this.gravityInverted ? 'inverted' : 'labyrinth');
    return this.gravityInverted;
  }

  triggerShift(formation = null, origin = null) {
    this.cameraShake = 0.55;
    return this.world.triggerBiwaShift(formation, origin);
  }

  setMood(moodKey) {
    const preset = this.world.applyMood(moodKey);
    this.baseBloomStrength = preset.bloomStrength;
    this.bloomPass.strength = this.baseBloomStrength;
    return preset;
  }

  setBloomIntensity(val) {
    this.baseBloomStrength = val;
    this.bloomPass.strength = val;
  }

  setFogDensity(val) {
    this.world.setFogDensity(val);
  }

  getStats() {
    return {
      chambers: this.world.chamberCount,
      shifts: this.world.shiftCount,
      formation: this.world.currentFormation,
      mood: this.world.currentMood,
    };
  }

  _updateFreeFlight(dt) {
    const speed = 16 * dt;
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
      move.normalize().multiplyScalar(speed);
      this.camera.position.add(move);
      this.controls.target.add(move);
    }
    this.controls.update();
    this.camPos.copy(this.camera.position);
    this.camLookAt.copy(this.controls.target);
  }

  _animate() {
    requestAnimationFrame(() => this._animate());

    const delta = Math.min(this.clock.getDelta(), 0.05);
    this.elapsed += delta;

    // Update 3D Infinity Castle world
    this.world.update(this.elapsed, delta);

    // Smooth mouse parallax
    this.smoothMouse.lerp(this.mouseNDC, 1 - Math.exp(-4 * delta));

    // Decay camera micro-shake after Biwa strum
    if (this.cameraShake > 0) {
      this.cameraShake = Math.max(0, this.cameraShake - delta * 2.2);
    }

    // Dynamic bloom surge during Biwa resonance
    this.bloomPass.strength = this.baseBloomStrength + this.world.shiftPulse * 0.45;

    if (this.freeExplore) {
      this._updateFreeFlight(delta);
    } else {
      const target = this.focusedCharacterView
        ? {
            pos: this.focusedCharacterView.pos,
            lookAt: this.focusedCharacterView.lookAt,
            roll: 0,
            fov: 46,
          }
        : CHAPTER_CAMERAS[this.currentChapter];
      const lerpFactor = 1 - Math.exp(-3.1 * delta);

      // Gentle ambient breathing + interactive mouse parallax (subtler during close-up focus)
      const pScale = this.focusedCharacterView ? 0.35 : 1.0;
      const breathX = Math.sin(this.elapsed * 0.35) * 1.1 * pScale;
      const breathY = Math.cos(this.elapsed * 0.42) * 0.85 * pScale;
      const parallaxX = this.smoothMouse.x * 3.4 * pScale;
      const parallaxY = this.smoothMouse.y * 2.2 * pScale;

      const desiredPos = target.pos
        .clone()
        .add(new THREE.Vector3(breathX + parallaxX, breathY + parallaxY, 0));

      this.camPos.lerp(desiredPos, lerpFactor);
      this.camLookAt.lerp(target.lookAt, lerpFactor);

      // Camera FOV smooth transition
      if (Math.abs(this.camera.fov - target.fov) > 0.05) {
        this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, target.fov, lerpFactor);
        this.camera.updateProjectionMatrix();
      }

      // Apply Biwa micro-shake
      const shakeX = (Math.random() - 0.5) * this.cameraShake * 0.7;
      const shakeY = (Math.random() - 0.5) * this.cameraShake * 0.7;

      this.camera.position.set(this.camPos.x + shakeX, this.camPos.y + shakeY, this.camPos.z);

      // Smooth roll / gravity inversion!
      const rollGoal = this.gravityInverted ? Math.PI : target.roll;
      this.currentRoll = THREE.MathUtils.lerp(this.currentRoll, rollGoal, 1 - Math.exp(-3.2 * delta));
      this.camera.up.set(Math.sin(this.currentRoll), Math.cos(this.currentRoll), 0);
      this.camera.lookAt(this.camLookAt);
    }

    // Periodic telemetry update for UI HUD
    if (this.onTelemetry && Math.floor(this.elapsed * 10) !== this._lastTelemetryTick) {
      this._lastTelemetryTick = Math.floor(this.elapsed * 10);
      this.onTelemetry({
        elevation: Math.round(this.camera.position.y * 3.2),
        depth: Math.round(this.camera.position.length() * 2.4),
        gravity: this.gravityInverted ? '-1.0G (INVERTED)' : '+1.0G',
        chambers: this.world.chamberCount,
        shifts: this.world.shiftCount,
      });
    }

    this.composer.render();
  }
}
