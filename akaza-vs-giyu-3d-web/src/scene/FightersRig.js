import * as THREE from 'three';
import {
  createAkazaFaceTexture,
  createAkazaBodyTexture,
  createGiyuFaceTexture,
  createGiyuHaoriTexture,
  createTanjiroFaceTexture,
  createTanjiroHaoriTexture,
  createCompassNeedleHDTexture,
} from './BattleTextures.js';

export const FIGHT_DURATION = 106; // 1:46 exact interactive choreography runtime!

export const FIGHT_CHAPTERS = [
  {
    id: 0,
    start: 0,
    end: 26,
    timeLabel: '0:00',
    kanji: '破壊殺・羅針',
    title: 'Destructive Death: Compass Needle',
    subtitle: 'Akaza locks into his Soryu martial arts stance as the 12-point glowing snowflake sigil blooms across the hall.',
  },
  {
    id: 1,
    start: 26,
    end: 54,
    timeLabel: '0:26',
    kanji: '水の呼吸・凪 vs 空式',
    title: 'Water Hashira Giyu vs Air Type Barrage',
    subtitle: 'Akaza fires rapid shockwave punches across the room while Giyu deflects them with Eleventh Form: Dead Calm.',
  },
  {
    id: 2,
    start: 54,
    end: 82,
    timeLabel: '0:54',
    kanji: 'ヒノカミ神楽 × 生生流転',
    title: 'Sun Breathing & Water Dragon Dual Assault',
    subtitle: 'Tanjiro leaps with blazing Hinokami Kagura flames alongside Giyu’s surging Constant Flux water dragon!',
  },
  {
    id: 3,
    start: 82,
    end: 106,
    timeLabel: '1:22',
    kanji: '破壊殺・乱式 最終激突',
    title: 'Destructive Death: Disorder — Climax Impact',
    subtitle: 'Freeze-frame the peak three-way clash and orbit 360° around every blade, flame, water wave, and shockwave fist!',
  },
];

export const FIGHTER_INTEL = {
  akaza: {
    id: 'akaza',
    name: 'Akaza',
    jp: '上弦ノ参・猗窩座',
    role: 'Upper Moon Three · Soryu Martial Artist',
    accent: '#5ce0ff',
    technique: 'Destructive Death: Compass Needle & Air Type',
    desc: 'Pale ash-ivory skin marked with dark-navy Soryu criminal stripes, radiant golden Upper Three eyes with vivid crimson eyelashes, and a 12-point snowflake light compass that reads every fighting spirit.',
  },
  giyu: {
    id: 'giyu',
    name: 'Giyu Tomioka',
    jp: '水柱・冨岡 義勇',
    role: 'Water Hashira · Demon Slayer Corps',
    accent: '#48b8ff',
    technique: 'Water Breathing — Eleventh Form: Dead Calm & Constant Flux',
    desc: 'Wielding an azure Nichirin katana in his signature split burgundy and kikkō geometric haori, Giyu slices Akaza’s supersonic shockwaves with absolute calm before unleashing a coiled Water Dragon.',
  },
  tanjiro: {
    id: 'tanjiro',
    name: 'Tanjiro Kamado',
    jp: '竈門 炭治郎',
    role: 'Sun Breathing Vanguard · Awakened Slayer Mark',
    accent: '#ff7a33',
    technique: 'Hinokami Kagura — Solar Halo Dragon Head Dance',
    desc: 'With his forehead Slayer Mark awakened and green-black Ichimatsu haori billowing, Tanjiro tears through the midnight mist with blazing crimson-gold Sun Breathing flame arcs.',
  },
  clash: {
    id: 'clash',
    name: 'Full 3-Way Clash',
    jp: '無限城・三つ巴の激闘',
    role: 'Akaza vs Giyu Tomioka & Tanjiro Kamado',
    accent: '#f5c76e',
    technique: 'Compass Needle × Water Breathing × Hinokami Kagura',
    desc: 'Orbit freely in 360°, scroll to zoom right up to any fighter’s face or blade, slow down to 0.15× Bullet-Time, or press Space to freeze-frame the exact moment of impact!',
  },
};

function makeRibbon(points, radius, color, opacity = 0.88) {
  const curve = new THREE.CatmullRomCurve3(points);
  const mesh = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 48, radius, 8, false),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  return mesh;
}

function createArticulatedLimb(upperMat, lowerMat, handMat, upperLen = 0.48, lowerLen = 0.46) {
  const shoulder = new THREE.Group();
  const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.1, upperLen, 12), upperMat);
  upper.position.y = -upperLen / 2;
  shoulder.add(upper);

  const elbow = new THREE.Group();
  elbow.position.y = -upperLen;
  const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.08, lowerLen, 12), lowerMat);
  lower.position.y = -lowerLen / 2;
  elbow.add(lower);

  const hand = new THREE.Group();
  hand.position.y = -lowerLen - 0.06;
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.16, 0.06), handMat);
  hand.add(palm);
  elbow.add(hand);

  shoulder.add(elbow);
  return { shoulder, elbow, hand };
}

function createKatana(bladeColor, emissiveColor, guardColor) {
  const g = new THREE.Group();
  const hilt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 0.56, 8),
    new THREE.MeshStandardMaterial({ color: 0x1a1214, roughness: 0.7 })
  );
  hilt.position.y = -0.26;
  g.add(hilt);

  const guard = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.13, 0.04, 12),
    new THREE.MeshStandardMaterial({ color: guardColor, metalness: 0.8, roughness: 0.25 })
  );
  g.add(guard);

  const blade = new THREE.Mesh(
    new THREE.BoxGeometry(0.068, 2.25, 0.018),
    new THREE.MeshStandardMaterial({
      color: bladeColor,
      emissive: emissiveColor,
      emissiveIntensity: 1.25,
      metalness: 0.85,
      roughness: 0.18,
    })
  );
  blade.position.y = 1.12;
  g.add(blade);
  return g;
}

/**
 * Builds ultra-detailed articulated 3D fighters (Akaza, Giyu Tomioka, Tanjiro Kamado)
 * and evaluates their exact animated choreography at any timeline second `t` (0..106s).
 */
export class AkazaVsGiyuChoreography {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.scene.add(this.root);

    this.interactiveFighters = [];
    this.airShockwaves = [];
    this.clashIntensity = 0;

    this._buildAkaza();
    this._buildGiyu();
    this._buildTanjiro();
    this._buildSharedClashVFX();

    // Start right around the iconic 0:19 screenshot pose!
    this.evaluateAtTime(19.0);
  }

  _addHairSpikes(head, baseCol, tipCol, count = 18, len = 0.36) {
    const baseMat = new THREE.MeshStandardMaterial({ color: baseCol, roughness: 0.58 });
    const tipMat = new THREE.MeshStandardMaterial({ color: tipCol, roughness: 0.52 });

    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.355, 18, 16, 0, Math.PI * 2, 0, Math.PI * 0.6),
      baseMat
    );
    cap.position.y = 0.04;
    head.add(cap);

    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const front = Math.cos(a) > 0.45;
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(0.115, front ? len * 0.72 : len, 7),
        i % 2 === 0 ? tipMat : baseMat
      );
      cone.position.set(Math.sin(a) * 0.3, front ? 0.16 : 0.1 + (i % 3) * 0.06, Math.cos(a) * 0.29);
      cone.rotation.z = -Math.sin(a) * 1.05;
      cone.rotation.x = Math.cos(a) * (front ? 0.85 : 1.02);
      head.add(cone);
    }
  }

  // =========================================================================
  // 1. AKAZA (UPPER MOON THREE) — EXACT SCREENSHOT SORYU DETAILS & COMPASS!
  // =========================================================================
  _buildAkaza() {
    const g = new THREE.Group();
    g.userData = { interactive: true, fighterId: 'akaza' };

    const faceTex = createAkazaFaceTexture();
    const bodyTex = createAkazaBodyTexture();
    const compassTex = createCompassNeedleHDTexture();

    const bodyMat = new THREE.MeshStandardMaterial({ map: bodyTex, roughness: 0.52 });
    const handTattooMat = new THREE.MeshStandardMaterial({ color: 0x1b2242, roughness: 0.5 }); // Iconic dark-blue tattooed martial arts fingers/hands!
    const vestMat = new THREE.MeshStandardMaterial({ color: 0xb82b56, roughness: 0.62, side: THREE.DoubleSide });
    const pantMat = new THREE.MeshStandardMaterial({ color: 0xebeef5, roughness: 0.75 });
    const obiMat = new THREE.MeshStandardMaterial({ color: 0x1d3478, roughness: 0.6 });

    // Wide martial-arts stance white baggy trousers
    const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 1.22, 12), pantMat);
    leftLeg.position.set(-0.34, 0.64, 0.12);
    leftLeg.rotation.z = 0.16;
    leftLeg.rotation.x = -0.14;
    const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 1.22, 12), pantMat);
    rightLeg.position.set(0.34, 0.64, -0.14);
    rightLeg.rotation.z = -0.16;
    rightLeg.rotation.x = 0.14;
    g.add(leftLeg, rightLeg);

    // Articulated Upper Torso
    const torso = new THREE.Group();
    torso.position.y = 1.68;

    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.29, 0.96, 16), bodyMat);
    torso.add(chest);

    const obi = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.33, 0.19, 14), obiMat);
    obi.position.y = -0.4;
    torso.add(obi);

    // Iconic Open Crimson-Pink Short Sleeveless Vest (shows tattooed bare chest like screenshot!)
    const vestBack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.41, 0.39, 0.78, 14, 1, true, Math.PI * 0.65, Math.PI * 1.7),
      vestMat
    );
    vestBack.position.y = 0.08;
    torso.add(vestBack);

    for (const side of [-1, 1]) {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.78, 0.08), vestMat);
      strap.position.set(side * 0.25, 0.08, 0.31);
      strap.rotation.y = side * 0.28;
      torso.add(strap);
    }

    // Articulated Muscular Tattooed Arms (dark-blue Soryu fingers & palm strikes!)
    const rightArm = createArticulatedLimb(bodyMat, bodyMat, handTattooMat, 0.5, 0.48);
    rightArm.shoulder.position.set(0.46, 0.36, 0);
    const leftArm = createArticulatedLimb(bodyMat, bodyMat, handTattooMat, 0.5, 0.48);
    leftArm.shoulder.position.set(-0.46, 0.36, 0);
    torso.add(rightArm.shoulder, leftArm.shoulder);

    // Glowing icy-cyan shockwave rings on Akaza's fists
    const fistRingMat = new THREE.MeshBasicMaterial({
      color: 0x70e4ff,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    });
    const rFistAura = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.035, 8, 24), fistRingMat);
    rFistAura.rotation.x = Math.PI / 2;
    rightArm.hand.add(rFistAura);
    const lFistAura = rFistAura.clone();
    leftArm.hand.add(lFistAura);

    // Neck & High-Res Akaza Head (Exact Screenshot Tattooed Face & Golden Eyes!)
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.145, 0.24, 12), bodyMat);
    neck.position.y = 0.56;
    torso.add(neck);

    const head = new THREE.Group();
    head.position.y = 0.86;
    const headMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 24, 20),
      new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.48 })
    );
    headMesh.rotation.y = -Math.PI / 2;
    head.add(headMesh);

    // Spiky crimson-magenta hair matching screenshot!
    this._addHairSpikes(head, 0xa82644, 0xd4385c, 20, 0.36);
    torso.add(head);

    g.add(torso);

    // GIANT 1024x1024 DESTRUCTIVE DEATH: COMPASS NEEDLE (破壊殺・羅針) FLOOR SIGIL!
    const compassMat = new THREE.MeshBasicMaterial({
      map: compassTex,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const compass = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 10.5), compassMat);
    compass.rotation.x = -Math.PI / 2;
    compass.position.y = 0.09;
    g.add(compass);

    // Akaza cyan aura point light
    const akazaLight = new THREE.PointLight(0x4dd2ff, 3.2, 14, 1.5);
    akazaLight.position.set(0, 1.8, 1.2);
    g.add(akazaLight);

    g.scale.setScalar(1.12);
    this.root.add(g);
    this.interactiveFighters.push(g);

    this.akaza = {
      root: g,
      torso,
      head,
      leftArm,
      rightArm,
      compass,
      rFistAura,
      lFistAura,
      light: akazaLight,
    };
  }

  // =========================================================================
  // 2. GIYU TOMIOKA (WATER HASHIRA) — DEAD CALM & CONSTANT FLUX WATER DRAGON!
  // =========================================================================
  _buildGiyu() {
    const g = new THREE.Group();
    g.userData = { interactive: true, fighterId: 'giyu' };

    const faceTex = createGiyuFaceTexture();
    const haoriTex = createGiyuHaoriTexture();

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf2d5be, roughness: 0.56 });
    const uniMat = new THREE.MeshStandardMaterial({ color: 0x151822, roughness: 0.76 });
    const haoriMat = new THREE.MeshStandardMaterial({
      map: haoriTex,
      roughness: 0.68,
      side: THREE.DoubleSide,
    });
    const beltMat = new THREE.MeshStandardMaterial({ color: 0xf2eee8, roughness: 0.6 });

    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 1.2, 12), uniMat);
      leg.position.set(side * 0.28, 0.62, side * 0.08);
      leg.rotation.z = side * -0.1;
      g.add(leg);
    }

    const torso = new THREE.Group();
    torso.position.y = 1.66;
    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.28, 0.94, 14), uniMat);
    torso.add(chest);

    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.16, 14), beltMat);
    belt.position.y = -0.38;
    torso.add(belt);

    // Split Burgundy / Kikkō Flowing Haori
    const haoriBack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.39, 0.58, 1.24, 14, 1, true, Math.PI * 0.7, Math.PI * 1.6),
      haoriMat
    );
    haoriBack.position.y = -0.12;
    torso.add(haoriBack);

    const rightArm = createArticulatedLimb(haoriMat, uniMat, skinMat, 0.48, 0.44);
    rightArm.shoulder.position.set(0.43, 0.34, 0);
    const leftArm = createArticulatedLimb(haoriMat, uniMat, skinMat, 0.48, 0.44);
    leftArm.shoulder.position.set(-0.43, 0.34, 0);
    torso.add(rightArm.shoulder, leftArm.shoulder);

    // Azure Nichirin Katana
    const sword = createKatana(0x2e82d8, 0x2ca8ff, 0x2b2420);
    sword.rotation.x = Math.PI * 0.48;
    rightArm.hand.add(sword);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.135, 0.22, 10), skinMat);
    neck.position.y = 0.54;
    torso.add(neck);

    const head = new THREE.Group();
    head.position.y = 0.84;
    const headMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.33, 24, 20),
      new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.52 })
    );
    headMesh.rotation.y = -Math.PI / 2;
    head.add(headMesh);
    this._addHairSpikes(head, 0x0e1118, 0x161d2e, 18, 0.42);
    torso.add(head);
    g.add(torso);

    // WATER BREATHING VFX 1: Eleventh Form — Dead Calm Defensive Ripple Dome
    const deadCalmDome = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.62),
      new THREE.MeshBasicMaterial({
        color: 0x3eb8ff,
        wireframe: true,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending,
      })
    );
    deadCalmDome.position.y = 0.2;
    g.add(deadCalmDome);

    // WATER BREATHING VFX 2: Tenth Form — Constant Flux Coiling 3D Water Dragon!
    const waterDragon = new THREE.Group();
    const wPts1 = [];
    const wPts2 = [];
    for (let i = 0; i <= 32; i++) {
      const t = i / 32;
      const a = t * Math.PI * 2.8;
      wPts1.push(new THREE.Vector3(Math.cos(a) * (1.4 + t * 0.9), 0.5 + t * 2.4, Math.sin(a) * (1.4 + t * 0.9)));
      wPts2.push(new THREE.Vector3(Math.cos(a + 0.18) * (1.3 + t * 0.85), 0.65 + t * 2.35, Math.sin(a + 0.18) * (1.3 + t * 0.85)));
    }
    waterDragon.add(makeRibbon(wPts1, 0.14, 0x269eff, 0.88));
    waterDragon.add(makeRibbon(wPts2, 0.065, 0xd4f4ff, 0.95));
    g.add(waterDragon);

    const giyuLight = new THREE.PointLight(0x3ab4ff, 2.8, 12, 1.5);
    giyuLight.position.set(0, 1.8, 0.9);
    g.add(giyuLight);

    g.scale.setScalar(1.08);
    this.root.add(g);
    this.interactiveFighters.push(g);

    this.giyu = {
      root: g,
      torso,
      head,
      leftArm,
      rightArm,
      deadCalmDome,
      waterDragon,
      light: giyuLight,
    };
  }

  // =========================================================================
  // 3. TANJIRO KAMADO — AWAKENED SLAYER MARK & HINOKAMI KAGURA SUN FLAMES!
  // =========================================================================
  _buildTanjiro() {
    const g = new THREE.Group();
    g.userData = { interactive: true, fighterId: 'tanjiro' };

    const faceTex = createTanjiroFaceTexture();
    const haoriTex = createTanjiroHaoriTexture();

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf5d4bc, roughness: 0.56 });
    const uniMat = new THREE.MeshStandardMaterial({ color: 0x161418, roughness: 0.78 });
    const haoriMat = new THREE.MeshStandardMaterial({
      map: haoriTex,
      roughness: 0.68,
      side: THREE.DoubleSide,
    });
    const beltMat = new THREE.MeshStandardMaterial({ color: 0xf4f0e8, roughness: 0.6 });

    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.27, 1.15, 12), uniMat);
      leg.position.set(side * 0.28, 0.6, side * -0.08);
      leg.rotation.z = side * -0.12;
      g.add(leg);
    }

    const torso = new THREE.Group();
    torso.position.y = 1.62;
    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.27, 0.92, 14), uniMat);
    torso.add(chest);

    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.15, 14), beltMat);
    belt.position.y = -0.36;
    torso.add(belt);

    const haoriBack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.58, 1.2, 14, 1, true, Math.PI * 0.7, Math.PI * 1.6),
      haoriMat
    );
    haoriBack.position.y = -0.12;
    torso.add(haoriBack);

    const rightArm = createArticulatedLimb(haoriMat, uniMat, skinMat, 0.46, 0.42);
    rightArm.shoulder.position.set(0.42, 0.34, 0);
    const leftArm = createArticulatedLimb(haoriMat, uniMat, skinMat, 0.46, 0.42);
    leftArm.shoulder.position.set(-0.42, 0.34, 0);
    torso.add(rightArm.shoulder, leftArm.shoulder);

    // Jet-black Nichirin blade glowing crimson-orange with Sun Breathing!
    const sword = createKatana(0x141418, 0xff4c1a, 0x221b18);
    sword.rotation.x = Math.PI * 0.48;
    rightArm.hand.add(sword);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.22, 10), skinMat);
    neck.position.y = 0.52;
    torso.add(neck);

    const head = new THREE.Group();
    head.position.y = 0.82;
    const headMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.33, 24, 20),
      new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.52 })
    );
    headMesh.rotation.y = -Math.PI / 2;
    head.add(headMesh);
    this._addHairSpikes(head, 0x1b0b0e, 0x7c1826, 18, 0.38);

    // Iconic Hanafuda Earrings
    const earMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xff5a2c,
      emissiveIntensity: 0.45,
    });
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.24, 0.11), earMat);
      ear.position.set(side * 0.36, -0.08, 0.04);
      head.add(ear);
    }

    torso.add(head);
    g.add(torso);

    // HINOKAMI KAGURA (SUN BREATHING): Blazing Solar Flame Dragon Slash Arc!
    const sunFlames = new THREE.Group();
    const fPts1 = [];
    const fPts2 = [];
    for (let i = 0; i <= 30; i++) {
      const t = i / 30;
      const a = -0.9 + t * Math.PI * 2.1;
      fPts1.push(new THREE.Vector3(Math.cos(a) * 1.95, 1.35 + Math.sin(a * 1.3) * 0.95, Math.sin(a) * 1.55));
      fPts2.push(new THREE.Vector3(Math.cos(a) * 1.72, 1.48 + Math.sin(a * 1.3) * 0.8, Math.sin(a) * 1.35));
    }
    sunFlames.add(makeRibbon(fPts1, 0.14, 0xff5414, 0.92));
    sunFlames.add(makeRibbon(fPts2, 0.075, 0xffe478, 0.96));
    g.add(sunFlames);

    const tanjiroLight = new THREE.PointLight(0xff6b22, 3.0, 12, 1.5);
    tanjiroLight.position.set(0, 1.8, 0.9);
    g.add(tanjiroLight);

    g.scale.setScalar(1.04);
    this.root.add(g);
    this.interactiveFighters.push(g);

    this.tanjiro = {
      root: g,
      torso,
      head,
      leftArm,
      rightArm,
      sunFlames,
      light: tanjiroLight,
    };
  }

  /**
   * Akaza's flying cyan Air-Type shockwave rings & central golden-cyan impact core.
   */
  _buildSharedClashVFX() {
    for (let i = 0; i < 6; i++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.95 + i * 0.22, 0.055, 10, 40),
        new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? 0x66e0ff : 0xc4f6ff,
          transparent: true,
          opacity: 0.0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      this.root.add(ring);
      this.airShockwaves.push(ring);
    }

    // Peak clash energy flare orb between blades & fists
    this.impactCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 16, 16),
      new THREE.MeshBasicMaterial({
        color: 0xffdf99,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
      })
    );
    this.root.add(this.impactCore);
  }

  /**
   * Deterministically poses ALL 3 fighters, limbs, blades, Compass Needle,
   * Water Dragon, Solar Flames, and Air-Type Shockwaves for any fight timestamp `t` (0..106s)!
   */
  evaluateAtTime(t) {
    const clampedT = ((t % FIGHT_DURATION) + FIGHT_DURATION) % FIGHT_DURATION;

    // Continuous smooth breathing & rotation base
    this.akaza.compass.rotation.z = clampedT * 0.55;
    this.akaza.rFistAura.rotation.z = clampedT * 4.0;
    this.akaza.lFistAura.rotation.z = -clampedT * 4.0;

    if (clampedT < 26) {
      // ============================================================
      // PHASE 1 (0:00–0:26): SORYU STANCE & COMPASS NEEDLE DEPLOY!
      // At t = 19s, matches exact uploaded screenshot pose!
      // ============================================================
      const p = clampedT / 26;
      const compassScale = Math.min(1.0, 0.25 + p * 1.15);
      this.akaza.compass.scale.setScalar(compassScale);
      this.akaza.compass.material.opacity = 0.95;

      // Akaza center-stage facing camera (+Z) in iconic screenshot Soryu martial arts pose!
      this.akaza.root.position.set(0, 0, -2.4);
      this.akaza.root.rotation.set(0, 0, 0);
      this.akaza.torso.rotation.set(0.08, -0.18, 0);
      this.akaza.head.rotation.set(-0.04, 0.16, 0.04);

      // Right open hand thrust forward toward viewer, left fist poised at chest (EXACT screenshot!)
      this.akaza.rightArm.shoulder.rotation.set(-1.35 + Math.sin(clampedT * 2.2) * 0.05, 0.12, -0.12);
      this.akaza.rightArm.elbow.rotation.set(-0.45, 0, 0);
      this.akaza.leftArm.shoulder.rotation.set(-0.95, -0.22, 0.55);
      this.akaza.leftArm.elbow.rotation.set(-1.25, 0, 0);

      // Giyu & Tanjiro poised directly opposite Akaza ready to charge!
      this.giyu.root.position.set(-3.8, 0, 4.4);
      this.giyu.root.rotation.set(0, Math.PI - 0.55, 0);
      this.giyu.torso.rotation.set(0.1, 0.2, 0);
      this.giyu.rightArm.shoulder.rotation.set(-0.9, 0.15, -0.25);
      this.giyu.rightArm.elbow.rotation.set(-0.25, 0, 0);
      this.giyu.leftArm.shoulder.rotation.set(-0.7, -0.3, 0.35);
      this.giyu.deadCalmDome.visible = true;
      this.giyu.deadCalmDome.material.opacity = 0.18 + Math.sin(clampedT * 3) * 0.06;
      this.giyu.waterDragon.rotation.y = clampedT * 0.9;
      this.giyu.waterDragon.scale.setScalar(0.75);

      this.tanjiro.root.position.set(3.6, 0, 4.6);
      this.tanjiro.root.rotation.set(0, Math.PI + 0.52, 0);
      this.tanjiro.torso.rotation.set(0.14, -0.15, 0);
      this.tanjiro.rightArm.shoulder.rotation.set(-1.15, 0.2, -0.35);
      this.tanjiro.rightArm.elbow.rotation.set(-0.3, 0, 0);
      this.tanjiro.leftArm.shoulder.rotation.set(-0.9, -0.2, 0.35);
      this.tanjiro.sunFlames.rotation.y = -clampedT * 1.1;
      this.tanjiro.sunFlames.scale.setScalar(0.78);

      this.airShockwaves.forEach((r) => (r.material.opacity = 0));
      this.impactCore.material.opacity = 0;
      this.clashIntensity = 0.15;
    } else if (clampedT < 54) {
      // ============================================================
      // PHASE 2 (0:26–0:54): AKAZA AIR TYPE BARRAGE vs GIYU DEAD CALM!
      // ============================================================
      const local = clampedT - 26;
      const punchCycle = Math.sin(local * 7.5);

      this.akaza.compass.scale.setScalar(1.08 + Math.sin(local * 4) * 0.05);
      this.akaza.root.position.set(-0.8 + Math.sin(local * 1.4) * 0.7, 0.15, -1.8);
      this.akaza.root.rotation.set(0, -0.32, 0);
      this.akaza.torso.rotation.set(0.15, punchCycle * 0.42, 0);
      this.akaza.rightArm.shoulder.rotation.set(-1.55 + punchCycle * 0.45, 0.1, -0.1);
      this.akaza.rightArm.elbow.rotation.set(punchCycle > 0 ? -0.1 : -1.1, 0, 0);
      this.akaza.leftArm.shoulder.rotation.set(-1.55 - punchCycle * 0.45, -0.1, 0.1);
      this.akaza.leftArm.elbow.rotation.set(punchCycle < 0 ? -0.1 : -1.1, 0, 0);

      // Giyu surges forward defending with Dead Calm & slicing Air Type shockwaves!
      this.giyu.root.position.set(-2.3, 0.1, 2.4 - Math.sin(local * 0.9) * 0.8);
      this.giyu.root.rotation.set(0, Math.PI - 0.35, 0);
      this.giyu.torso.rotation.set(0.16, Math.sin(local * 6) * 0.35, 0);
      this.giyu.rightArm.shoulder.rotation.set(-1.25 + Math.cos(local * 8) * 0.4, 0.3, -0.4);
      this.giyu.deadCalmDome.visible = true;
      this.giyu.deadCalmDome.rotation.y = local * 2.2;
      this.giyu.deadCalmDome.material.opacity = 0.46;
      this.giyu.waterDragon.rotation.y = local * 2.4;
      this.giyu.waterDragon.scale.setScalar(1.18);

      // Tanjiro sprints along right flank charging Hinokami Kagura
      this.tanjiro.root.position.set(4.1, 0.2 + Math.abs(Math.sin(local * 3)) * 0.5, 2.6 - Math.cos(local * 0.8) * 1.2);
      this.tanjiro.root.rotation.set(0, Math.PI + 0.78, 0);
      this.tanjiro.rightArm.shoulder.rotation.set(-1.35, 0.25, -0.5);
      this.tanjiro.sunFlames.rotation.y = -local * 2.2;
      this.tanjiro.sunFlames.scale.setScalar(1.0);

      // Flying Cyan Air-Type Shockwave Rings shooting from Akaza -> Giyu!
      this.airShockwaves.forEach((ring, idx) => {
        const travel = ((local * 1.4 + idx / 6) % 1);
        ring.position.lerpVectors(
          new THREE.Vector3(-0.8, 1.9, -1.1),
          new THREE.Vector3(-2.3, 1.8, 2.5),
          travel
        );
        ring.lookAt(-2.3, 1.8, 2.5);
        ring.scale.setScalar(0.55 + travel * 1.35);
        ring.material.opacity = Math.sin(travel * Math.PI) * 0.85;
      });

      this.impactCore.position.set(-1.9, 1.9, 1.6);
      this.impactCore.material.opacity = 0.35 + Math.abs(punchCycle) * 0.3;
      this.clashIntensity = 0.55;
    } else if (clampedT < 82) {
      // ============================================================
      // PHASE 3 (0:54–1:22): TANJIRO HINOKAMI LEAP + GIYU WATER DRAGON!
      // ============================================================
      const local = clampedT - 54;
      const leap = Math.abs(Math.sin(local * 1.6));

      this.akaza.compass.scale.setScalar(1.16);
      this.akaza.root.position.set(0, 0.25, -0.8);
      this.akaza.root.rotation.set(0, Math.sin(local * 1.5) * 0.5, 0);
      this.akaza.torso.rotation.set(-0.1, Math.cos(local * 5) * 0.45, 0);
      this.akaza.rightArm.shoulder.rotation.set(-2.1, 0.2, -0.45);
      this.akaza.leftArm.shoulder.rotation.set(-1.4, -0.2, 0.45);

      // Tanjiro mid-air blazing Hinokami Kagura solar slash diving down onto Akaza!
      this.tanjiro.root.position.set(1.9 - Math.sin(local * 1.2) * 0.6, 1.15 + leap * 1.65, 1.2);
      this.tanjiro.root.rotation.set(0.28, Math.PI + 0.62, -0.18);
      this.tanjiro.rightArm.shoulder.rotation.set(-1.9 + Math.sin(local * 6) * 0.5, 0.3, -0.6);
      this.tanjiro.sunFlames.rotation.z = local * 2.6;
      this.tanjiro.sunFlames.scale.setScalar(1.42);

      // Giyu sweeping low with full Constant Flux Water Dragon!
      this.giyu.root.position.set(-2.2, 0.15, 1.4);
      this.giyu.root.rotation.set(0, Math.PI - 0.72, 0);
      this.giyu.rightArm.shoulder.rotation.set(-1.45, -0.35, -0.65);
      this.giyu.deadCalmDome.visible = false;
      this.giyu.waterDragon.rotation.y = local * 3.1;
      this.giyu.waterDragon.scale.setScalar(1.48);

      this.airShockwaves.forEach((ring, idx) => {
        const s = ((local * 1.2 + idx / 6) % 1);
        ring.position.set(0, 1.9, 0.3);
        ring.rotation.set(Math.PI / 2, 0, local + idx);
        ring.scale.setScalar(0.8 + s * 4.2);
        ring.material.opacity = (1 - s) * 0.75;
      });

      this.impactCore.position.set(0.2, 2.2, 0.3);
      this.impactCore.scale.setScalar(1.1 + leap * 0.65);
      this.impactCore.material.opacity = 0.78;
      this.clashIntensity = 0.85;
    } else {
      // ============================================================
      // PHASE 4 (1:22–1:46): DESTRUCTIVE DEATH: DISORDER — FINAL CLASH!
      // Tight dramatic 3-way freeze-frame-ready confrontation apex!
      // ============================================================
      const local = clampedT - 82;
      const pulse = Math.sin(local * 8);

      this.akaza.compass.scale.setScalar(1.32 + Math.sin(local * 5) * 0.08);
      this.akaza.root.position.set(0, 0.35, -0.5);
      this.akaza.root.rotation.set(0, 0, 0);
      this.akaza.torso.rotation.set(0.18, pulse * 0.35, 0);
      this.akaza.rightArm.shoulder.rotation.set(-1.5, 0.25, -0.35);
      this.akaza.rightArm.elbow.rotation.set(-0.2, 0, 0);
      this.akaza.leftArm.shoulder.rotation.set(-1.5, -0.25, 0.35);
      this.akaza.leftArm.elbow.rotation.set(-0.2, 0, 0);

      // Giyu & Tanjiro tight pincer clash at point-blank range!
      this.giyu.root.position.set(-1.85, 0.25, 1.55);
      this.giyu.root.rotation.set(0.1, Math.PI - 0.68, 0.08);
      this.giyu.rightArm.shoulder.rotation.set(-1.6, 0.35, -0.55);
      this.giyu.deadCalmDome.visible = true;
      this.giyu.deadCalmDome.material.opacity = 0.32;
      this.giyu.waterDragon.rotation.y = local * 3.8;
      this.giyu.waterDragon.scale.setScalar(1.55);

      this.tanjiro.root.position.set(1.85, 0.95 + Math.sin(local * 3) * 0.28, 1.45);
      this.tanjiro.root.rotation.set(0.24, Math.PI + 0.68, -0.14);
      this.tanjiro.rightArm.shoulder.rotation.set(-1.75, -0.3, -0.5);
      this.tanjiro.sunFlames.rotation.z = local * 3.4;
      this.tanjiro.sunFlames.scale.setScalar(1.58);

      this.airShockwaves.forEach((ring, idx) => {
        const s = ((local * 1.8 + idx / 6) % 1);
        ring.position.set(0, 2.0, 0.5);
        ring.rotation.set(idx * 0.5, local * 1.4, idx * 0.8);
        ring.scale.setScalar(0.9 + s * 5.2);
        ring.material.opacity = (1 - s) * 0.88;
      });

      this.impactCore.position.set(0, 2.05, 0.55);
      this.impactCore.scale.setScalar(1.45 + Math.abs(pulse) * 0.55);
      this.impactCore.material.opacity = 0.92;
      this.clashIntensity = 1.0;
    }
  }

  /**
   * Returns live world position + ideal close-up inspection camera offset for any fighter!
   */
  getFocusTarget(fighterId) {
    if (fighterId === 'akaza') {
      const p = this.akaza.root.position.clone().add(new THREE.Vector3(0, 2.25, 0));
      return { lookAt: p, offset: new THREE.Vector3(0.45, 0.35, 3.6) };
    }
    if (fighterId === 'giyu') {
      const p = this.giyu.root.position.clone().add(new THREE.Vector3(0, 2.05, 0));
      return { lookAt: p, offset: new THREE.Vector3(-2.6, 0.65, 3.4) };
    }
    if (fighterId === 'tanjiro') {
      const p = this.tanjiro.root.position.clone().add(new THREE.Vector3(0, 2.0, 0));
      return { lookAt: p, offset: new THREE.Vector3(2.6, 0.7, 3.4) };
    }
    // Wide 3-way clash shot
    return {
      lookAt: new THREE.Vector3(0, 1.85, 0.8),
      offset: new THREE.Vector3(0.5, 2.6, 11.4),
    };
  }
}
