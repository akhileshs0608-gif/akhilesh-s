import * as THREE from 'three';

/**
 * High-resolution 512x512 & 1024x1024 procedural textures tailored for close-up
 * 3D inspection of Akaza, Giyu Tomioka, Tanjiro Kamado, and the Midnight-Amber
 * Infinity Castle Battle Hall (exact aesthetic from the Akaza vs Giyu fight!).
 */

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function toTex(canvas, rx = 1, ry = 1, isColor = true) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 8;
  if (isColor) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

/**
 * AKAZA CLOSE-UP FACE (512x512) — matches exact screenshot visual details:
 * Pale skin, bold dark-blue curved Soryu tattoo bands sweeping over forehead,
 * eyes, cheeks & jaw, golden Upper Three eyes with vivid crimson eyelashes & grin!
 */
export function createAkazaFaceTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');

  // Pale ash-ivory demon skin with subtle midnight-blue battle bounce light
  const baseGrad = ctx.createLinearGradient(0, 0, 0, 512);
  baseGrad.addColorStop(0, '#e3d8d4');
  baseGrad.addColorStop(0.7, '#d8ccc8');
  baseGrad.addColorStop(1, '#b8a8a8');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, 512, 512);

  // Iconic Akaza curved dark-navy Soryu face tattoo bands!
  ctx.fillStyle = '#1b2242';
  // 3 vertical sweeping forehead bands
  [212, 256, 300].forEach((cx, idx) => {
    ctx.beginPath();
    ctx.moveTo(cx - 12, 30);
    ctx.quadraticCurveTo(cx + (idx - 1) * 10, 145, cx - 4 + (idx - 1) * 4, 215);
    ctx.lineTo(cx + 10 + (idx - 1) * 4, 215);
    ctx.quadraticCurveTo(cx + 12 + (idx - 1) * 10, 145, cx + 14, 30);
    ctx.closePath();
    ctx.fill();
  });

  // Sweeping side cheek & temple stripes curving inward toward eyes & jaw
  const drawSideTattoos = (dir) => {
    const cx = 256;
    ctx.save();
    ctx.fillStyle = '#1a203e';
    // Upper temple band sweeping to eye corner
    ctx.beginPath();
    ctx.moveTo(cx + dir * 165, 115);
    ctx.quadraticCurveTo(cx + dir * 120, 185, cx + dir * 82, 232);
    ctx.lineTo(cx + dir * 96, 246);
    ctx.quadraticCurveTo(cx + dir * 140, 200, cx + dir * 195, 138);
    ctx.closePath();
    ctx.fill();

    // Lower cheek bands curving beneath eyes down toward chin
    for (let b = 0; b < 3; b++) {
      const yOff = b * 36;
      ctx.beginPath();
      ctx.moveTo(cx + dir * (66 + b * 24), 278 + yOff * 0.4);
      ctx.quadraticCurveTo(cx + dir * (112 + b * 18), 328 + yOff * 0.55, cx + dir * (92 + b * 24), 418);
      ctx.lineTo(cx + dir * (108 + b * 24), 418);
      ctx.quadraticCurveTo(cx + dir * (132 + b * 18), 324 + yOff * 0.55, cx + dir * (82 + b * 24), 272 + yOff * 0.4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  };
  drawSideTattoos(-1);
  drawSideTattoos(1);

  // Intense glowing golden Akaza Upper Three demon eyes with vivid red eyelashes!
  const drawAkazaEye = (x, y, dir) => {
    ctx.save();
    // Vivid crimson-magenta thick anime eyelashes (iconic Akaza look!)
    ctx.fillStyle = '#d12c48';
    ctx.beginPath();
    ctx.ellipse(x, y, 42, 24, dir * -0.08, 0, Math.PI * 2);
    ctx.fill();

    // Blue-tinted demonic sclera
    ctx.fillStyle = '#b9d6e8';
    ctx.beginPath();
    ctx.ellipse(x, y + 1, 34, 17, dir * -0.08, 0, Math.PI * 2);
    ctx.fill();

    // Radiant golden iris
    const irisG = ctx.createRadialGradient(x, y + 1, 2, x, y + 1, 16);
    irisG.addColorStop(0, '#fff7aa');
    irisG.addColorStop(0.55, '#ffd038');
    irisG.addColorStop(1, '#c97b12');
    ctx.fillStyle = irisG;
    ctx.beginPath();
    ctx.arc(x, y + 1, 15.5, 0, Math.PI * 2);
    ctx.fill();

    // Crisp pupil ring & kanji hint
    ctx.strokeStyle = '#381e06';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(x, y + 1, 8, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#1c1008';
    ctx.beginPath();
    ctx.arc(x, y + 1, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Bright eye highlight
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x - 6, y - 5, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  drawAkazaEye(192, 248, -1);
  drawAkazaEye(320, 248, 1);

  // Confident battle smirk (exact screenshot expression!)
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(212, 346);
  ctx.quadraticCurveTo(256, 376, 302, 344);
  ctx.quadraticCurveTo(256, 354, 212, 346);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3b1e20';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  return toTex(c, 1, 1, true);
}

/**
 * AKAZA MUSCULAR SORYU TATTOOED BODY TEXTURE (512x512)
 */
export function createAkazaBodyTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#dfd4d0';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle torso muscle contouring
  ctx.fillStyle = 'rgba(70, 52, 60, 0.14)';
  ctx.fillRect(252, 90, 8, 280);

  // Bold concentric dark-blue Soryu martial arts bands across torso & arms
  ctx.fillStyle = '#1b2242';
  for (let y = 48; y < 480; y += 64) {
    ctx.fillRect(0, y, 512, 22);
  }
  // Vertical chest/shoulder accent stripes
  ctx.fillRect(110, 0, 26, 260);
  ctx.fillRect(376, 0, 26, 260);

  return toTex(c, 1, 1, true);
}

/**
 * GIYU TOMIOKA CLOSE-UP FACE (512x512)
 */
export function createGiyuFaceTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#f2d5be';
  ctx.fillRect(0, 0, 512, 512);

  const drawEye = (x, y) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(x, y, 34, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    const g = ctx.createLinearGradient(x, y - 16, x, y + 16);
    g.addColorStop(0, '#10244a');
    g.addColorStop(0.55, '#2b6cb8');
    g.addColorStop(1, '#79c2ff');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0c1220';
    ctx.beginPath();
    ctx.arc(x, y, 6.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x - 5, y - 5, 3.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#121318';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x - 36, y - 12);
    ctx.quadraticCurveTo(x, y - 24, x + 36, y - 10);
    ctx.stroke();

    // Sharp stoic brow
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x - 38, y - 34);
    ctx.lineTo(x + 34, y - 28);
    ctx.stroke();
  };

  drawEye(192, 248);
  drawEye(320, 248);

  // Stoic resolute mouth
  ctx.strokeStyle = '#5c3428';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(228, 352);
  ctx.lineTo(284, 352);
  ctx.stroke();

  return toTex(c, 1, 1, true);
}

/**
 * GIYU'S ICONIC SPLIT BURGUNDY & YELLOW-GREEN KIKKŌ HAORI (512x512)
 */
export function createGiyuHaoriTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');

  // Left half: deep crimson burgundy
  ctx.fillStyle = '#74172b';
  ctx.fillRect(0, 0, 256, 512);

  // Right half: golden ochre & emerald geometric diamonds
  ctx.fillStyle = '#dba02c';
  ctx.fillRect(256, 0, 256, 512);

  const step = 64;
  for (let y = 0; y < 512; y += step) {
    for (let x = 256; x < 512; x += step) {
      ctx.fillStyle = '#1b7a4b';
      ctx.beginPath();
      ctx.moveTo(x + step / 2, y + 4);
      ctx.lineTo(x + step - 4, y + step / 2);
      ctx.lineTo(x + step / 2, y + step - 4);
      ctx.lineTo(x + 4, y + step / 2);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#c43e22';
      ctx.fillRect(x + step / 2 - 8, y + step / 2 - 8, 16, 16);
    }
  }
  return toTex(c, 1, 1, true);
}

/**
 * TANJIRO CLOSE-UP FACE WITH AWAKENED FLAME SLAYER MARK (512x512)
 */
export function createTanjiroFaceTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#f5d4bc';
  ctx.fillRect(0, 0, 512, 512);

  // Awakened crimson Sun Breathing Demon Slayer Mark on upper-left forehead!
  ctx.fillStyle = '#991824';
  ctx.beginPath();
  ctx.moveTo(132, 118);
  ctx.quadraticCurveTo(188, 92, 224, 146);
  ctx.quadraticCurveTo(192, 194, 142, 178);
  ctx.quadraticCurveTo(116, 150, 132, 118);
  ctx.closePath();
  ctx.fill();

  const drawEye = (x, y) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(x, y, 36, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    const g = ctx.createRadialGradient(x, y, 3, x, y, 18);
    g.addColorStop(0, '#ff6852');
    g.addColorStop(0.55, '#991f28');
    g.addColorStop(1, '#3b0a10');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 17, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#180608';
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x - 6, y - 6, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#140c0a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x - 36, y - 14);
    ctx.quadraticCurveTo(x, y - 28, x + 36, y - 12);
    ctx.stroke();
  };
  drawEye(192, 250);
  drawEye(320, 250);

  // Fierce battle shout expression
  ctx.fillStyle = '#4a181c';
  ctx.beginPath();
  ctx.ellipse(256, 355, 28, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(236, 346, 40, 6);

  return toTex(c, 1, 1, true);
}

/**
 * TANJIRO GREEN & BLACK ICHIMATSU CHECKERED HAORI (512x512)
 */
export function createTanjiroHaoriTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const sq = 64;
  for (let y = 0; y < 512; y += sq) {
    for (let x = 0; x < 512; x += sq) {
      ctx.fillStyle = ((x / sq) + (y / sq)) % 2 === 0 ? '#1b9462' : '#0f1216';
      ctx.fillRect(x, y, sq, sq);
    }
  }
  return toTex(c, 2, 2, true);
}

/**
 * 1024x1024 HIGH-DEFINITION DESTRUCTIVE DEATH: COMPASS NEEDLE (破壊殺・羅針) SIGIL!
 */
export function createCompassNeedleHDTexture() {
  const size = 1024;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Radiant icy-cyan snowflake aura
  const g = ctx.createRadialGradient(cx, cy, 20, cx, cy, 485);
  g.addColorStop(0, 'rgba(195, 245, 255, 0.72)');
  g.addColorStop(0.32, 'rgba(72, 195, 255, 0.36)');
  g.addColorStop(0.68, 'rgba(28, 115, 255, 0.14)');
  g.addColorStop(1, 'rgba(10, 40, 120, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#b4f0ff';
  ctx.shadowColor = '#2eb8ff';
  ctx.shadowBlur = 24;

  // Intricate concentric compass rings
  [92, 168, 280, 386, 446, 466].forEach((r, idx) => {
    ctx.lineWidth = idx === 4 ? 6 : 2.8;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 12 precision crystalline snowflake needles
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const major = i % 2 === 0;
    const len = major ? 478 : 392;
    ctx.lineWidth = major ? 7 : 3.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
    ctx.stroke();

    // Snowflake crystal barbs
    const barbDists = major ? [180, 275, 360, 430] : [200, 310];
    for (const d of barbDists) {
      const px = cx + Math.cos(a) * d;
      const py = cy + Math.sin(a) * d;
      const bLen = major ? 42 : 26;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(px + Math.cos(a + 2.45) * bLen, py + Math.sin(a + 2.45) * bLen);
      ctx.lineTo(px, py);
      ctx.lineTo(px + Math.cos(a - 2.45) * bLen, py + Math.sin(a - 2.45) * bLen);
      ctx.stroke();
    }
  }

  // Glowing center kanji seal (破壊殺)
  ctx.fillStyle = '#e8fbff';
  ctx.beginPath();
  ctx.arc(cx, cy, 46, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.fillStyle = '#0c3b6e';
  ctx.font = 'bold 34px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('羅針', cx, cy + 2);

  return toTex(c, 1, 1, true);
}

/**
 * Warm backlit Infinity Castle Shoji Screen for background architecture (amber bokeh contrast!)
 */
export function createCastleShojiTexture(bright = true) {
  const w = 512;
  const h = 512;
  const c = makeCanvas(w, h);
  const e = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const ectx = e.getContext('2d');

  const g = ctx.createRadialGradient(w * 0.5, h * 0.55, 24, w * 0.5, h * 0.5, w * 0.72);
  if (bright) {
    g.addColorStop(0, '#ffebc2');
    g.addColorStop(0.55, '#f2a94c');
    g.addColorStop(1, '#9c4b16');
  } else {
    g.addColorStop(0, '#784826');
    g.addColorStop(0.6, '#3b1e0e');
    g.addColorStop(1, '#140905');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ectx.fillStyle = g;
  ectx.fillRect(0, 0, w, h);

  // Dark aged cedar kumiko mullions & kick panel
  const drawWood = (tCtx, col) => {
    tCtx.fillStyle = col;
    tCtx.fillRect(0, h * 0.78, w, h * 0.22);
    tCtx.fillRect(0, 0, w, 18);
    tCtx.fillRect(0, 0, 18, h);
    tCtx.fillRect(w - 18, 0, 18, h);
    tCtx.fillRect(w * 0.5 - 9, 0, 18, h);
    for (let i = 1; i < 6; i++) {
      tCtx.fillRect((w / 6) * i - 3, 18, 6, h * 0.78 - 18);
      tCtx.fillRect(18, (h * 0.78 / 6) * i - 3, w - 36, 6);
    }
  };
  drawWood(ctx, '#1b0d07');
  drawWood(ectx, '#020101');

  return {
    map: toTex(c, 1, 1, true),
    emissiveMap: toTex(e, 1, 1, true),
  };
}

/**
 * Woven Tatami Battle Floor Texture
 */
export function createBattleTatamiTexture() {
  const size = 512;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#6e603d';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(20, 16, 10, 0.2)' : 'rgba(205, 186, 130, 0.08)';
    ctx.fillRect(0, y, size, 1.5);
  }

  ctx.strokeStyle = '#140e0d';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 242, 498);
  ctx.strokeRect(263, 7, 242, 242);
  ctx.strokeRect(263, 263, 242, 242);

  return toTex(c, 6, 6, true);
}

/**
 * Soft glowing bokeh / spark sprite
 */
export function createBokehGlowTexture() {
  const s = 128;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, 'rgba(255, 250, 232, 1)');
  g.addColorStop(0.3, 'rgba(255, 195, 105, 0.75)');
  g.addColorStop(0.65, 'rgba(220, 108, 36, 0.18)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  return toTex(c, 1, 1, true);
}
