// ---------- lienzo, partido, controles y marcador ----------
import { save, store, by, FIELDS, BALLS, SUPERS, totalStats, trainOf, supOf, CHARS, lookOf } from './data.js';
import { createMatch, step, W, SURPRISES } from './sim.js';
import { paintField, drawLive, drawGoal, drawPlayer, drawBust, drawSilhouette, drawBall, star, fieldLook, watch, INK } from './draw.js';
import { sfx, menuMusic, setCrowd, cheer, setAir } from './audio.js';
import { lively, bump, PARTY } from './fx.js';
const $ = id => document.getElementById(id), TAU = Math.PI * 2;
export const app = $('app');
const cv = $('c'), g = cv.getContext('2d'), GROUND = 108;
export const view = { w: 844, h: 390, s: 1, vw: 1000, vh: 470, floor: 362, x0: 0, k: 1 };
let bg = null, bgKey = '', M = null, cfg = null, paused = false, onEnd = null, clock = 0, last = 0, acc = 0, slow = 0, shake = 0, flash = 0, flashCol = '#fff', bits = [], pops = [], joy = 0, ended = 0, wasReady = [false, false], countShown = 0;
let rings = [], hits = [], cut = null, freeze = 0, zoom = 0, zoomAt = [50, 50], net = [0, 0], rain = 0, bangs = [], rays = null, feet = [], seen = new WeakSet(), lastSec = 0, nearT = 0, airT = 6, lag = 16, lite = false, scale = '';
const LOUD = ['estadio', 'banana'];
export const running = () => !!M;
export const match = () => M;

// ---------- pantalla: siempre apaisada, aunque el móvil tenga el giro bloqueado ----------
export function resize() {
  const a = innerWidth, b = innerHeight, turn = b > a; view.w = Math.max(a, b); view.h = Math.min(a, b);
  app.classList.toggle('turn', turn); app.style.width = view.w + 'px'; app.style.height = view.h + 'px';
  const cs = getComputedStyle($('safe')), sl = parseFloat(cs.paddingLeft) || 0, sr = parseFloat(cs.paddingRight) || 0;
  const d = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(view.w * d); cv.height = Math.round(view.h * d); view.k = d;
  view.s = Math.min((view.w - sl - sr) / W, view.h / 470); view.vw = view.w / view.s; view.vh = view.h / view.s; view.floor = view.vh - GROUND;
  view.x0 = -(view.vw - W) / 2 - (sl - sr) / 2 / view.s; bgKey = '';
  app.style.setProperty('--pad', Math.round(Math.min(view.h * .19, 78) * save.pads / 100) + 'px');
  dispatchEvent(new Event('relayout'));
}
watch(cv); addEventListener('repaint', () => { bgKey = ''; });
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 250));

// ---------- controles ----------
const KEYS = ['left', 'right', 'jump', 'kick', 'sup'], held = {}, fingers = new Map(), keyb = {};
const padOf = {}; for (const k of KEYS) padOf[k] = $('b-' + k);
function whichPad(x, y) {              // el botón más cercano al dedo, con margen generoso
  let best = null, bd = 1e9;
  for (const k of KEYS) { const r = padOf[k].getBoundingClientRect(), d = Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) / (r.width / 2); if (d < bd) { bd = d; best = k; } }
  return bd < 1.9 ? best : null;
}
function sync() { for (const k of KEYS) { held[k] = [...fingers.values()].includes(k) || !!keyb[k]; padOf[k].classList.toggle('on', held[k]); } }
const pads = $('pads');
pads.addEventListener('pointerdown', e => { e.preventDefault(); fingers.set(e.pointerId, whichPad(e.clientX, e.clientY)); try { pads.setPointerCapture(e.pointerId); } catch (x) {} sync(); });
pads.addEventListener('pointermove', e => {
  if (!fingers.has(e.pointerId)) return; const was = fingers.get(e.pointerId), k = whichPad(e.clientX, e.clientY);
  // Deslizar solo cambia entre izquierda y derecha: así no se chuta sin querer
  if (k !== was && ['left', 'right'].includes(k) && (was === null || ['left', 'right'].includes(was))) { fingers.set(e.pointerId, k); sync(); }
});
for (const e of ['pointerup', 'pointercancel', 'lostpointercapture']) pads.addEventListener(e, v => { fingers.delete(v.pointerId); sync(); });
const MAP = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'jump', a: 'left', d: 'right', w: 'jump', ' ': 'kick', x: 'sup' };
addEventListener('keydown', e => { const k = MAP[e.key]; if (k && M && !paused) { keyb[k] = 1; sync(); e.preventDefault(); } if (e.key === 'Escape' && M && !paused) dispatchEvent(new Event('askpause')); });
addEventListener('keyup', e => { const k = MAP[e.key]; if (k) { keyb[k] = 0; sync(); } });
const release = () => { fingers.clear(); for (const k of KEYS) keyb[k] = 0; sync(); };
document.addEventListener('visibilitychange', () => { if (document.hidden && M && !ended && !paused) dispatchEvent(new Event('askpause')); });
const buzz = p => { if (save.vibrate && navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} };

// ---------- empezar y acabar ----------
// c: { me, rival, looks:[mío, suyo], level, field, ball, time, extras, demo }
export function startMatch(c, end) {
  cfg = c; onEnd = end; const F = by(FIELDS, c.field), B = by(BALLS, c.ball), R = c.level;
  M = createMatch({ p: [{ stats: totalStats(c.me, c.looks[0], trainOf(c.me)), sup: c.demo ? c.me.sup : supOf(c.me), ai: c.demo ? 1 : null }, { stats: totalStats(c.rival, c.looks[1], [R, R, R]), sup: c.rival.sup, ai: R }], field: F, ball: B, time: c.time, extras: c.extras });
  M.st = { jumps: 0, posts: 0, headGoals: 0, airGoals: 0, superGoals: 0, maxDown: 0, usedSup: false, flash: false, lastSec: false, sleepy: false, touch: null };
  bits = []; pops = []; slow = shake = flash = joy = ended = acc = 0; paused = false; wasReady = [false, false]; countShown = 0; release();
  rings = []; hits = []; bangs = []; cut = rays = null; freeze = zoom = rain = lastSec = nearT = 0; net = [0, 0]; feet = [0, 1].map(() => ({ n: 0, fastT: 9, sign: 0, ice: 0, giant: 0, pull: 0 })); seen = new WeakSet(); airT = 5 + Math.random() * 5;
  $('n0').textContent = c.me.name; $('n1').textContent = c.rival.name;
  $('n0').style.setProperty('--c', c.looks[0].c1); $('n1').style.setProperty('--c', c.looks[1].c1);
  padOf.sup.style.setProperty('--c', SUPERS[M.p[0].sup].col); $('supName').textContent = SUPERS[M.p[0].sup].name;
  $('hud').hidden = $('pads').hidden = false; $('banner').hidden = true; app.dataset.play = '1';
  menuMusic(false); setAir(F.id); setCrowd(LOUD.includes(F.id) ? .6 : .38); hud(true);
  if (navigator.wakeLock) navigator.wakeLock.request('screen').then(l => lock = l).catch(() => {});
}
let lock = null;
export function stopMatch() { M = null; $('hud').hidden = $('pads').hidden = true; $('banner').hidden = true; delete app.dataset.play; menuMusic(true); setAir(null); setCrowd(0); cv.style.transform = scale = ''; release(); if (lock) { lock.release().catch(() => {}); lock = null; } }
export function setPaused(v) { paused = v; release(); setAir(cfg.field, v ? .15 : 1); setCrowd(v ? .08 : LOUD.includes(cfg.field) ? .6 : .38); }

let hudKey = '';
function hud(force) {
  const m = M, sec = Math.ceil(m.time), a = m.p[0].charge, b = m.p[1].charge, key = [m.score, sec, m.golden, Math.floor(a * 50), Math.floor(b * 50), m.p[0].armed > 0].join();
  if (key === hudKey && !force) return; hudKey = key;
  for (const i of [0, 1]) { const e = $('s' + i), v = String(m.score[i]); if (e.textContent !== v) { e.textContent = v; if (!force) bump(e, 1.7); } }
  $('time').textContent = m.golden ? 'ORO' : Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); $('time').classList.toggle('hot', m.golden || sec <= 10);
  padOf.sup.style.setProperty('--q', a * 360 + 'deg'); padOf.sup.classList.toggle('ready', a >= 1 || m.p[0].armed > 0);
  $('c0').style.transform = `scaleX(${a})`; $('c1').style.transform = `scaleX(${b})`; $('c1').classList.toggle('full', b >= 1); $('c0').classList.toggle('full', a >= 1);
}
function banner(text, cls = '', ms = 1500) {
  const b = $('banner'); b.textContent = text; b.className = cls; b.hidden = false; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; clearTimeout(banner.t); banner.t = setTimeout(() => b.hidden = true, ms);
}

// ---------- partículas ----------
function burst(x, y, n, cols, sp = 260, o = {}) {
  if (!save.fx) n = Math.ceil(n / 3); else if (lite) n = Math.ceil(n / 2);
  for (let i = 0; i < n && bits.length < (lite ? 140 : 300); i++) { const a = Math.random() * TAU, v = sp * (.3 + Math.random() * .7); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + (o.up || 0), t: 0, life: (o.life || .6) * (.6 + Math.random() * .6), r: (o.r || 4) * (.6 + Math.random() * .8), c: cols[i % cols.length], g: o.g ?? 500, s: o.s || 0, a: Math.random() * 6 }); }
}
const pop = (x, y, text, c = '#fff') => pops.push({ x, y, text, c, t: 0 });
const ring = (x, y, r, c = '#fff', w = 7, life = .35, back = false) => { if (save.fx && rings.length < 24) rings.push({ x, y, r, c, w, life, back, t: 0 }); };
const hit = (x, y, r, c = '#fff') => { if (save.fx) hits.push({ x, y, r, c, t: 0, a: Math.random() * 6 }); };
const punch = (x, y, v, stop = 0) => { if (!lively()) return; zoom = Math.max(zoom, v); zoomAt = [(x - view.x0) / view.vw * 100, (view.floor - y) / view.vh * 100]; freeze = Math.max(freeze, stop); };
const dust = (x, n, v = 90, r = 7) => burst(x, 3, n, [fieldLook(cfg.field).floor[1], '#ffffffc0'], v, { up: 40, life: .4, r, s: 4, g: 60 });
function boing(x, y) { let q = null, d = 60; for (const b of M.balls) { const e = Math.hypot(b.x - x, b.y - y); if (e < d) { d = e; q = b; } } if (q) q.sq = clock; }
// Lo que cuenta para los logros: solo se mira, no cambia nada del partido
function track(m, e) {
  const st = m.st, me = m.p[0], el = m.total - m.time; if (!st || cfg.demo) return;
  if (e.type === 'jump' && e.p === 0) st.jumps++;
  else if (e.type === 'head' && e.p === 0 && e.top) st.touch = { k: 'head', t: m.clock, air: !me.ground };
  else if (e.type === 'kick' && e.p === 0) st.touch = { k: 'kick', t: m.clock, air: !me.ground };
  else if (e.type === 'supershot' && e.p === 0) st.touch = { k: 'super', t: m.clock, air: !me.ground };
  else if (e.type === 'super' && e.p === 0) st.usedSup = true;
  else if (e.type === 'bar' && m.last === 0) st.posts++;
  else if (e.type === 'goal') {
    if (e.who === 0 && !e.own) { const q = st.touch && m.clock - st.touch.t < 2.5 ? st.touch : null; if (q?.k === 'head') st.headGoals++; if (q?.k === 'super') st.superGoals++; if (q?.air) st.airGoals++; if (el < 5) st.flash = true; if (m.time < 1 && !m.golden) st.lastSec = true; }
    if (e.who === 1 && el < 3) st.sleepy = true;
    st.maxDown = Math.max(st.maxDown, m.score[1] - m.score[0]);
  }
}
function handle(e) {
  const m = M, S = SUPERS, x = e.x; track(m, e);
  if (e.type === 'kick') {
    const big = e.v > 750; sfx('kick', e.v, x); boing(x, e.y); burst(x, e.y, big ? 12 : 7, ['#fff', '#d1de2f'], big ? 420 : 230, { life: .3, r: big ? 9 : 6, s: 3 }); hit(x, e.y, big ? 46 : 28); ring(x, e.y, big ? 90 : 46, '#fff', big ? 9 : 5);
    if (e.p === 0) buzz(big ? 22 : 12); if (big) { shake = Math.max(shake, .3); punch(x, e.y, .5, .045); }
  } else if (e.type === 'head') { sfx('head', e.v, x); boing(x, e.y); if (e.v > 300) { hit(x, e.y, Math.min(34, e.v / 18)); burst(x, e.y, 5, ['#fff', '#d1de2f'], 200, { life: .25, r: 5, s: 3 }); } }
  else if (e.type === 'bounce') { if (e.v > 60) sfx('bounce', e.v, x); if (e.v > 200) { boing(x, 0); dust(x, 4, 110, 6); ring(x, 0, Math.min(60, e.v / 9), '#ffffff90', 4); } }
  else if (e.type === 'bar') { sfx('bar', 0, x); shake = Math.max(shake, .45); hit(x, e.y, 44, '#d1de2f'); ring(x, e.y, 80, '#fff', 8); burst(x, e.y, 14, ['#fff', '#f2c53c'], 380, { life: .4, r: 8, s: 3 }); net[e.s] = .7; pop(Math.max(140, Math.min(860, x)), e.y + 60, '¡Al palo!'); buzz(25); }
  else if (e.type === 'land') { let k = 0; for (const p of m.p) if (Math.abs(p.x - x) < 1) k = p.giant ? 1 : 0; sfx('land', k * 600, x); dust(x, k ? 12 : 5, k ? 190 : 100, k ? 12 : 7); if (k) { shake = Math.max(shake, .4); ring(x, 0, 110, '#fff', 7); } }
  else if (e.type === 'jump') { sfx('jump', 0, x); dust(x, 5, 100); }
  else if (e.type === 'swing') sfx('swing', 0, m.p[e.p].x);
  else if (e.type === 'kickman') { sfx('kickman', 0, x); hit(x, e.y, 40, '#e64626'); burst(x, e.y, 8, ['#fff', '#e64626'], 260, { life: .35, s: 1, r: 7 }); shake = Math.max(shake, .22); punch(x, e.y, .3, .03); }
  else if (e.type === 'stomp') { sfx('stomp', 0, x); burst(x, e.y + 110, 7, ['#d1de2f', '#fff'], 220, { life: .4, s: 1, r: 7 }); ring(x, e.y + 100, 60, '#d1de2f'); }
  else if (e.type === 'block') { sfx('save', 0, x); pop(x, e.y + 40, '¡Paradón!', '#d1de2f'); ring(x, e.y, 120, '#d1de2f', 10, .45); burst(x, e.y, 16, ['#d1de2f', '#fff'], 380, { r: 7, s: 1 }); punch(x, e.y, .6, .07); }
  else if (e.type === 'boom') { sfx('boom', 0, x); shake = Math.max(shake, .7); ring(x, e.y, 170, '#ee7b32', 16, .5); ring(x, e.y, 110, '#fff', 9); burst(x, e.y, 26, ['#e64626', '#d1de2f', '#fff'], 460, { r: 8, s: 3 }); burst(x, e.y, 12, ['#4b3f86', '#23141f'], 130, { r: 18, s: 4, life: .8, g: -90 }); buzz(40); punch(x, e.y, .7, .06); }
  else if (e.type === 'super') {
    const s = S[e.kind], o = m.p[1 - e.p]; sfx('super', 0, x); sfx('s_' + e.kind); if (e.kind === 'quake') shake = 1;
    flash = .5; flashCol = s.col; slow = Math.max(slow, .32); banner(s.name, 'sup ' + (e.p ? 'r' : 'l'), 1100); if (save.fx) cut = { i: e.p, t: 0 };
    burst(x, e.y, 26, [s.col, '#fff'], 380, { r: 6, s: 1 }); ring(x, e.y, 150, s.col, 14, .5); ring(x, e.y, 90, '#fff', 8, .4); punch(x, e.y, .8);
    if (e.kind === 'ice') { ring(o.x, o.y + 70, 120, '#9fe4ff', 12, .5); burst(o.x, o.y + 70, 22, ['#fff', '#9fe4ff', '#6bb8d8'], 260, { r: 8, s: 5 }); }
    if (e.kind === 'quake') for (let i = 0; i < 9; i++) dust(60 + i * 110, 3, 260, 11);
    if (e.kind === 'teleport') { const p = m.p[e.p]; burst(x, e.y, 14, [s.col, '#fff'], 120, { r: 15, s: 4, life: .5, g: -60 }); ring(p.x, p.y + 60, 110, s.col, 12, .45, true); burst(p.x, p.y + 60, 14, [s.col, '#fff'], 320, { r: 8, s: 3 }); }
    if (e.kind === 'multi') for (const b of m.balls) ring(b.x, b.y, 70, s.col);
    if (e.p === 0) { buzz([20, 30, 50]); save.supers++; }
  } else if (e.type === 'supershot') { const c = S[e.kind].col; sfx('supershot', 0, x); shake = Math.max(shake, .7); hit(x, e.y, 70, c); ring(x, e.y, 180, c, 16, .5); ring(x, e.y, 110, '#fff', 9); burst(x, e.y, 26, [c, '#fff'], 520, { r: 11, s: 3 }); flash = Math.max(flash, .35); flashCol = c; punch(x, e.y, 1, .09); }
  else if (e.type === 'item') { sfx('item', 0, x); sfx('i_' + e.kind); pop(x, e.y + 30, SURPRISES[e.kind].name, e.p ? '#ff9a8a' : '#d1de2f'); ring(x, e.y, 80, ICON[e.kind], 9, .4); burst(x, e.y, 16, ['#d1de2f', '#fff', ICON[e.kind]], 300, { s: 1, r: 6 }); }
  else if (e.type === 'whistle') { sfx('go'); if (!m.score[0] && !m.score[1] && m.time > m.total - 1) { banner('¡A jugar!', '', 800); const b = m.balls[0]; ring(b.x, b.y, 130, '#d1de2f', 10, .5); } }
  else if (e.type === 'drop') { banner('Balón nuevo', 'small', 800); sfx('drop'); }
  else if (e.type === 'golden') { banner('¡Gol de oro!', 'gold', 1800); sfx('golden'); flash = .6; flashCol = '#f2c53c'; rain = .8; }
  else if (e.type === 'goal') {
    const mine = e.who === 0, side = mine ? 1 : 0; sfx('net', 0, x); sfx(mine ? 'goal' : 'lost'); cheer(mine ? 2 : 1.3); slow = .55; shake = .9; joy = 2.6; buzz(mine ? [40, 40, 90] : 60); net[side] = 1.2;
    banner(e.own ? '¡En propia!' : mine ? '¡GOOOL!' : 'Gol de ' + cfg.rival.name, mine ? 'goal' : 'bad', 1900);
    const L = cfg.looks[e.who]; burst(x, e.y, 44, [L.c1, L.c2, '#d1de2f', '#fff'], 560, { up: 220, life: 1.7, r: 6, s: 2, g: 420 }); burst(x, e.y, 14, ['#fff', L.c1], 520, { r: 11, s: 3, life: .45 });
    for (const [r, c, l] of [[90, '#fff', .3], [170, L.c1, .45], [260, '#d1de2f', .6]]) ring(x, e.y, r, c, 13, l); flash = .7; flashCol = mine ? '#fff' : '#e64626'; punch(x, e.y, mine ? 1.8 : 1, .08);
    if (save.fx) rays = { x, y: e.y, t: 0, c: mine ? '#d1de2f' : '#e64626' };
    if (mine) { rain = 1.7; bangs = [.5, .9, 1.3].map((t, i) => ({ t, x: [260, 740, 500][i] + Math.random() * 80 - 40, y: 270 + Math.random() * 70 })); }
  } else if (e.type === 'end') { sfx('end'); ended = .001; if (m.winner === 0) rain = 2; }
}
// Lo que suena y se ve sin que lo mande una jugada: pasos, derrapes, polvo, auras y el reloj
function details(dt) {
  const m = M, play = m.state === 'play';
  m.p.forEach((p, i) => {
    const s = feet[i], v = Math.abs(p.vx), n = Math.floor(p.run / 62), S = SUPERS[p.sup];
    if (p.ground && v > 70 && n !== s.n) { sfx('step', i ? .22 : .42, p.x); dust(p.x - Math.sign(p.vx) * 14, 1, 60, 5); } s.n = n;
    s.fastT += dt; if (p.ground && v > 60 && Math.sign(p.vx) !== s.sign && s.fastT < .22) { sfx('skid', 0, p.x); dust(p.x, 5, 130); s.fastT = 9; } if (v > 190) { s.fastT = 0; s.sign = Math.sign(p.vx); }
    if (s.ice && !p.ice && play) { sfx('thaw', 0, p.x); burst(p.x, p.y + 70, 20, ['#fff', '#9fe4ff', '#6bb8d8'], 360, { r: 9, s: 5 }); ring(p.x, p.y + 70, 100, '#9fe4ff'); } s.ice = p.ice;
    if (s.giant && !p.giant && play) { sfx('shrink', 0, p.x); burst(p.x, p.y + 60, 8, ['#fff'], 160, { r: 14, s: 4 }); } s.giant = p.giant;
    if (!save.fx) return;
    if ((p.charge >= 1 || p.armed) && play && Math.random() < dt * 14) burst(p.x + (Math.random() - .5) * 70, p.y + 8, 1, [S.col, '#fff'], 30, { g: -260, up: 60, life: .7, r: 4, s: 1 });
    if (p.fast && v > 80 && Math.random() < dt * 30) burst(p.x, p.y + 20 + Math.random() * 80, 1, ['#d1de2f'], 20, { g: 0, life: .3, r: 10, s: 3 });
    if (p.magnet && (s.pull -= dt) < 0) { s.pull = .28; ring(p.x, p.y + 60, 150, S.col, 6, .5, true); }
  });
  for (const it of m.items) if (!seen.has(it)) { seen.add(it); sfx('spawn', 0, it.x); ring(it.x, Math.min(it.y, view.floor - 30), 70, ICON[it.kind]); }
  const sec = Math.ceil(m.time); if (play && !m.golden && sec !== lastSec) { if (sec <= 10 && sec > 0) { sfx('clock', sec); bump($('time'), 1.18); } lastSec = sec; }
  nearT -= dt; if (play && nearT < 0) for (const b of m.balls) if ((b.x < 150 && b.vx < -240 || b.x > 850 && b.vx > 240) && b.y < 250) { sfx('near'); nearT = 4; break; }
  airT -= dt; if (airT < 0) { airT = 9 + Math.random() * 9; if (play) sfx('a_' + cfg.field); }
  if (rain > 0) { rain -= dt; if (save.fx && Math.random() < dt * (lite ? 22 : 55)) bits.push({ x: view.x0 + Math.random() * view.vw, y: view.floor + 6, vx: (Math.random() - .5) * 80, vy: -60 - Math.random() * 90, t: 0, life: 2.6, r: 5 + Math.random() * 3, c: PARTY[Math.random() * PARTY.length | 0], g: 60, s: 2, a: Math.random() * 6 }); }
  for (const b of bangs) { b.t -= dt; if (b.t < 0) { const c = PARTY[Math.random() * 3 | 0]; ring(b.x, b.y, 90, c, 8, .5); burst(b.x, b.y, 22, [c, '#fff'], 330, { r: 8, s: 3, life: .8, g: 180 }); } } bangs = bangs.filter(b => b.t >= 0);
}

// ---------- bucle ----------
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; clock += dt;
  if (M) { if (!paused) advance(dt); if (M) drawMatch(); }
  else if (home.on) drawHome();
}
function advance(dt) {
  lag += (dt * 1000 - lag) * .02; if (lag > 25) lite = true; else if (lag < 19) lite = false;      // si el móvil no puede, menos partículas
  zoom = Math.max(0, zoom - dt * 2.2 * Math.max(.4, zoom)); if (cut && (cut.t += dt) > .85) cut = null; if (rays && (rays.t += dt) > 1) rays = null;
  if (freeze > 0) { freeze -= dt; return; }
  if (slow > 0) { slow -= dt; dt *= .3; }
  acc += dt; const inp = [held, {}];
  while (acc >= 1 / 120) { acc -= 1 / 120; step(M, inp, 1 / 120); for (const e of M.events) handle(e); M.events.length = 0; }
  if (M.state === 'count') { const n = Math.ceil(M.t); if (n !== countShown) { countShown = n; banner(String(n), 'count', 950); sfx('count', n); } }
  shake = Math.max(0, shake - dt * 2.4); flash = Math.max(0, flash - dt * 1.6); joy = Math.max(0, joy - dt);
  for (const b of bits) { b.t += dt; b.vy -= b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.s === 2) b.vx *= 1 - dt * 1.5; }
  for (const r of rings) r.t += dt; rings = rings.filter(r => r.t < r.life); for (const h of hits) h.t += dt; hits = hits.filter(h => h.t < .16); net = net.map(v => Math.max(0, v - dt)); details(dt);
  bits = bits.filter(b => b.t < b.life && (b.s !== 2 || b.y > -20)); for (const p of pops) p.t += dt; pops = pops.filter(p => p.t < 1.2);
  M.p.forEach((p, i) => { const r = p.charge >= 1; if (r && !wasReady[i] && !i) { sfx('ready'); ring(p.x, p.y + 60, 110, SUPERS[p.sup].col, 10, .5); } wasReady[i] = r; });
  hud();
  if (ended) { ended += dt; if (ended > 1.9 && onEnd) { const f = onEnd, r = M; onEnd = null; store(); f(r, cfg); } }
}

// ---------- pintar ----------
function backdrop(id) { const key = [id, cv.width, cv.height, view.x0].join(); if (key !== bgKey) { bgKey = key; bg = paintField(id, view.vw, view.vh, view.floor, cv.height / view.vh); } g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0, cv.width, cv.height); }
const font = s => `900 ${s}px "Avenir Next Condensed","Roboto Condensed",sans-serif-condensed,"Arial Narrow",system-ui,sans-serif`;
function label(t, x, y, s, c = '#fff') { g.font = font(s); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = s * .2; g.strokeStyle = '#231c42'; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y); }
function shadow(x, r, h) { g.globalAlpha = Math.max(.08, .3 - h / 900); g.fillStyle = INK; g.beginPath(); g.ellipse(x, view.floor + 8, Math.max(5, r * (1 - h / 700)), 5, 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
function drawMatch() {
  const m = M, f = view.floor, k = cv.height / view.vh, q = save.fx ? shake * shake * 13 : 0;
  backdrop(cfg.field); g.setTransform(k, 0, 0, k, (-view.x0 + (Math.random() - .5) * q) * k, (Math.random() - .5) * q * k);
  drawLive(g, cfg.field, view.x0, view.vw, f + 8, clock, joy > 0, save.fx);
  ambient(cfg.field);
  if (rays) beams(rays.x, f - rays.y, rays.c, 1 - rays.t); if (joy > 0 && save.fx) cameras(f);
  for (const s of [0, 1]) goalPost(s, f, false);
  for (const p of m.p) shadow(p.x, 27 * p.scale, p.y); for (const b of m.balls) shadow(b.x, b.r, b.y);
  for (const it of m.items) item(it);
  for (const i of m.last === 0 ? [1, 0] : [0, 1]) player(m, m.p[i], i);
  for (const b of m.balls) ball(m, b);
  for (const s of [0, 1]) { goalPost(s, f, true); const e = m.goalFx[s]; if (e) { g.globalAlpha = .25 + .15 * Math.sin(clock * 8); g.fillStyle = e.k > 1 ? '#d1de2f' : '#6bb8d8'; const x = s ? W - 74 : -10; g.fillRect(x, f - m.goalH[s], 84, m.goalH[s] + 6); g.globalAlpha = 1; } }
  for (const r of rings) { const q = r.t / r.life, e = r.back ? 1 - q : 1 - (1 - q) ** 3; g.globalAlpha = r.back ? q : 1 - q; g.lineWidth = r.w * (1 - q) + .6; g.strokeStyle = r.c; g.beginPath(); if (r.y <= 0) g.ellipse(r.x, f + 6, r.r * e, r.r * e * .22, 0, 0, TAU); else g.arc(r.x, f - r.y, r.r * e, 0, TAU); g.stroke(); }
  for (const h of hits) { const q = h.t / .16; g.globalAlpha = 1 - q * q; star(g, h.x, f - h.y, h.r * (.6 + q * .7), 8, .42); g.fillStyle = h.c; g.fill(); star(g, h.x, f - h.y, h.r * .55 * (1 - q), 8, .5); g.fillStyle = '#fff'; g.fill(); }
  for (const b of bits) bit(b, f);
  g.globalAlpha = 1;
  for (const p of pops) { g.globalAlpha = Math.min(1, (1.2 - p.t) * 3); label(p.text, Math.max(110, Math.min(890, p.x)), f - p.y - p.t * 38, 25, p.c); } g.globalAlpha = 1;
  overlays(m, k); if (flash > 0 && save.fx) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = flash * .55; g.fillStyle = flashCol; g.fillRect(0, 0, cv.width, cv.height); g.globalAlpha = 1; }
}
function bit(b, f) {
  const q = b.t / b.life, y = f - Math.max(0, b.y); g.globalAlpha = Math.min(1, (1 - q) * 1.6); g.fillStyle = b.c;
  if (b.s === 1) { star(g, b.x, y, b.r); g.fill(); }
  else if (b.s === 2) { const c = Math.cos(b.t * 9 + b.a); g.save(); g.translate(b.x, y); g.rotate(b.a + b.t * 6); g.fillRect(-b.r, -b.r * .5 * c, b.r * 2, b.r * c); g.restore(); }
  else if (b.s === 3) { const v = Math.hypot(b.vx, b.vy) || 1, l = b.r * 3.2 * (1 - q); g.strokeStyle = b.c; g.lineWidth = Math.max(1.5, b.r * .4); g.lineCap = 'round'; g.beginPath(); g.moveTo(b.x, y); g.lineTo(b.x - b.vx / v * l, y + b.vy / v * l); g.stroke(); }
  else if (b.s === 4) { g.globalAlpha *= .5; g.beginPath(); g.arc(b.x, y, b.r * (.5 + q), 0, TAU); g.fill(); }
  else if (b.s === 5) { const a = b.a + b.t * 5, r = b.r; g.beginPath(); g.moveTo(b.x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 1.5); g.lineTo(b.x + Math.cos(a + 2.4) * r, y + Math.sin(a + 2.4) * r); g.lineTo(b.x + Math.cos(a - 2) * r, y + Math.sin(a - 2) * r); g.fill(); }
  else { g.beginPath(); g.arc(b.x, y, b.r, 0, TAU); g.fill(); }
}
function goalPost(s, f, front) { const n = net[s] > 0 && save.fx ? Math.sin(clock * 46) * net[s] * 6 : 0; if (n) { g.save(); g.translate(n, 0); } drawGoal(g, s, f + 6, M.goalH[s], cfg.field, front); if (n) g.restore(); }
function beams(x, y, c, a, n = 14, r = 1300) { g.save(); g.translate(x, y); g.rotate(clock * .35); g.globalAlpha = Math.max(0, a) * .3; g.fillStyle = c; g.beginPath(); for (let i = 0; i < n; i++) { const b = i / n * TAU, d = TAU / n * .24; g.moveTo(0, 0); g.lineTo(Math.cos(b - d) * r, Math.sin(b - d) * r); g.lineTo(Math.cos(b + d) * r, Math.sin(b + d) * r); } g.fill(); g.restore(); g.globalAlpha = 1; }
// Flashes de cámara en la grada después de un gol
function cameras(f) { g.fillStyle = '#fff'; const n = Math.floor(clock * 14); for (let i = 0; i < 5; i++) { const a = Math.abs(Math.sin((n + i * 7) * 91.7)), b = Math.abs(Math.sin((n + i * 13) * 47.3)); g.globalAlpha = .85; star(g, view.x0 + a * view.vw, f - 90 - b * 150, 7 + b * 7, 4, .22); g.fill(); } g.globalAlpha = 1; }
// Capas que no tiemblan: peligro al final, presentación y viñeta del súper
function overlays(m, k) {
  const z = zoom > .01 ? `scale(${(1 + zoom * .05).toFixed(3)})` : ''; if (z !== scale) { scale = z; cv.style.transform = z; cv.style.transformOrigin = `${zoomAt[0].toFixed(1)}% ${zoomAt[1].toFixed(1)}%`; }
  if (!save.fx) return; const w = view.vw, h = view.vh; g.setTransform(k, 0, 0, k, 0, 0);
  if (m.state === 'play' && (m.golden || m.time <= 10)) { const a = .2 + .16 * Math.abs(Math.sin(clock * Math.PI)); for (const s of [0, 1]) { const x = s ? w : 0, q = g.createLinearGradient(x, 0, s ? w - 170 : 170, 0), c = m.golden ? '242,197,60' : '230,70,38'; q.addColorStop(0, `rgba(${c},${a * 1.7})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(s ? w - 170 : 0, 0, 170, h); } }
  if (cut) {
    const t = cut.t, i = cut.i, c = i ? cfg.rival : cfg.me, col = SUPERS[M.p[i].sup].col, inn = 1 - (1 - Math.min(1, t / .16)) ** 3, out = Math.max(0, (t - .62) / .23), y0 = h * .15, y1 = h * .49, off = (i ? 1 : -1) * ((1 - inn) + out * out) * w * 1.1;
    g.globalAlpha = .45 * Math.min(1, t * 8) * (1 - out); g.fillStyle = '#140f29'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.save(); g.translate(off, 0);
    g.beginPath(); g.moveTo(0, y0 + 26); g.lineTo(w, y0 - 10); g.lineTo(w, y1 - 10); g.lineTo(0, y1 + 26); g.closePath(); g.fillStyle = col; g.fill(); g.save(); g.clip();
    g.strokeStyle = '#ffffff70'; g.lineCap = 'butt'; for (let j = 0; j < 12; j++) { g.lineWidth = 3 + j % 4 * 3; const y = y0 - 10 + (j * 47 % 100) / 100 * (y1 - y0 + 40), x = ((j * 211 + t * 2600 * (i ? -1 : 1)) % (w + 400) + w + 400) % (w + 400) - 300; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 170 + j * 13, y - 8); g.stroke(); }
    const z = (y1 - y0) / 92; g.translate(i ? w * .82 : w * .18, (y0 + y1) / 2 + 8); g.scale(z * (i ? -1 : 1), z); drawBust(g, c, cfg.looks[i], clock); g.restore();
    g.lineWidth = 5; g.strokeStyle = '#f6efdf'; for (const y of [y0, y1]) { g.beginPath(); g.moveTo(0, y + 26); g.lineTo(w, y - 10); g.stroke(); } g.restore();
  }
  if (m.state === 'count' && !cfg.demo) {
    const e = 3 - m.t, q = Math.min(1, e / .22), o = Math.max(0, (e - 1.15) / .28); if (o < 1) for (const i of [0, 1]) {
      const c = i ? cfg.rival : cfg.me, pw = w * .3, x = -pw * 1.25 * ((1 - q) ** 2 + o * o); g.save(); if (i) { g.translate(w, 0); g.scale(-1, 1); } g.translate(x, 0);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(pw * 1.16, 0); g.lineTo(pw * .84, h); g.lineTo(0, h); g.closePath(); g.fillStyle = c.bg; g.fill(); g.save(); g.clip(); beams(pw * .48, h * .5, '#fff', .8, 12, h); const z = h / 165; g.translate(pw * .47, h - 81 * z); g.scale(z, z); drawBust(g, c, cfg.looks[i], 1); g.restore();
      g.lineWidth = 9; g.strokeStyle = '#d1de2f'; g.beginPath(); g.moveTo(pw * 1.16, -5); g.lineTo(pw * .84, h + 5); g.stroke(); g.restore(); }
  }
}
function player(m, p, i) {
  const c = i ? cfg.rival : cfg.me, L = cfg.looks[i], f = view.floor + 8, S = SUPERS[p.sup]; let dance = null, sad = false;
  if (m.state === 'goal') { const won = m.score[i] > (p.seen ?? 0); if (won) dance = L.dance; else sad = true; } else p.seen = m.score[i];
  if (m.state === 'end') { if (m.winner === i) dance = L.dance; else sad = true; }
  g.save(); g.translate(p.x, f - p.y);
  const glow = p.armed || p.giant || p.magnet;
  if (glow || (p.charge >= 1 && m.state === 'play')) { const r = 58 * p.scale + Math.sin(clock * 9) * 3, y = -62 * p.scale; g.fillStyle = S.col; for (const [q, a] of [[1.3, .18], [1, .3]]) { g.globalAlpha = a * (glow ? 1.5 : 1); g.save(); g.translate(0, y); g.rotate(clock * (q > 1 ? .8 : -.6)); star(g, 0, 0, r * q, 12, .82); g.fill(); g.restore(); } g.globalAlpha = 1; }
  if (p.fast && Math.abs(p.vx) > 80) { g.strokeStyle = '#ffffffa0'; g.lineWidth = 3; g.beginPath(); for (const y of [-20, -48, -80]) { g.moveTo(-Math.sign(p.vx) * 34, y); g.lineTo(-Math.sign(p.vx) * (56 + Math.random() * 16), y); } g.stroke(); }
  g.scale(p.scale, p.scale); if (p.ice) g.translate(Math.sin(clock * 50) * (p.ice < .5 ? 1.6 : 0), 0);
  drawPlayer(g, c, L, { run: p.run, vx: dance || sad ? 0 : p.vx * p.dir, air: p.y > 2 && !dance, kick: p.kickT > 0 ? 1 - p.kickT / .17 : 0, t: clock + i, dance: p.y < 3 ? dance : null, sad, squash: p.squash, flip: p.dir < 0, nod: p.stun ? Math.sin(clock * 22) * .25 : 0 });
  if (p.ice) { g.globalAlpha = .62; g.beginPath(); g.roundRect(-48, -150, 96, 154, 5); g.fillStyle = '#9fe4ff'; g.fill(); g.globalAlpha = 1; g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-32, -112); g.lineTo(-32, -70); g.moveTo(-32, -54); g.lineTo(-32, -44); g.stroke(); }
  if (p.stun) for (let j = 0; j < 3; j++) { const a = clock * 6 + j * 2.1; star(g, Math.cos(a) * 34, -150 + Math.sin(a) * 8, 8); g.fillStyle = '#d1de2f'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); }
  g.restore();
  // Triangulito sobre el tuyo
  if (!i && !cfg.demo && (m.state === 'count' || (m.time > m.total - 4 && !m.golden))) { const y = f - p.y - 172 * p.scale - Math.abs(Math.sin(clock * 5)) * 8; g.beginPath(); g.moveTo(p.x - 11, y - 14); g.lineTo(p.x + 11, y - 14); g.lineTo(p.x, y); g.closePath(); g.fillStyle = '#d1de2f'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); }
}
function ball(m, b) {
  const f = view.floor + 6, d = b.mode, y = f - b.y, sp = Math.hypot(b.vx, b.vy);
  if (!paused) { b.trail.push([b.x, y]); if (b.trail.length > 11) b.trail.shift(); }
  const col = d ? SUPERS[d.type].col : null;
  if (!d && sp > 430 && save.fx) { g.strokeStyle = '#fff'; g.lineCap = 'round'; for (let i = 1; i < b.trail.length; i++) { const q = i / b.trail.length, [x0, y0] = b.trail[i - 1], [x1, y1] = b.trail[i]; if (Math.abs(x1 - x0) > 120) continue; g.globalAlpha = q * Math.min(.5, (sp - 330) / 1300); g.lineWidth = b.r * 1.7 * q; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); } }
  if (col && d?.type !== 'ghost') b.trail.forEach(([x, yy], i) => { g.globalAlpha = i / b.trail.length * (d ? .7 : .3); g.fillStyle = col; g.beginPath(); g.arc(x, yy, b.r * (.35 + i / b.trail.length * (d ? .95 : .55)), 0, TAU); g.fill(); });
  g.globalAlpha = 1;
  if (d?.type === 'fire' && !paused) burst(b.x, b.y, 2, ['#e64626', '#d1de2f', '#b92f3a'], 110, { life: .35, r: 7, g: -200 });
  g.save(); g.translate(b.x, y); if (d?.type === 'ghost') g.globalAlpha = .1 + .22 * Math.max(0, Math.sin(clock * 17)); if (b.extra && b.extra < 2) g.globalAlpha = .55 + .45 * Math.sin(clock * 20);
  const qz = b.sq && clock - b.sq < .14 && save.fx ? Math.sin((clock - b.sq) / .14 * Math.PI) * .24 : 0; if (qz) g.scale(1 + qz, 1 - qz);
  drawBall(g, cfg.ball, b.r, b.rot, clock); g.restore(); g.globalAlpha = 1;
  if (y < -b.r) { const x = b.x; g.beginPath(); g.moveTo(x, 50); g.lineTo(x - 12, 68); g.lineTo(x + 12, 68); g.closePath(); g.fillStyle = '#d1de2f'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); }
}
const ICON = { big: '#d1de2f', small: '#6bb8d8', fast: '#d1de2f', jump: '#ee7b32', slow: '#a98ad6', charge: '#e07a9c', ball: '#fff' };
function item(it) {
  const y = view.floor - it.y; if (it.t < 2 && Math.sin(clock * 18) > .3) return; g.save(); g.translate(it.x, y); g.lineJoin = g.lineCap = 'round';
  if (save.fx) { g.save(); g.rotate(clock); g.globalAlpha = .38; star(g, 0, 0, 40 + Math.sin(clock * 6) * 4, 10, .72); g.fillStyle = ICON[it.kind]; g.fill(); g.restore(); g.scale(1 + Math.sin(clock * 6) * .05, 1 + Math.sin(clock * 6) * .05); }
  g.beginPath(); g.arc(0, 0, 25, 0, TAU); g.fillStyle = ICON[it.kind]; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); g.save(); g.clip(); g.fillStyle = '#3b256640'; g.beginPath(); g.moveTo(10, -26); g.lineTo(26, -26); g.lineTo(26, 26); g.lineTo(-6, 26); g.fill(); g.restore(); g.lineWidth = 3.4; g.beginPath();
  if (it.kind === 'big') { g.moveTo(-13, 11); g.lineTo(-13, -10); g.lineTo(13, -10); g.lineTo(13, 11); g.moveTo(0, 8); g.lineTo(0, -4); g.moveTo(-5, 1); g.lineTo(0, -4); g.lineTo(5, 1); }
  if (it.kind === 'small') { g.moveTo(-8, 11); g.lineTo(-8, 0); g.lineTo(8, 0); g.lineTo(8, 11); g.moveTo(0, -15); g.lineTo(0, -6); g.moveTo(-5, -10); g.lineTo(0, -5); g.lineTo(5, -10); }
  if (it.kind === 'fast') { g.moveTo(-10, -9); g.lineTo(-1, 0); g.lineTo(-10, 9); g.moveTo(2, -9); g.lineTo(11, 0); g.lineTo(2, 9); }
  if (it.kind === 'jump') { g.moveTo(-9, 12); g.lineTo(9, 7); g.lineTo(-9, 2); g.lineTo(9, -3); g.moveTo(0, -5); g.lineTo(0, -15); g.moveTo(-5, -11); g.lineTo(0, -16); g.lineTo(5, -11); }
  if (it.kind === 'slow') { g.arc(1, -1, 9, Math.PI, 0); g.lineTo(-13, -1); g.moveTo(-6, 5); g.lineTo(-6, 9); g.moveTo(6, 5); g.lineTo(6, 9); g.moveTo(10, -1); g.lineTo(15, -7); }
  if (it.kind === 'charge') { g.moveTo(4, -14); g.lineTo(-7, 2); g.lineTo(1, 2); g.lineTo(-3, 14); g.lineTo(8, -3); g.lineTo(0, -3); g.closePath(); }
  g.stroke(); if (it.kind === 'ball') drawBall(g, 'clasico', 15, clock, clock);
  g.restore();
}
// Ambiente de cada campo: nieve, arena, ascuas o viento
function ambient(id) {
  if (!save.fx) return; const n = { nieve: 46, desierto: 24, volcan: 30, azotea: 14 }[id]; if (!n) return; const w = view.vw, h = view.floor, wind = M ? M.wind : 60;
  for (let i = 0; i < n; i++) { const a = (i * 137.5) % w, b = (i * 71.3) % h, s = 1 + (i % 5) * .35; let x, y;
    if (id === 'nieve') { x = a + Math.sin(clock * s + i) * 18; y = (b + clock * 42 * s) % h; g.fillStyle = '#ffffffe0'; g.beginPath(); g.arc(view.x0 + x, y, 1.4 + s, 0, TAU); g.fill(); }
    if (id === 'volcan') { x = a + Math.sin(clock * s + i) * 14; y = h - (b + clock * 50 * s) % h; g.fillStyle = i % 2 ? '#ff9a3a' : '#f6b04a'; g.globalAlpha = y / h; g.fillRect(view.x0 + x, y, 2 + s, 2 + s); g.globalAlpha = 1; }
    if (id === 'desierto' || id === 'azotea') { blow[i] = ((blow[i] ?? a) + wind * s * .02 + w) % w; g.fillStyle = id === 'azotea' ? '#ffffff80' : '#fff1c0a0'; g.fillRect(view.x0 + blow[i], b, 6 + Math.abs(wind) * .14, 2); } }
}
const blow = [];

// ---------- inicio: cartel con tu cabezón ----------
export const home = { on: false };
// Fondo del inicio: focos de estadio, haces de luz, motas que suben, chispas y papelitos dorados alrededor de la carta
const tw = (x, y, r) => { g.beginPath(); g.moveTo(x, y - r * 2); g.quadraticCurveTo(x, y, x + r * 2, y); g.quadraticCurveTo(x, y, x, y + r * 2); g.quadraticCurveTo(x, y, x - r * 2, y); g.quadraticCurveTo(x, y, x, y - r * 2); };
const BG = new Image(); BG.src = 'img/estadio.webp';
function stadium(w, h, c) {
  const live = lively(), t = live ? clock : 0, L = w - Math.min(w * .42, 380) - 26, cx = L / 2 + 4, cy = h * .5;
  if (BG.complete && BG.naturalWidth) {   // la foto del estadio, a pantalla completa y teñida con el color del jugador
    const k = Math.max(w / BG.naturalWidth, h / BG.naturalHeight), iw = BG.naturalWidth * k, ih = BG.naturalHeight * k;
    g.drawImage(BG, (w - iw) / 2, (h - ih) * .35, iw, ih);
    g.globalCompositeOperation = 'color'; g.globalAlpha = .72; g.fillStyle = c.bg; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'soft-light'; g.globalAlpha = .45; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  } else stadiumDrawn(w, h, L, cx, cy, t);
  extras(w, h, L, cx, cy, t, live);
}
function stadiumDrawn(w, h, L, cx, cy, t) {
  const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#0000'); v.addColorStop(.55, '#0000'); v.addColorStop(1, '#0d0a1f80'); g.fillStyle = v; g.fillRect(0, 0, w, h);
  g.fillStyle = '#0d0a1f2e'; g.beginPath(); g.moveTo(0, h * .62); for (let x = 0; x <= L + 40; x += 9) g.lineTo(x, h * .62 - 6 - Math.abs(Math.sin(x * .37)) * 7 - Math.abs(Math.sin(x * .11)) * 5); g.lineTo(L + 40, h); g.lineTo(0, h); g.fill();   // grada
  for (const [fx, s] of [[L * .1, 1], [L * .9, -1]]) {
    const fy = h * .2, beam = g.createLinearGradient(fx, fy, cx, cy + h * .3); beam.addColorStop(0, '#ffffff3a'); beam.addColorStop(1, '#fff0');
    g.fillStyle = beam; g.beginPath(); g.moveTo(fx - 14, fy); g.lineTo(fx + 14, fy); g.lineTo(cx + s * L * .05 + 60, h); g.lineTo(cx + s * L * .05 - 60, h); g.fill();
    const glow = g.createRadialGradient(fx, fy, 0, fx, fy, h * .2); glow.addColorStop(0, '#ffffffc0'); glow.addColorStop(.25, '#ffffff40'); glow.addColorStop(1, '#fff0'); g.fillStyle = glow; g.fillRect(fx - h * .2, fy - h * .2, h * .4, h * .4);
    g.fillStyle = '#fff'; for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) { g.globalAlpha = .75 + .25 * Math.sin(t * 3 + r + q); g.beginPath(); g.arc(fx + (q - 1.5) * h * .022, fy + (r - 1) * h * .022, h * .007, 0, 7); g.fill(); } g.globalAlpha = 1;
  }
}
function extras(w, h, L, cx, cy, t, live) {
  g.save(); g.translate(cx, cy); g.rotate(t * .06); g.fillStyle = '#ffffff12'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; g.moveTo(0, 0); g.arc(0, 0, h, a, a + .16); } g.fill(); g.restore();   // rayos lentos detrás de la carta
  for (let i = 0; i < 12; i++) {   // motas desenfocadas que suben
    const s = .4 + (i * .37) % .6, x = (i * 71.3 + Math.sin(t * .4 + i) * 18) % L, y = h + 30 - (i * 53.1 + t * 14 * s) % (h + 60), r = 6 + (i * 13) % 14;
    const b = g.createRadialGradient(x, y, 0, x, y, r); b.addColorStop(0, i % 3 ? '#ffffff38' : '#ffd76a4d'); b.addColorStop(1, '#fff0'); g.fillStyle = b; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  if (!live) return;
  for (let i = 0; i < 14; i++) {   // chispas que se encienden y apagan
    const x = (i * 97.7) % L, y = (i * 61.3) % (h * .9) + h * .05, k = Math.max(0, Math.sin(t * 1.6 + i * 2.1)); if (k < .05 || Math.abs(x - cx) < L * .2) continue;
    g.globalAlpha = k * .9; g.fillStyle = '#fff6c2'; tw(x, y, 1.4 + (i % 3) * 1.1); g.fill();
  }
  for (let i = 0; i < 16; i++) {   // papelitos dorados que caen girando
    const s = .5 + (i * .29) % .5, x = (i * 83.9 + Math.sin(t * .7 + i) * 22) % L, y = (i * 47.3 + t * 26 * s) % (h + 30) - 15, a = t * (1.5 + i % 3) + i;
    g.globalAlpha = .85; g.fillStyle = i % 4 ? '#ffd23f' : '#fff6c2'; g.save(); g.translate(x, y); g.rotate(a); g.scale(1, Math.abs(Math.cos(a * 1.3)) + .15); g.fillRect(-4, -2, 8, 4); g.restore();
  } g.globalAlpha = 1;
}
function drawHome() {
  const c = by(CHARS, save.hero), w = view.w, h = view.h, cut = (a, b, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(w * a, 0); g.lineTo(w, 0); g.lineTo(w, h); g.lineTo(w * b, h); g.fill(); };
  g.setTransform(view.k, 0, 0, view.k, 0, 0); g.fillStyle = save.picked ? c.bg : '#d1de2f'; g.fillRect(0, 0, w, h);
  if (save.picked) stadium(w, h, c); else { cut(.36, .24, '#ffffff24'); cut(.56, .44, '#231c4233'); }
  if (false) for (let i = 0; i < 18; i++) { const s = .5 + i % 4 * .3, x = (i * 97.3 + Math.sin(clock * .5 + i) * 14) % (w * .5), y = h - (i * 61.7 + clock * 16 * s) % (h + 20); g.globalAlpha = .16 + i % 3 * .1; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x, y - 6 * s); g.lineTo(x + 5 * s, y); g.lineTo(x, y + 6 * s); g.lineTo(x - 5 * s, y); g.fill(); } g.globalAlpha = 1;
  const z = Math.min(h / 128, w * .46 / 100); g.save(); g.translate(w * .275, h - 81 * z); g.scale(z, z); if (save.picked) { /* la carta la pinta el menú */ } else { drawSilhouette(g, by(CHARS, 'pini'), lookOf(by(CHARS, 'pini')), '#231c42'); g.font = font(50); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#d1de2f'; g.fillText('?', 0, 2); } g.restore();
  if (save.picked) { cut(.565, .505, '#231c42cc'); cut(.575, .515, '#ffffff1f'); cut(.9, .84, '#2b235099'); } else { cut(.565, .505, '#231c42'); cut(.9, .84, '#2b2350'); }
}
requestAnimationFrame(frame);
