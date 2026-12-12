import * as THREE from 'three';
import {
  createWoodTextures,
  createShojiTextures,
  createTatamiTextures,
  createRoofTileTextures,
  createGoldScreenTexture,
  createGlowSpriteTexture,
  createLightShaftTexture,
} from './Textures.js';
import { DemonSlayerShowdown } from './DemonSlayerCharacters.js';

/**
 * Deterministic PRNG so the Infinity Castle architecture is balanced, rich,
 * and reproducible every load.
 */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const MOOD_PRESETS = {
  amber: {
    name: 'Amber Lantern',
    kanji: '灯火',
    bgColor: 0x0c0503,
    fogColor: 0x1a0904,
    fogDensity: 0.0115,
    ambientColor: 0x5c3018,
    ambientIntensity: 0.9,
    hemiSky: 0xffb366,
    hemiGround: 0x240b05,
    hemiIntensity: 0.72,
    keyLightColor: 0xffb154,
    keyLightIntensity: 3.0,
    accentLightColor: 0xff6d24,
    accentLightIntensity: 2.2,
    shojiTint: 0xffc875,
    shojiIntensity: 1.38,
    lanternColor: 0xffae45,
    bloomStrength: 0.68,
    shaftOpacity: 0.14,
  },
  crimson: {
    name: 'Crimson Eclipse',
    kanji: '紅蓮',
    bgColor: 0x0d0203,
    fogColor: 0x220407,
    fogDensity: 0.0122,
    ambientColor: 0x661818,
    ambientIntensity: 0.85,
    hemiSky: 0xff6247,
    hemiGround: 0x1a0204,
    hemiIntensity: 0.75,
    keyLightColor: 0xff5a36,
    keyLightIntensity: 3.1,
    accentLightColor: 0xff1e27,
    accentLightIntensity: 2.8,
    shojiTint: 0xff8d5c,
    shojiIntensity: 1.48,
    lanternColor: 0xff5930,
    bloomStrength: 0.82,
    shaftOpacity: 0.18,
  },
  twilight: {
    name: 'Midnight Ink',
    kanji: '墨夜',
    bgColor: 0x05070f,
    fogColor: 0x0c1020,
    fogDensity: 0.011,
    ambientColor: 0x253358,
    ambientIntensity: 0.95,
    hemiSky: 0x7393d4,
    hemiGround: 0x120b08,
    hemiIntensity: 0.7,
    keyLightColor: 0xffbe68,
    keyLightIntensity: 2.6,
    accentLightColor: 0x4f78d8,
    accentLightIntensity: 2.1,
    shojiTint: 0xffcf82,
    shojiIntensity: 1.32,
    lanternColor: 0xffb858,
    bloomStrength: 0.64,
    shaftOpacity: 0.12,
  },
};

export class InfinityCastleWorld {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.scene.add(this.root);

    this.rand = mulberry32(88421);
    this.shiftables = []; // Modules that animate on Biwa strum / formation change
    this.slidingDoors = []; // Shoji doors that slide open & closed
    this.swayingLanterns = []; // Lanterns that sway gently
    this.biwaRings = []; // Resonance rings around Nakime's sanctuary
    this.shockwaves = []; // Active 3D Biwa shockwaves
    this.lightShafts = [];
    this.interactiveMeshes = [];
    this.chamberCount = 0;
    this.shiftCount = 0;
    this.currentFormation = 'labyrinth';
    this.currentMood = 'amber';
    this.shiftPulse = 0; // Decays 1 -> 0 after Biwa strum for bloom/camera surge

    this._initMaterials();
    this._initLighting();
    this._buildMegastructureGrid();
    this._buildBiwaSanctuary();
    this._buildInnerPavilionRings();
    this._buildInvertedCeilingPagodas();
    this._buildSidewaysGravityWalls();
    this._buildGrandStaircasesAndBridges();
    this._buildDeepAbyssTowers();
    this._buildLanternGarlands();
    this._buildVolumetricShafts();
    this._buildEmberParticles();

    // Epic Demon Slayer vs Upper Moon Showdown staged in the heart of the Infinity Castle
    this.showdown = new DemonSlayerShowdown(this);

    this.applyMood('amber', true);
  }

  _initMaterials() {
    const wood = createWoodTextures();
    const tatami = createTatamiTextures();
    const roof = createRoofTileTextures();
    const shojiBright = createShojiTextures('bright');
    const shojiWarm = createShojiTextures('warm');
    const shojiSilhouette = createShojiTextures('silhouette');
    const shojiDim = createShojiTextures('dim');
    const goldScreen = createGoldScreenTexture();
    this.glowTex = createGlowSpriteTexture();
    this.shaftTex = createLightShaftTexture();

    this.mats = {
      woodDark: new THREE.MeshStandardMaterial({
        map: wood.map,
        bumpMap: wood.bumpMap,
        bumpScale: 0.08,
        color: 0x4b2a19,
        roughness: 0.72,
        metalness: 0.08,
      }),
      woodBeam: new THREE.MeshStandardMaterial({
        map: wood.map,
        bumpMap: wood.bumpMap,
        bumpScale: 0.1,
        color: 0x331b10,
        roughness: 0.8,
        metalness: 0.06,
      }),
      vermilion: new THREE.MeshStandardMaterial({
        color: 0x821e14,
        roughness: 0.36,
        metalness: 0.14,
      }),
      goldAccent: new THREE.MeshStandardMaterial({
        color: 0xe2b45a,
        emissive: 0x52340b,
        emissiveIntensity: 0.35,
        roughness: 0.28,
        metalness: 0.82,
      }),
      tatami: new THREE.MeshStandardMaterial({
        map: tatami.map,
        bumpMap: tatami.bumpMap,
        bumpScale: 0.05,
        roughness: 0.86,
        metalness: 0.02,
      }),
      roof: new THREE.MeshStandardMaterial({
        map: roof.map,
        bumpMap: roof.bumpMap,
        bumpScale: 0.14,
        color: 0x262933,
        roughness: 0.52,
        metalness: 0.22,
      }),
      goldScreen: new THREE.MeshStandardMaterial({
        map: goldScreen,
        emissive: 0x6b4512,
        emissiveIntensity: 0.35,
        roughness: 0.38,
        metalness: 0.55,
      }),
      shojiBright: new THREE.MeshStandardMaterial({
        map: shojiBright.map,
        emissiveMap: shojiBright.emissiveMap,
        bumpMap: shojiBright.bumpMap,
        bumpScale: 0.05,
        emissive: new THREE.Color(0xffc875),
        emissiveIntensity: 1.4,
        roughness: 0.65,
        side: THREE.DoubleSide,
      }),
      shojiWarm: new THREE.MeshStandardMaterial({
        map: shojiWarm.map,
        emissiveMap: shojiWarm.emissiveMap,
        bumpMap: shojiWarm.bumpMap,
        bumpScale: 0.05,
        emissive: new THREE.Color(0xffb55a),
        emissiveIntensity: 1.15,
        roughness: 0.7,
        side: THREE.DoubleSide,
      }),
      shojiSilhouette: new THREE.MeshStandardMaterial({
        map: shojiSilhouette.map,
        emissiveMap: shojiSilhouette.emissiveMap,
        bumpMap: shojiSilhouette.bumpMap,
        bumpScale: 0.05,
        emissive: new THREE.Color(0xffaa4d),
        emissiveIntensity: 1.2,
        roughness: 0.68,
        side: THREE.DoubleSide,
      }),
      shojiDim: new THREE.MeshStandardMaterial({
        map: shojiDim.map,
        emissiveMap: shojiDim.emissiveMap,
        bumpMap: shojiDim.bumpMap,
        bumpScale: 0.05,
        emissive: new THREE.Color(0xb85a20),
        emissiveIntensity: 0.45,
        roughness: 0.78,
        side: THREE.DoubleSide,
      }),
      lanternPaper: new THREE.MeshStandardMaterial({
        color: 0xffe4aa,
        emissive: new THREE.Color(0xff9c33),
        emissiveIntensity: 2.3,
        roughness: 0.5,
      }),
      lanternCrimson: new THREE.MeshStandardMaterial({
        color: 0xffbfa0,
        emissive: new THREE.Color(0xff4a1f),
        emissiveIntensity: 2.1,
        roughness: 0.5,
      }),
      biwaWood: new THREE.MeshStandardMaterial({
        color: 0x6b2f16,
        emissive: 0x260c04,
        emissiveIntensity: 0.25,
        roughness: 0.25,
        metalness: 0.15,
      }),
    };

    this.shojiList = [
      this.mats.shojiBright,
      this.mats.shojiWarm,
      this.mats.shojiSilhouette,
      this.mats.shojiDim,
    ];
  }

  _initLighting() {
    this.ambientLight = new THREE.AmbientLight(0x5c3018, 0.9);
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(0xffb366, 0x240b05, 0.75);
    this.scene.add(this.hemiLight);

    // Warm golden directional key light angled down through the central atrium
    this.dirLight = new THREE.DirectionalLight(0xffb154, 1.85);
    this.dirLight.position.set(28, 55, 30);
    this.scene.add(this.dirLight);

    // Counter rim light from below the abyss (gives upside-down pagodas dramatic golden under-glow)
    this.abyssLight = new THREE.DirectionalLight(0xff6d24, 1.15);
    this.abyssLight.position.set(-24, -48, -22);
    this.scene.add(this.abyssLight);

    // Local warm lantern hubs distributed through the chasm
    const hubCoords = [
      [0, 6, 0, 52, 3.4],
      [0, -24, 0, 55, 2.8],
      [0, 32, 0, 55, 2.6],
      [-24, 4, -18, 42, 2.4],
      [24, -6, 16, 42, 2.4],
      [18, 16, -24, 42, 2.2],
      [-20, -14, 24, 42, 2.2],
    ];
    this.hubLights = hubCoords.map(([x, y, z, dist, intensity], idx) => {
      const color = idx % 2 === 0 ? 0xffa644 : 0xff6b26;
      const l = new THREE.PointLight(color, intensity, dist, 1.35);
      l.position.set(x, y, z);
      this.scene.add(l);
      return { light: l, baseIntensity: intensity, phase: idx * 1.17 };
    });
  }

  /**
   * Creates a single hanging Japanese Chōchin paper lantern.
   */
  _createLantern(scale = 1.0, crimson = false) {
    const g = new THREE.Group();

    const cord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.85, 5),
      this.mats.woodBeam
    );
    cord.position.y = 0.42;
    g.add(cord);

    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.3, 0.72, 10),
      crimson ? this.mats.lanternCrimson : this.mats.lanternPaper
    );
    body.scale.set(1, 1.05, 1);
    g.add(body);

    const capTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.34, 0.1, 10),
      this.mats.woodBeam
    );
    capTop.position.y = 0.38;
    g.add(capTop);

    const capBot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.22, 0.1, 10),
      this.mats.woodBeam
    );
    capBot.position.y = -0.38;
    g.add(capBot);

    // Subtle soft glow halo sprite
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.glowTex,
        color: crimson ? 0xff5e2e : 0xffb347,
        transparent: true,
        opacity: 0.48,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    halo.scale.set(2.4, 2.4, 1);
    g.add(halo);

    g.scale.setScalar(scale);
    this.swayingLanterns.push({
      mesh: g,
      phase: this.rand() * Math.PI * 2,
      speed: 0.9 + this.rand() * 0.7,
      amp: 0.05 + this.rand() * 0.06,
    });
    return g;
  }

  /**
   * Builds a curved traditional Japanese pagoda roof with upturned ridge eaves.
   */
  _createPagodaRoof(width, depth, height = 1.8) {
    const roofGroup = new THREE.Group();

    // Main sloped hip roof
    const mainRoof = new THREE.Mesh(
      new THREE.ConeGeometry(Math.max(width, depth) * 0.82, height, 4),
      this.mats.roof
    );
    mainRoof.rotation.y = Math.PI / 4;
    mainRoof.scale.set(width / Math.max(width, depth), 1, depth / Math.max(width, depth));
    mainRoof.position.y = height * 0.5;
    roofGroup.add(mainRoof);

    // Overhanging flared eave rim (gives authentic sweeping pagoda silhouette)
    const eaveRim = new THREE.Mesh(
      new THREE.BoxGeometry(width * 1.18, 0.24, depth * 1.18),
      this.mats.woodBeam
    );
    eaveRim.position.y = 0.08;
    roofGroup.add(eaveRim);

    // Top ridge beam (Mune) with golden finial caps
    const ridgeLen = Math.max(width, depth) * 0.42;
    const ridge = new THREE.Mesh(
      new THREE.BoxGeometry(ridgeLen, 0.28, 0.28),
      this.mats.roof
    );
    ridge.position.y = height + 0.06;
    roofGroup.add(ridge);

    for (const dir of [-1, 1]) {
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.42, 0.34),
        this.mats.goldAccent
      );
      cap.position.set(dir * (ridgeLen * 0.52), height + 0.14, 0);
      roofGroup.add(cap);
    }

    return roofGroup;
  }

  /**
   * Builds a rich multi-detailed Japanese Shoji Pavilion Chamber.
   * Features tatami floor, engawa veranda, vermilion railings, backlit shoji walls,
   * sliding doors, overhanging curved pagoda roof, and hanging paper lanterns.
   */
  _createPavilion({
    w = 8,
    h = 4.6,
    d = 8,
    tiers = 1,
    hasRoof = true,
    hasVeranda = true,
    hasSlidingDoors = false,
    shojiVariantIdx = null,
    lanterns = true,
    name = 'Shoji Chamber',
  } = {}) {
    const group = new THREE.Group();
    group.userData = { interactive: true, name };
    this.chamberCount += tiers;

    for (let t = 0; t < tiers; t++) {
      const scaleDrop = Math.pow(0.84, t);
      const cw = w * scaleDrop;
      const cd = d * scaleDrop;
      const ch = h * (t === 0 ? 1 : 0.9);
      const yBase = t * (h + 0.7);

      const tier = new THREE.Group();
      tier.position.y = yBase;

      // Sub-floor support deck (dark hinoki timber)
      const deckW = hasVeranda ? cw + 2.2 : cw + 0.5;
      const deckD = hasVeranda ? cd + 2.2 : cd + 0.5;
      const deck = new THREE.Mesh(
        new THREE.BoxGeometry(deckW, 0.48, deckD),
        this.mats.woodDark
      );
      deck.position.y = -0.24;
      tier.add(deck);

      // Structural under-deck brackets
      const underBeam1 = new THREE.Mesh(
        new THREE.BoxGeometry(deckW + 0.6, 0.36, 0.38),
        this.mats.woodBeam
      );
      underBeam1.position.set(0, -0.62, deckD * 0.34);
      tier.add(underBeam1);
      const underBeam2 = underBeam1.clone();
      underBeam2.position.z = -deckD * 0.34;
      tier.add(underBeam2);

      // Woven Tatami floor inset
      const tatamiFloor = new THREE.Mesh(
        new THREE.BoxGeometry(cw - 0.1, 0.08, cd - 0.1),
        this.mats.tatami
      );
      tatamiFloor.position.y = 0.02;
      tier.add(tatamiFloor);

      // Corner structural timber pillars (Hashira)
      const pillarGeo = new THREE.BoxGeometry(0.36, ch + 0.2, 0.36);
      const corners = [
        [-cw / 2, -cd / 2],
        [cw / 2, -cd / 2],
        [-cw / 2, cd / 2],
        [cw / 2, cd / 2],
      ];
      corners.forEach(([cx, cz]) => {
        const p = new THREE.Mesh(pillarGeo, this.mats.woodBeam);
        p.position.set(cx, ch / 2, cz);
        tier.add(p);
      });

      // Shoji glowing screen walls on all 4 sides
      const pickMat = () => {
        if (shojiVariantIdx !== null) return this.shojiList[shojiVariantIdx % this.shojiList.length];
        const r = this.rand();
        if (r < 0.38) return this.mats.shojiBright;
        if (r < 0.72) return this.mats.shojiWarm;
        if (r < 0.88) return this.mats.shojiSilhouette;
        return this.mats.shojiDim;
      };

      const shojiMatFront = pickMat();
      const shojiMatSide = pickMat();

      // Back wall
      const backWall = new THREE.Mesh(new THREE.PlaneGeometry(cw - 0.24, ch - 0.2), shojiMatFront);
      backWall.position.set(0, ch / 2, -cd / 2 + 0.05);
      tier.add(backWall);

      // Left & Right walls
      const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(cd - 0.24, ch - 0.2), shojiMatSide);
      leftWall.rotation.y = Math.PI / 2;
      leftWall.position.set(-cw / 2 + 0.05, ch / 2, 0);
      tier.add(leftWall);

      const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(cd - 0.24, ch - 0.2), shojiMatSide);
      rightWall.rotation.y = -Math.PI / 2;
      rightWall.position.set(cw / 2 - 0.05, ch / 2, 0);
      tier.add(rightWall);

      // Front wall: either solid glowing shoji or dual animated sliding shoji doors!
      if (hasSlidingDoors && t === 0) {
        const doorW = (cw - 0.3) * 0.5;
        const doorL = new THREE.Mesh(new THREE.PlaneGeometry(doorW, ch - 0.2), this.mats.shojiBright);
        const doorR = new THREE.Mesh(new THREE.PlaneGeometry(doorW, ch - 0.2), this.mats.shojiBright);
        doorL.position.set(-doorW * 0.5, ch / 2, cd / 2 - 0.05);
        doorR.position.set(doorW * 0.5, ch / 2, cd / 2 - 0.02);
        tier.add(doorL, doorR);

        // Warm glowing interior back glow behind sliding doors
        const innerGlow = new THREE.Mesh(
          new THREE.PlaneGeometry(cw * 0.85, ch * 0.85),
          this.mats.goldScreen
        );
        innerGlow.position.set(0, ch / 2, 0);
        tier.add(innerGlow);

        this.slidingDoors.push({
          left: doorL,
          right: doorR,
          closedX: doorW * 0.5,
          openOffset: doorW * 0.72,
          openAmount: 0,
          targetOpen: 0,
        });
      } else {
        const frontWall = new THREE.Mesh(new THREE.PlaneGeometry(cw - 0.24, ch - 0.2), shojiMatFront);
        frontWall.position.set(0, ch / 2, cd / 2 - 0.05);
        tier.add(frontWall);
      }

      // Upper header beam frame (Kamoi)
      const topFrame = new THREE.Mesh(
        new THREE.BoxGeometry(cw + 0.5, 0.34, cd + 0.5),
        this.mats.woodBeam
      );
      topFrame.position.y = ch + 0.1;
      tier.add(topFrame);

      // Engawa veranda vermilion balustrade railing
      if (hasVeranda) {
        const railH = 1.05;
        const railMat = this.rand() > 0.35 ? this.mats.vermilion : this.mats.woodDark;
        const buildRailSide = (len, x, z, rotY) => {
          const rGroup = new THREE.Group();
          const topBar = new THREE.Mesh(new THREE.BoxGeometry(len, 0.14, 0.14), railMat);
          topBar.position.y = railH;
          const midBar = new THREE.Mesh(new THREE.BoxGeometry(len, 0.09, 0.09), this.mats.woodDark);
          midBar.position.y = railH * 0.52;
          rGroup.add(topBar, midBar);

          const postCount = Math.max(3, Math.floor(len / 2.2));
          for (let i = 0; i <= postCount; i++) {
            const px = -len / 2 + (len / postCount) * i;
            const post = new THREE.Mesh(
              new THREE.BoxGeometry(0.14, railH + 0.12, 0.14),
              this.mats.woodBeam
            );
            post.position.set(px, railH * 0.5, 0);
            rGroup.add(post);

            if (i === 0 || i === postCount) {
              const cap = new THREE.Mesh(
                new THREE.CylinderGeometry(0.08, 0.11, 0.16, 6),
                this.mats.goldAccent
              );
              cap.position.set(px, railH + 0.14, 0);
              rGroup.add(cap);
            }
          }
          rGroup.position.set(x, 0, z);
          rGroup.rotation.y = rotY;
          tier.add(rGroup);
        };

        buildRailSide(deckW - 0.2, 0, deckD / 2 - 0.12, 0);
        buildRailSide(deckW - 0.2, 0, -deckD / 2 + 0.12, 0);
        buildRailSide(deckD - 0.2, -deckW / 2 + 0.12, 0, Math.PI / 2);
        buildRailSide(deckD - 0.2, deckW / 2 - 0.12, 0, Math.PI / 2);
      }

      // Curved tiled pagoda eaves per tier
      if (hasRoof) {
        const roofH = t === tiers - 1 ? 2.1 : 1.05;
        const roof = this._createPagodaRoof(deckW + 1.1, deckD + 1.1, roofH);
        roof.position.y = ch + 0.2;
        tier.add(roof);
      }

      // Hanging paper lanterns beneath eave corners
      if (lanterns && t === 0) {
        const lx = deckW * 0.52;
        const lz = deckD * 0.52;
        const lanternCorners = [
          [-lx, lz],
          [lx, lz],
        ];
        if (this.rand() > 0.4) lanternCorners.push([-lx, -lz], [lx, -lz]);
        lanternCorners.forEach(([x, z]) => {
          const l = this._createLantern(0.85, this.rand() > 0.72);
          l.position.set(x, ch - 0.55, z);
          tier.add(l);
        });
      }

      group.add(tier);
    }

    this.interactiveMeshes.push(group);
    return group;
  }

  /**
   * Builds a dramatic multi-step Japanese wooden staircase with vermilion railings
   * and glowing lantern landing posts.
   */
  _createStaircase({ steps = 16, width = 3.4, stepH = 0.44, stepD = 0.72, lanterns = true } = {}) {
    const g = new THREE.Group();
    const totalLen = steps * stepD;
    const totalRise = steps * stepH;
    const slopeAngle = Math.atan2(totalRise, totalLen);
    const diagLen = Math.hypot(totalLen, totalRise);

    // Individual treads
    const treadGeo = new THREE.BoxGeometry(width, 0.18, stepD + 0.08);
    for (let i = 0; i < steps; i++) {
      const tread = new THREE.Mesh(treadGeo, this.mats.woodDark);
      tread.position.set(0, i * stepH, i * stepD);
      g.add(tread);
    }

    // Left & right massive sloped timber stringers + vermilion handrails
    const stringerGeo = new THREE.BoxGeometry(0.26, 0.65, diagLen + 0.6);
    const railGeo = new THREE.BoxGeometry(0.16, 0.16, diagLen + 0.6);

    for (const side of [-1, 1]) {
      const sx = side * (width / 2 + 0.1);
      const stringer = new THREE.Mesh(stringerGeo, this.mats.woodBeam);
      stringer.position.set(sx, totalRise / 2 - 0.15, totalLen / 2 - stepD * 0.5);
      stringer.rotation.x = -slopeAngle;
      g.add(stringer);

      const handrail = new THREE.Mesh(railGeo, this.mats.vermilion);
      handrail.position.set(sx, totalRise / 2 + 1.15, totalLen / 2 - stepD * 0.5);
      handrail.rotation.x = -slopeAngle;
      g.add(handrail);

      // Baluster posts along the staircase
      for (let i = 0; i <= steps; i += 4) {
        const post = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, 1.35, 0.14),
          this.mats.woodBeam
        );
        post.position.set(sx, i * stepH + 0.6, i * stepD);
        g.add(post);

        if (lanterns && (i === 0 || i === steps)) {
          const lamp = new THREE.Mesh(
            new THREE.BoxGeometry(0.36, 0.48, 0.36),
            this.mats.lanternPaper
          );
          lamp.position.set(sx, i * stepH + 1.48, i * stepD);
          g.add(lamp);

          const cap = new THREE.Mesh(
            new THREE.ConeGeometry(0.36, 0.22, 4),
            this.mats.roof
          );
          cap.rotation.y = Math.PI / 4;
          cap.position.set(sx, i * stepH + 1.82, i * stepD);
          g.add(cap);
        }
      }
    }

    // Center pivot around midpoint for clean rotations/flips
    const wrapper = new THREE.Group();
    g.position.set(0, -totalRise / 2, -totalLen / 2);
    wrapper.add(g);
    return wrapper;
  }

  /**
   * Builds a covered or open traditional Japanese wooden bridge spanning the chasm.
   */
  _createBridge({ length = 22, width = 3.8, covered = false } = {}) {
    const g = new THREE.Group();

    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(length, 0.42, width),
      this.mats.woodDark
    );
    g.add(deck);

    // Side beams & vermilion railings
    for (const side of [-1, 1]) {
      const sz = side * (width / 2 - 0.12);
      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(length + 0.4, 0.55, 0.28),
        this.mats.woodBeam
      );
      beam.position.set(0, -0.32, sz);
      g.add(beam);

      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(length, 0.15, 0.15),
        this.mats.vermilion
      );
      rail.position.set(0, 1.12, sz);
      g.add(rail);

      const posts = Math.floor(length / 3.4);
      for (let i = 0; i <= posts; i++) {
        const px = -length / 2 + (length / posts) * i;
        const post = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, covered ? 3.8 : 1.25, 0.18),
          this.mats.woodBeam
        );
        post.position.set(px, covered ? 1.85 : 0.6, sz);
        g.add(post);

        if (i % 2 === 1) {
          const l = this._createLantern(0.72, i % 4 === 1);
          l.position.set(px, covered ? 3.1 : 1.55, sz * 1.15);
          g.add(l);
        }
      }
    }

    if (covered) {
      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(length + 1.4, 0.36, width + 1.8),
        this.mats.roof
      );
      roof.position.y = 3.9;
      g.add(roof);
    }

    return g;
  }

  /**
   * Registers an architectural module into the real-time Biwa shifting system.
   */
  _registerShiftable(mesh, opts = {}) {
    const basePos = mesh.position.clone();
    const baseRot = mesh.rotation.clone();
    this.shiftables.push({
      mesh,
      basePos,
      baseRot,
      targetPos: basePos.clone(),
      targetRot: baseRot.clone(),
      slideAxis: opts.slideAxis || new THREE.Vector3(0, 1, 0),
      slideRange: opts.slideRange ?? 7.5,
      canFlip: opts.canFlip ?? false,
      vortexOffset: opts.vortexOffset || new THREE.Vector3(0, 0, 0),
      invertedOffset: opts.invertedOffset || new THREE.Vector3(0, 0, 0),
      sanctuaryOffset: opts.sanctuaryOffset || new THREE.Vector3(0, 0, 0),
      speed: 2.8 + this.rand() * 2.2,
      driftPhase: this.rand() * Math.PI * 2,
      driftAmp: opts.driftAmp ?? 0.25,
    });
  }

  /**
   * Monumental wooden framing columns and horizontal megabeams spanning the chasm
   * so the castle feels truly infinite in every direction.
   */
  _buildMegastructureGrid() {
    const grid = new THREE.Group();
    const beamMat = this.mats.woodBeam;

    // Towering vertical megacolumns encircling the deep chasm
    const colPositions = [
      [-34, -34], [34, -34], [-34, 34], [34, 34],
      [-58, -18], [58, -18], [-58, 18], [58, 18],
      [-18, -58], [18, -58], [-18, 58], [18, 58],
      [-76, -54], [76, -54], [-76, 54], [76, 54],
    ];
    const colGeo = new THREE.BoxGeometry(2.1, 210, 2.1);
    colPositions.forEach(([x, z]) => {
      const col = new THREE.Mesh(colGeo, beamMat);
      col.position.set(x, 0, z);
      grid.add(col);
    });

    // Horizontal crisscrossing timber megabeams at multiple elevations
    const beamLevels = [-68, -44, -22, 0, 22, 44, 68];
    const hBeamX = new THREE.BoxGeometry(165, 1.35, 1.35);
    const hBeamZ = new THREE.BoxGeometry(1.35, 1.35, 165);

    beamLevels.forEach((y, idx) => {
      for (const offset of [-34, 34]) {
        const bx = new THREE.Mesh(hBeamX, beamMat);
        bx.position.set(0, y, offset);
        grid.add(bx);

        const bz = new THREE.Mesh(hBeamZ, beamMat);
        bz.position.set(offset, y + (idx % 2 === 0 ? 1.4 : -1.4), 0);
        grid.add(bz);
      }
    });

    this.root.add(grid);
  }

  /**
   * Nakime's iconic central Biwa Sanctuary Dais suspended above the abyss.
   */
  _buildBiwaSanctuary() {
    const sanctuary = new THREE.Group();
    sanctuary.position.set(0, -3.5, 0);

    // Two-step grand wooden & tatami platform
    const subBase = new THREE.Mesh(
      new THREE.BoxGeometry(15.5, 1.1, 15.5),
      this.mats.woodBeam
    );
    subBase.position.y = -0.75;
    sanctuary.add(subBase);

    const upperDeck = new THREE.Mesh(
      new THREE.BoxGeometry(13.2, 0.52, 13.2),
      this.mats.woodDark
    );
    upperDeck.position.y = -0.05;
    sanctuary.add(upperDeck);

    const tatami = new THREE.Mesh(
      new THREE.BoxGeometry(11.6, 0.1, 11.6),
      this.mats.tatami
    );
    tatami.position.y = 0.24;
    sanctuary.add(tatami);

    // Corner vermilion posts with glowing lantern toppers
    const cornerD = 6.2;
    [
      [-cornerD, -cornerD],
      [cornerD, -cornerD],
      [-cornerD, cornerD],
      [cornerD, cornerD],
    ].forEach(([cx, cz]) => {
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 2.2, 0.42),
        this.mats.vermilion
      );
      post.position.set(cx, 1.0, cz);
      sanctuary.add(post);

      const lamp = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.85, 0.68),
        this.mats.lanternPaper
      );
      lamp.position.set(cx, 2.45, cz);
      sanctuary.add(lamp);

      const roofCap = new THREE.Mesh(
        new THREE.ConeGeometry(0.68, 0.36, 4),
        this.mats.roof
      );
      roofCap.rotation.y = Math.PI / 4;
      roofCap.position.set(cx, 3.04, cz);
      sanctuary.add(roofCap);
    });

    // Gold-leaf Japanese folding Byōbu screen behind the Biwa dais
    const screenGroup = new THREE.Group();
    screenGroup.position.set(0, 2.2, -4.4);
    for (let i = -2; i <= 2; i++) {
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 3.8, 0.1),
        this.mats.goldScreen
      );
      panel.position.set(i * 1.82, 0, Math.abs(i) * 0.28);
      panel.rotation.y = i * -0.18;
      screenGroup.add(panel);
    }
    sanctuary.add(screenGroup);

    // Concentric floating golden Biwa resonance rings suspended above Nakime's sanctuary dais
    for (let r = 0; r < 3; r++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(2.4 + r * 1.4, 0.042, 10, 64),
        new THREE.MeshBasicMaterial({
          color: r === 1 ? 0xff7730 : 0xffcc66,
          transparent: true,
          opacity: 0.44 - r * 0.1,
          blending: THREE.AdditiveBlending,
        })
      );
      ring.position.set(0, 4.4, -2.4);
      ring.rotation.x = Math.PI / 2 + (r - 1) * 0.18;
      sanctuary.add(ring);
      this.biwaRings.push(ring);
    }

    // Sanctuary glowing spotlight aura
    const daisLight = new THREE.PointLight(0xffb84d, 3.8, 32, 1.4);
    daisLight.position.set(0, 5.2, -1.8);
    sanctuary.add(daisLight);

    this.sanctuaryGroup = sanctuary;
    this.root.add(sanctuary);
  }

  /**
   * Rings of lush Japanese Shoji Pavilions & Pagodas encircling the central atrium
   * across multiple elevations.
   */
  _buildInnerPavilionRings() {
    const levels = [-36, -20, -4, 12, 28, 44];
    levels.forEach((y, li) => {
      const ringRadius = li % 2 === 0 ? 25 : 31;
      const count = 8;
      for (let i = 0; i < count; i++) {
        // Leave clear cinematic sightlines in front/back near eye level
        if (li === 2 && (i === 0 || i === 4)) continue;

        const angle = (i / count) * Math.PI * 2 + (li % 2) * (Math.PI / count);
        const radius = ringRadius + (this.rand() - 0.5) * 4.5;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;

        const pav = this._createPavilion({
          w: 7.2 + this.rand() * 3.8,
          h: 4.4 + this.rand() * 1.6,
          d: 6.8 + this.rand() * 3.2,
          tiers: this.rand() > 0.62 ? 2 : 1,
          hasRoof: true,
          hasVeranda: true,
          hasSlidingDoors: this.rand() > 0.55,
          lanterns: true,
          name: `Atrium Pavilion ${li + 1}-${i + 1}`,
        });

        pav.position.set(x, y + (this.rand() - 0.5) * 3.2, z);
        // Face inward toward the central abyss
        pav.lookAt(0, pav.position.y, 0);

        this.root.add(pav);

        const radialDir = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
        this._registerShiftable(pav, {
          slideAxis: i % 2 === 0 ? new THREE.Vector3(0, 1, 0) : radialDir,
          slideRange: 6.5,
          canFlip: this.rand() > 0.72,
          vortexOffset: radialDir.clone().multiplyScalar(8).add(new THREE.Vector3(0, (i - 4) * 2.2, 0)),
          invertedOffset: new THREE.Vector3(0, -y * 0.55, 0),
          sanctuaryOffset: radialDir.clone().multiplyScalar(10),
          driftAmp: 0.22,
        });
      }
    });
  }

  /**
   * Iconic UPSIDE-DOWN hanging pagodas and inverted tatami halls descending
   * from the infinite ceiling above!
   */
  _buildInvertedCeilingPagodas() {
    const invertedCoords = [
      [-14, 34, -14, 2],
      [15, 38, -12, 2],
      [-16, 40, 15, 2],
      [14, 32, 16, 1],
      [0, 44, -22, 2],
      [0, 46, 22, 2],
      [-26, 26, 0, 1],
      [26, 28, 0, 1],
      [0, 56, 0, 3], // Monumental central upside-down pagoda hanging directly overhead!
      [-32, 52, -32, 2],
      [32, 52, 32, 2],
      [-32, 52, 32, 2],
      [32, 52, -32, 2],
    ];

    invertedCoords.forEach(([x, y, z, tiers], idx) => {
      const pav = this._createPavilion({
        w: idx === 8 ? 11.5 : 8.2 + this.rand() * 2.4,
        h: 4.8,
        d: idx === 8 ? 11.5 : 8.2 + this.rand() * 2.4,
        tiers,
        hasRoof: true,
        hasVeranda: true,
        shojiVariantIdx: idx % 3,
        lanterns: true,
        name: `Inverted Pagoda ${idx + 1}`,
      });

      pav.position.set(x, y, z);
      // Completely upside-down!
      pav.rotation.z = Math.PI;
      pav.rotation.y = (idx * Math.PI) / 4;

      this.root.add(pav);

      this._registerShiftable(pav, {
        slideAxis: new THREE.Vector3(0, 1, 0),
        slideRange: 9.0,
        vortexOffset: new THREE.Vector3(x * 0.25, -6, z * 0.25),
        invertedOffset: new THREE.Vector3(0, -14, 0),
        sanctuaryOffset: new THREE.Vector3(x * 0.3, 8, z * 0.3),
        driftAmp: 0.32,
      });
    });
  }

  /**
   * Escher-esque SIDEWAYS gravity rooms mounted vertically at ±90° along the chasm walls!
   */
  _buildSidewaysGravityWalls() {
    const wallSpecs = [
      // Left chasm wall (floors facing +X)
      { x: -34, y: 6, z: -8, rotZ: -Math.PI / 2, rotY: 0 },
      { x: -34, y: -12, z: 10, rotZ: -Math.PI / 2, rotY: 0 },
      { x: -36, y: 20, z: 16, rotZ: -Math.PI / 2, rotY: 0 },
      // Right chasm wall (floors facing -X)
      { x: 34, y: 8, z: 8, rotZ: Math.PI / 2, rotY: 0 },
      { x: 34, y: -14, z: -10, rotZ: Math.PI / 2, rotY: 0 },
      { x: 36, y: 22, z: -16, rotZ: Math.PI / 2, rotY: 0 },
      // Deep front/back vertical gravity chambers (floors facing ±Z)
      { x: -12, y: 14, z: -36, rotX: Math.PI / 2, rotY: 0 },
      { x: 14, y: -12, z: -36, rotX: Math.PI / 2, rotY: 0 },
      { x: -14, y: -10, z: 36, rotX: -Math.PI / 2, rotY: 0 },
      { x: 12, y: 16, z: 36, rotX: -Math.PI / 2, rotY: 0 },
    ];

    wallSpecs.forEach((s, idx) => {
      const pav = this._createPavilion({
        w: 8.4,
        h: 4.5,
        d: 8.4,
        tiers: 1,
        hasRoof: true,
        hasVeranda: true,
        hasSlidingDoors: true,
        lanterns: true,
        name: `Gravity-Defying Chamber ${idx + 1}`,
      });
      pav.position.set(s.x, s.y, s.z);
      if (s.rotZ) pav.rotation.z = s.rotZ;
      if (s.rotX) pav.rotation.x = s.rotX;
      if (s.rotY) pav.rotation.y = s.rotY;

      this.root.add(pav);

      this._registerShiftable(pav, {
        slideAxis: new THREE.Vector3(0, 1, 0),
        slideRange: 8.5,
        canFlip: true,
        vortexOffset: new THREE.Vector3(s.x * 0.18, (idx % 2 === 0 ? 1 : -1) * 7, s.z * 0.18),
        invertedOffset: new THREE.Vector3(0, -s.y * 0.6, 0),
        sanctuaryOffset: new THREE.Vector3(s.x * 0.25, 0, s.z * 0.25),
        driftAmp: 0.2,
      });
    });
  }

  /**
   * Interlocking upright, upside-down, and diagonal staircases + wooden bridges
   * cutting dramatically through the Infinity Castle atrium!
   */
  _buildGrandStaircasesAndBridges() {
    const stairSpecs = [
      // Grand foreground & midground crossing stairs
      { pos: [-11, 2, 13], rot: [0, 0.65, 0], steps: 18 },
      { pos: [12, -8, -11], rot: [0, -2.35, 0], steps: 18 },
      { pos: [13, 12, 11], rot: [0, -0.78, Math.PI], steps: 16 }, // Upside-down stair!
      { pos: [-14, 16, -12], rot: [0, 2.35, Math.PI], steps: 16 }, // Upside-down stair!
      { pos: [0, -16, 17], rot: [0, Math.PI / 2, 0], steps: 20 },
      { pos: [0, 20, -18], rot: [0, -Math.PI / 2, Math.PI], steps: 20 },
      // Sideways Escher staircases climbing vertically!
      { pos: [-23, 0, 2], rot: [0, 0, -Math.PI / 2], steps: 16 },
      { pos: [23, 2, -2], rot: [0, Math.PI, Math.PI / 2], steps: 16 },
      // Lower & upper abyss criss-cross stairs
      { pos: [-16, -26, -8], rot: [0, 0.4, 0], steps: 18 },
      { pos: [16, -28, 12], rot: [0, -2.7, Math.PI], steps: 18 },
      { pos: [-18, 28, 8], rot: [0, -0.45, Math.PI], steps: 18 },
      { pos: [18, 26, -14], rot: [0, 2.6, 0], steps: 18 },
    ];

    stairSpecs.forEach((st, idx) => {
      const stair = this._createStaircase({ steps: st.steps, width: 3.4, lanterns: true });
      stair.position.set(...st.pos);
      stair.rotation.set(...st.rot);
      this.root.add(stair);

      this._registerShiftable(stair, {
        slideAxis: idx % 2 === 0 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0),
        slideRange: 7.0,
        canFlip: idx % 3 === 0,
        vortexOffset: new THREE.Vector3(st.pos[0] * 0.25, (idx % 2 === 0 ? 5 : -5), st.pos[2] * 0.25),
        invertedOffset: new THREE.Vector3(0, -st.pos[1] * 0.45, 0),
        sanctuaryOffset: new THREE.Vector3(st.pos[0] * 0.35, 3, st.pos[2] * 0.35),
        driftAmp: 0.16,
      });
    });

    // Bridges spanning across the chasm
    const bridgeSpecs = [
      { pos: [0, -11, -19], rotY: 0, len: 34, covered: true },
      { pos: [0, 14, 21], rotY: 0, len: 36, covered: false },
      { pos: [-21, -5, 0], rotY: Math.PI / 2, len: 34, covered: false },
      { pos: [21, 9, 0], rotY: Math.PI / 2, len: 34, covered: true },
      { pos: [0, 28, 0], rotY: Math.PI / 4, len: 42, covered: false, upsideDown: true },
      { pos: [0, -24, 0], rotY: -Math.PI / 4, len: 42, covered: false },
    ];

    bridgeSpecs.forEach((b, idx) => {
      const bridge = this._createBridge({ length: b.len, width: 3.6, covered: b.covered });
      bridge.position.set(...b.pos);
      bridge.rotation.y = b.rotY;
      if (b.upsideDown) bridge.rotation.z = Math.PI;
      this.root.add(bridge);

      this._registerShiftable(bridge, {
        slideAxis: new THREE.Vector3(0, 1, 0),
        slideRange: 6.0,
        vortexOffset: new THREE.Vector3(0, (idx % 2 === 0 ? 6 : -6), 0),
        invertedOffset: new THREE.Vector3(0, -b.pos[1] * 0.4, 0),
        sanctuaryOffset: new THREE.Vector3(0, b.pos[1] > 0 ? 7 : -7, 0),
        driftAmp: 0.14,
      });
    });
  }

  /**
   * Distant towering shoji cityscapes & bottomless pagoda wells extending deep into the fog
   * for genuine infinite architectural depth.
   */
  _buildDeepAbyssTowers() {
    const outerRingCount = 16;
    for (let i = 0; i < outerRingCount; i++) {
      const ang = (i / outerRingCount) * Math.PI * 2;
      const r = 52 + (i % 3) * 9;
      const x = Math.cos(ang) * r;
      const z = Math.sin(ang) * r;

      // Stack 3 multi-story shoji facades vertically
      for (const y of [-42, -6, 30]) {
        const pav = this._createPavilion({
          w: 11 + (i % 3) * 2.5,
          h: 6.2,
          d: 10,
          tiers: 2,
          hasRoof: true,
          hasVeranda: false,
          lanterns: false,
          shojiVariantIdx: (i + Math.abs(y)) % 4,
          name: `Outer Tower ${i + 1}`,
        });
        pav.position.set(x, y + (this.rand() - 0.5) * 6, z);
        pav.lookAt(0, pav.position.y, 0);
        if (y > 20 && i % 2 === 0) pav.rotation.z = Math.PI; // Inverted outer high towers!
        this.root.add(pav);
      }
    }

    // Deep bottomless abyss glow & descending pagoda spires below the sanctuary
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const pav = this._createPavilion({
        w: 9.5,
        h: 5.2,
        d: 9.5,
        tiers: 2,
        hasRoof: true,
        hasVeranda: true,
        lanterns: false,
        shojiVariantIdx: 0,
        name: `Abyss Spire ${i + 1}`,
      });
      pav.position.set(Math.cos(ang) * 16, -54 - (i % 2) * 8, Math.sin(ang) * 16);
      pav.rotation.y = ang;
      this.root.add(pav);
    }

    // Warm golden haze core far down in the infinite pit
    const pitGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.glowTex,
        color: 0xff7c24,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    pitGlow.position.set(0, -68, 0);
    pitGlow.scale.set(90, 90, 1);
    this.root.add(pitGlow);
  }

  /**
   * Suspended diagonal cables draped with warm swaying Japanese paper lanterns across the chasm.
   */
  _buildLanternGarlands() {
    const garlands = [
      [new THREE.Vector3(-28, 12, -22), new THREE.Vector3(28, 6, -18), 11],
      [new THREE.Vector3(-26, 4, 22), new THREE.Vector3(26, 14, 18), 11],
      [new THREE.Vector3(-22, -16, -24), new THREE.Vector3(22, -10, 24), 10],
      [new THREE.Vector3(24, 24, -20), new THREE.Vector3(-24, 18, 22), 10],
    ];

    garlands.forEach(([start, end, count]) => {
      const curvePoints = [];
      for (let i = 0; i <= count; i++) {
        const t = i / count;
        const p = new THREE.Vector3().lerpVectors(start, end, t);
        // Catenary sag
        p.y -= Math.sin(t * Math.PI) * 3.8;
        curvePoints.push(p);

        if (i > 0 && i < count) {
          const lantern = this._createLantern(0.95, i % 3 === 0);
          lantern.position.copy(p);
          lantern.position.y -= 0.45;
          this.root.add(lantern);
        }
      }
      const curve = new THREE.CatmullRomCurve3(curvePoints);
      const cordGeo = new THREE.TubeGeometry(curve, 24, 0.045, 5, false);
      const cordMesh = new THREE.Mesh(cordGeo, this.mats.woodBeam);
      this.root.add(cordMesh);
    });
  }

  /**
   * Diagonal translucent golden volumetric light shafts cutting across the chasm.
   */
  _buildVolumetricShafts() {
    const shaftSpecs = [
      { pos: [-8, 10, -6], rot: [0.18, 0.3, -0.34], scale: [18, 72, 1] },
      { pos: [12, 4, 8], rot: [-0.12, -0.5, -0.28], scale: [16, 68, 1] },
      { pos: [0, -8, -14], rot: [0.1, 0.85, -0.22], scale: [22, 78, 1] },
      { pos: [-16, -2, 14], rot: [-0.15, -1.1, 0.3], scale: [15, 65, 1] },
    ];

    shaftSpecs.forEach((s) => {
      const mat = new THREE.MeshBasicMaterial({
        map: this.shaftTex,
        color: 0xffb357,
        transparent: true,
        opacity: 0.14,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
      mesh.position.set(...s.pos);
      mesh.rotation.set(...s.rot);
      mesh.scale.set(...s.scale);
      this.root.add(mesh);
      this.lightShafts.push({ mesh, mat, baseRotY: s.rot[1] });
    });
  }

  /**
   * 1,350 glowing golden ember motes & warm floating lantern sparks.
   */
  _buildEmberParticles() {
    const count = 1350;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const speeds = new Float32Array(count);

    const cGold = new THREE.Color(0xffd27a);
    const cAmber = new THREE.Color(0xff842b);
    const cCrimson = new THREE.Color(0xff3e26);

    for (let i = 0; i < count; i++) {
      const r = 4 + Math.pow(this.rand(), 0.72) * 58;
      const theta = this.rand() * Math.PI * 2;
      positions[i * 3] = Math.cos(theta) * r;
      positions[i * 3 + 1] = (this.rand() - 0.5) * 105;
      positions[i * 3 + 2] = Math.sin(theta) * r;

      speeds[i] = 0.6 + this.rand() * 1.9;

      const pick = this.rand();
      const col = pick < 0.55 ? cGold : pick < 0.88 ? cAmber : cCrimson;
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.95,
      map: this.glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    this.embers = new THREE.Points(geo, mat);
    this.emberSpeeds = speeds;
    this.root.add(this.embers);
  }

  /**
   * Spawns a dramatic 3D expanding golden Biwa shockwave ring from the Sanctuary!
   */
  _spawnShockwave(origin = new THREE.Vector3(0, -1.2, 0)) {
    const mat = new THREE.MeshBasicMaterial({
      color: this.currentMood === 'crimson' ? 0xff4c29 : 0xffcb66,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.85, 64), mat);
    ring.position.copy(origin);
    ring.rotation.x = Math.PI / 2;
    this.root.add(ring);

    // Second vertical shockwave ring for 3D volumetric impact
    const ringV = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.5, 64), mat.clone());
    ringV.position.copy(origin);
    ringV.rotation.y = this.rand() * Math.PI;
    this.root.add(ringV);

    this.shockwaves.push({
      meshes: [ring, ringV],
      age: 0,
      maxAge: 1.45,
    });
  }

  /**
   * Triggers a real-time Biwa architectural shift!
   * Slides pavilions, rotates bridges/staircases, toggles sliding shoji doors, and fires a shockwave.
   */
  triggerBiwaShift(formation = null, origin = null) {
    if (formation) {
      this.currentFormation = formation;
    }
    this.shiftCount += 1;
    this.shiftPulse = 1.0;

    this._spawnShockwave(origin || new THREE.Vector3(0, -1.2, 0));

    // Rearrange shiftable modules based on formation + deterministic mechanical offset
    this.shiftables.forEach((item, idx) => {
      const target = item.basePos.clone();
      const rot = item.baseRot.clone();

      if (this.currentFormation === 'vortex') {
        target.add(item.vortexOffset);
        rot.y += 0.35 * (idx % 2 === 0 ? 1 : -1);
      } else if (this.currentFormation === 'inverted') {
        target.add(item.invertedOffset);
        if (item.canFlip) rot.z += Math.PI;
      } else if (this.currentFormation === 'sanctuary') {
        target.add(item.sanctuaryOffset);
      }

      // Add live mechanical Biwa shift displacement per strum
      const phaseShift = Math.sin(this.shiftCount * 1.7 + idx * 0.93);
      const slideDist = phaseShift * item.slideRange;
      target.addScaledVector(item.slideAxis, slideDist);

      if (item.canFlip && (idx + this.shiftCount) % 3 === 0) {
        rot.z += Math.PI / 2;
      }

      item.targetPos.copy(target);
      item.targetRot.copy(rot);
    });

    // Slide shoji doors open / closed dramatically
    this.slidingDoors.forEach((d, idx) => {
      d.targetOpen = (idx + this.shiftCount) % 2 === 0 ? 1 : 0;
    });

    return this.shiftCount;
  }

  /**
   * Applies lighting, fog, shoji glow, and atmosphere mood preset.
   */
  applyMood(moodKey, immediate = false) {
    const preset = MOOD_PRESETS[moodKey] || MOOD_PRESETS.amber;
    this.currentMood = moodKey;

    this.scene.background = new THREE.Color(preset.bgColor);
    if (!this.scene.fog) {
      this.scene.fog = new THREE.FogExp2(preset.fogColor, preset.fogDensity);
    } else {
      this.scene.fog.color.setHex(preset.fogColor);
      this.scene.fog.density = preset.fogDensity;
    }

    this.ambientLight.color.setHex(preset.ambientColor);
    this.ambientLight.intensity = preset.ambientIntensity;
    this.hemiLight.color.setHex(preset.hemiSky);
    this.hemiLight.groundColor.setHex(preset.hemiGround);
    this.hemiLight.intensity = preset.hemiIntensity;
    this.dirLight.color.setHex(preset.keyLightColor);
    this.dirLight.intensity = preset.keyLightIntensity * 0.65;
    this.abyssLight.color.setHex(preset.accentLightColor);
    this.abyssLight.intensity = preset.accentLightIntensity * 0.55;

    this.mats.shojiBright.emissive.setHex(preset.shojiTint);
    this.mats.shojiBright.emissiveIntensity = preset.shojiIntensity;
    this.mats.shojiWarm.emissive.setHex(preset.shojiTint);
    this.mats.shojiWarm.emissiveIntensity = preset.shojiIntensity * 0.82;
    this.mats.shojiSilhouette.emissive.setHex(preset.shojiTint);
    this.mats.shojiSilhouette.emissiveIntensity = preset.shojiIntensity * 0.85;
    this.mats.lanternPaper.emissive.setHex(preset.lanternColor);

    this.lightShafts.forEach((s) => {
      s.mat.color.setHex(preset.lanternColor);
      s.mat.opacity = preset.shaftOpacity;
    });

    return preset;
  }

  setFogDensity(density) {
    if (this.scene.fog) {
      this.scene.fog.density = density;
    }
  }

  /**
   * Per-frame animation loop.
   */
  update(elapsed, delta) {
    const dt = Math.min(delta, 0.05);

    // Decay Biwa pulse
    if (this.shiftPulse > 0) {
      this.shiftPulse = Math.max(0, this.shiftPulse - dt * 1.4);
    }

    // Smooth mechanical spring-snap interpolation for shifting chambers & stairs
    for (let i = 0; i < this.shiftables.length; i++) {
      const item = this.shiftables[i];
      const k = 1 - Math.exp(-item.speed * dt);
      const driftY = Math.sin(elapsed * 0.55 + item.driftPhase) * item.driftAmp;

      item.mesh.position.x = THREE.MathUtils.lerp(item.mesh.position.x, item.targetPos.x, k);
      item.mesh.position.y = THREE.MathUtils.lerp(
        item.mesh.position.y,
        item.targetPos.y + driftY,
        k
      );
      item.mesh.position.z = THREE.MathUtils.lerp(item.mesh.position.z, item.targetPos.z, k);

      item.mesh.rotation.x = THREE.MathUtils.lerp(item.mesh.rotation.x, item.targetRot.x, k);
      item.mesh.rotation.y = THREE.MathUtils.lerp(item.mesh.rotation.y, item.targetRot.y, k);
      item.mesh.rotation.z = THREE.MathUtils.lerp(item.mesh.rotation.z, item.targetRot.z, k);
    }

    // Animate sliding shoji doors
    for (let i = 0; i < this.slidingDoors.length; i++) {
      const d = this.slidingDoors[i];
      d.openAmount = THREE.MathUtils.lerp(d.openAmount, d.targetOpen, 1 - Math.exp(-4.5 * dt));
      d.left.position.x = -d.closedX - d.openAmount * d.openOffset;
      d.right.position.x = d.closedX + d.openAmount * d.openOffset;
    }

    // Subtle lantern breeze sway
    for (let i = 0; i < this.swayingLanterns.length; i++) {
      const l = this.swayingLanterns[i];
      l.mesh.rotation.z = Math.sin(elapsed * l.speed + l.phase) * l.amp;
      l.mesh.rotation.x = Math.cos(elapsed * l.speed * 0.7 + l.phase) * l.amp * 0.6;
    }

    // Warm candlelight flicker on hub lights + Biwa surge
    for (let i = 0; i < this.hubLights.length; i++) {
      const h = this.hubLights[i];
      const flicker = 0.92 + Math.sin(elapsed * 3.1 + h.phase) * 0.06 + Math.sin(elapsed * 7.3 + h.phase) * 0.03;
      h.light.intensity = h.baseIntensity * flicker + this.shiftPulse * 2.2;
    }

    // Animate Nakime's floating Biwa resonance rings
    this.biwaRings.forEach((ring, idx) => {
      ring.rotation.z = elapsed * (0.28 + idx * 0.14) * (idx % 2 === 0 ? 1 : -1);
      const pulseScale = 1 + this.shiftPulse * (0.25 + idx * 0.12);
      ring.scale.setScalar(pulseScale);
    });

    // Update Demon Slayer & Upper Moon 3D character showdown animations & Breathing VFX
    if (this.showdown) {
      this.showdown.update(elapsed, dt);
    }

    // Update expanding Biwa shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.age += dt;
      const t = sw.age / sw.maxAge;
      if (t >= 1) {
        sw.meshes.forEach((m) => {
          this.root.remove(m);
          m.geometry.dispose();
          m.material.dispose();
        });
        this.shockwaves.splice(i, 1);
      } else {
        const easeOut = 1 - Math.pow(1 - t, 3);
        const s = 1 + easeOut * 34;
        sw.meshes.forEach((m) => {
          m.scale.setScalar(s);
          m.material.opacity = (1 - t) * 0.82;
        });
      }
    }

    // Subtle volumetric light shaft breathing
    this.lightShafts.forEach((s, idx) => {
      s.mesh.rotation.y = s.baseRotY + Math.sin(elapsed * 0.18 + idx) * 0.06;
    });

    // Rising & swirling golden ember motes
    if (this.embers) {
      const pos = this.embers.geometry.attributes.position;
      const arr = pos.array;
      for (let i = 0; i < this.emberSpeeds.length; i++) {
        const idx3 = i * 3;
        arr[idx3 + 1] += this.emberSpeeds[i] * dt * (1 + this.shiftPulse * 2.5);
        arr[idx3] += Math.sin(elapsed * 0.6 + i) * 0.012;
        arr[idx3 + 2] += Math.cos(elapsed * 0.5 + i) * 0.012;
        if (arr[idx3 + 1] > 54) {
          arr[idx3 + 1] = -54;
        }
      }
      pos.needsUpdate = true;
    }
  }
}
