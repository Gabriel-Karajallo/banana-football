// ---------- menús ----------
import * as D from './data.js';
import { save, store, by, owns, lookOf, setLook, CHARS, KITS, BOOTS, EXTRAS, DANCES, BALLS, FIELDS, COLORS, SUPERS, LEVELS, CUPS, GOALS, STATS, trainOf } from './data.js';
import { app, view, resize, startMatch, stopMatch, setPaused, running, match, home } from './game.js';
import { loadHeads, drawHead, drawPlayer, drawSilhouette, drawBall, shirt, boot, paintField, drawLive, canvas, INK } from './draw.js';
import { newCup, rivalOf, levelOf, roundName, report, table, cupPrize } from './cup.js';
import { sfx, volume, chooseSong, dropSong } from './audio.js';
import * as FX from './fx.js';
const $ = id => document.getElementById(id), all = q => app.querySelectorAll(q);
const hero = () => by(CHARS, save.hero), coin = '<i class="coin"></i>';
const icon = n => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;

// ---------- navegación, con el botón atrás de Android ----------
let here = 'home';
const DRAW = { home: drawHomeUI, quick: drawQuick, cups: drawCups, locker: drawLocker, goals: drawGoals, settings: drawSettings };
function show(id, push = true) {
  for (const s of all('.screen')) s.hidden = s.id !== id; $('home').hidden = id !== 'home' || running(); home.on = id === 'home' && !running(); here = id;
  if (push && id !== 'home') history.pushState({ id }, ''); DRAW[id]();
  if (!booted) { booted = true; if (id === 'home') enter(id); return; } say(id === 'home' ? 'back' : 'open'); FX.curtain(id === 'home' ? -1 : 1); enter(id);
}
let booted = false, said = false;
const say = (n, v) => { said = true; sfx(n, v); };       // sonido propio de un botón: sustituye al toque normal
function enter(id) {
  const q = s => all('#' + id + ' ' + s);
  if (id === 'home') { FX.side(q('nav>*'), 90); FX.rise(q('#me,#topbar>*'), 40, -14); return; }
  FX.rise(q('header>*'), 30, -14); FX.rise(q('.opts>*,#rivals>*,.trophy,.panel,.tile,.train,#goalList li,#fields>*'), 20); FX.side(q('#vs,#stand'), -80); FX.rise(q('#play'), 0, 30);
}
addEventListener('popstate', () => { if (running()) { history.pushState({}, ''); askPause(); } else if (!$('modal').hidden && closeable) { say('close'); closeModal(); } else show('home', false); });
app.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.tab && b.dataset.go) tab = b.dataset.tab;
  if (b.dataset.go) show(b.dataset.go);
  if (b.classList.contains('back')) { history.back(); said = true; }
  if (!said) sfx('tap');
});
app.addEventListener('click', () => { said = false; }, true);
let touchAt = [0, 0];
app.addEventListener('pointerdown', e => { if (running() && $('modal').hidden) return; touchAt = FX.local(e.clientX, e.clientY); const b = e.target.closest('button'); if (!b) return FX.ring(...touchAt, '#ffffff66', 26, 3); FX.ring(...touchAt, '#fff', 44); FX.sparks(...touchAt, b.matches('.main,.big,.trophy') ? 12 : 5); });
let closeable = true;
function modal(html, can = true) { closeable = can; $('modal').hidden = false; const c = $('modal').firstElementChild; c.innerHTML = html; c.scrollTop = 0; say('modal'); FX.rise(c.children, 45, 18); return c; }
function closeModal() { $('modal').hidden = true; }
let toasts = [], toasting = false;
function toast(t) { toasts.push(t); if (!toasting) nextToast(); }
function nextToast() { const t = toasts.shift(); toasting = !!t; $('toast').hidden = !t; if (t) { $('toast').textContent = t; if (t.startsWith('Logro')) { sfx('goalmark'); FX.sparks(app.clientWidth / 2, 34, 22); FX.ring(app.clientWidth / 2, 30, '#d1de2f', 130, 8); } setTimeout(nextToast, 2300); } }
function pay(n) { if (save.coins < n) { say('no'); FX.shudder(document.activeElement?.closest?.('#app button')); for (const c of all('.purse')) FX.shudder(c); toast(`Te faltan ${n - save.coins} monedas`); return false; } save.coins -= n; say('buy'); FX.spill(...touchAt); FX.sparks(...touchAt, 20); FX.ring(...touchAt, '#f2c53c', 110, 9); store(); wallet(); return true; }
function wallet() { for (const c of all('.coins')) FX.count(c, save.coins); }
const purse = () => [...all('.purse')].find(e => e.getClientRects().length);

// ---------- dibujitos ----------
function pic(w, h, fn) { const d = Math.min(devicePixelRatio || 1, 2), c = canvas(w * d, h * d), g = c.getContext('2d'); g.scale(d, d); g.translate(w / 2, h / 2); fn(g, w, h); return c; }
const headPic = (c, extra = 'nada', s = 78) => pic(s, s, g => { const k = s / 100; g.scale(k, k); drawHead(g, c, extra, 1); });
function fit(c) { const r = c.clientWidth, h = c.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (!r) return null; if (c.width !== Math.round(r * d) || c.height !== Math.round(h * d)) { c.width = Math.round(r * d); c.height = Math.round(h * d); } const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, r, h); return [g, r, h]; }
const thumbs = {}; const fieldPic = id => thumbs[id] ||= (() => { const c = paintField(id, 1000, 560, 450, .4); const g = c.getContext('2d'); g.setTransform(.4, 0, 0, .4, 0, 0); drawLive(g, id, 0, 1000, 458, 0, false, true); return c; })();
function seg(el, items, cur, pick) { el.replaceChildren(...items.map(([v, t]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-pressed', v === cur); b.onclick = () => { say('tick'); pick(v); FX.bump(el.querySelector('[aria-pressed=true]'), 1.1); }; return b; })); }

// ---------- inicio ----------
const day = (d = new Date()) => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
function drawHomeUI() { wallet(); const first = !save.picked; $('home').classList.toggle('first', first); $('choose').hidden = !first; for (const e of all('#home .big:not(#choose), #me')) e.hidden = first; $('me').firstElementChild.textContent = hero().name; $('gift').hidden = first || save.gift.day === day(); $('cupNote').textContent = save.cup ? 'Tienes uno a medias' : ''; }
$('gift').onclick = () => {
  if (save.gift.day === day()) return; const y = new Date(); y.setDate(y.getDate() - 1);
  save.gift.streak = save.gift.day === day(y) ? save.gift.streak + 1 : 1; save.gift.day = day(); const n = D.GIFTS[Math.min(save.gift.streak, 7) - 1]; const from = FX.spot($('gift')); save.coins += n; store(); say('gift'); FX.confetti(50, .5); FX.firework(...from, '#f2c53c'); FX.coins(from, purse(), 10, i => { sfx('coin', i); FX.bump(purse()); }); drawHomeUI(); toast(`Regalo del día: ${n} monedas`);
};

// ---------- partido rápido ----------
const Q = () => save.quick;
function rival() { return CHARS.find(c => c.id === Q().rival && c.id !== save.hero) || null; }
function cycle(el, list, kind, key, thumb) {
  const own = [null, ...list.filter(x => owns(kind, x))], i = Math.max(0, own.findIndex(x => x && x.id === Q()[key])), x = own[i];
  const mk = (d, n) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', d < 0 ? 'Anterior' : 'Siguiente'); b.innerHTML = icon(n); b.onclick = () => { say(kind === 'ball' ? 'plop' : 'tick'); const y = own[(i + d + own.length) % own.length]; Q()[key] = y ? y.id : ''; store(); drawQuick(); FX.side([el.children[1]], d * 34); }; return b; };
  const m = document.createElement('div'), p = document.createElement('p'); p.innerHTML = `<b>${x ? x.name : kind === 'field' ? 'Campo al azar' : 'Balón al azar'}</b><span>${x ? x.text : 'Entre los que tienes'}</span>`; m.append(thumb(x), p); el.replaceChildren(mk(-1, 'back'), m, mk(1, 'next'));
}
const dice = () => pic(52, 36, g => { g.font = '900 34px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f6efdf'; g.fillText('?', 0, 2); });
function drawQuick() {
  const q = Q(); seg($('q-level'), LEVELS.map((l, i) => [i, l.name]), q.level, v => { q.level = v; store(); drawQuick(); });
  seg($('q-time'), [[60, '1 min'], [90, '1:30'], [120, '2 min']], q.time, v => { q.time = v; store(); drawQuick(); });
  $('q-extras').setAttribute('aria-pressed', q.extras);
  cycle($('q-field'), FIELDS, 'field', 'field', x => x ? pic(52, 36, g => g.drawImage(fieldPic(x.id), -32, -18, 64, 36)) : dice());
  cycle($('q-ball'), BALLS, 'ball', 'ball', x => x ? pic(52, 36, g => drawBall(g, x.id, Math.min(16, x.r * .8), -.3, 1)) : dice());
  const r = rival(), list = [null, ...CHARS.filter(c => c.id !== save.hero)];
  $('rivals').replaceChildren(...list.map(c => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', c === r); b.setAttribute('aria-label', c ? c.name : 'Rival al azar'); b.style.setProperty('--c', c ? c.bg : '#f6efdf'); if (c) b.append(headPic(c, 'nada', 64)); else b.textContent = '?'; b.onclick = () => { q.rival = c ? c.id : ''; say('hero', CHARS.indexOf(c) + 1); store(); vsT = T; drawQuick(); FX.bump($('rivals').querySelector('[aria-pressed=true]'), 1.12); }; return b; }));
}
$('q-extras').onclick = () => { Q().extras = !Q().extras; say(Q().extras ? 'on' : 'off'); store(); drawQuick(); };
const any = l => l[Math.random() * l.length | 0];
function playQuick(again) {
  const q = Q(), me = hero(), r = again?.rival || rival() || any(CHARS.filter(c => c !== me)), mine = lookOf(me);
  play({ me, rival: r, looks: [mine, D.rivalLook(r, mine)], level: q.level, time: q.time, extras: q.extras, field: q.field || any(FIELDS.filter(f => owns('field', f))).id, ball: q.ball || any(BALLS.filter(b => owns('ball', b))).id }, quickEnd);
}
$('play').onclick = () => playQuick();

// ---------- jugar, pausa y resultado ----------
function play(c, end) {
  const go = () => { closeModal(); say('start'); FX.curtain(); for (const s of all('.screen')) s.hidden = true; $('home').hidden = true; home.on = false; startMatch(c, end); full(); };
  if (!save.seenHelp) help(() => { save.seenHelp = true; store(); go(); }); else go();
}
function full() { try { const p = document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }); p?.then(() => screen.orientation?.lock?.('landscape').catch(() => {})).catch(() => {}); } catch (e) {} }
function help(ok) {
  const m = modal(`<h2>Cómo se juega</h2><div class="how"><p><b>Moverse</b>Con el pulgar izquierdo. Puedes deslizar de una flecha a la otra.</p><p><b>Saltar</b>De cabeza también se marca. Mantén pulsado para saltar más.</p><p><b>Chutar</b>Avanzando sale raso. Parado, bombeado. Hacia atrás, muy alto.</p><p><b>Súper</b>Se carga solo. Cuando el rayo se ilumine, púlsalo.</p></div><button class="main" type="button">Entendido</button>`, false);
  m.querySelector('.main').onclick = ok;
}
function askPause() {
  if (!running() || !$('modal').hidden) return; setPaused(true); say('back');
  const cup = !!match().cup, m = modal(`<h2>Pausa</h2><button class="main" id="m-go" type="button">Seguir</button><div class="row"><button id="m-snd" type="button">${save.muted ? 'Activar sonido' : 'Quitar sonido'}</button><button id="m-out" type="button">${cup ? 'Rendirse' : 'Salir'}</button></div>${cup ? '<p>Si te rindes, cuenta como derrota por 3 a 0.</p>' : ''}`, false);
  m.querySelector('#m-go').onclick = () => { say('close'); closeModal(); setPaused(false); };
  m.querySelector('#m-snd').onclick = e => { save.muted = !save.muted; store(); volume(); e.target.textContent = save.muted ? 'Activar sonido' : 'Quitar sonido'; };
  m.querySelector('#m-out').onclick = () => { closeModal(); stopMatch(); store(); if (cup) { finishCup(0, 3); } else show('quick', false); };
}
$('pause').onclick = askPause; addEventListener('askpause', askPause);

function tally(m, c) {                 // estadísticas y monedas
  const [a, b] = m.score, won = m.winner === 0, L = LEVELS[c.level], rows = []; save.games++; save.scored += a; if (!save.used.includes(c.me.id)) save.used.push(c.me.id);
  if (won) { save.wins++; save.streak++; save.bestStreak = Math.max(save.bestStreak, save.streak); if (!b) save.clean++; save.diff = Math.max(save.diff, a - b); if (c.level === 3) save.legend++; if (!save.beaten.includes(c.rival.id)) save.beaten.push(c.rival.id); } else save.streak = 0;
  rows.push([won ? 'Victoria' : 'Por jugar', Math.round((won ? 18 : 6) * L.prize * c.time / 60)]); if (a) rows.push([a === 1 ? '1 gol' : a + ' goles', Math.min(a, 12) * 2]); if (won && !b) rows.push(['Sin encajar', 8]);
  save.coins += rows.reduce((s, r) => s + r[1], 0); store(); return rows;
}
const cash = rows => `<p class="cash">${rows.map(r => `<span>${r[0]}: +${r[1]} ${coin}</span>`).join('')}</p>`;
// Resultado: las monedas van saliendo una a una; si ganas, fiesta
function party(el, won) {
  sfx(won ? 'win' : 'sad'); if (won) { FX.confetti(110, 1.8); const w = app.clientWidth, h = app.clientHeight; [[.16, .3], [.84, .26], [.12, .62], [.88, .6]].forEach(([x, y], i) => { FX.firework(w * x, h * y, FX.PARTY[i % 3], .15 + i * .3); setTimeout(() => el.isConnected && !$('modal').hidden && sfx('firework'), 150 + i * 300); }); }
  FX.side(el.querySelectorAll('.final canvas'), won ? 70 : 40, 90);
  const rows = [...el.querySelectorAll('.cash span')]; if (!FX.lively()) return;
  rows.forEach((r, i) => { r.style.opacity = 0; setTimeout(() => { r.style.opacity = ''; if (!r.isConnected || $('modal').hidden) return; sfx('row', i); FX.bump(r, 1.25); FX.sparks(...FX.spot(r), 6, ['#f2c53c', '#f6efdf'], 150); }, 650 + i * 260); });
}
function score(m, c, a, b) { const f = document.createElement('div'); f.className = 'final'; f.append(headPic(c.me, c.looks[0].extra, 110), `${a} - ${b}`, headPic(c.rival, c.looks[1].extra, 110)); m.querySelector('h2').after(f); }
function quickEnd(m, c) {
  const rows = tally(m, c), won = m.winner === 0; for (const x of goalsCheck(true)) rows.push(['Logro «' + x.name + '»', x.prize]);
  const el = modal(`<h2>${won ? any(['¡Ganaste!', '¡Vaya repaso!', '¡Eres un crack!']) : any(['Has perdido', 'Otra vez será', 'Hoy no era el día'])}</h2>${cash(rows)}<button class="main" id="r-go" type="button">Revancha</button><div class="row"><button id="r-set" type="button">Cambiar partido</button>${navigator.share ? '<button id="r-share" type="button">Compartir</button>' : ''}<button id="r-home" type="button">Inicio</button></div>`, false);
  score(el, c, ...m.score); party(el, won);
  el.querySelector('#r-go').onclick = () => { stopMatch(); playQuick(c); };
  el.querySelector('#r-set').onclick = () => { closeModal(); stopMatch(); show('quick', false); };
  el.querySelector('#r-home').onclick = () => { closeModal(); stopMatch(); goHome(); };
  const s = el.querySelector('#r-share'); if (s) s.onclick = () => navigator.share({ title: 'Banana Football', text: `${c.me.name} ${m.score[0]} - ${m.score[1]} ${c.rival.name} en Banana Football`, url: location.href.split('#')[0] }).catch(() => {});
}
function goHome() { if (history.state?.id) history.back(); else show('home', false); }

// ---------- torneos ----------
let cupLevel = 1;
function drawCups() {
  const B = $('cupBody'), cup = save.cup; $('cupLevel').hidden = !!cup;
  if (!cup) {
    $('cupTitle').textContent = 'Torneos'; seg($('cupLevel'), LEVELS.map((l, i) => [i, l.name]), cupLevel, v => { cupLevel = v; drawCups(); });
    B.replaceChildren(...CUPS.map(c => { const b = document.createElement('button'), n = save.cups[c.id] || 0; b.type = 'button'; b.className = 'trophy'; b.style.setProperty('--c', c.col); b.innerHTML = `${icon('cup')}<b>${c.name}</b><span>${c.text}</span><em>${Math.round(c.prize * (1 + cupLevel * .35))} ${coin}${n ? ` · Ganado ${n === 1 ? '1 vez' : n + ' veces'}` : ''}</em>`; b.onclick = () => { save.cup = newCup(c.id, save.hero, cupLevel); store(); say('cupstart'); FX.curtain(); drawCups(); enter('cups'); }; return b; })); return;
  }
  const info = by(CUPS, cup.id), left = document.createElement('div'); left.className = 'panel left'; $('cupTitle').textContent = info.name + (cup.state === 'on' ? ': ' + roundName(cup).toLowerCase() : ''); B.replaceChildren(left);
  if (cup.id === 'copa') {
    const t = document.createElement('div'); t.className = 'tree';
    ['Cuartos', 'Semifinales', 'Final'].forEach((n, r) => { const col = document.createElement('div'); col.innerHTML = `<h3>${n}</h3>`; for (let i = 0; i < [4, 2, 1][r]; i++) { const m = cup.rounds[r]?.[i], d = document.createElement('div'); d.className = 'tie'; for (const s of [0, 1]) { const p = document.createElement('p'); if (m) { const c = by(CHARS, m[s]); p.append(headPic(c, 'nada', 34), c.name); if (m.length > 2) { p.insertAdjacentHTML('beforeend', `<b>${m[2 + s]}</b>`); if (m[2 + s] < m[3 - s]) p.classList.add('out'); } if (c.id === cup.hero) p.classList.add('me'); } d.append(p); } col.append(d); } t.append(col); });
    left.append(t);
  } else if (cup.id === 'liga') {
    const t = document.createElement('table'); t.innerHTML = '<tr><th></th><th>Jugador</th><th>PJ</th><th>G</th><th>E</th><th>P</th><th>DG</th><th>Pts</th></tr>';
    table(cup).forEach((r, i) => { const c = by(CHARS, r.id), tr = document.createElement('tr'); if (r.id === cup.hero) tr.className = 'me'; tr.innerHTML = `<td>${i + 1}</td><td></td><td>${r.pj}</td><td>${r.g}</td><td>${r.e}</td><td>${r.p}</td><td>${r.dg > 0 ? '+' : ''}${r.dg}</td><td>${r.pts}</td>`; tr.children[1].append(headPic(c, 'nada', 34), c.name); t.append(tr); }); left.append(t);
  } else {
    const t = document.createElement('div'); t.className = 'steps'; cup.order.forEach((id, i) => { const c = by(CHARS, id), d = document.createElement('div'), r = cup.results[i]; d.className = r ? (r[2] > r[3] ? 'ok' : '') : i === cup.round ? 'now' : 'no'; d.append(headPic(c, 'nada', 80)); d.insertAdjacentHTML('beforeend', `<span>${r ? r[2] + ' - ' + r[3] : i <= cup.round ? c.name : '?'}</span>`); t.append(d); }); left.append(t);
  }
  const n = document.createElement('div'); n.className = 'panel next'; const me = by(CHARS, cup.hero);
  if (cup.state === 'on') {
    const c = by(CHARS, rivalOf(cup)), f = by(FIELDS, cup.field); n.innerHTML = `<b>${me.name} contra ${c.name}</b><span>${f.name}, ${LEVELS[levelOf(cup)].name.toLowerCase()}</span>`;
    const mine = lookOf(me), rl = D.rivalLook(c, mine); n.append(pic(230, 156, g => { for (const [x, ch, l, k] of [[-52, me, mine, false], [52, c, rl, true]]) { g.save(); g.translate(x, 74); g.scale(.95, .95); drawPlayer(g, ch, l, { t: 1, flip: k }); g.restore(); } }));
    n.lastChild.style.objectFit = 'contain'; n.insertAdjacentHTML('beforeend', '<button class="main" type="button">Jugar</button><button type="button">Abandonar torneo</button>');
    const [go, out] = n.querySelectorAll('button'); go.onclick = playCup; out.onclick = () => { const m = modal('<h2>¿Abandonar el torneo?</h2><p>Se pierde lo que llevas jugado.</p><div class="row"><button type="button">Abandonar</button><button class="main" type="button">Seguir jugando</button></div>'); const [a, b] = m.querySelectorAll('button'); a.onclick = () => { save.cup = null; store(); say('sad'); closeModal(); drawCups(); }; b.onclick = () => { say('close'); closeModal(); }; };
  } else {
    const won = cup.state === 'won'; n.innerHTML = `<b>${won ? '¡Campeón!' : cup.id === 'liga' ? `Has quedado ${cup.place}.º` : 'Eliminado'}</b>`; n.append(pic(170, 176, g => { g.translate(0, 82); drawPlayer(g, me, lookOf(me), { t: 1.35, dance: won ? 'saltos' : null, sad: !won }); })); n.lastChild.style.objectFit = 'contain';
    n.insertAdjacentHTML('beforeend', `<span>Premio: ${cup.paid} ${coin}</span><button class="main" type="button">Terminar</button>`); n.querySelector('button').onclick = () => { save.cup = null; store(); drawCups(); };
  }
  B.append(n);
}
function playCup() {
  const cup = save.cup, me = by(CHARS, cup.hero), r = by(CHARS, rivalOf(cup)), mine = lookOf(me);
  play({ me, rival: r, looks: [mine, D.rivalLook(r, mine)], level: levelOf(cup), time: 60, extras: true, field: cup.field, ball: cup.ball }, (m, c) => {
    const rows = tally(m, c), won = m.winner === 0, s = m.score, el = modal(`<h2>${won ? '¡Ganaste!' : 'Has perdido'}</h2>${cash(rows)}<button class="main" type="button">Continuar</button>`, false); score(el, c, ...s); party(el, won);
    // Se apunta ya, para que cerrar el juego no permita repetir el partido
    settle(s[0], s[1]); el.querySelector('.main').onclick = () => { closeModal(); stopMatch(); show('cups', false); goalsCheck(); cupEnd(); };
  });
  const tag = () => match() ? match().cup = true : setTimeout(tag, 100); tag();
}
function settle(a, b) { const cup = save.cup; if (report(cup, a, b) !== 'on') { const full = by(CUPS, cup.id).prize; cup.paid = cupPrize(cup, full); save.coins += cup.paid; if (cup.state === 'won') save.cups[cup.id] = (save.cups[cup.id] || 0) + 1; } store(); }
function finishCup(a, b) { save.games++; save.streak = 0; settle(a, b); show('cups', false); goalsCheck(); cupEnd(); }
function cupEnd() { const s = save.cup?.state; if (!s || s === 'on') return; if (s !== 'won') return say('sad'); say('champion'); FX.confetti(170, 3); for (let i = 0; i < 7; i++) FX.firework(app.clientWidth * (.1 + Math.random() * .8), app.clientHeight * (.15 + Math.random() * .4), FX.PARTY[i % 3], .3 + i * .4); }

// ---------- vestuario ----------
let tab = 'hero', sub = 'kit', trying = null, T = 0;
const TABS = [['hero', 'Jugador'], ['kit', 'Equipación'], ['boots', 'Botas'], ['extra', 'Accesorio'], ['dance', 'Festejo'], ['ball', 'Balón'], ['field', 'Campo']];
const LISTS = { kit: KITS, boots: BOOTS, extra: EXTRAS, dance: DANCES, ball: BALLS, field: FIELDS };
const worn = k => k === 'ball' ? save.ball : k === 'field' ? save.field : lookOf(hero())[k];
function wear(k, id) { if (k === 'ball' || k === 'field') { save[k] = id; save.quick[k] = id; store(); } else setLook(hero(), { [k]: id }); }
const plusText = p => p.map((v, i) => v ? `+${v} ${['vel.', 'salto', 'tiro'][i]}` : '').filter(Boolean).join(', ');
function thumbFor(k, x) {
  const L = lookOf(hero());
  if (k === 'kit') return pic(80, 66, g => shirt(g, D.dress({ ...D.rawLook(hero()), kit: x.id }), -34, -30, 68, 60));
  if (k === 'boots') return pic(80, 66, g => { const q = x.fx ? 1.75 : 2.1; g.scale(q, q); g.translate(x.fx === 'wing' ? -1 : -5, -2); boot(g, x, 1); });
  if (k === 'extra') return pic(90, 80, g => { g.translate(0, 8); g.scale(.68, .68); drawHead(g, hero(), x.id, 1); });
  if (k === 'dance') return pic(90, 80, g => { g.translate(0, 38); g.scale(.45, .45); drawPlayer(g, hero(), L, { t: { giro: .1, avion: .3, voltereta: .3, robot: .2, ola: .3 }[x.id] || .2, dance: x.id }); });
  if (k === 'ball') return pic(80, 66, g => drawBall(g, x.id, x.r * 1.2, -.3, 1));
  return pic(130, 68, g => { g.beginPath(); g.roundRect(-60, -32, 120, 64, 6); g.clip(); g.drawImage(fieldPic(x.id), -60, -34, 120, 67); });
}
// La primera vez se entra solo a elegir: se toca una cara y se confirma
let choice = null;
const WEAR = { kit: 'cloth', boots: 'lace', extra: 'plop', dance: 'whoop', ball: 'roll', field: 'place' };
const picked = () => FX.bump($('grid').querySelector('[aria-pressed=true],.see'), 1.08);
function drawLocker() {
  const first = !save.picked; $('locker').classList.toggle('first', first); if (first) { tab = 'hero'; if (choice) save.hero = choice.id; }
  wallet(); const c = hero(), L = lookOf(c), G = $('grid');
  $('tabs').replaceChildren(...TABS.map(([k, n]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.setAttribute('aria-pressed', k === tab); b.onclick = () => { tab = k; sub = 'kit'; trying = null; G.scrollTop = 0; say('tab'); drawLocker(); FX.rise(G.children, 16, 22); FX.bump($('tabs').querySelector('[aria-pressed=true]'), 1.08); }; return b; }));
  $('subs').hidden = tab !== 'kit'; if (tab === 'kit') seg($('subs'), [['kit', 'Diseño'], ['c1', 'Color 1'], ['c2', 'Color 2'], ['c3', 'Pantalón'], ['num', 'Dorsal']], sub, v => { sub = v; trying = null; drawLocker(); FX.rise(G.children, 12); });
  G.className = ''; const info = $('info'), [b1, s1] = info.children; b1.textContent = c.name; s1.textContent = c.nick || 'Súper: ' + SUPERS[c.sup].name; $('buy').hidden = true;
  if (first) { b1.textContent = choice ? c.name : '¿Quién eres?'; s1.textContent = choice ? 'Súper: ' + SUPERS[c.sup].name : 'Toca una cara'; $('buy').hidden = !choice; $('buy').textContent = 'Jugar con ' + c.name; }
  if (tab === 'hero') {
    G.className = 'hero'; const S = SUPERS[c.sup]; if (!first) s1.textContent = 'Súper: ' + S.name;
    const tiles = CHARS.map(x => { const b = document.createElement('button'); b.type = 'button'; b.className = 'tile'; b.style.setProperty('--c', x.bg); b.setAttribute('aria-pressed', x === c && (!first || !!choice)); b.append(headPic(x, 'nada', 90)); b.insertAdjacentHTML('beforeend', `<span>${x.name}</span>`); b.onclick = () => { if (first) choice = x; else { save.hero = x.id; store(); } say('hero', CHARS.indexOf(x)); hop(); drawLocker(); picked(); }; return b; });
    const note = document.createElement('div'); note.className = 'tile'; note.style.cssText = 'background:none;border:0;color:#fff;justify-content:center;font-size:14px;text-align:center'; note.textContent = first && !choice ? '' : S.text;
    const tr = document.createElement('div'); tr.className = 'train'; const now = trainOf(c), base = D.totalStats(c, L);
    STATS.forEach((n, i) => { const full = now[i] >= D.TRAIN_MAX, p = D.trainPrice(now[i]), b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<span>${n}</span><em>${full ? 'Al máximo' : `Subir ${p} ${coin}`}</em><i class="bar" style="--a:${base[i] / 14 * 100}%;--v:${(base[i] + now[i] * .6) / 14 * 100}%"></i>`; b.onclick = () => { if (full) { say('no'); return toast('Ya está al máximo'); } if (pay(p)) { sfx('train'); const t = [...now]; t[i]++; save.train[c.id] = t; store(); hop(); drawLocker(); FX.bump(G.querySelectorAll('.train button')[i], 1.08); } }; tr.append(b); });
    G.replaceChildren(...tiles, note, ...(first ? [] : [tr])); return;
  }
  if (tab === 'kit' && sub[0] === 'c') {
    G.className = 'colors'; G.replaceChildren(...COLORS.map(x => { const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', x); b.setAttribute('aria-label', 'Color ' + x); b.setAttribute('aria-pressed', L[sub] === x); b.onclick = () => { if (by(KITS, L.kit).fix) { say('no'); return toast(`La equipación ${by(KITS, L.kit).name} tiene sus propios colores`); } say('paint', COLORS.indexOf(x) % 12); FX.sparks(...touchAt, 12, [x, '#f6efdf']); setLook(c, { [sub]: x }); drawLocker(); picked(); }; return b; })); return;
  }
  if (tab === 'kit' && sub === 'num') {
    G.className = 'num'; const mk = (d, t) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-label', `Dorsal ${t}`); b.onclick = () => { say('tick'); setLook(c, { num: (L.num + d + 98) % 99 + 1 }); drawLocker(); FX.bump(G.querySelector('b'), 1.2); }; return b; }, n = document.createElement('b'); n.textContent = L.num; G.replaceChildren(mk(-10, '−10'), mk(-1, '−1'), n, mk(1, '+1'), mk(10, '+10')); return;
  }
  const k = tab, cur = worn(k); G.className = { field: 'wide', boots: 'boots' }[k] || '';
  G.replaceChildren(...LISTS[k].map(x => {
    const b = document.createElement('button'), own = owns(k, x); b.type = 'button'; b.className = 'tile' + (trying === x ? ' see' : ''); b.setAttribute('aria-pressed', cur === x.id && !trying); b.append(thumbFor(k, x));
    b.insertAdjacentHTML('beforeend', `<span>${x.name}</span>${k === 'boots' && plusText(x.plus) ? `<small>${x.plus.every(v => v === 2) ? '+2 en todo' : plusText(x.plus)}</small>` : ''}${own ? '' : `<em>${coin}${x.price}</em>`}`);
    b.onclick = () => { if (own) { trying = null; wear(k, x.id); } else trying = x; say(WEAR[k]); hop(); drawLocker(); picked(); }; return b;
  }));
  const x = trying || by(LISTS[k], cur); b1.textContent = x.name; s1.textContent = k === 'boots' ? (x.plus.every(v => v === 2) ? '+2 en todo' : plusText(x.plus) || 'Sin mejoras') : x.text || c.name;
  if (trying) { const b = $('buy'); b.hidden = false; b.innerHTML = `Comprar por ${trying.price} ${coin}`; }
}
$('buy').onclick = () => { if (!save.picked) { if (!choice) return; save.picked = true; save.hero = choice.id; store(); said = true; sfx('win'); FX.confetti(110, 1.2); return goHome(); } const x = trying; if (!x || !pay(x.price)) return; save.owned.push(tab + ':' + x.id); trying = null; wear(tab, x.id); sfx(WEAR[tab]); FX.confetti(45, .5); hop(); drawLocker(); goalsCheck(); };
let hopT = 0; const hop = () => { hopT = T; };
function drawStage() {
  const f = fit($('stage')); if (!f) return; const [g, w, h] = f, c = hero(), L = { ...lookOf(c) }, blank = !save.picked && !choice;
  if (trying && L[tab] !== undefined) Object.assign(L, D.dress({ ...D.rawLook(c), [tab]: trying.id }));
  const field = tab === 'field' ? (trying?.id || save.field) : null, ball = tab === 'ball' ? (trying?.id || save.ball) : null;
  if (field) { const t = fieldPic(field), k = Math.max(w / t.width, h / t.height); g.imageSmoothingEnabled = true; g.drawImage(t, (w - t.width * k) / 2, h - t.height * k, t.width * k, t.height * k); }
  else { g.fillStyle = blank ? '#d1de2f' : c.bg; g.fillRect(0, 0, w, h); for (const [a, b, col] of [[.62, .3, '#ffffff24'], [1.02, .72, '#231c4233']]) { g.fillStyle = col; g.beginPath(); g.moveTo(w * a, 0); g.lineTo(w * 1.1, 0); g.lineTo(w * 1.1, h); g.lineTo(w * b, h); g.fill(); } }
  if (FX.lively() && !field && !blank) { const q = Math.min(1, (T - hopT) * 1.8); g.save(); g.translate(w / 2, h * .52); g.rotate(T * .12); g.globalAlpha = .13 + (1 - q) * .3; g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.moveTo(0, 0); g.lineTo(Math.cos(a - .1) * h, Math.sin(a - .1) * h); g.lineTo(Math.cos(a + .1) * h, Math.sin(a + .1) * h); } g.fill(); g.restore(); if (q < 1 && T > 1) { g.globalAlpha = 1 - q; g.lineWidth = 7 * (1 - q); g.strokeStyle = '#fff'; g.beginPath(); g.ellipse(w / 2, h - 20, w * .55 * q, 26 * q, 0, 0, 7); g.stroke(); } g.globalAlpha = 1; }
  if (blank) { const k = Math.min(h / 150, w / 100), p = by(CHARS, 'pini'); g.save(); g.translate(w / 2, h - 81 * k); g.scale(k, k); drawSilhouette(g, p, lookOf(p), '#231c42'); g.restore(); text(g, '?', w / 2, h - 80 * k, 50 * k, '#d1de2f'); return; }
  const room = trying || !save.picked ? 62 : 14, big = Math.min((h - 74 - room) / 138, w / 96), zoom = field ? .62 : ball ? .8 : 1, up = Math.max(0, Math.sin(Math.min(1, (T - hopT) * 3) * Math.PI)) * 14;
  g.save(); g.translate(w / 2 - (ball ? 24 : 0), h - room - 4); g.scale(big * zoom, big * zoom); g.fillStyle = INK; g.globalAlpha = .28; g.beginPath(); g.ellipse(0, 1, 30, 5, 0, 0, 7); g.fill(); g.globalAlpha = 1; g.translate(0, -up); drawPlayer(g, c, L, { t: T, dance: tab === 'dance' ? (trying?.id || L.dance) : null, kick: tab === 'boots' && T % 2.2 < .3 ? (T % 2.2) / .3 : 0 }); g.restore();
  if (ball) { const B = by(BALLS, ball), q = (T * 1.1) % 1; g.save(); g.translate(w / 2 + 48, h - room - B.r * big - Math.sin(q * Math.PI) * 90 * big * B.bounce); g.scale(big, big); drawBall(g, ball, B.r, T * 2, T); g.restore(); }
}
let vsT = 0;
function drawVs() {
  const f = fit($('vs')); if (!f) return; const [g, w, h] = f, me = hero(), r = rival(), mine = lookOf(me), k = Math.min(h / 164, w / 230), q = Math.min(1, (T - vsT) * 3.5), e = FX.lively() ? (1 - q) ** 3 : 0;
  if (FX.lively()) for (const [x, c] of [[.27, me], [.73, r]]) { g.save(); g.translate(w * x, h * .5); g.rotate(T * .15 * (x < .5 ? 1 : -1)); g.globalAlpha = .16; g.fillStyle = c ? c.bg : '#6a5cae'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; g.moveTo(0, 0); g.lineTo(Math.cos(a - .14) * h * .5, Math.sin(a - .14) * h * .5); g.lineTo(Math.cos(a + .14) * h * .5, Math.sin(a + .14) * h * .5); } g.fill(); g.restore(); }
  for (const [x, c, L, fl] of [[w * .27, me, mine, false], [w * .73, r, r && D.rivalLook(r, mine), true]]) {
    g.fillStyle = INK; g.globalAlpha = .25; g.beginPath(); g.ellipse(x, h - 24, 34 * k, 6 * k, 0, 0, 7); g.fill(); g.globalAlpha = 1;
    if (c) { g.save(); g.translate(x + (fl ? e * w * .5 : 0), h - 25); g.scale(k, k); drawPlayer(g, c, L, { t: T + (fl ? 1 : 0), flip: fl }); g.restore(); } else text(g, '?', x, h * .5, 90 * k, '#f6efdf');
    text(g, c ? c.name : 'Al azar', x, h - 10, 18, '#f6efdf');
  }
  text(g, 'VS', w / 2, h * .45, 34 * k * (1 + e * .9 + (FX.lively() ? Math.sin(T * 4) * .04 : 0)), '#d1de2f');
}
function text(g, t, x, y, s, c) { g.font = `900 ${s}px "Avenir Next Condensed","Roboto Condensed",sans-serif-condensed,"Arial Narrow",system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.fillStyle = c; g.fillText(t, x, y); }
let lastT = 0; (function loop(now = 0) { requestAnimationFrame(loop); T += Math.min(.05, (now - lastT) / 1000); lastT = now; if (running()) return; if (here === 'locker') drawStage(); if (here === 'quick') drawVs(); })();

// ---------- logros ----------
function goalsCheck(quiet) { const got = []; for (const x of GOALS) if (!save.goals.includes(x.id) && x.v(save) >= x.goal) { save.goals.push(x.id); save.coins += x.prize; got.push(x); if (!quiet) toast(`Logro: ${x.name}, +${x.prize} monedas`); } store(); wallet(); return got; }
function drawGoals() {
  $('stats').textContent = `${save.games} partidos, ${save.wins} ganados, ${save.scored} goles`;
  $('goalList').innerHTML = GOALS.map(x => { const ok = save.goals.includes(x.id); return `<li class="${ok ? 'ok' : ''}"><b>${x.name}</b><em>${ok ? 'Conseguido' : `${x.prize} ${coin}`}</em><span>${x.text}</span><u>${ok ? '' : Math.min(x.v(save), x.goal) + '/' + x.goal}</u></li>`; }).join('');
}
// ---------- ajustes ----------
function drawSettings() { drawSong(); for (const k of ['music', 'sfx', 'pads']) $('set-' + k).value = save[k]; for (const b of all('[data-set]')) b.setAttribute('aria-pressed', !!save[b.dataset.set]); $('app').querySelector('[data-set=vibrate]').hidden = !navigator.vibrate; }
for (const k of ['music', 'sfx', 'pads']) {
  const el = $('set-' + k); el.oninput = () => { if (save[k] !== +el.value) sfx('slide', +el.value); save[k] = +el.value; save.muted = false; store(); volume(); if (k === 'pads') resize(); }; el.onchange = () => sfx('tap');
  // Con el juego girado, el navegador mide mal el arrastre: se calcula a mano
  const drag = e => { if (!app.classList.contains('turn')) return; e.preventDefault(); const r = el.getBoundingClientRect(), q = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)); el.value = +el.min + q * (el.max - el.min); el.oninput(); };
  el.addEventListener('pointerdown', e => { if (app.classList.contains('turn')) { el.setPointerCapture(e.pointerId); drag(e); } }); el.addEventListener('pointermove', e => { if (e.buttons) drag(e); });
}
for (const b of all('[data-set]')) b.onclick = () => { save[b.dataset.set] = !save[b.dataset.set]; say(save[b.dataset.set] ? 'on' : 'off'); store(); drawSettings(); };
$('again').onclick = () => help(() => { say('close'); closeModal(); });
// Canción del menú: un archivo del propio móvil
function drawSong() { $('set-music').parentElement.hidden = !save.song && !D.MENU_MUSIC; $('song').lastElementChild.textContent = save.song || D.MENU_NAME + '. Toca para poner la tuya'; $('song-x').hidden = !save.song; }
$('song').onclick = () => $('song-file').click();
$('song-file').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (f.size > 40e6) { sfx('no'); return toast('Ese archivo es demasiado grande'); }
  try { await chooseSong(f); if (!save.music) save.music = 60; save.muted = false; store(); volume(); sfx('goalmark'); toast('Canción del menú cambiada'); } catch (x) { sfx('no'); toast('No se puede usar ese archivo'); } drawSettings();
};
$('song-x').onclick = async () => { say('off'); await dropSong(); store(); drawSettings(); };
$('wipe').onclick = () => { const m = modal('<h2>¿Borrar tu progreso?</h2><p>Pierdes las monedas, las compras, los logros y el torneo. No se puede deshacer.</p><div class="row"><button type="button">Borrar</button><button class="main" type="button">Cancelar</button></div>'); const [a, b] = m.querySelectorAll('button'); a.onclick = async () => { await dropSong(); D.wipe(); location.reload(); }; b.onclick = () => { say('close'); closeModal(); }; };

// ---------- arrancar ----------
addEventListener('repaint', () => { for (const k in thumbs) delete thumbs[k]; if (!running()) DRAW[here](); });
addEventListener('relayout', () => { if (here === 'quick' && !running()) drawQuick(); });
document.addEventListener('contextmenu', e => e.preventDefault());
history.replaceState({}, '');
resize(); loadHeads(CHARS, () => show('home', false));
