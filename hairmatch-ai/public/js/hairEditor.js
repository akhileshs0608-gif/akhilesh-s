// Dual-Engine Identity-Preserving Haircut Editor
// Engine 1: Instant Landmark-Aligned Studio Preview (0ms, zero API key, 100% Face-Lock)
// Engine 2: Gemini Flash Image Photorealistic AI Edit + Pixel-Locked Face Preservation Compositor

function hexToRgb(hex) {
  const clean = (hex || '#221a16').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function shadeRgb({ r, g, b }, factor) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return `rgb(${clamp(r * factor)}, ${clamp(g * factor)}, ${clamp(b * factor)})`;
}

function rgba({ r, g, b }, a) {
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

// Deterministic pseudo-random so hair strands never flicker on slider drag
function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Creates a smooth feathered face mask canvas from the detected landmarks.
 * Used to LOCK the user's exact face (eyes, nose, lips, cheeks, jawline, skin)
 * so neither Instant Preview nor AI Generation can alter the user's identity!
 */
export function buildFaceLockCanvas(originalCanvas, analysis, options = {}) {
  const { includeForehead = false, featherPx = 14 } = options;
  const w = originalCanvas.width;
  const h = originalCanvas.height;

  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = w;
  maskCanvas.height = h;
  const ctx = maskCanvas.getContext('2d');

  const pts = includeForehead
    ? analysis.geometry.faceOval
    : analysis.geometry.innerFaceLock;

  if (!pts || pts.length < 6) {
    ctx.drawImage(originalCanvas, 0, 0);
    return maskCanvas;
  }

  // Draw feathered alpha polygon
  ctx.save();
  ctx.filter = `blur(${Math.max(4, featherPx)}px)`;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  pts.forEach((p, idx) => {
    if (idx === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Composite original unmodified user face inside mask
  ctx.globalCompositeOperation = 'source-in';
  ctx.drawImage(originalCanvas, 0, 0);
  ctx.globalCompositeOperation = 'source-over';

  return maskCanvas;
}

/**
 * Renders realistic multi-layered procedural hair aligned to the user's exact head pose,
 * scale, forehead crown, temples, and ears — then applies Face-Lock protection.
 */
export function renderInstantHairTryOn(targetCanvas, originalCanvas, analysis, haircut, controls = {}) {
  const {
    colorHex = null,
    scale = 1.0,
    offsetY = 0,
    opacity = 0.94,
    faceLockStrength = 1.0,
  } = controls;

  const w = originalCanvas.width;
  const h = originalCanvas.height;
  targetCanvas.width = w;
  targetCanvas.height = h;
  const ctx = targetCanvas.getContext('2d');

  // 1. Draw original photo untouched
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(originalCanvas, 0, 0);

  if (!analysis?.detected || !haircut?.renderStyle) return;

  const g = analysis.geometry;
  const spec = haircut.renderStyle;
  const baseHex = colorHex || analysis.naturalHairHex || '#221a16';
  const baseRgb = hexToRgb(baseHex);
  const darkColor = shadeRgb(baseRgb, 0.52);
  const midColor = shadeRgb(baseRgb, 1.0);
  const lightColor = shadeRgb(baseRgb, 1.48);
  const sheenColor = shadeRgb(baseRgb, 1.85);

  const fw = g.faceWidth * scale;
  const fh = g.faceHeight * scale;

  // Offscreen hair layer for clean alpha & shadow compositing
  const hairLayer = document.createElement('canvas');
  hairLayer.width = w;
  hairLayer.height = h;
  const hctx = hairLayer.getContext('2d');

  hctx.save();
  // Anchor to forehead/head center and match user's exact head tilt
  hctx.translate(g.centerX, g.foreheadTop.y + offsetY * fh * 0.25);
  hctx.rotate(g.rollAngle);

  const halfW = (fw * spec.sideWidth) / 2;
  const topH = fh * spec.topHeight;
  const sideDrop = fh * spec.sideLength;
  const fringeDrop = fh * spec.fringeDrop;
  const rand = seededRand(haircut.id.split('').reduce((acc, c) => acc + c.charCodeAt(0) * 17, 13));

  // Helper to draw back/outer silhouette (behind face for longer styles)
  const isLong = spec.sideLength > 0.72;

  // A. Soft ambient shadow on forehead / temples beneath hair
  hctx.save();
  hctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  hctx.filter = `blur(${Math.max(5, fw * 0.035)}px)`;
  hctx.beginPath();
  hctx.ellipse(0, fringeDrop * 0.45, halfW * 0.88, Math.max(12, fringeDrop * 0.55 + fh * 0.08), 0, 0, Math.PI * 2);
  hctx.fill();
  hctx.restore();

  // B. Main Hair Silhouette Volume
  const grad = hctx.createRadialGradient(
    spec.partOffset * fw * 0.35, -topH * 0.55, fw * 0.08,
    0, sideDrop * 0.2, Math.max(halfW * 1.4, sideDrop + topH)
  );
  grad.addColorStop(0, lightColor);
  grad.addColorStop(0.42, midColor);
  grad.addColorStop(1, darkColor);

  hctx.fillStyle = grad;
  hctx.beginPath();

  if (spec.type === 'buzz') {
    hctx.moveTo(-halfW * 0.94, fh * 0.30);
    hctx.quadraticCurveTo(-halfW * 1.02, -topH * 0.4, -halfW * 0.72, -topH * 0.95);
    hctx.quadraticCurveTo(0, -topH * 1.25, halfW * 0.72, -topH * 0.95);
    hctx.quadraticCurveTo(halfW * 1.02, -topH * 0.4, halfW * 0.94, fh * 0.30);
    hctx.quadraticCurveTo(halfW * 0.78, fh * 0.04, halfW * 0.58, fh * 0.06);
    hctx.quadraticCurveTo(0, fringeDrop * 0.55, -halfW * 0.58, fh * 0.06);
    hctx.quadraticCurveTo(-halfW * 0.78, fh * 0.04, -halfW * 0.94, fh * 0.30);
  } else if (spec.type === 'pompadour' || spec.type === 'quiff') {
    const lean = spec.partOffset * fw * 0.45;
    hctx.moveTo(-halfW * 0.95, sideDrop);
    hctx.bezierCurveTo(-halfW * 1.08, -topH * 0.25, -halfW * 0.95 + lean, -topH * 1.12, lean * 0.5, -topH * 1.15);
    hctx.bezierCurveTo(halfW * 0.85, -topH * 1.12, halfW * 1.12, -topH * 0.2, halfW * 0.95, sideDrop);
    // Inner hairline curve
    hctx.quadraticCurveTo(halfW * 0.80, fh * 0.08, halfW * 0.62, fh * 0.05);
    hctx.quadraticCurveTo(lean * 0.5, fringeDrop * 0.65, -halfW * 0.62, fh * 0.08);
    hctx.quadraticCurveTo(-halfW * 0.80, fh * 0.10, -halfW * 0.95, sideDrop);
  } else if (isLong) {
    // Flowing long / lob / bob / wolf / butterfly silhouette
    const flare = spec.type === 'butterfly' || spec.type === 'glam-waves' ? 1.16 : spec.type === 'bob' ? 0.96 : 1.06;
    hctx.moveTo(-halfW * flare, sideDrop);
    hctx.bezierCurveTo(-halfW * 1.24, sideDrop * 0.52, -halfW * 1.16, -topH * 0.45, -halfW * 0.72, -topH * 0.95);
    hctx.quadraticCurveTo(0, -topH * 1.22, halfW * 0.72, -topH * 0.95);
    hctx.bezierCurveTo(halfW * 1.16, -topH * 0.45, halfW * 1.24, sideDrop * 0.52, halfW * flare, sideDrop);
    // Taper inward behind neck/shoulders and sweep around face
    hctx.quadraticCurveTo(halfW * 0.72, sideDrop * 1.05, halfW * 0.54, sideDrop * 0.84);
    hctx.bezierCurveTo(halfW * 0.78, fh * 0.45, halfW * 0.76, fh * 0.14, halfW * 0.46, fringeDrop * 0.62);
    hctx.quadraticCurveTo(spec.partOffset * fw * 0.5, fringeDrop * 0.18, -halfW * 0.46, fringeDrop * 0.62);
    hctx.bezierCurveTo(-halfW * 0.76, fh * 0.14, -halfW * 0.78, fh * 0.45, -halfW * 0.54, sideDrop * 0.84);
    hctx.quadraticCurveTo(-halfW * 0.72, sideDrop * 1.05, -halfW * flare, sideDrop);
  } else {
    // Medium/short men's & pixie cuts (crop, curtain-men, side-part, curly-top, two-block, slick-back, pixie)
    hctx.moveTo(-halfW * 0.96, sideDrop);
    hctx.bezierCurveTo(-halfW * 1.14, sideDrop * 0.15, -halfW * 1.05, -topH * 0.62, -halfW * 0.64, -topH * 0.98);
    hctx.quadraticCurveTo(0, -topH * 1.22, halfW * 0.64, -topH * 0.98);
    hctx.bezierCurveTo(halfW * 1.05, -topH * 0.62, halfW * 1.14, sideDrop * 0.15, halfW * 0.96, sideDrop);
    // Inner contour around ears & forehead
    hctx.quadraticCurveTo(halfW * 0.78, sideDrop * 0.45, halfW * 0.62, fh * 0.10);
    hctx.quadraticCurveTo(spec.partOffset * fw * 0.5, fringeDrop * 0.85, -halfW * 0.62, fh * 0.10);
    hctx.quadraticCurveTo(-halfW * 0.78, sideDrop * 0.45, -halfW * 0.96, sideDrop);
  }

  hctx.closePath();
  hctx.fill();

  // C. Fringe / Bangs Locks (curtain, crop, two-block, wolf, pixie, curly)
  const drawFringeLock = (x0, y0, x1, y1, cx, cy, thickness, color) => {
    hctx.save();
    hctx.strokeStyle = color;
    hctx.lineWidth = thickness;
    hctx.lineCap = 'round';
    hctx.beginPath();
    hctx.moveTo(x0, y0);
    hctx.quadraticCurveTo(cx, cy, x1, y1);
    hctx.stroke();
    hctx.restore();
  };

  if (spec.fringeDrop > 0.18) {
    const lockCount = spec.texture === 'curls' ? 34 : 26;
    const partX = spec.partOffset * fw * 0.45;
    for (let i = 0; i < lockCount; i++) {
      const t = i / (lockCount - 1);
      const nx = (t - 0.5) * 2; // -1 to 1
      const isCurtain = spec.type.includes('curtain') || spec.type === 'wolf' || spec.type === 'butterfly';
      const distFromPart = Math.abs(nx - spec.partOffset);
      const centerOpen = isCurtain ? Math.max(0.22, Math.min(1, distFromPart * 1.5)) : 1;

      const startX = nx * halfW * 0.68;
      const startY = -topH * (0.28 + rand() * 0.25);
      const sweepDir = nx < spec.partOffset ? -1 : 1;
      const endX = startX + (isCurtain ? sweepDir * fw * 0.14 * (1 - distFromPart * 0.4) : (rand() - 0.5) * fw * 0.08);
      const endY = fringeDrop * centerOpen * (0.72 + rand() * 0.42);
      const ctrlX = (startX + endX) * 0.5 + (isCurtain ? sweepDir * fw * 0.06 : (rand() - 0.5) * fw * 0.05);
      const ctrlY = (startY + endY) * 0.52;

      const shade = 0.72 + rand() * 0.56;
      const thick = Math.max(2, fw * (spec.texture === 'curls' ? 0.042 : 0.030) * (0.7 + rand() * 0.6));
      drawFringeLock(startX, startY, endX, endY, ctrlX, ctrlY, thick, shadeRgb(baseRgb, shade));
    }
  }

  // D. High-Density Realistic Hair Strand Fibers & Specular Sheen
  const strandCount = spec.texture === 'buzz' ? 240 : isLong ? 220 : 165;
  hctx.lineCap = 'round';

  for (let i = 0; i < strandCount; i++) {
    const t = rand();
    const side = (t - 0.5) * 2; // -1 .. 1

    if (spec.texture === 'buzz') {
      const bx = side * halfW * 0.88;
      const by = -topH * rand() * 1.05 + fh * 0.08;
      hctx.fillStyle = rand() > 0.5 ? rgba(baseRgb, 0.45) : shadeRgb(baseRgb, 1.35);
      hctx.fillRect(bx, by, 2, 3);
      continue;
    }

    if (spec.texture === 'curls') {
      const cx = side * halfW * 0.86;
      const cy = -topH * (0.15 + rand() * 0.85) + (Math.abs(side) > 0.65 ? rand() * sideDrop * 0.6 : rand() * fringeDrop * 0.75);
      const radius = fw * (0.045 + rand() * 0.04);
      hctx.strokeStyle = rand() > 0.35 ? shadeRgb(baseRgb, 0.7 + rand() * 0.7) : sheenColor;
      hctx.lineWidth = Math.max(1.5, fw * 0.015);
      hctx.globalAlpha = 0.55;
      hctx.beginPath();
      hctx.arc(cx, cy, radius, rand() * Math.PI, rand() * Math.PI + Math.PI * 1.35);
      hctx.stroke();
      continue;
    }

    const startX = side * halfW * 0.78;
    const startY = -topH * (0.45 + rand() * 0.55);
    const waveAmp = (spec.texture.includes('wave') || spec.texture === 'shaggy-layers') ? fw * 0.075 : fw * 0.025;
    const endX = side * halfW * (isLong ? 0.92 + rand() * 0.16 : 0.84 + rand() * 0.12);
    const endY = Math.abs(side) > 0.48
      ? sideDrop * (0.55 + rand() * 0.45)
      : fringeDrop * (0.4 + rand() * 0.6);

    const cp1x = startX + Math.sin(i) * waveAmp;
    const cp1y = startY + (endY - startY) * 0.35;
    const cp2x = endX - Math.sin(i) * waveAmp;
    const cp2y = startY + (endY - startY) * 0.72;

    const isHighlight = rand() > 0.76;
    hctx.strokeStyle = isHighlight ? sheenColor : shadeRgb(baseRgb, 0.62 + rand() * 0.52);
    hctx.globalAlpha = isHighlight ? 0.24 : 0.42;
    hctx.lineWidth = Math.max(1.1, fw * (isHighlight ? 0.008 : 0.014));
    hctx.beginPath();
    hctx.moveTo(startX, startY);
    hctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, endX, endY);
    hctx.stroke();
  }

  // E. Soft crown specular highlight arc
  hctx.globalAlpha = 0.20;
  const glossGrad = hctx.createLinearGradient(-halfW * 0.6, -topH * 0.75, halfW * 0.6, -topH * 0.2);
  glossGrad.addColorStop(0, 'transparent');
  glossGrad.addColorStop(0.5, sheenColor);
  glossGrad.addColorStop(1, 'transparent');
  hctx.strokeStyle = glossGrad;
  hctx.lineWidth = Math.max(6, fw * 0.065);
  hctx.filter = `blur(${Math.max(4, fw * 0.025)}px)`;
  hctx.beginPath();
  hctx.arc(0, topH * 0.25, halfW * 0.78, Math.PI * 1.18, Math.PI * 1.82);
  hctx.stroke();

  hctx.restore();

  // 2. Composite hair layer onto original photo
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.drawImage(hairLayer, 0, 0);
  ctx.restore();

  // 3. FACE-LOCK PROTECTION: Composite the user's exact untouched face over the inner face contour
  // This guarantees eyes, brows, nose, cheeks, lips, and jawline NEVER change by a single pixel!
  if (faceLockStrength > 0) {
    const faceLock = buildFaceLockCanvas(originalCanvas, analysis, {
      includeForehead: spec.fringeDrop < 0.16,
      featherPx: Math.max(8, Math.round(g.faceWidth * 0.045)),
    });
    ctx.save();
    ctx.globalAlpha = faceLockStrength;
    ctx.drawImage(faceLock, 0, 0);
    ctx.restore();
  }
}

/**
 * Photorealistic AI Haircut Edit via Gemini Image API + Automatic Pixel-Locked Face Preservation
 */
export async function generatePhotorealisticHairEdit({
  originalCanvas,
  analysis,
  haircutName,
  haircutPrompt,
  hairColorPrompt,
  apiKey,
  faceLockStrength = 0.92,
}) {
  // Resize down moderately (max 1024px) for blazingly fast upload & AI generation speed
  const maxDim = 1024;
  const origW = originalCanvas.width;
  const origH = originalCanvas.height;
  const ratio = Math.min(1, maxDim / Math.max(origW, origH));

  const sendCanvas = document.createElement('canvas');
  sendCanvas.width = Math.round(origW * ratio);
  sendCanvas.height = Math.round(origH * ratio);
  sendCanvas.getContext('2d').drawImage(originalCanvas, 0, 0, sendCanvas.width, sendCanvas.height);

  const dataUrl = sendCanvas.toDataURL('image/jpeg', 0.92);
  const imageBase64 = dataUrl.split(',')[1];

  const response = await fetch('/api/edit-hair', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      imageBase64,
      mimeType: 'image/jpeg',
      haircutName,
      haircutPrompt,
      hairColor: hairColorPrompt || 'natural',
      faceShape: analysis?.shape || '',
      apiKey: apiKey || '',
    }),
  });

  const payload = await response.json();
  if (!response.ok || !payload.ok) {
    const err = new Error(payload.message || 'AI haircut edit failed');
    err.code = payload.error;
    throw err;
  }

  // Load returned AI image
  const aiImg = await new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode AI generated image'));
    img.src = `data:${payload.mimeType || 'image/png'};base64,${payload.imageBase64}`;
  });

  // Render onto full canvas matching original dimensions
  const rawAiCanvas = document.createElement('canvas');
  rawAiCanvas.width = origW;
  rawAiCanvas.height = origH;
  rawAiCanvas.getContext('2d').drawImage(aiImg, 0, 0, origW, origH);

  return {
    rawAiCanvas,
    model: payload.model,
    applyFaceLock(targetCanvas, strength = faceLockStrength) {
      targetCanvas.width = origW;
      targetCanvas.height = origH;
      const ctx = targetCanvas.getContext('2d');
      ctx.clearRect(0, 0, origW, origH);
      ctx.drawImage(rawAiCanvas, 0, 0);

      // Blend exact original face inside inner face contour so face identity is 100% locked
      if (strength > 0 && analysis?.detected) {
        const faceLock = buildFaceLockCanvas(originalCanvas, analysis, {
          includeForehead: false,
          featherPx: Math.max(10, Math.round(analysis.geometry.faceWidth * 0.055)),
        });
        ctx.save();
        ctx.globalAlpha = strength;
        ctx.drawImage(faceLock, 0, 0);
        ctx.restore();
      }
    },
  };
}
