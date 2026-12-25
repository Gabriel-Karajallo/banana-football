// ---------- el partido: físicas, súpers, sorpresas e IA (sin dibujar nada) ----------
// Mundo: x de 0 a 1000; y es la altura sobre el suelo (hacia arriba).
export const W = 1000, GOAL_W = 74, GOAL_H = 165, CEIL = 560;
const G = 950, PG = 1650, HEAD = 34, HEAD_Y = 88;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);

export const SURPRISES = {
  big: { name: 'Portería gigante', good: true }, small: { name: 'Tu portería encoge', good: true }, fast: { name: 'Turbo', good: true },
  jump: { name: 'Muelles', good: true }, slow: { name: 'Rival lento', good: true }, charge: { name: 'Súper listo', good: true }, ball: { name: 'Balón enorme', good: true },
};
const AI = [
  { think: .30, miss: .50, speed: .80, err: 60, sup: .25 },
  { think: .19, miss: .27, speed: .91, err: 34, sup: .5 },
  { think: .11, miss: .10, speed: 1, err: 15, sup: .8 },
  { think: .06, miss: .02, speed: 1.06, err: 5, sup: 1 },
];

// setup: { p: [{ stats:[v,s,t], sup, ai: null|0..3 }, ...], field, ball, time, extras }
export function createMatch(setup) {
  const m = {
    field: setup.field, ballType: setup.ball, time: setup.time, total: setup.time, extras: setup.extras,
    score: [0, 0], state: 'count', t: 3, clock: 0, golden: false, goldT: 0, winner: -1, last: -1, idle: 0,
    goalH: [GOAL_H, GOAL_H], goalFx: [null, null], balls: [], items: [], nextItem: 7, wind: 0, events: [], usedSup: [0, 0],
  };
  m.p = setup.p.map((s, i) => ({
    i, dir: i ? -1 : 1, ai: s.ai ?? null, sup: s.sup, charge: .25,
    speed: 205 + s.stats[0] * 15, jump: 505 + s.stats[1] * 14, kick: 600 + s.stats[2] * 34,
    ...body(), brain: { t: 0, keys: {} },
  }));
  place(m);
  return m;
}
const body = () => ({ x: 0, y: 0, vx: 0, vy: 0, scale: 1, ground: true, kickT: 0, kickCd: 0, hit: false, stun: 0, ice: 0, armed: 0, giant: 0, magnet: 0, fast: 0, slow: 0, spring: 0, was: {}, jumpBuf: 0, run: 0, squash: 0, aim: 0 });
const newBall = m => ({ x: W / 2, y: 250, vx: rnd(-25, 25), vy: 0, r: m.ballType.r, big: 0, rot: 0, mode: null, extra: 0, touched: [-9, -9], by: [-9, -9], trail: [] });

function place(m) {
  for (const p of m.p) Object.assign(p, body(), { x: p.i ? 730 : 270 });
  m.balls = [newBall(m)]; m.items = []; m.last = -1; m.idle = 0;
}
const ev = (m, type, o = {}) => m.events.push({ type, ...o });

export function step(m, inputs, dt) {
  m.clock += dt;
  if (m.state === 'count') { m.t -= dt; if (m.t <= 0) { m.state = 'play'; ev(m, 'whistle'); } return; }
  if (m.state === 'end') { m.t += dt; for (const p of m.p) movePlayer(m, p, {}, dt); return; }
  if (m.state === 'play') {
    if (!m.golden) {
      m.time -= dt;
      if (m.time <= 0) {
        m.time = 0;
        if (m.score[0] !== m.score[1]) return finish(m);
        m.golden = true; m.goldT = 0; ev(m, 'golden');
      }
    } else m.goldT += dt;
    surprises(m, dt);
  } else if (m.state === 'goal') {
    m.t -= dt;
    if (m.t <= 0) {
      if (m.golden || m.time <= 0) return finish(m);
      place(m); m.state = 'play'; ev(m, 'whistle');
    }
  }
  if (m.field.wind) m.wind = Math.sin(m.clock * .45) * Math.sin(m.clock * .17 + 1) * 230 * m.field.wind;
  for (const s of [0, 1]) {
    const f = m.goalFx[s]; if (f && (f.t -= dt) <= 0) m.goalFx[s] = null;
    // En el gol de oro las porterías van creciendo para que siempre haya ganador
    const want = GOAL_H * (m.goalFx[s]?.k || 1) + (m.golden ? Math.min(230, Math.max(0, m.goldT - 15) * 7) : 0);
    m.goalH[s] += (want - m.goalH[s]) * Math.min(1, dt * 5);
  }
  for (const p of m.p) {
    const k = m.state !== 'play' ? {} : p.ai !== null ? think(m, p, dt) : inputs[p.i] || {};
    movePlayer(m, p, k, dt);
  }
  bodies(m);
  for (const b of m.balls) moveBall(m, b, dt);
  if (m.balls.length > 1) {
    for (const b of m.balls) if (b.extra) b.extra -= dt;
    m.balls = m.balls.filter(b => !(b.extra < 0));
  }
  if (m.state === 'play') {
    m.idle += dt;
    if (m.idle > 7) { m.idle = 0; m.balls = [newBall(m)]; ev(m, 'drop'); }
  }
}
function finish(m) { m.state = 'end'; m.t = 0; m.winner = m.score[0] > m.score[1] ? 0 : 1; ev(m, 'end'); }

// ---------- jugadores ----------
function movePlayer(m, p, k, dt) {
  for (const f of ['kickCd', 'stun', 'ice', 'armed', 'giant', 'magnet', 'fast', 'slow', 'spring', 'jumpBuf', 'squash']) p[f] = Math.max(0, p[f] - dt);
  if (p.kickT > 0) p.kickT -= dt; 
  p.scale += ((p.giant ? 1.55 : 1) - p.scale) * Math.min(1, dt * 8);
  const off = p.stun || p.ice, was = p.was; p.was = { jump: k.jump, kick: k.kick, sup: k.sup };
  const move = off ? 0 : (k.right ? 1 : 0) - (k.left ? 1 : 0);
  const lvl = p.ai !== null ? AI[p.ai].speed : 1;
  const max = p.speed * lvl * (p.fast ? 1.45 : 1) * (p.slow ? .5 : 1), grip = p.ground ? m.field.grip : .75;
  const acc = (move ? 2600 : 2200) * grip * (p.stun ? .25 : 1);
  p.vx += clamp(move * max - p.vx, -acc * dt, acc * dt);
  p.aim = move * p.dir;
  if (k.jump && !was.jump) p.jumpBuf = .12;
  if ((k.jump || p.jumpBuf) && p.ground && !off) {
    p.vy = p.jump * (p.spring ? 1.28 : 1) * (p.slow ? .85 : 1) * Math.sqrt(m.field.g < .6 ? .62 : 1); p.ground = false; p.jumpBuf = 0; ev(m, 'jump', { p: p.i, x: p.x, y: 0 });
  }
  // Soltar pronto el salto lo acorta
  p.vy -= PG * (m.field.g < .6 ? .5 : 1) * (p.vy > 0 && !k.jump ? 1.5 : 1) * dt;
  p.x += p.vx * dt; p.y += p.vy * dt;
  if (p.y <= 0) { if (!p.ground) { p.squash = .14; ev(m, 'land', { x: p.x, y: 0 }); } p.y = 0; p.vy = 0; p.ground = true; }
  const lim = 26 * p.scale;
  if (p.x < lim || p.x > W - lim) { p.x = clamp(p.x, lim, W - lim); p.vx = 0; }
  p.run += Math.abs(p.vx) * dt;
  if (off) return;
  if (k.kick && !was.kick && !p.kickCd) { p.kickT = .17; p.kickCd = .32; p.hit = false; ev(m, 'swing', { p: p.i }); }
  if (k.sup && !was.sup && p.charge >= 1 && m.state === 'play') useSuper(m, p);
  if (p.kickT > 0 && !p.hit) {
    const s = p.scale, fx = p.x + p.dir * 32 * s, fy = p.y + 20 * s;
    for (const b of m.balls) if (Math.hypot(b.x - fx, b.y - fy) < 31 * s + b.r && (b.x - p.x) * p.dir > -8) { shoot(m, p, b); break; }
    const o = m.p[1 - p.i];
    if (!p.hit && Math.hypot(o.x - fx, o.y + 25 - fy) < 34 * s) { p.hit = true; o.vx += p.dir * 330 * s; if (o.ground) o.vy = 150; o.ground = false; ev(m, 'kickman', { x: fx, y: fy + 10 }); }
  }
}
function touch(m, p, b) {
  if (m.state === 'play' && m.clock - b.touched[p.i] > .4) p.charge = Math.min(1, p.charge + .015);
  b.touched[p.i] = m.clock; b.by[p.i] = m.clock; m.last = p.i; m.idle = 0;
}
function shoot(m, p, b) {
  p.hit = true;
  if (b.mode && b.mode.owner !== p.i) ev(m, 'block', { x: b.x, y: b.y });
  if (b.mode) b.mode = null;
  touch(m, p, b);
  if (p.armed) return superShot(m, p, b);
  // Hacia delante sale raso; parado, bombeado; hacia atrás, muy alto
  let a = p.aim > 0 ? 21 : p.aim < 0 ? 60 : 40;
  if (!p.ground) a -= 16;
  const v = p.kick * m.ballType.kick * (p.scale > 1.2 ? 1.22 : 1) * (p.magnet ? 1.3 : 1) * (p.ground ? 1 : 1.08) * (p.aim < 0 ? .85 : 1);
  p.magnet = 0; a *= Math.PI / 180;
  b.vx = p.dir * v * Math.cos(a) + p.vx * .25; b.vy = v * Math.sin(a);
  ev(m, 'kick', { p: p.i, x: b.x, y: b.y, v });
}
function bodies(m) {
  const [a, b] = m.p, w = 23 * (a.scale + b.scale), dx = b.x - a.x, dy = b.y - a.y;
  if (Math.abs(dx) >= w) return;
  const tall = 92 * (dy > 0 ? a.scale : b.scale);
  if (Math.abs(dy) >= tall) return;
  const top = dy > 0 ? b : a;
  if (Math.abs(dy) > tall * .72 && top.vy < 0) {   // caer en la cabeza del otro: rebota y resbala hacia su lado, no se queda encima
    const low = top === a ? b : a, side = Math.sign(top.x - low.x) || -low.dir;
    top.vy = 330; top.vx = side * 260; ev(m, 'stomp', { x: top.x, y: top.y }); return; }
  // Empujar cuesta: quien va contra el otro se lleva casi todo el choque y el que aguanta apenas se mueve.
  // Si empujan los dos, ninguno gana terreno. El gigante sigue empujando más.
  const s = dx < 0 ? -1 : 1, ia = Math.max(0, a.vx * s), ib = Math.max(0, -b.vx * s);
  const wa = (ia + 40) / (ia + ib + 80) * 2 * b.scale / (a.scale + b.scale), wb = 2 - wa, over = (w - Math.abs(dx)) / 2 * s;
  a.x = clamp(a.x - over * wa, 26, W - 26); b.x = clamp(b.x + over * wb, 26, W - 26);
  if ((b.vx - a.vx) * s < 0) { const v = (a.vx + b.vx) / 2 * .35; a.vx = v; b.vx = v; }
}

// ---------- balón ----------
function moveBall(m, b, dt) {
  const T = m.ballType, F = m.field, d = b.mode;
  b.big = Math.max(0, b.big - dt);
  b.r += (T.r * (b.big ? 1.9 : 1) - b.r) * Math.min(1, dt * 6);
  if (d) {
    d.t -= dt;
    if (d.type === 'fire') { b.vy += (d.vy - b.vy) * dt * 5; }
    else if (d.type === 'snake') {
      d.a += dt * 11; const gx = d.dir > 0 ? W : 0, near = clamp(Math.abs(gx - b.x) / 330, 0, 1);
      const want = 82 + Math.sin(d.a) * 105 * near; b.vx = d.dir * 720; b.vy = clamp((want - b.y) * 14, -900, 900);
    } else b.vy -= G * F.g * T.g * dt;
    if (d.t <= 0) b.mode = null;
  } else {
    b.vy -= G * F.g * T.g * dt; b.vx += m.wind * dt;
    const q = Math.exp(-T.drag * dt); b.vx *= q; b.vy *= q;
  }
  for (const p of m.p) if (p.magnet && m.state === 'play') {
    const tx = p.x + p.dir * 42 * p.scale, ty = p.y + 24, dx = tx - b.x, dy = ty - b.y, l = Math.hypot(dx, dy);
    if (l < 420) { b.vx += (dx * 9 - b.vx) * Math.min(1, dt * 9); b.vy += (dy * 9 - b.vy) * Math.min(1, dt * 9); m.last = p.i; m.idle = 0; }
  }
  const sp = Math.hypot(b.vx, b.vy); if (sp > 1500) { b.vx *= 1500 / sp; b.vy *= 1500 / sp; }
  b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vx / b.r * dt;

  // suelo y techo
  if (b.y < b.r) {
    b.y = b.r;
    if (b.vy < 0) { if (b.vy < -130) ev(m, 'bounce', { x: b.x, y: 0, v: -b.vy }); b.vy *= -Math.min(.93, T.bounce * F.bounce); if (b.vy < 45) b.vy = 0; }
    b.vx *= Math.exp(-(F.grip < .5 ? .15 : .75) * dt);
  }
  if (b.y > CEIL) { b.y = CEIL; b.vy = -Math.abs(b.vy) * .6; }
  // porterías y paredes
  for (const s of [0, 1]) {
    const H = m.goalH[s], ox = s ? W - b.x : b.x, dir = s ? -1 : 1;   // ox: distancia a la línea de fondo
    if (ox < GOAL_W + b.r + 6) {
      // larguero: segmento inclinado hacia el campo
      const ax = -30, ay = H + 22, bx = GOAL_W, by = H, t = clamp(((ox - ax) * (bx - ax) + (b.y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1);
      const nx = ox - (ax + (bx - ax) * t), ny = b.y - (ay + (by - ay) * t), l = Math.hypot(nx, ny) || 1, R = b.r + 5;
      if (l < R) {
        const ux = nx / l * dir, uy = ny / l, vn = b.vx * ux + b.vy * uy;
        b.x += ux * (R - l); b.y += uy * (R - l);
        if (vn < 0) { b.vx -= 1.65 * vn * ux; b.vy -= 1.65 * vn * uy; b.mode = null; if (vn < -90) ev(m, 'bar', { x: b.x, y: b.y, s }); }
        if (uy > .5) b.vx += dir * 260 * dt;
      }
      if (ox < b.r) {
        b.x = s ? W - b.r : b.r;
        if (b.vx * dir < 0) { const inside = b.y < H; b.vx *= inside ? -.15 : -.7; if (!inside) b.mode = null; }
      }
      if (m.state === 'play' && b.y < H && (s ? W - b.x : b.x) < GOAL_W - b.r * .6) goal(m, 1 - s, b);
    }
  }
  if (m.state === 'play' || m.state === 'goal') for (const p of m.p) hitPlayer(m, p, b);
  // Balón atrapado entre los dos: sale hacia arriba
  if (m.state === 'play' && m.clock - b.touched[0] < .06 && m.clock - b.touched[1] < .06 && Math.abs(m.p[0].x - m.p[1].x) < 110) {
    // Balón aplastado entre los dos: sale por encima del que embiste, hacia su propio campo. Empujar a lo bruto no compensa
    const [p0, p1] = m.p, s0 = Math.max(0, p0.vx * p0.dir), s1 = Math.max(0, p1.vx * p1.dir), bully = s0 > s1 + 40 ? p0 : s1 > s0 + 40 ? p1 : null;
    b.vy = Math.max(b.vy, rnd(430, 560)); b.vx = bully ? -bully.dir * rnd(170, 260) : rnd(-130, 130); b.touched = [-9, -9]; b.mode = null; }
}
function hitPlayer(m, p, b) {
  const s = p.scale, d = b.mode;
  if (d && d.owner === p.i && d.safe > m.clock) return;
  circle(HEAD * s, p.x, p.y + HEAD_Y * s, true);
  circle(18 * s, p.x, p.y + clamp(b.y - p.y, 18 * s, 42 * s), false);
  function circle(r, cx, cy, head) {
    const nx0 = b.x - cx, ny0 = b.y - cy, l = Math.hypot(nx0, ny0) || 1, R = r + b.r;
    if (l >= R) return;
    const nx = nx0 / l, ny = ny0 / l; b.x = cx + nx * R; b.y = cy + ny * R;
    if (d && d.owner !== p.i && d.type === 'fire') {       // el cañonazo empuja al que lo para
      p.vx = d.dir * 460; p.vy = 260; p.ground = false; p.stun = .6; b.mode = null; b.vx = d.dir * -rnd(60, 260); b.vy = rnd(260, 480);
      touch(m, p, b); ev(m, 'boom', { x: b.x, y: b.y }); return;
    }
    if (p.armed && m.state === 'play') { touch(m, p, b); return superShot(m, p, b); }
    // El cuerpo es blando: para el balón y lo deja delante, no lo devuelve como un cañón. De espaldas aún frena más
    const carry = head ? 1 : p.vx * p.dir < 0 ? .3 : .55, vn = (b.vx - p.vx * carry) * nx + (b.vy - p.vy) * ny;
    if (vn < 0) {
      const e = head ? (ny < -.25 ? .15 : p.vy > 60 ? .95 : .62) : .12;   // por debajo de la cabeza (la barbilla) no rebota fuerte
      b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny;
      if (head && p.vy > 60 && !p.stun) { b.vx += p.dir * 120; b.vy += 50; }
      if (d) b.mode = null;
      if (vn < -110) ev(m, 'head', { x: b.x, y: b.y, v: -vn, p: p.i, top: head });
    }
    touch(m, p, b);
  }
}
function goal(m, who, b) {
  m.score[who]++; m.state = 'goal'; m.t = 2.7; b.mode = null;
  const lose = m.p[1 - who]; lose.charge = Math.min(1, lose.charge + .22);
  for (const p of m.p) p.magnet = p.armed = 0;
  ev(m, 'goal', { who, own: m.last === 1 - who && m.clock - b.by[who] > 4, x: b.x, y: b.y });
}

// ---------- súpers ----------
function useSuper(m, p) {
  const o = m.p[1 - p.i], b = m.balls[0]; p.charge = 0; m.usedSup[p.i]++;
  ev(m, 'super', { p: p.i, kind: p.sup, x: p.x, y: p.y + 60 });
  if (p.sup === 'ice') { o.ice = 1.9; o.vx = 0; }
  else if (p.sup === 'giant') p.giant = 6;
  else if (p.sup === 'magnet') p.magnet = 5;
  else if (p.sup === 'quake') { o.vy = 620; o.vx = p.dir * 140; o.ground = false; o.stun = 1.05; b.mode = null; b.vx = p.dir * 430; b.vy = 430; m.last = p.i; }
  else if (p.sup === 'multi') {
    for (const k of [-1, 1]) m.balls.push({ ...newBall(m), x: clamp(b.x, 120, 880), y: Math.max(b.y, 120), vx: p.dir * rnd(260, 430) + k * 70, vy: rnd(330, 520), extra: 8 });
    m.last = p.i;
  } else if (p.sup === 'teleport') {
    p.x = clamp(b.x - p.dir * 44, 60, W - 60); p.y = Math.max(0, b.y - 24); p.vy = 0; p.ground = false; p.kickT = .17; p.hit = true;
    aim(m, p, b, 1050); touch(m, p, b); ev(m, 'kick', { p: p.i, x: b.x, y: b.y, v: 1100 });
  } else p.armed = 7;
}
// Velocidad para que el balón, con su gravedad, entre por la portería rival
function aim(m, p, b, v) {
  const gx = p.dir > 0 ? W - 20 : 20, dx = Math.max(60, Math.abs(gx - b.x)), t = dx / v, g = G * m.field.g * m.ballType.g;
  b.mode = null; b.vx = p.dir * v; b.vy = clamp((rnd(70, 125) - b.y) / t + g * t / 2, -500, 520);
}
function superShot(m, p, b) {
  p.armed = 0; b.x = clamp(b.x, 60, W - 60);
  if (p.sup === 'fire') { aim(m, p, b, 1180); const t = Math.abs((p.dir > 0 ? W : 0) - b.x) / 1180; b.mode = { type: 'fire', owner: p.i, dir: p.dir, t: 1.4, vy: (90 - b.y) / Math.max(.15, t), safe: m.clock + .3 }; b.vy = b.mode.vy; }
  else if (p.sup === 'snake') b.mode = { type: 'snake', owner: p.i, dir: p.dir, t: 2, a: 0, safe: m.clock + .3 };
  else { aim(m, p, b, 880); b.mode = { type: 'ghost', owner: p.i, dir: p.dir, t: 1.6, safe: m.clock + .3 }; }
  ev(m, 'supershot', { p: p.i, kind: p.sup, x: b.x, y: b.y });
}

// ---------- sorpresas que caen del cielo ----------
function surprises(m, dt) {
  for (const p of m.p) p.charge = Math.min(1, p.charge + dt / 24);
  if (!m.extras) return;
  if ((m.nextItem -= dt) <= 0) {
    m.nextItem = rnd(8, 13); const ks = Object.keys(SURPRISES);
    if (m.items.length < 2) m.items.push({ kind: ks[Math.random() * ks.length | 0], x: rnd(230, 770), y: 440, t: 11, a: rnd(0, 6) });
  }
  for (const it of m.items) {
    it.t -= dt; it.a += dt * 2; it.y += ((90 + Math.sin(it.a) * 14) - it.y) * dt * .9;
    let who = -1;
    for (const p of m.p) if (Math.abs(p.x - it.x) < 48 * p.scale && it.y - p.y < 130 * p.scale && it.y - p.y > -20) who = p.i;
    for (const b of m.balls) if (m.last >= 0 && Math.hypot(b.x - it.x, b.y - it.y) < b.r + 24) who = m.last;
    if (who < 0) continue;
    it.t = 0; const p = m.p[who], o = m.p[1 - who];
    if (it.kind === 'big') m.goalFx[1 - who] = { t: 9, k: 1.45 };
    if (it.kind === 'small') m.goalFx[who] = { t: 9, k: .62 };
    if (it.kind === 'fast') p.fast = 8;
    if (it.kind === 'jump') p.spring = 8;
    if (it.kind === 'slow') o.slow = 5;
    if (it.kind === 'charge') p.charge = 1;
    if (it.kind === 'ball') for (const b of m.balls) b.big = 8;
    ev(m, 'item', { p: who, kind: it.kind, x: it.x, y: it.y });
  }
  m.items = m.items.filter(i => i.t > 0);
}

// ---------- IA ----------
// Piensa en un campo "a su favor": su portería en 0 y la rival en 1000.
function think(m, p, dt) {
  const A = AI[p.ai], br = p.brain; br.t -= dt;
  if (br.t > 0) return br.keys;
  br.t = A.think * rnd(.7, 1.3);
  const fx = x => p.dir > 0 ? x : W - x, o = m.p[1 - p.i], me = fx(p.x), him = fx(o.x);
  // El balón que más peligro tiene
  let b = m.balls[0]; for (const c of m.balls) if (fx(c.x) < fx(b.x)) b = c;
  const g = G * m.field.g * m.ballType.g, bvx = b.vx * p.dir, err = rnd(-A.err, A.err) * (b.mode?.type === 'ghost' ? 4 : 1);
  const bx = fx(b.x) + err, by = b.y;
  // Dónde estará el balón cuando baje a la altura de la cabeza
  let t = 0; const drop = by - 95;
  if (drop > 0) t = (b.vy + Math.sqrt(Math.max(0, b.vy * b.vy + 2 * g * drop))) / g;
  t = Math.min(t, 1.1);
  let px = bx + bvx * t; if (px < 40) px = 80 - px; if (px > 960) px = 1920 - px;
  const k = {}, d = bx - me, reach = 58 * p.scale + b.r;
  let want;
  if (d < -4 && by < 150) {                         // me ha pasado: volver a por él
    want = bx - 60;
    if (Math.abs(d) < 110 && by < 90 && bvx > -120) k.jump = true;   // saltar por encima en vez de llevárselo hacia su portería
  } else if (px < 560 || Math.abs(px - me) < Math.abs(px - him) + 40 || o.stun || o.ice) want = px - (t > .25 ? 16 : 38);
  else want = clamp(px * .42, 120, 400);                                 // esperar atrás
  if (bvx < -380 && bx > me && bx < 750) want = Math.min(want, clamp(me, 90, 300)); // chute en contra: plantarse
  const jam = Math.abs(him - me) < 95 && d > -12 && d < 60 && by < 140;   // balón atascado entre los dos
  if (jam) want = me + 4;                                                 // aguantar el sitio: no ceder terreno
  want = clamp(want, 45, 940);
  const go = want - me;
  if (Math.abs(go) > 14) { const r = go > 0; if (r === p.dir > 0) k.right = true; else k.left = true; }
  // saltar: de cabeza o para tapar un tiro
  const soon = by + b.vy * .16 - g * .013, near = Math.abs(d + bvx * .16);
  if (soon > 105 && soon < 235 && near < 62 && d > -30) k.jump = true;
  if (bvx < -420 && d > 0 && d < 260 && soon > 90 && soon < 230) k.jump = true;
  if (d > 0 && Math.abs(him - me) < 60 && by > 100 && Math.random() < .5) k.jump = true;
  // chutar
  if (jam && by < 110) k.jump = false;   // en el atasco, saltar solo para un balón alto: si no, acaba encima del otro
  if (jam && !k.jump) k.kick = !br.keys.kick;
  else if (d > -10 && d + bvx * .05 < reach && by - p.y < 62 + b.r) k.kick = !br.keys.kick;
  else if (Math.abs(him - me) < 58 && o.vx * -p.dir > 60 && Math.random() < .35) k.kick = !br.keys.kick;   // le aprietan de frente: patada para apartarlo
  if (k.kick && Math.random() < A.miss) k.kick = false;
  // súper
  if (p.charge >= 1 && Math.random() < A.sup * .4) {
    const close = Math.abs(d) < 170, s = p.sup;
    k.sup = s === 'ice' || s === 'quake' ? bx > 250 : s === 'teleport' ? by < 260 : s === 'magnet' ? d > 0 && d < 300 : s === 'multi' || s === 'giant' ? true : close && d > 0;
  }
  return br.keys = k;
}
