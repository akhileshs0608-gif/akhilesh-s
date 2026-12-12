/**
 * Real Infinity Castle Sliding Wooden Shoji Door Page Transition Controller.
 * Uses real official Demon Slayer character images sourced from the Kimetsu no Yaiba Wiki
 * framed directly on left & right Japanese wooden kumiko sliding doors, synchronized with
 * Nakime's Biwa sound and 3D castle shifts.
 */

export const CHARACTER_IMAGES = {
  tanjiro: './assets/characters/tanjiro.webp',
  mitsuri: './assets/characters/mitsuri.webp',
  obanai: './assets/characters/obanai.webp',
  giyu: './assets/characters/giyu.webp',
  gyomei: './assets/characters/gyomei.webp',
  sanemi: './assets/characters/sanemi.webp',
  kokushibo: './assets/characters/kokushibo.webp',
  akaza: './assets/characters/akaza.webp',
  doma: './assets/characters/doma.webp',
  nakime: './assets/characters/nakime.webp',
  infinity_castle: './assets/characters/infinity_castle.webp',
};

export const PAGE_DOOR_CONFIG = {
  home: {
    kanji: '序・無限城',
    title: 'HOME · INFINITY CASTLE',
    subtitle: 'Tanjiro Kamado & Demon Slayer Corps Enter the Labyrinth',
    leftImg: CHARACTER_IMAGES.tanjiro,
    leftName: 'Tanjiro Kamado',
    leftRole: 'Sun Breathing · Demon Slayer',
    rightImg: CHARACTER_IMAGES.giyu,
    rightName: 'Giyu Tomioka',
    rightRole: 'Water Hashira (水柱)',
    accent: '#ff9642',
  },
  about: {
    kanji: '壱・柱と鬼',
    title: 'ABOUT US · THE FORTRESS',
    subtitle: 'Love Hashira Mitsuri Kanroji & Serpent Hashira Obanai Iguro',
    leftImg: CHARACTER_IMAGES.mitsuri,
    leftName: 'Mitsuri Kanroji',
    leftRole: 'Love Hashira (恋柱)',
    rightImg: CHARACTER_IMAGES.obanai,
    rightName: 'Obanai Iguro',
    rightRole: 'Serpent Hashira (蛇柱)',
    accent: '#ff7cb8',
  },
  contact: {
    kanji: '弐・琵琶の座',
    title: 'CONTACT · NAKIME’S SANCTUARY',
    subtitle: 'Upper Moon Four Nakime & Upper Moon One Kokushibo',
    leftImg: CHARACTER_IMAGES.nakime,
    leftName: 'Nakime',
    leftRole: 'Upper Moon Four (上弦ノ肆)',
    rightImg: CHARACTER_IMAGES.kokushibo,
    rightName: 'Kokushibo',
    rightRole: 'Upper Moon One (上弦ノ壱)',
    accent: '#c95cff',
  },
};

export class InfinityCastleDoorTransition {
  constructor({ audio, engine }) {
    this.audio = audio;
    this.engine = engine;
    this.isAnimating = false;

    this.overlay = document.getElementById('castle-door-transition');
    this.leftImgEl = document.getElementById('door-img-left');
    this.leftNameEl = document.getElementById('door-name-left');
    this.leftRoleEl = document.getElementById('door-role-left');
    this.rightImgEl = document.getElementById('door-img-right');
    this.rightNameEl = document.getElementById('door-name-right');
    this.rightRoleEl = document.getElementById('door-role-right');

    this.kanjiEl = document.getElementById('door-plaque-kanji');
    this.titleEl = document.getElementById('door-plaque-title');
    this.subtitleEl = document.getElementById('door-plaque-sub');
  }

  /**
   * Slams the real wooden Infinity Castle shoji doors shut with real character pictures
   * & Nakime's Biwa sound, executes `onClosedSwitch()` while hidden behind the doors,
   * then slides the doors wide open to reveal the destination page!
   */
  async transitionTo(config, onClosedSwitch) {
    if (this.isAnimating) return;
    this.isAnimating = true;

    // Populate real searched character images & wooden door nameplate
    this.leftImgEl.src = config.leftImg;
    this.leftImgEl.alt = config.leftName;
    this.leftNameEl.textContent = config.leftName;
    this.leftRoleEl.textContent = config.leftRole;

    this.rightImgEl.src = config.rightImg;
    this.rightImgEl.alt = config.rightName;
    this.rightNameEl.textContent = config.rightName;
    this.rightRoleEl.textContent = config.rightRole;

    this.kanjiEl.textContent = config.kanji;
    this.titleEl.textContent = config.title;
    this.subtitleEl.textContent = config.subtitle;
    this.overlay.style.setProperty('--door-accent', config.accent || '#f6cf86');

    // Step 1: Activate overlay (doors start open off-screen) -> then SLAM SHUT with Biwa strum!
    this.overlay.classList.remove('doors-closed', 'doors-opening');
    this.overlay.classList.add('active');

    // Force browser reflow so CSS slide-shut animation always fires cleanly
    void this.overlay.offsetWidth;

    if (this.audio) {
      this.audio.playBiwaStrum(1.0);
    }
    this.overlay.classList.add('doors-closed');

    // Wait for wooden doors to slam shut & meet at the center golden seam
    await this._wait(470);

    // Switch active page & shift 3D Infinity Castle architecture behind the closed doors!
    if (typeof onClosedSwitch === 'function') {
      onClosedSwitch();
    }
    if (this.engine) {
      this.engine.triggerShift();
    }

    // Dramatic beat so the user clearly admires the real Infinity Castle doors & real character portraits
    await this._wait(760);

    // Step 2: Second Biwa resonance pulse -> Slide the wooden Shoji doors WIDE OPEN!
    if (this.audio) {
      this.audio.playBiwaStrum(0.85);
    }
    this.overlay.classList.add('doors-opening');
    this.overlay.classList.remove('doors-closed');

    await this._wait(760);

    this.overlay.classList.remove('active', 'doors-opening');
    this.isAnimating = false;
  }

  _wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
