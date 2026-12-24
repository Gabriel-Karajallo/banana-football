// ---------- lienzo, partido, controles y marcador ----------
import { save, store, by, FIELDS, BALLS, SUPERS, totalStats, trainOf, CHARS, lookOf } from './data.js';
import { createMatch, step, W, SURPRISES } from './sim.js';
import { paintField, drawCrowd, drawGoal, drawPlayer, drawBall, star, fieldLook, INK } from './draw.js';
import { sfx, setSong, setCrowd } from './audio.js';
const $ = id => document.getElementById(id), TAU = Math.PI * 2;
export const app = $('app');
const cv = $('c'), g = cv.getContext('2d'), GROUND = 108;
export const view = { w: 844, h: 390, s: 1, vw: 1000, vh: 470, floor: 362, x0: 0, k: 1 };
let bg = null, bgKey = '', M = null, cfg = null, paused = false, onEnd = null, clock = 0, last = 0, acc = 0, slow = 0, shake = 0, flash = 0, flashCol = '#fff', bits = [], pops = [], joy = 0, ended = 0, wasReady = [false, false], countShown = 0;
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
  M = createMatch({ p: [{ stats: totalStats(c.me, c.looks[0], trainOf(c.me)), sup: c.me.sup, ai: c.demo ? 1 : null }, { stats: totalStats(c.rival, c.looks[1], [R, R, R]), sup: c.rival.sup, ai: R }], field: F, ball: B, time: c.time, extras: c.extras });
  bits = []; pops = []; slow = shake = flash = joy = ended = acc = 0; paused = false; wasReady = [false, false]; countShown = 0; release();
  $('n0').textContent = c.me.name; $('n1').textContent = c.rival.name;
  $('n0').style.setProperty('--c', c.looks[0].c1); $('n1').style.setProperty('--c', c.looks[1].c1);
  padOf.sup.style.setProperty('--c', SUPERS[c.me.sup].col); $('supName').textContent = SUPERS[c.me.sup].name;
  $('hud').hidden = $('pads').hidden = false; $('banner').hidden = true; app.dataset.play = '1';
  setSong('match', .6); setCrowd(F.id === 'estadio' ? .13 : .05); hud(true);
  if (navigator.wakeLock) navigator.wakeLock.request('screen').then(l => lock = l).catch(() => {});
}
let lock = null;
export function stopMatch() { M = null; $('hud').hidden = $('pads').hidden = true; $('banner').hidden = true; delete app.dataset.play; setSong('menu'); setCrowd(0); release(); if (lock) { lock.release().catch(() => {}); lock = null; } }
export function setPaused(v) { paused = v; release(); setSong('match', v ? .25 : .6); setCrowd(v ? .02 : by(FIELDS, cfg.field).id === 'estadio' ? .13 : .05); }

let hudKey = '';
function hud(force) {
  const m = M, sec = Math.ceil(m.time), a = m.p[0].charge, b = m.p[1].charge, key = [m.score, sec, m.golden, Math.floor(a * 50), Math.floor(b * 50), m.p[0].armed > 0].join();
  if (key === hudKey && !force) return; hudKey = key;
  $('s0').textContent = m.score[0]; $('s1').textContent = m.score[1];
  $('time').textContent = m.golden ? 'ORO' : Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); $('time').classList.toggle('hot', m.golden || sec <= 10);
  padOf.sup.style.setProperty('--q', a * 360 + 'deg'); padOf.sup.classList.toggle('ready', a >= 1 || m.p[0].armed > 0);
  $('c0').style.transform = `scaleX(${a})`; $('c1').style.transform = `scaleX(${b})`; $('c1').classList.toggle('full', b >= 1); $('c0').classList.toggle('full', a >= 1);
}
function banner(text, cls = '', ms = 1500) {
  const b = $('banner'); b.textContent = text; b.className = cls; b.hidden = false; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; clearTimeout(banner.t); banner.t = setTimeout(() => b.hidden = true, ms);
}

// ---------- partículas ----------
function burst(x, y, n, cols, sp = 260, o = {}) {
  if (!save.fx) n = Math.ceil(n / 3);
  for (let i = 0; i < n && bits.length < 260; i++) { const a = Math.random() * TAU, v = sp * (.3 + Math.random() * .7); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + (o.up || 0), t: 0, life: (o.life || .6) * (.6 + Math.random() * .6), r: (o.r || 4) * (.6 + Math.random() * .8), c: cols[i % cols.length], g: o.g ?? 500, s: o.s || 0, a: Math.random() * 6 }); }
}
const pop = (x, y, text, c = '#fff') => pops.push({ x, y, text, c, t: 0 });
function handle(e) {
  const m = M, S = SUPERS;
  if (e.type === 'kick') { sfx('kick', e.v); burst(e.x, e.y, 7, ['#fff', '#ffe14d'], 210, { life: .3, r: 3.5 }); if (e.p === 0) buzz(12); if (e.v > 850) shake = Math.max(shake, .18); }
  else if (e.type === 'head') { sfx('head', e.v); if (e.v > 420) burst(e.x, e.y, 4, ['#fff'], 160, { life: .25, r: 3 }); }
  else if (e.type === 'bounce') { sfx('bounce', e.v); if (e.v > 260) burst(e.x, 4, 4, [fieldLook(cfg.field).floor[1], '#fff'], 90, { up: 60, life: .3, r: 3 }); }
  else if (e.type === 'bar') { sfx('bar'); shake = Math.max(shake, .25); burst(e.x, e.y, 6, ['#fff'], 190, { life: .3 }); }
  else if (e.type === 'land') burst(e.x, 2, 3, ['#ffffffb0'], 70, { up: 20, life: .25, r: 4 });
  else if (e.type === 'jump' || e.type === 'swing') { if (e.p === 0) sfx(e.type); }
  else if (e.type === 'kickman') { sfx('kickman'); burst(e.x, e.y, 6, ['#fff', '#ff7a2f'], 220, { life: .3, s: 1, r: 6 }); }
  else if (e.type === 'stomp') sfx('stomp');
  else if (e.type === 'block') { sfx('block'); pop(e.x, e.y + 40, '¡Paradón!', '#ffe14d'); }
  else if (e.type === 'boom') { sfx('boom'); shake = Math.max(shake, .5); burst(e.x, e.y, 24, ['#ff6a1f', '#ffe14d', '#fff'], 420, { r: 6 }); buzz(40); }
  else if (e.type === 'super') {
    const s = S[e.kind]; sfx('super'); if (e.kind === 'ice') sfx('ice'); if (e.kind === 'quake') { sfx('quake'); shake = 1; }
    flash = .5; flashCol = s.col; slow = Math.max(slow, .32); banner(s.name, 'sup ' + (e.p ? 'r' : 'l'), 1100); burst(e.x, e.y, 26, [s.col, '#fff'], 380, { r: 6, s: 1 }); if (e.p === 0) { buzz([20, 30, 50]); save.supers++; }
  } else if (e.type === 'supershot') { sfx('supershot'); shake = Math.max(shake, .55); burst(e.x, e.y, 18, [S[e.kind].col, '#fff'], 360, { r: 5 }); }
  else if (e.type === 'item') { sfx('item'); pop(e.x, e.y + 30, SURPRISES[e.kind].name, e.p ? '#ff9a8a' : '#c8f06f'); burst(e.x, e.y, 14, ['#ffe14d', '#fff', '#5cc3ff'], 260, { s: 1 }); }
  else if (e.type === 'whistle') { sfx('go'); if (!m.score[0] && !m.score[1] && m.time > m.total - 1) banner('¡A jugar!', '', 800); }
  else if (e.type === 'drop') banner('Balón nuevo', 'small', 800);
  else if (e.type === 'golden') { banner('¡Gol de oro!', 'gold', 1800); sfx('ready'); }
  else if (e.type === 'goal') {
    const mine = e.who === 0; sfx(mine ? 'goal' : 'lost'); slow = .55; shake = .8; joy = 2.6; buzz(mine ? [40, 40, 90] : 60);
    banner(e.own ? '¡En propia!' : mine ? '¡GOOOL!' : 'Gol de ' + cfg.rival.name, mine ? 'goal' : 'bad', 1900);
    const L = cfg.looks[e.who]; burst(e.x, e.y, 40, [L.c1, L.c2, '#ffe14d', '#fff'], 520, { up: 220, life: 1.7, r: 6, s: 2, g: 420 });
  } else if (e.type === 'end') { sfx('end'); ended = .001; }
}

// ---------- bucle ----------
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; clock += dt;
  if (M) { if (!paused) advance(dt); if (M) drawMatch(); }
  else if (home.on) drawHome();
}
function advance(dt) {
  if (slow > 0) { slow -= dt; dt *= .3; }
  acc += dt; const inp = [held, {}];
  while (acc >= 1 / 120) { acc -= 1 / 120; step(M, inp, 1 / 120); for (const e of M.events) handle(e); M.events.length = 0; }
  if (M.state === 'count') { const n = Math.ceil(M.t); if (n !== countShown) { countShown = n; banner(String(n), 'count', 950); sfx('count'); } }
  shake = Math.max(0, shake - dt * 2.4); flash = Math.max(0, flash - dt * 1.6); joy = Math.max(0, joy - dt);
  for (const b of bits) { b.t += dt; b.vy -= b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.s === 2) b.vx *= 1 - dt * 1.5; }
  bits = bits.filter(b => b.t < b.life); for (const p of pops) p.t += dt; pops = pops.filter(p => p.t < 1.2);
  M.p.forEach((p, i) => { const r = p.charge >= 1; if (r && !wasReady[i] && !i) sfx('ready'); wasReady[i] = r; });
  hud();
  if (ended) { ended += dt; if (ended > 1.9 && onEnd) { const f = onEnd, r = M; onEnd = null; store(); f(r, cfg); } }
}

// ---------- pintar ----------
function backdrop(id) { const key = [id, cv.width, cv.height, view.x0].join(); if (key !== bgKey) { bgKey = key; bg = paintField(id, view.vw, view.vh, view.floor, cv.height / view.vh); } g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0, cv.width, cv.height); }
const font = s => `900 ${s}px "Avenir Next Condensed","Roboto Condensed",sans-serif-condensed,"Arial Narrow",system-ui,sans-serif`;
function label(t, x, y, s, c = '#fff') { g.font = font(s); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = s * .28; g.strokeStyle = INK; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y); }
function shadow(x, r, h) { g.globalAlpha = Math.max(.08, .3 - h / 900); g.fillStyle = INK; g.beginPath(); g.ellipse(x, view.floor + 8, Math.max(5, r * (1 - h / 700)), 5, 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
function drawMatch() {
  const m = M, f = view.floor, k = cv.height / view.vh, q = save.fx ? shake * shake * 13 : 0;
  backdrop(cfg.field); g.setTransform(k, 0, 0, k, (-view.x0 + (Math.random() - .5) * q) * k, (Math.random() - .5) * q * k);
  if (cfg.field === 'estadio') drawCrowd(g, view.x0, view.vw, f + 8, clock, joy > 0);
  ambient(cfg.field);
  for (const s of [0, 1]) drawGoal(g, s, f + 6, m.goalH[s], cfg.field, false);
  for (const p of m.p) shadow(p.x, 27 * p.scale, p.y); for (const b of m.balls) shadow(b.x, b.r, b.y);
  for (const it of m.items) item(it);
  for (const i of m.last === 0 ? [1, 0] : [0, 1]) player(m, m.p[i], i);
  for (const b of m.balls) ball(m, b);
  for (const s of [0, 1]) { drawGoal(g, s, f + 6, m.goalH[s], cfg.field, true); const e = m.goalFx[s]; if (e) { g.globalAlpha = .25 + .15 * Math.sin(clock * 8); g.fillStyle = e.k > 1 ? '#c8f06f' : '#5cc3ff'; const x = s ? W - 74 : -10; g.fillRect(x, f - m.goalH[s], 84, m.goalH[s] + 6); g.globalAlpha = 1; } }
  for (const b of bits) { g.globalAlpha = Math.min(1, (b.life - b.t) / b.life * 1.6); g.fillStyle = b.c; const y = f - Math.max(0, b.y); if (b.s === 1) { star(g, b.x, y, b.r); g.fill(); } else if (b.s === 2) { g.save(); g.translate(b.x, y); g.rotate(b.a + b.t * 6); g.fillRect(-b.r, -b.r * .5 * Math.cos(b.t * 9), b.r * 2, b.r * Math.cos(b.t * 9)); g.restore(); } else { g.beginPath(); g.arc(b.x, y, b.r, 0, TAU); g.fill(); } }
  g.globalAlpha = 1;
  for (const p of pops) { g.globalAlpha = Math.min(1, (1.2 - p.t) * 3); label(p.text, Math.max(110, Math.min(890, p.x)), f - p.y - p.t * 38, 25, p.c); } g.globalAlpha = 1;
  if (flash > 0 && save.fx) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = flash * .55; g.fillStyle = flashCol; g.fillRect(0, 0, cv.width, cv.height); g.globalAlpha = 1; }
}
function player(m, p, i) {
  const c = i ? cfg.rival : cfg.me, L = cfg.looks[i], f = view.floor + 8, S = SUPERS[p.sup]; let dance = null, sad = false;
  if (m.state === 'goal') { const won = m.score[i] > (p.seen ?? 0); if (won) dance = L.dance; else sad = true; } else p.seen = m.score[i];
  if (m.state === 'end') { if (m.winner === i) dance = L.dance; else sad = true; }
  g.save(); g.translate(p.x, f - p.y);
  const glow = p.armed || p.giant || p.magnet;
  if (glow || (p.charge >= 1 && m.state === 'play')) { const r = 62 * p.scale + Math.sin(clock * 9) * 4, q = g.createRadialGradient(0, -52 * p.scale, 8, 0, -52 * p.scale, r); q.addColorStop(0, S.col + (glow ? 'ee' : '88')); q.addColorStop(1, S.col + '00'); g.fillStyle = q; g.fillRect(-r, -52 * p.scale - r, r * 2, r * 2); }
  if (p.fast && Math.abs(p.vx) > 80) { g.strokeStyle = '#ffffffa0'; g.lineWidth = 3; g.beginPath(); for (const y of [-20, -48, -80]) { g.moveTo(-Math.sign(p.vx) * 34, y); g.lineTo(-Math.sign(p.vx) * (56 + Math.random() * 16), y); } g.stroke(); }
  g.scale(p.scale, p.scale); if (p.ice) g.translate(Math.sin(clock * 50) * (p.ice < .5 ? 1.6 : 0), 0);
  drawPlayer(g, c, L, { run: p.run, vx: dance || sad ? 0 : p.vx * p.dir, air: p.y > 2 && !dance, kick: p.kickT > 0 ? 1 - p.kickT / .17 : 0, t: clock + i, dance: p.y < 3 ? dance : null, sad, squash: p.squash, flip: p.dir < 0, nod: p.stun ? Math.sin(clock * 22) * .25 : 0 });
  if (p.ice) { g.globalAlpha = .62; g.beginPath(); g.roundRect(-46, -139, 92, 143, 12); g.fillStyle = '#9fe4ff'; g.fill(); g.globalAlpha = 1; g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-32, -112); g.lineTo(-32, -70); g.moveTo(-32, -54); g.lineTo(-32, -44); g.stroke(); }
  if (p.stun) for (let j = 0; j < 3; j++) { const a = clock * 6 + j * 2.1; star(g, Math.cos(a) * 34, -140 + Math.sin(a) * 8, 8); g.fillStyle = '#ffe14d'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); }
  g.restore();
  // Triangulito sobre el tuyo
  if (!i && !cfg.demo && (m.state === 'count' || (m.time > m.total - 4 && !m.golden))) { const y = f - p.y - 147 - Math.abs(Math.sin(clock * 5)) * 8; g.beginPath(); g.moveTo(p.x - 11, y - 14); g.lineTo(p.x + 11, y - 14); g.lineTo(p.x, y); g.closePath(); g.fillStyle = '#ffe14d'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); }
}
function ball(m, b) {
  const f = view.floor + 6, d = b.mode, y = f - b.y, sp = Math.hypot(b.vx, b.vy);
  if (!paused) { b.trail.push([b.x, y]); if (b.trail.length > 11) b.trail.shift(); }
  const col = d ? SUPERS[d.type].col : sp > 760 ? '#ffffff' : null;
  if (col && d?.type !== 'ghost') b.trail.forEach(([x, yy], i) => { g.globalAlpha = i / b.trail.length * (d ? .7 : .3); g.fillStyle = col; g.beginPath(); g.arc(x, yy, b.r * (.35 + i / b.trail.length * (d ? .95 : .55)), 0, TAU); g.fill(); });
  g.globalAlpha = 1;
  if (d?.type === 'fire' && !paused) burst(b.x, b.y, 2, ['#ff6a1f', '#ffe14d', '#ff3d1f'], 110, { life: .35, r: 7, g: -200 });
  g.save(); g.translate(b.x, y); if (d?.type === 'ghost') g.globalAlpha = .1 + .22 * Math.max(0, Math.sin(clock * 17)); if (b.extra && b.extra < 2) g.globalAlpha = .55 + .45 * Math.sin(clock * 20);
  drawBall(g, cfg.ball, b.r, b.rot, clock); g.restore(); g.globalAlpha = 1;
  if (y < -b.r) { const x = b.x; g.beginPath(); g.moveTo(x, 50); g.lineTo(x - 12, 68); g.lineTo(x + 12, 68); g.closePath(); g.fillStyle = '#ffe14d'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); }
}
const ICON = { big: '#c8f06f', small: '#5cc3ff', fast: '#ffe14d', jump: '#ff9a4d', slow: '#c7a4ff', charge: '#ff6fb0', ball: '#fff' };
function item(it) {
  const y = view.floor - it.y; if (it.t < 2 && Math.sin(clock * 18) > .3) return; g.save(); g.translate(it.x, y); g.lineJoin = g.lineCap = 'round';
  g.beginPath(); g.arc(0, 0, 25, 0, TAU); g.fillStyle = ICON[it.kind]; g.fill(); g.lineWidth = 3.5; g.strokeStyle = INK; g.stroke(); g.lineWidth = 4; g.beginPath();
  if (it.kind === 'big') { g.moveTo(-13, 11); g.lineTo(-13, -10); g.lineTo(13, -10); g.lineTo(13, 11); g.moveTo(0, 8); g.lineTo(0, -4); g.moveTo(-5, 1); g.lineTo(0, -4); g.lineTo(5, 1); }
  if (it.kind === 'small') { g.moveTo(-8, 11); g.lineTo(-8, 0); g.lineTo(8, 0); g.lineTo(8, 11); g.moveTo(0, -15); g.lineTo(0, -6); g.moveTo(-5, -10); g.lineTo(0, -5); g.lineTo(5, -10); }
  if (it.kind === 'fast') { g.moveTo(-10, -9); g.lineTo(-1, 0); g.lineTo(-10, 9); g.moveTo(2, -9); g.lineTo(11, 0); g.lineTo(2, 9); }
  if (it.kind === 'jump') { g.moveTo(-9, 12); g.lineTo(9, 7); g.lineTo(-9, 2); g.lineTo(9, -3); g.moveTo(0, -5); g.lineTo(0, -15); g.moveTo(-5, -11); g.lineTo(0, -16); g.lineTo(5, -11); }
  if (it.kind === 'slow') { g.arc(1, -1, 9, Math.PI, 0); g.lineTo(-13, -1); g.moveTo(-6, 5); g.lineTo(-6, 9); g.moveTo(6, 5); g.lineTo(6, 9); g.moveTo(10, -1); g.lineTo(15, -7); }
  if (it.kind === 'charge') { g.moveTo(4, -14); g.lineTo(-7, 2); g.lineTo(1, 2); g.lineTo(-3, 14); g.lineTo(8, -3); g.lineTo(0, -3); g.closePath(); }
  g.stroke(); if (it.kind === 'ball') drawBall(g, 'clasico', 15, clock, clock);
  g.beginPath(); g.arc(0, 0, 18, 3.5, 4.5); g.lineWidth = 3; g.strokeStyle = '#ffffffc0'; g.stroke(); g.restore();
}
// Ambiente de cada campo: nieve, arena, ascuas o viento
function ambient(id) {
  if (!save.fx) return; const n = { nieve: 46, desierto: 24, volcan: 30, azotea: 14 }[id]; if (!n) return; const w = view.vw, h = view.floor, wind = M ? M.wind : 60;
  for (let i = 0; i < n; i++) { const a = (i * 137.5) % w, b = (i * 71.3) % h, s = 1 + (i % 5) * .35; let x, y;
    if (id === 'nieve') { x = a + Math.sin(clock * s + i) * 18; y = (b + clock * 42 * s) % h; g.fillStyle = '#ffffffe0'; g.beginPath(); g.arc(view.x0 + x, y, 1.4 + s, 0, TAU); g.fill(); }
    if (id === 'volcan') { x = a + Math.sin(clock * s + i) * 14; y = h - (b + clock * 50 * s) % h; g.fillStyle = i % 2 ? '#ff9a3a' : '#ffd23f'; g.globalAlpha = y / h; g.fillRect(view.x0 + x, y, 2 + s, 2 + s); g.globalAlpha = 1; }
    if (id === 'desierto' || id === 'azotea') { blow[i] = ((blow[i] ?? a) + wind * s * .02 + w) % w; g.fillStyle = id === 'azotea' ? '#ffffff80' : '#fff1c0a0'; g.fillRect(view.x0 + blow[i], b, 6 + Math.abs(wind) * .14, 2); } }
}
const blow = [];

// ---------- inicio: tu cabezón en su campo ----------
export const home = { on: false, dance: 0 };
function drawHome() {
  const c = by(CHARS, save.hero), L = lookOf(c), id = save.field, z = 1.72, k = cv.height / view.vh;
  backdrop(id); g.setTransform(1, 0, 0, 1, 0, 0);
  const px = 330, X = view.w * .3, zz = view.s * z * view.k, fy = view.h * .86 * view.k;
  g.setTransform(zz, 0, 0, zz, X * view.k - (px) * zz, fy - (view.floor + 20) * zz);
  g.drawImage(bg, view.x0, 0, view.vw, view.vh);
  if (id === 'estadio') drawCrowd(g, view.x0, view.vw, view.floor + 8, clock, false);
  ambient(id); g.globalAlpha = .3; g.fillStyle = INK; g.beginPath(); g.ellipse(px, view.floor + 21, 32, 6, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
  g.save(); g.translate(px, view.floor + 20); if (home.dance > clock) drawPlayer(g, c, L, { t: clock, dance: L.dance }); else drawPlayer(g, c, L, { t: clock }); g.restore();
  // balón dando toquecitos
  const q = (clock * 1.15) % 1, h = Math.sin(q * Math.PI) * 74, r = by(BALLS, save.ball).r; g.save(); g.translate(px + 62, view.floor + 21 - r - h); drawBall(g, save.ball, r, clock * 2, clock); g.restore();
}
export const cheer = () => { home.dance = clock + 2.4; };
requestAnimationFrame(frame);
