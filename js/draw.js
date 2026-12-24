// ---------- dibujo de jugadores, balones y campos ----------
import { by, BOOTS } from './data.js';
import { GOAL_W, W } from './sim.js';
export const INK = '#14213d';
const TAU = Math.PI * 2;
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const light = c => parseInt(c.slice(1, 3), 16) * .3 + parseInt(c.slice(3, 5), 16) * .59 + parseInt(c.slice(5, 7), 16) * .11;
const oval = (g, x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); };
const poly = (g, ...p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); };
const paint = (g, f, w = 2.6, s = INK) => { if (f) { g.fillStyle = f; g.fill(); } if (w) { g.lineWidth = w; g.strokeStyle = s; g.stroke(); } };
export function star(g, x, y, r, n = 5, k = .45) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * k : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }

// ---------- cabezas ----------
// Cada cabeza se guarda ya recortada y con borde de cromo. Medidas en unidades del juego.
const heads = new Map();
export function loadHeads(chars, done) {
  let left = 0;
  for (const c of chars) {
    if (!c.src) { heads.set(c.id, sticker(toonHead(c))); continue; }
    left++;
    const im = new Image();
    im.onload = () => { heads.set(c.id, sticker(im)); if (!--left) done(); };
    im.onerror = () => { heads.set(c.id, sticker(toonHead({ ...c, toon: { hair: '#3a2416', style: 'corto' } }))); if (!--left) done(); };
    im.src = c.src;
  }
  if (!left) done();
}
function sticker(im) {
  const H = 300, k = H / im.height, w = im.width * k, pad = 14, c = canvas(w + pad * 2, H + pad * 2), g = c.getContext('2d');
  const flat = canvas(w, H), f = flat.getContext('2d');
  f.drawImage(im, 0, 0, w, H); f.globalCompositeOperation = 'source-in'; f.fillStyle = INK; f.fillRect(0, 0, w, H);
  for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; g.drawImage(flat, pad + Math.cos(a) * 11, pad + Math.sin(a) * 11); }
  f.fillStyle = '#fff'; f.fillRect(0, 0, w, H);
  for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; g.drawImage(flat, pad + Math.cos(a) * 5, pad + Math.sin(a) * 5); }
  g.drawImage(im, pad, pad, w, H);
  // Que todas ocupen parecido, sean altas o anchas
  const s = Math.min(84 / H, 82 / w);
  return { c, w: c.width * s, h: c.height * s, hw: w * s / 2, hh: H * s / 2 };
}
function toonHead(c) {
  const t = c.toon, cv = canvas(240, 300), g = cv.getContext('2d'); g.lineJoin = g.lineCap = 'round';
  const L = 7, hair = t.hair, dark = mix(c.skin, '#5a2a1c', .28);
  if (t.style === 'largo') { g.beginPath(); g.moveTo(18, 120); g.bezierCurveTo(-4, 300, 40, 292, 66, 262); g.lineTo(176, 262); g.bezierCurveTo(200, 292, 244, 300, 222, 120); g.closePath(); paint(g, hair, L); }
  for (const x of [22, 218]) { oval(g, x, 168, 18, 25); paint(g, c.skin, L); }
  g.beginPath(); g.moveTo(30, 130); g.bezierCurveTo(28, 30, 212, 30, 210, 130); g.bezierCurveTo(214, 230, 178, 290, 120, 290); g.bezierCurveTo(62, 290, 26, 230, 30, 130); paint(g, c.skin, L);
  g.save(); g.clip();
  g.globalAlpha = .35; oval(g, 62, 206, 24, 15); paint(g, '#ff7a6b', 0); oval(g, 178, 206, 24, 15); paint(g, '#ff7a6b', 0); g.globalAlpha = 1;
  if (t.beard) { g.beginPath(); g.moveTo(20, 170); g.quadraticCurveTo(54, 214, 78, 212); g.quadraticCurveTo(120, 192, 162, 212); g.quadraticCurveTo(186, 214, 220, 170); g.lineTo(220, 300); g.lineTo(20, 300); g.closePath(); paint(g, hair, 0); }
  g.restore();
  for (const x of [80, 160]) {
    oval(g, x, 152, 21, 25); paint(g, '#fff', 5); oval(g, x + 5, 156, 10, 13); paint(g, INK, 0); oval(g, x + 8, 151, 4, 5); paint(g, '#fff', 0);
    g.beginPath(); g.moveTo(x - 24, x < 120 ? 112 : 116); g.quadraticCurveTo(x, 102, x + 24, x < 120 ? 116 : 112); g.lineWidth = 11; g.strokeStyle = mix(hair, INK, .3); g.stroke();
  }
  g.beginPath(); g.moveTo(116, 168); g.quadraticCurveTo(140, 196, 112, 196); g.lineWidth = 6; g.strokeStyle = dark; g.stroke();
  g.beginPath(); g.moveTo(82, 224); g.quadraticCurveTo(120, 238, 160, 222); g.quadraticCurveTo(148, 262, 118, 262); g.quadraticCurveTo(92, 260, 82, 224); paint(g, '#7c1f2d', 6);
  g.beginPath(); g.moveTo(90, 228); g.quadraticCurveTo(120, 240, 152, 227); g.lineTo(148, 238); g.quadraticCurveTo(120, 248, 94, 239); g.closePath(); paint(g, '#fff', 0);
  if (t.glasses) { g.lineWidth = 8; g.strokeStyle = INK; for (const x of [78, 162]) { g.beginPath(); g.roundRect(x - 32, 126, 64, 54, 18); g.fillStyle = '#ffffff44'; g.fill(); g.stroke(); } g.beginPath(); g.moveTo(110, 148); g.lineTo(130, 148); g.stroke(); }
  const cap = () => { g.beginPath(); g.moveTo(24, 140); g.bezierCurveTo(10, 8, 230, 8, 216, 140); };
  if (t.style === 'corto' || t.style === 'largo') { cap(); g.quadraticCurveTo(206, 92, 176, 84); g.quadraticCurveTo(110, 104, 62, 82); g.quadraticCurveTo(36, 96, 24, 140); paint(g, hair, L); }
  if (t.style === 'rizos') { for (const [x, y, r] of [[34, 112, 24], [46, 74, 28], [80, 46, 31], [122, 36, 33], [164, 48, 31], [196, 78, 28], [207, 114, 23]]) { oval(g, x, y, r, r); paint(g, hair, L); } g.beginPath(); g.moveTo(46, 100); g.bezierCurveTo(60, 40, 180, 40, 194, 100); g.quadraticCurveTo(120, 74, 46, 100); paint(g, hair, 0); }
  if (t.style === 'cresta') { g.globalAlpha = .45; cap(); g.quadraticCurveTo(200, 96, 170, 88); g.quadraticCurveTo(120, 80, 70, 88); g.quadraticCurveTo(40, 96, 24, 140); paint(g, hair, 0); g.globalAlpha = 1; poly(g, 84, 88, 76, 40, 94, 50, 98, 8, 116, 34, 130, 4, 138, 38, 158, 14, 154, 52, 170, 44, 156, 88); paint(g, hair, L); }
  if (t.style === 'calvo') { for (const s of [-1, 1]) { oval(g, 120 + s * 94, 126, 13, 30); paint(g, hair, 5); } g.beginPath(); g.moveTo(84, 66); g.quadraticCurveTo(108, 50, 136, 54); g.lineWidth = 9; g.strokeStyle = '#ffffffaa'; g.stroke(); }
  return cv;
}
export function drawHead(g, c, extra, t = 0) {     // centrada en 0,0
  const h = heads.get(c.id); if (!h) return;
  drawExtra(g, extra, h.hw, h.hh, t, true);
  g.drawImage(h.c, -h.w / 2, -h.h / 2, h.w, h.h);
  drawExtra(g, extra, h.hw, h.hh, t, false);
}
export const headBox = c => heads.get(c.id);

// ---------- complementos (w y h: media anchura y media altura de la cabeza) ----------
function drawExtra(g, id, w, h, t, behind) {
  g.save(); g.lineJoin = g.lineCap = 'round';
  const top = -h, L = 2.6;
  if (behind) {
    if (id === 'halo') { const y = top - 11 + Math.sin(t * 3) * 1.5; oval(g, 0, y, w * .62, 5.5); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.lineWidth = 4; g.strokeStyle = '#ffe14d'; g.stroke(); }
    if (id === 'mexicano') { oval(g, 0, top + 15, w * 1.75, 12); paint(g, '#b9772c', L); }
    if (id === 'cresta') { poly(g, -16, top + 14, -26, top - 6, -13, top - 3, -12, top - 22, -1, top - 9, 6, top - 25, 11, top - 7, 23, top - 14, 18, top + 14); paint(g, '#ff4d9d', L); }
    if (id === 'cascos') { g.beginPath(); g.ellipse(0, top + h * .9, w + 4, h * .98, 0, Math.PI, 0); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.lineWidth = 4.5; g.strokeStyle = '#e23b3b'; g.stroke(); }
    if (id === 'cinta') { poly(g, -w + 4, -h * .42, -w - 17, -h * .3, -w - 12, -h * .14, -w + 4, -h * .3); paint(g, '#e23b3b', L); }
    return g.restore();
  }
  const band = (y, hh, c, sag = 5) => { const ww = w * Math.sqrt(Math.max(.1, 1 - (y / h) ** 2)) + 2.5; g.beginPath(); g.moveTo(-ww, y); g.quadraticCurveTo(0, y + sag, ww, y); g.lineTo(ww + 1.5, y + hh); g.quadraticCurveTo(0, y + hh + sag, -ww - 1.5, y + hh); g.closePath(); paint(g, c, L); };
  const eyes = -h * .12;
  if (id === 'cinta') band(-h * .56, 9, '#e23b3b');
  if (id === 'gorra') {
    g.beginPath(); g.moveTo(-w * .92, top + h * .42); g.bezierCurveTo(-w * .95, top - 15, w * .95, top - 15, w * .92, top + h * .42); g.quadraticCurveTo(0, top + h * .3, -w * .92, top + h * .42); paint(g, '#2f7de0', L);
    g.beginPath(); g.moveTo(w * .1, top + h * .34); g.quadraticCurveTo(w * .9, top + h * .22, w * 1.65, top + h * .42); g.quadraticCurveTo(w * .9, top + h * .56, w * .1, top + h * .34); paint(g, '#17336b', L); oval(g, 0, top - 5, 3.5, 2.5); paint(g, '#ffe14d', 2);
  }
  if (id === 'gafas') { g.beginPath(); g.moveTo(-w, eyes - 6); g.lineTo(w, eyes - 6); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); for (const s of [-1, 1]) { g.beginPath(); g.roundRect(s * w * .46 - w * .38, eyes - 8, w * .76, 17, [3, 3, 9, 9]); paint(g, '#20242e', L); g.beginPath(); g.moveTo(s * w * .46 - 7, eyes + 4); g.lineTo(s * w * .46 + 1, eyes - 5); g.lineWidth = 2.5; g.strokeStyle = '#8fd8ff'; g.stroke(); } }
  if (id === 'noel') { g.beginPath(); g.moveTo(-w * .95, top + 15); g.bezierCurveTo(-w * .6, top - 24, w * .5, top - 30, w * 1.15, top + 6); g.quadraticCurveTo(w * .8, top - 2, w * .95, top + 15); g.closePath(); paint(g, '#e23b3b', L); g.beginPath(); g.roundRect(-w - 3, top + 9, w * 2 + 6, 11, 6); paint(g, '#fff', L); oval(g, w * 1.18, top + 9, 6.5, 6.5); paint(g, '#fff', L); }
  if (id === 'cascos') for (const s of [-1, 1]) { g.beginPath(); g.roundRect(s * (w + 3) - 7, eyes - 9, 14, 24, 6); paint(g, '#e23b3b', L); }
  if (id === 'mexicano') { g.beginPath(); g.moveTo(-w * .62, top + 13); g.bezierCurveTo(-w * .5, top - 34, w * .5, top - 34, w * .62, top + 13); paint(g, '#e0a042', L); g.beginPath(); g.moveTo(-w * .6, top + 6); g.quadraticCurveTo(0, top + 14, w * .6, top + 6); g.lineWidth = 5; g.strokeStyle = '#e23b3b'; g.stroke(); g.beginPath(); g.ellipse(0, top + 13, w * 1.75, 10, 0, 0, Math.PI); paint(g, '#e0a042', L); }
  if (id === 'chef') { for (const [x, y, r] of [[-13, -12, 13], [13, -12, 13], [0, -18, 15]]) { oval(g, x, top + y, r, r); paint(g, '#fff', L); } g.beginPath(); g.roundRect(-w * .66, top - 8, w * 1.32, 21, 3); paint(g, '#fff', L); g.fillStyle = '#fff'; g.fillRect(-w * .6, top - 11, w * 1.2, 8); }
  if (id === 'vikingo') { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * w * .7, top + 10); g.quadraticCurveTo(s * w * 1.5, top + 8, s * w * 1.35, top - 20); g.quadraticCurveTo(s * w * 1.05, top - 4, s * w * .6, top - 2); g.closePath(); paint(g, '#fff4d6', L); } g.beginPath(); g.moveTo(-w * .9, top + 19); g.bezierCurveTo(-w * .85, top - 17, w * .85, top - 17, w * .9, top + 19); g.closePath(); paint(g, '#9aa4b5', L); g.beginPath(); g.roundRect(-w * .94, top + 14, w * 1.88, 8, 3); paint(g, '#d8a93a', L); }
  if (id === 'pirata') { g.beginPath(); g.moveTo(-w * .9, eyes - 14); g.lineTo(w * .95, eyes + 6); g.lineWidth = 3.5; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.roundRect(-w * .72, eyes - 10, w * .6, 17, [3, 3, 9, 9]); paint(g, '#20242e', L); }
  if (id === 'diablo') for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * w * .75, top + 14); g.quadraticCurveTo(s * w * .95, top - 4, s * w * .75, top - 17); g.quadraticCurveTo(s * w * .5, top - 6, s * w * .32, top + 4); g.closePath(); paint(g, '#e23b3b', L); }
  if (id === 'corona') { poly(g, -w * .72, top + 13, -w * .84, top - 13, -w * .4, top - 1, 0, top - 20, w * .4, top - 1, w * .84, top - 13, w * .72, top + 13); paint(g, '#ffcf3f', L); for (const [x, c] of [[-w * .4, '#e23b3b'], [0, '#5cc3ff'], [w * .4, '#7fc241']]) { oval(g, x, top + 6, 3.4, 3.4); paint(g, c, 1.6); } }
  g.restore();
}

// ---------- camiseta: rectángulo (x,y,w,h) ya recortado ----------
export function pattern(g, L, x, y, w, h) {
  const { kit, c1, c2 } = L; g.fillStyle = c1; g.fillRect(x, y, w, h); g.fillStyle = c2; g.strokeStyle = c2;
  if (kit === 'rayas') for (let i = 0; i < 3; i++) g.fillRect(x + w * (.14 + i * .29), y, w * .14, h);
  if (kit === 'aros') for (let i = 0; i < 3; i++) g.fillRect(x, y + h * (.1 + i * .33), w, h * .17);
  if (kit === 'pecho') g.fillRect(x, y + h * .36, w, h * .28);
  if (kit === 'mitad') g.fillRect(x + w / 2, y, w / 2, h);
  if (kit === 'banda') { poly(g, x, y, x + w * .3, y, x + w, y + h * .75, x + w, y + h, x + w * .72, y + h, x, y + h * .3); g.fill(); }
  if (kit === 'cuadros') for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) g.fillRect(x + w * i / 4, y + h * j / 4, w / 4 + .3, h / 4 + .3);
  if (kit === 'mangas') { g.fillRect(x, y, w * .16, h); g.fillRect(x + w * .84, y, w * .16, h); g.fillRect(x, y, w, h * .14); }
  if (kit === 'degradado') { const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(.1, c1); q.addColorStop(.95, c2); g.fillStyle = q; g.fillRect(x, y, w, h); }
  if (kit === 'rayo') { poly(g, x + w * .66, y - 1, x + w * .1, y + h * .58, x + w * .44, y + h * .58, x + w * .3, y + h + 1, x + w * .92, y + h * .38, x + w * .56, y + h * .38); g.fill(); }
  if (kit === 'estrellas') for (const [a, b, r] of [[.2, .24, .15], [.78, .2, .11], [.5, .55, .18], [.15, .82, .12], [.85, .8, .15]]) { star(g, x + w * a, y + h * b, w * r); g.fill(); }
  if (kit === 'camuflaje') { for (const [a, b, r, q, c] of [[.2, .2, .25, .16, c2], [.75, .3, .2, .14, c2], [.4, .65, .28, .15, c2], [.9, .85, .2, .14, c2], [.55, .12, .15, .1, mix(c1, c2, .5)], [.12, .55, .14, .12, mix(c1, c2, .5)], [.7, .6, .15, .1, mix(c1, c2, .5)]]) { oval(g, x + w * a, y + h * b, w * r, h * q, a * 3); g.fillStyle = c; g.fill(); } }
  if (kit === 'llamas') { g.beginPath(); g.moveTo(x, y + h); for (const [a, b] of [[0, .45], [.14, .7], [.28, .2], [.42, .62], [.55, .3], [.68, .66], [.84, .22], [1, .6]]) g.quadraticCurveTo(x + w * (a - .05), y + h * (b + .16), x + w * a, y + h * b); g.lineTo(x + w, y + h); g.fill(); }
  if (kit === 'esmoquin') { poly(g, x + w * .3, y, x + w * .7, y, x + w * .5, y + h * .8); g.fill(); poly(g, x + w * .5, y + h * .12, x + w * .3, y, x + w * .3, y + h * .25); g.fillStyle = L.c3; g.fill(); poly(g, x + w * .5, y + h * .12, x + w * .7, y, x + w * .7, y + h * .25); g.fill(); }
}
export function shirt(g, L, x, y, w, h, num = true) {    // camiseta suelta, para el vestuario
  g.save(); g.lineJoin = 'round';
  const p = [.3, 0, .7, 0, 1, .18, .9, .44, .77, .37, .77, 1, .23, 1, .23, .37, .1, .44, 0, .18].map((v, i) => i % 2 ? y + v * h : x + v * w);
  poly(g, ...p); g.save(); g.clip(); pattern(g, L, x + w * .2, y, w * .6, h);
  g.fillStyle = L.kit === 'mangas' || L.kit === 'mitad' ? L.c2 : L.c1; g.fillRect(x, y, w * .23, h * .5); g.fillStyle = L.kit === 'mangas' || L.kit === 'mitad' ? L.c2 : L.c1; if (L.kit === 'mitad') { g.fillStyle = L.c1; g.fillRect(x, y, w * .23, h * .5); g.fillStyle = L.c2; } g.fillRect(x + w * .77, y, w * .23, h * .5);
  g.restore(); poly(g, ...p); paint(g, null, w * .045); 
  g.beginPath(); g.ellipse(x + w / 2, y, w * .13, h * .09, 0, 0, Math.PI); paint(g, INK, 0);
  if (num) number(g, L, x + w / 2, y + h * .6, h * .4);
  g.restore();
}
function number(g, L, x, y, s) {
  g.font = `900 ${s}px "Avenir Next Condensed","Roboto Condensed",sans-serif-condensed,"Arial Narrow",system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const w = light(L.kit === 'degradado' ? mix(L.c1, L.c2, .5) : L.c1) > 140; g.lineWidth = s * .26; g.strokeStyle = w ? '#fff' : INK; g.strokeText(L.num, x, y); g.fillStyle = w ? INK : '#fff'; g.fillText(L.num, x, y);
}

// ---------- botas (la punta mira a la derecha, el tobillo en 0,0) ----------
export function boot(g, B, t = 0) {
  const [a, b] = B.c; g.save(); g.lineJoin = 'round';
  if (B.fx === 'fire') for (let i = 0; i < 3; i++) { const q = 9 + Math.sin(t * 18 + i * 2) * 3; poly(g, -7, 1 + i * 3, -9 - q, i * 2 - 2, -6, 6 + i * 2); paint(g, i % 2 ? '#ffe14d' : '#ff7a2f', 0); }
  if (B.fx === 'wing') { const f = Math.sin(t * 9) * 2; g.beginPath(); g.moveTo(-4, 4); g.quadraticCurveTo(-16, 2, -21, -9 - f); g.quadraticCurveTo(-12, -7, -9, -10 - f); g.quadraticCurveTo(-7, -5, -2, -5); g.closePath(); paint(g, '#fff', 2.2); }
  if (B.fx === 'skate') { g.beginPath(); g.moveTo(-9, 13.5); g.lineTo(20, 13.5); g.lineTo(23, 10); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.lineWidth = 2.2; g.strokeStyle = '#dfe8f2'; g.stroke(); }
  if (B.fx === 'flip') { g.beginPath(); g.roundRect(-9, 6, 31, 6, 3); paint(g, a, 2.4); oval(g, 6, 3, 13, 5); paint(g, '#e8b08c', 2.2); g.beginPath(); g.moveTo(6, 7); g.quadraticCurveTo(10, -5, 15, 7); g.lineWidth = 4; g.strokeStyle = b; g.stroke(); return g.restore(); }
  const up = B.fx === 'high' ? -11 : -5;
  g.beginPath(); g.moveTo(-8, up); g.lineTo(5, up); g.quadraticCurveTo(7, 0, 14, 1); g.quadraticCurveTo(23, 3, 22, 11); g.lineTo(-9, 11); g.quadraticCurveTo(-10, 3, -8, up); g.closePath(); paint(g, a, 2.6);
  g.beginPath(); g.moveTo(-3, 9); g.lineTo(5, 1.5); g.moveTo(3, 9); g.lineTo(9, 3); g.lineWidth = 2.6; g.strokeStyle = b; g.stroke();
  g.beginPath(); g.moveTo(-8, 11); g.lineTo(21, 11); g.lineWidth = 3.4; g.strokeStyle = B.fx === 'shine' ? '#b57a10' : INK; g.stroke();
  if (B.fx === 'shine') { g.globalAlpha = .5 + .5 * Math.sin(t * 5); star(g, 15, 1, 6, 4, .25); paint(g, '#fff', 0); }
  g.restore();
}

// ---------- jugador entero, con los pies en 0,0 y mirando a la derecha ----------
// pose: { run, vx, air, kick (0..1), dance, t, sad, squash, flip }
export function drawPlayer(g, c, L, pose = {}) {
  const { t = 0, kick = 0, air = 0 } = pose, B = by(BOOTS, L.boots), D = pose.dance;
  g.save(); g.lineJoin = g.lineCap = 'round'; if (pose.flip) g.scale(-1, 1);
  let up = 0, rot = 0, sx = 1, arms = 0, la = 0, lb = 0, tilt = 0;
  const sp = Math.abs(pose.vx || 0), ph = (pose.run || 0) / 24;
  if (sp > 20 && !air) { la = Math.sin(ph) * .75; lb = -la; up = Math.abs(Math.cos(ph)) * 3; tilt = Math.sign(pose.vx) * .06; }
  else if (!air) up = Math.sin(t * 4) * .8 + .8;
  if (air) { la = .55; lb = -.5; arms = -.9; }
  if (kick) { la = -1.55 * Math.sin(kick * Math.PI); lb = .15; tilt = -.12; }
  if (D === 'saltos') { up = Math.abs(Math.sin(t * 7)) * 26; arms = -2.3; la = .3; lb = -.3; }
  if (D === 'giro') { sx = Math.cos(t * 9); arms = -1.5; up = 3; }
  if (D === 'robot') { const s = Math.sin(t * 6) > 0 ? 1 : -1; arms = s > 0 ? -1.9 : -.3; tilt = s * .13; la = s * .3; }
  if (D === 'avion') { arms = -1.5; tilt = Math.sin(t * 5) * .28; la = Math.sin(t * 14) * .7; lb = -la; up = 4; }
  if (D === 'voltereta') { const q = (t * 1.3) % 1; up = Math.sin(q * Math.PI) * 62; rot = -q * TAU; arms = -1; }
  if (D === 'ola') { rot = Math.PI / 2 + Math.sin(t * 7) * .22; up = 8 + Math.max(0, Math.sin(t * 7)) * 9; arms = -2.5; }
  if (pose.sad) { tilt = .16; arms = .1; up = 0; }
  if (pose.squash) g.scale(1 + pose.squash * .9, 1 - pose.squash * .9);
  g.translate(0, -up); if (rot) { g.translate(0, -50); g.rotate(rot); g.translate(0, 50); } g.scale(sx, 1); 
  const leg = (x, a, back) => {
    g.save(); g.translate(x, -25); g.rotate(a);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 12); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.lineWidth = 7.5; g.strokeStyle = back ? mix(c.skin, INK, .2) : c.skin; g.stroke();
    g.beginPath(); g.moveTo(0, 8); g.lineTo(0, 13); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.lineWidth = 8; g.strokeStyle = L.c1; g.stroke();
    g.translate(-1, 14); g.scale(.86, .86); boot(g, B, t); g.restore();
  };
  const arm = (x, a) => {
    g.save(); g.translate(x, -45); g.rotate(a);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 14); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.lineWidth = 7.4; g.strokeStyle = c.skin; g.stroke();
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 5); g.lineWidth = 13; g.strokeStyle = INK; g.stroke(); g.lineWidth = 8.6; g.strokeStyle = L.kit === 'mangas' ? L.c2 : L.c1; g.stroke(); g.restore();
  };
  const sw = sp > 20 && !air && !D ? Math.sin(ph) * .8 : 0;
  g.save(); g.translate(0, -25); g.rotate(tilt); g.translate(0, 25);
  arm(-15, .35 - arms * 1 - sw); leg(-8, lb, true);
  // pantalón y camiseta
  g.beginPath(); g.moveTo(-16, -34); g.lineTo(16, -34); g.lineTo(18, -19); g.lineTo(2, -19); g.lineTo(0, -23); g.lineTo(-2, -19); g.lineTo(-18, -19); g.closePath(); paint(g, L.c3, 2.8);
  leg(8, la, false);
  g.beginPath(); g.moveTo(1, -32); g.lineTo(16, -32); g.lineTo(18, -19); g.lineTo(2, -19); g.closePath(); paint(g, L.c3, 0); 
  const torso = () => { g.beginPath(); g.moveTo(-15, -54); g.lineTo(15, -54); g.quadraticCurveTo(20, -50, 18, -29); g.lineTo(-18, -29); g.quadraticCurveTo(-20, -50, -15, -54); g.closePath(); };
  torso(); g.save(); g.clip(); pattern(g, L, -19, -54, 38, 26); g.restore(); torso(); paint(g, null, 2.8);
  number(g, L, 0, -38, 14);
  arm(16, -.35 + arms - (kick ? .9 : 0) + sw);
  g.restore();
  g.save(); g.translate(sp > 20 ? Math.sign(pose.vx) * 2 : 0, -93); g.rotate(tilt * .9 + (pose.nod || 0)); drawHead(g, c, L.extra, t); g.restore();
  g.restore();
}

// ---------- balones (centrados en 0,0) ----------
export function drawBall(g, id, r, rot = 0, t = 0) {
  g.save(); g.lineJoin = 'round'; const lw = Math.max(1.6, r * .15);
  g.save(); g.rotate(rot); oval(g, 0, 0, r, r); g.save(); g.clip();
  const fill = c => { g.fillStyle = c; g.fillRect(-r, -r, r * 2, r * 2); }, line = (c, w) => { g.strokeStyle = c; g.lineWidth = r * w; };
  const seams = () => { g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.moveTo(0, -r); g.lineTo(0, r); g.moveTo(-r * .72, -r); g.quadraticCurveTo(-r * .15, 0, -r * .72, r); g.moveTo(r * .72, -r); g.quadraticCurveTo(r * .15, 0, r * .72, r); g.stroke(); };
  if (id === 'clasico' || id === 'oro' ) {
    fill(id === 'oro' ? '#ffcf3f' : '#fff'); const d = id === 'oro' ? '#c07f12' : INK; line(d, .08);
    star(g, 0, 0, r * .42, 5, .81); g.fillStyle = d; g.fill();
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; g.beginPath(); g.moveTo(Math.cos(a) * r * .4, Math.sin(a) * r * .4); g.lineTo(Math.cos(a) * r * .75, Math.sin(a) * r * .75); g.stroke(); star(g, Math.cos(a) * r, Math.sin(a) * r, r * .34, 5, .81); g.fill(); }
  }
  if (id === 'cuero') { fill('#a5642f'); line('#5a3013', .09); for (const k of [-.5, 0, .5]) { g.beginPath(); g.moveTo(-r, r * k); g.lineTo(r, r * k); g.stroke(); } g.beginPath(); g.moveTo(-r * .3, -r * .5); g.lineTo(-r * .3, 0); g.moveTo(r * .35, 0); g.lineTo(r * .35, r * .5); g.stroke(); line('#fff4d6', .08); for (const x of [-.2, 0, .2]) { g.beginPath(); g.moveTo(r * x, -r * .14); g.lineTo(r * x, r * .14); g.stroke(); } }
  if (id === 'playa') { ['#e23b3b', '#fff', '#ffe14d', '#fff', '#2f7de0', '#fff'].forEach((c, i) => { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, i * TAU / 6, (i + 1) * TAU / 6 + .02); g.fillStyle = c; g.fill(); }); oval(g, 0, 0, r * .2, r * .2); g.fillStyle = '#fff'; g.fill(); }
  if (id === 'basket') { fill('#ee7b27'); line(INK, .1); seams(); }
  if (id === 'tenis') { fill('#d8f03a'); line('#fff', .16); for (const s of [-1, 1]) { g.beginPath(); g.arc(s * r * 1.15, 0, r * .85, 0, TAU); g.stroke(); } }
  if (id === 'bolos') { fill('#3b2a78'); oval(g, -r * .3, r * .3, r * .6, r * .4, 1); g.fillStyle = '#5a45a8'; g.fill(); g.fillStyle = INK; for (const [x, y] of [[-.05, -.5], [.35, -.42], [.18, -.08]]) { oval(g, x * r, y * r, r * .14, r * .14); g.fill(); } }
  if (id === 'disco') for (let i = -3; i < 3; i++) for (let j = -3; j < 3; j++) { g.fillStyle = ['#ff6fb0', '#5cc3ff', '#ffe14d', '#dfe8f2', '#a86be0'][(i * 3 + j * 7 + 40 + Math.floor(t * 5)) % 5]; g.fillRect(i * r / 3, j * r / 3, r / 3 - .8, r / 3 - .8); }
  if (id === 'sandia') { fill('#3f9a3a'); line('#1f5c2e', .16); for (const k of [-.75, -.38, 0, .38, .75]) { g.beginPath(); g.moveTo(r * k, -r); g.quadraticCurveTo(r * k * 1.5, 0, r * k, r); g.stroke(); } }
  if (id === 'kiwi') { fill('#8a6236'); oval(g, 0, 0, r * .84, r * .84); g.fillStyle = '#9ed554'; g.fill(); oval(g, 0, 0, r * .3, r * .3); g.fillStyle = '#f6f8d8'; g.fill(); g.fillStyle = INK; for (let i = 0; i < 12; i++) { const a = i * TAU / 12; oval(g, Math.cos(a) * r * .48, Math.sin(a) * r * .48, r * .1, r * .05, a); g.fill(); } }
  g.restore(); oval(g, 0, 0, r, r); paint(g, null, lw); g.restore();
  // brillo fijo
  g.beginPath(); g.arc(0, 0, r * .68, Math.PI * 1.08, Math.PI * 1.42); g.lineWidth = r * .17; g.lineCap = 'round'; g.strokeStyle = '#ffffffb0'; g.stroke();
  g.restore();
}

// ---------- campos ----------
// Todo se pinta en unidades del juego: x 0..1000 es el campo, y hacia abajo; floor es la altura del suelo en la vista.
const LOOK = {
  barrio: { sky: ['#5cc3ff', '#d9f3ff'], floor: ['#c4623f', '#a94e30'], line: '#fff', post: '#fff', side: '#7c3a26' },
  estadio: { sky: ['#17336b', '#3f74c4'], floor: ['#4fae4a', '#3f963f'], line: '#fff', post: '#fff', side: '#2c6b32', crowd: 1 },
  playa: { sky: ['#2fb4e8', '#c9f4f7'], floor: ['#f3d490', '#e6bf74'], line: '#ffffffd0', post: '#e8b04a', side: '#c89b52' },
  nieve: { sky: ['#8fb8de', '#eef7ff'], floor: ['#f4faff', '#d8e8f5'], line: '#7fa8d0', post: '#e23b3b', side: '#a9c4dc' },
  azotea: { sky: ['#1a1440', '#b0508c'], floor: ['#4d5670', '#434b63'], line: '#ffe14d', post: '#ffe14d', side: '#2b3147' },
  desierto: { sky: ['#f59f4c', '#fde6ae'], floor: ['#e0a558', '#cf9145'], line: '#fff4d6', post: '#8a5a2f', side: '#a86c30' },
  volcan: { sky: ['#2b1020', '#c4432a'], floor: ['#54404a', '#46343e'], line: '#ff8a3a', post: '#d8d0d4', side: '#2a1a22' },
  luna: { sky: ['#05060f', '#1c2350'], floor: ['#b9bdca', '#a4a9b8'], line: '#5cc3ff', post: '#dfe8f2', side: '#70768a' },
};
const seeded = s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296);
// Fondo fijo: se pinta una vez. x0: borde izquierdo de la vista.
export function paintField(id, vw, vh, floor, k) {
  const F = LOOK[id], cv = canvas(vw * k, vh * k), g = cv.getContext('2d'), x0 = -(vw - W) / 2, x1 = x0 + vw, R = seeded(7);
  g.scale(k, k); g.translate(-x0, 0); g.lineJoin = g.lineCap = 'round';
  const s = g.createLinearGradient(0, 0, 0, floor); s.addColorStop(0, F.sky[0]); s.addColorStop(1, F.sky[1]); g.fillStyle = s; g.fillRect(x0, 0, vw, vh);
  const cloud = (x, y, q, c = '#ffffffd8') => { g.fillStyle = c; for (const [a, b, r] of [[-26, 4, 15], [-6, -6, 21], [18, 0, 17], [36, 6, 11]]) { oval(g, x + a * q, y + b * q, r * q, r * q); g.fill(); } g.fillRect(x - 28 * q, y + 4 * q, 66 * q, 13 * q); };
  const stars = n => { for (let i = 0; i < n; i++) { g.globalAlpha = .3 + R() * .7; g.fillStyle = '#fff'; const r = .7 + R() * 1.5; oval(g, x0 + R() * vw, R() * floor * .75, r, r); g.fill(); } g.globalAlpha = 1; };
  const ridge = (base, amp, f, c, sharp) => { g.beginPath(); g.moveTo(x0, floor); for (let x = x0; x <= x1 + 10; x += 10) g.lineTo(x, base - (sharp ? Math.abs((x * f % 2 + 2) % 2 - 1) * amp : Math.sin(x * f) * amp + Math.sin(x * f * 2.3 + 1) * amp * .4)); g.lineTo(x1 + 10, floor); g.fillStyle = c; g.fill(); };
  const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  if (id === 'barrio') {
    cloud(150, 60, 1.1); cloud(560, 42, .8); cloud(900, 88, 1.2);
    const cs = ['#ffb36b', '#f7e2b8', '#e98a7a', '#9ed0c8', '#ffd98a'];
    for (let x = x0 - 20, i = 0; x < x1; i++) { const w = 105 + R() * 60, h = 130 + R() * 95; rect(x, floor - h - 30, w, h + 30, cs[i % 5]); rect(x, floor - h - 38, w, 9, '#a4553d'); for (let a = 0; a < 3; a++) for (let b = 0; b < Math.floor(h / 48); b++) { const wx = x + 14 + a * (w - 28) / 3, wy = floor - h - 14 + b * 46; rect(wx, wy, 20, 26, R() > .3 ? '#3d5f86' : '#ffe9a8'); if (R() > .55) { rect(wx - 3, wy + 24, 26, 4, INK); if (R() > .4) rect(wx, wy + 28, 18, 9, ['#fff', '#e23b3b', '#7fc241'][R() * 3 | 0]); } } x += w; }
    rect(x0, floor - 62, vw, 62, '#e9e2d0'); rect(x0, floor - 66, vw, 6, '#b8ac92');
    // pintada en el muro
    g.save(); g.translate(500, floor - 28); g.rotate(-.02); g.font = '900 40px "Avenir Next Condensed","Roboto Condensed",sans-serif-condensed,"Arial Narrow",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 9; g.strokeStyle = INK; g.strokeText('LA PEÑA', 0, 0); g.fillStyle = '#ff5fa8'; g.fillText('LA PEÑA', 0, 0); g.restore();
    star(g, 380, floor - 30, 15); paint(g, '#ffe14d', 3); star(g, 620, floor - 30, 15); paint(g, '#5cc3ff', 3);
    g.strokeStyle = '#6b7488'; g.lineWidth = 1; g.globalAlpha = .45; g.beginPath(); for (let x = x0 - 160; x < x1; x += 15) { g.moveTo(x, floor - 62); g.lineTo(x + 105, floor - 167); g.moveTo(x + 105, floor - 62); g.lineTo(x, floor - 167); } g.stroke(); g.globalAlpha = 1; for (let x = -200; x < x1; x += 200) rect(x - 2, floor - 170, 5, 108, '#6b7488');
  }
  if (id === 'estadio') {
    stars(50); g.beginPath(); g.moveTo(x0, 70); g.quadraticCurveTo(500, 20, x1, 70); g.lineTo(x1, floor); g.lineTo(x0, floor); g.fillStyle = '#24407c'; g.fill();
    for (const x of [60, 940]) { rect(x - 4, 26, 8, 160, '#8fa0c4'); for (let i = 0; i < 4; i++) { oval(g, x - 27 + i * 18, 24, 7, 7); paint(g, '#fffbe0', 2); } const q = g.createRadialGradient(x, 24, 4, x, 24, 230); q.addColorStop(0, '#fffbe066'); q.addColorStop(1, '#fffbe000'); g.fillStyle = q; g.fillRect(x - 230, 0, 460, 260); }
    rect(x0, floor - 44, vw, 44, INK); const ads = ['BANANA FOOTBALL', 'KIWI COLA', 'BAR PACO', 'LA PEÑA', 'BOTAS TORO'], ac = ['#e23b3b', '#7fc241', '#ffb01f', '#2f7de0', '#a86be0'];
    for (let x = x0 - ((x0 % 170 + 170) % 170), i = 0; x < x1; x += 170, i++) { rect(x + 2, floor - 41, 166, 38, ac[i % 5]); g.font = '900 25px "Avenir Next Condensed","Roboto Condensed",sans-serif-condensed,"Arial Narrow",sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ads[i % 5], x + 85, floor - 21); }
  }
  if (id === 'playa') {
    oval(g, 800, 78, 36, 36); g.fillStyle = '#fff3b0'; g.fill(); cloud(240, 66, 1); cloud(600, 100, .7);
    rect(x0, floor - 130, vw, 130, '#1f96c4'); rect(x0, floor - 80, vw, 80, '#38b8d4'); g.strokeStyle = '#ffffff90'; g.lineWidth = 3; for (let i = 0; i < 26; i++) { const x = x0 + R() * vw, y = floor - 122 + R() * 80; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 12, y - 5, x + 24, y); g.stroke(); }
    poly(g, 360, floor - 128, 440, floor - 128, 425, floor - 112, 375, floor - 112); paint(g, '#fff', 2.5); poly(g, 400, floor - 132, 400, floor - 196, 440, floor - 136); paint(g, '#ff7a5c', 2.5);
    ridge(floor - 34, 6, .013, '#f7dfa6');
    for (const [x, d] of [[-30, 1], [165, -1], [860, 1], [1040, -1]]) { g.beginPath(); g.moveTo(x, floor); g.quadraticCurveTo(x + d * 10, floor - 100, x + d * 34, floor - 180); g.lineWidth = 15; g.strokeStyle = INK; g.stroke(); g.lineWidth = 10; g.strokeStyle = '#a9713a'; g.stroke(); for (let i = 0; i < 6; i++) { const a = -2.9 + i * .54; g.save(); g.translate(x + d * 34, floor - 182); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(34, -22, 70, 14); g.quadraticCurveTo(34, 2, 0, 0); paint(g, i % 2 ? '#2f9a4c' : '#46b85c', 2.4); g.restore(); } }
    for (const [x, c] of [[330, '#e23b3b'], [660, '#2f7de0']]) { g.beginPath(); g.moveTo(x, floor - 8); g.lineTo(x, floor - 88); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(x, floor - 72, 48, Math.PI, 0); g.closePath(); paint(g, c, 2.6); g.beginPath(); g.moveTo(x - 17, floor - 72); g.quadraticCurveTo(x - 12, floor - 112, x, floor - 120); g.quadraticCurveTo(x + 12, floor - 112, x + 17, floor - 72); g.fillStyle = '#fff'; g.fill(); }
  }
  if (id === 'nieve') {
    ridge(floor - 95, 150, .0052, '#b4cde6', 1); ridge(floor - 60, 100, .0083, '#d3e4f4', 1); ridge(floor - 34, 12, .012, '#fff');
    for (let i = 0; i < 17; i++) { const x = x0 + 10 + i * vw / 16 + R() * 26, q = .75 + R() * .6, y = floor - 18 + R() * 12; rect(x - 4, y - 8, 8, 14, '#6b4a32'); for (let j = 0; j < 3; j++) { poly(g, x - (32 - j * 7) * q, y - j * 25 * q - 4, x + (32 - j * 7) * q, y - j * 25 * q - 4, x, y - (j * 25 + 48) * q); paint(g, '#3f8a76', 2.4); poly(g, x - 10 * q, y - (j * 25 + 32) * q, x + 10 * q, y - (j * 25 + 32) * q, x, y - (j * 25 + 48) * q); paint(g, '#fff', 0); } }
    for (const [y, r] of [[-14, 26], [-52, 19], [-80, 14]]) { oval(g, 500, floor + y, r, r); paint(g, '#fff', 2.8); } poly(g, 502, floor - 80, 526, floor - 75, 502, floor - 74); paint(g, '#ff7a2f', 2); for (const x of [494, 506]) { oval(g, x, floor - 85, 2.2, 2.2); paint(g, INK, 0); } rect(484, floor - 100, 32, 6, INK); rect(490, floor - 118, 20, 20, INK);
  }
  if (id === 'azotea') {
    stars(70); oval(g, 790, 80, 38, 38); g.fillStyle = '#ffe9c4'; g.fill(); oval(g, 780, 72, 7, 7); g.fillStyle = '#f0cf9c'; g.fill(); oval(g, 803, 90, 10, 10); g.fill();
    for (const [c, hh, lit] of [['#4b2a68', 210, 0], ['#2b1e50', 150, 1]]) for (let x = x0 - 20; x < x1;) { const w = 52 + R() * 56, h = hh * (.55 + R() * .6); rect(x, floor - h, w, h, c); if (lit) for (let a = 8; a < w - 10; a += 14) for (let b = 10; b < h; b += 17) if (R() > .5) rect(x + a, floor - h + b, 7, 9, R() > .5 ? '#ffd98a' : '#ff9ecb'); x += w + 3; }
    rect(x0, floor - 30, vw, 30, '#6a7390'); rect(x0, floor - 35, vw, 7, '#8f99b8');
    rect(430, floor - 160, 140, 50, INK); rect(434, floor - 156, 132, 42, '#ff3d8f'); rect(446, floor - 110, 5, 82, INK); rect(549, floor - 110, 5, 82, INK); g.font = '900 23px "Avenir Next Condensed","Roboto Condensed",sans-serif-condensed,"Arial Narrow",sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BANANA', 500, floor - 145); g.fillText('FOOTBALL', 500, floor - 124);
  }
  if (id === 'desierto') {
    oval(g, 230, 92, 44, 44); g.fillStyle = '#fff1c0'; g.fill(); 
    for (const [x, q] of [[650, 1.15], [815, .75], [505, .6]]) { poly(g, x - 130 * q, floor - 26, x + 130 * q, floor - 26, x, floor - 26 - 165 * q); g.fillStyle = '#d9964a'; g.fill(); poly(g, x + 18 * q, floor - 26, x + 130 * q, floor - 26, x, floor - 26 - 165 * q); g.fillStyle = '#b8752f'; g.fill(); }
    ridge(floor - 32, 13, .009, '#edb96c');
    for (const [x, q] of [[110, 1], [330, .7], [915, 1.1]]) { g.lineWidth = 22 * q; const cac = () => { g.beginPath(); g.moveTo(x, floor - 4); g.lineTo(x, floor - 88 * q); g.moveTo(x, floor - 34 * q); g.lineTo(x + 25 * q, floor - 40 * q); g.lineTo(x + 25 * q, floor - 62 * q); g.moveTo(x, floor - 48 * q); g.lineTo(x - 23 * q, floor - 52 * q); g.lineTo(x - 23 * q, floor - 74 * q); g.stroke(); }; g.strokeStyle = INK; cac(); g.lineWidth = 16 * q; g.strokeStyle = '#4c9a4a'; cac(); }
  }
  if (id === 'volcan') {
    stars(24); ridge(floor - 70, 60, .008, '#54202c', 1);
    poly(g, 270, floor, 430, floor - 215, 470, floor - 205, 520, floor - 206, 565, floor - 217, 740, floor); g.fillStyle = '#3a1824'; g.fill(); 
    const q = g.createRadialGradient(500, floor - 215, 5, 500, floor - 215, 190); q.addColorStop(0, '#ffb03acc'); q.addColorStop(1, '#ff5a1f00'); g.fillStyle = q; g.fillRect(300, floor - 400, 400, 380);
    g.beginPath(); g.moveTo(430, floor - 214); g.quadraticCurveTo(500, floor - 196, 565, floor - 216); g.bezierCurveTo(566, floor - 190, 592, floor - 168, 586, floor - 128); g.quadraticCurveTo(576, floor - 112, 567, floor - 130); g.quadraticCurveTo(562, floor - 172, 544, floor - 172); g.bezierCurveTo(528, floor - 160, 540, floor - 90, 520, floor - 62); g.quadraticCurveTo(505, floor - 50, 498, floor - 68); g.bezierCurveTo(500, floor - 110, 494, floor - 156, 478, floor - 160); g.quadraticCurveTo(462, floor - 158, 458, floor - 122); g.quadraticCurveTo(446, floor - 106, 436, floor - 122); g.bezierCurveTo(430, floor - 160, 440, floor - 190, 430, floor - 214); paint(g, '#ff7a1f', 0); g.beginPath(); g.ellipse(499, floor - 211, 56, 8, 0, 0, TAU); paint(g, '#ffd23f', 0);
    ridge(floor - 24, 20, .021, '#2a121c', 1); rect(x0, floor - 12, vw, 12, '#ff7a1f');
  }
  if (id === 'luna') {
    stars(170); oval(g, 740, 108, 60, 60); g.fillStyle = '#3b8fe0'; g.fill(); g.save(); g.clip(); for (const [x, y, a, b] of [[715, 84, 30, 16], [764, 122, 26, 19], [722, 143, 22, 10]]) { oval(g, x, y, a, b, .4); g.fillStyle = '#4fb86a'; g.fill(); } oval(g, 772, 118, 70, 74); g.fillStyle = '#05060f55'; g.fill(); g.restore();
    ridge(floor - 50, 30, .007, '#7d8398'); ridge(floor - 24, 16, .012, '#979dae');
    poly(g, 266, floor - 40, 334, floor - 40, 322, floor - 78, 278, floor - 78); paint(g, '#ffcf3f', 2.8); g.beginPath(); g.arc(300, floor - 78, 23, Math.PI, 0); g.closePath(); paint(g, '#dfe8f2', 2.8); oval(g, 300, floor - 87, 8, 7); paint(g, '#5cc3ff', 2.4); for (const d of [-1, 1]) { g.beginPath(); g.moveTo(300 + d * 28, floor - 40); g.lineTo(300 + d * 42, floor - 10); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }
    g.beginPath(); g.moveTo(560, floor - 6); g.lineTo(560, floor - 92); g.lineWidth = 4; g.strokeStyle = '#dfe8f2'; g.stroke(); poly(g, 562, floor - 92, 612, floor - 84, 562, floor - 62); paint(g, '#ff5fa8', 2.6);
  }
  // suelo
  rect(x0, floor, vw, vh - floor, F.floor[0]);
  g.fillStyle = F.floor[1]; for (let x = -400; x < x1; x += 160) { poly(g, x, floor, x + 80, floor, x + 80 + (x + 80 - 500) * .3, vh, x + (x - 500) * .3, vh); g.fill(); }
  g.strokeStyle = F.line; g.lineWidth = 5; const mid = floor + 30; g.beginPath(); g.moveTo(x0, floor + 7); g.lineTo(x1, floor + 7); g.moveTo(500, floor + 7); g.lineTo(500, vh); g.stroke(); oval(g, 500, floor + 62, 125, 30); g.stroke(); oval(g, 500, floor + 62, 7, 4); g.fillStyle = F.line; g.fill();
  if (id === 'luna') for (const [x, y, r] of [[160, 40, 34], [350, 80, 24], [700, 74, 30], [880, 36, 22]]) { oval(g, x, floor + y, r, r * .3); g.fillStyle = '#8b90a2'; g.fill(); }
  if (id === 'volcan') { g.strokeStyle = '#ff7a1f'; g.lineWidth = 3; for (const x of [130, 330, 690, 860]) { g.beginPath(); g.moveTo(x, floor + 26); g.lineTo(x + 24, floor + 42); g.lineTo(x + 14, floor + 60); g.lineTo(x + 50, floor + 84); g.stroke(); } }
  const sh = g.createLinearGradient(0, floor, 0, vh); sh.addColorStop(0, '#0000'); sh.addColorStop(1, INK + '88'); g.fillStyle = sh; g.fillRect(x0, floor, vw, vh - floor);
  return cv;
}
// Grada animada del estadio: tres filas de gente que botan por turnos
let crowd = null;
export function drawCrowd(g, x0, vw, floor, t, joy) {
  if (!crowd) { crowd = canvas(640, 60); const q = crowd.getContext('2d'), R = seeded(3), cs = ['#e23b3b', '#ffe14d', '#fff', '#5cc3ff', '#7fc241', '#ff9a4d', '#a86be0'], sk = ['#f0c39c', '#c98d62', '#8a5a3c', '#ffd9bd']; q.scale(2, 2); for (let x = 5; x < 320; x += 12.8) { q.fillStyle = cs[R() * 7 | 0]; q.beginPath(); q.roundRect(x - 5.5, 14, 11, 18, 4); q.fill(); q.fillStyle = sk[R() * 4 | 0]; q.beginPath(); q.arc(x, 9.5, 5.2, 0, TAU); q.fill(); } }
  for (let r = 0; r < 6; r++) for (let i = -1, x = x0 - (r % 2) * 40; x < x0 + vw; x += 320, i++) { const y = floor - 224 + r * 25 - Math.abs(Math.sin(t * (joy ? 9 : 2.4) + r * 1.7 + i)) * (joy ? 9 : 2.5); g.drawImage(crowd, x, y, 320, 30); }
}
export function drawGoal(g, s, floor, H, id, front) {
  const F = LOOK[id], X = v => s ? W - v : v, f = floor; g.lineCap = g.lineJoin = 'round';
  if (!front) {
    g.strokeStyle = id === 'nieve' || id === 'playa' ? '#3d5f8680' : '#ffffff90'; g.lineWidth = 1.5; g.beginPath();
    for (let i = 0; i <= 6; i++) { const u = i / 6; g.moveTo(X(GOAL_W * u), f - H - 22 * (1 - u) * .8); g.lineTo(X(GOAL_W * u - 14 * (1 - u)), f); }
    const n = Math.round(H / 18); for (let i = 1; i < n; i++) { const y = f - H * i / n; g.moveTo(X(-10), y - 6); g.lineTo(X(GOAL_W), y); } g.stroke();
    g.beginPath(); g.moveTo(X(-14), f); g.lineTo(X(-10), f - H - 18); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.lineWidth = 3; g.strokeStyle = F.post; g.stroke(); return;
  }
  g.beginPath(); g.moveTo(X(-10), f - H - 18); g.lineTo(X(GOAL_W), f - H); g.lineTo(X(GOAL_W), f + 3); g.lineWidth = 13; g.strokeStyle = INK; g.stroke(); g.lineWidth = 8; g.strokeStyle = F.post; g.stroke();
}
export const fieldLook = id => LOOK[id];
