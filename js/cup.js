// ---------- torneos: copa, liga y ocho seguidos (sin interfaz) ----------
import { CHARS, FIELDS, BALLS } from './data.js';
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const goals = () => Math.floor(Math.random() * Math.random() * 7);
const sim = (a, b, tie) => { let x = goals(), y = goals(); if (x === y && !tie) Math.random() < .5 ? x++ : y++; return [a, b, x, y]; };
const scene = () => ({ field: FIELDS[Math.random() * FIELDS.length | 0].id, ball: Math.random() < .55 ? 'clasico' : BALLS[Math.random() * BALLS.length | 0].id });

export function newCup(id, hero, level) {
  const others = shuffle(CHARS.filter(c => c.id !== hero).map(c => c.id)), cup = { id, hero, level, round: 0, state: 'on', results: [], ...scene() };
  if (id === 'copa') { const all = shuffle([hero, ...others.slice(0, 7)]); cup.rounds = [pairs(all)]; }
  if (id === 'liga') {                                   // método del círculo con 9: cada jornada descansa uno
    let r = shuffle([hero, ...others]).concat(null); cup.days = [];
    for (let d = 0; d < 9; d++) { const day = []; for (let i = 0; i < 5; i++) day.push([r[i], r[9 - i]]); cup.days.push(day.filter(m => m[0] && m[1])); r = [r[0], r[9], ...r.slice(1, 9)]; }
    skip(cup);
  }
  if (id === 'reto') cup.order = others;
  return cup;
}
const pairs = l => l.reduce((o, v, i) => (i % 2 ? o[o.length - 1][1] = v : o.push([v, null]), o), []);
const mineIn = (cup, list) => list.find(m => m[0] === cup.hero || m[1] === cup.hero);
function skip(cup) {                                      // si te toca descansar, se juega la jornada sin ti
  while (cup.round < 9 && !mineIn(cup, cup.days[cup.round])) { cup.results.push(...cup.days[cup.round].map(m => sim(m[0], m[1], true))); cup.round++; }
}
export function rivalOf(cup) {
  if (cup.id === 'reto') return cup.order[cup.round];
  const m = mineIn(cup, cup.id === 'copa' ? cup.rounds[cup.round] : cup.days[cup.round]);
  return m[0] === cup.hero ? m[1] : m[0];
}
export const levelOf = cup => Math.min(3, cup.level + (cup.id === 'copa' ? (cup.round === 2 ? 1 : 0) : cup.id === 'reto' ? Math.floor(cup.round / 3) : 0));
export function roundName(cup) {
  if (cup.id === 'copa') return ['Cuartos de final', 'Semifinal', 'Final'][cup.round];
  if (cup.id === 'reto') return `Rival ${cup.round + 1} de 8`;
  return `Partido ${cup.results.filter(r => r[0] === cup.hero || r[1] === cup.hero).length + 1} de 8`;
}
// Anota tu resultado y avanza. Devuelve 'on', 'won' u 'out'
export function report(cup, me, him) {
  const rival = rivalOf(cup), won = me > him; Object.assign(cup, scene());
  if (cup.id === 'copa') {
    const ties = cup.rounds[cup.round] = cup.rounds[cup.round].map(m => m[0] === cup.hero ? [m[0], m[1], me, him] : m[1] === cup.hero ? [m[0], m[1], him, me] : sim(m[0], m[1]));
    if (won && cup.round < 2) { cup.rounds.push(pairs(ties.map(m => m[2] > m[3] ? m[0] : m[1]))); cup.round++; }
    else cup.state = won ? 'won' : 'out';
  } else if (cup.id === 'reto') {
    cup.results.push([cup.hero, rival, me, him]); if (!won) cup.state = 'out'; else if (++cup.round === 8) cup.state = 'won';
  } else {
    for (const m of cup.days[cup.round]) cup.results.push(m.includes(cup.hero) ? [cup.hero, rival, me, him] : sim(m[0], m[1], true));
    cup.round++; skip(cup);
    if (cup.round >= 9) { cup.place = table(cup).findIndex(r => r.id === cup.hero) + 1; cup.state = cup.place === 1 ? 'won' : 'out'; }
  }
  return cup.state;
}
export function table(cup) {
  const t = {}; for (const c of CHARS) t[c.id] = { id: c.id, pj: 0, g: 0, e: 0, p: 0, dg: 0, gf: 0, pts: 0 };
  for (const [a, b, x, y] of cup.results) for (const [k, f, c] of [[a, x, y], [b, y, x]]) { const r = t[k]; r.pj++; r.gf += f; r.dg += f - c; if (f > c) { r.g++; r.pts += 3; } else if (f === c) { r.e++; r.pts++; } else r.p++; }
  return Object.values(t).sort((a, b) => b.pts - a.pts || b.dg - a.dg || b.gf - a.gf || (a.id === cup.hero ? -1 : b.id === cup.hero ? 1 : 0));
}
// Premio según lo lejos que hayas llegado
export const cupPrize = (cup, full) => {
  const k = 1 + cup.level * .35;
  if (cup.state === 'won') return Math.round(full * k);
  return Math.round(full * k * (cup.id === 'copa' ? cup.round * .2 : cup.id === 'liga' ? [0, 1, .5, .3, .15][cup.place] || .05 : cup.round * .07));
};
