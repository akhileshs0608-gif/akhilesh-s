import * as THREE from 'three';

/**
 * Procedural Demon Slayer character fabrics, face/mask details, and Breathing/Blood Art textures.
 */

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function toTex(canvas, rx = 1, ry = 1) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

/** Tanjiro's iconic green & black Ichimatsu checkered haori */
export function createTanjiroHaoriTex() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const sq = 32;
  for (let y = 0; y < 256; y += sq) {
    for (let x = 0; x < 256; x += sq) {
      const even = ((x / sq) + (y / sq)) % 2 === 0;
      ctx.fillStyle = even ? '#1c8a5c' : '#0f1214';
      ctx.fillRect(x, y, sq, sq);
    }
  }
  return toTex(c, 2, 2);
}

/** Obanai Iguro's iconic black & white vertical striped haori */
export function createObanaiHaoriTex() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const stripeW = 24;
  for (let x = 0; x < 256; x += stripeW) {
    ctx.fillStyle = (x / stripeW) % 2 === 0 ? '#111217' : '#f2f0ea';
    ctx.fillRect(x, 0, stripeW, 256);
  }
  return toTex(c, 2, 1);
}

/** Giyu Tomioka's iconic split burgundy + yellow/green geometric kikkō haori */
export function createGiyuHaoriTex() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  // Left half: deep crimson-burgundy
  ctx.fillStyle = '#73182a';
  ctx.fillRect(0, 0, 128, 256);
  // Right half: golden yellow & emerald green geometric diamonds
  ctx.fillStyle = '#d49a2a';
  ctx.fillRect(128, 0, 128, 256);
  const step = 32;
  for (let y = 0; y < 256; y += step) {
    for (let x = 128; x < 256; x += step) {
      ctx.fillStyle = '#1f7a4c';
      ctx.beginPath();
      ctx.moveTo(x + step / 2, y + 3);
      ctx.lineTo(x + step - 3, y + step / 2);
      ctx.lineTo(x + step / 2, y + step - 3);
      ctx.lineTo(x + 3, y + step / 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#b63b22';
      ctx.fillRect(x + step / 2 - 4, y + step / 2 - 4, 8, 8);
    }
  }
  return toTex(c, 1, 1);
}

/** Kokushibo's iconic purple & black geometric kimono haori */
export function createKokushiboHaoriTex() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#140c18';
  ctx.fillRect(0, 0, 256, 256);
  const sq = 32;
  for (let y = 0; y < 256; y += sq) {
    for (let x = 0; x < 256; x += sq) {
      if (((x / sq) + (y / sq)) % 2 === 0) {
        ctx.fillStyle = '#4e1f5e';
        ctx.fillRect(x + 2, y + 2, sq - 4, sq - 4);
        ctx.strokeStyle = '#7c3994';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 6, y + 6, sq - 12, sq - 12);
      }
    }
  }
  return toTex(c, 2, 2);
}

/** Akaza's glowing 12-point Destructive Death: Compass Needle floor sigil */
export function createCompassNeedleTex() {
  const size = 512;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Soft outer icy-blue glow
  const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, 240);
  g.addColorStop(0, 'rgba(130, 225, 255, 0.55)');
  g.addColorStop(0.55, 'rgba(65, 168, 255, 0.22)');
  g.addColorStop(1, 'rgba(20, 80, 180, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#9be8ff';
  ctx.shadowColor = '#3db5ff';
  ctx.shadowBlur = 14;

  // Concentric rings
  [65, 130, 195, 226].forEach((r, idx) => {
    ctx.lineWidth = idx === 3 ? 4 : 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 12 snowflake compass spokes
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const len = i % 2 === 0 ? 236 : 190;
    ctx.lineWidth = i % 2 === 0 ? 4.5 : 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
    ctx.stroke();

    // Diamond chevron barbs along major spokes
    if (i % 2 === 0) {
      for (const dist of [100, 160, 205]) {
        const px = cx + Math.cos(a) * dist;
        const py = cy + Math.sin(a) * dist;
        const p1 = a + 2.4;
        const p2 = a - 2.4;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(px + Math.cos(p1) * 20, py + Math.sin(p1) * 20);
        ctx.lineTo(px, py);
        ctx.lineTo(px + Math.cos(p2) * 20, py + Math.sin(p2) * 20);
        ctx.stroke();
      }
    }
  }

  // Center kanji-inspired star diamond
  ctx.fillStyle = '#dcf7ff';
  ctx.beginPath();
  ctx.arc(cx, cy, 18, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Stylized Demon Slayer face texture with authentic eye & marking details */
export function createFaceTexture({
  skin = '#f5d4bc',
  eyeColor = '#3a1a14',
  eyeColorRight = null,
  scar = false,
  bandages = false,
  sixEyes = false,
  akazaTattoos = false,
  singleEye = false,
  domaEyes = false,
} = {}) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');

  ctx.fillStyle = skin;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle shading under chin/cheeks
  const sh = ctx.createLinearGradient(0, 0, 0, 256);
  sh.addColorStop(0, 'rgba(0,0,0,0.08)');
  sh.addColorStop(0.6, 'rgba(0,0,0,0)');
  sh.addColorStop(1, 'rgba(40,18,10,0.16)');
  ctx.fillStyle = sh;
  ctx.fillRect(0, 0, 256, 256);

  // Helper to draw stylized anime eye
  const drawEye = (x, y, col, w = 22, h = 14, glow = false) => {
    ctx.save();
    if (glow) {
      ctx.shadowColor = col;
      ctx.shadowBlur = 10;
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(x, y, h * 0.82, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#110808';
    ctx.beginPath();
    ctx.arc(x, y, h * 0.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x - 4, y - 3, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Crisp upper lash line
    ctx.strokeStyle = '#140c0a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, y + 3, w * 0.95, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
    ctx.restore();
  };

  if (sixEyes) {
    // Kokushibo's iconic 6 golden glowing eyes + crimson flame Slayer mark
    ctx.fillStyle = '#8b1626';
    ctx.beginPath();
    ctx.moveTo(58, 35);
    ctx.quadraticCurveTo(95, 45, 82, 84);
    ctx.quadraticCurveTo(60, 74, 58, 35);
    ctx.fill();

    drawEye(92, 102, '#ffcf48', 17, 9, true);
    drawEye(164, 102, '#ffcf48', 17, 9, true);
    drawEye(88, 128, '#ffbe30', 21, 12, true);
    drawEye(168, 128, '#ffbe30', 21, 12, true);
    drawEye(95, 154, '#ffcf48', 16, 9, true);
    drawEye(161, 154, '#ffcf48', 16, 9, true);
  } else if (singleEye) {
    // Nakime's iconic single glowing golden demon eye peeking through dark hair
    drawEye(128, 128, '#ffcc44', 24, 14, true);
  } else if (domaEyes) {
    // Doma's rainbow pastel glowing eyes
    const drawRainbow = (x, y) => {
      const rg = ctx.createLinearGradient(x - 16, y - 12, x + 16, y + 12);
      rg.addColorStop(0, '#ff85b8');
      rg.addColorStop(0.5, '#7ef5d8');
      rg.addColorStop(1, '#ffe066');
      drawEye(x, y, rg, 22, 13, true);
    };
    drawRainbow(92, 128);
    drawRainbow(164, 128);
  } else {
    drawEye(92, 128, eyeColor);
    drawEye(164, 128, eyeColorRight || eyeColor);
  }

  // Tanjiro's crimson forehead mark
  if (scar) {
    ctx.fillStyle = '#8f1b24';
    ctx.beginPath();
    ctx.moveTo(68, 56);
    ctx.lineTo(94, 48);
    ctx.lineTo(108, 74);
    ctx.lineTo(88, 92);
    ctx.lineTo(66, 80);
    ctx.closePath();
    ctx.fill();
  }

  // Akaza's iconic dark-blue face tattoos
  if (akazaTattoos) {
    ctx.strokeStyle = '#1b2c68';
    ctx.lineWidth = 7;
    // Across forehead & cheeks
    ctx.beginPath();
    ctx.moveTo(58, 86);
    ctx.lineTo(198, 86);
    ctx.moveTo(70, 158);
    ctx.lineTo(110, 174);
    ctx.moveTo(186, 158);
    ctx.lineTo(146, 174);
    ctx.moveTo(128, 60);
    ctx.lineTo(128, 108);
    ctx.stroke();
  }

  // Obanai's iconic white lower-face mouth bandages
  if (bandages) {
    ctx.fillStyle = '#f2efe9';
    ctx.fillRect(42, 158, 172, 92);
    ctx.strokeStyle = '#c8c0b4';
    ctx.lineWidth = 3;
    for (let y = 168; y < 245; y += 16) {
      ctx.beginPath();
      ctx.moveTo(42, y);
      ctx.lineTo(214, y + 6);
      ctx.stroke();
    }
  } else {
    // Clean stylized nose & determined expression
    ctx.strokeStyle = 'rgba(70, 35, 25, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(112, 186);
    ctx.quadraticCurveTo(128, 182, 144, 186);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
