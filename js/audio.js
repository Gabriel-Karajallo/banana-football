// ---------- sonido y música, todo sintetizado ----------
import { save } from './data.js';
let ac = null, limit, musicBus, sfxBus, crowdBus, noise, next = 0, pos = 0, song = 'menu', duck = 1, stale = false, check = 0;

function make() {
  // iPhone: sin esto, el interruptor de silencio deja mudo el juego.
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  ac = new (window.AudioContext || window.webkitAudioContext)();
  limit = ac.createDynamicsCompressor(); limit.threshold.value = -12; limit.ratio.value = 10; limit.attack.value = .002; limit.connect(ac.destination);
  [musicBus, sfxBus, crowdBus] = [0, 0, 0].map(() => { const g = ac.createGain(); g.gain.value = 0; g.connect(limit); return g; });
  noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // murmullo de la grada
  const n = ac.createBufferSource(), f = ac.createBiquadFilter(); n.buffer = noise; n.loop = true; f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = .5; n.connect(f).connect(crowdBus); n.start();
  next = 0; volume();
}
function unlock() {
  try {
    if (stale) { stale = false; ac.close().catch(() => {}); ac = null; }
    if (!ac) make();
    if (ac.state === 'running') return;
    ac.resume().catch(() => {});
    // iOS puede dejar el audio atascado tras una llamada: si el reloj no avanza, se rehace.
    const a = ac, t = a.currentTime; clearTimeout(check);
    check = setTimeout(() => { if (a === ac && !document.hidden && a.currentTime === t) stale = true; }, 700);
  } catch (e) {}
}
for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, unlock, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (ac) (document.hidden ? ac.suspend() : ac.resume()).catch(() => {}); });

let crowdLevel = 0;
export function volume() {
  if (!ac) return; const t = ac.currentTime, on = save.muted ? 0 : 1;
  musicBus.gain.setTargetAtTime(on * save.music / 100 * .5 * duck, t, .08);
  sfxBus.gain.setTargetAtTime(on * save.sfx / 100, t, .02);
  crowdBus.gain.setTargetAtTime(on * save.sfx / 100 * crowdLevel, t, .3);
}
export function setSong(s, d = 1) { if (s !== song) { song = s; pos = 0; } duck = d; volume(); }
export function setCrowd(v) { crowdLevel = v; volume(); }

function tone(f0, f1, dur, type = 'square', vol = .1, at = 0, bus = sfxBus) {
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + dur); o.connect(g).connect(bus); o.start(t); o.stop(t + dur + .02);
}
function hiss(dur, freq, vol, type = 'bandpass', at = 0, bus = sfxBus, rise = 0) {
  const t = ac.currentTime + at, n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  n.buffer = noise; n.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = .8;
  g.gain.setValueAtTime(rise ? .0005 : vol, t); if (rise) g.gain.exponentialRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
  n.connect(f).connect(g).connect(bus); n.start(t, Math.random()); n.stop(t + dur + .02);
}
const whistle = (at, d) => { for (const f of [2150, 2290]) tone(f, f * 1.01, d, 'square', .045, at); hiss(d, 2600, .06, 'bandpass', at); };
const FX = {
  tap: () => tone(520, 760, .07, 'triangle', .14),
  buy: () => [660, 880, 1320].forEach((f, i) => tone(f, f, .12, 'square', .06, i * .07)),
  no: () => tone(200, 140, .16, 'square', .07),
  count: () => tone(440, 440, .14, 'square', .08),
  go: () => whistle(0, .42),
  end: () => { whistle(0, .22); whistle(.3, .22); whistle(.6, .7); },
  jump: () => tone(230, 460, .12, 'sine', .13),
  swing: () => hiss(.09, 1500, .07),
  kick: v => { tone(190, 50, .14, 'sine', Math.min(.6, .25 + v / 2600)); hiss(.05, 1900, .22); },
  head: v => tone(320, 150, .1, 'sine', Math.min(.35, .1 + v / 2200)),
  bounce: v => tone(150, 75, .09, 'sine', Math.min(.28, v / 2400)),
  bar: () => { tone(1240, 1190, .5, 'triangle', .22); tone(1870, 1800, .32, 'sine', .12); },
  kickman: () => { tone(130, 60, .16, 'square', .1); hiss(.07, 700, .25); },
  stomp: () => tone(300, 620, .14, 'square', .07),
  goal: () => { hiss(2.6, 900, .55, 'bandpass', 0, sfxBus, .15); hiss(2.2, 1700, .22, 'bandpass', .1, sfxBus, .3); [523, 659, 784, 1047].forEach((f, i) => { tone(f, f, .2, 'square', .08, i * .1); tone(f / 2, f / 2, .2, 'sawtooth', .05, i * .1); }); },
  lost: () => { hiss(1.6, 420, .4, 'bandpass', 0, sfxBus, .2); [392, 349, 294].forEach((f, i) => tone(f, f * .97, .28, 'triangle', .13, i * .19)); },
  super: () => { tone(110, 880, .5, 'sawtooth', .11); tone(220, 1760, .5, 'square', .05, .05); hiss(.5, 2400, .16, 'highpass', .08); },
  supershot: () => { tone(900, 90, .5, 'sawtooth', .13); hiss(.45, 800, .4); },
  ice: () => [1800, 2400, 3100, 2700].forEach((f, i) => tone(f, f, .18, 'sine', .08, i * .05)),
  quake: () => { tone(70, 32, .7, 'square', .2); hiss(.7, 150, .7, 'lowpass'); },
  boom: () => { tone(140, 35, .35, 'square', .18); hiss(.3, 500, .5, 'lowpass'); },
  block: () => { tone(500, 900, .1, 'square', .09); },
  item: () => [880, 1175, 1568].forEach((f, i) => tone(f, f, .1, 'triangle', .13, i * .06)),
  ready: () => { tone(880, 880, .09, 'square', .05); tone(1320, 1320, .16, 'square', .05, .09); },
  win: () => [523, 523, 523, 698, 880, 784, 698, 880, 1047].forEach((f, i) => tone(f, f, i === 8 ? .7 : .15, 'square', .07, [0, .12, .24, .36, .52, .68, .8, .92, 1.06][i])),
};
export function sfx(name, v = 0) { if (ac && ac.state === 'running' && !save.muted) try { FX[name]?.(v); } catch (e) {} }

// Música por pasos de semicorchea. Notas en semitonos sobre La2 (110 Hz); null es silencio.
const _ = null, SONGS = {
  menu: { bpm: 122, bass: [0, _, 0, _, 7, _, 0, _, 5, _, 5, _, 12, _, 5, _, 7, _, 7, _, 14, _, 7, _, 0, _, 0, _, 7, _, 3, _],
    lead: [24, _, 27, 24, _, 31, _, 29, 27, _, 29, _, 24, _, _, _, 26, _, 29, 26, _, 34, _, 31, 27, _, 24, _, 24, _, _, _, 31, _, 31, 34, _, 36, _, 34, 32, _, 29, _, 32, _, _, _, 31, _, 29, 26, _, 29, _, 26, 24, _, _, 24, 27, _, 31, _],
    chord: [[12, 15, 19], [12, 17, 20], [14, 17, 23], [12, 15, 19]], drum: 'k.h.s.hkk.h.s.hh' },
  match: { bpm: 138, bass: [0, 0, _, 0, _, 0, 3, _, 5, 5, _, 5, _, 5, 3, _, 8, 8, _, 8, _, 8, 7, _, 7, 7, _, 7, _, 5, 3, _],
    lead: [_, _, _, _, _, _, _, _, 24, _, 24, 27, _, 24, _, _, _, _, _, _, _, _, _, _, 31, _, 29, 27, _, 26, _, _], chord: [[12, 15, 19], [12, 17, 20], [12, 15, 20], [11, 14, 19]], drum: 'k.h.s.h.k.hks.hh' },
};
setInterval(() => {
  if (!ac || ac.state !== 'running' || save.muted || !save.music) { next = 0; return; }
  const S = SONGS[song], d = 60 / S.bpm / 4, now = ac.currentTime; if (next < now) next = now + .05;
  while (next < now + .22) {
    const at = next - now, hz = n => 110 * 2 ** (n / 12), b = S.bass[pos % S.bass.length], l = S.lead[pos % S.lead.length], q = S.drum[pos % 16], ch = S.chord[(pos >> 3) % 4];
    if (b !== _) tone(hz(b - 12) * 1, hz(b - 12), d * 1.7, 'triangle', .34, at, musicBus);
    if (l !== _) { tone(hz(l), hz(l), d * 1.9, 'square', .06, at, musicBus); tone(hz(l) * 1.006, hz(l) * 1.006, d * 1.9, 'sawtooth', .03, at, musicBus); }
    if (pos % 4 === 2) for (const n of ch) tone(hz(n), hz(n), d * 1.1, 'sawtooth', .032, at, musicBus);
    if (q === 'k') tone(140, 42, .13, 'sine', .5, at, musicBus);
    if (q === 's') hiss(.12, 1700, .22, 'bandpass', at, musicBus);
    if (q === 'h') hiss(.035, 7500, .09, 'highpass', at, musicBus);
    next += d; pos++;
  }
}, 60);
export const audioState = () => ac && ac.state;
