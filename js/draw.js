// ---------- dibujo de jugadores, balones y campos ----------
// Estilo: ilustración vectorial. Colores planos, luz desde la izquierda, sombra cálida y morada
// a la derecha, filo turquesa y contorno fino. Nada de degradados ni bordes gruesos.
import { by, BOOTS, KITS } from './data.js';
import { GOAL_W, W } from './sim.js';
export const INK = '#23141f', LIME = '#d1de2f';
const VIOLET = '#4b3f86', TEAL = '#3f9aa3', CREAM = '#f6efdf';
const TAU = Math.PI * 2;
// Si el móvil se queda sin memoria gráfica, borra las imágenes preparadas: al recuperarse se rehacen todas
let redo = 0;
export function watch(c) { c.addEventListener('contextrestored', () => { clearTimeout(redo); redo = setTimeout(() => { stamps.clear(); ghost = dancers = crowd = small = null; for (const k in crowds) delete crowds[k]; for (const [k, h] of heads) heads.set(k, prepare(h.im)); dispatchEvent(new Event('repaint')); }, 120); }); return c; }
export const canvas = (w, h) => { const c = watch(document.createElement('canvas')); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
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
export const headReady = id => heads.has(id);   // mientras no llega la cara no se puede medir el busto
export function loadHeads(chars, done) {
  let left = 1; const end = () => { if (!--left) done(); };
  for (const c of chars) {
    if (!c.src) { heads.set(c.id, prepare(() => portrait(c))); continue; }
    left++;
    // Con mala cobertura una cara puede fallar: se reintenta antes de usar el dibujo de repuesto
    const load = n => { const im = new Image(); im.onload = () => { heads.set(c.id, prepare(im)); end(); };
      im.onerror = () => { if (n < 6) return setTimeout(load, 250 * n, n + 1); heads.set(c.id, prepare(() => portrait({ ...c, toon: { hair: '#3a2416', style: 'corto' } }))); end(); };
      im.src = c.src; };
    load(1);
  }
  end();
}
// Se guarda en tres tamaños para que se vea nítida tanto en el menú como en el partido
function prepare(from) {
  const im = typeof from === 'function' ? from() : from, mips = []; let src = im;
  for (const H of [560, 280, 140]) { const c = canvas(im.width * H / im.height, H), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, c.width, c.height); mips.push(c); src = c; }
  const s = Math.min(94 / im.height, 84 / im.width);
  return { im: from, mips, sizes: new Map(), w: im.width * s, h: im.height * s, hw: im.width * s / 2, hh: im.height * s / 2 };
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
    if (id === 'bandana') { poly(g, -w + 4, -h * .5, -w - 19, -h * .36, -w - 13, -h * .18, -w + 4, -h * .36); paint(g, '#2f7de0', L); }
    if (id === 'laurel') for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { oval(g, s * (w * .55 + i * 5), top + 16 - i * 6, 8, 4, s * (.9 - i * .25)); paint(g, '#5fae4a', 1.4); }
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
  if (id === 'boina') { g.beginPath(); g.ellipse(-4, top + 6, w * 1.02, 13, -.12, 0, TAU); paint(g, '#2a2238', L); oval(g, -2, top - 6, 3, 3); paint(g, '#2a2238', 1.4); }
  if (id === 'lana') { g.beginPath(); g.moveTo(-w * .95, top + h * .38); g.bezierCurveTo(-w * .95, top - 22, w * .95, top - 22, w * .95, top + h * .38); g.closePath(); paint(g, '#e64626', L); band(top + h * .3, 10, '#f6efdf', 3); oval(g, 0, top - 15, 8, 8); paint(g, '#f6efdf', L); }
  if (id === 'bandana') { band(-h * .62, 13, '#2f7de0', 6); g.fillStyle = '#fff'; for (const x of [-.5, -.15, .2, .55]) { oval(g, x * w, -h * .62 + 7, 2, 2); g.fill(); } }
  if (id === 'flor') { const x = w * .7, y = top + 14; for (let i = 0; i < 5; i++) { const a = i * TAU / 5; oval(g, x + Math.cos(a) * 7, y + Math.sin(a) * 7, 6, 6); paint(g, '#ff7ab8', 1.4); } oval(g, x, y, 4.5, 4.5); paint(g, '#ffe14d', 1.4); }
  if (id === 'antenas') { band(top + 10, 7, '#20242e', 3); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * w * .35, top + 6); g.quadraticCurveTo(s * w * .5, top - 18, s * w * .7, top - 26); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); oval(g, s * w * .7, top - 28, 6, 6); paint(g, '#7fc241', 1.6); } }
  if (id === 'buceo') { g.beginPath(); g.moveTo(-w, eyes - 2); g.lineTo(w, eyes - 2); g.lineWidth = 6; g.strokeStyle = '#ff8a1f'; g.stroke(); g.beginPath(); g.roundRect(-w * .82, eyes - 13, w * 1.64, 22, 9); paint(g, '#ff8a1f', L); g.beginPath(); g.roundRect(-w * .7, eyes - 9, w * 1.4, 14, 6); g.fillStyle = '#8fd8ffcc'; g.fill(); g.beginPath(); g.moveTo(w * .72, eyes); g.lineTo(w * 1.1, eyes - 4); g.lineTo(w * 1.1, top - 8); g.lineWidth = 5; g.strokeStyle = '#ffe14d'; g.stroke(); }
  if (id === 'vaquero') { g.beginPath(); g.ellipse(0, top + 12, w * 1.55, 9, 0, 0, TAU); paint(g, '#a5642f', L); g.beginPath(); g.moveTo(-w * .62, top + 11); g.bezierCurveTo(-w * .7, top - 26, -w * .1, top - 18, 0, top - 14); g.bezierCurveTo(w * .1, top - 18, w * .7, top - 26, w * .62, top + 11); g.closePath(); paint(g, '#a5642f', L); g.fillStyle = '#5a3013'; g.fillRect(-w * .6, top + 2, w * 1.2, 6); }
  if (id === 'bombero') { g.beginPath(); g.ellipse(0, top + 14, w * 1.2, 8, 0, 0, TAU); paint(g, '#c8102e', L); g.beginPath(); g.moveTo(-w * .85, top + 13); g.bezierCurveTo(-w * .85, top - 20, w * .85, top - 20, w * .85, top + 13); paint(g, '#e23b3b', L); g.beginPath(); g.roundRect(-7, top - 8, 14, 16, 3); paint(g, '#ffcf3f', 1.4); }
  if (id === 'chistera') { g.beginPath(); g.ellipse(0, top + 12, w * 1.15, 7, 0, 0, TAU); paint(g, '#1a1820', L); g.beginPath(); g.roundRect(-w * .62, top - 34, w * 1.24, 46, 3); paint(g, '#1a1820', L); g.fillStyle = '#c8102e'; g.fillRect(-w * .6, top + 1, w * 1.2, 7); }
  if (id === 'mago') { poly(g, -w * .85, top + 12, w * .1, top - 46, w * .85, top + 12); paint(g, '#4b3f86', L); g.beginPath(); g.ellipse(0, top + 12, w * 1.3, 8, 0, 0, TAU); paint(g, '#4b3f86', L); g.fillStyle = '#ffe14d'; for (const [x, y, r] of [[-.25, -4, 4], [.25, -16, 3.2], [0, -28, 2.6]]) { star(g, x * w, top + y, r); g.fill(); } }
  if (id === 'unicornio') { poly(g, -7, top + 6, 2, top - 38, 9, top + 6); paint(g, '#ffd23f', L); g.lineWidth = 1.6; g.strokeStyle = '#c08a1f'; for (const k of [.25, .5, .75]) { g.beginPath(); g.moveTo(-7 + 9 * k, top + 6 - 44 * k + 4); g.lineTo(9 - 7 * k, top + 6 - 44 * k - 2); g.stroke(); } for (const [x, c] of [[-w * .55, '#ff7ab8'], [w * .55, '#8fd8ff']]) { oval(g, x, top + 10, 7, 5); paint(g, c, 1.4); } }
  if (id === 'laurel') for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { oval(g, s * (w * .2 + i * 7), top + 10 - Math.abs(i - 1.5) * 2, 7, 3.6, s * .4); paint(g, '#7fc241', 1.4); }
  if (id === 'corona') { poly(g, -w * .72, top + 13, -w * .84, top - 13, -w * .4, top - 1, 0, top - 20, w * .4, top - 1, w * .84, top - 13, w * .72, top + 13); paint(g, '#ffcf3f', L); for (const [x, c] of [[-w * .4, '#e23b3b'], [0, '#5cc3ff'], [w * .4, '#7fc241']]) { oval(g, x, top + 6, 3.4, 3.4); paint(g, c, 1.6); } }
  g.restore();
}

// ---------- camiseta: rectángulo (x,y,w,h) ya recortado ----------
export function pattern(g, L, x, y, w, h) {
  const { c1, c2 } = L, kit = patOf(L); g.fillStyle = c1;   /* los rivales llevan diseños sueltos por id */ g.fillRect(x, y, w, h); g.fillStyle = c2; g.strokeStyle = c2;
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
  if (kit === 'ribete') { g.fillRect(x, y, w * .1, h); g.fillRect(x + w * .9, y, w * .1, h); g.fillRect(x, y + h * .9, w, h * .1); g.fillRect(x + w * .3, y, w * .4, h * .06); }
  if (kit === 'centro') { g.fillRect(x + w * .3, y, w * .4, h); g.fillStyle = '#f6f4ee'; g.fillRect(x + w * .3, y, w * .05, h); g.fillRect(x + w * .65, y, w * .05, h); }
  if (kit === 'barsa') for (let i = 0; i < 5; i++) if (i % 2 === 0) g.fillRect(x + w * i / 5, y, w / 5, h);
  if (kit === 'banana') {
    for (const [a, b, r] of [[.15, .22, -.4], [.84, .2, .5], [.13, .74, .5], [.86, .68, -.5], [.5, .98, -.2]]) {
      g.save(); g.translate(x + w * a, y + h * b); g.rotate(r); g.scale(w / 72, w / 72); svg(g, 'M-12 -12C-13 4 -3 13 13 10L14 7C3 6 -4 0 -7 -13Z', '#fff3b0', 2.2, '#5a3420'); svg(g, 'M-7 -13L-12 -12L-12 -7.500L-6 -8.500ZM13 10L14 7L9.500 6L8 10.500Z', '#5a3420'); g.restore();
    }
    g.fillStyle = c2; g.fillRect(x, y + h * .92, w, h * .08);
  }
  if (kit === 'esmoquin') { poly(g, x + w * .3, y, x + w * .7, y, x + w * .5, y + h * .8); g.fill(); poly(g, x + w * .5, y + h * .12, x + w * .3, y, x + w * .3, y + h * .25); g.fillStyle = L.c3; g.fill(); poly(g, x + w * .5, y + h * .12, x + w * .7, y, x + w * .7, y + h * .25); g.fill(); }
}
// Luz sobre una prenda: sombra dura a la derecha y brillo a la izquierda
function shade(g, x, y, w, h) {
  g.fillStyle = '#4b2f6e59'; poly(g, x + w * .66, y, x + w, y, x + w, y + h, x + w * .5, y + h, x + w * .72, y + h * .55); g.fill();
  g.fillStyle = '#3f9aa366'; poly(g, x + w * .9, y, x + w, y, x + w, y + h, x + w * .84, y + h, x + w * .93, y + h * .5); g.fill();
  g.fillStyle = '#ffffff38'; poly(g, x + w * .06, y + h * .08, x + w * .2, y + h * .04, x + w * .13, y + h * .7, x + w * .05, y + h * .8); g.fill();
  g.fillStyle = '#23141f40'; poly(g, x + w * .2, y + h, x + w * .3, y + h * .62, x + w * .34, y + h); g.fill(); poly(g, x + w * .62, y + h, x + w * .6, y + h * .7, x + w * .7, y + h); g.fill();
}
const patOf = L => KITS.find(k => k.id === L.kit)?.pat || L.kit;   // las de equipo dicen su dibujo en pat; los rivales llevan el dibujo como id
const sleeve = L => patOf(L) === 'mangas' || patOf(L) === 'mitad' ? L.c2 : L.c1;
export function shirt(g, L, x, y, w, h, num = true) {    // camiseta suelta, para el vestuario
  g.save(); g.lineJoin = 'round'; const P = p => p.map((v, i) => i % 2 ? y + v * h : x + v * w);
  const body = P([.32, .02, .68, .02, .82, .1, .8, 1, .2, 1, .18, .1]), sl = P([.2, .08, .02, .3, .14, .46, .24, .38]), sr = P([.8, .08, .98, .3, .86, .46, .76, .38]);
  for (const [q, c] of [[sl, L.c1], [sr, sleeve(L)]]) { poly(g, ...q); paint(g, patOf(L) === 'mangas' ? L.c2 : c, w * .03); }
  fill(g, '#4b2f6e59', ...sr);
  poly(g, ...body); g.save(); g.clip(); pattern(g, L, x + w * .18, y, w * .64, h); shade(g, x + w * .18, y, w * .64, h); g.restore(); poly(g, ...body); paint(g, null, w * .03);
  g.beginPath(); g.ellipse(x + w / 2, y + h * .02, w * .16, h * .1, 0, 0, Math.PI); paint(g, mix(L.c2, INK, .15), w * .025);
  if (num) number(g, L, x + w / 2, y + h * .58, h * .36); g.restore();
}
function number(g, L, x, y, s) {
  g.font = `900 ${s}px "Avenir Next Condensed","Roboto Condensed",sans-serif-condensed,"Arial Narrow",system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const w = light(patOf(L) === 'degradado' ? mix(L.c1, L.c2, .5) : L.c1) > 150; g.lineWidth = s * .16; g.strokeStyle = w ? CREAM : INK; if (patOf(L) !== 'liso') g.strokeText(L.num, x, y); g.fillStyle = w ? INK : CREAM; g.fillText(L.num, x, y);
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
  const arm = (x, a, back, bare = true) => { const q = v => back ? mix(v, '#3b2060', .3) : v, s = patOf(L) === 'mangas' ? L.c2 : back ? L.c1 : sleeve(L);
    g.save(); g.translate(x, -49); g.rotate(a); limb(16, q(c.skin), q(skD), 6.4); if (!bare) limb(6.5, q(s), q(mix(s, '#3b2060', .42)), 8.6); g.restore(); };
  const sw = sp > 20 && !air && !D ? Math.sin(ph) * .8 : 0;
  g.save(); g.translate(0, -27); g.rotate(tilt); g.translate(0, 27);
  arm(-22, .12 - arms - sw, true); leg(-7.5, lb, true);
  const short = 'M-15 -36L15 -36L18 -20.5L2 -19.5L0 -25L-2 -19.5L-18 -20.5Z'; svg(g, short, L.c3, 1.8); leg(8, la, false);
  const S3 = mix(L.c3, '#3b2060', .4); svg(g, 'M0 -36L15 -36L18 -20.5L2 -19.5Z', L.c3); svg(g, 'M8 -36L15 -36L18 -20.5L10 -20Z', S3); svg(g, 'M0 -25L2 -19.5L18 -20.5L15 -36', null, 1.8);
  const TOR = 'M-9 -58L9 -58C15 -57 19 -54 20 -50C19 -44 18 -38 18 -31C6 -29 -6 -29 -18 -31C-18 -38 -19 -44 -20 -50C-19 -54 -15 -57 -9 -58Z';
  arm(22, -.12 + arms - (kick ? .9 : 0) + sw, false, true);   // los brazos salen por debajo de las mangas
  stamp(g, ['torso', L.kit, L.c1, L.c2, L.c3, L.num, !!pose.flip].join(), -33, -63, 66, 36, g => {   // la misma camiseta que en la tienda
    shirt(g, L, -31, -60.5, 62, 31.5, false); if (pose.flip) g.scale(-1, 1); number(g, L, 0, -42, 12.5);
  });
  svg(g, 'M-7 -62L7 -62L8 -54Q0 -48 -8 -54Z', skD, 1.5); svg(g, 'M-9.5 -57.5Q0 -46 9.5 -57.5', null, 3.4, mix(L.c2, INK, .1)); if (c.neck === 'perlas') necklace(g, c.neck, 10.5, -56, 9, 1.15);
  g.restore();
  g.save(); g.translate(sp > 20 ? Math.sign(pose.vx) * 2 : 0, -98); g.rotate(tilt * .8 + (pose.nod || 0)); drawHead(g, c, L.extra, t); g.restore();
  g.restore();
}

// Collar de perlas o cadena con inicial. Va de hombro a hombro (±w) y cae h por debajo de y
function necklace(g, kind, w, y, h, q) {
  const at = u => [w * u, y + h * (1 - u * u)];
  if (kind === 'perlas') { const n = Math.max(9, Math.round(w * 1.5 / q) | 1); for (let i = 0; i < n; i++) { const [a, b] = at(i / (n - 1) * 2 - 1); oval(g, a, b, q, q); paint(g, '#f3eee6', q * .45); oval(g, a - q * .3, b - q * .3, q * .35, q * .35); g.fillStyle = '#fff'; g.fill(); } return; }
  g.beginPath(); for (let i = 0; i <= 16; i++) g.lineTo(...at(i / 8 - 1)); paint(g, null, q * 1.1, INK); paint(g, null, q * .6, '#d5d3da');
  g.font = `900 ${q * 7}px Georgia,"Times New Roman",serif`; g.textAlign = 'center'; g.textBaseline = 'top'; g.lineWidth = q; g.strokeStyle = INK; g.strokeText(kind, 0, y + h); g.fillStyle = '#e4e2e8'; g.fillText(kind, 0, y + h);
}
// ---------- busto del cartel: la cabeza en 0,0 y los hombros debajo ----------
// Silueta para cuando aún no se ha elegido a nadie
let ghost = null;
export function drawSilhouette(g, c, L, col) {
  if (!ghost) { ghost = canvas(480, 700); const q = ghost.getContext('2d'); q.scale(4, 4); q.translate(60, 55); drawBust(q, c, L, 0); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, 480, 700); }
  g.drawImage(ghost, -60, -55, 120, 175);
}
export function drawBust(g, c, L, t = 0) {
  const skD = mix(c.skin, '#a8402f', .42); g.save(); g.lineJoin = g.lineCap = 'round';
  svg(g, 'M-12 36L12 36L12 60L-12 60Z', c.skin); svg(g, 'M-12 40Q0 52 12 44L12 60L4 60Q-2 54 -12 47Z', skD); svg(g, 'M7 40L12 38L12 60L8 60Z', TEAL); svg(g, 'M-12 36L-12 60M12 36L12 60', null, .9);
  const body = 'M-15 51C-26 53 -36 57 -42 64C-47 70 -49 78 -50 88L-52 112L52 112L50 88C49 78 47 70 42 64C36 57 26 53 15 51Q10 60 0 60Q-10 60 -15 51Z', S = sleeve(L), left = L.kit === 'mangas' ? L.c2 : L.c1;
  g.save(); g.clip(path(body)); g.fillStyle = L.c1; g.fillRect(-60, 48, 120, 66); pattern(g, L, -34, 50, 68, 62); svg(g, 'M-38 58Q-33 84 -37 112L-60 112L-60 50Z', left); svg(g, 'M38 58Q33 84 37 112L60 112L60 50Z', S); svg(g, 'M30 54Q46 64 52 112L44 112Q43 78 26 58Z', '#3b256659'); svg(g, 'M12 60L28 57L34 72L28 112L10 112L20 84Z', '#4b2f6e40'); svg(g, 'M-24 112L-20 84L-15 112ZM15 112L21 88L24 112Z', '#23141f38'); svg(g, 'M-30 57Q-40 62 -44 74Q-42 66 -32 60Z', '#ffffff40'); g.restore();
  svg(g, 'M-38 62Q-34 86 -37 112M38 62Q34 86 37 112', null, .7, '#23141f99'); svg(g, body, null, 1.1); const N = mix(L.c2, INK, .08);
  svg(g, 'M-15 51Q-10 62 0 62Q10 62 15 51', null, 5.4); svg(g, 'M-15 51Q-10 62 0 62Q10 62 15 51', null, 3.6, N); svg(g, 'M4 62Q11 60 15 51', null, 3.6, mix(N, '#3b2060', .35)); if (c.neck) necklace(g, c.neck, 14.5, 53, c.neck === 'perlas' ? 18 : 15, c.neck === 'perlas' ? 1.7 : .95);
  drawHead(g, c, L.extra, t); g.restore();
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
  if (id === 'sala') { fill('#ffe14d'); line('#2f5fd0', .09); g.fillStyle = '#2f5fd0'; for (let i = 0; i < 6; i++) { const a = i * TAU / 6; g.beginPath(); g.arc(Math.cos(a) * r * .95, Math.sin(a) * r * .95, r * .38, 0, TAU); g.fill(); } oval(g, 0, 0, r * .3, r * .3); g.fill(); }
  if (id === 'beisbol') { fill('#fbf6ea'); line('#d8262f', .07); for (const s of [-1, 1]) { g.beginPath(); g.arc(s * r * 1.2, 0, r * .85, 0, TAU); g.stroke(); g.setLineDash([r * .08, r * .12]); g.lineWidth = r * .16; g.stroke(); g.setLineDash([]); g.lineWidth = r * .07; } }
  if (id === 'naranja') { fill('#f58a1f'); g.fillStyle = '#e06a12'; for (let i = 0; i < 18; i++) { oval(g, Math.cos(i * 2.4) * r * .7, Math.sin(i * 1.7) * r * .7, r * .05, r * .05); g.fill(); } g.fillStyle = '#4c8f3c'; oval(g, r * .15, -r * .82, r * .3, r * .14, -.4); g.fill(); }
  if (id === 'coco') { fill('#7a4a26'); line('#4a2a14', .05); for (let i = 0; i < 14; i++) { const y = -r + i * r / 7; g.beginPath(); g.moveTo(-r, y); g.quadraticCurveTo(0, y + r * .15 * (i % 2 ? 1 : -1), r, y + r * .08); g.stroke(); } g.fillStyle = '#3a2010'; for (const [x, y] of [[-.25, -.2], [.2, -.25], [0, .15]]) { oval(g, x * r, y * r, r * .1, r * .1); g.fill(); } }
  if (id === 'billar') { fill('#1a1820'); oval(g, -r * .1, -r * .05, r * .48, r * .48); g.fillStyle = '#fff'; g.fill(); g.fillStyle = INK; g.font = `900 ${r * .62}px system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('8', -r * .1, -r * .02); }
  if (id === 'donut') { fill('#d9a05a'); g.fillStyle = '#ff7ab8'; g.beginPath(); for (let i = 0; i <= 24; i++) { const a = i * TAU / 24, k = r * (.82 + Math.sin(i * 2.3) * .08); g.lineTo(Math.cos(a) * k, Math.sin(a) * k); } g.fill(); const cs = ['#fff', '#5cc3ff', '#ffe14d', '#7fc241']; for (let i = 0; i < 14; i++) { const a = i * 2.39, d = r * (.4 + (i % 3) * .14); g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.rotate(a * 3); g.fillStyle = cs[i % 4]; g.fillRect(-r * .1, -r * .03, r * .2, r * .06); g.restore(); } oval(g, 0, 0, r * .26, r * .26); g.fillStyle = '#4a2e1c'; g.fill(); }
  if (id === 'golf') { fill('#fbfbf6'); g.fillStyle = '#d6d6cf'; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { oval(g, (i + (j % 2) * .5) * r * .3, j * r * .28, r * .07, r * .07); g.fill(); } }
  if (id === 'tierra') { fill('#2f7de0'); g.fillStyle = '#5fae4a'; for (const [x, y, a, b] of [[-.4, -.35, .35, .25], [-.25, .3, .2, .35], [.35, -.1, .3, .4], [.6, .5, .15, .12], [-.1, -.8, .4, .12]]) { oval(g, x * r, y * r, a * r, b * r, x); g.fill(); } g.fillStyle = '#fff'; g.globalAlpha = .7; oval(g, r * .1, r * .85, r * .5, r * .15); g.fill(); g.globalAlpha = 1; }
  if (id === 'fuego') { fill('#ff5a1f'); for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + t * 3, d = r * (.35 + .25 * Math.sin(t * 7 + i)); oval(g, Math.cos(a) * d, Math.sin(a) * d, r * .34, r * .34); g.fillStyle = i % 2 ? '#ffc53a' : '#e6261f'; g.fill(); } oval(g, 0, 0, r * .36, r * .36); g.fillStyle = '#fff2a8'; g.fill(); }
  g.restore(); oval(g, 0, 0, r, r); paint(g, null, lw); g.restore();
  // luz fija: sombra morada en media luna, filo turquesa y brillo
  stamp(g, 'luz' + r, -r - 1, -r - 1, r * 2 + 2, r * 2 + 2, g => {g.save(); oval(g, 0, 0, r, r); g.clip(); g.beginPath(); g.arc(0, 0, r * 1.05, 0, TAU); g.arc(-r * .3, -r * .28, r * 1.02, 0, TAU, true); g.fillStyle = '#3b2566'; g.globalAlpha = .5; g.fill(); g.beginPath(); g.arc(0, 0, r * 1.05, 0, TAU); g.arc(-r * .13, -r * .1, r * 1.01, 0, TAU, true); g.fillStyle = '#4fb3b8'; g.globalAlpha = .75; g.fill(); g.globalAlpha = .8; oval(g, -r * .42, -r * .5, r * .24, r * .13, -.75); g.fillStyle = '#fff'; g.fill(); g.restore(); });
  oval(g, 0, 0, r, r); paint(g, null, lw); g.restore();
}

// ---------- campos ----------
// Unidades del juego: x 0..1000 es el campo, y hacia abajo; floor es la altura del suelo en la vista.
// Paletas cortas, planos de color y sombra dura: el fondo acompaña y los jugadores destacan.
const LOOK = {
  barrio: { sky: ['#7cc0de', '#9ad0e4', '#c3e3ea'], floor: ['#2f74b5', '#2867a5'], line: '#f6efdf', post: '#f6efdf' },
  estadio: { sky: ['#1b1a3c', '#24245a', '#2f3376'], floor: ['#4a9446', '#40853f'], line: '#f6efdf', post: '#f6efdf' },
  playa: { sky: ['#f0744a', '#f59a5a', '#f9c27a'], floor: ['#efc98a', '#e4b873'], line: '#fff6e0', post: '#f6efdf' },
  nieve: { sky: ['#6f8fc4', '#93b0d8', '#bdd2e8'], floor: ['#e9f0f4', '#d5e2ec'], line: '#6f8fc4', post: '#e64626' },
  azotea: { sky: ['#2a1c4c', '#5a2e6e', '#a8467a'], floor: ['#453f66', '#3b3659'], line: '#d1de2f', post: '#d1de2f' },
  desierto: { sky: ['#5fa9d0', '#86c1dc', '#b9dde4'], floor: ['#e0a44a', '#d3963e'], line: '#fbf1d8', post: '#f6efdf' },
  volcan: { sky: ['#c2402f', '#dd6a35', '#ee9a48'], floor: ['#9a5647', '#8d4c40'], line: '#f8dcae', post: '#f6efdf' },
  luna: { sky: ['#12112a', '#1d1b42', '#2c2860'], floor: ['#5f5a86', '#565179'], line: '#d1de2f', post: '#f6efdf' },
};
const CLUB = {
  bernabeu: { roof: '#d9b24a', crowd: ['#f6f4ee', '#e4e1d8', '#d9b24a', '#5b3b8a', '#c9c6be', '#f6f4ee', '#3a2a6a'], ads: ['BANANA FOOTBALL', 'HALA MADRID', 'CHAMARTÍN', 'BORMUJOS'], ac: [['#f6f4ee', '#3a2a6a'], ['#d9b24a', INK], ['#3a2a6a', CREAM], ['#f6f4ee', INK]] },
  campnou: { roof: '#a50044', crowd: ['#a50044', '#1d4fa0', '#7a0033', '#163c7a', '#f1bf00', '#a50044', '#1d4fa0'], ads: ['BANANA FOOTBALL', 'VISCA', 'LES CORTS', 'BORMUJOS'], ac: [['#a50044', CREAM], ['#1d4fa0', CREAM], ['#f1bf00', INK], ['#a50044', CREAM]] },
  pizjuan: { roof: '#d8262f', crowd: ['#f6f4ee', '#d8262f', '#e4e1d8', '#a81e26', '#f6f4ee', '#23141f', '#d8262f'], ads: ['BANANA FOOTBALL', 'NERVIÓN', 'SEVILLA', 'BORMUJOS'], ac: [['#d8262f', CREAM], ['#f6f4ee', '#d8262f'], ['#23141f', CREAM], ['#d8262f', CREAM]] },
  metropolitano: { roof: '#cb2a2a', crowd: ['#cb2a2a', '#f6f4ee', '#26357a', '#a51f1f', '#f6f4ee', '#cb2a2a', '#26357a'], ads: ['BANANA FOOTBALL', 'AÚPA ATLETI', 'MADRID', 'BORMUJOS'], ac: [['#cb2a2a', CREAM], ['#26357a', CREAM], ['#f6f4ee', '#cb2a2a'], ['#26357a', CREAM]] },
  anfield: { roof: '#c8102e', crowd: ['#c8102e', '#a50e24', '#f6f4ee', '#c8102e', '#e4e1d8', '#7a0a1c', '#c8102e'], ads: ['BANANA FOOTBALL', 'ANFIELD ROAD', 'LIVERPOOL', 'BORMUJOS'], ac: [['#c8102e', CREAM], ['#f6f4ee', '#c8102e'], ['#7a0a1c', CREAM], ['#c8102e', CREAM]] },
  allianz: { roof: '#dc052d', crowd: ['#dc052d', '#f6f4ee', '#0a4aa3', '#a5041f', '#e4e1d8', '#dc052d', '#f6f4ee'], ads: ['BANANA FOOTBALL', 'MÚNICH', 'MIA SAN MIA', 'BORMUJOS'], ac: [['#dc052d', CREAM], ['#0a4aa3', CREAM], ['#f6f4ee', '#dc052d'], ['#dc052d', CREAM]] },
  sansiro: { roof: '#0b3fa0', crowd: ['#0b3fa0', '#16141c', '#0b3fa0', '#2a5fc0', '#16141c', '#e4e1d8', '#0b3fa0'], ads: ['BANANA FOOTBALL', 'MILANO', 'NERAZZURRI', 'BORMUJOS'], ac: [['#0b3fa0', CREAM], ['#16141c', CREAM], ['#f6f4ee', '#0b3fa0'], ['#0b3fa0', CREAM]] },
  parque: { roof: '#14256b', crowd: ['#14256b', '#d8262f', '#f6f4ee', '#0e1a4f', '#d8262f', '#14256b', '#e4e1d8'], ads: ['BANANA FOOTBALL', 'PARIS', 'ALLEZ PARIS', 'BORMUJOS'], ac: [['#14256b', CREAM], ['#d8262f', CREAM], ['#f6f4ee', '#14256b'], ['#14256b', CREAM]] },
  etihad: { roof: '#6cabdd', crowd: ['#6cabdd', '#f6f4ee', '#1c2c5b', '#8cc2ea', '#6cabdd', '#e4e1d8', '#1c2c5b'], ads: ['BANANA FOOTBALL', 'MANCHESTER', 'CITIZENS', 'BORMUJOS'], ac: [['#6cabdd', INK], ['#1c2c5b', CREAM], ['#f6f4ee', '#1c2c5b'], ['#6cabdd', INK]] },
  oldtrafford: { roof: '#da291c', crowd: ['#da291c', '#16141c', '#f6f4ee', '#a81f15', '#fbe122', '#da291c', '#16141c'], ads: ['BANANA FOOTBALL', 'MANCHESTER', 'RED DEVILS', 'BORMUJOS'], ac: [['#da291c', CREAM], ['#16141c', '#fbe122'], ['#f6f4ee', '#da291c'], ['#da291c', CREAM]] },
  emirates: { roof: '#db0007', crowd: ['#db0007', '#f6f4ee', '#db0007', '#9c0005', '#f6f4ee', '#1d2650', '#db0007'], ads: ['BANANA FOOTBALL', 'LONDON', 'GUNNERS', 'BORMUJOS'], ac: [['#db0007', CREAM], ['#f6f4ee', '#db0007'], ['#1d2650', CREAM], ['#db0007', CREAM]] },
  dortmund: { roof: '#fde100', crowd: ['#fde100', '#16141c', '#fde100', '#e8c900', '#16141c', '#fde100', '#f6f4ee'], ads: ['BANANA FOOTBALL', 'DORTMUND', 'ECHTE LIEBE', 'BORMUJOS'], ac: [['#fde100', INK], ['#16141c', '#fde100'], ['#fde100', INK], ['#16141c', CREAM]] },
  sanmames: { roof: '#d2232a', crowd: ['#d2232a', '#f6f4ee', '#16141c', '#d2232a', '#e4e1d8', '#a51b20', '#f6f4ee'], ads: ['BANANA FOOTBALL', 'BILBAO', 'ATHLETIC', 'BORMUJOS'], ac: [['#d2232a', CREAM], ['#f6f4ee', '#d2232a'], ['#16141c', CREAM], ['#d2232a', CREAM]] },
  mestalla: { roof: '#ef7d1a', crowd: ['#f6f4ee', '#16141c', '#ef7d1a', '#e4e1d8', '#16141c', '#f6f4ee', '#ef7d1a'], ads: ['BANANA FOOTBALL', 'VALÈNCIA', 'AMUNT', 'BORMUJOS'], ac: [['#ef7d1a', INK], ['#16141c', CREAM], ['#f6f4ee', '#16141c'], ['#ef7d1a', INK]] },
};
for (const id in CLUB) LOOK[id] = LOOK.estadio;
LOOK.banana = { sky: ['#1a0d2e', '#24113d', '#30164a'], floor: ['#2b1745', '#22113a'], line: '#f7cf3d', post: '#f7cf3d' };
const seeded = s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296);
export function paintField(id, vw, vh, floor, k) {
  const F = LOOK[id], cv = canvas(vw * k, vh * k), g = cv.getContext('2d'), x0 = -(vw - W) / 2, x1 = x0 + vw, R = seeded(11);
  g.scale(k, k); g.translate(-x0, 0); g.lineJoin = g.lineCap = 'round';
  const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, disc = (x, y, r, c) => { oval(g, x, y, r, r); g.fillStyle = c; g.fill(); }, f = floor;
  // cielo en franjas inclinadas de corte limpio
  rect(x0, 0, vw, vh, F.sky[0]); fill(g, F.sky[1], x0, f - 215, x1, f - 262, x1, f, x0, f); fill(g, F.sky[2], x0, f - 118, x1, f - 160, x1, f, x0, f);
  const stars = n => { for (let i = 0; i < n; i++) { g.globalAlpha = .25 + R() * .6; disc(x0 + R() * vw, R() * f * .7, .6 + R() * 1.1, '#f6efdf'); } g.globalAlpha = 1; };
  const cloud = (x, y, q, c, d) => { fill(g, c, x - 70 * q, y, x - 44 * q, y - 13 * q, x - 20 * q, y - 15 * q, x - 2 * q, y - 29 * q, x + 26 * q, y - 27 * q, x + 40 * q, y - 13 * q, x + 72 * q, y - 9 * q, x + 88 * q, y); fill(g, d, x + 8 * q, y, x + 30 * q, y - 14 * q, x + 26 * q, y - 27 * q, x + 40 * q, y - 13 * q, x + 72 * q, y - 9 * q, x + 88 * q, y); };
  const sign = (t, x, y, size, c, sh, max) => { g.font = `900 ${size}px "Avenir Next Condensed","Roboto Condensed",sans-serif-condensed,"Arial Narrow",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (sh) { g.fillStyle = sh; g.fillText(t, x + 2.5, y + 2.5, max); } g.fillStyle = c; g.fillText(t, x, y, max); };
  const palm = (x, d, q) => { const X = x + d * 36 * q, Y = f - 182 * q; svg(g, `M${x - 9} ${f}Q${x - 2 + d * 8} ${f - 90 * q} ${X - 4} ${Y}L${X + 5} ${Y}Q${x + 12 + d * 10} ${f - 90 * q} ${x + 10} ${f}Z`, '#8a4a3a'); svg(g, `M${x + 2} ${f}Q${x + 7 + d * 9} ${f - 90 * q} ${X + 1} ${Y}L${X + 5} ${Y}Q${x + 12 + d * 10} ${f - 90 * q} ${x + 10} ${f}Z`, '#5a2c40'); for (const [a, l] of [[-3.0, 76], [-2.4, 70], [-1.75, 58], [-1.2, 62], [-.55, 74], [.05, 72]]) { g.save(); g.translate(X, Y); g.rotate(a); g.scale(q, q); svg(g, `M0 0Q${l * .45} -20 ${l} 12Q${l * .5} -2 0 0Z`, a < -1.6 ? '#4f8f4a' : '#2c6a52'); svg(g, `M0 0Q${l * .5} -2 ${l} 12Q${l * .45} 10 0 0Z`, '#1f4a48'); g.restore(); } };
  // caja con su lado en sombra
  const box = (x, y, w, h, a, b, q = .3) => { rect(x, y, w, h, a); rect(x + w * (1 - q), y, w * q, h, b); };
  // montaña facetada: cara de luz y cara de sombra
  const peak = (x, h, w, a, b, snow) => { const y = f - h, m = x + w * .06; fill(g, a, x - w, f, x - w * .55, f - h * .46, x - w * .34, f - h * .55, x, y, x + w * .34, f - h * .62, x + w * .6, f - h * .38, x + w, f); fill(g, b, x, y, x + w * .34, f - h * .62, x + w * .6, f - h * .38, x + w, f, m + w * .12, f, m - w * .06, f - h * .32, m + w * .08, f - h * .55, m - w * .03, f - h * .78); if (snow) { fill(g, snow[0], x, y, x - w * .17, f - h * .775, x - w * .1, f - h * .72, x - w * .05, f - h * .8, m - w * .03, f - h * .74, x + w * .05, f - h * .8); fill(g, snow[1], x, y, m - w * .03, f - h * .78, m + w * .02, f - h * .7, x + w * .11, f - h * .78, x + w * .2, f - h * .77); } };
  if (id === 'barrio') {
    cloud(200, f - 285, 1.1, '#f6fbfa', '#a9cfe0'); cloud(800, f - 310, 1.2, '#f6fbfa', '#a9cfe0');
    for (let x = x0 - 30, i = 0; x < x1; i++) { const w = 80 + R() * 70, h = 92 + R() * 40; rect(x, f - h, w, h, i % 2 ? '#8fb7a0' : '#9cc2ab'); x += w; }
    // casas blancas del pueblo, con zócalo de color y teja
    const trim = ['#e0a63a', '#3a6fa8', '#c2553a', '#4c8f6c'];
    for (let x = x0 - 36, i = 0; x < x1; i++) { const w = 112 + R() * 50, h = 92 + R() * 52, y = f - h - 30, c = trim[i % 4]; if (x < 660 && x + w > 560) { x += 96; continue; } box(x, y, w, h + 30, '#f4eee2', '#c3bccb', .26); fill(g, '#ddd5d6', x, f, x, f - h * .5, x + w * .74, f - h * .22, x + w * .74, f); rect(x, y + 6, w, 4, c); fill(g, '#c9683f', x - 5, y + 1, x + 7, y - 17, x + w - 7, y - 17, x + w + 5, y + 1); fill(g, '#8c3f3c', x + w * .72, y + 1, x + w * .7, y - 17, x + w - 7, y - 17, x + w + 5, y + 1);
      for (let p = 0; p < 3; p++) for (let q = 0; q * 44 < h - 30; q++) { const wx = x + 14 + p * (w - 24) / 3, wy = y + 22 + q * 44; rect(wx - 3, wy - 3, 24, 30, c); rect(wx, wy, 18, 24, '#3f4a68'); fill(g, '#7fb0c4', wx, wy, wx + 18, wy, wx, wy + 20); rect(wx - 5, wy + 25, 28, 3, INK); if (R() > .5) for (let z = 0; z < 4; z++) disc(wx + z * 6, wy + 24, 3.2, z % 2 ? '#d9485a' : '#4c8f4a'); } x += w; }
    // torre de la iglesia
    box(588, f - 226, 46, 200, '#f4eee2', '#b9b1c4', .36); rect(584, f - 178, 54, 5, '#e0a63a'); rect(584, f - 228, 54, 6, '#e0a63a'); svg(g, `M601 ${f - 184}L601 ${f - 206}Q611 ${f - 220} 621 ${f - 206}L621 ${f - 184}Z`, '#3f3a5c'); disc(611, f - 196, 5.5, '#d99a2e'); fill(g, '#3a6fa8', 586, f - 228, 611, f - 278, 611, f - 228); fill(g, '#264a7a', 611, f - 228, 611, f - 278, 636, f - 228); rect(610, f - 292, 2.4, 16, INK); rect(605.5, f - 287, 11, 2.4, INK); disc(611, f - 158, 9, '#e0a63a'); disc(611, f - 158, 7, '#f4eee2');
    rect(x0, f - 56, vw, 56, '#2f74b5'); fill(g, '#24588f', x0, f, x0, f - 20, x1, f - 42, x1, f); rect(x0, f - 60, vw, 5, '#f4eee2'); g.save(); g.transform(1, 0, -.14, 1, (f - 27) * .14, 0); sign('BORMUJOS', 380, f - 27, 40, '#f6efdf', '#1d3f6c'); g.restore();
    g.strokeStyle = '#23141f'; g.globalAlpha = .22; g.lineWidth = .9; g.beginPath(); for (let x = x0 - 160; x < x1; x += 14) { g.moveTo(x, f - 60); g.lineTo(x + 92, f - 152); g.moveTo(x + 92, f - 60); g.lineTo(x, f - 152); } g.stroke(); g.globalAlpha = 1; for (let x = -200; x < x1; x += 200) { rect(x - 2, f - 156, 4, 100, '#2c5c4c'); rect(x - 2, f - 156, 1.5, 100, '#6fa58c'); } rect(x0, f - 155, vw, 2.5, '#2c5c4c');
    for (const x of [120, 880]) { rect(x - 2.5, f - 292, 5, 292, '#4a4560'); rect(x - 24, f - 304, 48, 13, '#2d2a44'); for (const q of [-19, -6, 7]) rect(x + q, f - 302, 11, 9, '#fbf3c8'); }
  }
  const C = CLUB[id];
  if (id === 'estadio' || C) {
    stars(26); fill(g, '#15142f', x0, f - 246, 190, f - 268, 500, f - 274, 810, f - 268, x1, f - 246, x1, f, x0, f); fill(g, C ? C.roof : '#12945a', x0, f - 246, 190, f - 268, 500, f - 274, 810, f - 268, x1, f - 246, x1, f - 238, 810, f - 260, 500, f - 266, 190, f - 260, x0, f - 238);
    for (let x = -300; x < x1; x += 100) fill(g, '#2a2a5c', x, f - 262, x + 6, f - 262, x + 10, f - 180, x + 2, f - 180);
    for (const [x, d] of [[95, 1], [905, -1]]) { g.globalAlpha = .1; fill(g, '#f6efdf', x - 30, f - 318, x + 30, f - 318, x + d * 420, f, x + d * 60, f); g.globalAlpha = .08; fill(g, '#f6efdf', x - 30, f - 318, x + 30, f - 318, x + d * 250, f, x - d * 60, f); g.globalAlpha = 1; fill(g, '#0f0e24', x - 4, f - 310, x + 4, f - 310, x + 6, f - 40, x - 6, f - 40); rect(x - 36, f - 338, 72, 30, '#0f0e24'); for (let i = 0; i < 8; i++) { rect(x - 32 + (i % 4) * 16.5, f - 334 + (i >> 2) * 12, 14, 9.5, '#fbf3c8'); } }
    const ads = C ? C.ads : ['BANANA FOOTBALL', 'BORMUJOS', 'REY MONO', 'VILLAMARÍN', 'PATRÓN', 'CHIPIONA'], ac = C ? C.ac : [['#d1de2f', INK], ['#12945a', CREAM], ['#f6efdf', '#0d6b42'], ['#0d6b42', CREAM], ['#f6efdf', INK], ['#2a8a8c', CREAM]]; rect(x0, f - 46, vw, 46, INK);
    for (let x = x0 - ((x0 % 172 + 172) % 172), i = 0; x < x1; x += 172, i++) { const [a, b] = ac[i % ac.length]; rect(x + 1, f - 41, 170, 35, a); g.globalAlpha = .12; fill(g, INK, x + 120, f - 41, x + 171, f - 41, x + 171, f - 6, x + 96, f - 6); g.globalAlpha = 1; g.font = '900 23px "Avenir Next Condensed","Roboto Condensed",sans-serif-condensed,"Arial Narrow",sans-serif'; g.fillStyle = b; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ads[i % ads.length], x + 86, f - 22, 154); }
  }
  if (id === 'playa') {
    disc(690, f - 158, 62, '#fbe3a0'); disc(690, f - 158, 46, '#fff3cc'); cloud(250, f - 236, 1.1, '#fbd9a0', '#e0644a'); cloud(890, f - 270, .9, '#fbd9a0', '#e0644a');
    rect(x0, f - 118, vw, 118, '#2f7f92'); rect(x0, f - 82, vw, 82, '#3f9aa3'); for (let i = 0; i < 12; i++) { const w = 120 - i * 7; rect(690 - w / 2 + (i % 2 ? 9 : -9), f - 114 + i * 6, w, 2.4, '#fbe3a0'); } for (let i = 0; i < 30; i++) rect(x0 + R() * vw, f - 112 + R() * 66, 16 + R() * 34, 2, i % 3 ? '#5cb4b8' : '#276a80');
    fill(g, CREAM, 418, f - 122, 418, f - 192, 460, f - 128); fill(g, '#cbb8b0', 418, f - 192, 460, f - 128, 440, f - 126); fill(g, '#e64626', 412, f - 122, 412, f - 176, 386, f - 126); fill(g, INK, 380, f - 119, 470, f - 119, 454, f - 106, 394, f - 106);
    fill(g, '#fbe9c4', x0, f - 40, 260, f - 48, 560, f - 34, x1, f - 50, x1, f, x0, f); fill(g, '#f3d79e', x0, f - 32, 260, f - 40, 560, f - 27, x1, f - 41, x1, f, x0, f); fill(g, '#d99a6a', 420, f, 700, f - 24, x1, f - 32, x1, f);
    // el faro
    g.globalAlpha = .28; fill(g, '#fff3cc', 262, f - 312, x1, f - 442, x1, f - 296); fill(g, '#fff3cc', 262, f - 312, x0, f - 360, x0, f - 300); g.globalAlpha = 1;
    for (let x = 88, i = 0; x < 400; i++) { const w = 30 + R() * 20, h = 26 + R() * 24; if (x < 210 || x > 290) { box(x, f - 44 - h, w, h, '#f8efe0', '#c9a9a4', .35); rect(x + 6, f - 38 - h, 6, 9, '#5a4a78'); rect(x + 17, f - 38 - h, 6, 9, '#5a4a78'); } x += w; }
    box(214, f - 104, 96, 62, '#f3dcae', '#b9805f', .34); rect(210, f - 109, 104, 6, '#fbeed0'); for (const x of [226, 244, 262]) rect(x, f - 92, 9, 18, '#6b4a5c'); svg(g, `M256 ${f - 42}L256 ${f - 60}Q262 ${f - 68} 268 ${f - 60}L268 ${f - 42}Z`, '#4a2c44');
    fill(g, '#f3dcae', 245, f - 109, 251, f - 284, 273, f - 284, 279, f - 109); fill(g, '#b9805f', 265, f - 109, 264, f - 284, 273, f - 284, 279, f - 109); for (const y of [150, 195, 240]) rect(256, f - y, 5, 11, '#6b4a5c'); rect(243, f - 290, 38, 7, '#fbeed0'); rect(247, f - 302, 30, 12, '#d9b27c'); rect(253, f - 324, 18, 22, '#fff3cc'); rect(261, f - 324, 2, 22, '#4a2c44'); fill(g, '#8c3f3c', 249, f - 324, 262, f - 340, 275, f - 324); rect(261, f - 350, 2, 12, INK);
    palm(-38, 1, 1.1); palm(872, 1, .95); palm(1050, -1, 1.15);
  }
  if (id === 'nieve') {
    cloud(300, f - 290, 1.2, '#dbe7f2', '#8ea9d2'); const S = ['#f6fafc', '#b8cbe4']; peak(150, 215, 250, '#8b9ac4', '#54568f', S); peak(840, 240, 280, '#8b9ac4', '#54568f', S); peak(480, 178, 230, '#a2b2d4', '#66699f', S);
    fill(g, '#cfdcea', x0, f - 46, 200, f - 62, 520, f - 38, 800, f - 58, x1, f - 40, x1, f, x0, f); fill(g, '#a9bddb', 300, f, 520, f - 38, 800, f - 58, 640, f - 30, 700, f);
    for (let i = 0; i < 19; i++) { const x = x0 + i * vw / 18 + R() * 24 - 12, q = .7 + R() * .75, y = f - 12 - R() * 14; if (Math.abs(x - 500) < 60) continue; rect(x - 3, y - 5, 6, 14, '#4a2f3c'); for (let j = 0; j < 3; j++) { const b = y - j * 24 * q - 3, w = (30 - j * 7) * q, T = y - (j * 24 + 46) * q; fill(g, '#3f7f7a', x - w, b, x + w, b, x, T); fill(g, '#2b4d68', x + w * .1, b, x + w, b, x, T); fill(g, '#f6fafc', x, T, x - w * .5, b - (b - T) * .5, x - w * .18, b - (b - T) * .56, x + w * .04, b - (b - T) * .46); fill(g, '#b8cbe4', x, T, x + w * .04, b - (b - T) * .46, x + w * .3, b - (b - T) * .58, x + w * .46, b - (b - T) * .5); } }
    const cab = 500; fill(g, '#8a4a3a', cab - 42, f - 4, cab - 42, f - 40, cab + 8, f - 40, cab + 8, f - 4); fill(g, '#5a2c40', cab + 8, f - 4, cab + 8, f - 40, cab + 42, f - 40, cab + 42, f - 4); fill(g, '#f6fafc', cab - 54, f - 38, cab - 24, f - 72, cab + 26, f - 72, cab + 8, f - 38); fill(g, '#a9bddb', cab + 8, f - 38, cab + 26, f - 72, cab + 54, f - 38); rect(cab - 28, f - 30, 16, 14, '#fbe08a'); rect(cab + 18, f - 30, 13, 26, '#2f1a30');
    // telesilla
    const yy = x => f - 268 + (x - 500) * .1; g.strokeStyle = '#3a3358'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, yy(x0)); g.lineTo(x1, yy(x1)); g.stroke(); for (const x of [300, 720]) { box(x - 4, yy(x), 8, f - 40 - yy(x), '#54508a', '#3a3358', .4); rect(x - 20, yy(x) - 4, 40, 6, '#3a3358'); } for (let x = -70, i = 0; x < x1; x += 116, i++) { const y = yy(x); svg(g, `M${x} ${y}L${x} ${y + 20}M${x - 13} ${y + 20}L${x - 13} ${y + 36}L${x + 13} ${y + 36}M${x - 13} ${y + 20}L${x + 13} ${y + 20}`, null, 2.4, '#3a3358'); rect(x - 13, y + 32, 27, 5, i % 2 ? '#e64626' : '#eda32c'); }
  }
  if (id === 'azotea') {
    stars(46); disc(690, f - 292, 34, '#f6dfc0'); g.save(); oval(g, 690, f - 292, 34, 34); g.clip(); disc(704, f - 283, 34, '#e6b898'); g.restore();
    for (let x = x0 - 30; x < x1;) { const w = 44 + R() * 50, h = 74 + R() * 60; box(x, f - 60 - h, w, h, '#6b3478', '#532a68', .36); x += w; }
    // la Giralda
    box(822, f - 262, 50, 204, '#e0925a', '#8f4658', .38); for (const y of [104, 150, 196]) { rect(838, f - y, 7, 18, '#4a2348'); rect(847, f - y, 7, 18, '#4a2348'); rect(828, f - y - 6, 5, 28, '#f0b070'); rect(860, f - y - 6, 5, 28, '#a85a60'); } rect(817, f - 267, 60, 6, '#f6c890'); box(824, f - 292, 46, 26, '#f0a868', '#9c5060', .38); for (const x of [830, 842, 854]) svg(g, `M${x} ${f - 267}L${x} ${f - 280}Q${x + 4} ${f - 287} ${x + 8} ${f - 280}L${x + 8} ${f - 267}Z`, '#4a2348'); box(832, f - 312, 30, 20, '#f0a868', '#9c5060', .38); box(838, f - 328, 18, 16, '#f0a868', '#9c5060', .38); fill(g, '#f6c890', 837, f - 328, 847, f - 338, 857, f - 328); rect(846, f - 352, 2.4, 15, '#f6dfa0'); fill(g, '#f6dfa0', 848, f - 350, 856, f - 345, 848, f - 341);
    // casas de Triana a la orilla
    const tc = [['#e0684e', '#9a3f54'], ['#eda84a', '#a8604a'], ['#f0dcc0', '#a98a9c'], ['#4f9a9a', '#355f80'], ['#d9869a', '#8f4a78']]; for (let x = 716, i = 0; x < x1; i++) { const w = 38 + R() * 22, h = 44 + R() * 34, [a, b] = tc[i % 5]; box(x, f - 60 - h, w, h, a, b, .34); for (let p = 6; p < w - 10; p += 13) for (let q = 9; q < h - 12; q += 18) rect(x + p, f - 60 - h + q, 7, 10, R() > .4 ? '#fbe08a' : '#4a2348'); x += w; }
    // río y puente
    rect(x0, f - 62, vw, 30, '#3a2a68'); for (let i = 0; i < 34; i++) rect(x0 + R() * vw, f - 60 + R() * 24, 14 + R() * 30, 2, i % 3 ? '#6b4a8c' : '#f0a868');
    const dk = f - 112; for (const x of [-190, 100, 390, 680]) { box(x - 15, dk, 30, 66, '#d9a890', '#8a5a78', .4); rect(x - 19, f - 50, 38, 8, '#6b4468'); }
    for (const c of [-45, 245, 535]) { svg(g, `M${c - 130} ${f - 56}Q${c} ${dk - 26} ${c + 130} ${f - 56}`, null, 8, '#2c1b4a'); svg(g, `M${c - 130} ${f - 58}Q${c} ${dk - 28} ${c + 130} ${f - 58}`, null, 3, '#a98ad6'); for (const m of [-1, 1]) for (const [q, r] of [[108, 16], [79, 10.5], [58, 7], [43, 4.5]]) { oval(g, c + m * q, dk + 5 + r, r, r); g.lineWidth = 3.4; g.strokeStyle = '#2c1b4a'; g.stroke(); oval(g, c + m * q, dk + 4 + r, r, r); g.lineWidth = 1.4; g.strokeStyle = '#a98ad6'; g.stroke(); } }
    rect(x0, dk - 3, 700 - x0, 8, '#2c1b4a'); rect(x0, dk - 5, 700 - x0, 3, '#f0a868'); for (let x = -170; x < 700; x += 97) { rect(x, dk - 32, 2.4, 28, '#2c1b4a'); disc(x + 1, dk - 34, 4.5, '#fbe08a'); }
    rect(x0, f - 34, vw, 34, '#6f6796'); fill(g, '#544d7a', x0, f, x0, f - 8, x1, f - 26, x1, f); rect(x0, f - 38, vw, 5, '#9a90bc'); for (let i = 0, x = x0 + 8; x < x1; x += 52, i++) { rect(x, f - 27, 34, 18, '#f0e6d8'); fill(g, '#3a6fc0', x + 17, f - 25, x + 31, f - 18, x + 17, f - 11, x + 3, f - 18); fill(g, '#eda32c', x + 17, f - 22, x + 24, f - 18, x + 17, f - 14, x + 10, f - 18); }
  }
  if (id === 'desierto') {
    cloud(150, f - 300, 1.1, '#f6fbfa', '#93c0d6'); cloud(890, f - 318, 1, '#f6fbfa', '#93c0d6');
    // noria
    const nx = 842, ny = f - 178; g.strokeStyle = '#6a5a94'; g.lineWidth = 3; for (const r of [92, 80]) { oval(g, nx, ny, r, r); g.stroke(); } g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; g.moveTo(nx, ny); g.lineTo(nx + Math.cos(a) * 92, ny + Math.sin(a) * 92); } g.stroke(); svg(g, `M${nx} ${ny}L${nx - 42} ${f - 40}M${nx} ${ny}L${nx + 42} ${f - 40}`, null, 6, '#4b3f76'); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, x = nx + Math.cos(a) * 92, y = ny + Math.sin(a) * 92, c = ['#e64626', '#eda32c', '#2a8a8c'][i % 3]; fill(g, c, x - 9, y, x + 9, y, x + 7, y + 13, x - 7, y + 13); fill(g, mix(c, INK, .35), x + 2, y, x + 9, y, x + 7, y + 13, x + 2, y + 13); } disc(nx, ny, 8, '#eda32c');
    // casetas
    for (let x = x0 - 40, i = 0; x < x1; x += 104, i++) { const c = i % 2 ? '#d9402f' : '#2f8a56', y = f - 92; rect(x + 3, y, 98, 92, '#5a3040'); rect(x + 3, y, 98, 6, '#3f2036'); for (let p = 0; p < 8; p++) { const a = p % 2 ? '#f6efdf' : c, X = x + p * 13; fill(g, p > 4 ? mix(a, '#4b2f6e', .28) : a, X, y, X + 13, y, x + 52, y - 40); rect(X, y, 13, 10, p > 4 ? mix(a, '#4b2f6e', .28) : a); if (p < 2 || p > 5) rect(X, y + 10, 13, 82, p > 4 ? mix(a, '#4b2f6e', .28) : a); } disc(x + 52, y - 42, 4, '#eda32c'); rect(x + 30, f - 34, 44, 4, '#c98a4a'); rect(x + 34, f - 30, 4, 30, '#8a5a3c'); rect(x + 66, f - 30, 4, 30, '#8a5a3c'); }
    // portada: tres arcos y dos torres
    const px0 = 500, W1 = '#f8efdc', S1 = '#c0a9b8', R1 = '#d9402f'; for (const [dx, w, h] of [[-128, 74, 128], [128, 74, 128], [0, 104, 172]]) { const x = px0 + dx; box(x - w / 2, f - h, w, h, W1, S1, .2); svg(g, `M${x - w * .31} ${f}L${x - w * .31} ${f - h * .5}A${w * .31} ${w * .31} 0 0 1 ${x + w * .31} ${f - h * .5}L${x + w * .31} ${f}Z`, '#9fd0e0'); svg(g, `M${x - w * .31} ${f}L${x - w * .31} ${f - h * .5}A${w * .31} ${w * .31} 0 0 1 ${x + w * .31} ${f - h * .5}L${x + w * .31} ${f}`, null, 6, R1); svg(g, `M${x - w * .31} ${f}L${x - w * .31} ${f - h * .5}A${w * .31} ${w * .31} 0 0 1 ${x + w * .31} ${f - h * .5}L${x + w * .31} ${f}`, null, 2, '#eda32c'); rect(x - w / 2 - 3, f - h - 5, w + 6, 7, '#eda32c'); fill(g, '#2f6fa8', x - w / 2, f - h - 5, x, f - h - w * .36, x, f - h - 5); fill(g, '#234f80', x, f - h - w * .36, x + w / 2, f - h - 5, x, f - h - 5); disc(x, f - h - w * .36, 4, '#eda32c'); }
    for (const x of [434, 566]) { box(x - 15, f - 214, 30, 214, W1, S1, .36); for (let y = 24; y < 200; y += 34) { rect(x - 15, f - y, 19, 5, R1); rect(x + 4, f - y, 11, 5, '#962c3c'); } rect(x - 18, f - 218, 36, 6, '#eda32c'); fill(g, '#2f8a56', x - 15, f - 218, x, f - 258, x, f - 218); fill(g, '#1f5f48', x, f - 258, x + 15, f - 218, x, f - 218); rect(x - 1, f - 278, 2, 22, INK); fill(g, R1, x + 1, f - 278, x + 18, f - 272, x + 1, f - 266); }
    sign('FERIA', 500, f - 152, 25, '#d9402f');
    // farolillos
    for (const [a, b, y, sag] of [[x0, 430, f - 226, 34], [570, x1, f - 226, 34], [x0, 250, f - 170, 22], [720, x1, f - 170, 22]]) { svg(g, `M${a} ${y}Q${(a + b) / 2} ${y + sag * 2} ${b} ${y}`, null, 1.3, '#4a3a5c'); const n = Math.round((b - a) / 34); for (let i = 1; i < n; i++) { const u = i / n, x = a + (b - a) * u, Y = y + sag * 4 * u * (1 - u), c = ['#e64626', '#f6efdf', '#2f8a56', '#eda32c'][i % 4]; oval(g, x, Y + 8, 7.5, 8); g.fillStyle = c; g.fill(); g.beginPath(); g.ellipse(x, Y + 8, 7.5, 8, 0, -1.2, 1.5); g.fillStyle = mix(c, '#4b2f6e', .35); g.fill(); rect(x - 3, Y - 1, 6, 2, INK); } }
  }
  if (id === 'volcan') {
    disc(270, f - 262, 70, '#f6b85a'); disc(270, f - 262, 54, '#fbdc94'); disc(270, f - 262, 40, '#fff3cc');
    for (let x = x0 - 30, i = 0; x < x1; i++) { const w = 50 + R() * 54, h = 80 + R() * 56; box(x, f - 40 - h, w, h, '#c9583c', '#a43f3c', .36); for (let p = 8; p < w - 10; p += 15) for (let q = 12; q < h - 10; q += 20) rect(x + p, f - 40 - h + q, 7, 10, '#8a3040'); x += w + 1; }
    // Torre del Oro
    const T = (x, y, w, h) => { rect(x - w / 2, y, w, h, '#efc27a'); rect(x - w / 2, y, w * .2, h, '#f9dca0'); rect(x + w * .1, y, w * .4, h, '#c07a4a'); rect(x + w * .3, y, w * .2, h, '#8a4648'); }, crown = (x, y, w, n) => { for (let i = 0; i < n; i++) { const X = x - w / 2 + i * w / n, c = i / n < .6 ? '#f6d08c' : '#a85a4a'; rect(X, y - 9, w / n * .62, 10, c); fill(g, c, X, y - 9, X + w / n * .31, y - 15, X + w / n * .62, y - 9); } };
    T(560, f - 186, 116, 160); crown(560, f - 186, 122, 11); rect(499, f - 188, 122, 6, '#f9dca0'); rect(499, f - 112, 122, 4, '#d99a5c'); for (const x of [516, 538, 566, 592]) { rect(x, f - 162, 8, 26, '#5a2c40'); rect(x, f - 92, 8, 18, '#5a2c40'); } T(560, f - 252, 60, 62); crown(560, f - 252, 64, 7); rect(528, f - 254, 64, 5, '#f9dca0'); for (const x of [540, 556, 574]) svg(g, `M${x} ${f - 204}L${x} ${f - 230}Q${x + 4} ${f - 238} ${x + 8} ${f - 230}L${x + 8} ${f - 204}Z`, '#5a2c40'); T(560, f - 288, 26, 34); svg(g, `M545 ${f - 288}Q560 ${f - 318} 575 ${f - 288}Z`, '#f2c04a'); svg(g, `M562 ${f - 303}Q572 ${f - 299} 575 ${f - 288}L562 ${f - 288}Z`, '#a8602e'); rect(559, f - 318, 2.4, 14, INK);
    palm(60, 1, .82); palm(410, -1, .68); palm(800, 1, .8); palm(980, -1, 1);
    // termómetro de la calle
    rect(704, f - 128, 6, 100, '#3a2438'); rect(672, f - 172, 70, 46, '#2a1a30'); rect(676, f - 168, 62, 38, '#120c1c'); sign('45°C', 707, f - 148, 27, '#ff8a3c', null, 56);
    rect(x0, f - 34, vw, 34, '#d98a5a'); fill(g, '#a85a4c', x0, f, x0, f - 8, x1, f - 26, x1, f); rect(x0, f - 38, vw, 5, '#f3c48a');
  }
  if (id === 'luna') {
    stars(120); disc(820, f - 300, 30, '#f3ecd8'); g.save(); oval(g, 820, f - 300, 30, 30); g.clip(); disc(836, f - 292, 30, '#b9a9c8'); g.restore();
    for (let x = x0 - 30; x < x1;) { const w = 60 + R() * 70, h = 44 + R() * 40; box(x, f - 34 - h, w, h, '#393470', '#2a265a', .36); for (let p = 8; p < w - 9; p += 14) for (let q = 9; q < h - 9; q += 15) if (R() > .62) rect(x + p, f - 34 - h + q, 7, 6, R() > .3 ? '#f6c66a' : '#6bb8c8'); x += w + 2; }
    // puente del Alamillo
    g.strokeStyle = '#b9b0dc'; g.globalAlpha = .75; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i < 13; i++) { const u = .16 + i / 13 * .8; g.moveTo(556 - 96 * u, f - 58 - 234 * u); g.lineTo(610 + i * 21, f - 58); } g.stroke(); g.globalAlpha = 1; fill(g, '#f3eefa', 548, f - 52, 574, f - 52, 470, f - 300, 456, f - 296); fill(g, '#8f86b8', 562, f - 52, 580, f - 52, 470, f - 300, 465, f - 299); rect(520, f - 60, 380, 7, '#f3eefa'); rect(520, f - 54, 380, 4, '#6f679c');
    // Torre Sevilla
    svg(g, `M938 ${f - 34}L944 ${f - 288}Q970 ${f - 304} 996 ${f - 288}L1002 ${f - 34}Z`, '#a8604f'); svg(g, `M976 ${f - 34}L978 ${f - 299}Q990 ${f - 296} 996 ${f - 288}L1002 ${f - 34}Z`, '#5f3558'); for (let y = 52; y < 280; y += 13) { rect(942, f - y, 56, 3, '#3a2348'); if (R() > .4) rect(948 + R() * 30, f - y - 7, 10, 5, '#f6c66a'); }
    // el cohete de la Expo, despegando
    const K = 262; for (const m of [-1, 1]) { box(K + m * 26 - 9, f - 176, 18, 118, '#f3eefa', '#8f86b8', .42); fill(g, '#e64626', K + m * 26 - 9, f - 176, K + m * 26, f - 204, K + m * 26 + 9, f - 176); } box(K - 17, f - 264, 34, 208, '#ffffff', '#9a90c4', .42); svg(g, `M${K - 17} ${f - 264}Q${K - 15} ${f - 304} ${K} ${f - 322}Q${K + 15} ${f - 304} ${K + 17} ${f - 264}Z`, '#ffffff'); svg(g, `M${K + 3} ${f - 264}Q${K + 5} ${f - 304} ${K} ${f - 322}Q${K + 15} ${f - 304} ${K + 17} ${f - 264}Z`, '#9a90c4'); rect(K - 17, f - 254, 34, 7, '#3a4fa8'); rect(K - 17, f - 172, 34, 7, '#e64626'); g.save(); g.translate(K - 3, f - 212); g.rotate(-Math.PI / 2); sign('EXPO 92', 0, 0, 17, '#2c2860'); g.restore();
    for (const [x, w, h] of [[K - 26, 13, 40], [K, 21, 56], [K + 26, 13, 40]]) { fill(g, '#e64626', x - w * .7, f - 57, x + w * .7, f - 57, x + w * .3, f - 57 + h * .5, x, f - 57 + h, x - w * .4, f - 57 + h * .55); fill(g, '#f6c66a', x - w * .4, f - 57, x + w * .4, f - 57, x, f - 57 + h * .66); }
    for (const [x, y, r] of [[-86, 12, 20], [-58, 20, 23], [-28, 12, 18], [30, 12, 19], [60, 20, 24], [90, 12, 19]]) { disc(K + x, f - y, r, '#8a82b4'); disc(K + x - 4, f - y - 4, r * .78, '#cfc8e4'); }
    rect(x0, f - 12, vw, 12, '#4b4672'); rect(x0, f - 14, vw, 3, '#8f86b8');
  }
  if (id === 'banana') {
    // pared de paneles, techo con focos y altavoces
    for (let x = x0 - 20, i = 0; x < x1; x += 62, i++) { rect(x, f - 330, 58, 330, i % 2 ? '#2a1442' : '#26123c'); rect(x + 46, f - 330, 12, 330, '#1c0c30'); }
    rect(x0, 0, vw, Math.max(20, f - 338), '#0f0720'); rect(x0, f - 340, vw, 6, '#4a2a6c'); for (let x = x0 + 30; x < x1; x += 90) { rect(x - 2, f - 336, 4, 12, '#0f0720'); fill(g, '#3d2a5c', x - 9, f - 326, x + 9, f - 326, x + 13, f - 308, x - 13, f - 308); rect(x - 13, f - 309, 26, 4, ['#ff4fa3', '#3fd6e0', '#f7cf3d'][Math.abs(Math.round(x / 90)) % 3]); }
    // neón: halo, tubo de color y núcleo claro
    const neon = (draw, c, wd) => { g.save(); g.shadowColor = c; g.shadowBlur = 26 * k; draw(wd * 1.5, c); g.shadowBlur = 11 * k; draw(wd, c); g.shadowBlur = 0; draw(wd * .38, mix(c, '#ffffff', .82)); g.restore(); };
    const tube = d => (wd, c) => svg(g, d, null, wd, c), word = (t, x, y, s) => (wd, c) => { g.font = `900 ${s}px "Avenir Next Condensed","Roboto Condensed",sans-serif-condensed,"Arial Narrow",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = wd; g.strokeStyle = c; g.strokeText(t, x, y, 336); };
    g.globalAlpha = .16; oval(g, 500, f - 226, 300, 86); g.fillStyle = '#f7cf3d'; g.fill(); oval(g, 500, f - 226, 220, 62); g.fill(); g.globalAlpha = 1;
    rect(318, f - 282, 364, 112, '#150a26'); g.fillStyle = '#4a2a6c'; for (const x of [330, 670]) for (const y of [272, 180]) { oval(g, x, f - y, 3, 3); g.fill(); }
    g.save(); g.letterSpacing = '7px'; neon(word('BANANA', 503, f - 223, 96), '#ffd02e', 5.4); g.restore();
    neon(tube(`M322 ${f - 288}L678 ${f - 288}Q688 ${f - 288} 688 ${f - 278}L688 ${f - 174}Q688 ${f - 164} 678 ${f - 164}L322 ${f - 164}Q312 ${f - 164} 312 ${f - 174}L312 ${f - 278}Q312 ${f - 288} 322 ${f - 288}Z`), '#ff4fa3', 3.6);
    for (const s of [0, 1]) { const X = v => s ? 1000 - v : v; neon(tube(`M${X(196)} ${f - 280}Q${X(176)} ${f - 196} ${X(262)} ${f - 176}Q${X(272)} ${f - 178} ${X(268)} ${f - 188}Q${X(214)} ${f - 212} ${X(218)} ${f - 276}L${X(214)} ${f - 292}L${X(204)} ${f - 292}Z`), '#7be04a', 4); }
    // barra con botellas a los lados y cabina en el centro
    for (const X of [70, 780]) { for (const y of [140, 104]) { rect(X, f - y, 150, 4, '#6b3f94'); for (let i = 0; i < 11; i++) { const c = ['#ff4fa3', '#3fd6e0', '#f7cf3d', '#7be04a', '#f08a3c'][R() * 5 | 0], h = 14 + R() * 9, x = X + 6 + i * 13; rect(x, f - y - h, 7, h, c); rect(x + 4, f - y - h, 3, h, mix(c, INK, .45)); rect(x + 2, f - y - h - 6, 3, 6, c); } } }
    for (const X of [262, 676]) { rect(X, f - 154, 62, 154, '#120921'); rect(X + 44, f - 154, 18, 154, '#0a0516'); for (const [y, r] of [[122, 21], [66, 25], [22, 14]]) { disc(X + 28, f - y, r, '#4a2a6c'); disc(X + 28, f - y, r * .82, '#1f1036'); disc(X + 28, f - y, r * .36, '#ff4fa3'); disc(X + 31, f - y + 2, r * .28, '#8f2a78'); } }
    fill(g, '#1a0c2e', 392, f - 104, 608, f - 104, 624, f - 20, 376, f - 20); fill(g, '#110720', 540, f - 104, 608, f - 104, 624, f - 20, 560, f - 20); rect(384, f - 110, 232, 8, '#6b3f94'); for (const x of [430, 570]) { oval(g, x, f - 112, 28, 6); g.fillStyle = '#0a0516'; g.fill(); oval(g, x, f - 113, 9, 2); g.fillStyle = '#ff4fa3'; g.fill(); } rect(478, f - 120, 44, 11, '#2e1a4c'); for (let i = 0; i < 5; i++) rect(482 + i * 8, f - 117, 4, 5, i % 2 ? '#3fd6e0' : '#f7cf3d');
    // DJ con cascos
    fill(g, '#ff4fa3', 478, f - 114, 482, f - 140, 518, f - 140, 522, f - 114); fill(g, '#9a2c78', 504, f - 114, 502, f - 140, 518, f - 140, 522, f - 114); oval(g, 500, f - 152, 11, 14); g.fillStyle = '#c98a68'; g.fill(); g.beginPath(); g.ellipse(500, f - 152, 11, 14, 0, -1.3, 1.4); g.fillStyle = '#7a4458'; g.fill(); svg(g, `M489 ${f - 155}Q489 ${f - 170} 500 ${f - 170}Q511 ${f - 170} 511 ${f - 155}Z`, INK); svg(g, `M487 ${f - 151}Q487 ${f - 174} 500 ${f - 174}Q513 ${f - 174} 513 ${f - 151}`, null, 3, '#3fd6e0'); rect(484, f - 156, 6, 12, '#3fd6e0'); rect(510, f - 156, 6, 12, '#2a8a9c');
    neon(tube(`M396 ${f - 92}L604 ${f - 92}M390 ${f - 32}L610 ${f - 32}`), '#3fd6e0', 3);
  }
  // suelo: franjas en perspectiva, líneas y una sombra dura al frente
  rect(x0, f, vw, vh - f, F.floor[0]); const px = (x, y) => x + (x - 500) * (y - f) / 330;
  for (let x = -480; x < x1 + 100; x += 160) fill(g, F.floor[1], x, f, x + 80, f, px(x + 80, vh), vh, px(x, vh), vh);
  if (id === 'banana') for (let x = -480, i = 0; x < x1 + 100; x += 80, i++) for (let j = 0; j < 4; j++) if ((i * 7 + j * 3) % 5 < 2) { const y0 = f + (vh - f) * (j / 4) ** 1.3, y1 = f + (vh - f) * ((j + 1) / 4) ** 1.3; g.globalAlpha = .34; fill(g, DISCO[(i + j * 2) % 4], px(x, y0), y0, px(x + 80, y0), y0, px(x + 80, y1), y1, px(x, y1), y1); g.globalAlpha = 1; }
  g.strokeStyle = F.line; g.lineWidth = 3.4; g.beginPath(); g.moveTo(x0, f + 8); g.lineTo(x1, f + 8); g.moveTo(500, f + 8); g.lineTo(500, vh); g.stroke(); g.beginPath(); g.ellipse(500, f + 60, 128, 29, 0, 0, TAU); g.stroke(); oval(g, 500, f + 60, 6, 3); g.fillStyle = F.line; g.fill();
  for (const s of [0, 1]) { const X = v => s ? 1000 - v : v; g.beginPath(); g.moveTo(X(150), f + 8); g.lineTo(X(px(150, f + 70)), f + 70); g.lineTo(X(-200), f + 70); g.stroke(); }
  g.globalAlpha = .2; fill(g, '#2a1440', x0, vh, x0, f + 74, x1, f + 46, x1, vh); g.globalAlpha = 1;
  return cv;
}
// Discoteca: gente bailando, bola de espejos y focos. Todo se mueve despacio, sin destellos
const DISCO = ['#ff4fa3', '#3fd6e0', '#f7cf3d', '#9a5cf0'];
let dancers = null;
export function drawDisco(g, x0, vw, floor, t, joy, fx = true) {
  const f = floor, by = f - 236;
  if (fx) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const x = 60 + i * 176, a = Math.sin(t * .7 + i * 1.9) * .55, L = f - 20 - (f - 306); g.globalAlpha = .15; g.fillStyle = DISCO[i % 4]; poly(g, x - 6, f - 306, x + 6, f - 306, x + Math.tan(a) * L + 54, f, x + Math.tan(a) * L - 54, f); g.fill(); }
    g.globalAlpha = .3; for (let i = 0; i < 34; i++) { const x = x0 + (i * 97.3 + t * 26) % vw, y = f - 34 - (i * 61.7) % 250; oval(g, x, y, 5, 3, .3); g.fillStyle = DISCO[i % 4]; g.fill(); } g.restore(); }
  // bolas de espejos
  for (const bx of [122, 878]) {  g.fillStyle = '#6b3f94'; g.fillRect(bx - 1, by - 90, 2, 74); g.save(); oval(g, bx, by, 18, 18); g.fillStyle = '#cfc8e4'; g.fill(); g.clip(); for (let r = -3; r < 3; r++) for (let c = -4; c < 5; c++) { const q = ((c + t * .8 + r * .5) % 9 + 13.5) % 9 - 4.5; g.fillStyle = ['#f6efdf', '#8a78b8', '#3fd6e0', '#5a4a88', '#ff4fa3', '#b9b0dc'][((r * 5 + c * 3) % 6 + 6) % 6]; g.fillRect(bx + Math.sin(q / 4.5 * 1.4) * 18 - 3, by + r * 6, 5.4, 5.2); } g.restore(); }
  if (!dancers) { const R = seeded(9); dancers = [0, 1].map(n => { const c = canvas(1200, 150), q = c.getContext('2d'); q.scale(2.5, 2.5); q.lineCap = 'round'; for (let x = 12; x < 470; x += 24) { const X = x + R() * 6, s = .85 + R() * .3, cc = n ? '#1a0b2e' : '#3a1c5c', rim = DISCO[R() * 4 | 0]; q.save(); q.translate(X, 60); q.scale(s, s); const up = R() > .45; for (const [ox, col] of [[-1.3, rim], [0, cc]]) { q.fillStyle = q.strokeStyle = col; q.beginPath(); q.moveTo(-9 + ox, 0); q.lineTo(-8 + ox, -20); q.lineTo(8 + ox, -20); q.lineTo(9 + ox, 0); q.fill(); q.beginPath(); q.ellipse(ox, -28, 5.6, 7, 0, 0, TAU); q.fill(); q.lineWidth = 4; q.beginPath(); q.moveTo(-7 + ox, -17); q.lineTo((up ? -12 : -13) + ox, up ? -32 : -6); q.moveTo(7 + ox, -17); q.lineTo((up ? 11 : 13) + ox, up && R() > .3 ? -36 : -8); q.stroke(); } q.restore(); } return c; }); }
  const v = joy ? 9 : 4.2; for (const n of [0, 1]) for (let x = x0 - 30 + n * 14, i = 0; x < x0 + vw; x += 456, i++) g.drawImage(dancers[n], x, f - 66 + n * 13 - Math.abs(Math.sin(t * v + n * 1.4 + i)) * (joy ? 9 : 3.5), 480, 60);
}
// Lo que se mueve en el fondo de cada campo
export function drawLive(g, id, x0, vw, floor, t, joy, fx) { if (id === 'estadio' || CLUB[id]) drawCrowd(g, x0, vw, floor, t, joy, CLUB[id]?.crowd); if (id === 'banana') drawDisco(g, x0, vw, floor - 8, t, joy, fx); }
// Grada: filas de público en tonos apagados, casi quietas salvo cuando hay gol
let crowd = null, small = null; const crowds = {};
export function drawCrowd(g, x0, vw, floor, t, joy, pal) {
  const ck = pal ? pal.join() : 'x'; if (crowd?.ck !== ck) { crowd = crowds[ck]; if (small) small.key = ''; }
  if (!crowd) { crowd = crowds[ck] = canvas(960, 84); crowd.ck = ck; const q = crowd.getContext('2d'), R = seeded(5), cs = pal || ['#157a4c', '#0f5f42', '#b9bdb4', '#1b8a58', '#a9b2ae', '#0d4a3c', '#2f6a58'], sk = ['#c08a70', '#94614e', '#6b4340', '#cf9e80']; q.scale(3, 3); for (let x = 4; x < 320; x += 10.65) { const c = cs[R() * 7 | 0], s = sk[R() * 4 | 0], y = R() * 2; q.fillStyle = c; q.beginPath(); q.moveTo(x - 5.2, 28); q.lineTo(x - 4.4, 13 + y); q.lineTo(x + 4.4, 13 + y); q.lineTo(x + 5.2, 28); q.fill(); q.fillStyle = mix(c, INK, .4); q.fillRect(x + 1.5, 13 + y, 3.2, 15); q.fillStyle = s; q.beginPath(); q.ellipse(x, 8 + y, 3.5, 4.4, 0, 0, TAU); q.fill(); q.fillStyle = mix(s, INK, .4); q.beginPath(); q.ellipse(x, 8 + y, 3.5, 4.4, 0, -1.4, 1.4); q.fill(); q.fillStyle = ['#2a1a20', '#3f2a22', '#1a1218'][R() * 3 | 0]; q.beginPath(); q.ellipse(x, 6 + y, 3.7, 3.2, 0, Math.PI, 0); q.fill(); } }
  const m = g.getTransform(), k = Math.hypot(m.a, m.b), key = k + '/' + vw;
  if (small?.key !== key) { small = canvas((vw + 10) * k, 32 * k); small.key = key; const q = small.getContext('2d'); q.scale(k, k); q.imageSmoothingQuality = 'high'; q.fillStyle = '#1f1e47'; q.fillRect(0, 26, vw + 10, 6); for (let x = -8; x < vw + 10; x += 319.5) q.drawImage(crowd, x, 0, 320, 28); }
  for (let r = 0; r < 7; r++) { const y = floor - 238 + r * 25 - Math.abs(Math.sin(t * (joy ? 8 : 1.5) + r * 1.7)) * (joy ? 7 : 1); g.drawImage(small, x0 - 10 + (r % 2) * 5, y, small.width / k, small.height / k); }
  g.globalAlpha = .34; fill(g, '#12102c', x0 + vw * .58, floor - 246, x0 + vw, floor - 246, x0 + vw, floor - 54, x0 + vw * .72, floor - 54); g.globalAlpha = 1;
}
// Portería vista de lado: poste y larguero como tubos, poste de atrás para dar fondo y red de rombos
export function drawGoal(g, s, floor, H, id, front) {
  const F = LOOK[id], f = floor, P = F.post, D = mix(P, '#3b2060', .45), L = mix(P, '#ffffff', .5), T = f - H, B = -12, BT = T - 16;
  g.save(); if (s) { g.translate(W, 0); g.scale(-1, 1); } g.lineCap = g.lineJoin = 'round';
  const tube = (pts, w, c) => { g.beginPath(); g.moveTo(...pts[0]); for (const q of pts.slice(1)) g.lineTo(...q); g.lineWidth = w + 3.4; g.strokeStyle = INK; g.stroke(); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
  if (!front) {
    const side = [[B, BT], [GOAL_W, T], [GOAL_W, f], [B - 3, f]];
    g.save(); g.beginPath(); g.moveTo(...side[0]); for (const q of side.slice(1)) g.lineTo(...q); g.closePath();
    const q = g.createLinearGradient(B, 0, GOAL_W, 0); q.addColorStop(0, '#16112b80'); q.addColorStop(1, '#16112b26'); g.fillStyle = q; g.fill(); g.fillStyle = '#ffffff12'; g.fill(); g.clip();
    // red de rombos, un poco caída hacia el fondo
    const dark = ['nieve', 'playa', 'barrio', 'desierto', 'volcan'].includes(id), net = dark ? '#3a2f56' : '#f6efdf';
    g.strokeStyle = net; g.globalAlpha = dark ? .7 : .6; g.lineWidth = 1.8; g.beginPath();
    for (let x = B - H; x < GOAL_W + 20; x += 13) { g.moveTo(x, f); g.quadraticCurveTo(x + H * .3 + 6, f - H * .5, x + H * .62, BT - 4); g.moveTo(x + H * .62, f); g.quadraticCurveTo(x + H * .32 - 6, f - H * .5, x, BT - 4); }
    g.stroke(); g.globalAlpha = 1; g.restore();
    tube([[B - 3, f + 2], [B, BT]], 6, D); tube([[B - 3, f + 1], [GOAL_W, f + 1]], 4.6, D);   // poste de atrás y barra del suelo
    g.restore(); return;
  }
  // larguero y poste de delante: tubo con sombra a un lado y brillo al otro
  tube([[B, BT], [GOAL_W, T], [GOAL_W, f + 3]], 11, P);
  g.beginPath(); g.moveTo(B + 4, BT + 1.2); g.lineTo(GOAL_W - 3, T + 1.4); g.lineWidth = 2.4; g.strokeStyle = D; g.stroke();
  g.beginPath(); g.moveTo(GOAL_W - 2.6, T + 7); g.lineTo(GOAL_W - 2.6, f); g.moveTo(B + 3, BT - 2.6); g.lineTo(GOAL_W - 6, T - 2.4); g.lineWidth = 2.6; g.strokeStyle = L; g.stroke();
  g.beginPath(); g.moveTo(GOAL_W + 3, T + 5); g.lineTo(GOAL_W + 3, f + 2); g.lineWidth = 3; g.strokeStyle = D; g.stroke();
  g.beginPath(); g.arc(GOAL_W, T, 7.6, 0, TAU); g.fillStyle = P; g.fill(); g.lineWidth = 1.7; g.strokeStyle = INK; g.stroke();   // esquina redonda
  g.beginPath(); g.ellipse(GOAL_W, f + 3, 11, 3.8, 0, 0, TAU); g.fillStyle = D; g.fill(); g.lineWidth = 1.5; g.strokeStyle = INK; g.stroke();   // pie del poste
  g.restore();
}
export const fieldLook = id => LOOK[id];
