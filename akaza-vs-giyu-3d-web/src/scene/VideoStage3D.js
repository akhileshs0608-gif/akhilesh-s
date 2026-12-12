import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import {
  createCompassNeedleHDTexture,
  createCastleShojiTexture,
  createBokehGlowTexture,
} from './BattleTextures.js';

/**
 * Character Close-Up Camera & Timestamp Presets directly targeting the REAL
 * Tanjiro & Giyu vs Akaza Infinity Castle HD video inside 3D space!
 */
export const VIDEO_FOCUS_PRESETS = {
  full: {
    id: 'full',
    name: 'Full 3D Cinema Arena',
    jp: '無限城・全体視点',
    role: 'Wide Curved 3D Infinity Castle Video Stage',
    accent: '#f6cf86',
    desc: 'Experience the real Akaza vs Giyu & Tanjiro anime fight projected across a curved 3D luminance-depth Infinity Castle stage. Drag to orbit 360° or scroll to dive right into any character!',
    camPos: new THREE.Vector3(0, 1.3, 14.5),
    target: new THREE.Vector3(0, 0.8, 0),
    time: null,
  },
  akaza: {
    id: 'akaza',
    name: 'Akaza (Upper Moon Three)',
    jp: '上弦ノ参・猗窩座',
    role: 'Destructive Death: Compass Needle Close-Up',
    accent: '#5ce0ff',
    desc: 'Zoomed tight into Akaza’s iconic Soryu martial-arts stance inside the real anime fight. Orbit left/right to inspect the 3D relief depth around Akaza’s glowing eyes, tattoos, and battle stance!',
    camPos: new THREE.Vector3(0.4, 1.35, 6.2),
    target: new THREE.Vector3(0, 1.15, 0.2),
    time: 19.0,
  },
  giyu: {
    id: 'giyu',
    name: 'Giyu Tomioka (Water Hashira)',
    jp: '水柱・冨岡 義勇',
    role: 'Water Breathing Close-Up Inspection',
    accent: '#3da8ff',
    desc: 'Focused closely on Water Hashira Giyu Tomioka clashing against Akaza’s shockwaves inside the live HD video. Freeze-frame (Space) anytime and drag to inspect in 3D!',
    camPos: new THREE.Vector3(-2.6, 1.4, 6.6),
    target: new THREE.Vector3(-1.4, 1.0, 0.2),
    time: 8.5,
  },
  tanjiro: {
    id: 'tanjiro',
    name: 'Tanjiro Kamado (Sun Breathing)',
    jp: '竈門 炭治郎',
    role: 'Hinokami Kagura Close-Up Inspection',
    accent: '#ff7a33',
    desc: 'Zoomed right onto Tanjiro Kamado charging alongside Giyu inside the real Infinity Castle battle video. Scroll even closer or orbit around the blazing 3D video relief!',
    camPos: new THREE.Vector3(2.6, 1.4, 6.6),
    target: new THREE.Vector3(1.4, 1.0, 0.2),
    time: 31.0,
  },
};

/**
 * Real-Time 3D Interactive Video Stage Engine:
 * Renders the REAL local 1080p MP4 fight video (./assets/akaza_vs_giyu.mp4)
 * via THREE.VideoTexture onto a curved 3D luminance-depth relief IMAX stage
 * inside a 3D Infinity Castle hall with full 360° orbit, close-up zoom, and WASD flight.
 */
export class VideoStage3D {
  constructor(canvas, videoElement, { onReady } = {}) {
    this.canvas = canvas;
    this.video = videoElement;
    this.onReady = onReady;

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.clock = new THREE.Clock();
    this.elapsed = 0;

    this.depthRelief = 0.65; // Live 3D luminance-based Z-depth pop!
    this.curvature = 0.26; // Live curved 3D wrap-around cinema bend!
    this.isGliding = false;
    this.glidePos = new THREE.Vector3(0, 1.3, 14.5);
    this.glideTarget = new THREE.Vector3(0, 0.8, 0);
    this.activePreset = 'full';
    this.keys = new Set();

    this._initRenderer();
    this._initScene();
    this._initVideoStage();
    this._initInfinityCastleSurroundings();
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
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x040812);
    this.scene.fog = new THREE.FogExp2(0x060d1c, 0.0155);

    this.camera = new THREE.PerspectiveCamera(46, this.width / this.height, 0.2, 180);
    this.camera.position.set(0, 1.3, 14.5);

    // Ufotable Midnight-Blue & Warm Lantern Lighting
    this.scene.add(new THREE.AmbientLight(0x405b88, 0.95));
    const warmKey = new THREE.DirectionalLight(0xffb866, 1.6);
    warmKey.position.set(12, 20, 16);
    this.scene.add(warmKey);

    const cyanRim = new THREE.PointLight(0x4ccbff, 3.2, 34, 1.4);
    cyanRim.position.set(0, -1.5, 5.5);
    this.scene.add(cyanRim);
  }

  /**
   * Projects the REAL HD fight video directly onto a high-density 3D curved
   * cinema mesh with a custom GLSL luminance-depth displacement shader so
   * characters & glowing attacks pop out in 3D when you orbit & zoom closely!
   */
  _initVideoStage() {
    this.videoTexture = new THREE.VideoTexture(this.video);
    this.videoTexture.minFilter = THREE.LinearFilter;
    this.videoTexture.magFilter = THREE.LinearFilter;
    this.videoTexture.colorSpace = THREE.SRGBColorSpace;
    this.videoTexture.generateMipmaps = false;

    // 16:9 monumental cinema proportions (16 x 9 units, 128 x 72 vertices for crisp 3D depth relief!)
    const screenGeo = new THREE.PlaneGeometry(16, 9, 128, 72);

    this.videoUniforms = {
      uVideo: { value: this.videoTexture },
      uDepth: { value: this.depthRelief },
      uCurve: { value: this.curvature },
      uTime: { value: 0 },
    };

    const videoShaderMat = new THREE.ShaderMaterial({
      uniforms: this.videoUniforms,
      side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        uniform sampler2D uVideo;
        uniform float uDepth;
        uniform float uCurve;
        varying vec2 vUv;
        varying float vLuma;

        void main() {
          vUv = uv;
          vec3 pos = position;

          // Sample live video pixel luminance for real-time 3D relief extrusion!
          vec4 col = texture2D(uVideo, uv);
          float luma = dot(col.rgb, vec3(0.299, 0.587, 0.114));
          vLuma = luma;

          // Smooth curved wrap-around 3D cinema arc
          float nx = pos.x / 8.0; // -1..1
          pos.z += (nx * nx) * uCurve * 4.2;

          // Center-weighted 3D depth relief so foreground fighters & bright attacks pop into 3D space!
          float centerWeight = 1.0 - smoothstep(0.15, 0.92, length(uv - vec2(0.5)));
          float edgeFade = smoothstep(0.0, 0.06, uv.x) * smoothstep(1.0, 0.94, uv.x)
                         * smoothstep(0.0, 0.06, uv.y) * smoothstep(1.0, 0.94, uv.y);
          pos.z += (luma * 0.85 + centerWeight * 0.45) * uDepth * edgeFade;

          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uVideo;
        varying vec2 vUv;
        varying float vLuma;

        void main() {
          vec4 tex = texture2D(uVideo, vUv);
          // Subtle cinematic contrast enhancement & crisp edge frame
          vec3 color = tex.rgb;
          float edge = smoothstep(0.0, 0.015, vUv.x) * smoothstep(1.0, 0.985, vUv.x)
                     * smoothstep(0.0, 0.02, vUv.y) * smoothstep(1.0, 0.98, vUv.y);
          vec3 goldFrame = vec3(0.84, 0.62, 0.28);
          color = mix(goldFrame * 0.55, color, edge);
          gl_FragColor = vec4(color, 1.0);
        }
      `,
    });

    this.videoScreen = new THREE.Mesh(screenGeo, videoShaderMat);
    this.videoScreen.position.set(0, 1.15, 0);
    this.scene.add(this.videoScreen);

    // Subtle real-time mirrored reflection of the live fight video on the Infinity Castle floor!
    const reflGeo = new THREE.PlaneGeometry(16, 9, 48, 24);
    const reflMat = new THREE.ShaderMaterial({
      uniforms: {
        uVideo: { value: this.videoTexture },
        uCurve: this.videoUniforms.uCurve,
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        uniform float uCurve;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 pos = position;
          float nx = pos.x / 8.0;
          pos.z += (nx * nx) * uCurve * 4.2;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uVideo;
        varying vec2 vUv;
        void main() {
          vec2 flipped = vec2(vUv.x, 1.0 - vUv.y);
          vec4 tex = texture2D(uVideo, flipped);
          float fade = smoothstep(0.0, 0.85, 1.0 - vUv.y) * 0.28;
          gl_FragColor = vec4(tex.rgb * vec3(0.65, 0.85, 1.1), fade);
        }
      `,
    });
    this.floorReflection = new THREE.Mesh(reflGeo, reflMat);
    this.floorReflection.rotation.x = -Math.PI / 2;
    this.floorReflection.position.set(0, -3.42, 4.5);
    this.scene.add(this.floorReflection);
  }

  /**
   * Authentic 3D Infinity Castle Wooden Timber Pillars, Glowing Shoji Pavilions,
   * Rotating Cyan Compass Needle Floor Sigil, and Floating 3D Embers framing the live video!
   */
  _initInfinityCastleSurroundings() {
    const group = new THREE.Group();
    const darkWood = new THREE.MeshStandardMaterial({ color: 0x1d0f09, roughness: 0.82 });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xe3b15b,
      emissive: 0x5c3a0d,
      emissiveIntensity: 0.4,
      metalness: 0.8,
      roughness: 0.28,
    });
    const shojiTex = createCastleShojiTexture(true);
    const shojiMat = new THREE.MeshStandardMaterial({
      map: shojiTex.map,
      emissiveMap: shojiTex.emissiveMap,
      emissive: new THREE.Color(0xffb554),
      emissiveIntensity: 1.35,
      side: THREE.DoubleSide,
    });

    // Monumental Japanese Wooden Stage Pillars flanking the 3D video screen
    for (const side of [-1, 1]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.9, 26, 0.9), darkWood);
      col.position.set(side * 9.2, 4, 1.0);
      group.add(col);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.35, 1.15), goldMat);
      cap.position.set(side * 9.2, 6.2, 1.0);
      group.add(cap);

      // Flanking angled 3D glowing Shoji Castle walls extending back into the abyss
      const sideHall = new THREE.Mesh(new THREE.PlaneGeometry(14, 9), shojiMat);
      sideHall.position.set(side * 16.2, 1.8, -5.5);
      sideHall.rotation.y = side * -0.58;
      group.add(sideHall);
    }

    // Overhead dark cedar crossbeam (Kamoi) framing the 3D stage
    const topBeam = new THREE.Mesh(new THREE.BoxGeometry(24, 0.85, 1.1), darkWood);
    topBeam.position.set(0, 6.3, 1.0);
    group.add(topBeam);

    // Dark Infinity Castle wooden platform deck beneath the video
    const deck = new THREE.Mesh(new THREE.BoxGeometry(36, 0.6, 26), darkWood);
    deck.position.set(0, -3.76, 3);
    group.add(deck);

    // Giant Glowing 12-Point Akaza Compass Needle Sigil spinning directly on the 3D floor!
    const compassTex = createCompassNeedleHDTexture();
    this.compassSigil = new THREE.Mesh(
      new THREE.PlaneGeometry(13.5, 13.5),
      new THREE.MeshBasicMaterial({
        map: compassTex,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.compassSigil.rotation.x = -Math.PI / 2;
    this.compassSigil.position.set(0, -3.4, 5.2);
    group.add(this.compassSigil);

    // Distant floating Infinity Castle inverted pagodas & glowing bokeh orbs
    const glowTex = createBokehGlowTexture();
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      const r = 28 + (i % 3) * 7;
      const pav = new THREE.Mesh(new THREE.BoxGeometry(7.5, 4.8, 7.5), shojiMat);
      pav.position.set(Math.cos(ang) * r, (i % 2 === 0 ? 1 : -1) * 10 + 4, Math.sin(ang) * r - 10);
      pav.lookAt(0, pav.position.y, 0);
      if (i % 2 === 0) pav.rotation.z = Math.PI;
      group.add(pav);
    }

    // 3D Drifting Cyan & Golden Battle Sparks floating IN FRONT OF and BEHIND the live video!
    const count = 650;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const cCyan = new THREE.Color(0x6ce4ff);
    const cGold = new THREE.Color(0xffc25c);
    const cFlame = new THREE.Color(0xff5226);

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 34;
      pos[i * 3 + 1] = -3.5 + Math.random() * 18;
      pos[i * 3 + 2] = -12 + Math.random() * 24;
      speeds[i] = 0.5 + Math.random() * 1.6;
      const c = i % 3 === 0 ? cCyan : i % 3 === 1 ? cGold : cFlame;
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.sparks = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({
        size: 0.45,
        map: glowTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.sparkSpeeds = speeds;
    group.add(this.sparks);

    this.scene.add(group);
  }

  _initPostProcessing() {
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(this.width, this.height),
      0.38, // Crisp bloom so real anime video stays razor-sharp while shoji & sparks glow!
      0.45,
      0.82
    );
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());
  }

  _initControls() {
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.minDistance = 2.2; // Zoom ultra-close onto Akaza, Giyu, or Tanjiro right on the real video!
    this.controls.maxDistance = 32;
    this.controls.maxPolarAngle = Math.PI * 0.72;
    this.controls.rotateSpeed = 0.75;
    this.controls.zoomSpeed = 0.95;
    this.controls.panSpeed = 0.9;
    this.controls.target.set(0, 0.8, 0);

    // Yield immediately when user drags or zooms manually
    this.controls.addEventListener('start', () => {
      this.isGliding = false;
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

    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT') return;
      this.keys.add(e.code);
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });
  }

  focusPreset(presetKey, seekVideo = true) {
    const preset = VIDEO_FOCUS_PRESETS[presetKey] || VIDEO_FOCUS_PRESETS.full;
    this.activePreset = preset.id;
    this.glidePos.copy(preset.camPos);
    this.glideTarget.copy(preset.target);
    this.isGliding = true;

    if (seekVideo && preset.time !== null && this.video.readyState >= 1) {
      this.video.currentTime = Math.min(preset.time, Math.max(0, (this.video.duration || 106) - 0.5));
    }
    return preset;
  }

  setDepthRelief(val) {
    this.depthRelief = val;
    this.videoUniforms.uDepth.value = val;
  }

  setCurvature(val) {
    this.curvature = val;
    this.videoUniforms.uCurve.value = val;
  }

  _updateKeyboardFlight(dt) {
    const speed = 9.0 * dt;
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
      this.isGliding = false;
      move.normalize().multiplyScalar(speed);
      this.camera.position.add(move);
      this.controls.target.add(move);
    }
  }

  _animate() {
    requestAnimationFrame(() => this._animate());

    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.elapsed += dt;
    this.videoUniforms.uTime.value = this.elapsed;

    // Spin Akaza's glowing Compass Needle beneath the live video
    if (this.compassSigil) {
      this.compassSigil.rotation.z = this.elapsed * 0.35;
    }

    // Float glowing sparks in 3D space around the live anime video
    if (this.sparks) {
      const attr = this.sparks.geometry.attributes.position;
      const arr = attr.array;
      for (let i = 0; i < this.sparkSpeeds.length; i++) {
        const i3 = i * 3;
        arr[i3 + 1] += this.sparkSpeeds[i] * dt;
        if (arr[i3 + 1] > 14.5) arr[i3 + 1] = -3.5;
      }
      attr.needsUpdate = true;
    }

    // Smooth camera glide when picking a character close-up
    if (this.isGliding) {
      const k = 1 - Math.exp(-4.5 * dt);
      this.camera.position.lerp(this.glidePos, k);
      this.controls.target.lerp(this.glideTarget, k);
      if (this.camera.position.distanceTo(this.glidePos) < 0.06) {
        this.isGliding = false;
      }
    }

    this._updateKeyboardFlight(dt);
    this.controls.update();
    this.composer.render();
  }
}
