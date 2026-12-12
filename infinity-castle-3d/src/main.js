import { CastleEngine } from './scene/CastleEngine.js';
import { BiwaAudio } from './audio/BiwaAudio.js';
import { CHARACTER_ROSTER } from './scene/DemonSlayerCharacters.js';
import {
  CHARACTER_IMAGES,
  PAGE_DOOR_CONFIG,
  InfinityCastleDoorTransition,
} from './pages/PageTransition.js';

const TOTAL_CHAPTERS = 5;

const audio = new BiwaAudio();
const canvas = document.getElementById('castle-canvas');

// UI Elements
const preloader = document.getElementById('shoji-preloader');
const crestStatus = document.getElementById('crest-status');
const btnNakimeEnter = document.getElementById('btn-nakime-enter');

const pageNavLinks = Array.from(document.querySelectorAll('.page-nav-link'));
const sitePages = Array.from(document.querySelectorAll('.site-page'));

const navLinks = Array.from(document.querySelectorAll('.nav-link'));
const spineNodes = Array.from(document.querySelectorAll('.spine-node'));
const spineFill = document.getElementById('spine-fill');
const panels = Array.from(document.querySelectorAll('.chapter-panel'));
const moodPills = Array.from(document.querySelectorAll('.mood-pill'));
const formationBtns = Array.from(document.querySelectorAll('.formation-btn'));

const btnAudio = document.getElementById('btn-audio');
const audioDot = document.getElementById('audio-dot');
const audioLabel = document.getElementById('audio-label');
const btnZen = document.getElementById('btn-zen');
const btnExitZen = document.getElementById('btn-exit-zen');
const btnBiwaMain = document.getElementById('btn-biwa-main');
const btnFreeToggle = document.getElementById('btn-free-toggle');
const exploreLabel = document.getElementById('explore-label');
const btnGravityFlip = document.getElementById('btn-gravity-flip');
const gravityBtnLabel = document.getElementById('gravity-btn-label');

const sliderBloom = document.getElementById('slider-bloom');
const valBloom = document.getElementById('val-bloom');
const sliderFog = document.getElementById('slider-fog');
const valFog = document.getElementById('val-fog');

const teleElev = document.getElementById('tele-elev');
const teleGrav = document.getElementById('tele-grav');
const teleShifts = document.getElementById('tele-shifts');
const cardChamberCount = document.getElementById('card-chamber-count');

const toastEl = document.getElementById('resonance-toast');
const toastText = document.getElementById('toast-text');
const rosterSlayersEl = document.getElementById('roster-slayers');
const rosterDemonsEl = document.getElementById('roster-demons');
const showdownTitleEl = document.getElementById('showdown-title');
const showdownSubtitleEl = document.getElementById('showdown-subtitle');
const subtabBtns = Array.from(document.querySelectorAll('.subtab-btn'));
const subtabPanes = Array.from(document.querySelectorAll('.subtab-pane'));
const aboutGalleryEl = document.getElementById('about-character-gallery');
const heroHdPoster = document.getElementById('hero-hd-poster');
const fightCinemaScreen = document.getElementById('fight-cinema-screen');
const fightPlaylistGrid = document.getElementById('fight-playlist-grid');
const theaterActiveBadge = document.getElementById('theater-active-badge');
const theaterKanji = document.getElementById('theater-kanji');
const theaterTitle = document.getElementById('theater-title');
const theaterDesc = document.getElementById('theater-desc');
const theaterYtLink = document.getElementById('theater-yt-link');

/**
 * Verified Official 1080p/4K Crunchyroll & Sony Pictures Infinity Castle Fight Videos.
 */
const FIGHT_SCENES = [
  {
    id: 'HFAzgHHITVM',
    kanji: '炭治郎・義勇 vs 猗窩座',
    shortTitle: 'Tanjiro & Giyu vs Akaza',
    title: 'Tanjiro and Giyu vs Akaza — Infinity Castle Battle',
    tag: 'Crunchyroll Official · 1080p HD',
    desc: 'Sun Breathing & Water Breathing collide against Upper Moon Three Akaza’s Destructive Death: Compass Needle inside the shifting wooden halls.',
  },
  {
    id: 'jERDWz6UX5Y',
    kanji: '伊黒・蜜璃 無限城突入',
    shortTitle: 'Obanai & Mitsuri Enter Castle',
    title: 'Serpent Hashira Obanai & Love Hashira Mitsuri Enter Infinity Castle',
    tag: 'Crunchyroll Official · 1080p HD',
    desc: 'Love Hashira Mitsuri Kanroji and Serpent Hashira Obanai Iguro charge side-by-side through the collapsing shoji corridors of the Infinity Castle.',
  },
  {
    id: 'eP_ebTYZzU0',
    kanji: 'しのぶ vs 上弦ノ弐・童磨',
    shortTitle: 'Shinobu vs Upper Moon Doma',
    title: 'Insect Hashira Shinobu vs Upper Moon Two Doma',
    tag: 'Crunchyroll Official · 1080p HD',
    desc: 'Lightning-fast Insect Breathing thrusts clash against Upper Moon Two Doma’s freezing Blood Demon Art lotus chamber.',
  },
  {
    id: 'RGr9-6aqGec',
    kanji: '善逸 vs 上弦ノ陸・獪岳',
    shortTitle: 'Zenitsu vs Upper Moon Kaigaku',
    title: 'Zenitsu Agatsuma vs Upper Moon Six Kaigaku',
    tag: 'Crunchyroll Official · 1080p HD',
    desc: 'Thunder Breathing reaches its blazing climax in a high-speed duel across the glowing lantern-lit chasm of the Infinity Castle.',
  },
  {
    id: 'x7uLutVRBfI',
    kanji: '無限城・最終決戦 本予告',
    shortTitle: 'Infinity Castle Main Battle',
    title: 'Infinity Castle — Official Main Battle Trailer',
    tag: 'Sony Pictures Official · 4K / HD',
    desc: 'All Demon Slayers, Hashiras, and Upper Moon Demons clash simultaneously across Nakime’s boundless shifting timber fortress.',
  },
];

let activeFightId = FIGHT_SCENES[0].id;

const contactForm = document.getElementById('contact-form');
const contactSuccess = document.getElementById('contact-success');
const contactSuccessDetail = document.getElementById('contact-success-detail');
const btnSendAnother = document.getElementById('btn-send-another');

let currentSitePage = 'home';
let currentChapter = 0;
let activeCharacterId = null;
let toastTimer = null;
let wheelCooldown = 0;
let entranceOpened = false;

function showToast(msg) {
  toastText.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('show');
  }, 2800);
}

function syncAudioUI(isOn) {
  audioDot.classList.toggle('on', isOn);
  audioLabel.textContent = isOn ? 'Biwa Audio On' : 'Sound Off';
}

// Initialize 3D Infinity Castle Engine
const engine = new CastleEngine(canvas, {
  onChamberClick: (chamberName) => {
    if (currentSitePage !== 'home') return;
    audio.playBiwaStrum(0.85);
    pulseBiwaButton();
    showToast(`BIWA RESONANCE — ${chamberName} Shifted`);
  },
  onCharacterClick: (meta) => {
    if (currentSitePage !== 'home') return;
    audio.playWoodTap();
    selectCharacterUI(meta.id, false);
    if (currentChapter !== 3) {
      goToChapter(3, false, true);
    }
  },
  onTelemetry: (t) => {
    const sign = t.elevation >= 0 ? '+' : '';
    teleElev.textContent = `${sign}${t.elevation}m`;
    teleGrav.textContent = t.gravity;
    teleShifts.textContent = String(t.shifts).padStart(2, '0');
  },
});

// Initialize Real Infinity Castle Shoji Door Page Transition Controller
const doorTransition = new InfinityCastleDoorTransition({ audio, engine });

// Display real procedural chamber count
const initStats = engine.getStats();
if (cardChamberCount) {
  cardChamberCount.textContent = `${initStats.chambers}`;
}

// =========================================================================
// SEPARATE WEBSITE PAGES NAVIGATION (Home | About Us | Contact)
// Clicking any page slams shut & opens the REAL Infinity Castle Wooden Shoji
// Doors featuring the real searched Demon Slayer character pictures!
// =========================================================================
function setActiveSitePageImmediate(pageKey) {
  currentSitePage = pageKey;
  document.body.dataset.page = pageKey;

  pageNavLinks.forEach((btn) =>
    btn.classList.toggle('active', btn.dataset.pageTarget === pageKey)
  );
  sitePages.forEach((el) =>
    el.classList.toggle('active', el.dataset.sitePage === pageKey)
  );

  // Scroll page back to top smoothly
  const activePageEl = document.getElementById(`page-${pageKey}`);
  if (activePageEl) activePageEl.scrollTop = 0;

  // Stop embedded HD videos cleanly when leaving About Us so audio never lingers
  if (pageKey !== 'about') {
    const activeScene = FIGHT_SCENES.find((s) => s.id === activeFightId) || FIGHT_SCENES[0];
    if (fightCinemaScreen && fightCinemaScreen.querySelector('iframe')) {
      loadFightScene(activeScene, false);
    }
    if (heroHdPoster && heroHdPoster.querySelector('iframe')) {
      heroHdPoster.innerHTML = `
        <img
          src="https://i.ytimg.com/vi/wyiZWYMilgk/maxresdefault.jpg"
          alt="Demon Slayer: Infinity Castle Official HD Trailer"
          class="castle-scene-img"
        />
        <div class="hd-play-overlay">
          <button class="hd-play-btn" title="Play Official 1080p HD Infinity Castle Trailer">
            <span class="play-triangle">▶</span>
          </button>
          <span class="hd-badge-pill">1080P HD · OFFICIAL CRUNCHYROLL TRAILER</span>
        </div>
      `;
    }
  }

  // Adjust 3D background camera to harmonize with the active page
  if (pageKey === 'about') {
    setFreeExploreUI(false);
    engine.setChapter(2);
  } else if (pageKey === 'contact') {
    setFreeExploreUI(false);
    engine.setChapter(3);
  } else {
    engine.setChapter(currentChapter);
  }
}

async function navigateToPageWithRealDoor(pageKey, customDoorConfig = null, afterSwitch = null) {
  // Ensure audio is unlocked when clicking a nav link
  if (!audio.enabled) {
    await audio.unlockAndEnable(true);
    syncAudioUI(audio.enabled);
  }

  const config = customDoorConfig || PAGE_DOOR_CONFIG[pageKey] || PAGE_DOOR_CONFIG.home;

  await doorTransition.transitionTo(config, () => {
    setActiveSitePageImmediate(pageKey);
    if (typeof afterSwitch === 'function') {
      afterSwitch();
    }
  });

  showToast(`${config.kanji} — ${config.title}`);
}

// Bind all primary page nav links & cross-page buttons
document.querySelectorAll('[data-page-target]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.pageTarget;
    navigateToPageWithRealDoor(target);
  });
});

document.getElementById('brand-home').addEventListener('click', () => {
  navigateToPageWithRealDoor('home', PAGE_DOOR_CONFIG.home, () => {
    goToChapter(0);
  });
});

// =========================================================================
// BUILD INTERACTIVE 10-FIGHTER ROSTER (HOME) & OFFICIAL GALLERY (ABOUT US)
// =========================================================================
const charChips = new Map();
function buildCharacterRosterAndGallery() {
  CHARACTER_ROSTER.forEach((char) => {
    const imgSrc = CHARACTER_IMAGES[char.id];

    // 1. Compact Home Showdown Roster Chip
    const btn = document.createElement('button');
    btn.className = 'char-chip';
    btn.style.setProperty('--chip-accent', char.accent);
    btn.innerHTML = `
      <span class="char-dot"></span>
      <span class="char-meta">
        <span class="char-name">${char.name}</span>
        <span class="char-role">${char.role}</span>
      </span>
    `;
    btn.addEventListener('click', () => {
      audio.playWoodTap();
      selectCharacterUI(char.id, true);
    });
    if (char.faction === 'slayer') {
      rosterSlayersEl.appendChild(btn);
    } else {
      rosterDemonsEl.appendChild(btn);
    }
    charChips.set(char.id, btn);

    // 2. Full Official Anime Portrait Card on About Us Page
    if (aboutGalleryEl && imgSrc) {
      const card = document.createElement('button');
      card.className = 'char-gallery-card';
      card.style.setProperty('--card-accent', char.accent);
      card.innerHTML = `
        <div class="char-gallery-img-wrap">
          <img src="${imgSrc}" alt="${char.name} Official Anime Portrait" loading="lazy" />
          <span class="char-gallery-faction">${char.faction === 'slayer' ? 'Demon Slayer' : 'Upper Moon'}</span>
        </div>
        <div class="char-gallery-body">
          <span class="cg-jp">${char.jp}</span>
          <span class="cg-name">${char.name}</span>
          <span class="cg-role">${char.role}</span>
          <span class="cg-door-cta">Open Shoji Door →</span>
        </div>
      `;
      // Clicking any character portrait slams the REAL Infinity Castle door featuring THAT character
      // and opens directly into their 3D Showdown close-up!
      card.addEventListener('click', () => {
        const partnerImg =
          char.faction === 'slayer' ? CHARACTER_IMAGES.kokushibo : CHARACTER_IMAGES.tanjiro;
        const partnerName = char.faction === 'slayer' ? 'Kokushibo' : 'Tanjiro Kamado';
        const partnerRole =
          char.faction === 'slayer' ? 'Upper Moon One · Challenger' : 'Demon Slayer · Challenger';

        const charDoorConfig = {
          kanji: char.jp,
          title: `${char.name.toUpperCase()} · 3D ARENA`,
          subtitle: `${char.role} · ${char.technique}`,
          leftImg: imgSrc,
          leftName: char.name,
          leftRole: char.role,
          rightImg: partnerImg,
          rightName: partnerName,
          rightRole: partnerRole,
          accent: char.accent,
        };

        navigateToPageWithRealDoor('home', charDoorConfig, () => {
          goToChapter(3, false, true);
          selectCharacterUI(char.id, true);
        });
      });
      aboutGalleryEl.appendChild(card);
    }
  });
}

function selectCharacterUI(characterId, triggerCamera = true) {
  activeCharacterId = characterId;
  charChips.forEach((btn, id) => btn.classList.toggle('active', id === characterId));

  if (!characterId) {
    showdownTitleEl.textContent = 'Hashiras & Tanjiro vs Upper Moons';
    showdownSubtitleEl.textContent =
      'All 10 fighters face off across the central Infinity Castle arena. Click any fighter to zoom in.';
    if (triggerCamera) {
      engine.focusCharacter(null);
    }
    return;
  }

  const meta = CHARACTER_ROSTER.find((c) => c.id === characterId);
  if (!meta) return;

  if (triggerCamera) {
    engine.focusCharacter(characterId);
  }
  showdownTitleEl.textContent = `${meta.name} (${meta.jp})`;
  showdownSubtitleEl.innerHTML = `<strong>${meta.role}</strong> · ${meta.technique}`;
  showToast(`${meta.jp} · ${meta.name.toUpperCase()} — ${meta.technique}`);
}

buildCharacterRosterAndGallery();

// =========================================================================
// HD INFINITY CASTLE HERO VIDEO & FIGHT SCENES CINEMA THEATER (1080P HD)
// =========================================================================
function buildYouTubeEmbedIframe(videoId, title, autoplay = true) {
  const iframe = document.createElement('iframe');
  const params = new URLSearchParams({
    autoplay: autoplay ? '1' : '0',
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
    vq: 'hd1080',
  });
  iframe.src = `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
  iframe.title = title;
  iframe.allow =
    'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
  iframe.allowFullscreen = true;
  return iframe;
}

function pauseCastleAmbienceForVideo() {
  if (audio.enabled) {
    audio.toggle();
    syncAudioUI(false);
  }
}

// About Us Hero 1080p HD Infinity Castle Trailer Player
if (heroHdPoster) {
  heroHdPoster.addEventListener('click', () => {
    pauseCastleAmbienceForVideo();
    heroHdPoster.innerHTML = '';
    heroHdPoster.appendChild(
      buildYouTubeEmbedIframe(
        'wyiZWYMilgk',
        'Demon Slayer: Kimetsu no Yaiba Infinity Castle Official Trailer (HD)',
        true
      )
    );
    showToast('1080P HD — PLAYING OFFICIAL INFINITY CASTLE TRAILER');
  });
}

// Build & Control the 5-Scene HD Fight Theater
const fightCards = new Map();

function loadFightScene(scene, autoplay = false) {
  activeFightId = scene.id;
  fightCards.forEach((el, id) => el.classList.toggle('active', id === scene.id));

  theaterActiveBadge.textContent = `NOW FEATURED · ${scene.shortTitle.toUpperCase()}`;
  theaterKanji.textContent = scene.kanji;
  theaterTitle.textContent = scene.title;
  theaterDesc.textContent = scene.desc;
  theaterYtLink.href = `https://www.youtube.com/watch?v=${scene.id}`;

  fightCinemaScreen.innerHTML = '';
  if (autoplay) {
    pauseCastleAmbienceForVideo();
    fightCinemaScreen.appendChild(buildYouTubeEmbedIframe(scene.id, scene.title, true));
    showToast(`1080P HD FIGHT — ${scene.shortTitle.toUpperCase()}`);
  } else {
    const poster = document.createElement('div');
    poster.className = 'hd-poster-stage theater-poster';
    poster.innerHTML = `
      <img
        src="https://i.ytimg.com/vi/${scene.id}/maxresdefault.jpg"
        onerror="this.src='https://i.ytimg.com/vi/${scene.id}/hqdefault.jpg'"
        alt="${scene.title}"
        class="theater-poster-img"
      />
      <div class="hd-play-overlay">
        <button class="hd-play-btn large" title="Play HD Fight Scene">
          <span class="play-triangle">▶</span>
        </button>
        <span class="hd-badge-pill">PLAY 1080P HD · ${scene.shortTitle.toUpperCase()}</span>
      </div>
    `;
    poster.addEventListener('click', () => loadFightScene(scene, true));
    fightCinemaScreen.appendChild(poster);
  }
}

if (fightPlaylistGrid) {
  FIGHT_SCENES.forEach((scene) => {
    const card = document.createElement('button');
    card.className = 'fight-card';
    card.innerHTML = `
      <div class="fight-thumb-wrap">
        <img
          src="https://i.ytimg.com/vi/${scene.id}/hqdefault.jpg"
          alt="${scene.shortTitle}"
          loading="lazy"
        />
        <span class="fight-hd-chip">1080P HD</span>
        <span class="fight-play-mini">▶</span>
      </div>
      <div class="fight-card-meta">
        <span class="fc-kanji">${scene.kanji}</span>
        <span class="fc-title">${scene.shortTitle}</span>
        <span class="fc-tag">${scene.tag}</span>
      </div>
    `;
    card.addEventListener('click', () => {
      audio.playWoodTap();
      loadFightScene(scene, true);
    });
    fightPlaylistGrid.appendChild(card);
    fightCards.set(scene.id, card);
  });

  // Load Scene 1 poster on ready (clicks immediately play 1080p HD!)
  loadFightScene(FIGHT_SCENES[0], false);
}

// =========================================================================
// OPENING NAKIME BIWA SOUND & REAL INFINITY CASTLE SHOJI DOORS PRELOADER
// =========================================================================
function openCastleWithNakimeSound() {
  if (entranceOpened) return;
  entranceOpened = true;
  preloader.classList.remove('awaiting-click');

  audio.playNakimeOpening();
  syncAudioUI(audio.enabled);

  setTimeout(() => {
    preloader.classList.add('opened');
    engine.triggerShift('labyrinth');
    pulseBiwaButton();
    showToast('琵琶の響き — NAKIME SUMMONED THE INFINITY CASTLE');
  }, 240);
}

requestAnimationFrame(async () => {
  const autoUnlocked = await audio.unlockAndEnable(false);
  if (autoUnlocked) {
    setTimeout(() => openCastleWithNakimeSound(), 320);
  } else {
    crestStatus.textContent = 'CLICK ANYWHERE OR PRESS ANY KEY TO HEAR NAKIME’S BIWA';
    preloader.classList.add('awaiting-click');

    const handleFirstGesture = async (e) => {
      if (entranceOpened) return;
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
      window.removeEventListener('keydown', handleFirstGesture);
      preloader.removeEventListener('click', handleFirstGesture);
      btnNakimeEnter.removeEventListener('click', handleFirstGesture);
      await audio.unlockAndEnable(true);
      openCastleWithNakimeSound();
    };

    preloader.addEventListener('click', handleFirstGesture, { once: true });
    btnNakimeEnter.addEventListener('click', handleFirstGesture, { once: true });
    window.addEventListener('keydown', handleFirstGesture, { once: true });
  }
});

// =========================================================================
// HOME PAGE 3D CHAPTERS & INTERACTIONS
// =========================================================================
function pulseBiwaButton() {
  btnBiwaMain.classList.add('strummed');
  setTimeout(() => btnBiwaMain.classList.remove('strummed'), 260);
}

function triggerBiwa(formation = null, label = null) {
  audio.playBiwaStrum(1.0);
  pulseBiwaButton();
  const count = engine.triggerShift(formation);
  teleShifts.textContent = String(count).padStart(2, '0');
  showToast(label || `BIWA RESONANCE #${String(count).padStart(2, '0')} — Chambers Rearranged`);
}

function setFreeExploreUI(enabled) {
  engine.setFreeExplore(enabled);
  btnFreeToggle.classList.toggle('active', enabled);
  exploreLabel.textContent = enabled ? 'Free Flight ON' : '3D Free-Look';
}

function goToChapter(index, withShift = false, preserveCharacterFocus = false) {
  const clamped = Math.max(0, Math.min(TOTAL_CHAPTERS - 1, index));
  if (clamped === currentChapter && !withShift && !preserveCharacterFocus) return;
  currentChapter = clamped;

  navLinks.forEach((el) => el.classList.toggle('active', Number(el.dataset.chapter) === clamped));
  spineNodes.forEach((el) => el.classList.toggle('active', Number(el.dataset.chapter) === clamped));
  panels.forEach((el) => el.classList.toggle('active', Number(el.dataset.panel) === clamped));

  const progressPct = (clamped / (TOTAL_CHAPTERS - 1)) * 100;
  spineFill.style.height = `${progressPct}%`;

  if (clamped === 4) {
    engine.setChapter(clamped);
    setFreeExploreUI(true);
  } else {
    setFreeExploreUI(false);
    if (!preserveCharacterFocus) {
      selectCharacterUI(null, false);
      engine.setChapter(clamped);
    }
  }

  if (withShift) {
    triggerBiwa(null, 'ENTERING THE FINAL SHOWDOWN');
  } else if (!preserveCharacterFocus) {
    audio.playWoodTap();
  }
}

// Subtabs inside Showdown & Biwa card
subtabBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.subtab;
    subtabBtns.forEach((b) => b.classList.toggle('active', b === btn));
    subtabPanes.forEach((p) => p.classList.toggle('active', p.dataset.pane === tab));
    audio.playWoodTap();
  });
});

document.getElementById('btn-all-fighters').addEventListener('click', () => {
  audio.playWoodTap();
  selectCharacterUI(null, true);
  showToast('SHOWDOWN WIDE VIEW — All 10 Fighters');
});

navLinks.forEach((btn) =>
  btn.addEventListener('click', () => goToChapter(Number(btn.dataset.chapter)))
);
spineNodes.forEach((btn) =>
  btn.addEventListener('click', () => goToChapter(Number(btn.dataset.chapter)))
);
document.querySelectorAll('[data-goto]').forEach((btn) =>
  btn.addEventListener('click', () => goToChapter(Number(btn.dataset.goto)))
);

document.getElementById('btn-enter').addEventListener('click', () => goToChapter(3, true));
document.getElementById('btn-hero-biwa').addEventListener('click', () => triggerBiwa());
btnBiwaMain.addEventListener('click', () => triggerBiwa());

btnGravityFlip.addEventListener('click', () => {
  const inverted = engine.toggleGravityFlip();
  audio.playBiwaStrum(1.0);
  pulseBiwaButton();
  gravityBtnLabel.textContent = inverted ? 'Restore Gravity (+1G)' : 'Invert Gravity (180°)';
  showToast(inverted ? 'GRAVITY INVERTED — Ceiling Becomes Floor' : 'GRAVITY RESTORED — Standard Axis');
});

document.getElementById('btn-slide-shoji').addEventListener('click', () => {
  triggerBiwa(null, 'SHOJI LATTICE DOORS SHIFTED');
});

formationBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const formation = btn.dataset.formation;
    formationBtns.forEach((b) => b.classList.toggle('active', b === btn));
    const name = btn.querySelector('.f-name')?.textContent || formation;
    triggerBiwa(formation, `FORMATION LOCKED — ${name.toUpperCase()}`);
  });
});

sliderBloom.addEventListener('input', (e) => {
  const v = parseFloat(e.target.value);
  valBloom.textContent = v.toFixed(2);
  engine.setBloomIntensity(v);
});

sliderFog.addEventListener('input', (e) => {
  const v = parseFloat(e.target.value);
  valFog.textContent = v.toFixed(4);
  engine.setFogDensity(v);
});

document.getElementById('btn-studio-shift').addEventListener('click', () => triggerBiwa());
document.getElementById('btn-reset-view').addEventListener('click', () => {
  setFreeExploreUI(false);
  engine.setChapter(4);
  setTimeout(() => setFreeExploreUI(true), 650);
  audio.playWoodTap();
  showToast('CAMERA VANTAGE RESET');
});

moodPills.forEach((pill) => {
  pill.addEventListener('click', () => {
    const mood = pill.dataset.mood;
    moodPills.forEach((p) => p.classList.toggle('active', p === pill));
    const preset = engine.setMood(mood);
    sliderBloom.value = String(preset.bloomStrength);
    valBloom.textContent = preset.bloomStrength.toFixed(2);
    sliderFog.value = String(preset.fogDensity);
    valFog.textContent = preset.fogDensity.toFixed(4);
    audio.playWoodTap();
    showToast(`ATMOSPHERE — ${preset.name.toUpperCase()} (${preset.kanji})`);
  });
});

btnFreeToggle.addEventListener('click', () => {
  const next = !engine.freeExplore;
  setFreeExploreUI(next);
  audio.playWoodTap();
  showToast(next ? '3D FREE-LOOK ENABLED — Drag to Orbit · WASD to Fly' : 'GUIDED SPATIAL JOURNEY RESUMED');
});

btnAudio.addEventListener('click', () => {
  const active = audio.toggle();
  syncAudioUI(active);
  showToast(active ? 'SOUND ACTIVATED — Biwa & Castle Ambience' : 'SOUND MUTED');
});

btnZen.addEventListener('click', () => {
  document.body.classList.add('zen-mode');
});
btnExitZen.addEventListener('click', () => {
  document.body.classList.remove('zen-mode');
});

// =========================================================================
// CONTACT FORM INTERACTION (Kasugai Crow Dispatch)
// =========================================================================
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = new FormData(contactForm);
    const senderName = String(formData.get('name') || 'Traveler').trim();
    audio.playBiwaStrum(1.0);
    engine.triggerShift();
    contactForm.classList.add('hidden');
    contactSuccessDetail.textContent = `Thank you, ${senderName}. Your Kasugai Crow scroll has echoed through Nakime’s Biwa Sanctuary and reached our team.`;
    contactSuccess.classList.add('visible');
    showToast('鴉の伝令 — MESSAGE DISPATCHED THROUGH THE CASTLE');
  });
}

if (btnSendAnother) {
  btnSendAnother.addEventListener('click', () => {
    audio.playWoodTap();
    contactForm.reset();
    contactSuccess.classList.remove('visible');
    contactForm.classList.remove('hidden');
  });
}

// Scroll wheel chapter navigation (active ONLY on Home page when not in Free Explore)
window.addEventListener(
  'wheel',
  (e) => {
    if (currentSitePage !== 'home' || engine.freeExplore) return;
    const now = performance.now();
    if (now < wheelCooldown) return;
    if (Math.abs(e.deltaY) < 28) return;
    wheelCooldown = now + 750;
    if (e.deltaY > 0 && currentChapter < TOTAL_CHAPTERS - 1) {
      goToChapter(currentChapter + 1);
    } else if (e.deltaY < 0 && currentChapter > 0) {
      goToChapter(currentChapter - 1);
    }
  },
  { passive: true }
);

// Keyboard shortcuts (ignored while typing inside Contact form inputs/textareas)
window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
  if (!entranceOpened) return;
  if (e.code === 'Space' && currentSitePage === 'home') {
    e.preventDefault();
    triggerBiwa();
  } else if (e.code === 'KeyZ') {
    document.body.classList.toggle('zen-mode');
  } else if (currentSitePage === 'home' && !engine.freeExplore) {
    if (e.code === 'ArrowDown' || e.code === 'PageDown') {
      goToChapter(currentChapter + 1);
    } else if (e.code === 'ArrowUp' || e.code === 'PageUp') {
      goToChapter(currentChapter - 1);
    }
  }
});
