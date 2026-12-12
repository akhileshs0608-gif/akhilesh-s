import { FACE_SHAPES, HAIR_COLORS, getRankedHairstyles } from './hairstyles.js';
import { initFaceScanner, analyzeFaceFromCanvas, drawFaceMeshOverlay } from './faceScanner.js';
import { renderInstantHairTryOn, generatePhotorealisticHairEdit } from './hairEditor.js';

const STORAGE_KEY = 'hairmatch_gemini_api_key';

const state = {
  inputMode: 'camera', // 'camera' | 'upload'
  hasScan: false,
  cameraStream: null,
  liveLoopId: null,
  lastLiveScanTs: 0,
  analysis: null,
  activeShape: null,
  category: 'all',
  selectedHaircut: null,
  selectedColor: HAIR_COLORS[0],
  scale: 1.0,
  offsetY: 0,
  faceLock: 1.0,
  showMesh: false,
  splitPercent: 50,
  serverHasGeminiKey: false,
  aiResultHandle: null, // { rawAiCanvas, model, applyFaceLock }
};

// DOM References
const el = {
  engineStatus: document.getElementById('engineStatus'),
  engineStatusText: document.getElementById('engineStatusText'),
  apiKeyDot: document.getElementById('apiKeyDot'),
  inputModeTabs: document.getElementById('inputModeTabs'),
  postScanTools: document.getElementById('postScanTools'),
  cameraView: document.getElementById('cameraView'),
  uploadView: document.getElementById('uploadView'),
  editorView: document.getElementById('editorView'),
  webcamVideo: document.getElementById('webcamVideo'),
  liveMeshCanvas: document.getElementById('liveMeshCanvas'),
  scanLaser: document.getElementById('scanLaser'),
  liveShapeBadge: document.getElementById('liveShapeBadge'),
  liveShapeText: document.getElementById('liveShapeText'),
  cameraPlaceholder: document.getElementById('cameraPlaceholder'),
  cameraControls: document.getElementById('cameraControls'),
  btnStartCamera: document.getElementById('btnStartCamera'),
  btnQuickUpload: document.getElementById('btnQuickUpload'),
  btnCapture: document.getElementById('btnCapture'),
  btnStopCamera: document.getElementById('btnStopCamera'),
  dropzone: document.getElementById('dropzone'),
  fileInput: document.getElementById('fileInput'),
  compareStage: document.getElementById('compareStage'),
  originalCanvas: document.getElementById('originalCanvas'),
  editedCanvas: document.getElementById('editedCanvas'),
  meshOverlayCanvas: document.getElementById('meshOverlayCanvas'),
  afterClip: document.getElementById('afterClip'),
  splitDivider: document.getElementById('splitDivider'),
  afterLabel: document.getElementById('afterLabel'),
  renderModeBadge: document.getElementById('renderModeBadge'),
  aiLoader: document.getElementById('aiLoader'),
  aiLoaderTitle: document.getElementById('aiLoaderTitle'),
  btnToggleMesh: document.getElementById('btnToggleMesh'),
  btnRescan: document.getElementById('btnRescan'),
  btnDownload: document.getElementById('btnDownload'),
  editorControls: document.getElementById('editorControls'),
  activeHaircutName: document.getElementById('activeHaircutName'),
  btnGenerateAI: document.getElementById('btnGenerateAI'),
  customPromptInput: document.getElementById('customPromptInput'),
  btnCustomAI: document.getElementById('btnCustomAI'),
  colorSwatches: document.getElementById('colorSwatches'),
  activeColorName: document.getElementById('activeColorName'),
  sliderFaceLock: document.getElementById('sliderFaceLock'),
  sliderScale: document.getElementById('sliderScale'),
  sliderOffset: document.getElementById('sliderOffset'),
  valFaceLock: document.getElementById('valFaceLock'),
  valScale: document.getElementById('valScale'),
  valOffset: document.getElementById('valOffset'),
  editorNotice: document.getElementById('editorNotice'),
  analysisEmpty: document.getElementById('analysisEmpty'),
  analysisCard: document.getElementById('analysisCard'),
  shapeTitle: document.getElementById('shapeTitle'),
  shapeConfidence: document.getElementById('shapeConfidence'),
  shapeSummary: document.getElementById('shapeSummary'),
  shapeTip: document.getElementById('shapeTip'),
  barForehead: document.getElementById('barForehead'),
  barCheek: document.getElementById('barCheek'),
  barJaw: document.getElementById('barJaw'),
  barLength: document.getElementById('barLength'),
  txtForehead: document.getElementById('txtForehead'),
  txtCheek: document.getElementById('txtCheek'),
  txtJaw: document.getElementById('txtJaw'),
  txtLength: document.getElementById('txtLength'),
  shapeOverride: document.getElementById('shapeOverride'),
  recsSection: document.getElementById('recsSection'),
  categoryFilters: document.getElementById('categoryFilters'),
  recsList: document.getElementById('recsList'),
  // Modal
  btnOpenSettings: document.getElementById('btnOpenSettings'),
  settingsModal: document.getElementById('settingsModal'),
  btnCloseSettings: document.getElementById('btnCloseSettings'),
  geminiKeyInput: document.getElementById('geminiKeyInput'),
  serverKeyNote: document.getElementById('serverKeyNote'),
  btnSaveKey: document.getElementById('btnSaveKey'),
  btnClearKey: document.getElementById('btnClearKey'),
};

function getStoredApiKey() {
  return (localStorage.getItem(STORAGE_KEY) || '').trim();
}

function updateKeyIndicator() {
  const hasKey = Boolean(getStoredApiKey() || state.serverHasGeminiKey);
  el.apiKeyDot.classList.toggle('active', hasKey);
}

function showNotice(msg, type = 'warn') {
  el.editorNotice.textContent = msg;
  el.editorNotice.className = `toast-inline ${type === 'success' ? 'success' : ''}`;
  el.editorNotice.hidden = false;
}

function clearNotice() {
  el.editorNotice.hidden = true;
}

// --- Swatches Setup ---
function buildColorSwatches() {
  el.colorSwatches.innerHTML = '';
  for (const color of HAIR_COLORS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `swatch-btn ${color.id === state.selectedColor.id ? 'active' : ''} ${color.id === 'natural' ? 'natural-swatch' : ''}`;
    if (color.hex) btn.style.background = color.hex;
    btn.title = color.label;
    btn.addEventListener('click', () => {
      state.selectedColor = color;
      el.activeColorName.textContent = color.label;
      el.colorSwatches.querySelectorAll('.swatch-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.aiResultHandle = null; // switch back to instant preview on color change until AI regen
      redrawEditedCanvas();
    });
    el.colorSwatches.appendChild(btn);
  }
}

// --- Input Mode Switching ---
function setInputMode(mode) {
  state.inputMode = mode;
  el.inputModeTabs.querySelectorAll('.tab-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.mode === mode);
  });

  if (state.hasScan) {
    resetToInputView();
  }

  el.cameraView.hidden = mode !== 'camera';
  el.uploadView.hidden = mode !== 'upload';
  if (mode !== 'camera') stopCamera();
}

function resetToInputView() {
  state.hasScan = false;
  state.aiResultHandle = null;
  el.editorView.hidden = true;
  el.editorControls.hidden = true;
  el.postScanTools.hidden = true;
  el.cameraView.hidden = state.inputMode !== 'camera';
  el.uploadView.hidden = state.inputMode !== 'upload';
  clearNotice();
}

// --- Webcam Live Scanning ---
async function startCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 1280 }, height: { ideal: 960 }, facingMode: 'user' },
      audio: false,
    });
    state.cameraStream = stream;
    el.webcamVideo.srcObject = stream;
    await el.webcamVideo.play();

    el.cameraPlaceholder.hidden = true;
    el.cameraControls.hidden = false;
    el.scanLaser.hidden = false;
    el.liveShapeBadge.hidden = false;

    runLiveMeshLoop();
  } catch (err) {
    alert(`Could not access webcam (${err.message}). You can upload a photo instead!`);
    setInputMode('upload');
  }
}

function stopCamera() {
  if (state.liveLoopId) {
    cancelAnimationFrame(state.liveLoopId);
    state.liveLoopId = null;
  }
  if (state.cameraStream) {
    state.cameraStream.getTracks().forEach((t) => t.stop());
    state.cameraStream = null;
  }
  el.webcamVideo.srcObject = null;
  el.cameraPlaceholder.hidden = false;
  el.cameraControls.hidden = true;
  el.scanLaser.hidden = true;
  el.liveShapeBadge.hidden = true;
  const ctx = el.liveMeshCanvas.getContext('2d');
  ctx.clearRect(0, 0, el.liveMeshCanvas.width, el.liveMeshCanvas.height);
}

const liveProbeCanvas = document.createElement('canvas');

async function runLiveMeshLoop() {
  if (!state.cameraStream) return;
  const now = performance.now();
  const video = el.webcamVideo;

  if (video.readyState >= 2 && now - state.lastLiveScanTs > 180) {
    state.lastLiveScanTs = now;
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    if (vw > 0 && vh > 0) {
      // Probe at fast 360px width for instant live feedback
      const scale = Math.min(1, 360 / vw);
      liveProbeCanvas.width = Math.round(vw * scale);
      liveProbeCanvas.height = Math.round(vh * scale);
      const pctx = liveProbeCanvas.getContext('2d');
      pctx.drawImage(video, 0, 0, liveProbeCanvas.width, liveProbeCanvas.height);

      const res = await analyzeFaceFromCanvas(liveProbeCanvas);
      el.liveMeshCanvas.width = liveProbeCanvas.width;
      el.liveMeshCanvas.height = liveProbeCanvas.height;
      const mctx = el.liveMeshCanvas.getContext('2d');
      mctx.clearRect(0, 0, liveProbeCanvas.width, liveProbeCanvas.height);

      if (res.detected) {
        drawFaceMeshOverlay(mctx, res, { showGuides: true, accent: '#22d3ee' });
        el.liveShapeText.textContent = `Live: ${res.shape} Face (${res.confidence}%)`;
      } else {
        el.liveShapeText.textContent = 'Center your face in frame...';
      }
    }
  }

  state.liveLoopId = requestAnimationFrame(runLiveMeshLoop);
}

async function captureFromWebcam() {
  const video = el.webcamVideo;
  if (!video.videoWidth) return;

  const w = video.videoWidth;
  const h = video.videoHeight;
  el.originalCanvas.width = w;
  el.originalCanvas.height = h;
  const ctx = el.originalCanvas.getContext('2d');
  // Mirror horizontally to match natural selfie view
  ctx.save();
  ctx.translate(w, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, 0, 0, w, h);
  ctx.restore();

  stopCamera();
  await processCapturedCanvas();
}

// --- Photo Upload ---
function handleUploadedFile(file) {
  if (!file || !file.type.startsWith('image/')) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = async () => {
      // Cap resolution at 1280px for blazingly fast processing
      const maxDim = 1280;
      const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.round(img.width * ratio);
      const h = Math.round(img.height * ratio);

      el.originalCanvas.width = w;
      el.originalCanvas.height = h;
      const ctx = el.originalCanvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);

      await processCapturedCanvas();
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

// --- Core Face Analysis + Recommendation Pipeline ---
async function processCapturedCanvas() {
  clearNotice();
  state.aiResultHandle = null;

  const analysis = await analyzeFaceFromCanvas(el.originalCanvas);
  if (!analysis.detected) {
    alert(analysis.error || 'Could not detect a clear face. Try a front-facing photo with good lighting.');
    return;
  }

  state.analysis = analysis;
  state.activeShape = analysis.shape;
  state.hasScan = true;

  // Prepare mesh overlay canvas
  el.meshOverlayCanvas.width = el.originalCanvas.width;
  el.meshOverlayCanvas.height = el.originalCanvas.height;
  const mctx = el.meshOverlayCanvas.getContext('2d');
  mctx.clearRect(0, 0, el.meshOverlayCanvas.width, el.meshOverlayCanvas.height);
  drawFaceMeshOverlay(mctx, analysis, { showGuides: true, accent: '#22d3ee' });

  // Switch stage to Editor
  el.cameraView.hidden = true;
  el.uploadView.hidden = true;
  el.editorView.hidden = false;
  el.editorControls.hidden = false;
  el.postScanTools.hidden = false;

  // Populate Analysis UI
  renderAnalysisPanel(analysis.shape, analysis);

  // Rank & select top #1 recommended haircut automatically!
  const ranked = getRankedHairstyles(analysis.shape, state.category);
  renderRecommendations(ranked);
  if (ranked.length > 0) {
    selectHaircut(ranked[0]);
  }

  setSplitPosition(50);
}

function renderAnalysisPanel(shapeKey, analysis) {
  const info = FACE_SHAPES[shapeKey] || FACE_SHAPES.Oval;
  el.analysisEmpty.hidden = true;
  el.analysisCard.hidden = false;
  el.recsSection.hidden = false;

  el.shapeTitle.textContent = info.title;
  el.shapeConfidence.textContent =
    shapeKey === analysis.shape ? `${analysis.confidence}% Match` : 'Manual Compare';
  el.shapeSummary.textContent = info.summary;
  el.shapeTip.textContent = info.tip;
  el.shapeOverride.value = shapeKey;

  const m = analysis.metrics;
  el.barForehead.style.width = `${Math.min(100, m.foreheadPct)}%`;
  el.barCheek.style.width = `${Math.min(100, m.cheekPct)}%`;
  el.barJaw.style.width = `${Math.min(100, m.jawPct)}%`;
  el.barLength.style.width = `${Math.min(100, m.lengthPct)}%`;

  el.txtForehead.textContent = `${m.foreheadPct}%`;
  el.txtCheek.textContent = `${m.cheekPct}%`;
  el.txtJaw.textContent = `${m.jawPct}%`;
  el.txtLength.textContent = `${m.lengthToWidth}×`;
}

function renderRecommendations(rankedList) {
  el.recsList.innerHTML = '';
  rankedList.forEach((cut, idx) => {
    const card = document.createElement('div');
    card.className = `hair-card ${state.selectedHaircut?.id === cut.id ? 'active' : ''}`;
    card.innerHTML = `
      <div class="hair-card-top">
        <h4>${cut.name}</h4>
        <span class="match-pill ${idx < 2 ? 'top' : ''}">${cut.matchScore}% Match</span>
      </div>
      <div class="hair-meta">
        <span class="meta-tag">${cut.category === 'men' ? 'Men' : 'Women'}</span>
        <span class="meta-tag">${cut.length}</span>
        <span class="meta-tag">${cut.tag}</span>
      </div>
      <p class="hair-reason">${cut.reason}</p>
    `;
    card.addEventListener('click', () => selectHaircut(cut));
    el.recsList.appendChild(card);
  });
}

function selectHaircut(cut) {
  state.selectedHaircut = cut;
  state.aiResultHandle = null;
  el.activeHaircutName.textContent = cut.name;
  el.afterLabel.textContent = cut.name;
  el.btnGenerateAI.disabled = false;
  clearNotice();

  // Highlight active card
  const ranked = getRankedHairstyles(state.activeShape, state.category);
  renderRecommendations(ranked);

  redrawEditedCanvas();
}

function redrawEditedCanvas() {
  if (!state.hasScan || !state.analysis) return;

  if (state.aiResultHandle) {
    state.aiResultHandle.applyFaceLock(el.editedCanvas, state.faceLock);
    el.renderModeBadge.textContent = `Photorealistic AI (${state.aiResultHandle.model}) • Face-Lock ${Math.round(state.faceLock * 100)}%`;
    return;
  }

  if (!state.selectedHaircut) {
    el.editedCanvas.width = el.originalCanvas.width;
    el.editedCanvas.height = el.originalCanvas.height;
    el.editedCanvas.getContext('2d').drawImage(el.originalCanvas, 0, 0);
    return;
  }

  renderInstantHairTryOn(el.editedCanvas, el.originalCanvas, state.analysis, state.selectedHaircut, {
    colorHex: state.selectedColor.hex,
    scale: state.scale,
    offsetY: state.offsetY,
    faceLockStrength: state.faceLock,
  });

  el.renderModeBadge.textContent = `Instant Studio Preview • Face-Lock ${Math.round(state.faceLock * 100)}%`;
}

// --- Photorealistic AI Edit (Gemini Flash Image + Face-Lock) ---
async function triggerPhotorealisticAI(customName, customPrompt) {
  if (!state.hasScan) return;

  const haircutName = customName || state.selectedHaircut?.name;
  const haircutPrompt = customPrompt || state.selectedHaircut?.aiPrompt || haircutName;
  if (!haircutName) return;

  const apiKey = getStoredApiKey();
  if (!apiKey && !state.serverHasGeminiKey) {
    showNotice('Add your free Gemini API key in "AI Studio Key" (top-right) to run photorealistic AI editing — Instant Preview still works without a key!');
    openSettingsModal();
    return;
  }

  clearNotice();
  el.aiLoaderTitle.textContent = `Styling "${haircutName}" with 100% Face-Lock...`;
  el.aiLoader.hidden = false;
  el.btnGenerateAI.disabled = true;
  el.btnCustomAI.disabled = true;

  try {
    const result = await generatePhotorealisticHairEdit({
      originalCanvas: el.originalCanvas,
      analysis: state.analysis,
      haircutName,
      haircutPrompt,
      hairColorPrompt: state.selectedColor.prompt,
      apiKey,
      faceLockStrength: state.faceLock,
    });

    state.aiResultHandle = result;
    el.activeHaircutName.textContent = haircutName;
    el.afterLabel.textContent = `AI: ${haircutName}`;
    redrawEditedCanvas();
    // Show mostly the edited result so user sees it right away
    setSplitPosition(25);
    showNotice(`Photorealistic "${haircutName}" generated with Pixel Face-Lock enabled! Drag the slider to verify your face stayed unchanged.`, 'success');
  } catch (err) {
    showNotice(`AI Edit Error: ${err.message}`);
    if (err.code === 'NO_API_KEY') openSettingsModal();
  } finally {
    el.aiLoader.hidden = true;
    el.btnGenerateAI.disabled = false;
    el.btnCustomAI.disabled = false;
  }
}

// --- Before / After Split Slider ---
function setSplitPosition(pct) {
  const clamped = Math.max(0, Math.min(100, pct));
  state.splitPercent = clamped;
  el.afterClip.style.clipPath = `inset(0 0 0 ${clamped}%)`;
  el.splitDivider.style.left = `${clamped}%`;
}

function initSplitSlider() {
  let dragging = false;
  const updateFromClientX = (clientX) => {
    const rect = el.compareStage.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPosition(pct);
  };

  el.compareStage.addEventListener('pointerdown', (e) => {
    dragging = true;
    el.compareStage.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  });
  el.compareStage.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  });
  el.compareStage.addEventListener('pointerup', () => { dragging = false; });
  el.compareStage.addEventListener('pointercancel', () => { dragging = false; });
}

// --- Settings Modal ---
function openSettingsModal() {
  el.geminiKeyInput.value = getStoredApiKey();
  el.serverKeyNote.textContent = state.serverHasGeminiKey
    ? '✓ Server GEMINI_API_KEY is already configured — you can use AI Edit right away!'
    : '';
  el.settingsModal.hidden = false;
}

function closeSettingsModal() {
  el.settingsModal.hidden = true;
}

// --- Wire Up Events ---
function bindEvents() {
  el.inputModeTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (btn) setInputMode(btn.dataset.mode);
  });

  el.btnStartCamera.addEventListener('click', startCamera);
  el.btnQuickUpload.addEventListener('click', () => {
    setInputMode('upload');
    el.fileInput.click();
  });
  el.btnCapture.addEventListener('click', captureFromWebcam);
  el.btnStopCamera.addEventListener('click', stopCamera);

  // Drag & Drop / File Upload
  el.fileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) handleUploadedFile(file);
    el.fileInput.value = '';
  });

  el.dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    el.dropzone.classList.add('dragover');
  });
  el.dropzone.addEventListener('dragleave', () => el.dropzone.classList.remove('dragover'));
  el.dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    el.dropzone.classList.remove('dragover');
    const file = e.dataTransfer.files?.[0];
    if (file) handleUploadedFile(file);
  });

  // Post-scan stage buttons
  el.btnToggleMesh.addEventListener('click', () => {
    state.showMesh = !state.showMesh;
    el.meshOverlayCanvas.hidden = !state.showMesh;
    el.btnToggleMesh.textContent = `Face Mesh: ${state.showMesh ? 'ON' : 'OFF'}`;
  });

  el.btnRescan.addEventListener('click', () => {
    resetToInputView();
  });

  el.btnDownload.addEventListener('click', () => {
    const link = document.createElement('a');
    const slug = (state.selectedHaircut?.id || 'haircut').replace(/[^a-z0-9-]/gi, '');
    link.download = `hairmatch-${slug}.png`;
    link.href = el.editedCanvas.toDataURL('image/png');
    link.click();
  });

  // Sliders
  el.sliderFaceLock.addEventListener('input', (e) => {
    const val = Number(e.target.value);
    state.faceLock = val / 100;
    el.valFaceLock.textContent = `${val}%`;
    redrawEditedCanvas();
  });

  el.sliderScale.addEventListener('input', (e) => {
    const val = Number(e.target.value);
    state.scale = val / 100;
    el.valScale.textContent = `${val}%`;
    if (state.aiResultHandle) state.aiResultHandle = null;
    redrawEditedCanvas();
  });

  el.sliderOffset.addEventListener('input', (e) => {
    const val = Number(e.target.value);
    state.offsetY = val / 100;
    el.valOffset.textContent = val > 0 ? `+${val}` : `${val}`;
    if (state.aiResultHandle) state.aiResultHandle = null;
    redrawEditedCanvas();
  });

  // AI Edit Buttons
  el.btnGenerateAI.addEventListener('click', () => triggerPhotorealisticAI());
  el.btnCustomAI.addEventListener('click', () => {
    const txt = el.customPromptInput.value.trim();
    if (!txt) {
      el.customPromptInput.focus();
      return;
    }
    triggerPhotorealisticAI(txt, txt);
  });
  el.customPromptInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') el.btnCustomAI.click();
  });

  // Category filter pills
  el.categoryFilters.addEventListener('click', (e) => {
    const pill = e.target.closest('.pill');
    if (!pill) return;
    state.category = pill.dataset.cat;
    el.categoryFilters.querySelectorAll('.pill').forEach((p) => p.classList.remove('active'));
    pill.classList.add('active');
    if (state.activeShape) {
      renderRecommendations(getRankedHairstyles(state.activeShape, state.category));
    }
  });

  // Manual Face Shape compare dropdown
  el.shapeOverride.addEventListener('change', (e) => {
    state.activeShape = e.target.value;
    if (state.analysis) {
      renderAnalysisPanel(state.activeShape, state.analysis);
      renderRecommendations(getRankedHairstyles(state.activeShape, state.category));
    }
  });

  // Settings Modal
  el.btnOpenSettings.addEventListener('click', openSettingsModal);
  el.btnCloseSettings.addEventListener('click', closeSettingsModal);
  el.settingsModal.addEventListener('click', (e) => {
    if (e.target === el.settingsModal) closeSettingsModal();
  });
  el.btnSaveKey.addEventListener('click', () => {
    const k = el.geminiKeyInput.value.trim();
    if (k) localStorage.setItem(STORAGE_KEY, k);
    else localStorage.removeItem(STORAGE_KEY);
    updateKeyIndicator();
    closeSettingsModal();
    showNotice('Gemini API key saved! Click "Photorealistic AI Edit" to transform your hair while keeping your face 100% locked.', 'success');
  });
  el.btnClearKey.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY);
    el.geminiKeyInput.value = '';
    updateKeyIndicator();
  });
}

// --- Boot ---
async function boot() {
  buildColorSwatches();
  initSplitSlider();
  bindEvents();

  // Check backend status
  try {
    const res = await fetch('/api/status');
    const data = await res.json();
    state.serverHasGeminiKey = Boolean(data.serverHasGeminiKey);
  } catch {
    // ignore
  }
  updateKeyIndicator();

  // Preload MediaPipe 478-point Face Landmarker immediately so scanning is instant
  await initFaceScanner((msg) => {
    el.engineStatusText.textContent = msg;
  });
  const dot = el.engineStatus.querySelector('.dot');
  dot.classList.remove('pulse');
  dot.classList.add('ready');
}

boot();
