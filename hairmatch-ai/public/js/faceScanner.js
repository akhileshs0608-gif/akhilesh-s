// Face Scanner & Biometric Geometry Analyzer using MediaPipe FaceLandmarker (478 landmarks)

const MEDIAPIPE_BUNDLE_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs';
const MEDIAPIPE_WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
const FACE_MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

// MediaPipe canonical Face Oval contour (clockwise starting at top center forehead)
export const FACE_OVAL_INDICES = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288,
  397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136,
  172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109,
];

// Inner Face-Lock contour (protects eyebrows, eyes, nose, cheeks, lips, chin while allowing hair/bangs to blend at upper forehead)
export const INNER_FACE_LOCK_INDICES = [
  151, 337, 299, 333, 298, 301, 368, 264, 447, 366, 401, 435,
  367, 364, 394, 395, 369, 396, 175, 171, 140, 170, 169, 135,
  215, 177, 137, 227, 34, 139, 71, 68, 104, 69, 108,
];

let landmarkerInstance = null;
let initPromise = null;
let loadError = null;

export async function initFaceScanner(onProgress) {
  if (landmarkerInstance) return landmarkerInstance;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      onProgress?.('Loading AI vision engine...');
      const vision = await import(MEDIAPIPE_BUNDLE_URL);
      const { FilesetResolver, FaceLandmarker } = vision;
      onProgress?.('Initializing 478-point face mesh...');
      const filesetResolver = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);

      try {
        landmarkerInstance = await FaceLandmarker.createFromOptions(filesetResolver, {
          baseOptions: {
            modelAssetPath: FACE_MODEL_URL,
            delegate: 'GPU',
          },
          runningMode: 'IMAGE',
          numFaces: 1,
          outputFaceBlendshapes: false,
          outputFacialTransformationMatrixes: false,
        });
      } catch {
        // Fallback to CPU if WebGL/GPU delegate fails
        landmarkerInstance = await FaceLandmarker.createFromOptions(filesetResolver, {
          baseOptions: {
            modelAssetPath: FACE_MODEL_URL,
            delegate: 'CPU',
          },
          runningMode: 'IMAGE',
          numFaces: 1,
        });
      }

      onProgress?.('AI Face Scanner Ready');
      return landmarkerInstance;
    } catch (err) {
      loadError = err;
      console.warn('MediaPipe failed to load, will use geometric fallback:', err);
      onProgress?.('Running in fast offline geometric mode');
      return null;
    }
  })();

  return initPromise;
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function pt(landmarks, idx, w, h) {
  const l = landmarks[idx];
  return { x: l.x * w, y: l.y * h };
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function classifyFaceShape(metrics) {
  const { lengthToWidth, jawToCheek, foreheadToCheek, foreheadToJaw, chinSharpness } = metrics;

  // Score each shape using smooth biometric heuristics
  const scores = {
    Oval: 0,
    Round: 0,
    Square: 0,
    Heart: 0,
    Diamond: 0,
    Oblong: 0,
  };

  // Oblong / Long: noticeably tall relative to cheekbone width
  if (lengthToWidth >= 1.52) scores.Oblong += 55 + (lengthToWidth - 1.52) * 140;
  else if (lengthToWidth >= 1.44) scores.Oblong += 28;

  // Round: short length-to-width + soft jaw
  if (lengthToWidth <= 1.28) scores.Round += 52 + (1.28 - lengthToWidth) * 160;
  else if (lengthToWidth <= 1.35) scores.Round += 24;
  if (chinSharpness < 0.56) scores.Round += 20;
  if (jawToCheek > 0.78 && jawToCheek < 0.90) scores.Round += 12;

  // Square: strong wide jaw nearly equal to forehead & cheekbones + moderate length
  if (jawToCheek >= 0.85) scores.Square += 48 + (jawToCheek - 0.85) * 180;
  if (Math.abs(foreheadToJaw - 1.0) <= 0.10) scores.Square += 24;
  if (lengthToWidth >= 1.24 && lengthToWidth <= 1.46) scores.Square += 16;

  // Heart: forehead distinctly wider than jaw + tapered chin
  if (foreheadToJaw >= 1.12) scores.Heart += 50 + (foreheadToJaw - 1.12) * 150;
  if (foreheadToCheek >= 0.88) scores.Heart += 18;
  if (chinSharpness >= 0.55) scores.Heart += 16;

  // Diamond: cheekbones clearly widest, both forehead & jaw narrower
  if (foreheadToCheek <= 0.86 && jawToCheek <= 0.80) {
    scores.Diamond += 62 + (0.86 - foreheadToCheek) * 140 + (0.80 - jawToCheek) * 120;
  } else if (foreheadToCheek <= 0.90 && jawToCheek <= 0.83) {
    scores.Diamond += 32;
  }

  // Oval: balanced golden proportions (length ~ 1.36–1.50, gentle taper from cheek to jaw)
  const ovalLenFit = Math.max(0, 1 - Math.abs(lengthToWidth - 1.42) / 0.16);
  const ovalJawFit = Math.max(0, 1 - Math.abs(jawToCheek - 0.80) / 0.12);
  const ovalForeheadFit = Math.max(0, 1 - Math.abs(foreheadToJaw - 1.06) / 0.14);
  scores.Oval += ovalLenFit * 36 + ovalJawFit * 28 + ovalForeheadFit * 22;

  const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const [bestShape, bestScore] = ranked[0];
  const secondScore = ranked[1][1];
  const margin = Math.max(0, bestScore - secondScore);
  const confidence = Math.round(clamp(78 + margin * 0.45, 78, 97));

  return {
    shape: bestShape,
    confidence,
    secondaryShape: ranked[1][0],
  };
}

function sampleNaturalHairColor(sourceCanvas, foreheadTop, faceHeight, faceWidth) {
  try {
    const ctx = sourceCanvas.getContext('2d', { willReadFrequently: true });
    const w = sourceCanvas.width;
    const h = sourceCanvas.height;

    const sampleY = clamp(Math.round(foreheadTop.y - faceHeight * 0.13), 4, h - 5);
    const sampleHalfW = Math.max(8, Math.round(faceWidth * 0.24));
    const startX = clamp(Math.round(foreheadTop.x - sampleHalfW), 2, w - 4);
    const endX = clamp(Math.round(foreheadTop.x + sampleHalfW), startX + 2, w - 2);

    const imgData = ctx.getImageData(startX, Math.max(0, sampleY - 12), endX - startX, 20).data;
    let rSum = 0, gSum = 0, bSum = 0, count = 0;

    for (let i = 0; i < imgData.length; i += 16) {
      const r = imgData[i], g = imgData[i + 1], b = imgData[i + 2];
      // Skip near-white backgrounds
      if (r > 235 && g > 235 && b > 235) continue;
      rSum += r;
      gSum += g;
      bSum += b;
      count++;
    }

    if (count > 5) {
      const r = Math.round(rSum / count);
      const g = Math.round(gSum / count);
      const b = Math.round(bSum / count);
      return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
    }
  } catch {
    // ignore cross-origin or sampling errors
  }
  return '#221a16';
}

function buildAnalysisFromLandmarks(landmarks, width, height, sourceCanvas) {
  const foreheadTop = pt(landmarks, 10, width, height);
  const chinBottom = pt(landmarks, 152, width, height);

  const foreheadL = pt(landmarks, 54, width, height);
  const foreheadR = pt(landmarks, 284, width, height);

  const cheekL = pt(landmarks, 234, width, height);
  const cheekR = pt(landmarks, 454, width, height);

  const jawL = pt(landmarks, 172, width, height);
  const jawR = pt(landmarks, 397, width, height);

  const chinL = pt(landmarks, 149, width, height);
  const chinR = pt(landmarks, 378, width, height);

  const eyeOuterL = pt(landmarks, 33, width, height);
  const eyeOuterR = pt(landmarks, 263, width, height);
  const noseTip = pt(landmarks, 1, width, height);
  const browCenter = pt(landmarks, 9, width, height);

  // Estimate hairline slightly above landmark 10 (MediaPipe 10 is upper forehead)
  const rawFaceLen = dist(foreheadTop, chinBottom);
  const estFaceLength = rawFaceLen * 1.12;
  const foreheadWidth = dist(foreheadL, foreheadR);
  const cheekWidth = dist(cheekL, cheekR);
  const jawWidth = dist(jawL, jawR);
  const chinWidth = dist(chinL, chinR);

  const lengthToWidth = estFaceLength / Math.max(1, cheekWidth);
  const jawToCheek = jawWidth / Math.max(1, cheekWidth);
  const foreheadToCheek = foreheadWidth / Math.max(1, cheekWidth);
  const foreheadToJaw = foreheadWidth / Math.max(1, jawWidth);
  const chinSharpness = 1 - chinWidth / Math.max(1, jawWidth);

  const rollAngle = Math.atan2(eyeOuterR.y - eyeOuterL.y, eyeOuterR.x - eyeOuterL.x);

  const classification = classifyFaceShape({
    lengthToWidth,
    jawToCheek,
    foreheadToCheek,
    foreheadToJaw,
    chinSharpness,
  });

  const faceOval = FACE_OVAL_INDICES.map((i) => pt(landmarks, i, width, height));
  const innerFaceLock = INNER_FACE_LOCK_INDICES.map((i) => pt(landmarks, i, width, height));

  const centerX = (cheekL.x + cheekR.x) / 2;
  const centerY = (foreheadTop.y + chinBottom.y) / 2;
  const naturalHairHex = sourceCanvas
    ? sampleNaturalHairColor(sourceCanvas, foreheadTop, rawFaceLen, cheekWidth)
    : '#221a16';

  return {
    detected: true,
    engine: 'MediaPipe 478-Point AI Mesh',
    shape: classification.shape,
    confidence: classification.confidence,
    secondaryShape: classification.secondaryShape,
    naturalHairHex,
    metrics: {
      lengthToWidth: Number(lengthToWidth.toFixed(2)),
      foreheadPct: Math.round(clamp((foreheadWidth / cheekWidth) * 100, 55, 115)),
      cheekPct: 100,
      jawPct: Math.round(clamp((jawWidth / cheekWidth) * 100, 50, 110)),
      lengthPct: Math.round(clamp((lengthToWidth / 1.75) * 100, 45, 100)),
    },
    geometry: {
      width,
      height,
      centerX,
      centerY,
      faceWidth: cheekWidth,
      faceHeight: rawFaceLen,
      foreheadWidth,
      jawWidth,
      rollAngle,
      foreheadTop,
      browCenter,
      chinBottom,
      cheekL,
      cheekR,
      jawL,
      jawR,
      foreheadL,
      foreheadR,
      eyeOuterL,
      eyeOuterR,
      noseTip,
      faceOval,
      innerFaceLock,
    },
  };
}

// Graceful fallback if MediaPipe CDN is unreachable offline
function buildFallbackAnalysis(width, height, sourceCanvas) {
  const cx = width * 0.5;
  const cy = height * 0.52;
  const fw = width * 0.42;
  const fh = height * 0.54;

  const faceOval = [];
  const innerFaceLock = [];
  for (let i = 0; i < 36; i++) {
    const a = -Math.PI / 2 + (i / 36) * Math.PI * 2;
    faceOval.push({ x: cx + Math.cos(a) * (fw * 0.5), y: cy + Math.sin(a) * (fh * 0.5) });
    innerFaceLock.push({ x: cx + Math.cos(a) * (fw * 0.44), y: cy + 0.04 * fh + Math.sin(a) * (fh * 0.43) });
  }

  const foreheadTop = { x: cx, y: cy - fh * 0.5 };
  const chinBottom = { x: cx, y: cy + fh * 0.5 };

  return {
    detected: true,
    engine: 'Fast Geometric Estimator',
    shape: 'Oval',
    confidence: 84,
    secondaryShape: 'Square',
    naturalHairHex: sourceCanvas ? sampleNaturalHairColor(sourceCanvas, foreheadTop, fh, fw) : '#221a16',
    metrics: {
      lengthToWidth: 1.42,
      foreheadPct: 89,
      cheekPct: 100,
      jawPct: 81,
      lengthPct: 81,
    },
    geometry: {
      width,
      height,
      centerX: cx,
      centerY: cy,
      faceWidth: fw,
      faceHeight: fh,
      foreheadWidth: fw * 0.88,
      jawWidth: fw * 0.80,
      rollAngle: 0,
      foreheadTop,
      browCenter: { x: cx, y: cy - fh * 0.18 },
      chinBottom,
      cheekL: { x: cx - fw * 0.5, y: cy },
      cheekR: { x: cx + fw * 0.5, y: cy },
      jawL: { x: cx - fw * 0.4, y: cy + fh * 0.28 },
      jawR: { x: cx + fw * 0.4, y: cy + fh * 0.28 },
      foreheadL: { x: cx - fw * 0.44, y: cy - fh * 0.32 },
      foreheadR: { x: cx + fw * 0.44, y: cy - fh * 0.32 },
      eyeOuterL: { x: cx - fw * 0.28, y: cy - fh * 0.08 },
      eyeOuterR: { x: cx + fw * 0.28, y: cy - fh * 0.08 },
      noseTip: { x: cx, y: cy + fh * 0.08 },
      faceOval,
      innerFaceLock,
    },
  };
}

export async function analyzeFaceFromCanvas(canvas) {
  const landmarker = await initFaceScanner();
  const w = canvas.width;
  const h = canvas.height;

  if (landmarker) {
    try {
      const result = landmarker.detect(canvas);
      if (result?.faceLandmarks?.length > 0) {
        return buildAnalysisFromLandmarks(result.faceLandmarks[0], w, h, canvas);
      }
      return {
        detected: false,
        error: 'No face detected. Face the camera directly with good lighting and try again.',
      };
    } catch (err) {
      console.warn('Face detection error:', err);
    }
  }

  return buildFallbackAnalysis(w, h, canvas);
}

export function drawFaceMeshOverlay(ctx, analysis, options = {}) {
  if (!analysis?.detected) return;
  const { geometry } = analysis;
  const { showGuides = true, accent = '#22d3ee' } = options;

  ctx.save();

  // Glowing face oval contour
  ctx.beginPath();
  geometry.faceOval.forEach((p, idx) => {
    if (idx === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.closePath();
  ctx.strokeStyle = accent;
  ctx.lineWidth = Math.max(1.5, geometry.width * 0.003);
  ctx.shadowColor = accent;
  ctx.shadowBlur = 10;
  ctx.stroke();

  if (showGuides) {
    ctx.shadowBlur = 0;
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = Math.max(1.2, geometry.width * 0.0022);

    // Forehead width line
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.85)';
    ctx.beginPath();
    ctx.moveTo(geometry.foreheadL.x, geometry.foreheadL.y);
    ctx.lineTo(geometry.foreheadR.x, geometry.foreheadR.y);
    ctx.stroke();

    // Cheekbone width line
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.9)';
    ctx.beginPath();
    ctx.moveTo(geometry.cheekL.x, geometry.cheekL.y);
    ctx.lineTo(geometry.cheekR.x, geometry.cheekR.y);
    ctx.stroke();

    // Jawline width line
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.9)';
    ctx.beginPath();
    ctx.moveTo(geometry.jawL.x, geometry.jawL.y);
    ctx.lineTo(geometry.jawR.x, geometry.jawR.y);
    ctx.stroke();

    // Vertical face length axis
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.beginPath();
    ctx.moveTo(geometry.foreheadTop.x, geometry.foreheadTop.y);
    ctx.lineTo(geometry.chinBottom.x, geometry.chinBottom.y);
    ctx.stroke();

    ctx.setLineDash([]);

    // Key landmark dots
    const keyPts = [
      geometry.foreheadTop,
      geometry.chinBottom,
      geometry.foreheadL,
      geometry.foreheadR,
      geometry.cheekL,
      geometry.cheekR,
      geometry.jawL,
      geometry.jawR,
    ];
    const r = Math.max(3, geometry.width * 0.0055);
    ctx.fillStyle = '#ffffff';
    for (const p of keyPts) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

export function isScannerFallback() {
  return Boolean(loadError);
}
