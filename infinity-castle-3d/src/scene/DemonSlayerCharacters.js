import * as THREE from 'three';
import {
  createTanjiroHaoriTex,
  createObanaiHaoriTex,
  createGiyuHaoriTex,
  createKokushiboHaoriTex,
  createCompassNeedleTex,
  createFaceTexture,
} from './CharacterTextures.js';

/**
 * Metadata for every Demon Slayer character in the Infinity Castle Showdown.
 * Used both for 3D staging and interactive UI/UX character camera focus.
 */
export const CHARACTER_ROSTER = [
  {
    id: 'tanjiro',
    name: 'Tanjiro Kamado',
    jp: '竈門 炭治郎',
    role: 'Demon Slayer · Sun Breathing',
    faction: 'slayer',
    accent: '#ff7b36',
    technique: 'Hinokami Kagura — Dance of the Fire God',
    pos: [0.0, -3.25, 9.2],
    rotY: Math.PI, // Facing north toward Upper Moons
    camOffset: [2.8, 2.3, 5.2],
  },
  {
    id: 'mitsuri',
    name: 'Mitsuri Kanroji',
    jp: '甘露寺 蜜璃',
    role: 'Love Hashira (恋柱)',
    faction: 'slayer',
    accent: '#ff7cb8',
    technique: 'Love Breathing — Catlove Shower',
    pos: [-3.4, -3.25, 9.8],
    rotY: Math.PI - 0.14,
    camOffset: [-2.6, 2.2, 5.1],
  },
  {
    id: 'obanai',
    name: 'Obanai Iguro',
    jp: '伊黒 小芭内',
    role: 'Serpent Hashira (蛇柱)',
    faction: 'slayer',
    accent: '#b47cff',
    technique: 'Serpent Breathing — Twin-Headed Reptile',
    pos: [-6.6, -3.25, 10.4],
    rotY: Math.PI - 0.24,
    camOffset: [-3.2, 2.2, 5.0],
  },
  {
    id: 'giyu',
    name: 'Giyu Tomioka',
    jp: '冨岡 義勇',
    role: 'Water Hashira (水柱)',
    faction: 'slayer',
    accent: '#48b8ff',
    technique: 'Water Breathing — Eleventh Form: Dead Calm',
    pos: [3.5, -3.25, 9.8],
    rotY: Math.PI + 0.14,
    camOffset: [3.0, 2.2, 5.1],
  },
  {
    id: 'gyomei',
    name: 'Gyomei Himejima',
    jp: '悲鳴嶼 行冥',
    role: 'Stone Hashira (岩柱)',
    faction: 'slayer',
    accent: '#e0a94c',
    technique: 'Stone Breathing — Volcanic Rock, Rapid Conquest',
    pos: [-9.8, -3.25, 11.0],
    rotY: Math.PI - 0.34,
    camOffset: [-3.4, 2.8, 5.6],
  },
  {
    id: 'sanemi',
    name: 'Sanemi Shinazugawa',
    jp: '不死川 実弥',
    role: 'Wind Hashira (風柱)',
    faction: 'slayer',
    accent: '#5be88a',
    technique: 'Wind Breathing — Gale, Sudden Gusts',
    pos: [7.2, -3.25, 10.8],
    rotY: Math.PI + 0.28,
    camOffset: [3.2, 2.3, 5.2],
  },
  {
    id: 'kokushibo',
    name: 'Kokushibo',
    jp: '黒死牟',
    role: 'Upper Moon One (上弦ノ壱)',
    faction: 'demon',
    accent: '#c95cff',
    technique: 'Moon Breathing — Perpetual Night, Lonely Moon',
    pos: [0.0, -3.25, 2.0],
    rotY: 0, // Facing south toward Slayers
    camOffset: [3.0, 2.7, 5.8],
  },
  {
    id: 'akaza',
    name: 'Akaza',
    jp: '猗窩座',
    role: 'Upper Moon Three (上弦ノ参)',
    faction: 'demon',
    accent: '#5cd4ff',
    technique: 'Destructive Death — Compass Needle (破壊殺・羅針)',
    pos: [-6.8, -3.25, 2.9],
    rotY: 0.22,
    camOffset: [-2.8, 2.4, 5.5],
  },
  {
    id: 'doma',
    name: 'Doma',
    jp: '童磨',
    role: 'Upper Moon Two (上弦ノ弐)',
    faction: 'demon',
    accent: '#8cf5ff',
    technique: 'Cryokinesis — Freezing Clouds & Crystalline Lotus',
    pos: [6.8, -3.25, 2.9],
    rotY: -0.22,
    camOffset: [2.8, 2.4, 5.5],
  },
  {
    id: 'nakime',
    name: 'Nakime',
    jp: '鳴女',
    role: 'Upper Moon Four (上弦ノ肆)',
    faction: 'demon',
    accent: '#ffb84d',
    technique: 'Infinity Castle Manipulation — Biwa Resonance',
    pos: [0.0, -3.25, -2.6],
    rotY: 0,
    camOffset: [2.4, 2.4, 5.4],
  },
];

/**
 * Helper to create a glowing 3D energy ribbon along a CatmullRomCurve3.
 */
function createEnergyRibbon(points, radius, color, opacity = 0.85) {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, 44, radius, 8, false);
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  return new THREE.Mesh(geo, mat);
}

/**
 * Helper to create a traditional Japanese Nichirin Katana.
 */
function createKatana({
  bladeColor = 0x1a1c22,
  bladeEmissive = 0x000000,
  guardColor = 0xd6a64f,
  hiltColor = 0x1e1312,
  length = 2.05,
  curved = false,
} = {}) {
  const g = new THREE.Group();

  // Hilt (Tsuka)
  const hilt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 0.56, 8),
    new THREE.MeshStandardMaterial({ color: hiltColor, roughness: 0.7 })
  );
  hilt.position.y = -0.28;
  g.add(hilt);

  // Handguard (Tsuba)
  const guard = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.04, 10),
    new THREE.MeshStandardMaterial({ color: guardColor, metalness: 0.78, roughness: 0.28 })
  );
  g.add(guard);

  // Blade
  const bladeMat = new THREE.MeshStandardMaterial({
    color: bladeColor,
    emissive: bladeEmissive,
    emissiveIntensity: bladeEmissive ? 1.15 : 0,
    metalness: 0.82,
    roughness: 0.18,
  });

  if (curved) {
    // Obanai's wavy Kris-style blade
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      pts.push(new THREE.Vector3(Math.sin(t * Math.PI * 3.5) * 0.11, t * length, 0));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const blade = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.032, 6, false), bladeMat);
    blade.scale.set(1, 1, 0.35);
    g.add(blade);
  } else {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.075, length, 0.02), bladeMat);
    blade.position.y = length / 2;
    g.add(blade);
  }

  return g;
}

/**
 * Builds the entire Grand Showdown Arena Deck + all 10 Demon Slayer characters
 * with real-time animated Breathing Style & Blood Demon Art 3D visual effects.
 */
export class DemonSlayerShowdown {
  constructor(world) {
    this.world = world;
    this.group = new THREE.Group();
    this.world.root.add(this.group);

    this.characters = new Map();
    this.animatedEffects = [];
    this.auraPulses = new Map();

    // Shared procedural textures
    this.textures = {
      tanjiroHaori: createTanjiroHaoriTex(),
      obanaiHaori: createObanaiHaoriTex(),
      giyuHaori: createGiyuHaoriTex(),
      kokushiboHaori: createKokushiboHaoriTex(),
      compassNeedle: createCompassNeedleTex(),
    };

    this._buildShowdownArenaExtensions();
    this._buildAllCharacters();
  }

  /**
   * Extends Nakime's central Biwa Sanctuary with a grand wooden confrontation bridge
   * and foreground battle veranda so all Upper Moons, Tanjiro, and Hashiras
   * stand face-to-face in the exact same glowing central Infinity Castle atrium!
   */
  _buildShowdownArenaExtensions() {
    const mats = this.world.mats;
    const arena = new THREE.Group();
    arena.position.set(0, -3.5, 0);

    // Wide central wooden confrontation bridge linking Sanctuary (z=0) to Slayer Vanguard (z=10)
    const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.56, 8.2), mats.woodDark);
    bridgeDeck.position.set(0, -0.04, 6.2);
    arena.add(bridgeDeck);

    // Expansive South Vanguard Tatami Battle Platform (where Tanjiro, Mitsuri, Obanai & Hashiras stand!)
    const southSub = new THREE.Mesh(new THREE.BoxGeometry(24.5, 1.0, 7.6), mats.woodBeam);
    southSub.position.set(0, -0.68, 10.6);
    arena.add(southSub);

    const southDeck = new THREE.Mesh(new THREE.BoxGeometry(23.2, 0.48, 6.6), mats.woodDark);
    southDeck.position.set(0, -0.02, 10.6);
    arena.add(southDeck);

    const southTatami = new THREE.Mesh(new THREE.BoxGeometry(21.6, 0.1, 5.2), mats.tatami);
    southTatami.position.set(0, 0.24, 10.6);
    arena.add(southTatami);

    // Left & Right Elevated Demon Flanking Decks (for Akaza & Doma alongside Kokushibo!)
    for (const side of [-1, 1]) {
      const spur = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.55, 6.8), mats.woodDark);
      spur.position.set(side * 7.2, -0.03, 2.8);
      arena.add(spur);

      const spurTatami = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.08, 5.6), mats.tatami);
      spurTatami.position.set(side * 7.2, 0.25, 2.8);
      arena.add(spurTatami);

      // Vermilion lantern pillars flanking the battle bridge
      for (const zPos of [6.4, 13.5]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.38, 2.1, 0.38), mats.vermilion);
        post.position.set(side * (zPos > 10 ? 11.2 : 5.4), 1.0, zPos);
        arena.add(post);

        const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.78, 0.6), mats.lanternPaper);
        lamp.position.set(side * (zPos > 10 ? 11.2 : 5.4), 2.38, zPos);
        arena.add(lamp);
      }
    }

    // Subtle glowing crimson-vs-gold atmospheric clash light in the center between both sides
    const clashLight = new THREE.PointLight(0xffb454, 4.2, 34, 1.3);
    clashLight.position.set(0, 4.2, 6.5);
    arena.add(clashLight);

    const demonBacklight = new THREE.PointLight(0xc244ff, 3.0, 26, 1.4);
    demonBacklight.position.set(0, 4.4, 1.2);
    arena.add(demonBacklight);

    this.group.add(arena);
  }

  /**
   * Builds a clean stylized anime humanoid base rig with customizable proportions,
   * haori texture/color, uniform, skin tone, and face details.
   */
  _createHumanoidBase({
    scale = 1.0,
    skin = 0xf4d2b8,
    uniformColor = 0x16171d,
    haoriColor = 0x1b1d24,
    haoriMap = null,
    haoriOpen = true,
    hakamaColor = 0x14151c,
    beltColor = 0xf2eee6,
    faceOpts = {},
    seated = false,
  } = {}) {
    const root = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.62 });
    const uniMat = new THREE.MeshStandardMaterial({ color: uniformColor, roughness: 0.76 });
    const hakamaMat = new THREE.MeshStandardMaterial({ color: hakamaColor, roughness: 0.8 });
    const haoriMat = new THREE.MeshStandardMaterial({
      color: haoriMap ? 0xffffff : haoriColor,
      map: haoriMap || null,
      roughness: 0.72,
      side: THREE.DoubleSide,
    });
    const beltMat = new THREE.MeshStandardMaterial({ color: beltColor, roughness: 0.6 });

    const bodyOffsetY = seated ? -0.78 : 0;

    // Legs & wide pleated Japanese Hakama / Corps trousers
    const lowerBody = new THREE.Group();
    if (seated) {
      // Seiza kneeling cushion / kimono base (Nakime)
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.88, 0.72, 12), hakamaMat);
      skirt.position.y = 0.36;
      lowerBody.add(skirt);
    } else {
      for (const side of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 1.18, 10), hakamaMat);
        leg.position.set(side * 0.24, 0.65, 0);
        leg.rotation.z = side * -0.07;
        lowerBody.add(leg);

        // White ankle wraps (Kyahan) + Zori sandals
        const wrap = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.1, 0.36, 8),
          new THREE.MeshStandardMaterial({ color: 0xeae5db, roughness: 0.8 })
        );
        wrap.position.set(side * 0.27, 0.2, 0);
        lowerBody.add(wrap);
      }
    }
    root.add(lowerBody);

    // Upper Torso
    const torso = new THREE.Group();
    torso.position.y = 1.65 + bodyOffsetY;

    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.27, 0.92, 12), uniMat);
    torso.add(chest);

    // Waist Obi / Belt
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.305, 0.305, 0.16, 12), beltMat);
    belt.position.y = -0.36;
    torso.add(belt);

    // Flowing Japanese Haori Coat (left & right front lapels + sweeping back cape)
    if (haoriColor !== null || haoriMap !== null) {
      const haoriBack = new THREE.Mesh(
        new THREE.CylinderGeometry(0.38, 0.56, 1.22, 12, 1, true, Math.PI * 0.7, Math.PI * 1.6),
        haoriMat
      );
      haoriBack.position.y = -0.14;
      torso.add(haoriBack);

      if (haoriOpen) {
        for (const side of [-1, 1]) {
          const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.12, 0.08), haoriMat);
          lapel.position.set(side * 0.24, -0.1, 0.28);
          lapel.rotation.y = side * 0.3;
          lapel.rotation.z = side * -0.08;
          torso.add(lapel);
        }
      }
    }

    // Arms & Sleeves (exposed as leftArm & rightArm for dynamic anime combat poses)
    const makeArm = (side) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.42, 0.32, 0);

      const sleeve = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.18, 0.52, 8),
        haoriColor !== null || haoriMap !== null ? haoriMat : uniMat
      );
      sleeve.position.y = -0.24;
      armPivot.add(sleeve);

      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.42, 8), uniMat);
      forearm.position.y = -0.62;
      armPivot.add(forearm);

      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), skinMat);
      hand.position.y = -0.84;
      armPivot.add(hand);

      return armPivot;
    };

    const leftArm = makeArm(-1);
    const rightArm = makeArm(1);
    torso.add(leftArm, rightArm);

    // Neck & Stylized Head
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.24, 8), skinMat);
    neck.position.y = 0.54;
    torso.add(neck);

    const headGroup = new THREE.Group();
    headGroup.position.y = 0.82;

    const faceTex = createFaceTexture({
      skin: '#' + new THREE.Color(skin).getHexString(),
      ...faceOpts,
    });
    const headMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.31, 18, 16),
      new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.55 })
    );
    // Align UV face center forward (+Z)
    headMesh.rotation.y = -Math.PI / 2;
    headGroup.add(headMesh);

    torso.add(headGroup);
    root.add(torso);
    root.scale.setScalar(scale);

    return { root, torso, headGroup, leftArm, rightArm };
  }

  /**
   * Adds a glowing faction ground ring beneath each character for spatial clarity & hover feedback.
   */
  _addCharacterPedestalAura(parent, color, radius = 1.15) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(radius * 0.84, radius, 40),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.46,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.05;
    parent.add(ring);

    const glowLight = new THREE.PointLight(color, 1.4, 8.5, 1.8);
    glowLight.position.set(0, 1.6, 0.4);
    parent.add(glowLight);

    return { ring, glowLight };
  }

  /**
   * Creates stylized spiky anime hair spikes around the head.
   */
  _addSpikyHair(headGroup, baseColor, tipColor = null, count = 14, spikeLen = 0.38) {
    const baseMat = new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.65 });
    const tipMat = new THREE.MeshStandardMaterial({ color: tipColor || baseColor, roughness: 0.6 });

    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.325, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), baseMat);
    cap.position.y = 0.03;
    headGroup.add(cap);

    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const isFront = Math.cos(ang) > 0.5;
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, isFront ? spikeLen * 0.72 : spikeLen, 6),
        i % 2 === 0 ? tipMat : baseMat
      );
      cone.position.set(
        Math.sin(ang) * 0.28,
        isFront ? 0.14 : 0.08 + (i % 3) * 0.06,
        Math.cos(ang) * 0.27
      );
      cone.rotation.z = -Math.sin(ang) * 1.1;
      cone.rotation.x = Math.cos(ang) * (isFront ? 0.9 : 1.05);
      headGroup.add(cone);
    }
  }

  _buildAllCharacters() {
    CHARACTER_ROSTER.forEach((meta) => {
      let charObj;
      switch (meta.id) {
        case 'tanjiro':
          charObj = this._buildTanjiro();
          break;
        case 'mitsuri':
          charObj = this._buildMitsuri();
          break;
        case 'obanai':
          charObj = this._buildObanai();
          break;
        case 'giyu':
          charObj = this._buildGiyu();
          break;
        case 'gyomei':
          charObj = this._buildGyomei();
          break;
        case 'sanemi':
          charObj = this._buildSanemi();
          break;
        case 'kokushibo':
          charObj = this._buildKokushibo();
          break;
        case 'akaza':
          charObj = this._buildAkaza();
          break;
        case 'doma':
          charObj = this._buildDoma();
          break;
        case 'nakime':
          charObj = this._buildNakime();
          break;
      }

      const wrapper = new THREE.Group();
      wrapper.position.set(...meta.pos);
      wrapper.rotation.y = meta.rotY;
      wrapper.userData = { interactive: true, characterId: meta.id, name: meta.name };
      wrapper.add(charObj.root);

      const aura = this._addCharacterPedestalAura(
        wrapper,
        new THREE.Color(meta.accent),
        meta.id === 'akaza' ? 1.5 : 1.18
      );

      this.group.add(wrapper);
      this.world.interactiveMeshes.push(wrapper);
      this.characters.set(meta.id, {
        meta,
        wrapper,
        rig: charObj,
        aura,
        baseY: meta.pos[1],
      });
      this.auraPulses.set(meta.id, 0);
    });
  }

  // =========================================================================
  // 1. TANJIRO KAMADO — Hinokami Kagura (Sun Breathing)
  // =========================================================================
  _buildTanjiro() {
    const rig = this._createHumanoidBase({
      scale: 1.04,
      haoriMap: this.textures.tanjiroHaori,
      faceOpts: { eyeColor: '#7a1f28', scar: true },
    });

    // Dark crimson-tipped spiky hair
    this._addSpikyHair(rig.headGroup, 0x1a0b0e, 0x6e1824, 15, 0.36);

    // Iconic Hanafuda Earrings
    const earMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xff5a36,
      emissiveIntensity: 0.4,
    });
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.22, 0.1), earMat);
      ear.position.set(side * 0.34, -0.06, 0.02);
      rig.headGroup.add(ear);
    }

    // Combat stance with Jet-Black Nichirin Katana raised diagonally
    rig.rightArm.rotation.set(-1.15, 0.2, -0.35);
    rig.leftArm.rotation.set(-0.85, -0.35, 0.4);

    const sword = createKatana({
      bladeColor: 0x111216,
      bladeEmissive: 0xff4514,
      guardColor: 0x201c1a,
      length: 2.15,
    });
    sword.position.set(0, -0.84, 0.08);
    sword.rotation.x = Math.PI * 0.42;
    rig.rightArm.add(sword);

    // Hinokami Kagura: Blazing swirling Sun Breathing fire helix arc!
    const flameGroup = new THREE.Group();
    flameGroup.position.set(0, 1.7, 0.4);
    const pts1 = [];
    const pts2 = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const ang = -0.8 + t * Math.PI * 1.55;
      pts1.push(new THREE.Vector3(Math.cos(ang) * 1.75, Math.sin(ang) * 1.15 + 0.15, Math.sin(ang * 2) * 0.6));
      pts2.push(new THREE.Vector3(Math.cos(ang) * 1.55, Math.sin(ang) * 0.95 - 0.1, Math.cos(ang * 2) * 0.5));
    }
    flameGroup.add(createEnergyRibbon(pts1, 0.11, 0xff5c1a, 0.92));
    flameGroup.add(createEnergyRibbon(pts2, 0.065, 0xffdd66, 0.95));
    rig.root.add(flameGroup);

    this.animatedEffects.push((elapsed) => {
      flameGroup.rotation.y = Math.sin(elapsed * 1.6) * 0.25;
      flameGroup.rotation.z = elapsed * 1.1;
    });

    return rig;
  }

  // =========================================================================
  // 2. LOVE HASHIRA — MITSURI KANROJI (Love Breathing Ribbon Whip-Sword)
  // =========================================================================
  _buildMitsuri() {
    const rig = this._createHumanoidBase({
      scale: 1.0,
      haoriColor: 0xfaf7f2, // Crisp white Hashira haori
      uniformColor: 0x1d1720,
      hakamaColor: 0x1c1522,
      faceOpts: { eyeColor: '#58c468' },
    });

    // Iconic pink-to-lime-green 3 braided hairstyles!
    const pinkMat = new THREE.MeshStandardMaterial({ color: 0xff8ec4, roughness: 0.55 });
    const greenMat = new THREE.MeshStandardMaterial({ color: 0x7be066, roughness: 0.55 });

    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.33, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.65), pinkMat);
    hairCap.position.y = 0.03;
    rig.headGroup.add(hairCap);

    // 3 flowing iconic braids (left, right, back) transitioning pink -> bright green tips
    const braidSpecs = [
      [-0.3, -0.05, 0.08],
      [0.3, -0.05, 0.08],
      [0, -0.08, -0.32],
    ];
    braidSpecs.forEach(([bx, by, bz]) => {
      for (let seg = 0; seg < 6; seg++) {
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.095 - seg * 0.008, 8, 8),
          seg >= 4 ? greenMat : pinkMat
        );
        orb.position.set(bx * (1 + seg * 0.07), by - seg * 0.16, bz - seg * 0.03);
        rig.headGroup.add(orb);
      }
    });

    // Graceful swirling Love Breathing pose
    rig.rightArm.rotation.set(-1.3, -0.3, -0.65);
    rig.leftArm.rotation.set(-0.5, 0.25, 0.55);

    // Iconic Pink Whip-like Flexible Nichirin Ribbon Blade!
    const whipPts = [];
    for (let i = 0; i <= 28; i++) {
      const t = i / 28;
      const a = t * Math.PI * 2.5;
      whipPts.push(
        new THREE.Vector3(
          Math.cos(a) * (1.1 + t * 1.15),
          1.5 + Math.sin(t * Math.PI * 2) * 0.85,
          Math.sin(a) * (0.9 + t * 0.85)
        )
      );
    }
    const loveWhip = new THREE.Group();
    loveWhip.add(createEnergyRibbon(whipPts, 0.055, 0xff62ad, 0.96));
    loveWhip.add(createEnergyRibbon(whipPts.map((p) => p.clone().add(new THREE.Vector3(0, 0.12, 0))), 0.09, 0xffb8dc, 0.55));
    rig.root.add(loveWhip);

    // Floating Love Breathing Sakura Petals
    const petals = new THREE.Group();
    const petalMat = new THREE.MeshBasicMaterial({
      color: 0xffa6d2,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    });
    for (let i = 0; i < 18; i++) {
      const p = new THREE.Mesh(new THREE.CircleGeometry(0.08, 5), petalMat);
      const a = (i / 18) * Math.PI * 2;
      p.position.set(Math.cos(a) * (1.2 + (i % 3) * 0.35), 0.7 + (i % 5) * 0.45, Math.sin(a) * 1.4);
      p.rotation.set(i, i * 0.7, 0);
      petals.add(p);
    }
    rig.root.add(petals);

    this.animatedEffects.push((elapsed) => {
      loveWhip.rotation.y = elapsed * 0.9;
      petals.rotation.y = -elapsed * 0.65;
      petals.position.y = Math.sin(elapsed * 2.0) * 0.16;
    });

    return rig;
  }

  // =========================================================================
  // 3. SERPENT (SNAKE) HASHIRA — OBANAI IGURO + KABURAMARU
  // =========================================================================
  _buildObanai() {
    const rig = this._createHumanoidBase({
      scale: 1.0,
      haoriMap: this.textures.obanaiHaori, // Iconic black & white vertical stripes!
      faceOpts: {
        eyeColor: '#f5d242', // Yellow right eye
        eyeColorRight: '#24d4c6', // Turquoise left eye (heterochromia!)
        bandages: true, // Iconic white mouth bandages
      },
    });

    // Dark layered hair
    this._addSpikyHair(rig.headGroup, 0x111216, 0x1d1f28, 12, 0.34);

    // KABURAMARU — Iconic White Albino Snake coiled around Obanai's shoulders!
    const snakePts = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const a = -0.6 + t * Math.PI * 2.4;
      snakePts.push(
        new THREE.Vector3(
          Math.cos(a) * (0.42 - t * 0.06),
          0.44 + Math.sin(t * Math.PI * 2) * 0.14 + t * 0.18,
          Math.sin(a) * 0.38
        )
      );
    }
    const snakeCurve = new THREE.CatmullRomCurve3(snakePts);
    const snakeMat = new THREE.MeshStandardMaterial({
      color: 0xf8f8ff,
      emissive: 0x333348,
      emissiveIntensity: 0.25,
      roughness: 0.35,
    });
    const kaburamaru = new THREE.Mesh(new THREE.TubeGeometry(snakeCurve, 32, 0.068, 8, false), snakeMat);
    rig.torso.add(kaburamaru);

    // Kaburamaru's head with glowing red eyes resting near Obanai's left shoulder
    const headPos = snakePts[snakePts.length - 1];
    const sHead = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), snakeMat);
    sHead.scale.set(0.85, 0.75, 1.35);
    sHead.position.copy(headPos);
    rig.torso.add(sHead);

    const redEyeMat = new THREE.MeshBasicMaterial({ color: 0xff2233 });
    for (const sx of [-0.045, 0.045]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), redEyeMat);
      eye.position.set(headPos.x + sx, headPos.y + 0.02, headPos.z + 0.09);
      rig.torso.add(eye);
    }

    // Combat stance with undulating wavy Kris Nichirin sword!
    rig.rightArm.rotation.set(-1.05, -0.15, -0.45);
    rig.leftArm.rotation.set(-0.6, 0.3, 0.45);

    const wavySword = createKatana({
      bladeColor: 0x9b86c9,
      bladeEmissive: 0x6f3fff,
      guardColor: 0xd4af37,
      length: 2.1,
      curved: true,
    });
    wavySword.position.set(0, -0.84, 0.06);
    wavySword.rotation.x = Math.PI * 0.45;
    rig.rightArm.add(wavySword);

    // Serpent Breathing: Coiling glowing violet-white spectral snake aura!
    const serpentAura = new THREE.Group();
    const sPts = [];
    for (let i = 0; i <= 32; i++) {
      const t = i / 32;
      const a = t * Math.PI * 3.2;
      sPts.push(new THREE.Vector3(Math.cos(a) * (1.35 - t * 0.3), 0.35 + t * 2.55, Math.sin(a) * (1.35 - t * 0.3)));
    }
    serpentAura.add(createEnergyRibbon(sPts, 0.09, 0x9b5cff, 0.88));
    serpentAura.add(createEnergyRibbon(sPts, 0.045, 0xe8d9ff, 0.96));
    rig.root.add(serpentAura);

    this.animatedEffects.push((elapsed) => {
      serpentAura.rotation.y = elapsed * 1.15;
      sHead.position.y = headPos.y + Math.sin(elapsed * 3.0) * 0.03;
    });

    return rig;
  }

  // =========================================================================
  // 4. WATER HASHIRA — GIYU TOMIOKA (Water Breathing Surging Dragon)
  // =========================================================================
  _buildGiyu() {
    const rig = this._createHumanoidBase({
      scale: 1.05,
      haoriMap: this.textures.giyuHaori,
      faceOpts: { eyeColor: '#254b8c' },
    });

    this._addSpikyHair(rig.headGroup, 0x0f121a, 0x161d2e, 14, 0.4);
    rig.rightArm.rotation.set(-0.95, 0.15, -0.25);
    rig.leftArm.rotation.set(-0.55, -0.2, 0.3);

    const sword = createKatana({
      bladeColor: 0x3b86d6,
      bladeEmissive: 0x249bff,
      guardColor: 0x2b2520,
      length: 2.1,
    });
    sword.position.set(0, -0.84, 0.08);
    sword.rotation.x = Math.PI * 0.44;
    rig.rightArm.add(sword);

    // Water Breathing azure dragon wave ribbon
    const waterAura = new THREE.Group();
    const wPts = [];
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      const a = t * Math.PI * 2.4;
      wPts.push(new THREE.Vector3(Math.cos(a) * 1.45, 0.6 + Math.sin(a * 1.5) * 0.8 + t * 1.1, Math.sin(a) * 1.45));
    }
    waterAura.add(createEnergyRibbon(wPts, 0.1, 0x2ca8ff, 0.85));
    waterAura.add(createEnergyRibbon(wPts.map((p) => p.clone().add(new THREE.Vector3(0, 0.09, 0))), 0.045, 0xc8f2ff, 0.92));
    rig.root.add(waterAura);

    this.animatedEffects.push((elapsed) => {
      waterAura.rotation.y = -elapsed * 0.95;
    });

    return rig;
  }

  // =========================================================================
  // 5. STONE HASHIRA — GYOMEI HIMEJIMA (Towering + Chained Flail & Axe)
  // =========================================================================
  _buildGyomei() {
    const rig = this._createHumanoidBase({
      scale: 1.24, // Towering strongest Hashira!
      haoriColor: 0x455c32, // Olive green haori
      faceOpts: { eyeColor: '#e6e8ec' }, // Iconic white eyes
    });

    this._addSpikyHair(rig.headGroup, 0x141518, 0x1d1e24, 10, 0.24);

    // Iconic Giant Red Prayer Beads (Juzu) around neck
    const beadMat = new THREE.MeshStandardMaterial({ color: 0xb82222, roughness: 0.35 });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), beadMat);
      bead.position.set(Math.cos(a) * 0.32, 0.38, Math.sin(a) * 0.32);
      rig.torso.add(bead);
    }

    rig.rightArm.rotation.set(-0.9, 0.1, -0.4);
    rig.leftArm.rotation.set(-0.9, -0.1, 0.4);

    // Chained Spiked Iron Flail & Nichirin Axe
    const ironMat = new THREE.MeshStandardMaterial({
      color: 0x3b3d42,
      metalness: 0.85,
      roughness: 0.3,
    });
    const flail = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), ironMat);
    flail.position.set(1.1, 1.8, 0.9);
    rig.root.add(flail);

    const axe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.85, 0.45), ironMat);
    axe.position.set(-1.0, 1.5, 0.8);
    rig.root.add(axe);

    const chainPts = [
      new THREE.Vector3(-1.0, 1.5, 0.8),
      new THREE.Vector3(-0.3, 1.2, 0.55),
      new THREE.Vector3(0.4, 1.4, 0.65),
      new THREE.Vector3(1.1, 1.8, 0.9),
    ];
    rig.root.add(createEnergyRibbon(chainPts, 0.04, 0xf2b552, 0.8));

    this.animatedEffects.push((elapsed) => {
      flail.rotation.y = elapsed * 2.4;
      flail.rotation.x = elapsed * 1.8;
    });

    return rig;
  }

  // =========================================================================
  // 6. WIND HASHIRA — SANEMI SHINAZUGAWA (Emerald Cyclone Gale)
  // =========================================================================
  _buildSanemi() {
    const rig = this._createHumanoidBase({
      scale: 1.05,
      haoriColor: 0xf4f4f0, // Crisp white haori
      uniformColor: 0x1a261e,
      faceOpts: { eyeColor: '#4d4652' },
    });

    this._addSpikyHair(rig.headGroup, 0xeaeef5, 0xffffff, 16, 0.4);
    rig.rightArm.rotation.set(-1.25, -0.25, -0.5);
    rig.leftArm.rotation.set(-0.75, 0.35, 0.35);

    const sword = createKatana({
      bladeColor: 0x27a855,
      bladeEmissive: 0x35f07d,
      guardColor: 0x223828,
      length: 2.12,
    });
    sword.position.set(0, -0.84, 0.08);
    sword.rotation.x = Math.PI * 0.45;
    rig.rightArm.add(sword);

    // Wind Breathing swirling green gale rings
    const windAura = new THREE.Group();
    for (let r = 0; r < 2; r++) {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        const a = t * Math.PI * 2 + r * 1.4;
        pts.push(new THREE.Vector3(Math.cos(a) * (1.35 + r * 0.35), 0.7 + t * 1.6, Math.sin(a) * (1.35 + r * 0.35)));
      }
      windAura.add(createEnergyRibbon(pts, 0.075, r === 0 ? 0x45f58a : 0xc6ffda, 0.82));
    }
    rig.root.add(windAura);

    this.animatedEffects.push((elapsed) => {
      windAura.rotation.y = elapsed * 2.1;
    });

    return rig;
  }

  // =========================================================================
  // 7. UPPER MOON ONE — KOKUSHIBO (Six Eyes + Moon Breathing Crescent Blades)
  // =========================================================================
  _buildKokushibo() {
    const rig = this._createHumanoidBase({
      scale: 1.18, // Commanding samurai stature
      skin: 0xe6d8d4,
      haoriMap: this.textures.kokushiboHaori,
      hakamaColor: 0x160f1a,
      beltColor: 0x7c2238,
      faceOpts: { sixEyes: true },
    });

    // Long dark-crimson-tipped samurai ponytail
    this._addSpikyHair(rig.headGroup, 0x140b12, 0x6e1428, 16, 0.48);
    const tail = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 1.5, 8),
      new THREE.MeshStandardMaterial({ color: 0x2b0c18, roughness: 0.7 })
    );
    tail.position.set(0, -0.25, -0.58);
    tail.rotation.x = 0.52;
    rig.headGroup.add(tail);

    // Samurai two-handed wide Moon Breathing slash stance
    rig.rightArm.rotation.set(-1.1, -0.25, -0.5);
    rig.leftArm.rotation.set(-0.9, 0.35, 0.25);

    const fleshSword = createKatana({
      bladeColor: 0x8a1c38,
      bladeEmissive: 0xd832ff,
      guardColor: 0x521226,
      hiltColor: 0x3b1024,
      length: 2.55,
    });
    fleshSword.position.set(0, -0.84, 0.08);
    fleshSword.rotation.x = Math.PI * 0.44;
    rig.rightArm.add(fleshSword);

    // Moon Breathing: Orbiting glowing violet-gold crescent moon sickles!
    const moonGroup = new THREE.Group();
    moonGroup.position.y = 1.85;
    const crescentMat = new THREE.MeshBasicMaterial({
      color: 0xe496ff,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const goldMoonMat = new THREE.MeshBasicMaterial({
      color: 0xffd578,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    for (let i = 0; i < 10; i++) {
      const crescent = new THREE.Mesh(
        new THREE.RingGeometry(0.22, 0.42, 16, 1, 0, Math.PI * 1.15),
        i % 2 === 0 ? crescentMat : goldMoonMat
      );
      const a = (i / 10) * Math.PI * 2;
      crescent.position.set(Math.cos(a) * 2.15, (i % 3 - 1) * 0.65, Math.sin(a) * 2.15);
      crescent.rotation.set(a, a * 0.5, i);
      moonGroup.add(crescent);
    }

    // Sweeping dark-violet lunar slash wave
    const slashPts = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const a = -0.7 + t * Math.PI * 1.5;
      slashPts.push(new THREE.Vector3(Math.cos(a) * 2.35, Math.sin(a * 1.4) * 0.75, Math.sin(a) * 1.8));
    }
    moonGroup.add(createEnergyRibbon(slashPts, 0.13, 0xb84dff, 0.85));
    rig.root.add(moonGroup);

    this.animatedEffects.push((elapsed) => {
      moonGroup.rotation.y = elapsed * 0.85;
    });

    return rig;
  }

  // =========================================================================
  // 8. UPPER MOON THREE — AKAZA (Destructive Death: Compass Needle!)
  // =========================================================================
  _buildAkaza() {
    const rig = this._createHumanoidBase({
      scale: 1.06,
      skin: 0xe8e4ec, // Pale demon skin
      haoriColor: 0xc22f68, // Short magenta sleeveless vest
      uniformColor: 0xe6e0ea, // Bare tattooed torso look
      hakamaColor: 0xf0eef4, // Iconic white martial-arts baggy pants
      beltColor: 0x203578,
      faceOpts: { eyeColor: '#ffcf33', akazaTattoos: true },
    });

    // Iconic spiky magenta-pink hair
    this._addSpikyHair(rig.headGroup, 0xd43874, 0xff5e9c, 15, 0.34);

    // Soryu Martial Arts stance (front fist forward, back fist poised!)
    rig.rightArm.rotation.set(-1.35, 0.2, -0.3);
    rig.leftArm.rotation.set(-0.9, -0.4, 0.65);

    // Glowing Destructive Death: Compass Needle 12-point snowflake light circle beneath Akaza!
    const compassMat = new THREE.MeshBasicMaterial({
      map: this.textures.compassNeedle,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const compass = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 5.8), compassMat);
    compass.rotation.x = -Math.PI / 2;
    compass.position.y = 0.08;
    rig.root.add(compass);

    // Kinetic blue shockwave rings around fists
    const fistAura = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.04, 8, 24),
      new THREE.MeshBasicMaterial({
        color: 0x6ce0ff,
        transparent: true,
        opacity: 0.82,
        blending: THREE.AdditiveBlending,
      })
    );
    fistAura.position.set(0, -0.84, 0.12);
    rig.rightArm.add(fistAura);

    this.animatedEffects.push((elapsed) => {
      compass.rotation.z = elapsed * 0.42;
      const pulse = 1 + Math.sin(elapsed * 3.2) * 0.06;
      compass.scale.setScalar(pulse);
      fistAura.rotation.z = elapsed * 3.0;
    });

    return rig;
  }

  // =========================================================================
  // 9. UPPER MOON TWO — DOMA (Golden War Fans + Ice Crystal Lotus)
  // =========================================================================
  _buildDoma() {
    const rig = this._createHumanoidBase({
      scale: 1.08,
      skin: 0xf2ebe8,
      uniformColor: 0x8f1a24, // Deep crimson turtleneck tunic
      haoriColor: 0x1b151e,
      hakamaColor: 0x3b2f2a,
      beltColor: 0xd9a845,
      faceOpts: { domaEyes: true },
    });

    // Pale blond hair with crimson crown cap
    this._addSpikyHair(rig.headGroup, 0xe8d9b5, 0xf7ecd0, 14, 0.36);
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.4),
      new THREE.MeshStandardMaterial({ color: 0x7a1220, roughness: 0.5 })
    );
    crown.position.y = 0.1;
    rig.headGroup.add(crown);

    // Graceful open pose holding Twin Golden War Fans (Tessen)
    rig.rightArm.rotation.set(-0.95, -0.3, -0.65);
    rig.leftArm.rotation.set(-0.95, 0.3, 0.65);

    const fanMat = new THREE.MeshStandardMaterial({
      color: 0xf2c85b,
      emissive: 0x6b4b0c,
      emissiveIntensity: 0.4,
      metalness: 0.85,
      roughness: 0.22,
      side: THREE.DoubleSide,
    });
    const makeFan = () => {
      const f = new THREE.Mesh(new THREE.CircleGeometry(0.62, 12, 0, Math.PI * 0.72), fanMat);
      f.position.set(0, -0.88, 0.12);
      f.rotation.z = -0.35;
      return f;
    };
    rig.rightArm.add(makeFan());
    rig.leftArm.add(makeFan());

    // Blood Demon Art: Floating Crystalline Ice Lotus Shards!
    const iceGroup = new THREE.Group();
    iceGroup.position.y = 1.75;
    const iceMat = new THREE.MeshStandardMaterial({
      color: 0xaef6ff,
      emissive: 0x45d4ff,
      emissiveIntensity: 0.9,
      roughness: 0.12,
      metalness: 0.3,
      transparent: true,
      opacity: 0.84,
    });
    for (let i = 0; i < 12; i++) {
      const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.22 + (i % 3) * 0.06, 0), iceMat);
      shard.scale.set(0.55, 1.55, 0.55);
      const a = (i / 12) * Math.PI * 2;
      shard.position.set(Math.cos(a) * 1.75, Math.sin(i * 1.4) * 0.75, Math.sin(a) * 1.75);
      iceGroup.add(shard);
    }
    rig.root.add(iceGroup);

    this.animatedEffects.push((elapsed) => {
      iceGroup.rotation.y = -elapsed * 0.65;
      iceGroup.position.y = 1.75 + Math.sin(elapsed * 1.8) * 0.15;
    });

    return rig;
  }

  // =========================================================================
  // 10. UPPER MOON FOUR — NAKIME (Biwa Mistress on Central Tatami Dais)
  // =========================================================================
  _buildNakime() {
    const rig = this._createHumanoidBase({
      scale: 1.02,
      skin: 0xe6e0de,
      uniformColor: 0x161218,
      haoriColor: 0x1c141c,
      hakamaColor: 0x140f16,
      beltColor: 0x702026,
      faceOpts: { singleEye: true },
      seated: true,
    });

    // Long cascading jet-black bangs draping over face & shoulders
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x0d0b0e, roughness: 0.72 });
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 12), hairMat);
    hairCap.position.y = 0.04;
    rig.headGroup.add(hairCap);

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const drape = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.15, 0.08), hairMat);
      drape.position.set(Math.sin(a) * 0.28, -0.42, Math.cos(a) * 0.26);
      // Leave slight gap in front for her single glowing golden demon eye
      if (Math.cos(a) > 0.85) drape.position.x += 0.14;
      rig.headGroup.add(drape);
    }

    // Arms poised playing the Biwa across her lap
    rig.leftArm.rotation.set(-0.95, -0.45, 0.35);
    rig.rightArm.rotation.set(-0.85, 0.45, -0.35);

    // Traditional wooden Biwa held in her lap
    const biwa = new THREE.Group();
    biwa.position.set(0.05, 0.88, 0.56);
    biwa.rotation.z = -0.82;
    const body = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 14, 12),
      this.world.mats.biwaWood
    );
    body.scale.set(0.76, 1.28, 0.3);
    biwa.add(body);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.9, 0.09), this.world.mats.woodBeam);
    neck.position.set(0, 0.85, 0.02);
    biwa.add(neck);
    rig.root.add(biwa);

    this.animatedEffects.push((elapsed) => {
      rig.rightArm.rotation.z = -0.35 + Math.sin(elapsed * 2.8) * 0.08;
    });

    return rig;
  }

  /**
   * Triggers a dramatic burst of Breathing / Blood Demon Art aura on a specific character.
   */
  pulseCharacter(characterId) {
    if (this.auraPulses.has(characterId)) {
      this.auraPulses.set(characterId, 1.0);
    }
  }

  /**
   * Returns world camera focus coordinates (position & lookAt) for any character in the roster.
   */
  getCharacterFocusView(characterId) {
    const entry = this.characters.get(characterId);
    if (!entry) return null;
    const { meta, wrapper } = entry;
    const targetPos = wrapper.position.clone().add(new THREE.Vector3(0, 1.65, 0));
    const camPos = wrapper.position.clone().add(new THREE.Vector3(...meta.camOffset));
    return { pos: camPos, lookAt: targetPos, meta };
  }

  /**
   * Per-frame animation loop for all 10 characters & Breathing/Blood Demon Art VFX.
   */
  update(elapsed, delta) {
    const dt = Math.min(delta, 0.05);

    for (let i = 0; i < this.animatedEffects.length; i++) {
      this.animatedEffects[i](elapsed, dt);
    }

    let idx = 0;
    this.characters.forEach((entry, id) => {
      idx += 1;
      // Subtle heroic idle breathing bob
      if (id !== 'nakime') {
        entry.rig.torso.position.y = 1.65 + Math.sin(elapsed * 2.1 + idx) * 0.032;
      }

      // Highlight aura pulse when selected/clicked
      let pulse = this.auraPulses.get(id) || 0;
      if (pulse > 0) {
        pulse = Math.max(0, pulse - dt * 1.3);
        this.auraPulses.set(id, pulse);
      }
      entry.aura.ring.scale.setScalar(1 + pulse * 0.55 + Math.sin(elapsed * 2.5 + idx) * 0.04);
      entry.aura.ring.material.opacity = 0.42 + pulse * 0.52;
      entry.aura.glowLight.intensity = 1.4 + pulse * 3.8;
    });
  }
}
