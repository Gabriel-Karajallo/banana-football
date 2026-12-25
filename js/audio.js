// ---------- efectos de sonido sintetizados y música de los menús ----------
import { save, MENU_MUSIC } from './data.js';
let ac = null, limit, musicBus, sfxBus, crowdBus, airBus, out, noise, inMenu = true, stale = false, check = 0;

function make() {
  // iPhone: sin esto, el interruptor de silencio deja mudo el juego.
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  ac = new (window.AudioContext || window.webkitAudioContext)();
  limit = ac.createDynamicsCompressor(); limit.threshold.value = -12; limit.ratio.value = 10; limit.attack.value = .002; limit.connect(ac.destination);
  [musicBus, sfxBus, crowdBus, airBus] = [0, 0, 0, 0].map(() => { const g = ac.createGain(); g.gain.value = 0; g.connect(limit); return g; });
  noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // grada: la grabación de estadio; mientras carga, o si falla, un murmullo sintético
  crowdFade = ac.createGain(); crowdFade.connect(crowdBus); const low = ac.createGain(); low.gain.value = .15; low.connect(crowdFade);
  const n = ac.createBufferSource(), f = ac.createBiquadFilter(); n.buffer = noise; n.loop = true; f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = .5; n.connect(f).connect(low); n.start();
  const a = ac; crowdSound(a).then(b => { if (a !== ac) return; const s = a.createBufferSource(); s.buffer = b; s.loop = true; s.connect(crowdFade); s.start(0, Math.random() * b.duration); low.gain.setTargetAtTime(0, a.currentTime, .4); recorded = true; }).catch(() => {});
  loadClips(ac); out = sfxBus; airNodes = null; setAir(airId); if (el) { el.pause(); el = null; } src = null; volume();
}
let crowdFade = null, crowdBuf = null, recorded = false;
// Goles grabados: se cargan al arrancar el audio; mientras no estén, suena el sintético
const clips = {}, CLIPS = { goal: 'sonidos/gol.mp3', lost: 'sonidos/gol-contra.mp3' };
function loadClips(a) { for (const [k, url] of Object.entries(CLIPS)) if (!clips[k]) fetch(url).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b => a.decodeAudioData(b)).then(b => { clips[k] = b; }).catch(() => {}); }
function clip(k, vol) { const b = clips[k]; if (!b) return false; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g).connect(sfxBus); s.start(); return true; }
async function crowdSound(a) {
  if (crowdBuf) return crowdBuf; const r = await fetch('sonidos/estadio.mp3'); if (!r.ok) throw r.status; const b = await a.decodeAudioData(await r.arrayBuffer());
  // El final se funde con el principio para que no se note la vuelta
  const x = b.getChannelData(0), f = Math.round(b.sampleRate * 2.5), n = b.length - f, o = a.createBuffer(1, n, b.sampleRate), y = o.getChannelData(0); y.set(x.subarray(0, n));
  for (let i = 0; i < f; i++) { const q = i / f * Math.PI / 2; y[i] = x[i] * Math.sin(q) + x[n + i] * Math.cos(q); }
  return crowdBuf = o;
}
// La grada sube de golpe con un gol y vuelve poco a poco
export function cheer(k) { if (!ac) return; const t = ac.currentTime, g = crowdFade.gain; g.cancelScheduledValues(t); g.setTargetAtTime(k, t, .08); g.setTargetAtTime(1, t + 2.4, .9); }
export const crowdState = () => ({ recorded, level: crowdLevel, gain: crowdBus?.gain.value, fade: crowdFade?.gain.value, length: crowdBuf?.duration });
function unlock() {
  try {
    if (stale) { stale = false; ac.close().catch(() => {}); ac = null; }
    if (!ac) make();
    playMusic();
    if (ac.state === 'running') return;
    ac.resume().catch(() => {});
    // iOS puede dejar el audio atascado tras una llamada: si el reloj no avanza, se rehace.
    const a = ac, t = a.currentTime; clearTimeout(check);
    check = setTimeout(() => { if (a === ac && !document.hidden && a.currentTime === t) stale = true; }, 700);
  } catch (e) {}
}
for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, unlock, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (ac) (document.hidden ? ac.suspend() : ac.resume()).catch(() => {}); playMusic(); });

let crowdLevel = 0;
export function volume() {
  if (!ac) return; playMusic(); const t = ac.currentTime, on = save.muted ? 0 : 1;
  musicBus.gain.setTargetAtTime(inMenu ? on * save.music / 100 * .6 : 0, t, .25);
  sfxBus.gain.setTargetAtTime(on * save.sfx / 100, t, .02);
  crowdBus.gain.setTargetAtTime(on * save.sfx / 100 * crowdLevel, t, .3);
  airBus.gain.setTargetAtTime(on * save.sfx / 100 * airLevel, t, .3);
}
// La música solo suena en los menús: la canción que cada uno elija de su móvil o, si no hay, la de MENU_MUSIC (data.js).
// La canción propia se guarda en el móvil (IndexedDB) y no sale de él.
let url = '', el = null;
const box = (mode, fn) => new Promise((ok, no) => { const r = indexedDB.open('banana-football-musica', 1); r.onupgradeneeded = () => r.result.createObjectStore('songs'); r.onerror = () => no(r.error); r.onsuccess = () => { const db = r.result, t = db.transaction('songs', mode), q = fn(t.objectStore('songs')); t.oncomplete = () => { db.close(); ok(q.result); }; t.onerror = t.onabort = () => { db.close(); no(t.error); }; }; });
export function menuMusic(v) { inMenu = v; volume(); playMusic(); }
// La de serie se reproduce desde memoria para que al repetirse no haya ni un hueco. from: por dónde iba
let tune = null, src = null, from = 0, since = 0, loading = null;
function stopTune() { if (!src) return; from = (from + ac.currentTime - since) % tune.duration; try { src.stop(); } catch (e) {} src = null; }
function setSong(b) { if (el) { el.pause(); el = null; } stopTune(); if (url) URL.revokeObjectURL(url); url = b ? URL.createObjectURL(b) : ''; playMusic(); }
async function findSong() {
  let b = null; if (save.song) try { const s = await box('readonly', o => o.get('menu')); if (s) b = new Blob([s.data], { type: s.type }); } catch (e) {}
  ready = true; setSong(b);
}
let stopT = 0, ready = false;
function playMusic() {
  clearTimeout(stopT); if (!ac || !ready) return; const want = inMenu && !save.muted && save.music > 0 && !document.hidden;
  if (!want) { stopT = setTimeout(() => { el?.pause(); stopTune(); }, document.hidden ? 0 : 900); return; }
  if (url) {
    if (!el) { el = new Audio(url); el.loop = true; ac.createMediaElementSource(el).connect(musicBus); }
    if (el.paused) el.play().catch(() => {});        // si el móvil aún no deja sonar, se reintenta en el siguiente toque
  } else if (tune) { if (!src) { src = ac.createBufferSource(); src.buffer = tune; src.loop = true; src.connect(musicBus); since = ac.currentTime; src.start(0, from); } }
  else if (MENU_MUSIC && !loading) loading = fetch(MENU_MUSIC).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).then(b => { tune = b; playMusic(); }).catch(() => {}).finally(() => { loading = null; });
}
// Guarda una canción del móvil. Falla si el archivo no se puede reproducir
export async function chooseSong(file) {
  const test = URL.createObjectURL(file);
  try { await new Promise((ok, no) => { const a = new Audio(); a.onloadedmetadata = ok; a.onerror = no; setTimeout(no, 8000); a.preload = 'metadata'; a.src = test; }); } finally { URL.revokeObjectURL(test); }
  const data = await file.arrayBuffer(); await box('readwrite', o => o.put({ data, type: file.type }, 'menu'));
  save.song = file.name.replace(/\.[^.]+$/, ''); setSong(new Blob([data], { type: file.type }));
}
export async function dropSong() { save.song = ''; await box('readwrite', o => o.delete('menu')).catch(() => {}); await findSong(); }
export const songState = () => src ? { tune: true, paused: false, time: (from + ac.currentTime - since) % tune.duration, length: tune.duration } : el && { paused: el.paused, time: el.currentTime, length: el.duration };
findSong();
export function setCrowd(v) { crowdLevel = v; volume(); }
// Ambiente continuo de cada campo: olas, viento, chicharras... [filtro, frecuencia, volumen, vaivenes por segundo, profundidad]
const AIR = { barrio: ['lowpass', 380, .05, .1, .5], playa: ['lowpass', 620, .34, .13, .9], nieve: ['bandpass', 520, .3, .17, .8], azotea: ['bandpass', 430, .2, .21, .7], desierto: ['bandpass', 760, .1, .3, .4], volcan: ['bandpass', 5200, .11, 13, .75], luna: ['lowpass', 170, .5, .08, .4], banana: ['lowpass', 240, .3, .5, .4] };
let airId = null, airLevel = 0, airNodes = null;
export function setAir(id, level = 1) {
  if (ac && (id !== airId || !airNodes)) {
    if (airNodes) for (const n of airNodes) try { n.stop(); } catch (e) {} airNodes = null; const A = AIR[id];
    if (A) { const n = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(), l = ac.createOscillator(), d = ac.createGain(); n.buffer = noise; n.loop = true; f.type = A[0]; f.frequency.value = A[1]; v.gain.value = A[2] * .6; l.frequency.value = A[3]; d.gain.value = A[2] * .5 * A[4]; l.connect(d).connect(v.gain); n.connect(f).connect(v).connect(airBus); n.start(); l.start(); airNodes = [n, l]; }
  }
  airId = id; airLevel = id ? level : 0; volume();
}

function tone(f0, f1, dur, type = 'square', vol = .1, at = 0, bus = out) {
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + dur); o.connect(g).connect(bus); o.start(t); o.stop(t + dur + .02);
}
function hiss(dur, freq, vol, type = 'bandpass', at = 0, bus = out, rise = 0) {
  const t = ac.currentTime + at, n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  n.buffer = noise; n.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = .8;
  g.gain.setValueAtTime(rise ? .0005 : vol, t); if (rise) g.gain.exponentialRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
  n.connect(f).connect(g).connect(bus); n.start(t, Math.random()); n.stop(t + dur + .02);
}
const J = (n = .05) => 1 + (Math.random() - .5) * 2 * n;      // para que un sonido repetido no suene siempre igual
const notes = (l, step, dur, type, vol, at = 0) => l.forEach((f, i) => tone(f, f, dur, type, vol, at + i * step));
const bell = (f, vol, dur = .6, at = 0) => { tone(f, f, dur, 'sine', vol, at); tone(f * 2.76, f * 2.76, dur * .45, 'sine', vol * .4, at); tone(f * 5.4, f * 5.4, dur * .2, 'sine', vol * .2, at); };
const coin = (at = 0, k = 1, v = 1) => { tone(988 * k, 988 * k, .06, 'square', .035 * v, at); tone(1319 * k, 1319 * k, .26, 'square', .035 * v, at + .055); };
const clap = (at, v = 1) => { for (const d of [0, .011, .021]) hiss(.05, 1500 * J(.15), .2 * v, 'bandpass', at + d); };
const whistle = (at, d) => { for (const f of [2150, 2290]) tone(f, f * 1.01, d, 'square', .045, at); hiss(d, 2600, .06, 'bandpass', at); };
// Voces de la grada: varias gargantas desafinadas a través de una vocal. f1 es la altura a la que acaban
function voices(dur, f0, f1, vol, vowel = 700, at = 0, n = 6) {
  const t = ac.currentTime + at, f = ac.createBiquadFilter(), f2 = ac.createBiquadFilter(), g = ac.createGain();
  f.type = f2.type = 'bandpass'; f.frequency.value = vowel; f2.frequency.value = vowel * 1.75; f.Q.value = 3; f2.Q.value = 4;
  g.gain.setValueAtTime(.0005, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.22, dur * .3)); g.gain.setValueAtTime(vol, t + dur * .5); g.gain.exponentialRampToValueAtTime(.0005, t + dur); f.connect(g); f2.connect(g); g.connect(out);
  for (let i = 0; i < n; i++) { const o = ac.createOscillator(), q = J(.22), s = t + Math.random() * .09; o.type = 'sawtooth'; o.frequency.setValueAtTime(f0 * q, s); o.frequency.linearRampToValueAtTime(f1 * q, t + dur); o.connect(f); o.connect(f2); o.start(s); o.stop(t + dur + .02); }
}
const roar = (dur, vol) => { voices(dur, 210, 265, vol * .5, 720); hiss(dur, 950, vol, 'bandpass', 0, out, .14); hiss(dur * .85, 1900, vol * .4, 'bandpass', .08, out, .3); };
const applause = (dur, v, at = 0) => { for (let t = 0; t < dur; t += .03 + Math.random() * .035) hiss(.035, 1100 + Math.random() * 1500, .11 * v * (1 - t / dur * .7), 'bandpass', at + t); };

// Superficie de cada campo: cambia los pasos y el bote del balón
const GROUND = { barrio: 'hard', estadio: 'grass', playa: 'sand', nieve: 'snow', azotea: 'hard', desierto: 'sand', volcan: 'hard', luna: 'metal', banana: 'wood' };
const thud = { hard: v => { tone(105 * J(), 62, .06, 'sine', .16 * v); hiss(.03, 2600, .06 * v); }, grass: v => { hiss(.07, 640 * J(.1), .13 * v); tone(90, 55, .05, 'sine', .1 * v); }, sand: v => hiss(.11, 1050 * J(.12), .13 * v), snow: v => { hiss(.05, 3300 * J(.1), .1 * v); hiss(.06, 2300 * J(.1), .1 * v, 'bandpass', .035); }, metal: v => { tone(310 * J(), 240, .09, 'triangle', .07 * v); tone(100, 60, .06, 'sine', .12 * v); }, wood: v => { tone(172 * J(), 105, .08, 'triangle', .16 * v); hiss(.02, 1400, .06 * v); } };
const ground = () => thud[GROUND[airId] || 'grass'];

const FX = {
  // --- menús ---
  tap: () => { tone(620 * J(), 900, .05, 'triangle', .13); hiss(.02, 3800, .05); },
  tick: () => { tone(1150 * J(.03), 1150, .03, 'square', .035); hiss(.015, 5200, .05); },
  tab: () => { tone(520, 780, .06, 'triangle', .1); hiss(.07, 2600, .05, 'bandpass', 0, out, .03); },
  open: () => { hiss(.2, 1500, .13, 'bandpass', 0, out, .1); tone(330, 660, .13, 'triangle', .09); tone(495, 990, .13, 'triangle', .05, .05); },
  back: () => { hiss(.16, 1100, .1, 'bandpass', 0, out, .05); tone(620, 330, .12, 'triangle', .1); },
  start: () => { tone(110, 440, .32, 'sawtooth', .07); hiss(.4, 1900, .2, 'bandpass', 0, out, .24); tone(90, 38, .3, 'sine', .4, .24); notes([523, 784, 1047], .05, .16, 'square', .045, .22); },
  sweep: () => { hiss(.45, 1250, .24, 'bandpass', 0, out, .22); hiss(.3, 3600, .08, 'bandpass', .1, out, .14); },
  on: () => notes([660, 990], .06, .08, 'triangle', .12), off: () => notes([660, 440], .06, .08, 'triangle', .12),
  slide: v => tone(420 + v * 7, 420 + v * 7, .035, 'triangle', .1),
  modal: () => { hiss(.16, 900, .12, 'bandpass', 0, out, .06); tone(260, 390, .12, 'triangle', .13); }, close: () => tone(390, 250, .1, 'triangle', .11),
  hero: v => { const f = [392, 440, 494, 523, 587, 659, 698, 784, 880][v % 9]; notes([f, f * 1.5], .07, .16, 'square', .045); tone(f / 2, f / 2, .2, 'triangle', .13); hiss(.12, 2400, .07, 'bandpass', 0, out, .06); },
  cloth: () => { hiss(.09, 2100 * J(.1), .15, 'bandpass', 0, out, .03); hiss(.12, 1300 * J(.1), .13, 'bandpass', .08, out, .04); },
  lace: () => { hiss(.05, 3600, .1); hiss(.05, 4300, .1, 'bandpass', .07); tone(150, 80, .07, 'sine', .2, .14); },
  plop: () => tone(300 * J(.08), 880, .08, 'sine', .22),
  whoop: () => { voices(.4, 230, 420, .16, 850, 0, 4); clap(.12, .7); clap(.3, .7); },
  roll: () => { for (const [t, v] of [[0, 1], [.16, .6], [.27, .35], [.34, .2]]) tone(170, 78, .08, 'sine', .3 * v, t); },
  place: () => { hiss(.28, 760, .15, 'bandpass', 0, out, .14); notes([392, 523, 659], .06, .15, 'triangle', .09); },
  paint: v => { hiss(.1, 1700, .1, 'bandpass', 0, out, .04); tone(360 + v * 40, 400 + v * 46, .1, 'sine', .14); },
  coin: v => coin(0, 1 + (v || 0) * .06, .8), coins: () => { for (let i = 0; i < 6; i++) coin(i * .06, 1 + i * .05, .55); },
  buy: () => { hiss(.05, 4200, .16); bell(1568, .12, .7, .04); bell(2093, .09, .8, .12); for (let i = 0; i < 4; i++) coin(.2 + i * .07, 1 + Math.random() * .3, .45); },
  no: () => { tone(196, 185, .1, 'square', .06); tone(147, 139, .2, 'square', .07, .11); },
  gift: () => { notes([523, 659, 784, 1047, 1319], .065, .18, 'triangle', .13); FX.coins(); hiss(.5, 6000, .05, 'highpass', .1, out, .2); },
  train: () => { tone(260, 1040, .3, 'square', .045); tone(130, 520, .3, 'triangle', .16); bell(1568, .1, .5, .26); },
  goalmark: () => { notes([784, 988, 1175, 1568], .075, .22, 'square', .045); bell(2349, .08, .8, .3); },
  cupstart: () => notes([392, 392, 523, 659, 784], .1, .2, 'square', .055),
  row: v => { tone(700 + v * 90, 700 + v * 90, .05, 'triangle', .12); coin(.05, 1 + v * .08, .7); },
  win: () => { [523, 523, 523, 698, 880, 784, 698, 880, 1047].forEach((f, i) => { const at = [0, .12, .24, .36, .52, .68, .8, .92, 1.06][i], d = i === 8 ? .7 : .15; tone(f, f, d, 'square', .06, at); tone(f / 2, f / 2, d, 'triangle', .13, at); }); applause(1.8, .8, .3); },
  sad: () => { [392, 370, 349, 262].forEach((f, i) => { tone(f, f * (i === 3 ? .92 : .985), i === 3 ? .7 : .22, 'triangle', .16, i * .24); tone(f / 2, f / 2 * .98, i === 3 ? .7 : .22, 'sawtooth', .035, i * .24); }); },
  champion: () => { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => { const at = [0, .14, .28, .42, .66, .8, .94][i], d = i === 6 ? 1.1 : .2; for (const [k, v] of [[1, .055], [1.5, .03], [.5, .05]]) tone(f * k, f * k, d, 'square', v, at); }); roar(3, .4); applause(3.2, 1, .5); for (let i = 0; i < 4; i++) FX.firework(.9 + i * .45); },
  // --- partido: cuenta, silbato y reloj ---
  count: v => { tone(v === 1 ? 554 : 440, v === 1 ? 554 : 440, .16, 'square', .07); tone(90, 45, .16, 'sine', .4); },
  go: () => { whistle(0, .42); voices(.7, 220, 300, .18, 750, .1); },
  end: () => { whistle(0, .22); whistle(.3, .22); whistle(.6, .7); },
  clock: v => { tone(v <= 3 ? 1320 : 990, v <= 3 ? 1320 : 990, .05, 'square', .05); tone(70, 45, .1, 'sine', .3); tone(66, 42, .1, 'sine', .2, .16); },
  golden: () => { bell(1047, .13, 1); bell(1319, .11, 1, .1); bell(1568, .11, 1.2, .2); voices(1.2, 190, 250, .16, 620, .1); },
  // --- movimiento ---
  step: v => ground()(v || .4), land: v => { ground()(1.1); if (v > 500) tone(80, 40, .1, 'sine', .25); }, skid: () => hiss(.13, GROUND[airId] === 'snow' ? 3800 : 1900, .1, 'bandpass', 0, out, .03),
  jump: () => { tone(210 * J(), 470, .12, 'sine', .15); hiss(.09, 1300, .05, 'bandpass', 0, out, .05); },
  swing: () => hiss(.1, 1500 * J(.15), .09, 'bandpass', 0, out, .04),
  stomp: () => { tone(300, 640, .15, 'square', .06); tone(110, 50, .1, 'sine', .3); },
  // --- balón ---
  kick: v => { const p = Math.min(1, v / 1100); tone(200 * J(), 46, .11 + p * .08, 'sine', .28 + p * .35); hiss(.04, 2100 * J(.1), .16 + p * .14); if (v > 750) { hiss(.2, 1250, .12 * p, 'bandpass', .02, out, .02); tone(95, 34, .2, 'sine', .35 * p); } },
  head: v => { tone(340 * J(), 150, .09, 'sine', Math.min(.35, .1 + v / 2200)); tone(720, 520, .03, 'triangle', .07); },
  bounce: v => { const p = Math.min(1, v / 700); tone(155 * J(), 74, .09, 'sine', .3 * p); ground()(.5 * p); },
  bar: () => { bell(1240 * J(.02), .22, .8); tone(1870, 1800, .32, 'sine', .1); tone(140, 60, .1, 'sine', .3); voices(1.1, 260, 165, .2, 560, .08); },
  save: () => { tone(500, 900, .1, 'square', .07); applause(.9, .7, .05); voices(.6, 200, 290, .16, 760); },
  net: () => { hiss(.32, 3300, .22, 'bandpass', 0, out, .03); hiss(.25, 1700, .14, 'bandpass', .05); }, kickman: () => { tone(130, 60, .16, 'square', .1); hiss(.07, 700, .25); voices(.22, 330, 200, .12, 900, .02, 2); },
  near: () => voices(.8, 190, 245, .13, 540),
  goal: () => { if (clip('goal', 1)) return;  roar(3, .55); [523, 659, 784, 1047].forEach((f, i) => { tone(f, f, .2, 'square', .06, i * .1); tone(f / 2, f / 2, .2, 'sawtooth', .04, i * .1); }); tone(311, 311, .5, 'sawtooth', .06, .5); tone(392, 392, .5, 'sawtooth', .06, .5); applause(2.4, 1, .6); for (let i = 0; i < 3; i++) FX.firework(.5 + i * .4); },
  lost: () => { if (clip('lost', .9)) return;  voices(1.5, 250, 140, .3, 520); hiss(1.3, 420, .3, 'bandpass', 0, out, .2); notes([392, 349, 294], .19, .28, 'triangle', .11); },
  firework: (at = 0) => { tone(500, 1500, .22, 'sine', .035, at); tone(120, 38, .3, 'sine', .3, at + .22); hiss(.4, 1500, .2, 'bandpass', at + .22); hiss(.5, 6500, .05, 'highpass', at + .3); },
  drop: () => { tone(900, 300, .2, 'sine', .12); whistle(.1, .16); },
  // --- sorpresas ---
  spawn: () => { bell(1319, .07, .4); bell(1760, .06, .4, .07); }, item: () => notes([880, 1175, 1568], .055, .1, 'triangle', .13),
  i_big: () => { tone(160, 480, .4, 'sawtooth', .06); tone(320, 960, .4, 'triangle', .1); }, i_small: () => { tone(960, 320, .35, 'triangle', .13); tone(480, 160, .35, 'square', .04); },
  i_fast: () => { for (let i = 0; i < 5; i++) tone(500 + i * 170, 600 + i * 170, .05, 'square', .05, i * .045); hiss(.35, 3000, .1, 'bandpass', 0, out, .2); }, i_slow: () => { tone(520, 130, .55, 'triangle', .15); tone(390, 98, .55, 'sine', .15, .04); },
  i_jump: () => { for (let i = 0; i < 3; i++) tone(240 + i * 90, 640 + i * 160, .1, 'sine', .17, i * .1); }, i_charge: () => { tone(200, 1600, .35, 'sawtooth', .05); for (let i = 0; i < 5; i++) hiss(.03, 5000, .14, 'highpass', i * .06); }, i_ball: () => { FX.plop(); FX.roll(); },
  // --- súpers ---
  ready: () => { bell(880, .09, .3); bell(1320, .09, .5, .09); hiss(.3, 5200, .05, 'highpass', .05, out, .15); },
  super: () => { tone(110, 880, .45, 'sawtooth', .09); tone(220, 1760, .45, 'square', .035, .05); hiss(.5, 2400, .14, 'highpass', .08); tone(75, 32, .45, 'sine', .5); voices(.7, 230, 330, .16, 780, .1); },
  s_fire: () => { hiss(.9, 520, .4, 'lowpass', .1, out, .3); for (let i = 0; i < 9; i++) hiss(.025, 2600 + Math.random() * 2000, .16, 'bandpass', .15 + Math.random() * .7); },
  s_ice: () => { for (let i = 0; i < 8; i++) bell(1600 + Math.random() * 1900, .055, .4, i * .045); hiss(.35, 6500, .12, 'highpass', .05, out, .2); }, thaw: () => { for (let i = 0; i < 7; i++) { bell(2100 + Math.random() * 2400, .05, .22, i * .022); hiss(.04, 4500, .12, 'highpass', i * .02); } },
  s_giant: () => { for (let i = 0; i < 4; i++) tone(90 + i * 34, 130 + i * 44, .16, 'sawtooth', .11, i * .13); tone(55, 40, .6, 'sine', .4, .4); }, shrink: () => tone(420, 120, .4, 'triangle', .15),
  s_snake: () => { for (let i = 0; i < 5; i++) tone(i % 2 ? 620 : 340, i % 2 ? 340 : 620, .11, 'sine', .16, .1 + i * .11); hiss(.7, 6200, .1, 'highpass', .1, out, .2); },
  s_teleport: () => { tone(180, 2400, .2, 'sine', .15, .05); tone(2400, 260, .28, 'sine', .13, .28); hiss(.3, 4200, .12, 'bandpass', .05, out, .15); },
  s_magnet: () => { for (let i = 0; i < 6; i++) tone(120, 170, .09, 'square', .055, .1 + i * .1); bell(740, .08, .6, .1); },
  s_ghost: () => { tone(480, 760, .45, 'sine', .11, .1); tone(760, 330, .6, 'sine', .11, .5); tone(486, 768, .45, 'sine', .08, .12); },
  s_quake: () => { tone(70, 30, .9, 'square', .15); hiss(1, 150, .8, 'lowpass'); for (let i = 0; i < 6; i++) hiss(.09, 380, .3, 'bandpass', .1 + Math.random() * .7); },
  s_multi: () => { for (let i = 0; i < 3; i++) { tone(300 + i * 130, 880 + i * 200, .09, 'sine', .22, .12 + i * .13); tone(160, 80, .08, 'sine', .22, .3 + i * .13); } },
  supershot: () => { tone(900, 80, .5, 'sawtooth', .11); hiss(.5, 800, .4); tone(85, 28, .45, 'sine', .6); hiss(.5, 3200, .13, 'bandpass', .05, out, .06); }, boom: () => { tone(120, 28, .5, 'sine', .6); hiss(.45, 480, .55, 'lowpass'); hiss(.12, 2600, .25); },
  // --- detalles propios de cada sitio ---
  a_barrio: () => { for (let i = 0, n = 3 + Math.random() * 3; i < n; i++) tone(2600 * J(.15), 3400 * J(.1), .07, 'sine', .028, i * .11); }, a_playa: () => { for (const t of [0, .32, .56]) { tone(1150, 1650, .1, 'triangle', .035, t); tone(1650, 820, .18, 'triangle', .035, t + .1); } },
  a_estadio: () => { const r = [0, .5, 1, 1.25, 1.5]; for (const t of r) { for (let i = 0; i < 4; i++) clap(t + Math.random() * .04, .28); tone(95, 55, .1, 'sine', .14, t); } }, a_nieve: () => { tone(760, 980, .9, 'sine', .018); hiss(1.4, 900, .07, 'bandpass', 0, out, .7); },
  a_azotea: () => { for (const [t, v] of [[0, 1], [.17, .5], [.34, .5], [.51, 1], [.68, .5], [.85, 1], [1.02, .5]]) clap(t, .42 * v); }, a_desierto: () => { for (const [t, v] of [[0, 1], [.2, .5], [.3, .5], [.4, 1], [.6, .6], [.8, 1]]) clap(t, .4 * v); voices(.5, 260, 390, .08, 900, .85, 3); },
  a_volcan: () => { for (let i = 0; i < 9; i++) hiss(.045, 5600, .06, 'bandpass', i * .07); }, a_luna: () => { for (let i = 0; i < 4; i++) tone([1200, 1500, 1200, 1800][i], [1200, 1500, 1200, 1800][i], .05, 'square', .018, i * .12); }, a_banana: () => { voices(.9, 260, 380, .13, 850, 0, 7); for (const t of [0, .14, .28]) { tone(466, 466, t === .28 ? .5 : .1, 'sawtooth', .035, t); tone(554, 554, t === .28 ? .5 : .1, 'sawtooth', .03, t); } },
};
export const SOUNDS = Object.keys(FX);
// x: en qué punto del campo ocurre (0 a 1000), para que suene a izquierda o derecha
const recent = {};
export function sfx(name, v = 0, x = 500) {
  if (!ac || ac.state !== 'running' || save.muted || !FX[name]) return false; const now = ac.currentTime; if (now - (recent[name] ?? -1) < .035) return false; recent[name] = now;
  try { if (Math.abs(x - 500) > 60 && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-.7, Math.min(.7, (x - 500) / 650)); p.connect(sfxBus); out = p; } FX[name](v); } catch (e) { console.error(name, e); } finally { out = sfxBus; } return true;
}
export const audioState = () => ac && ac.state;
