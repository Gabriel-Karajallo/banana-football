// ---------- menús ----------
import * as D from './data.js';
import { save, store, by, owns, lookOf, setLook, CHARS, KITS, BOOTS, EXTRAS, DANCES, BALLS, FIELDS, COLORS, SUPERS, LEVELS, CUPS, GOALS, STATS, TASKS, PASS, trainOf } from './data.js';
import { app, view, resize, startMatch, stopMatch, setPaused, running, match, home } from './game.js';
import { loadHeads, headReady, drawHead, drawPlayer, drawSilhouette, drawBall, shirt, boot, paintField, drawLive, canvas, INK } from './draw.js';
import { newCup, rivalOf, levelOf, roundName, report, table, cupPrize } from './cup.js';
import { sfx, volume, chooseSong, dropSong } from './audio.js';
import * as FX from './fx.js';
const $ = id => document.getElementById(id), all = q => app.querySelectorAll(q);
const hero = () => by(CHARS, save.hero), coin = '<i class="coin"></i>';
const icon = n => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;

// ---------- navegación, con el botón atrás de Android ----------
let here = 'home';
const DRAW = { home: drawHomeUI, quick: drawQuick, modes: drawModes, taquilla: drawTaquilla, tienda: drawShop, upgrade: drawUpgrade, cups: drawCups, locker: drawLocker, goals: drawGoals, settings: drawSettings };
function show(id, push = true) {
  for (const s of all('.screen')) s.hidden = s.id !== id; $('home').hidden = id !== 'home' || running(); home.on = id === 'home' && !running(); here = id;
  if (push && id !== 'home') history.pushState({ id, d: (history.state?.d || 0) + 1 }, ''); DRAW[id]();
  if (!booted) { booted = true; if (id === 'home') enter(id); return; } say(id === 'home' ? 'back' : 'open'); FX.curtain(id === 'home' ? -1 : 1); enter(id);
}
let booted = false, said = false;
const say = (n, v) => { said = true; sfx(n, v); };       // sonido propio de un botón: sustituye al toque normal
function enter(id) {
  const q = s => all('#' + id + ' ' + s);
  if (id === 'home') { FX.side(q('nav>*'), 90); FX.rise(q('#mebar>*,#topbar>*'), 40, -14); return; }
  FX.rise(q('header>*'), 30, -14); FX.rise(q('.opts>*,#rivals>*,.trophy,.panel,.tile,.train,#goalList li,#fields>*,.slot,.tq-coll,#tq-panel .tile,.sh-tabs>*,#sh-grid>*,#g-panel>*,.medal,.up-row,.up-s'), 20); FX.side(q('#vs,#stand,#tq-stand,#up-stand,#sh-stand,#g-feat'), -80); FX.rise(q('#play'), 0, 30);
}
addEventListener('popstate', () => { if (running()) { history.pushState({}, ''); askPause(); } else if (!$('modal').hidden && closeable) { say('close'); closeModal(); } else show(history.state?.id || 'home', false); });
app.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.go === 'taquilla') tq.view = b.dataset.view || 'slots';
  if (b.dataset.go === 'locker') { shop = 'shop' in b.dataset; trying = null; sub = 'kit'; }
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
function nextToast() { const t = toasts.shift(); toasting = !!t; $('toast').hidden = !t; if (t) { $('toast').textContent = t; if (t.startsWith('Desafío')) { sfx('goalmark'); FX.sparks(app.clientWidth / 2, 34, 22); FX.ring(app.clientWidth / 2, 30, '#d1de2f', 130, 8); } setTimeout(nextToast, 2300); } }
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
function drawHomeUI() { goalsCheck(true); wallet();   // así salen también las medallas que ya cumplías antes de que existieran
 const first = !save.picked; $('home').classList.toggle('first', first); $('choose').hidden = !first; for (const e of all('#home .big:not(#choose), #mebar, #hcard, #home .pair')) e.hidden = first; { const n = readyCount(), t = tasksNow(); $('chalN').textContent = n ? `¡${n} por recoger!` : `${t.d.filter(q => q.got).length} de ${t.d.length} hoy`; $('chal').classList.toggle('hot', n > 0); } $('me').querySelector('b').textContent = hero().name; $('hcard').hidden = first; { const c = hero(), tr = trainOf(c), o = cardStats(c, lookOf(c)); $('meOvr').innerHTML = `${o.ovr}<small>${o.pos}</small>`; $('meDot').hidden = !tr.some(n => n < D.TRAIN_MAX && D.trainPrice(n) <= save.coins); } $('gift').hidden = first || save.gift.day === day(); $('cupNote').textContent = save.cup ? 'Tienes un torneo a medias' : 'Torneos contra todo el grupo'; }
// Modos de juego: de momento solo Torneos
function drawModes() {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'trophy'; b.dataset.go = 'cups'; b.style.setProperty('--c', '#e0a63a');
  b.innerHTML = `${icon('cup')}<b>Torneos</b><span>Liga, copa y más contra todo el grupo</span><em>${save.cup ? 'Tienes uno a medias' : 'Gana monedas y trofeos'}</em>`; $('modeBody').replaceChildren(b);
}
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
  const m = document.createElement('div'), p = document.createElement('p'); p.innerHTML = `<small>${icon(kind === 'field' ? 'pitch' : 'ball')}${kind === 'field' ? 'Estadio' : 'Balón'}</small><b>${x ? x.name : kind === 'field' ? 'Campo al azar' : 'Balón al azar'}</b><span>${x ? x.text : 'Entre los que tienes'}</span>`; m.append(thumb(x), p); el.replaceChildren(mk(-1, 'back'), m, mk(1, 'next'));
}
const dice = () => pic(52, 36, g => { g.font = '900 34px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f6efdf'; g.fillText('?', 0, 2); });
function drawQuick() {
  const q = Q(); seg($('q-level'), LEVELS.map((l, i) => [i, l.name]), q.level, v => { q.level = v; store(); drawQuick(); });
  seg($('q-time'), [[60, '1 min'], [90, '1:30'], [120, '2 min']], q.time, v => { q.time = v; store(); drawQuick(); });
  $('q-extras').setAttribute('aria-pressed', q.extras);
  cycle($('q-field'), FIELDS, 'field', 'field', x => x ? pic(52, 36, g => g.drawImage(fieldPic(x.id), -32, -18, 64, 36)) : dice());
  cycle($('q-ball'), BALLS, 'ball', 'ball', x => x ? pic(52, 36, g => drawBall(g, x.id, Math.min(16, x.r * .8), -.3, 1)) : dice());
  const r = rival(), list = [null, ...CHARS.filter(c => c.id !== save.hero)];
  $('rivals').replaceChildren(...list.map(c => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', c === r); b.setAttribute('aria-label', c ? c.name : 'Rival al azar'); b.style.setProperty('--c', c ? c.bg : '#f6efdf'); if (c) b.append(headPic(c, 'nada', 64)); else { b.textContent = '?'; b.className = 'any'; } if (c === r && c) b.insertAdjacentHTML('beforeend', `<i class="ok">${icon('check')}</i>`); b.onclick = () => { q.rival = c ? c.id : ''; say('hero', CHARS.indexOf(c) + 1); store(); vsT = T; drawQuick(); FX.bump($('rivals').querySelector('[aria-pressed=true]'), 1.12); }; return b; }));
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
  c.sup0 = save.supers; const go = () => { closeModal(); say('start'); FX.curtain(); for (const s of all('.screen')) s.hidden = true; $('home').hidden = true; home.on = false; startMatch(c, end); full(); };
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
  { const st = m.st || {}, hi = (k, v) => { save[k] = Math.max(save[k] || 0, v); };   // números de toda la vida para los logros
    save.jumps += st.jumps || 0; save.heads += st.headGoals || 0; save.airGoals += st.airGoals || 0; save.superGoals += st.superGoals || 0; save.posts += st.posts || 0; save.conceded += b;
    hi('maxGoals', a); hi('maxConceded', b); hi('maxHeadsMatch', st.headGoals || 0); if (!a) save.blanks++; if (st.flash) save.flash = 1;
    if (won) { if (st.lastSec) save.lastSecond = 1; hi('comeback', st.maxDown || 0); if (!st.usedSup) save.noSuperWins++; if (!st.jumps) save.noJumpWins++; if (a - b >= 5) save.bigWins++; save.heroWins[c.me.id] = (save.heroWins[c.me.id] || 0) + 1; save.lossStreak = 0; if (!b) { save.cleanStreak++; hi('bestClean', save.cleanStreak); } else save.cleanStreak = 0; }
    else { save.losses++; save.lossStreak++; hi('worstLoss', save.lossStreak); if (b - a === 1) save.oneGoalLoss++; save.cleanStreak = 0; } }
  task('play'); task('goal', a); task('super', save.supers - (c.sup0 ?? save.supers)); if (won) { task('win'); if (!b) task('clean'); if (a - b >= 3) task('rout'); if (c.level >= 2) task('hard'); }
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
  const rows = tally(m, c), won = m.winner === 0; goalsCheck();
  const el = modal(`<h2>${won ? any(['¡Ganaste!', '¡Vaya repaso!', '¡Eres un crack!']) : any(['Has perdido', 'Otra vez será', 'Hoy no era el día'])}</h2>${cash(rows)}<button class="main" id="r-go" type="button">Revancha</button><div class="row"><button id="r-set" type="button">Cambiar partido</button>${navigator.share ? '<button id="r-share" type="button">Compartir</button>' : ''}<button id="r-home" type="button">Inicio</button></div>`, false);
  score(el, c, ...m.score); party(el, won);
  el.querySelector('#r-go').onclick = () => { stopMatch(); playQuick(c); };
  el.querySelector('#r-set').onclick = () => { closeModal(); stopMatch(); show('quick', false); };
  el.querySelector('#r-home').onclick = () => { closeModal(); stopMatch(); goHome(); };
  const s = el.querySelector('#r-share'); if (s) s.onclick = () => navigator.share({ title: 'Banana Football', text: `${c.me.name} ${m.score[0]} - ${m.score[1]} ${c.rival.name} en Banana Football`, url: location.href.split('#')[0] }).catch(() => {});
}
function goHome() { const d = history.state?.d || (history.state?.id ? 1 : 0); if (d) history.go(-d); else show('home', false); }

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
let shop = false;   // Taquilla: elegir jugador y ponerse lo que ya tienes. Tienda: comprar
const TABS = [['hero', 'Jugador'], ['kit', 'Equipación'], ['boots', 'Botas'], ['extra', 'Accesorio'], ['dance', 'Festejo'], ['ball', 'Balón'], ['field', 'Campo'], ['super', 'Súper']];
const LISTS = { kit: KITS, boots: BOOTS, extra: EXTRAS, dance: DANCES, ball: BALLS, field: FIELDS, super: Object.entries(SUPERS).map(([id, s]) => ({ id, ...s })) };
const has = (k, x) => k === 'super' ? D.ownsSup(hero(), x.id) : owns(k, x);   // la súper de cada jugador ya es suya
const worn = k => k === 'ball' ? save.ball : k === 'field' ? save.field : k === 'super' ? D.supOf(hero()) : lookOf(hero())[k];
function wear(k, id) { if (k === 'super') { save.sup[hero().id] = id; store(); } else if (k === 'ball' || k === 'field') { save[k] = id; save.quick[k] = id; store(); } else setLook(hero(), { [k]: id }); }
const plusText = p => p.map((v, i) => v ? `+${v} ${['vel.', 'salto', 'tiro'][i]}` : '').filter(Boolean).join(', ');
function thumbFor(k, x) {
  const L = lookOf(hero());
  if (k === 'kit') return pic(80, 66, g => shirt(g, D.dress({ ...D.rawLook(hero()), kit: x.id }), -34, -30, 68, 60));
  if (k === 'boots') return pic(80, 66, g => { const q = x.fx ? 1.75 : 2.1; g.scale(q, q); g.translate(x.fx === 'wing' ? -1 : -5, -2); boot(g, x, 1); });
  if (k === 'extra') return pic(90, 80, g => { g.translate(0, 8); g.scale(.68, .68); drawHead(g, hero(), x.id, 1); });
  if (k === 'dance') return pic(90, 80, g => { g.translate(0, 38); g.scale(.45, .45); drawPlayer(g, hero(), L, { t: { giro: .1, avion: .3, voltereta: .3, robot: .2, ola: .3 }[x.id] || .2, dance: x.id }); });
  if (k === 'ball') return pic(80, 66, g => drawBall(g, x.id, x.r * 1.2, -.3, 1));
  if (k === 'super') return supPic(x, 80, 66);
  return pic(130, 68, g => { g.beginPath(); g.roundRect(-60, -32, 120, 64, 6); g.clip(); g.drawImage(fieldPic(x.id), -60, -34, 120, 67); });
}
// La primera vez se entra solo a elegir: se toca una cara y se confirma
let choice = null;
const WEAR = { super: 'train', kit: 'cloth', boots: 'lace', extra: 'plop', dance: 'whoop', ball: 'roll', field: 'place' };
// Cartas tipo FIFA: estadísticas ya con botas y entrenamiento, en escala 44–99. La posición sale de su mejor estadística
const rating = n => Math.min(99, Math.round(40 + n * 4)), ROLE = ['EXT', 'DFC', 'DC'], ABBR = STATS.map(n => n.slice(0, 3).toUpperCase());
function cardStats(x, L = lookOf(x)) { const v = D.totalStats(x, L, trainOf(x)).map(rating); return { v, ovr: Math.round(v.reduce((a, b) => a + b) / v.length), pos: L.pos || ROLE[v.indexOf(Math.max(...v))] }; }
const isLight = hex => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * .299 + (n >> 8 & 255) * .587 + (n & 255) * .114 > 140; };
const shade = (hex, k, a = 1) => { const n = parseInt(hex.slice(1), 16), f = v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); return `rgba(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)},${a})`; };
function txt(g, t, x, y, s, col, align = 'center', max = 0) { g.font = `900 ${s}px "Avenir Next Condensed","Roboto Condensed",sans-serif-condensed,"Arial Narrow",system-ui,sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = col; if (max) g.fillText(t, x, y, max); else g.fillText(t, x, y); }
function cardPath(g, x, y, w, h) {   // esquinas de arriba con muesca y punta suave abajo
  const n = w * .11; g.beginPath(); g.moveTo(x + n, y); g.lineTo(x + w - n, y); g.quadraticCurveTo(x + w - n * .85, y + n * .85, x + w, y + n);
  g.lineTo(x + w, y + h * .8); g.bezierCurveTo(x + w, y + h * .9, x + w * .62, y + h * .93, x + w / 2, y + h);
  g.bezierCurveTo(x + w * .38, y + h * .93, x, y + h * .9, x, y + h * .8); g.lineTo(x, y + n); g.quadraticCurveTo(x + n * .85, y + n * .85, x + n, y); g.closePath();
}
// Mide lo que ocupa de verdad la cabeza y los hombros (con gorros, cintas o gafas) para encajarlo sin pisar la media ni el nombre
const busts = new Map();
function bustBox(c, L) {
  const key = c.id + JSON.stringify(L); if (busts.has(key)) return busts.get(key);
  if (!headReady(c.id)) return { top: -150, l: -45, r: 45 };   // sin cara todavía: medida provisional y sin guardar, si no se quedaba encajado el cuerpo entero
  const W = 320, H = 240, cv = canvas(W, H), g = cv.getContext('2d'); g.translate(W / 2, H - 20); drawPlayer(g, c, L, { t: 0 });
  const d = g.getImageData(0, 0, W, H).data; let top = -1, l = W, r = 0;
  for (let y = 0; y < H && top < 0; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 24) { top = y; break; }
  if (top < 0) return { top: -150, l: -45, r: 45 };
  for (let y = top; y < Math.min(H, top + 84); y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 24) { if (x < l) l = x; if (x > r) r = x; }
  const b = { top: top - (H - 20), l: l - W / 2, r: r + 1 - W / 2 }; busts.set(key, b); return b;
}
// Carta tipo FIFA. mini: la de la rejilla, sin fondo ni dorsal y con letra más grande para que se lea
function drawCard(g, w, h, c, L, { room = 0, up = 0, mini = false, t = T, sel = false, bare = false } = {}) {
  const { v, ovr, pos } = cardStats(c, L), ink = isLight(c.bg) ? INK : '#f6efdf', soft = isLight(c.bg) ? '#23141fb3' : '#f6efdfc0', live = !mini && FX.lively();
  if (!mini && !bare) { g.fillStyle = shade(c.bg, -.55); g.fillRect(0, 0, w, h); }
  if (live && !bare) { g.save(); g.translate(w / 2, h * .45); g.rotate(T * .12); g.globalAlpha = .1; g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.moveTo(0, 0); g.lineTo(Math.cos(a - .1) * h, Math.sin(a - .1) * h); g.lineTo(Math.cos(a + .1) * h, Math.sin(a + .1) * h); } g.fill(); g.restore(); }
  const pad = mini ? 9 : bare ? 2 : 6, q = mini ? 1 : Math.min(1, (T - hopT) * 3), pop = 1 + Math.sin(q * Math.PI) * .04;
  const ch = Math.min(h - room - pad * 2, (w - pad * 2) / .72) * pop, cw = ch * .72, x = (w - cw) / 2, y = pad + (h - room - pad * 2 - ch) / 2;
  if (sel) { g.save(); g.shadowColor = '#ffd76a'; for (const [b, a] of [[ch * .12, .9], [ch * .05, 1]]) { g.shadowBlur = b; g.globalAlpha = a; cardPath(g, x, y, cw, ch); g.fillStyle = '#ffd76a'; g.fill(); } g.restore(); }   // brillo que sigue la silueta de la carta
  g.save(); g.shadowColor = '#0008'; g.shadowBlur = sel ? 0 : mini ? 6 : 18; g.shadowOffsetY = mini ? 2 : 6; cardPath(g, x, y, cw, ch); const bg = g.createLinearGradient(x, y, x + cw * .4, y + ch); bg.addColorStop(0, shade(c.bg, .45)); bg.addColorStop(.45, c.bg); bg.addColorStop(1, shade(c.bg, -.3)); g.fillStyle = bg; g.fill(); g.restore();
  g.save(); cardPath(g, x, y, cw, ch); g.clip();
  g.fillStyle = '#ffffff22'; for (const [a, b] of [[.55, .2], [.78, .43], [.92, .57]]) { g.beginPath(); g.moveTo(x + cw * a, y); g.lineTo(x + cw * (a + .1), y); g.lineTo(x + cw * (b + .1), y + ch * .62); g.lineTo(x + cw * b, y + ch * .62); g.fill(); }
  // hueco del busto: a la derecha de la columna de la media y por encima del nombre
  const B = bustBox(c, L), zx = x + cw * .32, zw = cw * .64, zy = y + ch * .06, zh = ch * .56, s = Math.min(zw / (B.r - B.l), zh / 92);
  g.save(); g.translate(zx + zw / 2 - (B.l + B.r) / 2 * s, zy - B.top * s - up * s); g.scale(s, s); drawPlayer(g, c, L, { t }); g.restore();
  const low = g.createLinearGradient(0, y + ch * .54, 0, y + ch * .63); low.addColorStop(0, shade(c.bg, -.12, 0)); low.addColorStop(1, shade(c.bg, -.12)); g.fillStyle = low; g.fillRect(x, y + ch * .54, cw, ch * .5);
  if (live) { const p = (T % 5) / 1.1; if (p < 1) { g.fillStyle = '#ffffff40'; g.beginPath(); const sx = x - cw * .4 + p * cw * 1.8; g.moveTo(sx, y); g.lineTo(sx + cw * .14, y); g.lineTo(sx - cw * .16, y + ch); g.lineTo(sx - cw * .3, y + ch); g.fill(); } }
  g.restore();
  const rim = g.createLinearGradient(x, y, x + cw, y + ch); rim.addColorStop(0, '#fff6c2'); rim.addColorStop(.5, '#e0a63a'); rim.addColorStop(1, '#fff6c2');
  g.lineJoin = 'round'; cardPath(g, x, y, cw, ch); g.lineWidth = Math.max(mini ? 1.5 : 3, ch * (sel ? .024 : .014)); g.strokeStyle = sel ? '#fff6c2' : rim; g.stroke();
  g.save(); g.translate(x + cw / 2, y + ch / 2); g.scale(.93, .95); g.translate(-x - cw / 2, -y - ch / 2); cardPath(g, x, y, cw, ch); g.restore(); g.lineWidth = 1; g.strokeStyle = '#ffffff55'; g.stroke();
  const lx = x + cw * .18, k = mini ? 1.25 : 1, line = Math.max(1, ch * .006);
  g.save(); if (ink !== INK) { g.shadowColor = '#23141f99'; g.shadowBlur = Math.max(2, ch * .015); g.shadowOffsetY = 1; }   // el texto claro necesita sombra sobre la parte alta, más clara
  txt(g, ovr, lx, y + ch * .155, ch * .14 * k, ink, 'center', cw * .28); txt(g, pos, lx, y + ch * (mini ? .26 : .245), ch * .058 * k, ink, 'center', cw * .28);
  g.fillStyle = soft; g.fillRect(lx - cw * .08, y + ch * (mini ? .305 : .285), cw * .16, line);
  if (!mini) { g.beginPath(); g.arc(lx, y + ch * .34, ch * .036, 0, 7); g.fillStyle = INK; g.fill(); txt(g, L.num, lx, y + ch * .343, ch * .04, '#f6efdf'); }
  const Y = mini ? [.66, .715, .765, .84, .74, .14] : [.69, .75, .795, .855, .775, .1];   // nombre, raya, etiquetas, números, separadores y su alto
  txt(g, c.name.toUpperCase(), x + cw / 2, y + ch * Y[0], ch * (mini ? .095 : .085), ink, 'center', cw * .84);
  g.fillStyle = soft; g.fillRect(x + cw * .18, y + ch * Y[1], cw * .64, line);
  ABBR.forEach((n, i) => { const sx = x + cw * (.27 + i * .23); txt(g, n, sx, y + ch * Y[2], ch * (mini ? .052 : .045), soft, 'center', cw * .2); txt(g, v[i], sx, y + ch * Y[3], ch * (mini ? .085 : .078), ink, 'center', cw * .2); if (i) g.fillRect(sx - cw * .115, y + ch * Y[4], line, ch * Y[5]); });
  g.restore();
}
const cardPic = (x, sel = false, w = 112, h = 156) => pic(w, h, (g, W, H) => { g.translate(-W / 2, -H / 2); drawCard(g, W, H, x, lookOf(x), { mini: true, t: 0, sel }); });
const picked = () =>FX.bump($('grid').querySelector('[aria-pressed=true],.see'), 1.08);
function drawLocker() {
  const first = !save.picked; $('locker').classList.toggle('first', first); if (first) { tab = 'hero'; if (choice) save.hero = choice.id; }
  wallet(); const c = hero(), L = lookOf(c), G = $('grid');
  $('tabs').replaceChildren(...TABS.filter(([k]) => !shop || k !== 'hero').map(([k, n]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.setAttribute('aria-pressed', k === tab); b.onclick = () => { tab = k; sub = 'kit'; trying = null; G.scrollTop = 0; say('tab'); drawLocker(); FX.rise(G.children, 16, 22); FX.bump($('tabs').querySelector('[aria-pressed=true]'), 1.08); }; return b; }));
  $('subs').hidden = tab !== 'kit' || shop; if (tab === 'kit' && !shop) seg($('subs'), [['kit', 'Diseño'], ['c1', 'Camiseta'], ['c3', 'Pantalón'], ['num', 'Dorsal']], sub, v => { sub = v; trying = null; drawLocker(); FX.rise(G.children, 12); });
  G.className = ''; const info = $('info'), [b1, s1] = info.children; b1.textContent = c.name; s1.textContent = c.nick || ''; $('buy').hidden = true;
  if (first) { b1.textContent = choice ? c.name : '¿Quién eres?'; s1.textContent = choice ? c.nick || '' : 'Toca una cara'; $('buy').hidden = !choice; $('buy').textContent = 'Jugar con ' + c.name; }
  $('stand').classList.toggle('fut', tab === 'hero' && (!first || !!choice));
  if (tab === 'hero') {
    G.className = 'hero';
    const tiles = CHARS.map(x => { const b = document.createElement('button'); b.type = 'button'; b.className = 'tile'; b.setAttribute('aria-label', x.name); b.setAttribute('aria-pressed', x === c && (!first || !!choice)); b.append(cardPic(x, x === c && (!first || !!choice))); b.onclick = () => { if (first) choice = x; else { save.hero = x.id; store(); } say('hero', CHARS.indexOf(x)); hop(); drawLocker(); picked(); }; return b; });
    G.replaceChildren(...tiles); return;
  }
  if (tab === 'kit' && sub[0] === 'c') {
    G.className = 'colors'; G.replaceChildren(...COLORS.map(x => { const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', x); b.setAttribute('aria-label', 'Color ' + x); b.setAttribute('aria-pressed', L[sub] === x); b.onclick = () => { if (by(KITS, L.kit).fix) { say('no'); return toast(`La equipación ${by(KITS, L.kit).name} tiene sus propios colores`); } say('paint', COLORS.indexOf(x) % 12); FX.sparks(...touchAt, 12, [x, '#f6efdf']); setLook(c, { [sub]: x }); drawLocker(); picked(); }; return b; })); return;
  }
  if (tab === 'kit' && sub === 'num') {
    G.className = 'num'; const mk = (d, t) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-label', `Dorsal ${t}`); b.onclick = () => { say('tick'); setLook(c, { num: (L.num + d + 98) % 99 + 1 }); drawLocker(); FX.bump(G.querySelector('b'), 1.2); }; return b; }, n = document.createElement('b'); n.textContent = L.num; G.replaceChildren(mk(-10, '−10'), mk(-1, '−1'), n, mk(1, '+1'), mk(10, '+10')); return;
  }
  const k = tab, cur = worn(k); G.className = { field: 'wide', boots: 'boots' }[k] || '';
  const items = shop ? LISTS[k] : LISTS[k].filter(x => has(k, x));
  G.replaceChildren(...items.map(x => {
    const b = document.createElement('button'), own = has(k, x); b.type = 'button'; b.className = 'tile' + (trying === x ? ' see' : ''); b.setAttribute('aria-pressed', shop ? trying === x : cur === x.id); b.append(thumbFor(k, x));
    b.insertAdjacentHTML('beforeend', `<span>${x.name}</span>${k === 'boots' && plusText(x.plus) ? `<small>${x.plus.every(v => v === 2) ? '+2 en todo' : plusText(x.plus)}</small>` : ''}${own ? (shop ? '<em>Tuyo</em>' : '') : `<em>${coin}${x.price}</em>`}`);
    b.onclick = () => { if (shop) trying = x; else { trying = null; wear(k, x.id); } say(WEAR[k]); hop(); drawLocker(); picked(); }; return b;
  }));
  if (!shop && items.length < LISTS[k].length) { const m = document.createElement('button'); m.type = 'button'; m.className = 'tile more'; m.innerHTML = '<b>+</b><span>Más en la Tienda</span>'; m.onclick = () => openShop(k); G.append(m); }
  const x = trying || by(LISTS[k], cur); b1.textContent = x.name; s1.textContent = k === 'boots' ? (x.plus.every(v => v === 2) ? '+2 en todo' : plusText(x.plus) || 'Sin mejoras') : x.text || c.name;
  if (trying && has(k, trying)) s1.textContent = k === 'super' ? 'Ya es tuya: elígela en Mejorar jugador' : 'Ya es tuyo: póntelo en la Taquilla';
  else if (trying) { const b = $('buy'); b.hidden = false; b.innerHTML = `Comprar por ${trying.price} ${coin}`; }
}
$('buy').onclick = () => { if (!save.picked) { if (!choice) return; save.picked = true; save.hero = choice.id; store(); said = true; sfx('win'); FX.confetti(110, 1.2); return goHome(); } const x = trying; if (!x || !pay(x.price)) return; save.owned.push(tab + ':' + x.id); trying = null; wear(tab, x.id); sfx(WEAR[tab]); FX.confetti(45, .5); hop(); drawLocker(); goalsCheck(); };
let hopT = 0; const hop = () => { hopT = T; };
function drawStage() {
  const f = fit($('stage')); if (!f) return; const [g, w, h] = f, c = hero(), L = { ...lookOf(c) }, blank = !save.picked && !choice;
  if (trying && L[tab] !== undefined) Object.assign(L, D.dress({ ...D.rawLook(c), [tab]: trying.id }));
  const field = tab === 'field' ? (trying?.id || save.field) : null, ball = tab === 'ball' ? (trying?.id || save.ball) : null;
  if (tab === 'hero' && !blank) return drawCard(g, w, h, c, L, { room: !save.picked ? 62 : 14, up: Math.max(0, Math.sin(Math.min(1, (T - hopT) * 3) * Math.PI)) * 14 });
  if (field) { const t = fieldPic(field), k = Math.max(w / t.width, h / t.height); g.imageSmoothingEnabled = true; g.drawImage(t, (w - t.width * k) / 2, h - t.height * k, t.width * k, t.height * k); }
  else { g.fillStyle = blank ? '#d1de2f' : c.bg; g.fillRect(0, 0, w, h); for (const [a, b, col] of [[.62, .3, '#ffffff24'], [1.02, .72, '#231c4233']]) { g.fillStyle = col; g.beginPath(); g.moveTo(w * a, 0); g.lineTo(w * 1.1, 0); g.lineTo(w * 1.1, h); g.lineTo(w * b, h); g.fill(); } }
  if (FX.lively() && !field && !blank) { const q = Math.min(1, (T - hopT) * 1.8); g.save(); g.translate(w / 2, h * .52); g.rotate(T * .12); g.globalAlpha = .13 + (1 - q) * .3; g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.moveTo(0, 0); g.lineTo(Math.cos(a - .1) * h, Math.sin(a - .1) * h); g.lineTo(Math.cos(a + .1) * h, Math.sin(a + .1) * h); } g.fill(); g.restore(); if (q < 1 && T > 1) { g.globalAlpha = 1 - q; g.lineWidth = 7 * (1 - q); g.strokeStyle = '#fff'; g.beginPath(); g.ellipse(w / 2, h - 20, w * .55 * q, 26 * q, 0, 0, 7); g.stroke(); } g.globalAlpha = 1; }
  if (blank) { const k = Math.min(h / 150, w / 100), p = by(CHARS, 'pini'); g.save(); g.translate(w / 2, h - 81 * k); g.scale(k, k); drawSilhouette(g, p, lookOf(p), '#231c42'); g.restore(); text(g, '?', w / 2, h - 80 * k, 50 * k, '#d1de2f'); return; }
  const room = trying || !save.picked ? 62 : 14, big = Math.min((h - 74 - room) / 138, w / 96), zoom = field ? .62 : ball ? .8 : 1, up = Math.max(0, Math.sin(Math.min(1, (T - hopT) * 3) * Math.PI)) * 14;
  g.save(); g.translate(w / 2 - (ball ? 24 : 0), h - room - 4); g.scale(big * zoom, big * zoom); g.fillStyle = INK; g.globalAlpha = .28; g.beginPath(); g.ellipse(0, 1, 30, 5, 0, 0, 7); g.fill(); g.globalAlpha = 1; g.translate(0, -up); drawPlayer(g, c, L, { t: T, dance: tab === 'dance' ? (trying?.id || L.dance) : null, kick: tab === 'boots' && T % 2.2 < .3 ? (T % 2.2) / .3 : 0 }); g.restore();
  if (ball) { const B = by(BALLS, ball), q = (T * 1.1) % 1; g.save(); g.translate(w / 2 + 48, h - room - B.r * big - Math.sin(q * Math.PI) * 90 * big * B.bounce); g.scale(big, big); drawBall(g, ball, B.r, T * 2, T); g.restore(); }
}
let vsT = 0;
// Como un cartel de partido: estadio de fondo, cada jugador en su pedestal (azul tú, rojo el rival) y un VS con rayo en medio
const VSBG = new Image(); VSBG.src = 'img/estadio.webp';
function pedestal(g, x, y, rx, col, name, fs) {
  const ry = rx * .24, d = rx * .26;
  const glow = g.createRadialGradient(x, y, 0, x, y, rx * 1.7); glow.addColorStop(0, col + '88'); glow.addColorStop(1, col + '00'); g.fillStyle = glow; g.fillRect(x - rx * 1.7, y - rx, rx * 3.4, rx * 2);
  const side = g.createLinearGradient(x - rx, 0, x + rx, 0); side.addColorStop(0, shade(col, -.75)); side.addColorStop(.5, shade(col, -.4)); side.addColorStop(1, shade(col, -.75));
  g.fillStyle = side; g.beginPath(); g.ellipse(x, y + d, rx, ry, 0, 0, Math.PI); g.lineTo(x - rx, y); g.ellipse(x, y, rx, ry, 0, Math.PI, 0, true); g.closePath(); g.fill();
  g.strokeStyle = col; g.lineWidth = Math.max(1.5, rx * .03); g.beginPath(); g.ellipse(x, y + d, rx, ry, 0, 0, Math.PI); g.stroke();
  const top = g.createRadialGradient(x, y, 0, x, y, rx); top.addColorStop(0, shade(col, -.2)); top.addColorStop(1, shade(col, -.6)); g.fillStyle = top; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill();
  g.save(); g.shadowColor = col; g.shadowBlur = rx * .25; g.strokeStyle = shade(col, .55); g.lineWidth = Math.max(2, rx * .045); g.beginPath(); g.ellipse(x, y, rx * .82, ry * .8, 0, 0, 7); g.stroke(); g.restore();
  g.save(); g.font = `900 ${fs}px "Avenir Next Condensed","Roboto Condensed",sans-serif-condensed,"Arial Narrow",system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = fs * .2; g.strokeStyle = '#16112b'; g.strokeText(name, x, y + d * .55 + ry * .6, rx * 1.7); g.fillStyle = '#fff'; g.fillText(name, x, y + d * .55 + ry * .6, rx * 1.7); g.restore();
}
function chip(g, t, x, y, s, col) {
  g.save(); g.font = `900 ${s}px "Avenir Next Condensed","Roboto Condensed",sans-serif-condensed,"Arial Narrow",system-ui,sans-serif`; const w = g.measureText(t).width + s * 1.4, h = s * 1.7;
  g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, h * .3); g.fillStyle = shade(col, -.7, .85); g.fill(); g.lineWidth = 1.5; g.strokeStyle = col; g.stroke();
  g.fillStyle = shade(col, .45); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y + 1); g.restore();
}
function drawVs() {
  const f = fit($('vs')); if (!f) return; const [g, w, h] = f, me = hero(), r = rival(), mine = lookOf(me), live = FX.lively(), q = Math.min(1, (T - vsT) * 3.5), e = live ? (1 - q) ** 3 : 0;
  if (VSBG.complete && VSBG.naturalWidth) { const k = Math.max(w / VSBG.naturalWidth, h / VSBG.naturalHeight); g.drawImage(VSBG, (w - VSBG.naturalWidth * k) / 2, (h - VSBG.naturalHeight * k) / 2, VSBG.naturalWidth * k, VSBG.naturalHeight * k); }
  else { g.fillStyle = '#231c42'; g.fillRect(0, 0, w, h); }
  g.fillStyle = '#16112b73'; g.fillRect(0, 0, w, h);
  for (const [x, col] of [[0, '#2f7dff'], [w, '#ff3b4e']]) { const t = g.createRadialGradient(x, h * .55, 0, x, h * .55, w * .7); t.addColorStop(0, col + '59'); t.addColorStop(1, col + '00'); g.fillStyle = t; g.fillRect(0, 0, w, h); }
  const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#16112b99'); v.addColorStop(.3, '#16112b00'); v.addColorStop(.85, '#16112b00'); v.addColorStop(1, '#16112baa'); g.fillStyle = v; g.fillRect(0, 0, w, h);
  const k = Math.min((h - 64) / 150, w / 240), floor = h - Math.max(34, 30 * k + 14), fs = Math.max(13, Math.min(26, 17 * k));
  for (const [x, c, L, fl, col, lab] of [[w * .26, me, mine, false, '#3fa0ff', 'TU JUGADOR'], [w * .74, r, r && D.rivalLook(r, mine), true, '#ff4a5a', 'RIVAL']]) {
    const cone = g.createLinearGradient(0, 0, 0, floor); cone.addColorStop(0, '#ffffff30'); cone.addColorStop(1, col + '1a'); g.fillStyle = cone; g.beginPath(); g.moveTo(x - 18 * k, 0); g.lineTo(x + 18 * k, 0); g.lineTo(x + 60 * k, floor); g.lineTo(x - 60 * k, floor); g.fill();
    pedestal(g, x, floor, 62 * k, col, c ? c.name.toUpperCase() : 'AL AZAR', fs);
    if (c) { g.save(); g.translate(x + (fl ? e * w * .5 : 0), floor + 2 * k); g.scale(k, k); drawPlayer(g, c, L, { t: T + (fl ? 1 : 0), flip: fl }); g.restore(); }
    else { g.save(); g.translate(x, floor - 70 * k); g.font = `900 ${96 * k}px system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f6efdf'; g.shadowColor = col; g.shadowBlur = 20; g.fillText('?', 0, 0); g.restore(); }
    chip(g, lab, x, Math.max(10, 11 * k) * 1.4, Math.max(10, 11 * k), col);
  }
  // rayo y VS dorado
  const cx = w / 2, cy = h * .46, s = 46 * k * (1 + e * .9 + (live ? Math.sin(T * 4) * .04 : 0)), fl = live ? (Math.sin(T * 9) > .6 ? 1 : .55) : .8;
  g.save(); g.globalAlpha = fl; g.lineJoin = 'round'; g.shadowColor = '#7fe8ff'; g.shadowBlur = 18; const Z = [[.22, -1.2], [-.32, .16], [0, .16], [-.22, 1.2], [.36, -.16], [.04, -.16]];
  g.beginPath(); for (const [a, b] of Z) g.lineTo(cx + a * s * 1.9, cy + b * s * 1.3); g.closePath(); g.fillStyle = '#3fd2ff'; g.fill(); g.lineWidth = s * .05; g.strokeStyle = '#e8fbff'; g.stroke(); g.restore();
  g.save(); g.font = `italic 900 ${s}px "Avenir Next Condensed","Roboto Condensed",sans-serif-condensed,"Arial Narrow",system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = s * .16; g.strokeStyle = '#3b1d06'; g.strokeText('VS', cx, cy); const gd = g.createLinearGradient(0, cy - s / 2, 0, cy + s / 2); gd.addColorStop(0, '#fff3a6'); gd.addColorStop(.5, '#ffc93a'); gd.addColorStop(1, '#d8801a'); g.fillStyle = gd; g.fillText('VS', cx, cy); g.restore();
  if (live) for (let i = 0; i < 12; i++) { const s2 = .5 + (i * .29) % .5, x = (i * 97.3 + Math.sin(T * .7 + i) * 18) % w, y = (i * 53.1 + T * 20 * s2) % (h + 30) - 15, a = T * (1.4 + i % 3) + i; g.globalAlpha = .75; g.fillStyle = i % 3 ? '#ffd23f' : '#fff6c2'; g.save(); g.translate(x, y); g.rotate(a); g.scale(1, Math.abs(Math.cos(a * 1.3)) + .15); g.fillRect(-4, -2, 8, 4); g.restore(); } g.globalAlpha = 1;
}
function text(g, t, x, y, s, c) { g.font = `900 ${s}px "Avenir Next Condensed","Roboto Condensed",sans-serif-condensed,"Arial Narrow",system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.fillStyle = c; g.fillText(t, x, y); }
let lastT = 0; (function loop(now = 0) { requestAnimationFrame(loop); T += Math.min(.05, (now - lastT) / 1000); lastT = now; if (running()) return; if (here === 'locker') drawStage(); if (here === 'taquilla') drawTq(); if (here === 'tienda') drawSh(); if (here === 'goals') drawG(); if (here === 'upgrade') drawUp(); if (here === 'quick') drawVs(); if (here === 'home' && save.picked) drawHomeCard(); })();

// ---------- taquilla ----------
// Como en las taquillas de los juegos de móvil: el jugador en un escenario a la izquierda y sus ranuras de equipamiento a la derecha.
// Aquí solo se usa lo que ya tienes; lo que falta sale bloqueado y lleva a la Tienda.
const SLOTS = [['kit', 'Equipación'], ['boots', 'Botas'], ['extra', 'Accesorio'], ['dance', 'Festejo'], ['ball', 'Balón'], ['field', 'Campo']];
const RARE = [[0, 'Básico', '#4f9a52'], [180, 'Raro', '#3f8fd6'], [450, 'Épico', '#8a5cd0'], [900, 'Legendario', '#e09a2a'], [Infinity, 'Mítico', '#e64626']];
const rarity = x => x.chest ? RARE[4] : RARE.find(([p]) => (x.price || 0) <= p);   // la rareza sale del precio; lo del cofre es legendario o mítico
const tq = { view: 'slots', sub: 'kit', swapT: -9, dir: 0, eqT: -9 };
const ownedOf = k => LISTS[k].filter(x => owns(k, x));
const SLOT_ICON = { kit: 'shirt', boots: 'boot', extra: 'cap', dance: 'star', ball: 'ball', field: 'pitch' };
const SLOT_COL = { kit: '#e64626', boots: '#3a5fc0', extra: '#8a5cd0', dance: '#e09a2a', ball: '#2f9aa0', field: '#4f9a52' };   // cada ranura con su color; la rareza va en la etiqueta y el borde
function paintRarity(el, x, base) { const [p, rn, rc] = rarity(x), b = base || rc; el.style.setProperty('--q', rc); el.style.setProperty('--r', b); el.style.setProperty('--r2', shade(b, .38)); el.style.setProperty('--r3', shade(b, -.5)); if (p > 0) el.classList.add('rare'); if (p >= 300) el.classList.add('shine'); return rn; }
const mk = (tag, cls, html = '') => { const e = document.createElement(tag); if (tag === 'button') e.type = 'button'; if (cls) e.className = cls; e.innerHTML = html; return e; };
function tqPick(c) { const d = CHARS.indexOf(c) >= CHARS.indexOf(hero()) ? 1 : -1; save.hero = c.id; store(); tq.swapT = T; tq.dir = d; hop(); say('hero', CHARS.indexOf(c)); drawTaquilla(); }
const tqStep = d => tqPick(CHARS[(CHARS.indexOf(hero()) + d + CHARS.length) % CHARS.length]);
$('tq-prev').onclick = () => { tqStep(-1); tq.dir = -1; };
$('tq-next').onclick = () => { tqStep(1); tq.dir = 1; };
$('tq-rand').onclick = () => {
  const c = hero(), any = l => l[Math.floor(Math.random() * l.length)];
  for (const [k] of SLOTS) wear(k, any(ownedOf(k)).id);
  if (!by(KITS, lookOf(c).kit).fix) setLook(c, { c1: any(COLORS), c2: any(COLORS) });
  say('paint', Math.floor(Math.random() * 12)); hop(); tq.eqT = T; FX.sparks(...touchAt, 18, ['#d1de2f', '#f6efdf', '#e09a2a']); drawTaquilla(); FX.bump($('tq-rand'), 1.15);
};
function drawTaquilla() {
  wallet(); const c = hero(), L = lookOf(c), P = $('tq-panel'), { ovr, pos } = cardStats(c, L), v = tq.view;
  seg($('tq-mode'), [['heroes', 'Jugadores'], ['slots', 'Equipamiento']], v === 'heroes' ? 'heroes' : 'slots', m => { tq.view = m; drawTaquilla(); FX.rise(P.querySelectorAll('.slot,.tile,.tq-coll'), 16, 18); });
  $('tq-stand').classList.toggle('card', v === 'heroes');
  $('tq-ovr').innerHTML = `${ovr}<small>${pos}</small>`; $('tq-name').textContent = c.name; $('tq-sub').textContent = c.nick || `Dorsal ${L.num}`;
  if (v === 'heroes') {
    const G = mk('div', 'tq-grid hero');
    G.append(...CHARS.map(x => { const b = mk('button', 'tile'); b.setAttribute('aria-label', x.name); b.setAttribute('aria-pressed', x === c); b.append(cardPic(x, x === c)); b.onclick = () => { if (x === c) return; tqPick(x); FX.bump(P.querySelector('[aria-pressed=true]'), 1.08); }; return b; }));
    return P.replaceChildren(G);
  }
  if (v === 'slots') {
    const total = SLOTS.reduce((n, [k]) => n + LISTS[k].length, 0), have = SLOTS.reduce((n, [k]) => n + ownedOf(k).length, 0);
    const S = mk('div', 'tq-slots');
    S.append(...SLOTS.map(([k, n]) => {
      const x = by(LISTS[k], worn(k)), b = mk('button', 'slot', `<span>${icon(SLOT_ICON[k])}${n}</span><u>${ownedOf(k).length}/${LISTS[k].length}</u><i class="halo"></i>`), rn = paintRarity(b, x, SLOT_COL[k]);
      b.setAttribute('aria-label', `${n}: ${x.name}`); b.append(thumbFor(k, x)); b.insertAdjacentHTML('beforeend', `<footer><b>${x.name}</b><em>${rn}</em></footer>`);
      b.onclick = () => { tq.view = k; tq.sub = 'kit'; say('tab'); drawTaquilla(); FX.rise(P.querySelectorAll('.tq-item,.tq-grid>*'), 12, 18); }; return b;
    }));
    return P.replaceChildren(mk('div', 'tq-coll', `<span>Colección</span><i style="--p:${have / total * 100}%"></i><b>${have}/${total}</b>`), S);
  }
  // selector de una ranura
  const k = v, n = SLOTS.find(s => s[0] === k)[1], cur = worn(k), mine = ownedOf(k), now = by(LISTS[k], cur);
  $('tq-sub').textContent = `${n}: ${now.name}` + (k === 'boots' && plusText(now.plus) ? ` (${now.plus.every(p => p === 2) ? '+2 en todo' : plusText(now.plus)})` : '');
  const head = mk('div', 'tq-head'), up = mk('button', 'tq-up', `${icon('back')}<b>${n}</b>`);
  up.onclick = () => { tq.view = 'slots'; say('tab'); drawTaquilla(); FX.rise(P.querySelectorAll('.slot'), 16, 18); }; head.append(up);
  let subs = null; if (k === 'kit') { const sg = subs = mk('div', 'seg tq-subs'); seg(sg, [['kit', 'Diseño'], ['c1', 'Camiseta'], ['c3', 'Pantalón'], ['num', 'Dorsal'], ['pos', 'Posición']], tq.sub, m => { tq.sub = m; drawTaquilla(); FX.rise(P.querySelectorAll('.tq-grid>*'), 10, 14); }); }
  head.append(mk('span', 'tq-count', `${mine.length}/${LISTS[k].length}`));
  const G = mk('div', 'tq-grid' + (k === 'field' ? ' wide' : ''));
  if (k === 'kit' && tq.sub[0] === 'c') {
    const fix = by(KITS, L.kit); G.classList.add('colors');
    G.append(...COLORS.map(x => { const b = mk('button'); b.style.setProperty('--c', x); b.setAttribute('aria-label', 'Color ' + x); b.setAttribute('aria-pressed', L[tq.sub] === x);
      b.onclick = () => { if (fix.fix) { say('no'); return toast(`La equipación ${fix.name} tiene sus propios colores`); } say('paint', COLORS.indexOf(x) % 12); FX.sparks(...touchAt, 12, [x, '#f6efdf']); setLook(c, { [tq.sub]: x }); hop(); drawTaquilla(); }; return b; }));
  } else if (k === 'kit' && tq.sub === 'pos') {
    G.classList.add('pos'); const auto = cardStats(c, { ...L, pos: '' }).pos;
    G.append(...[['', `Automática`, `Según su mejor estadística: ${auto}`], ...D.POSITIONS.map(([a, n]) => [a, a, n])].map(([id, t, n]) => {
      const b = mk('button', 'pos-b', `<b>${t}</b><span>${n}</span>`); b.setAttribute('aria-pressed', (L.pos || '') === id);
      b.onclick = () => { say('tick'); setLook(c, { pos: id }); drawTaquilla(); FX.bump($('tq-ovr'), 1.15); }; return b; }));
  } else if (k === 'kit' && tq.sub === 'num') {
    G.classList.add('num'); const step = (d, t) => { const b = mk('button', '', t); b.setAttribute('aria-label', `Dorsal ${t}`); b.onclick = () => { say('tick'); setLook(c, { num: (L.num + d + 98) % 99 + 1 }); drawTaquilla(); FX.bump(P.querySelector('.num b'), 1.2); }; return b; };
    G.append(step(-10, '−10'), step(-1, '−1'), mk('b', '', L.num), step(1, '+1'), step(10, '+10'));
  } else {
    G.append(...[...mine, ...LISTS[k].filter(x => !owns(k, x))].map(x => {
      const own = owns(k, x), on = own && cur === x.id, b = mk('button', 'tq-item' + (own ? '' : ' locked'), '<i class="halo"></i>'), rn = paintRarity(b, x), rc = rarity(x)[2];
      if (!own) b.classList.remove('shine'); b.setAttribute('aria-pressed', on); b.append(thumbFor(k, x));
      b.insertAdjacentHTML('beforeend', `<footer><b>${x.name}</b><em>${own ? rn : x.chest ? `${icon('gift')}Cofre` : `${icon('lock')}${x.price}`}</em></footer>${on ? `<i class="on">${icon('check')}</i>` : ''}`);
      b.onclick = () => {
        if (!own) return openShop(k, x);   // lo que falta se compra en la Tienda
        if (on) return; wear(k, x.id); say(WEAR[k]); hop(); tq.eqT = T; FX.sparks(...touchAt, 14, [rc, '#f6efdf']); drawTaquilla(); FX.bump(P.querySelector('.tq-item[aria-pressed=true]'), 1.1);
      }; return b;
    }));
  }
  P.replaceChildren(...[head, subs, G].filter(Boolean));
}
function drawTq(id = 'tq-stage', v = tq.view, L = lookOf(hero()), field = save.field, ball = save.ball, room = 98) {
  const f = fit($(id)); if (!f) return; const [g, w, h] = f, c = hero(), live = FX.lively();
  if (v === 'heroes') return drawCard(g, w, h, c, L, { room: 58, up: Math.max(0, Math.sin(Math.min(1, (T - hopT) * 3) * Math.PI)) * 14 });   // en Jugadores se ve su carta
  if (v === 'field') { const t = fieldPic(field), k = Math.max(w / t.width, h / t.height); g.imageSmoothingEnabled = true; g.drawImage(t, (w - t.width * k) / 2, h - t.height * k, t.width * k, t.height * k); g.fillStyle = '#231c4240'; g.fillRect(0, 0, w, h); }
  else {
    const r = g.createRadialGradient(w / 2, h * .4, 0, w / 2, h * .4, Math.max(w, h) * .8); r.addColorStop(0, shade(c.bg, .22)); r.addColorStop(.5, shade(c.bg, -.2)); r.addColorStop(1, shade(c.bg, -.68)); g.fillStyle = r; g.fillRect(0, 0, w, h);
    if (live) { g.save(); g.translate(w / 2, h * .4); g.rotate(T * .1); g.globalAlpha = .08; g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7; g.moveTo(0, 0); g.lineTo(Math.cos(a - .09) * h * 1.4, Math.sin(a - .09) * h * 1.4); g.lineTo(Math.cos(a + .09) * h * 1.4, Math.sin(a + .09) * h * 1.4); } g.fill(); g.restore(); }
  }
  if (live && v !== 'field') for (let i = 0; i < 14; i++) {   // papelitos dorados y chispas, como en el inicio
    const s = .5 + (i * .29) % .5, x = (i * 83.9 + Math.sin(T * .7 + i) * 18) % w, y = (i * 47.3 + T * 22 * s) % (h + 30) - 15, a = T * (1.4 + i % 3) + i;
    g.globalAlpha = .8; g.fillStyle = i % 4 ? '#ffd23f' : '#fff6c2'; g.save(); g.translate(x, y); g.rotate(a); g.scale(1, Math.abs(Math.cos(a * 1.3)) + .15); g.fillRect(-4, -2, 8, 4); g.restore();
    const k = Math.max(0, Math.sin(T * 1.7 + i * 2.3)); if (k > .05) { g.globalAlpha = k; g.fillStyle = '#fff6c2'; twinkle(g, (i * 61.7 + 23) % w, (i * 37.9) % (h * .7) + 12, 1.5 + (i % 3)); g.fill(); }
  } g.globalAlpha = 1;
  const floor = h - room, big = Math.min((floor - 20) / 146, w / 112, 2.6);
  const cone = g.createLinearGradient(0, 0, 0, floor); cone.addColorStop(0, '#ffffff38'); cone.addColorStop(1, '#ffffff05'); g.fillStyle = cone; g.beginPath(); g.moveTo(w * .4, 0); g.lineTo(w * .6, 0); g.lineTo(w / 2 + 62 * big, floor); g.lineTo(w / 2 - 62 * big, floor); g.fill();
  // plataforma con aro dorado; al ponerse algo suelta una onda
  const rx = 58 * big, ry = 13 * big, ped = g.createLinearGradient(w / 2 - rx, 0, w / 2 + rx, 0); ped.addColorStop(0, '#7a4a12'); ped.addColorStop(.3, '#e0a63a'); ped.addColorStop(.55, '#ffe58a'); ped.addColorStop(1, '#8a5a1a');
  const glow = g.createRadialGradient(w / 2, floor, 0, w / 2, floor, rx * 1.5); glow.addColorStop(0, '#ffd76a59'); glow.addColorStop(1, '#ffd76a00'); g.fillStyle = glow; g.fillRect(w / 2 - rx * 1.5, floor - rx, rx * 3, rx * 2);
  g.fillStyle = ped; g.beginPath(); g.ellipse(w / 2, floor + 9 * big, rx, ry, 0, 0, 7); g.fill(); g.fillRect(w / 2 - rx, floor, rx * 2, 9 * big);   // canto dorado
  const top = g.createLinearGradient(0, floor - ry, 0, floor + ry); top.addColorStop(0, '#fff3b0'); top.addColorStop(1, '#e8b43e'); g.fillStyle = top; g.beginPath(); g.ellipse(w / 2, floor, rx, ry, 0, 0, 7); g.fill();
  g.fillStyle = '#c98a26'; g.beginPath(); g.ellipse(w / 2, floor + ry * .08, rx * .8, ry * .72, 0, 0, 7); g.fill();
  const inner = g.createLinearGradient(0, floor - ry, 0, floor + ry); inner.addColorStop(0, '#d99a30'); inner.addColorStop(1, '#f7cf5c'); g.fillStyle = inner; g.beginPath(); g.ellipse(w / 2, floor + ry * .12, rx * .76, ry * .64, 0, 0, 7); g.fill();
  g.lineWidth = Math.max(1.5, 1.6 * big); g.strokeStyle = '#fff6c2'; g.globalAlpha = .55 + (live ? Math.sin(T * 3) * .3 : 0); g.beginPath(); g.ellipse(w / 2, floor, rx, ry, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); g.globalAlpha = 1;
  const wq = Math.min(1, (T - tq.eqT) * 1.6); if (wq < 1) { g.globalAlpha = 1 - wq; g.lineWidth = 5 * (1 - wq) + 1; g.strokeStyle = '#fff6c2'; g.beginPath(); g.ellipse(w / 2, floor, rx * (1 + wq * .9), ry * (1 + wq * .9), 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
  // el jugador entra deslizando por el lado de la flecha
  const q = Math.min(1, (T - tq.swapT) * 3.4), e = (1 - q) ** 3, x = w / 2 + tq.dir * e * w * .75, up = Math.max(0, Math.sin(Math.min(1, (T - hopT) * 3) * Math.PI)) * 14;
  g.save(); g.translate(x, floor); g.scale(big, big); g.fillStyle = INK; g.globalAlpha = .3; g.beginPath(); g.ellipse(0, 1, 30, 5, 0, 0, 7); g.fill(); g.globalAlpha = 1 - e * .6; g.translate(0, -up);
  drawPlayer(g, c, L, { t: T, dance: v === 'dance' ? L.dance : null, kick: v === 'boots' && T % 2.2 < .3 ? (T % 2.2) / .3 : 0 }); g.restore();
  if (v === 'ball') { const B = by(BALLS, ball), b = (T * 1.1) % 1; g.save(); g.translate(x + 50 * big, floor - B.r * big - Math.sin(b * Math.PI) * 80 * big * B.bounce); g.scale(big, big); drawBall(g, ball, B.r, T * 2, T); g.restore(); }
}

// ---------- tienda ----------
// Mismo escenario que la Taquilla: tocas algo y te lo pruebas en el pedestal; abajo el precio y el botón de comprar.
const SHOP = [...SLOTS, ['super', 'Súper']], SH_ICON = { ...SLOT_ICON, super: 'up' };
const sh = { k: 'kit', x: null };
function openShop(k = 'kit', x = null) { sh.k = k; sh.x = x; show('tienda'); }
function drawShop() {
  wallet(); const c = hero(), k = sh.k, P = $('sh-panel');
  const tabs = mk('div', 'sh-tabs'); tabs.setAttribute('role', 'group');
  tabs.append(...SHOP.map(([id, n]) => { const b = mk('button', '', `${icon(SH_ICON[id])}<span>${n}</span>`); b.setAttribute('aria-pressed', id === k); b.setAttribute('aria-label', n);
    b.onclick = () => { if (id === k) return; sh.k = id; sh.x = null; say('tab'); drawShop(); $('sh-grid').scrollTop = 0; FX.rise(all('#sh-grid>*'), 12, 18); }; return b; }));
  const list = LISTS[k], left = list.filter(x => !has(k, x)), G = mk('div', 'tq-grid' + (k === 'field' ? ' wide' : '')); G.id = 'sh-grid';
  if (!sh.x) sh.x = left[0] || by(list, worn(k));
  G.append(...[...left, ...list.filter(x => has(k, x))].map(x => {
    const own = has(k, x), b = mk('button', 'tq-item' + (own ? ' got' : ''), '<i class="halo"></i>'), rn = paintRarity(b, x); b.setAttribute('aria-pressed', sh.x === x); b.append(thumbFor(k, x));
    if (x.chest && !own) b.classList.add('chest'); b.insertAdjacentHTML('beforeend', `<footer><b>${x.name}</b><em>${own ? `${icon('check')}Tuyo` : x.chest ? `${icon('gift')}En cofre` : `${coin}${x.price}`}</em></footer>`);
    b.onclick = () => { if (sh.x === x) return; sh.x = x; say(WEAR[k]); hop(); tq.eqT = T; FX.sparks(...touchAt, 12, [rarity(x)[2], '#f6efdf']); drawShop(); FX.bump($('sh-grid').querySelector('[aria-pressed=true]'), 1.08); }; return b;
  }));
  const keep = $('sh-grid')?.scrollTop || 0; P.replaceChildren(tabs, G); G.scrollTop = keep;
  // cartel de abajo: nombre, rareza, qué hace y el botón
  const x = sh.x, own = has(k, x), [, rn, rc] = rarity(x), B = $('sh-buy');
  $('sh-name').textContent = x.name; const r = $('sh-rare'); r.textContent = rn; r.style.setProperty('--q', rc);
  $('sh-sub').textContent = k === 'boots' ? (x.plus.every(v => v === 2) ? '+2 en todo' : plusText(x.plus) || 'Sin mejoras') : k === 'super' ? x.text || '' : x.lg ? ({ LaLiga: 'LaLiga 2026/27', Champions: 'Champions League 2026/27', 'Selección': 'Selección nacional' })[x.lg] : SHOP.find(s => s[0] === k)[1];
  const on = own && worn(k) === x.id, box = x.chest && !own; B.className = 'main' + (own ? ' owned' : box ? ' boxed' : save.coins < x.price ? ' poor' : '');
  if (box) $('sh-sub').textContent = x.lg ? x.lg + ' · solo sale en el cofre' : 'Solo sale en el cofre';
  B.innerHTML = box ? `${icon('gift')}Solo en cofres` : !own ? `Comprar <i class="coin"></i>${x.price}` : on ? `${icon('check')}Lo llevas puesto` : k === 'super' ? 'Usar con ' + c.name : 'Ponérmelo';
  B.disabled = on || box;
}
$('sh-buy').onclick = () => {
  const k = sh.k, x = sh.x; if (!x) return;
  if (!has(k, x)) { if (x.chest) return; if (!pay(x.price)) return; save.owned.push(k + ':' + x.id); store(); task('buy'); sfx(WEAR[k]); FX.confetti(45, .5); goalsCheck(); toast(`¡${x.name} es tuyo!`); }
  else say(WEAR[k]);
  wear(k, x.id); hop(); tq.eqT = T; drawShop(); FX.bump($('sh-buy'), 1.08);
};
function drawSh() {
  const c = hero(), k = sh.k, x = sh.x; let L = lookOf(c), field = save.field, ball = save.ball;
  if (x && ['kit', 'boots', 'extra', 'dance'].includes(k)) L = D.dress({ ...D.rawLook(c), [k]: x.id });
  if (x && k === 'field') field = x.id; if (x && k === 'ball') ball = x.id;
  drawTq('sh-stage', k, L, field, ball, 128);
}

// ---------- mejorar jugador ----------
// Entrenar sus tres características y elegir su súper. Las súper que no tienes llevan a la Tienda.
function glyph(g, id, col) {   // dibujo de cada súper, en un hueco de unos 30 de ancho
  g.save(); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 3.4; g.lineCap = g.lineJoin = 'round'; g.beginPath();
  if (id === 'fire') { g.moveTo(0, -14); g.bezierCurveTo(10, -4, 11, 5, 7, 10); g.bezierCurveTo(4, 14, -4, 14, -7, 10); g.bezierCurveTo(-11, 4, -6, -2, -3, -6); g.bezierCurveTo(-3, 0, 0, 1, 1, -2); g.bezierCurveTo(3, -6, 1, -10, 0, -14); g.fill(); }
  else if (id === 'ice') { for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3, x = Math.cos(a) * 13, y = Math.sin(a) * 13; g.moveTo(x, y); g.lineTo(-x, -y); } for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, x = Math.cos(a) * 8, y = Math.sin(a) * 8; g.moveTo(x, y); g.lineTo(x + Math.cos(a + .9) * 4, y + Math.sin(a + .9) * 4); g.moveTo(x, y); g.lineTo(x + Math.cos(a - .9) * 4, y + Math.sin(a - .9) * 4); } g.stroke(); }
  else if (id === 'giant') { g.moveTo(0, -14); g.lineTo(11, -1); g.lineTo(4.5, -1); g.lineTo(4.5, 13); g.lineTo(-4.5, 13); g.lineTo(-4.5, -1); g.lineTo(-11, -1); g.closePath(); g.fill(); }
  else if (id === 'snake') { g.lineWidth = 4.4; g.moveTo(-11, -10); g.bezierCurveTo(9, -13, 9, -2, 0, 0); g.bezierCurveTo(-9, 2, -9, 13, 11, 10); g.stroke(); }
  else if (id === 'teleport') { g.setLineDash([3.5, 4]); g.arc(-6, 2, 7, 0, 7); g.stroke(); g.setLineDash([]); g.beginPath(); g.arc(7, -3, 7, 0, 7); g.fill(); }
  else if (id === 'magnet') { g.lineWidth = 6; g.moveTo(-8, -11); g.lineTo(-8, 1); g.arc(0, 1, 8, Math.PI, 0, true); g.lineTo(8, -11); g.stroke(); g.lineWidth = 2; g.strokeStyle = col; g.beginPath(); g.moveTo(-11, -6); g.lineTo(-5, -6); g.moveTo(5, -6); g.lineTo(11, -6); g.stroke(); }
  else if (id === 'ghost') { g.moveTo(-10, 12); g.lineTo(-10, -2); g.arc(0, -2, 10, Math.PI, 0); g.lineTo(10, 12); g.lineTo(6, 8.5); g.lineTo(2, 12); g.lineTo(-2, 8.5); g.lineTo(-6, 12); g.closePath(); g.fill(); g.fillStyle = shade(col, -.6); g.beginPath(); g.arc(-4, -2, 2.2, 0, 7); g.arc(4, -2, 2.2, 0, 7); g.fill(); }
  else if (id === 'quake') { g.moveTo(-14, 3); g.lineTo(-8, -6); g.lineTo(-3, 5); g.lineTo(2, -9); g.lineTo(8, 3); g.lineTo(14, -4); g.stroke(); g.beginPath(); g.moveTo(-14, 12); g.lineTo(14, 12); g.stroke(); }
  else if (id === 'multi') { for (const [x, y] of [[-7, 6], [7, 6], [0, -7]]) { g.moveTo(x + 6.5, y); g.arc(x, y, 6.5, 0, 7); } g.fill(); }
  g.restore();
}
function badge(g, x, r) {   // medalla redonda del color de la súper con su dibujo
  const b = g.createRadialGradient(-r * .3, -r * .4, 0, 0, 0, r); b.addColorStop(0, shade(x.col, .45)); b.addColorStop(.6, x.col); b.addColorStop(1, shade(x.col, -.45));
  g.fillStyle = b; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.lineWidth = r * .1; g.strokeStyle = '#ffffff99'; g.stroke();
  g.save(); g.scale(r / 24, r / 24); g.shadowColor = shade(x.col, -.6); g.shadowBlur = 4; glyph(g, x.id, x.col); g.restore();
}
const supPic = (x, w = 64, h = 64) => pic(w, h, g => badge(g, x, Math.min(w, h) * .42));
let upT = -9;
const upStep = d => { const c = CHARS[(CHARS.indexOf(hero()) + d + CHARS.length) % CHARS.length]; save.hero = c.id; store(); say('hero', CHARS.indexOf(c)); hop(); drawUpgrade(); };
$('up-prev').onclick = () => upStep(-1); $('up-next').onclick = () => upStep(1);
function drawUpgrade() {
  wallet(); const c = hero(), L = lookOf(c), now = trainOf(c), base = D.totalStats(c, L), P = $('up-panel');
  const stats = mk('div', 'up-stats', '<h3>Características</h3>');
  STATS.forEach((n, i) => {
    const full = now[i] >= D.TRAIN_MAX, p = D.trainPrice(now[i]), val = rating(base[i] + now[i] * .6), next = rating(base[i] + (now[i] + 1) * .6);
    const row = mk('div', 'up-row', `<span class="up-name">${n}</span><b class="up-val">${val}</b><i class="up-pips">${Array.from({ length: D.TRAIN_MAX }, (_, j) => `<i class="${j < now[i] ? 'on' : ''}"></i>`).join('')}</i>`);
    const b = mk('button', 'up-buy' + (full ? ' full' : ''), full ? 'Al máximo' : `<em>+${next - val}</em>${p} ${coin}`);
    b.setAttribute('aria-label', full ? `${n} al máximo` : `Subir ${n} por ${p} monedas`);
    b.onclick = () => { if (full) { say('no'); return toast('Ya está al máximo'); } if (!pay(p)) return; sfx('train'); const t = [...now]; t[i]++; save.train[c.id] = t; store(); task('train'); hop(); upT = T; drawUpgrade(); FX.bump(P.querySelectorAll('.up-val')[i], 1.35); FX.sparks(...touchAt, 16, ['#d1de2f', '#f6efdf', '#e09a2a']); goalsCheck(); };
    row.append(b); stats.append(row);
  });
  const cur = D.supOf(c), S = SUPERS[cur], box = mk('div', 'up-sup', '<h3>Habilidad especial</h3>'), row = mk('div', 'up-sups');
  row.append(...LISTS.super.map(x => {
    const own = D.ownsSup(c, x.id), on = x.id === cur, b = mk('button', 'up-s' + (own ? '' : ' locked'), `${own ? '' : `<em>${icon('lock')}${x.price}</em>`}${on ? `<i class="on">${icon('check')}</i>` : ''}`);
    b.style.setProperty('--c', x.col); b.setAttribute('aria-label', x.name); b.setAttribute('aria-pressed', on); b.prepend(supPic(x));
    b.onclick = () => { if (!own) return openShop('super', x); if (on) return; save.sup[c.id] = x.id; store(); sfx('train'); hop(); drawUpgrade(); FX.bump(P.querySelector('.up-s[aria-pressed=true]'), 1.15); FX.sparks(...touchAt, 14, [x.col, '#f6efdf']); };
    return b;
  }));
  box.append(row, mk('p', 'up-info', `<b style="--c:${S.col}">${S.name}${cur === c.sup ? '<small>La suya de siempre</small>' : ''}</b><span>${S.text}</span>`));
  P.replaceChildren(stats, box);
}
// Inicio: la carta grande del jugador, con un halo detrás que respira
function drawHomeCard() {
  const f = fit($('homeCard')); if (!f) return; const [g, w, h] = f, c = hero(), live = FX.lively(), k = live ? Math.sin(T * 1.7) : 0;
  const halo = g.createRadialGradient(w / 2, h * .46, 0, w / 2, h * .46, Math.min(w, h) * (.6 + k * .04)); halo.addColorStop(0, '#fff6c2b3'); halo.addColorStop(.42, '#ffd76a47'); halo.addColorStop(1, '#ffd76a00'); g.fillStyle = halo; g.fillRect(0, 0, w, h);
  drawCard(g, w, h, c, lookOf(c), { room: 0, bare: true, up: Math.max(0, Math.sin(Math.min(1, (T - hopT) * 3) * Math.PI)) * 14 });   // la carta quieta; lo que se mueve es la luz
  if (live) for (let i = 0; i < 9; i++) {   // destellos por delante, pegados al borde de la carta
    const a = i * 2.39 + T * .15, rx = Math.min(w / 2, h * .36) * (.95 + (i % 3) * .08), x = w / 2 + Math.cos(a) * rx, y = h * .47 + Math.sin(a) * h * .46, tw = Math.max(0, Math.sin(T * 2.2 + i * 1.7));
    if (tw < .05) continue; g.globalAlpha = tw; g.fillStyle = i % 3 ? '#fff6c2' : '#ffd23f'; twinkle(g, x, y, (3 + i % 3 * 2.2) * (.6 + tw * .5)); g.fill();
  } g.globalAlpha = 1;
}
function twinkle(g, x, y, r) { g.beginPath(); g.moveTo(x, y - r * 2); g.quadraticCurveTo(x, y, x + r * 2, y); g.quadraticCurveTo(x, y, x, y + r * 2); g.quadraticCurveTo(x, y, x - r * 2, y); g.quadraticCurveTo(x, y, x, y - r * 2); }
function drawUp() { const f = fit($('up-stage')); if (!f) return; const [g, w, h] = f, c = hero(); drawCard(g, w, h, c, lookOf(c), { room: 6, up: Math.max(0, Math.sin(Math.min(1, (T - hopT) * 3) * Math.PI)) * 14 }); }

// ---------- desafíos ----------
function goalsCheck(quiet) { const got = []; for (const x of GOALS) if (!save.goals.includes(x.id) && !save.ready.includes(x.id) && x.v(save) >= x.goal) { save.ready.push(x.id); got.push(x); if (!quiet) toast(`Desafío completado: ${x.name}`); } store(); return got; }
// ---------- desafíos: diarios, semanales y logros ----------
const monday = (d = new Date()) => day(new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7));
function deal(seed, n) { let h = 7; for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const pool = [...TASKS], out = []; while (out.length < n) { h = (h * 1103515245 + 12345) >>> 0; out.push(pool.splice((h >>> 8) % pool.length, 1)[0]); } return out; }   // los mismos para todo el día, sin guardar nada fuera
function tasksNow() {
  const t = save.tasks, d = day(), w = monday();
  if (t.day !== d) { t.day = d; t.d = deal('d' + d, 3).map(x => ({ id: x.id, n: 0, got: false })); }
  if (t.week !== w) { t.week = w; t.w = deal('w' + w, 3).map(x => ({ id: x.id, n: 0, got: false })); }
  return t;
}
const need = (q, wk) => by(TASKS, q.id).n[wk], prizeOf = (q, wk) => by(TASKS, q.id).prize[wk];
function task(ev, k = 1) {
  if (k <= 0) return; const t = tasksNow();
  for (const [list, wk] of [[t.d, 0], [t.w, 1]]) for (const q of list) { const x = by(TASKS, q.id), g = x.n[wk]; if (x.ev !== ev || q.n >= g) continue; q.n = Math.min(g, q.n + k); if (q.n >= g) toast(`Desafío completado: ${x.name}`); }
  store();
}
const readyCount = () => { const t = tasksNow(); return [...t.d.map(q => [q, 0]), ...t.w.map(q => [q, 1])].filter(([q, wk]) => !q.got && q.n >= need(q, wk)).length + save.ready.length; };
function claim(kind, q) {
  let prize;
  if (kind === 'g') { prize = by(GOALS, q).prize; save.ready = save.ready.filter(i => i !== q); save.goals.push(q); }
  else { prize = prizeOf(q, kind === 'w' ? 1 : 0); q.got = true; }
  save.coins += prize; save.pass = Math.min(PASS, save.pass + 1); store(); wallet(); sfx('win'); FX.confetti(60, .7); FX.sparks(...touchAt, 18, ['#ffd23f', '#fff6c2']); toast(`+${prize} monedas`); drawGoals();
}
function openChest() {
  if (save.pass < PASS) return; save.pass = 0;
  const miss = f => SLOTS.flatMap(([k]) => LISTS[k].filter(x => !owns(k, x) && f(x)).map(x => [k, x])), rare = miss(x => x.chest), shop = miss(x => !x.chest && x.price <= 600);
  const from = rare.length && (Math.random() < .6 || !shop.length) ? rare : shop, [k, x] = from.length ? from[Math.random() * from.length | 0] : [];
  const coins = x ? (x.chest ? 100 : 150) : 600; save.coins += coins; if (x) save.owned.push(k + ':' + x.id); store(); wallet();
  sfx('win'); FX.confetti(140, 1.6);
  const el = modal(`<h2>¡Cofre de oro!</h2><p class="chest-got">${x ? `${x.chest ? `<i class="leg">${rarity(x)[1]}</i>` : ''}<b>${x.name}</b><span>Nuevo en tu colección: ya está en tu Taquilla</span>` : ''}<em>+${coins} ${coin}</em></p><button class="main" type="button">¡Genial!</button>`);
  if (x) el.querySelector('.chest-got').prepend(thumbFor(k, x)); el.querySelector('.main').onclick = () => { closeModal(); drawGoals(); };
}
const left = ms => { const m = Math.max(1, Math.round(ms / 60000)), d = m / 1440 | 0, h = (m % 1440) / 60 | 0; return d ? `${d}d ${h}h` : `${h}h ${m % 60}m`; };
function untilReset(wk) { const n = new Date(), next = new Date(n.getFullYear(), n.getMonth(), n.getDate() + (wk ? 7 - (n.getDay() + 6) % 7 : 1)); return left(next - n); }
function chestPic(w = 64, h = 54) {   // cofre dorado
  return pic(w, h, g => { const s = w / 64; g.scale(s, s); g.lineJoin = 'round';
    const body = g.createLinearGradient(0, -6, 0, 22); body.addColorStop(0, '#e0a63a'); body.addColorStop(1, '#8a4f12'); g.fillStyle = body; g.beginPath(); g.roundRect(-24, -4, 48, 26, 4); g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#4a2408'; g.stroke();
    const lid = g.createLinearGradient(0, -24, 0, -4); lid.addColorStop(0, '#ffe58a'); lid.addColorStop(1, '#d08a26'); g.fillStyle = lid; g.beginPath(); g.moveTo(-24, -4); g.lineTo(-24, -12); g.quadraticCurveTo(0, -30, 24, -12); g.lineTo(24, -4); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffd23f'; for (const x of [-15, 11]) { g.fillRect(x, -21, 4, 43); } g.strokeRect(-15, -21, 4, 43); g.strokeRect(11, -21, 4, 43);
    g.fillStyle = '#fff3b0'; g.beginPath(); g.roundRect(-6, -8, 12, 14, 3); g.fill(); g.stroke(); g.fillStyle = '#4a2408'; g.beginPath(); g.arc(0, -2, 2.2, 0, 7); g.fill(); g.fillRect(-1, -2, 2, 5); });
}
const TIER = [['#d08a4a', '#7a4318'], ['#d9dee6', '#7d8796'], ['#ffd23f', '#a8720e'], ['#b48cff', '#4a2290'], ['#ff6a5a', '#8a1020']];   // bronce, plata, oro, amatista y rubí
function medalPic(x, state, w = 70, h = 82) {
  const [m, dk] = TIER[x.t || 0];
  return pic(w, h, g => { const s = w / 70; g.scale(s, s); g.lineJoin = 'round';
    for (const [d, c] of [[-1, '#e64626'], [1, '#3a5fc0']]) { g.fillStyle = c; g.beginPath(); g.moveTo(d * 4, -38); g.lineTo(d * 18, -38); g.lineTo(d * 10, -8); g.lineTo(d * -2, -8); g.closePath(); g.fill(); g.lineWidth = 2; g.strokeStyle = '#16112b'; g.stroke(); }
    if (state === 'ready') { g.save(); g.shadowColor = '#ffd76a'; g.shadowBlur = 16; g.fillStyle = '#ffd76a'; g.beginPath(); g.arc(0, 10, 25, 0, 7); g.fill(); g.restore(); }
    const r = g.createRadialGradient(-7, 2, 2, 0, 10, 26); r.addColorStop(0, '#fff'); r.addColorStop(.35, m); r.addColorStop(1, dk); g.fillStyle = r; g.beginPath(); g.arc(0, 10, 24, 0, 7); g.fill(); g.lineWidth = 2.6; g.strokeStyle = '#16112b'; g.stroke();
    g.lineWidth = 2; g.strokeStyle = dk; g.beginPath(); g.arc(0, 10, 18, 0, 7); g.stroke();
    g.fillStyle = state === 'locked' ? dk : '#fff'; g.strokeStyle = dk; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 5.5 : 12; g.lineTo(Math.cos(a) * q, 10 + Math.sin(a) * q); } g.closePath(); g.fill(); g.stroke(); });
}
let gv = 'd';
const bar = (n, g, gold) => `<i class="bar${gold ? ' gold' : ''}" style="--p:${Math.min(1, n / g)}"><span>${Math.min(n, g)} / ${g}</span></i>`;
function drawGoals() {
  wallet(); const t = tasksNow(), P = $('g-panel');
  seg($('g-tab'), [['d', 'Diarios'], ['w', 'Semanales'], ['g', 'Logros']], gv, v => { gv = v; drawGoals(); FX.rise(all('#g-panel>*,.medal'), 14, 16); });
  // destacado: lo que ya se puede recoger y si no el que más paga
  const pool = [...t.d.map(q => ['d', q]), ...t.w.map(q => ['w', q])], wk = k => k === 'w' ? 1 : 0;
  const F = pool.find(([k, q]) => !q.got && q.n >= need(q, wk(k))) || pool.filter(([, q]) => !q.got).sort((a, b) => prizeOf(b[1], wk(b[0])) - prizeOf(a[1], wk(a[0])))[0] || pool[0];
  { const [k, q] = F, x = by(TASKS, q.id), g = need(q, wk(k)), done = q.n >= g; $('g-name').textContent = x.name; $('g-text').textContent = x.text(g) + (k === 'w' ? ' esta semana' : ' hoy');
    $('g-bar').outerHTML = bar(q.n, g, done).replace('<i class="bar', '<i id="g-bar" class="bar'); $('g-prize').innerHTML = `${coin}+${prizeOf(q, wk(k))}`;
    const B = $('g-go'); B.className = 'main' + (q.got ? ' got' : done ? ' claim' : ''); B.innerHTML = q.got ? `${icon('check')}Cobrado` : done ? 'Recoger' : '¡A jugar!<img src="img/ball.webp" alt="">'; B.disabled = q.got;
    B.onclick = () => { if (q.got) return; if (done) return claim(k, q); show(x.go); }; }
  if (gv === 'g') {
    const out = [mk('p', 'g-sum', `<b>${save.goals.length}</b> de ${GOALS.length} medallas`)];
    D.TIERS.forEach((tn, t) => {
      const list = GOALS.filter(x => (x.t || 0) === t), have = list.filter(x => save.goals.includes(x.id)).length, M = mk('div', 'g-medals');
      M.append(...list.sort((a, b) => (save.ready.includes(b.id) - save.ready.includes(a.id)) || (save.goals.includes(a.id) - save.goals.includes(b.id))).map(x => {
        const got = save.goals.includes(x.id), ready = save.ready.includes(x.id), st = got ? 'got' : ready ? 'ready' : 'locked', el = mk('div', 'medal ' + st);
        el.append(medalPic(x, st)); el.insertAdjacentHTML('beforeend', `<b>${x.name}</b><span>${x.text}</span>${got ? `<em>${icon('check')}Conseguida</em>` : ready ? '' : bar(x.v(save), x.goal)}`);
        if (ready) { const b = mk('button', 'claim', `Recoger ${coin}${x.prize}`); b.onclick = () => claim('g', x.id); el.append(b); } else if (!got) el.insertAdjacentHTML('beforeend', `<u>${coin}${x.prize}</u>`);
        return el; }));
      const h = mk('h3', 'g-tier', `${tn}<small>${have}/${list.length}</small>`); h.style.setProperty('--c', TIER[t][0]); out.push(h, M);
    });
    return P.replaceChildren(...out);
  }

  const list = gv === 'w' ? t.w : t.d, W = wk(gv), full = save.pass >= PASS;
  const pass = mk('div', 'g-pass', `<div><b>Pase de Desafíos</b>${bar(save.pass, PASS, true).replace(`${Math.min(save.pass, PASS)} / ${PASS}`, `${save.pass} / ${PASS} cobrados`)}</div>`);
  pass.append(chestPic()); if (full) { const b = mk('button', 'claim', 'Abrir cofre'); b.onclick = openChest; pass.append(b); pass.classList.add('full'); } else pass.insertAdjacentHTML('beforeend', '<p>Recompensa final:<b>Cofre de oro</b></p>');
  const rows = list.map(q => { const x = by(TASKS, q.id), g = need(q, W), done = q.n >= g, r = mk('div', 'g-row' + (q.got ? ' got' : done ? ' ready' : ''));
    r.innerHTML = `<div class="g-txt"><b>${x.name}</b><span>${x.text(g)}</span>${bar(q.n, g, done)}${done && !q.got ? `<em>${icon('check')}¡Completado!</em>` : ''}</div><p class="g-prize">${coin}+${prizeOf(q, W)}</p>`;
    const b = mk('button', q.got ? 'got' : done ? 'claim' : 'go', q.got ? icon('check') : done ? 'Recoger' : 'Ir'); b.setAttribute('aria-label', q.got ? 'Cobrado' : done ? 'Recoger' : 'Ir'); b.disabled = q.got;
    b.onclick = () => done ? claim(gv, q) : show(x.go); r.append(b); return r; });
  P.replaceChildren(pass, ...rows, mk('p', 'g-foot', `<span>Reinicia en: ${icon('clock')}<b>${untilReset(W)}</b></span><span>${icon('gift')}Cofre: ${save.pass}/${PASS}</span>`));
}
function drawG() {
  const f = fit($('g-stage')); if (!f) return; const [g, w, h] = f, c = hero(), live = FX.lively();
  if (VSBG.complete && VSBG.naturalWidth) { const k = Math.max(w / VSBG.naturalWidth, h / VSBG.naturalHeight); g.drawImage(VSBG, (w - VSBG.naturalWidth * k) / 2, (h - VSBG.naturalHeight * k) / 2, VSBG.naturalWidth * k, VSBG.naturalHeight * k); } else { g.fillStyle = '#231c42'; g.fillRect(0, 0, w, h); }
  g.globalCompositeOperation = 'color'; g.globalAlpha = .55; g.fillStyle = c.bg; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#16112b66'); v.addColorStop(.4, '#16112b11'); v.addColorStop(.62, '#2b2350e6'); v.addColorStop(1, '#2b2350'); g.fillStyle = v; g.fillRect(0, 0, w, h);
  if (live) { g.save(); g.translate(w / 2, h * .3); g.rotate(T * .1); g.globalAlpha = .09; g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.moveTo(0, 0); g.lineTo(Math.cos(a - .1) * h, Math.sin(a - .1) * h); g.lineTo(Math.cos(a + .1) * h, Math.sin(a + .1) * h); } g.fill(); g.restore(); }
  const k = Math.min(h * .56 / 150, w / 105); g.save(); g.translate(w / 2, h * .64); g.scale(k, k); drawPlayer(g, c, lookOf(c), { t: T }); g.restore();   // quieto, solo respira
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
$('wipe').onclick = () => { const m = modal('<h2>¿Borrar tu progreso?</h2><p>Pierdes las monedas, las compras, los desafíos y el torneo. No se puede deshacer.</p><div class="row"><button type="button">Borrar</button><button class="main" type="button">Cancelar</button></div>'); const [a, b] = m.querySelectorAll('button'); a.onclick = async () => { await dropSong(); D.wipe(); location.reload(); }; b.onclick = () => { say('close'); closeModal(); }; };

// ---------- arrancar ----------
addEventListener('repaint', () => { for (const k in thumbs) delete thumbs[k]; if (!running()) DRAW[here](); });
addEventListener('relayout', () => { if (here === 'quick' && !running()) drawQuick(); });
document.addEventListener('contextmenu', e => e.preventDefault());
history.replaceState({}, '');
resize(); loadHeads(CHARS, () => show('home', false));
