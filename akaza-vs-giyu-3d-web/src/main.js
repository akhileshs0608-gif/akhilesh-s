import { VideoStage3D, VIDEO_FOCUS_PRESETS } from './scene/VideoStage3D.js';
import { FightAudio } from './audio/FightAudio.js';

const canvas = document.getElementById('fight-canvas');
const video = document.getElementById('fight-video');
const battleAudio = new FightAudio();

const timelineSlider = document.getElementById('timeline-slider');
const timeReadout = document.getElementById('time-readout');
const videoStatusPill = document.getElementById('video-status-pill');

const btnPlayPause = document.getElementById('btn-play-pause');
const playPauseIcon = document.getElementById('play-pause-icon');
const centerPlayBtn = document.getElementById('center-play-btn');

const btnSound = document.getElementById('btn-sound');
const soundDot = document.getElementById('sound-dot');
const soundLabel = document.getElementById('sound-label');
const inputLocalVideo = document.getElementById('input-local-video');

const btnClean = document.getElementById('btn-clean');
const btnShowHud = document.getElementById('btn-show-hud');
const btnResetCam = document.getElementById('btn-reset-cam');

const inspectorPanel = document.getElementById('inspector-panel');
const modeTabs = Array.from(document.querySelectorAll('.mode-tab'));
const tabPanes = Array.from(document.querySelectorAll('.tab-pane'));
const presetButtons = Array.from(document.querySelectorAll('[data-preset]'));
const speedBtns = Array.from(document.querySelectorAll('.speed-btn'));

const intelJp = document.getElementById('intel-jp');
const intelName = document.getElementById('intel-name');
const intelRole = document.getElementById('intel-role');
const intelDesc = document.getElementById('intel-desc');

const sliderDepth = document.getElementById('slider-depth');
const valDepth = document.getElementById('val-depth');
const sliderCurve = document.getElementById('slider-curve');
const valCurve = document.getElementById('val-curve');
const btnResetDepth = document.getElementById('btn-reset-depth');

let isScrubbing = false;

function formatTime(sec) {
  if (!Number.isFinite(sec)) return '0:00';
  const s = Math.floor(sec);
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

function syncPlayState() {
  const playing = !video.paused && !video.ended;
  playPauseIcon.textContent = playing ? '❚❚' : '▶';
  document.body.classList.toggle('fight-paused', !playing);
}

function syncAudioState() {
  const audioOn = !video.muted;
  soundDot.classList.toggle('on', audioOn);
  soundLabel.textContent = audioOn ? 'Fight Audio On' : '🔊 Unmute Fight Audio';
  btnSound.classList.toggle('pulse-audio', !audioOn);
}

function updatePresetUI(presetKey) {
  const p = VIDEO_FOCUS_PRESETS[presetKey] || VIDEO_FOCUS_PRESETS.full;
  intelJp.textContent = p.jp;
  intelName.textContent = p.name;
  intelRole.textContent = p.role;
  intelDesc.textContent = p.desc;
  presetButtons.forEach((btn) =>
    btn.classList.toggle('active', btn.dataset.preset === p.id)
  );
}

// Initialize 3D Real-Video Spatial Stage Engine
const stage = new VideoStage3D(canvas, video);

// Start native 1080p MP4 video immediately (muted for instant Chrome autoplay; 1-click unmute!)
video.addEventListener('loadedmetadata', () => {
  timelineSlider.max = String(video.duration || 106);
  videoStatusPill.textContent = `1080P REAL ANIME VIDEO · ${formatTime(video.duration)}`;
  video.play().catch(() => {});
  syncPlayState();
});

video.addEventListener('play', syncPlayState);
video.addEventListener('pause', syncPlayState);

video.addEventListener('timeupdate', () => {
  if (!isScrubbing && video.duration) {
    timelineSlider.value = String(video.currentTime);
    const pct = (video.currentTime / video.duration) * 100;
    timelineSlider.style.setProperty('--prog', `${pct}%`);
  }
  timeReadout.textContent = `${formatTime(video.currentTime)} / ${formatTime(video.duration || 106)}`;
});

video.addEventListener('error', () => {
  videoStatusPill.textContent = 'VIDEO LOADING — USE "+ Local MP4" OR REFRESH';
});

// Trigger initial play attempt
video.play().catch(() => {});
syncAudioState();

// Character Close-Up Zoom Buttons (smoothly glides 3D camera + seeks to character moment!)
presetButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.preset;
    stage.focusPreset(key, true);
    updatePresetUI(key);
    if (video.paused) video.play().catch(() => {});
  });
});

// Top Mode Tabs (Characters Close-Up | 3D Depth Lab | Cinema Only)
modeTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.tab;
    modeTabs.forEach((t) => t.classList.toggle('active', t === tab));
    if (target === 'hidepanel') {
      inspectorPanel.classList.add('panel-hidden');
    } else {
      inspectorPanel.classList.remove('panel-hidden');
      tabPanes.forEach((p) => p.classList.toggle('active', p.dataset.pane === target));
    }
  });
});

// Timeline Scrubber
timelineSlider.addEventListener('pointerdown', () => {
  isScrubbing = true;
});
timelineSlider.addEventListener('input', (e) => {
  const v = parseFloat(e.target.value);
  const max = parseFloat(timelineSlider.max) || 106;
  timelineSlider.style.setProperty('--prog', `${(v / max) * 100}%`);
  video.currentTime = v;
});
timelineSlider.addEventListener('pointerup', () => {
  isScrubbing = false;
});
timelineSlider.addEventListener('change', () => {
  isScrubbing = false;
});

// Play / Freeze-Frame Controls
function toggleVideoPlay() {
  if (video.paused) {
    video.play().catch(() => {});
  } else {
    video.pause();
  }
  syncPlayState();
}
btnPlayPause.addEventListener('click', toggleVideoPlay);
centerPlayBtn.addEventListener('click', toggleVideoPlay);

// Unmute / Mute Real Anime Fight Audio + Infinity Castle Compass Needle Battle Ambience
btnSound.addEventListener('click', async () => {
  const turningOn = video.muted;
  video.muted = !turningOn;
  if (video.paused) video.play().catch(() => {});
  if (turningOn !== battleAudio.enabled) {
    await battleAudio.toggle();
  }
  syncAudioState();
});

// Optional: Load ANY Local MP4 Fight Video directly onto the 3D Stage!
inputLocalVideo.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const url = URL.createObjectURL(file);
  video.src = url;
  video.muted = false;
  video.play().catch(() => {});
  syncAudioState();
  videoStatusPill.textContent = `3D STAGE · ${file.name.toUpperCase()}`;
});

// Bullet-Time Slow-Mo Speed
speedBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const spd = parseFloat(btn.dataset.speed);
    speedBtns.forEach((b) => b.classList.toggle('active', b === btn));
    video.playbackRate = spd;
  });
});

// 3D Relief Depth & Curvature Sliders
sliderDepth.addEventListener('input', (e) => {
  const v = parseFloat(e.target.value);
  valDepth.textContent = v.toFixed(2);
  stage.setDepthRelief(v);
});
sliderCurve.addEventListener('input', (e) => {
  const v = parseFloat(e.target.value);
  valCurve.textContent = v.toFixed(2);
  stage.setCurvature(v);
});
btnResetDepth.addEventListener('click', () => {
  sliderDepth.value = '0.65';
  valDepth.textContent = '0.65';
  stage.setDepthRelief(0.65);
  sliderCurve.value = '0.26';
  valCurve.textContent = '0.26';
  stage.setCurvature(0.26);
});

btnResetCam.addEventListener('click', () => {
  stage.focusPreset('full', false);
  updatePresetUI('full');
});

btnClean.addEventListener('click', () => document.body.classList.add('clean-mode'));
btnShowHud.addEventListener('click', () => document.body.classList.remove('clean-mode'));

// Keyboard shortcuts: Space = Freeze-Frame, H = Clean 3D View, 1/2/3/4 = Character Zoom
window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return;
  if (e.code === 'Space') {
    e.preventDefault();
    toggleVideoPlay();
  } else if (e.code === 'KeyH') {
    document.body.classList.toggle('clean-mode');
  } else if (e.code === 'Digit1') {
    stage.focusPreset('akaza', true);
    updatePresetUI('akaza');
  } else if (e.code === 'Digit2') {
    stage.focusPreset('giyu', true);
    updatePresetUI('giyu');
  } else if (e.code === 'Digit3') {
    stage.focusPreset('tanjiro', true);
    updatePresetUI('tanjiro');
  } else if (e.code === 'Digit4') {
    stage.focusPreset('full', false);
    updatePresetUI('full');
  }
});
