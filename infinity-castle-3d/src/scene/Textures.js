import * as THREE from 'three';

/**
 * High-detail procedural Japanese architectural textures for the Infinity Castle.
 * Generates color, emissive, bump, and roughness maps via offscreen canvases.
 */

function createCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

function configureTexture(canvas, repeatX = 1, repeatY = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Aged dark hinoki / cedar timber planks with fine wood grain and joinery lines.
 */
export function createWoodTextures() {
  const size = 512;
  const colorCanvas = createCanvas(size, size);
  const bumpCanvas = createCanvas(size, size);
  const ctx = colorCanvas.getContext('2d');
  const bctx = bumpCanvas.getContext('2d');

  // Deep smoked mahogany / aged Japanese cypress base
  ctx.fillStyle = '#25140c';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  const plankCount = 8;
  const plankW = size / plankCount;

  for (let p = 0; p < plankCount; p++) {
    const x0 = p * plankW;
    // Slight tone variation per plank
    const shade = 26 + ((p * 17) % 16);
    const r = Math.min(255, shade + 24);
    const g = Math.min(255, Math.floor(shade * 0.72) + 8);
    const b = Math.min(255, Math.floor(shade * 0.45) + 4);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(x0 + 1, 0, plankW - 2, size);

    // Fine vertical wood grain fibers
    for (let i = 0; i < 65; i++) {
      const gx = x0 + 2 + Math.random() * (plankW - 4);
      const alpha = 0.06 + Math.random() * 0.14;
      const dark = Math.random() > 0.35;
      ctx.strokeStyle = dark
        ? `rgba(12, 5, 2, ${alpha})`
        : `rgba(105, 58, 30, ${alpha * 0.75})`;
      ctx.lineWidth = 0.6 + Math.random() * 1.4;
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      const sway = (Math.random() - 0.5) * 6;
      ctx.bezierCurveTo(gx + sway, size * 0.33, gx - sway, size * 0.66, gx, size);
      ctx.stroke();

      bctx.strokeStyle = dark ? 'rgba(60,60,60,0.22)' : 'rgba(185,185,185,0.18)';
      bctx.lineWidth = 1;
      bctx.beginPath();
      bctx.moveTo(gx, 0);
      bctx.lineTo(gx, size);
      bctx.stroke();
    }

    // Plank seam shadow
    ctx.fillStyle = '#0c0503';
    ctx.fillRect(x0, 0, 2, size);
    bctx.fillStyle = '#181818';
    bctx.fillRect(x0, 0, 2, size);
  }

  // Subtle horizontal cross-wear & lacquer sheen variation
  for (let y = 0; y < size; y += 64) {
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, y, size, 2);
  }

  return {
    map: configureTexture(colorCanvas, 1, 1, true),
    bumpMap: configureTexture(bumpCanvas, 1, 1, false),
  };
}

/**
 * Glowing Japanese Shoji sliding paper screens with dark cedar kumiko latticework.
 * variant: 'bright' | 'warm' | 'silhouette' | 'dim'
 */
export function createShojiTextures(variant = 'bright') {
  const w = 512;
  const h = 512;
  const colorCanvas = createCanvas(w, h);
  const emissiveCanvas = createCanvas(w, h);
  const bumpCanvas = createCanvas(w, h);

  const ctx = colorCanvas.getContext('2d');
  const ectx = emissiveCanvas.getContext('2d');
  const bctx = bumpCanvas.getContext('2d');

  // Backlit rice-paper gradient (warmer & brighter toward lower-center lantern glow)
  const palettes = {
    bright: ['#fff2cf', '#ffcf7d', '#e5943c'],
    warm: ['#ffe0a3', '#f2a449', '#b85b1e'],
    silhouette: ['#ffd896', '#e08935', '#994216'],
    dim: ['#8c5730', '#5e3218', '#33180a'],
  };
  const pal = palettes[variant] || palettes.bright;

  const grad = ctx.createRadialGradient(w * 0.5, h * 0.58, 25, w * 0.5, h * 0.52, w * 0.72);
  grad.addColorStop(0, pal[0]);
  grad.addColorStop(0.55, pal[1]);
  grad.addColorStop(1, pal[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const egrad = ectx.createRadialGradient(w * 0.5, h * 0.58, 20, w * 0.5, h * 0.52, w * 0.72);
  if (variant === 'dim') {
    egrad.addColorStop(0, '#5a2d0f');
    egrad.addColorStop(0.6, '#2e1407');
    egrad.addColorStop(1, '#120703');
  } else {
    egrad.addColorStop(0, pal[0]);
    egrad.addColorStop(0.58, pal[1]);
    egrad.addColorStop(1, pal[2]);
  }
  ectx.fillStyle = egrad;
  ectx.fillRect(0, 0, w, h);

  bctx.fillStyle = '#555555';
  bctx.fillRect(0, 0, w, h);

  // Subtle washi rice paper organic fiber texture
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const len = 4 + Math.random() * 14;
    const ang = Math.random() * Math.PI * 2;
    ctx.strokeStyle = `rgba(255, 248, 230, ${0.04 + Math.random() * 0.08})`;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }

  // Optional atmospheric shadow silhouette inside the room (bamboo / pine branches)
  if (variant === 'silhouette') {
    const drawShadow = (targetCtx, alpha) => {
      targetCtx.save();
      targetCtx.fillStyle = `rgba(24, 9, 4, ${alpha})`;
      targetCtx.strokeStyle = `rgba(24, 9, 4, ${alpha})`;
      targetCtx.lineCap = 'round';
      // Diagonal shadow branch
      targetCtx.lineWidth = 9;
      targetCtx.beginPath();
      targetCtx.moveTo(w * 0.05, h * 0.85);
      targetCtx.quadraticCurveTo(w * 0.42, h * 0.55, w * 0.88, h * 0.28);
      targetCtx.stroke();
      // Delicate leaves / bamboo blades
      for (let i = 0; i < 14; i++) {
        const t = 0.15 + i * 0.06;
        const bx = w * (0.05 + t * 0.83);
        const by = h * (0.85 - t * 0.55 + Math.sin(i) * 0.04);
        targetCtx.beginPath();
        targetCtx.ellipse(bx, by, 26, 6, -0.4 + (i % 3) * 0.35, 0, Math.PI * 2);
        targetCtx.fill();
      }
      targetCtx.restore();
    };
    drawShadow(ctx, 0.35);
    drawShadow(ectx, 0.52);
  }

  // Lower solid wooden kick-panel (Koshita) - classic Japanese shoji architecture
  const kickH = Math.floor(h * 0.22);
  ctx.fillStyle = '#24120a';
  ctx.fillRect(0, h - kickH, w, kickH);
  ectx.fillStyle = '#000000';
  ectx.fillRect(0, h - kickH, w, kickH);
  bctx.fillStyle = '#d8d8d8';
  bctx.fillRect(0, h - kickH, w, kickH);

  // Fine grain on kick-panel
  ctx.fillStyle = '#361c10';
  ctx.fillRect(16, h - kickH + 14, w - 32, kickH - 28);

  // Outer thick timber frame (Kamachi)
  const border = 20;
  const drawFrame = (targetCtx, col) => {
    targetCtx.fillStyle = col;
    targetCtx.fillRect(0, 0, w, border);
    targetCtx.fillRect(0, h - border, w, border);
    targetCtx.fillRect(0, 0, border, h);
    targetCtx.fillRect(w - border, 0, border, h);
    // Center sliding door split stile
    targetCtx.fillRect(w * 0.5 - 10, 0, 20, h);
  };
  drawFrame(ctx, '#1e0f08');
  drawFrame(ectx, '#000000');
  drawFrame(bctx, '#ffffff');

  // Kumiko lattice grid (crisp dark cedar mullions)
  const cols = 6;
  const rows = 6;
  const latticeH = h - kickH - border;

  const drawLattice = (targetCtx, col, thick) => {
    targetCtx.fillStyle = col;
    for (let c = 1; c < cols; c++) {
      const x = Math.round((w / cols) * c - thick / 2);
      targetCtx.fillRect(x, border, thick, latticeH);
    }
    for (let r = 1; r <= rows; r++) {
      const y = Math.round(border + (latticeH / rows) * r - thick / 2);
      targetCtx.fillRect(border, y, w - border * 2, thick);
    }
  };
  drawLattice(ctx, '#2a150b', 7);
  drawLattice(ectx, '#050201', 8);
  drawLattice(bctx, '#dcdcdc', 8);

  return {
    map: configureTexture(colorCanvas, 1, 1, true),
    emissiveMap: configureTexture(emissiveCanvas, 1, 1, true),
    bumpMap: configureTexture(bumpCanvas, 1, 1, false),
  };
}

/**
 * Authentic Japanese woven Tatami mats with dark brocade cloth borders (Heri).
 */
export function createTatamiTextures() {
  const size = 512;
  const colorCanvas = createCanvas(size, size);
  const bumpCanvas = createCanvas(size, size);
  const ctx = colorCanvas.getContext('2d');
  const bctx = bumpCanvas.getContext('2d');

  // Warm golden-olive rush straw base
  ctx.fillStyle = '#8b7746';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#707070';
  bctx.fillRect(0, 0, size, size);

  // Two rectangular tatami mats side-by-side or interlocking layout
  const mats = [
    { x: 0, y: 0, w: 256, h: 512, dir: 'h' },
    { x: 256, y: 0, w: 256, h: 256, dir: 'v' },
    { x: 256, y: 256, w: 256, h: 256, dir: 'v' },
  ];

  mats.forEach((m, idx) => {
    const tones = ['#8f7b49', '#837041', '#96814e'];
    ctx.fillStyle = tones[idx % tones.length];
    ctx.fillRect(m.x, m.y, m.w, m.h);

    // Fine igusa woven straw lines
    if (m.dir === 'h') {
      for (let y = m.y; y < m.y + m.h; y += 3) {
        ctx.fillStyle = y % 6 === 0 ? 'rgba(55,42,20,0.16)' : 'rgba(215,195,135,0.12)';
        ctx.fillRect(m.x, y, m.w, 1.5);
        bctx.fillStyle = y % 6 === 0 ? '#505050' : '#a8a8a8';
        bctx.fillRect(m.x, y, m.w, 1.5);
      }
    } else {
      for (let x = m.x; x < m.x + m.w; x += 3) {
        ctx.fillStyle = x % 6 === 0 ? 'rgba(55,42,20,0.16)' : 'rgba(215,195,135,0.12)';
        ctx.fillRect(x, m.y, 1.5, m.h);
        bctx.fillStyle = x % 6 === 0 ? '#505050' : '#a8a8a8';
        bctx.fillRect(x, m.y, 1.5, m.h);
      }
    }

    // Dark brocade cloth border (Heri) with subtle gold diamond thread
    const border = 12;
    ctx.strokeStyle = '#1d120f';
    ctx.lineWidth = border;
    ctx.strokeRect(m.x + border / 2, m.y + border / 2, m.w - border, m.h - border);

    ctx.strokeStyle = 'rgba(196, 152, 72, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(m.x + border - 2, m.y + border - 2, m.w - border * 2 + 4, m.h - border * 2 + 4);

    bctx.strokeStyle = '#c8c8c8';
    bctx.lineWidth = border;
    bctx.strokeRect(m.x + border / 2, m.y + border / 2, m.w - border, m.h - border);
  });

  return {
    map: configureTexture(colorCanvas, 2, 2, true),
    bumpMap: configureTexture(bumpCanvas, 2, 2, false),
  };
}

/**
 * Curved traditional Japanese Kawara ceramic roof tiles (dark charcoal/slate blue).
 */
export function createRoofTileTextures() {
  const size = 512;
  const colorCanvas = createCanvas(size, size);
  const bumpCanvas = createCanvas(size, size);
  const ctx = colorCanvas.getContext('2d');
  const bctx = bumpCanvas.getContext('2d');

  ctx.fillStyle = '#181a20';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#404040';
  bctx.fillRect(0, 0, size, size);

  const cols = 12;
  const rows = 10;
  const cw = size / cols;
  const rh = size / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cw;
      const y = r * rh;

      // Cylindrical tile shading
      const g = ctx.createLinearGradient(x, y, x + cw, y);
      g.addColorStop(0, '#111216');
      g.addColorStop(0.35, '#2b2e37');
      g.addColorStop(0.65, '#22252d');
      g.addColorStop(1, '#0d0e11');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, cw, rh);

      // Overlap shadow at bottom of tile row
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillRect(x, y + rh - 5, cw, 5);

      // Subtle warm gold reflection glint along ridge edge
      ctx.fillStyle = 'rgba(218, 160, 95, 0.08)';
      ctx.fillRect(x + cw * 0.28, y + 2, cw * 0.16, rh - 8);

      // Bump curvature
      const bg = bctx.createLinearGradient(x, y, x + cw, y);
      bg.addColorStop(0, '#202020');
      bg.addColorStop(0.45, '#e8e8e8');
      bg.addColorStop(1, '#202020');
      bctx.fillStyle = bg;
      bctx.fillRect(x, y, cw, rh - 3);
    }
  }

  return {
    map: configureTexture(colorCanvas, 2, 2, true),
    bumpMap: configureTexture(bumpCanvas, 2, 2, false),
  };
}

/**
 * Gold-leaf Japanese Byōbu / Fusuma screen (for Nakime's Sanctuary & grand halls).
 */
export function createGoldScreenTexture() {
  const w = 512;
  const h = 512;
  const canvas = createCanvas(w, h);
  const ctx = canvas.getContext('2d');

  // Rich antique gold leaf squares
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#c89b44');
  g.addColorStop(0.5, '#e4bc68');
  g.addColorStop(1, '#9f7229');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Subtle gold-foil tile grid
  ctx.strokeStyle = 'rgba(110, 72, 18, 0.25)';
  ctx.lineWidth = 1;
  for (let i = 0; i < w; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, h);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(w, i);
    ctx.stroke();
  }

  // Traditional sumi-e ink mountain mist & crimson clouds
  ctx.fillStyle = 'rgba(42, 20, 12, 0.35)';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.quadraticCurveTo(w * 0.25, h * 0.45, w * 0.55, h * 0.72);
  ctx.quadraticCurveTo(w * 0.8, h * 0.38, w, h * 0.65);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Crimson sun / lacquer border trim
  ctx.strokeStyle = '#1e0e08';
  ctx.lineWidth = 18;
  ctx.strokeRect(0, 0, w, h);

  return configureTexture(canvas, 1, 1, true);
}

/**
 * Soft radial glow sprite for embers, lantern halos, and volumetric dust.
 */
export function createGlowSpriteTexture() {
  const size = 128;
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255, 245, 210, 1)');
  g.addColorStop(0.22, 'rgba(255, 178, 72, 0.82)');
  g.addColorStop(0.55, 'rgba(218, 86, 26, 0.22)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return configureTexture(canvas, 1, 1, true);
}

/**
 * Vertical soft volumetric light beam texture (god rays through castle chasm).
 */
export function createLightShaftTexture() {
  const w = 256;
  const h = 512;
  const canvas = createCanvas(w, h);
  const ctx = canvas.getContext('2d');

  const hGrad = ctx.createLinearGradient(0, 0, w, 0);
  hGrad.addColorStop(0, 'rgba(255, 180, 85, 0)');
  hGrad.addColorStop(0.5, 'rgba(255, 198, 115, 0.22)');
  hGrad.addColorStop(1, 'rgba(255, 180, 85, 0)');
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, w, h);

  // Fade top and bottom smoothly
  ctx.globalCompositeOperation = 'destination-in';
  const vGrad = ctx.createLinearGradient(0, 0, 0, h);
  vGrad.addColorStop(0, 'rgba(255,255,255,0)');
  vGrad.addColorStop(0.25, 'rgba(255,255,255,1)');
  vGrad.addColorStop(0.8, 'rgba(255,255,255,0.6)');
  vGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
