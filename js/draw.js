// ---------- dibujo de jugadores, balones y campos ----------
// Estilo: ilustración vectorial. Colores planos, luz desde la izquierda, sombra cálida y morada
// a la derecha, filo turquesa y contorno fino. Nada de degradados ni bordes gruesos.
import { by, BOOTS } from './data.js';
import { GOAL_W, W } from './sim.js';
export const INK = '#23141f', LIME = '#d1de2f';
const VIOLET = '#4b3f86', TEAL = '#3f9aa3', CREAM = '#f6efdf';
const TAU = Math.PI * 2;
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const mixes = new Map(), paths = new Map();     // se repiten en cada fotograma: se calculan una vez
const path = d => { let p = paths.get(d); if (!p) { if (paths.size > 900) paths.clear(); paths.set(d, p = new Path2D(d)); } return p; };
const mix = (a, b, t) => { const k = a + b + t; let v = mixes.get(k); if (!v) { if (mixes.size > 900) mixes.clear(); mixes.set(k, v = blend(a, b, t)); } return v; };
const blend = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const light = c => parseInt(c.slice(1, 3), 16) * .3 + parseInt(c.slice(3, 5), 16) * .59 + parseInt(c.slice(5, 7), 16) * .11;
const oval = (g, x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); };
const poly = (g, ...p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); };
const paint = (g, f, w = 1.8, s = INK) => { if (f) { g.fillStyle = f; g.fill(); } if (w) { g.lineWidth = w; g.strokeStyle = s; g.stroke(); } };
const fill = (g, c, ...p) => { poly(g, ...p); g.fillStyle = c; g.fill(); };
const svg = (g, d, f, w = 0, s = INK) => { const p = path(d); if (f) { g.fillStyle = f; g.fill(p); } if (w) { g.lineWidth = w; g.strokeStyle = s; g.stroke(p); } return p; };
// Pieza guardada como imagen a la escala a la que se ve: se pinta una vez y luego solo se copia
const stamps = new Map();
function stamp(g, key, x, y, w, h, draw) {
  const m = g.getTransform(), k = Math.max(.5, Math.ceil(Math.hypot(m.b, m.d) * 4) / 4), id = key + '|' + k; let c = stamps.get(id);
  if (!c) { if (stamps.size > 80) stamps.clear(); c = canvas(w * k, h * k); const q = c.getContext('2d'); q.scale(c.width / w, c.height / h); q.translate(-x, -y); q.lineJoin = q.lineCap = 'round'; draw(q); stamps.set(id, c); }
  g.drawImage(c, x, y, w, h);
}
export function star(g, x, y, r, n = 5, k = .45) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * k : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }

// ---------- cabezas ----------
const heads = new Map();
export function loadHeads(chars, done) {
  let left = 1; const end = () => { if (!--left) done(); };
  for (const c of chars) {
    if (!c.src) { heads.set(c.id, prepare(portrait(c))); continue; }
    left++; const im = new Image();
    im.onload = () => { heads.set(c.id, prepare(im)); end(); };
    im.onerror = () => { heads.set(c.id, prepare(portrait({ ...c, toon: c.toon || { hair: '#3a2416', style: 'corto' } }))); end(); };
    im.src = c.src;
  }
  end();
}
// Se guarda en tres tamaños para que se vea nítida tanto en el menú como en el partido
function prepare(im) {
  const mips = []; let src = im;
  for (const H of [560, 280, 140]) { const c = canvas(im.width * H / im.height, H), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, c.width, c.height); mips.push(c); src = c; }
  const s = Math.min(94 / im.height, 84 / im.width);
  return { mips, sizes: new Map(), w: im.width * s, h: im.height * s, hw: im.width * s / 2, hh: im.height * s / 2 };
}
// Retrato provisional, con la misma luz que las ilustraciones, para quien aún no tiene la suya
function portrait(c) {
  const t = c.toon, cv = canvas(552, 820), g = cv.getContext('2d'), K = c.skin; g.lineJoin = g.lineCap = 'round'; g.translate(6, 4);
  const warm = mix(K, '#d9502f', .3), mid = mix(K, '#d9502f', .16), hi = mix(K, '#fff1d6', .45), cool = mix(TEAL, K, .12), line = mix(INK, K, .06), H = t.hair, H2 = mix(H, INK, .5), H3 = mix(H, '#e08a5a', .38), HV = mix(H, VIOLET, .62);
  if (t.style === 'largo') { svg(g, 'M40 300C-30 480 0 700 60 800L170 790L380 790L486 800C550 690 566 480 500 300Z', H2, 6, line); svg(g, 'M36 330C-10 480 14 660 62 780L92 770C50 640 50 480 70 360Z', H); svg(g, 'M506 330C552 480 530 660 484 780L470 700C500 600 506 470 490 360Z', HV); }
  svg(g, 'M46 382C14 366 0 392 4 452C8 520 14 556 46 556Z', K, 6, line); svg(g, 'M40 408C20 402 16 428 22 462C28 492 34 506 44 510Z', warm);
  svg(g, 'M494 382C526 366 540 392 536 452C532 520 526 556 494 556Z', warm, 6, line); svg(g, 'M500 408C520 402 524 428 518 462C512 492 506 506 496 510Z', mix(warm, INK, .3));
  const FACE = 'M40 330C38 470 50 560 62 612C86 700 130 744 176 782C206 802 244 808 274 808C320 806 350 800 372 780C430 728 468 664 480 604C494 540 498 440 496 330C500 190 440 60 268 60C96 60 40 190 40 330Z';
  g.save(); g.clip(new Path2D(FACE)); g.fillStyle = K; g.fillRect(0, 0, 552, 820);
  svg(g, 'M292 60L500 60L500 812L296 812C372 744 412 676 398 588C390 520 424 476 404 402C396 372 346 372 326 340Z', mid);
  svg(g, 'M428 270L500 270L500 640L372 812L330 812C406 722 424 640 416 570C412 500 452 470 442 392Z', warm);
  svg(g, 'M462 270L500 270L500 620L376 806L346 806C418 706 440 632 442 540C470 500 474 420 462 270Z', cool); svg(g, 'M480 300L500 300L500 520L476 566C488 470 486 390 480 300Z', mix(cool, '#ffffff', .28));
  svg(g, 'M424 600L436 596L432 640L418 668Z', VIOLET);
  svg(g, 'M50 520C62 600 84 660 104 700L112 672C92 610 74 560 50 520Z', warm);
  fill(g, hi, 78, 452, 126, 482, 106, 512, 88, 500); svg(g, 'M110 250C170 226 250 240 300 270C240 262 170 262 116 280Z', hi); if (!t.beard) svg(g, 'M210 730C230 716 262 716 280 730C276 754 226 756 210 730Z', hi);
  if (t.beard) { g.globalAlpha = t.beard; const b = t.beardCol || H; svg(g, 'M36 470L58 476C74 590 118 616 164 596C206 566 236 560 268 566C300 560 334 566 376 596C424 616 462 590 480 476L502 470L502 820L30 820Z', b); svg(g, 'M400 604C440 600 466 570 480 476L502 470L502 820L330 820C390 750 410 690 400 604Z', mix(b, VIOLET, .45)); g.globalAlpha = 1; svg(g, 'M222 700C250 690 290 690 314 700C300 722 236 722 222 700Z', mix(b, INK, .25)); }
  g.restore(); svg(g, FACE, null, 7, line);
  // nariz
  svg(g, 'M296 398C298 440 304 480 326 508C340 530 334 556 312 558L282 550C304 520 290 470 286 398Z', cool); svg(g, 'M246 384L264 384L266 500C264 520 244 520 242 500Z', hi);
  svg(g, 'M206 500C194 532 206 554 230 552C246 562 276 562 290 552C326 562 344 530 328 498', null, 6, line); svg(g, 'M226 552C236 542 250 546 256 556ZM284 554C290 544 304 542 314 552Z', line);
  // boca
  svg(g, 'M170 634C208 604 238 594 266 604C292 594 322 604 360 634C322 642 208 642 170 634Z', mix(K, '#b23a3f', .52)); svg(g, 'M180 636C216 676 312 678 350 636C312 644 216 644 180 636Z', mix(K, '#d9605a', .55)); svg(g, 'M232 652C250 660 282 660 300 652C292 666 240 666 232 652Z', mix(K, '#ffd9c8', .6)); svg(g, 'M166 632C210 642 236 636 266 640C296 636 322 642 364 632', null, 6, line); if (!t.beard) svg(g, 'M226 684C250 692 286 692 310 684C300 700 240 702 226 684Z', cool);
  // ojos y cejas
  for (const m of [0, 1]) { g.save(); if (m) { g.translate(536, 0); g.scale(-1, 1); } svg(g, 'M100 410Q150 362 212 408Q156 424 100 410Z', '#fff8f0'); g.save(); g.clip(new Path2D('M100 410Q150 362 212 408Q156 424 100 410Z')); oval(g, 158, 396, 21, 22); g.fillStyle = t.eye || '#5a3222'; g.fill(); oval(g, 158, 396, 10, 11); g.fillStyle = INK; g.fill(); oval(g, m ? 164 : 152, 389, 5, 5); g.fillStyle = '#fff'; g.fill(); g.restore(); svg(g, 'M96 412Q148 358 214 408', null, 8, line); svg(g, 'M108 384Q152 344 204 382', null, 4, line); svg(g, 'M116 418Q160 430 200 414', null, 3, mix(line, K, .4)); svg(g, 'M70 366C96 322 158 312 234 346L238 366C176 348 122 346 70 366Z', mix(t.brow || H, INK, .45)); g.restore(); }
  svg(g, 'M312 348C322 372 318 398 322 420L300 396C298 376 302 360 312 348Z', VIOLET);
  if (t.glasses) { const r = t.glasses === 'redondas'; for (const x of [156, 380]) { g.beginPath(); if (r) g.ellipse(x, 404, 82, 74, 0, 0, TAU); else g.roundRect(x - 88, 340, 176, 122, 34); g.fillStyle = '#dff3f322'; g.fill(); g.lineWidth = r ? 9 : 17; g.strokeStyle = r ? '#c9a24a' : INK; g.stroke(); svg(g, `M${x - 46} 366L${x - 16} 362L${x - 50} 420Z`, '#ffffff50'); } svg(g, 'M242 392Q268 372 294 392M74 390L34 382M462 390L502 382', null, r ? 8 : 14, r ? '#c9a24a' : INK); }
  // pelo
  const locks = (l, col) => { for (const d of l) svg(g, d, col); };
  if (t.style === 'corto' || t.style === 'largo') { svg(g, 'M44 380C10 250 12 120 96 60C180 0 350 -10 440 50C536 110 536 250 496 380C494 330 486 296 468 268C420 250 380 292 330 262C290 300 220 250 180 286C140 262 96 292 72 290C54 310 48 340 44 380Z', H, 5, H2); locks(['M210 20C300 30 330 120 300 240C340 200 380 130 330 40C410 90 440 180 420 262C470 200 470 110 420 60C340 0 260 0 210 20Z', 'M60 170C80 110 130 60 180 46C130 100 110 170 116 250C90 240 66 210 60 170Z'], H2); locks(['M150 110C170 80 200 60 230 56C200 90 180 140 180 200C160 180 146 150 150 110Z', 'M270 70C300 100 306 150 290 200C284 150 276 110 270 70Z', 'M40 220C44 180 60 150 80 130C70 180 74 220 86 260C64 256 46 244 40 220Z'], H3); locks(['M440 90C510 130 522 230 498 330C486 300 480 270 462 250C480 190 470 130 440 90Z', 'M360 210C380 190 400 180 420 176C410 210 390 236 364 244Z'], HV); }
  if (t.style === 'rizos') { const R = [[62, 284, 52], [54, 204, 58], [96, 132, 66], [172, 86, 66], [264, 68, 68], [352, 84, 66], [432, 132, 66], [482, 206, 58], [478, 286, 50], [150, 214, 70], [262, 194, 80], [380, 218, 70]]; for (const [x, y, r] of R) { oval(g, x, y, r, r); g.lineWidth = 10; g.strokeStyle = H2; g.stroke(); } for (const [x, y, r] of R) { oval(g, x, y, r, r); g.fillStyle = x > 420 ? HV : H; g.fill(); } g.lineWidth = 9; for (const [x, y, r] of R) { g.beginPath(); g.arc(x, y, r * .62, 3.4, 5.6); g.strokeStyle = H3; g.stroke(); g.beginPath(); g.arc(x, y, r * .55, .2, 2.2); g.strokeStyle = H2; g.stroke(); } }
  if (t.style === 'cresta') { svg(g, 'M44 370C20 240 50 130 130 90L420 90C500 130 520 240 496 370C490 300 476 250 440 226L100 226C64 250 50 300 44 370Z', mix(H, K, .32)); svg(g, 'M96 250C70 120 120 40 200 30L230 0L270 22L320 -2L350 34C430 50 470 130 442 250C400 214 340 236 300 222C240 240 160 212 96 250Z', H, 5, H2); locks(['M250 24C300 80 300 150 270 222C330 180 350 90 320 30ZM360 50C400 100 400 170 380 222C430 210 450 150 420 90Z'], H2); locks(['M150 90C170 60 200 50 216 50C190 100 180 150 184 206C156 180 142 130 150 90Z'], H3); locks(['M430 100C462 150 456 210 442 250L420 236C440 190 440 140 430 100Z'], HV); }
  if (t.style === 'calvo') { locks(['M40 380C24 300 34 230 64 200C76 250 70 310 60 380Z'], H); locks(['M496 380C512 300 502 230 472 200C460 250 466 310 476 380Z'], HV); svg(g, 'M130 130C170 90 230 80 280 88C230 108 180 130 150 176Z', hi); }
  return cv;
}
export function drawHead(g, c, extra, t = 0) {     // centrada en 0,0
  const h = heads.get(c.id); if (!h) return; const m = g.getTransform(), px = Math.hypot(m.b, m.d) * h.h;
  drawExtra(g, extra, h.hw, h.hh, t, true);
  const H = Math.min(560, Math.max(24, Math.ceil(px / 12) * 12)); let im = h.sizes.get(H);
  if (!im) { if (h.sizes.size > 14) h.sizes.clear(); im = canvas(h.w / h.h * H, H); const q = im.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(h.mips[H > 280 ? 0 : H > 140 ? 1 : 2], 0, 0, im.width, H); h.sizes.set(H, im); }
  g.drawImage(im, -h.w / 2, -h.h / 2, h.w, h.h);
  drawExtra(g, extra, h.hw, h.hh, t, false);
}

// ---------- complementos (w y h: media anchura y media altura de la cabeza) ----------
function drawExtra(g, id, w, h, t, behind) {
  g.save(); g.lineJoin = g.lineCap = 'round';
  const top = -h, L = 1.7;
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
// Luz sobre una prenda: sombra dura a la derecha y brillo a la izquierda
function shade(g, x, y, w, h) {
  g.fillStyle = '#4b2f6e59'; poly(g, x + w * .66, y, x + w, y, x + w, y + h, x + w * .5, y + h, x + w * .72, y + h * .55); g.fill();
  g.fillStyle = '#3f9aa366'; poly(g, x + w * .9, y, x + w, y, x + w, y + h, x + w * .84, y + h, x + w * .93, y + h * .5); g.fill();
  g.fillStyle = '#ffffff38'; poly(g, x + w * .06, y + h * .08, x + w * .2, y + h * .04, x + w * .13, y + h * .7, x + w * .05, y + h * .8); g.fill();
  g.fillStyle = '#23141f40'; poly(g, x + w * .2, y + h, x + w * .3, y + h * .62, x + w * .34, y + h); g.fill(); poly(g, x + w * .62, y + h, x + w * .6, y + h * .7, x + w * .7, y + h); g.fill();
}
const sleeve = L => L.kit === 'mangas' || L.kit === 'mitad' ? L.c2 : L.c1;
export function shirt(g, L, x, y, w, h, num = true) {    // camiseta suelta, para el vestuario
  g.save(); g.lineJoin = 'round'; const P = p => p.map((v, i) => i % 2 ? y + v * h : x + v * w);
  const body = P([.32, .02, .68, .02, .82, .1, .8, 1, .2, 1, .18, .1]), sl = P([.2, .08, .02, .3, .14, .46, .24, .38]), sr = P([.8, .08, .98, .3, .86, .46, .76, .38]);
  for (const [q, c] of [[sl, L.c1], [sr, sleeve(L)]]) { poly(g, ...q); paint(g, L.kit === 'mangas' ? L.c2 : c, w * .03); }
  fill(g, '#4b2f6e59', ...sr);
  poly(g, ...body); g.save(); g.clip(); pattern(g, L, x + w * .18, y, w * .64, h); shade(g, x + w * .18, y, w * .64, h); g.restore(); poly(g, ...body); paint(g, null, w * .03);
  g.beginPath(); g.ellipse(x + w / 2, y + h * .02, w * .16, h * .1, 0, 0, Math.PI); paint(g, mix(L.c2, INK, .15), w * .025);
  if (num) number(g, L, x + w / 2, y + h * .58, h * .36); g.restore();
}
function number(g, L, x, y, s) {
  g.font = `900 ${s}px "Avenir Next Condensed","Roboto Condensed",sans-serif-condensed,"Arial Narrow",system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const w = light(L.kit === 'degradado' ? mix(L.c1, L.c2, .5) : L.c1) > 150; g.lineWidth = s * .16; g.strokeStyle = w ? CREAM : INK; if (L.kit !== 'liso') g.strokeText(L.num, x, y); g.fillStyle = w ? INK : CREAM; g.fillText(L.num, x, y);
}

// ---------- botas (la punta mira a la derecha, el tobillo en 0,0) ----------
export function boot(g, B, t = 0) { if (B.fx === 'fire' || B.fx === 'wing' || B.fx === 'shine') return paintBoot(g, B, t); stamp(g, 'bota' + B.id, -13, -14, 40, 32, q => paintBoot(q, B, t)); }
function paintBoot(g, B, t) {
  const [a, b] = B.c, dk = mix(a, '#3b2060', .42), hi = mix(a, '#ffffff', .35); g.save(); g.lineJoin = 'round';
  if (B.fx === 'fire') for (let i = 0; i < 3; i++) { const q = 9 + Math.sin(t * 16 + i * 2) * 3; fill(g, i % 2 ? '#ffc53a' : '#e64626', -6, 1 + i * 3, -9 - q, i * 2 - 2, -5, 6 + i * 2); }
  if (B.fx === 'wing') { const f = Math.sin(t * 8) * 1.6; svg(g, `M-4 4Q-15 2 -21 ${-10 - f}L-13 -6L-14 ${-11 - f}L-7 -5L-2 -6Z`, CREAM, 1.5); svg(g, `M-4 3Q-12 1 -18 ${-5 - f}`, null, 1.2, '#b9a98a'); }
  if (B.fx === 'skate') { svg(g, 'M-9 13.5L19 13.5L23 10.5', null, 3.6); svg(g, 'M-9 13.5L19 13.5L23 10.5', null, 1.6, '#cfe0e6'); }
  if (B.fx === 'flip') { oval(g, 6, 4, 13, 4.6); paint(g, '#e8a27c', 1.6); g.beginPath(); g.roundRect(-9, 7, 31, 5, 2.5); paint(g, a, 1.6); svg(g, 'M4 8Q10 -4 16 8', null, 3.4, b); return g.restore(); }
  const up = B.fx === 'high' ? -11 : -5, P = `M-8 ${up}L5 ${up}Q7 0 14 1.5Q23 3 22.5 10L-9 10Q-10 3 -8 ${up}Z`;
  svg(g, P, a); g.save(); g.clip(path(P)); svg(g, 'M-12 7Q6 8 24 5L24 12L-12 12Z', dk); svg(g, `M3 ${up}L9 ${up}L12 4L6 4Z`, dk); svg(g, `M-7 ${up}L-3 ${up}L-5 6L-9 6Z`, hi); svg(g, 'M12 2Q18 3 20 6L15 5Z', hi); g.restore();
  svg(g, 'M-2 8.5L4 2M3 8.5L8 3.5', null, 2.1, b); svg(g, P, null, 1.7); svg(g, 'M-9 11.2L22 11.2', null, 2.4, B.fx === 'shine' ? '#a8720e' : INK); for (const x of [-6, 0, 12, 18]) fill(g, INK, x - 1.5, 12, x + 1.5, 12, x + 1, 14, x - 1, 14);
  if (B.fx === 'shine') { g.globalAlpha = .5 + .5 * Math.sin(t * 4); star(g, 15, 1, 5, 4, .2); g.fillStyle = '#fff'; g.fill(); }
  g.restore();
}

// ---------- jugador entero, con los pies en 0,0 y mirando a la derecha ----------
// pose: { run, vx, air, kick (0..1), dance, t, sad, squash, flip }
export function drawPlayer(g, c, L, pose = {}) {
  const { t = 0, kick = 0, air = 0 } = pose, B = by(BOOTS, L.boots), D = pose.dance;
  g.save(); g.lineJoin = g.lineCap = 'round'; if (pose.flip) g.scale(-1, 1);
  let up = 0, rot = 0, sx = 1, arms = 0, la = 0, lb = 0, tilt = 0;
  const sp = Math.abs(pose.vx || 0), ph = (pose.run || 0) / 25;
  if (sp > 20 && !air) { la = Math.sin(ph) * .8; lb = -la; up = Math.abs(Math.cos(ph)) * 2; tilt = Math.sign(pose.vx) * .07; }
  else if (!air) up = Math.sin(t * 2.6) * .5 + .5;
  if (air) { la = .5; lb = -.55; arms = -.7; }
  if (kick) { la = -1.55 * Math.sin(kick * Math.PI); lb = .18; tilt = -.12; }
  if (D === 'saltos') { up = Math.abs(Math.sin(t * 6)) * 22; arms = -2.3; la = .25; lb = -.25; }
  if (D === 'giro') { sx = Math.cos(t * 7); arms = -1.4; up = 2; }
  if (D === 'robot') { const s = Math.sin(t * 5) > 0 ? 1 : -1; arms = s > 0 ? -1.9 : -.3; tilt = s * .1; la = s * .25; }
  if (D === 'avion') { arms = -1.5; tilt = Math.sin(t * 4) * .22; la = Math.sin(t * 12) * .7; lb = -la; up = 3; }
  if (D === 'voltereta') { const q = (t * 1.2) % 1; up = Math.sin(q * Math.PI) * 62; rot = -q * TAU; arms = -1; }
  if (D === 'ola') { rot = Math.PI / 2 + Math.sin(t * 6) * .18; up = 8 + Math.max(0, Math.sin(t * 6)) * 7; arms = -2.5; }
  if (pose.sad) { tilt = .13; arms = .1; up = 0; }
  if (pose.squash) g.scale(1 + pose.squash * .35, 1 - pose.squash * .35);
  g.translate(0, -up); if (rot) { g.translate(0, -52); g.rotate(rot); g.translate(0, 52); } g.scale(sx, 1);
  const skD = mix(c.skin, '#a8402f', .42), sock = L.c1, limb = (l, col, dk, w) => { g.beginPath(); g.moveTo(0, 0); g.lineTo(0, l); g.lineWidth = w + 3; g.strokeStyle = INK; g.stroke(); g.lineWidth = w; g.strokeStyle = col; g.stroke(); g.beginPath(); g.moveTo(w * .28, 0); g.lineTo(w * .28, l); g.lineWidth = w * .44; g.strokeStyle = dk; g.stroke(); };
  const leg = (x, a, back) => { const q = v => back ? mix(v, '#3b2060', .3) : v;
    g.save(); g.translate(x, -28); g.rotate(a); limb(9, q(c.skin), q(skD), 7.6); g.translate(0, 9); limb(6, q(sock), q(mix(sock, '#3b2060', .4)), 8); g.beginPath(); g.moveTo(-4, 0); g.lineTo(4, 0); g.lineWidth = 2; g.strokeStyle = q(L.c2); g.stroke(); g.translate(-1, 8.4); g.scale(.84, .84); boot(g, B, t); if (back) { g.globalAlpha = .3; } g.restore(); };
  const arm = (x, a, back) => { const q = v => back ? mix(v, '#3b2060', .3) : v, s = L.kit === 'mangas' ? L.c2 : back ? L.c1 : sleeve(L);
    g.save(); g.translate(x, -49); g.rotate(a); limb(16, q(c.skin), q(skD), 6.4); limb(6.5, q(s), q(mix(s, '#3b2060', .42)), 8.6); g.restore(); };
  const sw = sp > 20 && !air && !D ? Math.sin(ph) * .8 : 0;
  g.save(); g.translate(0, -27); g.rotate(tilt); g.translate(0, 27);
  arm(-16, .3 - arms - sw, true); leg(-7.5, lb, true);
  const short = 'M-15 -36L15 -36L18 -20.5L2 -19.5L0 -25L-2 -19.5L-18 -20.5Z'; svg(g, short, L.c3, 1.8); leg(8, la, false);
  const S3 = mix(L.c3, '#3b2060', .4); svg(g, 'M0 -36L15 -36L18 -20.5L2 -19.5Z', L.c3); svg(g, 'M8 -36L15 -36L18 -20.5L10 -20Z', S3); svg(g, 'M0 -25L2 -19.5L18 -20.5L15 -36', null, 1.8);
  const TOR = 'M-9 -58L9 -58C15 -57 19 -54 20 -50C19 -44 18 -38 18 -31C6 -29 -6 -29 -18 -31C-18 -38 -19 -44 -20 -50C-19 -54 -15 -57 -9 -58Z';
  stamp(g, ['torso', L.kit, L.c1, L.c2, L.c3, L.num, !!pose.flip].join(), -23, -61, 46, 33, g => {
    g.save(); g.clip(path(TOR)); pattern(g, L, -20, -58, 40, 29); shade(g, -20, -58, 40, 29); svg(g, 'M-15 -58C-10 -46 10 -46 15 -58Z', '#23141f66'); g.restore(); svg(g, TOR, null, 1.8);
    if (pose.flip) g.scale(-1, 1); number(g, L, 0, -39.5, 14);
  });
  arm(17, -.3 + arms - (kick ? .9 : 0) + sw, false);
  svg(g, 'M-7 -62L7 -62L8 -54Q0 -48 -8 -54Z', skD, 1.5); svg(g, 'M-9.5 -57.5Q0 -46 9.5 -57.5', null, 3.4, mix(L.c2, INK, .1));
  g.restore();
  g.save(); g.translate(sp > 20 ? Math.sign(pose.vx) * 2 : 0, -98); g.rotate(tilt * .8 + (pose.nod || 0)); drawHead(g, c, L.extra, t); g.restore();
  g.restore();
}

// ---------- busto del cartel: la cabeza en 0,0 y los hombros debajo ----------
export function drawBust(g, c, L, t = 0, cheer = 0) {
  const skD = mix(c.skin, '#a8402f', .42), y = Math.sin(t * 1.8) * .5; g.save(); g.lineJoin = g.lineCap = 'round';
  svg(g, 'M-12 36L12 36L12 60L-12 60Z', c.skin); svg(g, 'M-12 40Q0 52 12 44L12 60L4 60Q-2 54 -12 47Z', skD); svg(g, 'M7 40L12 38L12 60L8 60Z', TEAL); svg(g, 'M-12 36L-12 60M12 36L12 60', null, .9);
  const body = 'M-15 51L-32 58Q-38 61 -41 70L-52 112L52 112L41 70Q38 61 32 58L15 51Q10 60 0 60Q-10 60 -15 51Z', S = sleeve(L), left = L.kit === 'mangas' ? L.c2 : L.c1;
  g.save(); g.clip(path(body)); pattern(g, L, -34, 50, 68, 62); svg(g, 'M-20 50L-34 72L-26 112L-60 112L-60 50Z', left); svg(g, 'M20 50L34 72L26 112L60 112L60 50Z', S); svg(g, 'M26 50L44 66L54 112L43 112Q42 76 22 58Z', '#3b256680'); svg(g, 'M12 60L28 57L34 72L28 112L10 112L20 84Z', '#4b2f6e40'); svg(g, 'M-24 112L-20 84L-15 112ZM15 112L21 88L24 112Z', '#23141f38'); svg(g, 'M-33 62L-38 72L-44 92L-41 74Z', '#ffffff40'); g.restore();
  svg(g, 'M-34 72L-28 112M34 72L28 112', null, .9); svg(g, body, null, 1.1); const N = mix(L.c2, INK, .08);
  svg(g, 'M-15 51Q-10 62 0 62Q10 62 15 51', null, 5.4); svg(g, 'M-15 51Q-10 62 0 62Q10 62 15 51', null, 3.6, N); svg(g, 'M4 62Q11 60 15 51', null, 3.6, mix(N, '#3b2060', .35));
  g.translate(0, y - Math.abs(Math.sin(cheer * 9)) * (cheer ? 5 : 0)); if (cheer) g.rotate(Math.sin(cheer * 9) * .07); drawHead(g, c, L.extra, t); g.restore();
}

// ---------- balones (centrados en 0,0) ----------
export function drawBall(g, id, r, rot = 0, t = 0) {
  g.save(); g.lineJoin = 'round'; const lw = Math.max(1.2, r * .085);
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
  // luz fija: sombra morada en media luna, filo turquesa y brillo
  stamp(g, 'luz' + r, -r - 1, -r - 1, r * 2 + 2, r * 2 + 2, g => {g.save(); oval(g, 0, 0, r, r); g.clip(); g.beginPath(); g.arc(0, 0, r * 1.05, 0, TAU); g.arc(-r * .3, -r * .28, r * 1.02, 0, TAU, true); g.fillStyle = '#3b2566'; g.globalAlpha = .5; g.fill(); g.beginPath(); g.arc(0, 0, r * 1.05, 0, TAU); g.arc(-r * .13, -r * .1, r * 1.01, 0, TAU, true); g.fillStyle = '#4fb3b8'; g.globalAlpha = .75; g.fill(); g.globalAlpha = .8; oval(g, -r * .42, -r * .5, r * .24, r * .13, -.75); g.fillStyle = '#fff'; g.fill(); g.restore(); });
  oval(g, 0, 0, r, r); paint(g, null, lw); g.restore();
}

// ---------- campos ----------
// Unidades del juego: x 0..1000 es el campo, y hacia abajo; floor es la altura del suelo en la vista.
// Paletas cortas, planos de color y sombra dura: el fondo acompaña y los jugadores destacan.
const LOOK = {
  barrio: { sky: ['#d1de2f', '#dbe75a', '#e7ef8e'], floor: ['#33709a', '#2c638b'], line: '#f6efdf', post: '#f6efdf' },
  estadio: { sky: ['#1b1a3c', '#24245a', '#2f3376'], floor: ['#4a9446', '#40853f'], line: '#f6efdf', post: '#f6efdf' },
  playa: { sky: ['#f0744a', '#f59a5a', '#f9c27a'], floor: ['#efc98a', '#e4b873'], line: '#fff6e0', post: '#f6efdf' },
  nieve: { sky: ['#6f8fc4', '#93b0d8', '#bdd2e8'], floor: ['#e9f0f4', '#d5e2ec'], line: '#6f8fc4', post: '#e64626' },
  azotea: { sky: ['#2a1c4c', '#5a2e6e', '#a8467a'], floor: ['#453f66', '#3b3659'], line: '#d1de2f', post: '#d1de2f' },
  desierto: { sky: ['#e8893a', '#efa84f', '#f6cc7c'], floor: ['#d99a52', '#cb8a45'], line: '#fbeccb', post: '#f6efdf' },
  volcan: { sky: ['#2a1226', '#5a1a2c', '#96282c'], floor: ['#4a3040', '#3f2838'], line: '#f08a3c', post: '#e8dcd4' },
  luna: { sky: ['#0d0c20', '#15142f', '#1e1d42'], floor: ['#a7a3b6', '#9793a8'], line: '#3f9aa3', post: '#f6efdf' },
};
const seeded = s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296);
export function paintField(id, vw, vh, floor, k) {
  const F = LOOK[id], cv = canvas(vw * k, vh * k), g = cv.getContext('2d'), x0 = -(vw - W) / 2, x1 = x0 + vw, R = seeded(11);
  g.scale(k, k); g.translate(-x0, 0); g.lineJoin = g.lineCap = 'round';
  const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, disc = (x, y, r, c) => { oval(g, x, y, r, r); g.fillStyle = c; g.fill(); }, f = floor;
  // cielo en franjas inclinadas de corte limpio
  rect(x0, 0, vw, vh, F.sky[0]); fill(g, F.sky[1], x0, f - 215, x1, f - 262, x1, f, x0, f); fill(g, F.sky[2], x0, f - 118, x1, f - 160, x1, f, x0, f);
  const stars = n => { for (let i = 0; i < n; i++) { g.globalAlpha = .25 + R() * .6; disc(x0 + R() * vw, R() * f * .7, .6 + R() * 1.1, '#f6efdf'); } g.globalAlpha = 1; };
  const cloud = (x, y, q, c, d) => { fill(g, c, x - 70 * q, y, x - 44 * q, y - 13 * q, x - 20 * q, y - 15 * q, x - 2 * q, y - 29 * q, x + 26 * q, y - 27 * q, x + 40 * q, y - 13 * q, x + 72 * q, y - 9 * q, x + 88 * q, y); fill(g, d, x + 8 * q, y, x + 30 * q, y - 14 * q, x + 26 * q, y - 27 * q, x + 40 * q, y - 13 * q, x + 72 * q, y - 9 * q, x + 88 * q, y); };
  // montaña facetada: cara de luz y cara de sombra
  const peak = (x, h, w, a, b, snow) => { const y = f - h, m = x + w * .06; fill(g, a, x - w, f, x - w * .55, f - h * .46, x - w * .34, f - h * .55, x, y, x + w * .34, f - h * .62, x + w * .6, f - h * .38, x + w, f); fill(g, b, x, y, x + w * .34, f - h * .62, x + w * .6, f - h * .38, x + w, f, m + w * .12, f, m - w * .06, f - h * .32, m + w * .08, f - h * .55, m - w * .03, f - h * .78); if (snow) { fill(g, snow[0], x, y, x - w * .17, f - h * .775, x - w * .1, f - h * .72, x - w * .05, f - h * .8, m - w * .03, f - h * .74, x + w * .05, f - h * .8); fill(g, snow[1], x, y, m - w * .03, f - h * .78, m + w * .02, f - h * .7, x + w * .11, f - h * .78, x + w * .2, f - h * .77); } };
  if (id === 'barrio') {
    cloud(210, f - 268, 1, '#eef4a8', '#c2cf2a'); cloud(760, f - 300, 1.2, '#eef4a8', '#c2cf2a');
    for (let x = x0 - 30, i = 0; x < x1; i++) { const w = 70 + R() * 70, h = 120 + R() * 70; rect(x, f - h, w, h, i % 2 ? '#a9b838' : '#b7c632'); x += w; }
    const cs = [['#d85a36', '#a53a3a', '#7e2b3c'], ['#ecc58c', '#cf9566', '#9a5f56'], ['#4f8f98', '#3a6c84', '#2c4a6a'], ['#e88a4a', '#c0603e', '#8a3f40'], ['#7a5a94', '#5a4280', '#40305f']];
    for (let x = x0 - 36, i = 0; x < x1; i++) { const w = 128 + R() * 62, h = 118 + R() * 82, [a, b, d] = cs[i % 5], y = f - h - 32, s = w * .24; rect(x, y, w, h + 40, a); rect(x + w - s, y, s, h + 40, b); fill(g, b, x, f, x, f - h * .3, x + w * .5, f - h * .55, x + w, f - h * .2, x + w, f); rect(x - 3, y - 7, w + 6, 8, d); fill(g, d, x + w * .2, y - 7, x + w * .2, y - 25, x + w * .36, y - 25, x + w * .36, y - 7);
      for (let p = 0; p < 3; p++) for (let q = 0; q * 42 < h - 8; q++) { const wx = x + 13 + p * (w - 26) / 3, wy = y + 14 + q * 42; rect(wx, wy, 20, 26, d); fill(g, mix(d, '#6bb8c8', .5), wx + 2, wy + 2, wx + 18, wy + 2, wx + 2, wy + 20); if (R() > .55) { rect(wx - 3, wy + 26, 26, 3, INK); if (R() > .45) { const c = [CREAM, '#e64626', LIME][R() * 3 | 0]; rect(wx, wy + 29, 9, 11, c); rect(wx + 10, wy + 29, 8, 8, mix(c, INK, .25)); } } } x += w; }
    rect(x0, f - 58, vw, 58, '#d9cdb8'); fill(g, '#b9a79e', x0, f, x0, f - 22, x1, f - 44, x1, f); rect(x0, f - 62, vw, 5, '#8d7a7c');
    g.save(); g.translate(500, f - 28); g.transform(1, 0, -.16, 1, 0, 0); g.font = '900 42px "Avenir Next Condensed","Roboto Condensed",sans-serif-condensed,"Arial Narrow",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#4b3f86'; g.fillText('LA PEÑA', 3, 3); g.fillStyle = '#e64626'; g.fillText('LA PEÑA', 0, 0); g.restore();
    g.strokeStyle = '#23141f'; g.globalAlpha = .28; g.lineWidth = .9; g.beginPath(); for (let x = x0 - 160; x < x1; x += 14) { g.moveTo(x, f - 62); g.lineTo(x + 92, f - 154); g.moveTo(x + 92, f - 62); g.lineTo(x, f - 154); } g.stroke(); g.globalAlpha = 1; for (let x = -200; x < x1; x += 200) { rect(x - 2, f - 158, 4, 100, '#4a3d52'); rect(x - 2, f - 158, 1.5, 100, '#8f849a'); } rect(x0, f - 157, vw, 2.5, '#4a3d52');
  }
  if (id === 'estadio') {
    stars(26); fill(g, '#15142f', x0, f - 246, 190, f - 268, 500, f - 274, 810, f - 268, x1, f - 246, x1, f, x0, f); fill(g, '#3a4fa8', x0, f - 246, 190, f - 268, 500, f - 274, 810, f - 268, x1, f - 246, x1, f - 238, 810, f - 260, 500, f - 266, 190, f - 260, x0, f - 238);
    for (let x = -300; x < x1; x += 100) fill(g, '#2a2a5c', x, f - 262, x + 6, f - 262, x + 10, f - 180, x + 2, f - 180);
    for (const [x, d] of [[95, 1], [905, -1]]) { g.globalAlpha = .1; fill(g, '#f6efdf', x - 30, f - 318, x + 30, f - 318, x + d * 420, f, x + d * 60, f); g.globalAlpha = .08; fill(g, '#f6efdf', x - 30, f - 318, x + 30, f - 318, x + d * 250, f, x - d * 60, f); g.globalAlpha = 1; fill(g, '#0f0e24', x - 4, f - 310, x + 4, f - 310, x + 6, f - 40, x - 6, f - 40); rect(x - 36, f - 338, 72, 30, '#0f0e24'); for (let i = 0; i < 8; i++) { rect(x - 32 + (i % 4) * 16.5, f - 334 + (i >> 2) * 12, 14, 9.5, '#fbf3c8'); } }
    const ads = ['BANANA FOOTBALL', 'KIWI COLA', 'BAR PACO', 'LA PEÑA', 'BOTAS TORO'], ac = [['#d1de2f', INK], ['#3a4fa8', CREAM], ['#e64626', CREAM], ['#f6efdf', INK], ['#2a8a8c', CREAM]]; rect(x0, f - 46, vw, 46, INK);
    for (let x = x0 - ((x0 % 172 + 172) % 172), i = 0; x < x1; x += 172, i++) { const [a, b] = ac[i % 5]; rect(x + 1, f - 41, 170, 35, a); g.globalAlpha = .12; fill(g, INK, x + 120, f - 41, x + 171, f - 41, x + 171, f - 6, x + 96, f - 6); g.globalAlpha = 1; g.font = '900 23px "Avenir Next Condensed","Roboto Condensed",sans-serif-condensed,"Arial Narrow",sans-serif'; g.fillStyle = b; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ads[i % 5], x + 86, f - 22, 154); }
  }
  if (id === 'playa') {
    disc(690, f - 158, 62, '#fbe3a0'); disc(690, f - 158, 46, '#fff3cc'); cloud(250, f - 236, 1.1, '#fbd9a0', '#e0644a'); cloud(890, f - 270, .9, '#fbd9a0', '#e0644a');
    peak(180, 74, 190, '#c25a5a', '#7a3f6e'); peak(330, 48, 130, '#c25a5a', '#7a3f6e');
    rect(x0, f - 118, vw, 118, '#2f7f92'); rect(x0, f - 82, vw, 82, '#3f9aa3'); for (let i = 0; i < 12; i++) { const w = 120 - i * 7; rect(690 - w / 2 + (i % 2 ? 9 : -9), f - 114 + i * 6, w, 2.4, '#fbe3a0'); } for (let i = 0; i < 30; i++) rect(x0 + R() * vw, f - 112 + R() * 66, 16 + R() * 34, 2, i % 3 ? '#5cb4b8' : '#276a80');
    fill(g, CREAM, 418, f - 122, 418, f - 192, 460, f - 128); fill(g, '#cbb8b0', 418, f - 192, 460, f - 128, 440, f - 126); fill(g, '#e64626', 412, f - 122, 412, f - 176, 386, f - 126); fill(g, INK, 380, f - 119, 470, f - 119, 454, f - 106, 394, f - 106);
    fill(g, '#fbe9c4', x0, f - 40, 260, f - 48, 560, f - 34, x1, f - 50, x1, f, x0, f); fill(g, '#f3d79e', x0, f - 32, 260, f - 40, 560, f - 27, x1, f - 41, x1, f, x0, f); fill(g, '#d99a6a', 420, f, 700, f - 24, x1, f - 32, x1, f);
    for (const [x, d, q] of [[-38, 1, 1.1], [150, -1, .9], [872, 1, .95], [1050, -1, 1.15]]) { const X = x + d * 36 * q, Y = f - 182 * q; svg(g, `M${x - 9} ${f}Q${x - 2 + d * 8} ${f - 90 * q} ${X - 4} ${Y}L${X + 5} ${Y}Q${x + 12 + d * 10} ${f - 90 * q} ${x + 10} ${f}Z`, '#8a4a3a'); svg(g, `M${x + 2} ${f}Q${x + 7 + d * 9} ${f - 90 * q} ${X + 1} ${Y}L${X + 5} ${Y}Q${x + 12 + d * 10} ${f - 90 * q} ${x + 10} ${f}Z`, '#5a2c40'); for (const [a, l] of [[-3.0, 76], [-2.4, 70], [-1.75, 58], [-1.2, 62], [-.55, 74], [.05, 72]]) { g.save(); g.translate(X, Y); g.rotate(a); g.scale(q, q); svg(g, `M0 0Q${l * .45} -20 ${l} 12Q${l * .5} -2 0 0Z`, a < -1.6 ? '#4f8f4a' : '#2c6a52'); svg(g, `M0 0Q${l * .5} -2 ${l} 12Q${l * .45} 10 0 0Z`, '#1f4a48'); g.restore(); } }
  }
  if (id === 'nieve') {
    cloud(300, f - 290, 1.2, '#dbe7f2', '#8ea9d2'); const S = ['#f6fafc', '#b8cbe4']; peak(150, 215, 250, '#8b9ac4', '#54568f', S); peak(840, 240, 280, '#8b9ac4', '#54568f', S); peak(480, 178, 230, '#a2b2d4', '#66699f', S);
    fill(g, '#cfdcea', x0, f - 46, 200, f - 62, 520, f - 38, 800, f - 58, x1, f - 40, x1, f, x0, f); fill(g, '#a9bddb', 300, f, 520, f - 38, 800, f - 58, 640, f - 30, 700, f);
    for (let i = 0; i < 19; i++) { const x = x0 + i * vw / 18 + R() * 24 - 12, q = .7 + R() * .75, y = f - 12 - R() * 14; if (Math.abs(x - 500) < 60) continue; rect(x - 3, y - 5, 6, 14, '#4a2f3c'); for (let j = 0; j < 3; j++) { const b = y - j * 24 * q - 3, w = (30 - j * 7) * q, T = y - (j * 24 + 46) * q; fill(g, '#3f7f7a', x - w, b, x + w, b, x, T); fill(g, '#2b4d68', x + w * .1, b, x + w, b, x, T); fill(g, '#f6fafc', x, T, x - w * .5, b - (b - T) * .5, x - w * .18, b - (b - T) * .56, x + w * .04, b - (b - T) * .46); fill(g, '#b8cbe4', x, T, x + w * .04, b - (b - T) * .46, x + w * .3, b - (b - T) * .58, x + w * .46, b - (b - T) * .5); } }
    const cab = 500; fill(g, '#8a4a3a', cab - 42, f - 4, cab - 42, f - 40, cab + 8, f - 40, cab + 8, f - 4); fill(g, '#5a2c40', cab + 8, f - 4, cab + 8, f - 40, cab + 42, f - 40, cab + 42, f - 4); fill(g, '#f6fafc', cab - 54, f - 38, cab - 24, f - 72, cab + 26, f - 72, cab + 8, f - 38); fill(g, '#a9bddb', cab + 8, f - 38, cab + 26, f - 72, cab + 54, f - 38); rect(cab - 28, f - 30, 16, 14, '#fbe08a'); rect(cab + 18, f - 30, 13, 26, '#2f1a30');
  }
  if (id === 'azotea') {
    stars(46); disc(770, f - 262, 44, '#f6dfc0'); g.save(); oval(g, 770, f - 262, 44, 44); g.clip(); disc(788, f - 250, 44, '#e6b898'); disc(752, f - 278, 6, '#e6c8a8'); disc(764, f - 246, 9, '#e6c8a8'); g.restore();
    for (const [a, b, hh, lit] of [['#6b3478', '#532a68', 205, 0], ['#3f2560', '#2c1b4a', 150, 1]]) for (let x = x0 - 30; x < x1;) { const w = 48 + R() * 58, h = hh * (.55 + R() * .6), y = f - h; rect(x, y, w, h, a); rect(x + w * .64, y, w * .36, h, b); if (R() > .6) rect(x + w * .3, y - 18, 2.5, 18, a); if (lit) for (let p = 7; p < w - 9; p += 13) for (let q = 10; q < h - 34; q += 15) if (R() > .58) rect(x + p, y + q, 6, 8, p > w * .6 ? '#a8467a' : R() > .4 ? '#f6c66a' : '#f08a5a'); x += w + 2; }
    fill(g, INK, 452, f - 112, 458, f - 112, 458, f - 30, 452, f - 30); fill(g, INK, 542, f - 112, 548, f - 112, 548, f - 30, 542, f - 30); rect(420, f - 170, 160, 60, INK); rect(425, f - 165, 150, 50, '#d1de2f'); fill(g, '#b3c022', 530, f - 165, 575, f - 165, 575, f - 115, 505, f - 115); g.font = '900 25px "Avenir Next Condensed","Roboto Condensed",sans-serif-condensed,"Arial Narrow",sans-serif'; g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BANANA', 500, f - 151); g.fillText('FOOTBALL', 500, f - 128);
    rect(x0, f - 34, vw, 34, '#6f6796'); fill(g, '#544d7a', x0, f, x0, f - 8, x1, f - 26, x1, f); rect(x0, f - 38, vw, 5, '#9a90bc'); for (const x of [130, 800]) { rect(x, f - 74, 62, 40, '#6f6796'); rect(x + 40, f - 74, 22, 40, '#443e66'); for (let i = 0; i < 4; i++) rect(x + 5, f - 68 + i * 8, 30, 3, '#443e66'); }
  }
  if (id === 'desierto') {
    disc(250, f - 224, 56, '#fbe3a0'); disc(250, f - 224, 42, '#fff3cc'); fill(g, '#dc9650', x0, f - 62, 130, f - 84, 420, f - 60, 760, f - 88, x1, f - 66, x1, f, x0, f);
    for (const [x, q] of [[520, .62], [820, .8], [660, 1.2]]) { const y = f - 34 - 165 * q; fill(g, '#eab565', x - 140 * q, f - 34, x + 36 * q, f - 34, x, y); fill(g, '#93503f', x + 36 * q, f - 34, x + 140 * q, f - 34, x, y); g.strokeStyle = '#c98a48'; g.lineWidth = 1.2; g.beginPath(); for (let i = 1; i < 7; i++) { const u = i / 7; g.moveTo(x - 140 * q * u, y + 165 * q * u); g.lineTo(x + 36 * q * u, y + 165 * q * u); } g.stroke(); }
    svg(g, `M${x0} ${f - 30}Q100 ${f - 78} 330 ${f - 26}Q560 ${f - 60} 780 ${f - 24}Q900 ${f - 58} ${x1} ${f - 30}L${x1} ${f}L${x0} ${f}Z`, '#efbd74'); svg(g, `M104 ${f - 54}Q220 ${f - 52} 330 ${f - 26}L300 ${f}L150 ${f}Q190 ${f - 30} 104 ${f - 54}ZM560 ${f - 43}Q690 ${f - 44} 780 ${f - 24}L760 ${f}L590 ${f}Q640 ${f - 20} 560 ${f - 43}Z`, '#b9713f');
    for (const [x, q] of [[60, 1.05], [370, .7], [930, 1.15]]) { const d = `M${x - 9 * q} ${f}L${x - 9 * q} ${f - 90 * q}Q${x} ${f - 102 * q} ${x + 9 * q} ${f - 90 * q}L${x + 9 * q} ${f - 48 * q}L${x + 20 * q} ${f - 50 * q}L${x + 20 * q} ${f - 72 * q}Q${x + 26 * q} ${f - 80 * q} ${x + 32 * q} ${f - 72 * q}L${x + 32 * q} ${f - 38 * q}L${x + 9 * q} ${f - 34 * q}L${x + 9 * q} ${f}Z`; svg(g, d, '#4f8a4a'); svg(g, `M${x - 9 * q} ${f - 34 * q}L${x - 30 * q} ${f - 38 * q}L${x - 30 * q} ${f - 62 * q}Q${x - 24 * q} ${f - 70 * q} ${x - 18 * q} ${f - 62 * q}L${x - 18 * q} ${f - 50 * q}L${x - 9 * q} ${f - 48 * q}Z`, '#4f8a4a'); rect(x + 2 * q, f - 92 * q, 7 * q, 92 * q, '#245048'); rect(x + 27 * q, f - 72 * q, 5 * q, 33 * q, '#245048'); }
  }
  if (id === 'volcan') {
    stars(18); fill(g, '#6e2434', 380, f - 300, 420, f - 330, 500, f - 318, 560, f - 340, 640, f - 306, 610, f - 280, 540, f - 268, 515, f - 226, 480, f - 226, 460, f - 270); fill(g, '#4a1830', 540, f - 268, 515, f - 226, 500, f - 226, 520, f - 290, 560, f - 340, 640, f - 306, 610, f - 280);
    peak(60, 120, 230, '#4a2038', '#30142a'); peak(930, 140, 250, '#4a2038', '#30142a'); fill(g, '#54283a', 230, f, 400, f - 150, 452, f - 222, 552, f - 222, 500, f - 120, 540, f); fill(g, '#2c1326', 552, f - 222, 604, f - 150, 790, f, 540, f, 508, f - 120, 530, f - 170); fill(g, '#f2a03c', 452, f - 222, 552, f - 222, 538, f - 212, 466, f - 212);
    svg(g, `M462 ${f - 214}L486 ${f - 212}L478 ${f - 160}L500 ${f - 128}L482 ${f - 70}L496 ${f - 18}L470 ${f - 18}L456 ${f - 76}L470 ${f - 126}L452 ${f - 160}ZM512 ${f - 213}L534 ${f - 213}L552 ${f - 170}L544 ${f - 132}L566 ${f - 84}L550 ${f - 92}L526 ${f - 134}L532 ${f - 168}Z`, '#e64626'); svg(g, `M470 ${f - 212}L480 ${f - 212}L472 ${f - 160}L490 ${f - 126}L472 ${f - 72}L486 ${f - 18}L478 ${f - 18}L464 ${f - 74}L480 ${f - 126}L462 ${f - 160}Z`, '#f6b04a');
    fill(g, '#241022', x0, f - 26, 80, f - 48, 170, f - 22, 300, f - 40, 420, f - 18, 600, f - 34, 720, f - 20, 860, f - 50, x1, f - 24, x1, f, x0, f); rect(x0, f - 11, vw, 11, '#e64626'); rect(x0, f - 11, vw, 3.5, '#f6b04a');
  }
  if (id === 'luna') {
    stars(150); disc(730, f - 232, 66, '#2f6fa8'); g.save(); oval(g, 730, f - 232, 66, 66); g.clip(); fill(g, '#5a9a5a', 676, f - 272, 712, f - 288, 740, f - 270, 722, f - 246, 700, f - 240, 690, f - 220, 676, f - 236); fill(g, '#5a9a5a', 744, f - 236, 780, f - 250, 800, f - 226, 770, f - 190, 750, f - 206); fill(g, CREAM, 690, f - 262, 750, f - 256, 772, f - 262, 744, f - 248, 700, f - 252); g.globalAlpha = .55; g.beginPath(); g.arc(730, f - 232, 70, 0, TAU); g.arc(706, f - 250, 72, 0, TAU, true); g.fillStyle = '#0d0c20'; g.fill(); g.restore();
    peak(120, 110, 230, '#7a7690', '#3f3a58'); peak(400, 74, 170, '#8a869e', '#4b4666'); peak(900, 120, 240, '#7a7690', '#3f3a58'); fill(g, '#8f8ba2', x0, f - 26, 240, f - 36, 520, f - 20, 780, f - 34, x1, f - 22, x1, f, x0, f); fill(g, '#6a6680', 520, f - 20, 780, f - 34, 700, f, 480, f);
    const X = 290; for (const d of [-1, 1]) svg(g, `M${X + d * 22} ${f - 46}L${X + d * 40} ${f - 8}M${X + d * 34} ${f - 8}L${X + d * 47} ${f - 8}`, null, 3.5, '#c9a24a'); fill(g, '#d9a83e', X - 32, f - 42, X - 26, f - 74, X + 8, f - 74, X + 8, f - 42); fill(g, '#8f6230', X + 8, f - 42, X + 8, f - 74, X + 26, f - 74, X + 32, f - 42); fill(g, CREAM, X - 22, f - 74, X - 14, f - 102, X + 4, f - 102, X + 6, f - 74); fill(g, '#9a94ac', X + 6, f - 74, X + 4, f - 102, X + 15, f - 102, X + 22, f - 74); disc(X - 5, f - 88, 6.5, '#23141f'); rect(560, f - 92, 3, 84, CREAM); fill(g, '#d1de2f', 563, f - 92, 612, f - 88, 612, f - 62, 563, f - 64); fill(g, '#a6b326', 592, f - 90, 612, f - 88, 612, f - 62, 584, f - 63);
  }
  // suelo: franjas en perspectiva, líneas y una sombra dura al frente
  rect(x0, f, vw, vh - f, F.floor[0]); const px = (x, y) => x + (x - 500) * (y - f) / 330;
  for (let x = -480; x < x1 + 100; x += 160) fill(g, F.floor[1], x, f, x + 80, f, px(x + 80, vh), vh, px(x, vh), vh);
  g.strokeStyle = F.line; g.lineWidth = 3.4; g.beginPath(); g.moveTo(x0, f + 8); g.lineTo(x1, f + 8); g.moveTo(500, f + 8); g.lineTo(500, vh); g.stroke(); g.beginPath(); g.ellipse(500, f + 60, 128, 29, 0, 0, TAU); g.stroke(); oval(g, 500, f + 60, 6, 3); g.fillStyle = F.line; g.fill();
  for (const s of [0, 1]) { const X = v => s ? 1000 - v : v; g.beginPath(); g.moveTo(X(150), f + 8); g.lineTo(X(px(150, f + 70)), f + 70); g.lineTo(X(-200), f + 70); g.stroke(); }
  if (id === 'luna') for (const [x, y, r] of [[230, 34, 30], [380, 84, 20], [660, 88, 26], [800, 32, 20]]) { oval(g, x, f + y, r, r * .28); g.fillStyle = '#5d5876'; g.fill(); oval(g, x + 3, f + y + 2.5, r * .9, r * .2); g.fillStyle = '#85819a'; g.fill(); }
  if (id === 'volcan') for (const x of [210, 360, 640, 800]) svg(g, `M${x} ${f + 20}L${x + 22} ${f + 38}L${x + 14} ${f + 56}L${x + 46} ${f + 84}L${x + 8} ${f + 58}L${x + 15} ${f + 40}Z`, '#e64626');
  g.globalAlpha = .2; fill(g, '#2a1440', x0, vh, x0, f + 74, x1, f + 46, x1, vh); g.globalAlpha = 1;
  return cv;
}
// Grada: filas de público en tonos apagados, casi quietas salvo cuando hay gol
let crowd = null, small = null;
export function drawCrowd(g, x0, vw, floor, t, joy) {
  if (!crowd) { crowd = canvas(960, 84); const q = crowd.getContext('2d'), R = seeded(5), cs = ['#7c2f42', '#3a4486', '#8d8398', '#2c4f6c', '#a4503c', '#54407c', '#7f8a3a'], sk = ['#c08a70', '#94614e', '#6b4340', '#cf9e80']; q.scale(3, 3); for (let x = 4; x < 320; x += 10.65) { const c = cs[R() * 7 | 0], s = sk[R() * 4 | 0], y = R() * 2; q.fillStyle = c; q.beginPath(); q.moveTo(x - 5.2, 28); q.lineTo(x - 4.4, 13 + y); q.lineTo(x + 4.4, 13 + y); q.lineTo(x + 5.2, 28); q.fill(); q.fillStyle = mix(c, INK, .4); q.fillRect(x + 1.5, 13 + y, 3.2, 15); q.fillStyle = s; q.beginPath(); q.ellipse(x, 8 + y, 3.5, 4.4, 0, 0, TAU); q.fill(); q.fillStyle = mix(s, INK, .4); q.beginPath(); q.ellipse(x, 8 + y, 3.5, 4.4, 0, -1.4, 1.4); q.fill(); q.fillStyle = ['#2a1a20', '#3f2a22', '#1a1218'][R() * 3 | 0]; q.beginPath(); q.ellipse(x, 6 + y, 3.7, 3.2, 0, Math.PI, 0); q.fill(); } }
  const m = g.getTransform(), k = Math.hypot(m.a, m.b), key = k + '/' + vw;
  if (small?.key !== key) { small = canvas((vw + 10) * k, 32 * k); small.key = key; const q = small.getContext('2d'); q.scale(k, k); q.imageSmoothingQuality = 'high'; q.fillStyle = '#1f1e47'; q.fillRect(0, 26, vw + 10, 6); for (let x = -8; x < vw + 10; x += 319.5) q.drawImage(crowd, x, 0, 320, 28); }
  for (let r = 0; r < 7; r++) { const y = floor - 238 + r * 25 - Math.abs(Math.sin(t * (joy ? 8 : 1.5) + r * 1.7)) * (joy ? 7 : 1); g.drawImage(small, x0 - 10 + (r % 2) * 5, y, small.width / k, small.height / k); }
  g.globalAlpha = .34; fill(g, '#12102c', x0 + vw * .58, floor - 246, x0 + vw, floor - 246, x0 + vw, floor - 54, x0 + vw * .72, floor - 54); g.globalAlpha = 1;
}
export function drawGoal(g, s, floor, H, id, front) {
  const F = LOOK[id], X = v => s ? W - v : v, f = floor, P = F.post, D = mix(P, '#3b2060', .42); g.lineCap = g.lineJoin = 'round';
  if (!front) {
    fill(g, '#23141f2e', X(-10), f - H - 16, X(GOAL_W), f - H, X(GOAL_W), f, X(-14), f);
    g.strokeStyle = id === 'nieve' || id === 'playa' || id === 'barrio' ? '#3a2f56a0' : '#f6efdf78'; g.lineWidth = 1; g.beginPath();
    for (let i = 0; i <= 9; i++) { const u = i / 9; g.moveTo(X(-10 + (GOAL_W + 10) * u), f - H - 16 * (1 - u)); g.lineTo(X(-14 + (GOAL_W + 14) * u), f); }
    const n = Math.round(H / 11); for (let i = 1; i < n; i++) { const y = f - H * i / n; g.moveTo(X(-12), y - 5 * i / n); g.lineTo(X(GOAL_W), y); } g.stroke();
    g.beginPath(); g.moveTo(X(-14), f); g.lineTo(X(-10), f - H - 16); g.lineWidth = 3.4; g.strokeStyle = D; g.stroke(); return;
  }
  g.beginPath(); g.moveTo(X(-10), f - H - 16); g.lineTo(X(GOAL_W), f - H); g.lineTo(X(GOAL_W), f + 3); g.lineWidth = 9.5; g.strokeStyle = INK; g.stroke(); g.lineWidth = 6.6; g.strokeStyle = P; g.stroke();
  g.beginPath(); g.moveTo(X(GOAL_W) + 1.8, f - H + 3); g.lineTo(X(GOAL_W) + 1.8, f + 3); g.lineWidth = 2.8; g.strokeStyle = D; g.stroke();
}
export const fieldLook = id => LOOK[id];
