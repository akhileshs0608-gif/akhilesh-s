import * as THREE from 'three';
import {
  createCastleShojiTexture,
  createBattleTatamiTexture,
  createBokehGlowTexture,
} from './BattleTextures.js';

/**
 * Midnight-Blue Misty Infinity Castle Battle Hall modeled after the exact
 * lighting & color palette of the Akaza vs Giyu & Tanjiro fight:
 * Cool cobalt-blue foreground battle haze + warm amber-gold glowing shoji
 * towers & soft lantern bokeh rising endlessly behind the fighters.
 */
export class FightArena {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.bokehOrbs = [];
    this.embers = null;
    this.debrisChunks = [];

    this._initAtmosphereAndLights();
    this._buildBattleHallFloor();
    this._buildSurroundingInfinityCastle();
    this._buildBokehLanternBackdrop();
    this._buildBattleParticles();
  }

  _initAtmosphereAndLights() {
    // Deep Ufotable midnight-cobalt mist matching the screenshot's exact background tint
    this.scene.background = new THREE.Color(0x050a14);
    this.scene.fog = new THREE.FogExp2(0x081326, 0.0175);

    // Cool moonlight-blue fill + warm golden castle bounce light
    this.ambient = new THREE.AmbientLight(0x3a5480, 1.05);
    this.scene.add(this.ambient);

    this.hemi = new THREE.HemisphereLight(0x6da6ff, 0x3b1e0c, 0.9);
    this.scene.add(this.hemi);

    // Warm golden Infinity Castle overhead key light (illuminates Akaza's hair, shoulders & skin like the screenshot!)
    this.keyLight = new THREE.DirectionalLight(0xffcb8a, 2.25);
    this.keyLight.position.set(10, 22, 16);
    this.scene.add(this.keyLight);

    // Cool icy-cyan rim light from Akaza's Compass Needle & Water Breathing mist!
    this.rimLight = new THREE.DirectionalLight(0x4cb8ff, 1.85);
    this.rimLight.position.set(-16, 12, -14);
    this.scene.add(this.rimLight);

    // Dramatic warm amber under-glow from the lower Infinity Castle abyss
    this.abyssWarm = new THREE.PointLight(0xff8e36, 3.6, 55, 1.35);
    this.abyssWarm.position.set(0, 10, -24);
    this.scene.add(this.abyssWarm);

    // Cool blue arena battle glow
    this.arenaBlue = new THREE.PointLight(0x3baeff, 2.8, 32, 1.4);
    this.arenaBlue.position.set(0, 3.5, 4);
    this.scene.add(this.arenaBlue);
  }

  _buildBattleHallFloor() {
    const tatamiTex = createBattleTatamiTexture();
    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x26140c,
      roughness: 0.78,
      metalness: 0.08,
    });
    const beamMat = new THREE.MeshStandardMaterial({
      color: 0x1a0d08,
      roughness: 0.85,
    });
    const tatamiMat = new THREE.MeshStandardMaterial({
      map: tatamiTex,
      roughness: 0.88,
      metalness: 0.04,
    });
    const vermilionMat = new THREE.MeshStandardMaterial({
      color: 0x6e1a14,
      roughness: 0.42,
    });

    // Main expansive tatami & dark cedar battle platform
    const subDeck = new THREE.Mesh(new THREE.BoxGeometry(30, 1.4, 30), beamMat);
    subDeck.position.y = -0.85;
    this.group.add(subDeck);

    const floorDeck = new THREE.Mesh(new THREE.BoxGeometry(28.5, 0.3, 28.5), woodMat);
    floorDeck.position.y = -0.15;
    this.group.add(floorDeck);

    const tatami = new THREE.Mesh(new THREE.BoxGeometry(25.5, 0.08, 25.5), tatamiMat);
    tatami.position.y = 0.02;
    this.group.add(tatami);

    // Corner battle-scarred monumental wooden pillars & broken balustrade rails
    const corners = [
      [-13.5, -13.5],
      [13.5, -13.5],
      [-13.5, 13.5],
      [13.5, 13.5],
    ];
    corners.forEach(([x, z]) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(1.15, 28, 1.15), beamMat);
      col.position.set(x, 11, z);
      this.group.add(col);

      // Hanging glowing paper lantern on each arena pillar
      const lamp = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.3, 0.78, 10),
        new THREE.MeshStandardMaterial({
          color: 0xffdf9e,
          emissive: 0xff9b38,
          emissiveIntensity: 2.2,
        })
      );
      lamp.position.set(x * 0.9, 5.8, z * 0.9);
      this.group.add(lamp);
    });

    // Perimeter low vermilion rails (partially shattered from Akaza's punches!)
    for (const side of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(24, 0.16, 0.16), vermilionMat);
      rail.position.set(0, 1.15, side * 14.0);
      this.group.add(rail);
    }

    // Floating splintered wooden battle debris suspended in shockwave turbulence
    const splinterGeo = new THREE.BoxGeometry(0.45, 0.1, 1.35);
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2;
      const rad = 5.5 + (i % 5) * 1.9;
      const piece = new THREE.Mesh(splinterGeo, woodMat);
      piece.position.set(Math.cos(ang) * rad, 0.35 + (i % 4) * 0.85, Math.sin(ang) * rad);
      piece.rotation.set(i * 0.7, i * 1.1, i * 0.4);
      this.group.add(piece);
      this.debrisChunks.push({
        mesh: piece,
        baseY: piece.position.y,
        phase: i * 0.9,
      });
    }
  }

  _buildSurroundingInfinityCastle() {
    const shojiBright = createCastleShojiTexture(true);
    const shojiDim = createCastleShojiTexture(false);

    const shojiMatBright = new THREE.MeshStandardMaterial({
      map: shojiBright.map,
      emissiveMap: shojiBright.emissiveMap,
      emissive: new THREE.Color(0xffb454),
      emissiveIntensity: 1.55,
      side: THREE.DoubleSide,
    });
    const shojiMatDim = new THREE.MeshStandardMaterial({
      map: shojiDim.map,
      emissiveMap: shojiDim.emissiveMap,
      emissive: new THREE.Color(0xc96c24),
      emissiveIntensity: 0.75,
      side: THREE.DoubleSide,
    });
    const darkWood = new THREE.MeshStandardMaterial({ color: 0x1a0e09, roughness: 0.85 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x161a24, roughness: 0.6 });

    // Multi-tiered surrounding Infinity Castle pavilions (upright, inverted & angled!)
    const ringCount = 14;
    const levels = [-16, 2, 20, 38];

    levels.forEach((y, li) => {
      for (let i = 0; i < ringCount; i++) {
        const ang = (i / ringCount) * Math.PI * 2 + (li % 2) * 0.22;
        const dist = 28 + (i % 3) * 8;
        const pav = new THREE.Group();

        const w = 8.5 + (i % 3) * 2.2;
        const h = 5.4;
        const d = 7.5;

        const base = new THREE.Mesh(new THREE.BoxGeometry(w + 1.6, 0.45, d + 1.6), darkWood);
        pav.add(base);

        const wall = new THREE.Mesh(
          new THREE.BoxGeometry(w, h, d),
          (i + li) % 3 === 0 ? shojiMatDim : shojiMatBright
        );
        wall.position.y = h / 2 + 0.2;
        pav.add(wall);

        const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.85, 2.0, 4), roofMat);
        roof.rotation.y = Math.PI / 4;
        roof.position.y = h + 1.2;
        pav.add(roof);

        pav.position.set(Math.cos(ang) * dist, y, Math.sin(ang) * dist);
        pav.lookAt(0, y, 0);
        // Upside-down hanging pagodas on upper levels!
        if (li >= 2 && i % 2 === 0) {
          pav.rotation.z = Math.PI;
        }
        this.group.add(pav);
      }
    });

    // Monumental dark crisscrossing Infinity Castle timber megabeams
    const beamX = new THREE.BoxGeometry(110, 1.3, 1.3);
    const beamZ = new THREE.BoxGeometry(1.3, 1.3, 110);
    [-12, 12, 30].forEach((y) => {
      for (const offset of [-24, 24]) {
        const bx = new THREE.Mesh(beamX, darkWood);
        bx.position.set(0, y, offset);
        const bz = new THREE.Mesh(beamZ, darkWood);
        bz.position.set(offset, y + 1.5, 0);
        this.group.add(bx, bz);
      }
    });
  }

  /**
   * Warm golden bokeh lantern orbs floating high in the midnight-blue background
   * (gives the signature soft amber lights behind Akaza from the screenshot!).
   */
  _buildBokehLanternBackdrop() {
    this.glowTex = createBokehGlowTexture();
    for (let i = 0; i < 42; i++) {
      const ang = (i / 42) * Math.PI * 2;
      const dist = 24 + (i % 5) * 6;
      const mat = new THREE.SpriteMaterial({
        map: this.glowTex,
        color: i % 3 === 0 ? 0xff9238 : 0xffd27a,
        transparent: true,
        opacity: 0.45 + (i % 3) * 0.14,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const orb = new THREE.Sprite(mat);
      orb.position.set(
        Math.cos(ang) * dist,
        3 + (i % 7) * 4.2,
        Math.sin(ang) * dist
      );
      const s = 2.6 + (i % 4) * 1.4;
      orb.scale.set(s, s, 1);
      this.group.add(orb);
      this.bokehOrbs.push({ orb, baseOpacity: mat.opacity, phase: i * 0.7 });
    }
  }

  /**
   * Mixed Battle Particles: Icy-cyan Compass Needle sparks + blazing solar embers + blue water mist!
   */
  _buildBattleParticles() {
    const count = 950;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const speeds = new Float32Array(count);

    const cCyan = new THREE.Color(0x6ce4ff);
    const cGold = new THREE.Color(0xffbe55);
    const cFlame = new THREE.Color(0xff5226);

    for (let i = 0; i < count; i++) {
      const r = 2 + Math.random() * 26;
      const a = Math.random() * Math.PI * 2;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.random() * 20;
      pos[i * 3 + 2] = Math.sin(a) * r;
      speeds[i] = 0.7 + Math.random() * 2.2;

      const pick = i % 3;
      const c = pick === 0 ? cCyan : pick === 1 ? cGold : cFlame;
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

    this.embers = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        size: 0.55,
        map: this.glowTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.emberSpeeds = speeds;
    this.group.add(this.embers);
  }

  update(elapsed, dt, clashIntensity = 0) {
    // Soft bokeh lantern shimmer
    for (let i = 0; i < this.bokehOrbs.length; i++) {
      const b = this.bokehOrbs[i];
      b.orb.material.opacity = b.baseOpacity * (0.86 + Math.sin(elapsed * 2.2 + b.phase) * 0.14);
    }

    // Floating battle debris levitating slightly on shockwave impacts
    for (let i = 0; i < this.debrisChunks.length; i++) {
      const d = this.debrisChunks[i];
      d.mesh.position.y = d.baseY + Math.sin(elapsed * 1.4 + d.phase) * 0.16 + clashIntensity * 0.5;
      d.mesh.rotation.y += dt * (0.3 + clashIntensity * 1.2);
    }

    // Rising embers & cyan sparks
    if (this.embers) {
      const attr = this.embers.geometry.attributes.position;
      const arr = attr.array;
      for (let i = 0; i < this.emberSpeeds.length; i++) {
        const i3 = i * 3;
        arr[i3 + 1] += this.emberSpeeds[i] * dt * (1 + clashIntensity * 3.0);
        if (arr[i3 + 1] > 21) arr[i3 + 1] = 0.2;
      }
      attr.needsUpdate = true;
    }
  }
}
