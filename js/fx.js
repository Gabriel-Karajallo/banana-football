// ---------- efectos visuales de los menús: una capa encima de todo que solo trabaja cuando hay algo que mover ----------
import { save } from './data.js';
import { star } from './draw.js';
const app = document.getElementById('app'), cv = document.getElementById('fx'), g = cv.getContext('2d'), TAU = Math.PI * 2;
const still = matchMedia('(prefers-reduced-motion:reduce)');
export const lively = () => save.fx && !still.matches;
export const PARTY = ['#d1de2f', '#e64626', '#3a4fa8', '#f6efdf', '#3f9aa3', '#f2c53c'];
let bits = [], last = 0, on = false, wipeT = 1, wipeDir = 1;

// De la pantalla del móvil al juego, que puede estar girado
export const local = (x, y) => app.classList.contains('turn') ? [y, innerWidth - x] : [x, y];
export function spot(el) { const r = el.getBoundingClientRect(); return local(r.left + r.width / 2, r.top + r.height / 2); }

function wake() { if (on) return; on = true; cv.hidden = false; last = performance.now(); requestAnimationFrame(tick); }
const add = o => { if (bits.length < 240) bits.push({ t: 0, vx: 0, vy: 0, g: 0, r: 4, life: .5, a: Math.random() * 6, wait: 0, ...o }); };
function tick(now) {
  const dt = Math.max(0, Math.min(.05, (now - last) / 1000)), w = app.clientWidth, h = app.clientHeight, d = Math.min(devicePixelRatio || 1, 1.5); last = now;
  // En cada fotograma, porque el móvil puede cambiar de tamaño o reiniciar el lienzo a mitad de un efecto
  if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
  if (wipeT < 1) { wipeT += dt / .42; wipe(w, h); }
  for (const b of bits) { if (b.wait > 0) { b.wait -= dt; continue; } b.t += dt; if (b.to) fly(b); else { b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.drag) b.vx *= 1 - b.drag * dt; } if (b.t < b.life) paint(b); else b.end?.(); }
  g.globalAlpha = 1; bits = bits.filter(b => b.t < b.life && b.y < h + 40);
  if (bits.length || wipeT < 1) requestAnimationFrame(tick); else { on = false; cv.hidden = true; }
}
function fly(b) { const q = b.t / b.life, e = q * q * (3 - 2 * q); b.x = b.x0 + (b.to[0] - b.x0) * e + Math.sin(q * Math.PI) * b.bend; b.y = b.y0 + (b.to[1] - b.y0) * e - Math.sin(q * Math.PI) * b.up; }
function paint(b) {
  const q = b.t / b.life; g.globalAlpha = Math.min(1, (1 - q) * 2.2); g.fillStyle = g.strokeStyle = b.c;
  if (b.k === 'ring') { g.lineWidth = b.w * (1 - q) + .5; g.beginPath(); g.arc(b.x, b.y, b.r * (1 - (1 - q) ** 3), 0, TAU); g.stroke(); }
  else if (b.k === 'star') { star(g, b.x, b.y, b.r * (1 - q * .6)); g.fill(); }
  else if (b.k === 'line') { const v = Math.hypot(b.vx, b.vy) || 1, l = b.r * 3 * (1 - q); g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x - b.vx / v * l, b.y - b.vy / v * l); g.stroke(); }
  else if (b.k === 'paper') { const c = Math.cos(b.t * 7 + b.a); g.save(); g.translate(b.x + Math.sin(b.t * 3 + b.a) * 10, b.y); g.rotate(b.a + b.t * 2); g.fillRect(-b.r, -b.r * .6 * c, b.r * 2, b.r * 1.2 * c); g.restore(); }
  else if (b.k === 'coin') { const c = Math.abs(Math.cos(b.t * 9 + b.a)); g.globalAlpha = 1; g.beginPath(); g.ellipse(b.x, b.y, b.r * Math.max(.25, c), b.r, 0, 0, TAU); g.fillStyle = '#f2c53c'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#8a6a14'; g.stroke(); }
  else { g.beginPath(); g.arc(b.x, b.y, b.r * (1 - q), 0, TAU); g.fill(); }
}
// Cortinilla en diagonal al cambiar de pantalla
function wipe(w, h) {
  const q = Math.min(1, wipeT), s = h * .24;
  for (const [i, c, wide] of [[0, '#d1de2f', .1], [1, '#4b3f86', .26], [2, '#231c42', .34]]) { const e = Math.max(0, Math.min(1, q * 1.25 - i * .06)), x = (1 - (1 - e) ** 2) * (w * 1.9 + s) - w * .55 - s - i * w * .09, a = wide * w; g.globalAlpha = 1; g.fillStyle = c; g.beginPath(); const X = v => wipeDir > 0 ? v : w - v; g.moveTo(X(x + s), 0); g.lineTo(X(x + a + s), 0); g.lineTo(X(x + a), h); g.lineTo(X(x), h); g.fill(); }
}
export function curtain(dir = 1) { if (!lively()) return; wipeT = 0; wipeDir = dir; wake(); }
export function ring(x, y, c = '#fff', r = 46, w = 5) { if (!lively()) return; add({ k: 'ring', x, y, c, r, w, life: .4 }); wake(); }
export function sparks(x, y, n = 10, cols = PARTY, v = 260, k = 'star') { if (!lively()) return; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = v * (.4 + Math.random() * .6); add({ k: i % 3 ? k : 'line', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 420, c: cols[i % cols.length], r: 4 + Math.random() * 5, life: .4 + Math.random() * .3 }); } wake(); }
export function confetti(n = 90, over = 1.4) { if (!lively()) return; const w = app.clientWidth; for (let i = 0; i < n; i++) add({ k: 'paper', x: Math.random() * w, y: -12, vx: (Math.random() - .5) * 90, vy: 90 + Math.random() * 130, g: 70, c: PARTY[i % PARTY.length], r: 4 + Math.random() * 4, life: 4, wait: Math.random() * over }); wake(); }
export function firework(x, y, c, wait = 0) { if (!lively()) return; for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, s = 170 + (i % 3) * 45; add({ k: i % 2 ? 'line' : 'star', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 160, drag: 1, c, r: 6, life: .8, wait }); } add({ k: 'ring', x, y, c, r: 80, w: 6, life: .45, wait }); wake(); }
// Monedas que vuelan de un punto a tu monedero. each se llama al llegar cada una
export function coins(from, el, n, each) { if (!lively() || !el) { each?.(0, true); return; } const to = spot(el); for (let i = 0; i < n; i++) add({ k: 'coin', x: from[0], y: from[1], x0: from[0] + (Math.random() - .5) * 40, y0: from[1] + (Math.random() - .5) * 24, to, bend: (Math.random() - .5) * 120, up: 30 + Math.random() * 60, r: 8, life: .55, wait: i * .055, end: () => each?.(i, i === n - 1) }); wake(); }
export function spill(x, y, n = 9) { if (!lively()) return; for (let i = 0; i < n; i++) add({ k: 'coin', x, y, vx: (Math.random() - .5) * 320, vy: -180 - Math.random() * 220, g: 900, r: 7, life: .9 }); wake(); }
export function clear() { bits = []; }

// Entrada escalonada y golpes de escala
const move = (el, k, o) => { if (lively() && el?.animate) el.animate(k, { easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'backwards', ...o }); };
export function rise(list, step = 22, y = 16) { [...list].slice(0, 26).forEach((e, i) => move(e, [{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'none' }], { duration: 260, delay: i * step })); }
export function side(list, x = 60, step = 45) { [...list].forEach((e, i) => move(e, [{ opacity: 0, transform: `translateX(${x}px)` }, { opacity: 1, transform: 'none' }], { duration: 300, delay: i * step })); }
export function bump(el, s = 1.14) { move(el, [{ transform: 'scale(1)' }, { transform: `scale(${s})`, offset: .35 }, { transform: 'scale(1)' }], { duration: 240 }); }
export function shudder(el) { move(el, [0, -7, 6, -4, 2, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 300, easing: 'linear' }); }
// Números que suben contando
export function count(el, v) { const a = +el.textContent || 0; cancelAnimationFrame(el.raf); if (a === v || !lively() || !el.textContent || !el.getClientRects().length) { el.textContent = v; return; } const t0 = performance.now(); const f = n => { const q = Math.min(1, (n - t0) / 500); el.textContent = Math.round(a + (v - a) * q); if (q < 1) el.raf = requestAnimationFrame(f); }; el.raf = requestAnimationFrame(f); }
