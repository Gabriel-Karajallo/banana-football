// ---------- personajes, equipación, campos, balones y partida guardada ----------
// PARA CAMBIAR UNA CARA: sustituye su archivo de caras/ (solo la cabeza, sin fondo, 560 px de alto) y sube CACHE en sw.js.
// stats: velocidad, salto y tiro, de 1 a 10 (todos suman 18). neck: collar, 'perlas' o la letra de una cadena.
export const CHARS = [
  { id: 'kiko', name: 'Kiko', src: 'caras/kiko.webp', skin: '#f2aa78', bg: '#7fb04a', col: ['#5f9e3f', '#f6efdf', '#23141f'], num: 10, stats: [6, 5, 7], sup: 'multi' },
  { id: 'carlos', name: 'Carlos', nick: 'El Cera', src: 'caras/carlos.webp', skin: '#f2aa78', bg: '#e0a63a', col: ['#f6efdf', '#c9902e', '#3a2a3f'], num: 4, stats: [4, 6, 8], sup: 'ice' },
  { id: 'gabi', name: 'Gabi', nick: 'El Paraguayo', src: 'caras/gabi.webp', skin: '#f2aa78', bg: '#d1de2f', col: ['#e64626', '#3a4fa8', '#3a4fa8'], num: 7, stats: [8, 6, 4], sup: 'fire' },
  { id: 'patron', name: 'Patrón', src: 'caras/patron.webp', skin: '#f2aa78', bg: '#8a6bc4', col: ['#6b4fa8', '#f6efdf', '#2e2148'], num: 9, stats: [6, 7, 5], sup: 'giant' },
  { id: 'reymono', name: 'Rey Mono', src: 'caras/reymono.webp', skin: '#f2aa78', bg: '#4a8fd0', col: ['#2f6fc0', '#f6efdf', '#1d2f5e'], num: 8, stats: [7, 7, 4], sup: 'snake' },
  { id: 'joshua', name: 'Joshua', src: 'caras/joshua.webp', skin: '#f2aa78', bg: '#e0684e', col: ['#b92f3a', '#23141f', '#23141f'], num: 11, stats: [9, 5, 4], sup: 'teleport', neck: 'perlas' },
  { id: 'gustaf', name: 'Gustaf', src: 'caras/gustaf.webp', skin: '#f2aa78', bg: '#f0c04a', col: ['#eda32c', '#23141f', '#23141f'], num: 5, stats: [3, 7, 8], sup: 'quake' },
  { id: 'benyard', name: 'Benyard', src: 'caras/benyard.webp', skin: '#f2aa78', bg: '#3f9aa3', col: ['#2a8a8c', '#f6efdf', '#123f4a'], num: 6, stats: [5, 8, 5], sup: 'magnet' },
  { id: 'pini', name: 'Pini', src: 'caras/pini.webp', skin: '#f2aa78', bg: '#a9a3b4', col: ['#2a2230', '#a9a3b4', '#f6efdf'], num: 1, stats: [7, 4, 7], sup: 'ghost', neck: 'D' },
];
export const STATS = ['Velocidad', 'Salto', 'Tiro'];

export const SUPERS = {
  fire: { name: 'Cañonazo', text: 'Tu próximo toque sale ardiendo directo a puerta.', col: '#ee5a2b', price: 150 },
  ice: { name: 'Congelar', text: 'Deja al rival hecho un cubito dos segundos.', col: '#7cc4dc', price: 150 },
  giant: { name: 'Modo gigante', text: 'Creces y chutas más fuerte durante seis segundos.', col: '#9a78d0', price: 120 },
  snake: { name: 'Tiro serpiente', text: 'El balón va a puerta haciendo eses.', col: '#7fb04a', price: 120 },
  teleport: { name: 'Teletransporte', text: 'Apareces detrás del balón y chutas.', col: '#e07a9c', price: 180 },
  magnet: { name: 'Imán', text: 'El balón se te pega al pie durante cinco segundos.', col: '#e8654a', price: 150 },
  ghost: { name: 'Balón fantasma', text: 'Chute fuerte con el balón casi invisible.', col: '#cfc8dc', price: 180 },
  quake: { name: 'Terremoto', text: 'El rival sale volando y el balón, hacia su puerta.', col: '#d99a4a', price: 200 },
  multi: { name: 'Lluvia de balones', text: 'Tres balones en juego y todos valen gol.', col: '#d1de2f', price: 250 },
};

export const KITS = [
  { id: 'liso', name: 'Lisa', price: 0 }, { id: 'rayas', name: 'Rayas', price: 0 }, { id: 'pecho', name: 'Franja', price: 0 },
  { id: 'aros', name: 'Aros', price: 40 }, { id: 'mitad', name: 'Mitades', price: 40 }, { id: 'banda', name: 'Banda', price: 60 },
  { id: 'cuadros', name: 'Cuadros', price: 80 }, { id: 'mangas', name: 'Mangas', price: 80 }, { id: 'degradado', name: 'Degradado', price: 110 },
  { id: 'rayo', name: 'Rayo', price: 140 }, { id: 'estrellas', name: 'Estrellas', price: 160 }, { id: 'camuflaje', name: 'Camuflaje', price: 180 },
  { id: 'llamas', name: 'Llamas', price: 240 }, { id: 'esmoquin', name: 'Esmoquin', price: 300 },
  // fix: colores propios, que no se pueden cambiar
  { id: 'banana', name: 'Banana', price: 200, fix: { c1: '#f7cf3d', c2: '#5a3420', c3: '#5a3420' } },
];
// Música de los menús: ruta del archivo (por ejemplo 'musica/menu.mp3'). Vacío, no suena nada y se oculta su control en Ajustes.
export const MENU_MUSIC = 'musica/funked-up.mp3', MENU_NAME = 'Funked Up, de Joth';
export const COLORS = ['#f6efdf', '#a9a3b4', '#23141f', '#e64626', '#8f1f3a', '#ee7b32', '#eda32c', '#f2d33c', '#d1de2f', '#4c8f3c', '#2a8a8c', '#6bb8d8', '#3a4fa8', '#1d2650', '#6b4fa8', '#e07a9c'];

// plus: lo que suman a [velocidad, salto, tiro]
export const BOOTS = [
  { id: 'negras', name: 'Clásicas', price: 0, c: ['#20242e', '#ffffff'], plus: [0, 0, 0] },
  { id: 'blancas', name: 'Blancas', price: 50, c: ['#ffffff', '#2f7de0'], plus: [1, 0, 0] },
  { id: 'rojas', name: 'Toro', price: 50, c: ['#e23b3b', '#ffffff'], plus: [0, 0, 1] },
  { id: 'verdes', name: 'Rana', price: 50, c: ['#7fc241', '#1f5c2e'], plus: [0, 1, 0] },
  { id: 'fluor', name: 'Flúor', price: 130, c: ['#e8ff3a', '#ff4d9d'], plus: [2, 0, 0] },
  { id: 'chanclas', name: 'Chanclas', price: 150, c: ['#17b8a6', '#ffe14d'], plus: [0, 2, 0], fx: 'flip' },
  { id: 'botas', name: 'Montaña', price: 150, c: ['#8a5a2f', '#ffb01f'], plus: [0, 0, 2], fx: 'high' },
  { id: 'patines', name: 'Patines', price: 260, c: ['#5cc3ff', '#ffffff'], plus: [3, 0, 0], fx: 'skate' },
  { id: 'aladas', name: 'Aladas', price: 320, c: ['#fff4d6', '#ffb01f'], plus: [1, 3, 0], fx: 'wing' },
  { id: 'fuego', name: 'De fuego', price: 380, c: ['#ff5a1f', '#ffe14d'], plus: [1, 0, 3], fx: 'fire' },
  { id: 'oro', name: 'De oro', price: 700, c: ['#ffcf3f', '#fff6c9'], plus: [2, 2, 2], fx: 'shine' },
];

export const EXTRAS = [
  { id: 'nada', name: 'Nada', price: 0 }, { id: 'cinta', name: 'Cinta', price: 0 }, { id: 'gorra', name: 'Gorra', price: 40 },
  { id: 'gafas', name: 'Gafas de sol', price: 60 }, { id: 'noel', name: 'Papá Noel', price: 60 }, { id: 'cresta', name: 'Cresta', price: 80 },
  { id: 'cascos', name: 'Cascos', price: 90 }, { id: 'mexicano', name: 'Mexicano', price: 120 }, { id: 'chef', name: 'Chef', price: 120 },
  { id: 'vikingo', name: 'Vikingo', price: 160 }, { id: 'pirata', name: 'Parche', price: 160 }, { id: 'diablo', name: 'Diablo', price: 200 },
  { id: 'halo', name: 'Santo', price: 200 }, { id: 'corona', name: 'Corona', price: 500 },
];
export const DANCES = [
  { id: 'saltos', name: 'Saltos', price: 0 }, { id: 'giro', name: 'Giro', price: 60 }, { id: 'robot', name: 'Robot', price: 90 },
  { id: 'avion', name: 'Avión', price: 90 }, { id: 'voltereta', name: 'Voltereta', price: 140 }, { id: 'ola', name: 'Gusano', price: 180 },
];

// r: radio; bounce: rebote; g: peso; kick: fuerza del chute; drag: freno del aire
export const BALLS = [
  { id: 'clasico', name: 'Clásico', price: 0, r: 17, bounce: .74, g: 1, kick: 1, drag: .12, text: 'Equilibrado' },
  { id: 'cuero', name: 'De cuero', price: 40, r: 17, bounce: .58, g: 1.12, kick: 1.02, drag: .1, text: 'Bota poco' },
  { id: 'playa', name: 'De playa', price: 60, r: 24, bounce: .8, g: .55, kick: .84, drag: .5, text: 'Grande y flota' },
  { id: 'basket', name: 'Baloncesto', price: 90, r: 20, bounce: .87, g: 1.08, kick: .98, drag: .1, text: 'Bota mucho' },
  { id: 'tenis', name: 'Tenis', price: 110, r: 12, bounce: .82, g: 1, kick: 1.08, drag: .1, text: 'Pequeño y rápido' },
  { id: 'bolos', name: 'Bolos', price: 130, r: 18, bounce: .34, g: 1.35, kick: 1.06, drag: .03, text: 'Pesa un montón' },
  { id: 'disco', name: 'Discoteca', price: 180, r: 18, bounce: .82, g: .85, kick: 1, drag: .12, text: 'Ligero y con brillo' },
  { id: 'sandia', name: 'Sandía', price: 200, r: 21, bounce: .55, g: 1.1, kick: 1, drag: .1, text: 'Gorda y torpe' },
  { id: 'kiwi', name: 'Kiwi', price: 250, r: 15, bounce: .78, g: .95, kick: 1.05, drag: .1, text: 'Viene de otro juego' },
  { id: 'oro', name: 'De oro', price: 600, r: 17, bounce: .76, g: 1, kick: 1.1, drag: .08, text: 'Sale disparado' },
];

// g: gravedad; grip: agarre; bounce: rebote; wind: viento
// El `id` es interno (está en las partidas guardadas): para cambiar un sitio, toca el nombre y su dibujo en draw.js
export const FIELDS = [
  { id: 'barrio', name: 'Bormujos', price: 0, g: 1, grip: 1, bounce: 1, wind: 0, text: 'Las pistas azules' },
  { id: 'estadio', name: 'Benito Villamarín', price: 0, g: 1, grip: 1, bounce: 1, wind: 0, text: 'Césped y grada llena' },
  { id: 'playa', name: 'Chipiona', price: 70, g: 1, grip: .8, bounce: .7, wind: 0, text: 'En la arena bota poco' },
  { id: 'nieve', name: 'Sierra Nevada', price: 110, g: 1, grip: .22, bounce: .95, wind: 0, text: 'El suelo resbala' },
  { id: 'azotea', name: 'Triana', price: 150, g: 1, grip: 1, bounce: 1.05, wind: 1, text: 'El viento mueve el balón' },
  { id: 'desierto', name: 'Feria de Abril', price: 180, g: 1, grip: .85, bounce: .85, wind: .6, text: 'Albero y algo de viento' },
  { id: 'volcan', name: 'Sevilla en agosto', price: 240, g: 1.1, grip: 1, bounce: 1.12, wind: 0, text: 'A 45 grados bota más' },
  { id: 'luna', name: 'La Cartuja', price: 350, g: .45, grip: .7, bounce: 1, wind: 0, text: 'Casi sin gravedad' },
  { id: 'banana', name: 'Estadio Banana', price: 300, g: .95, grip: 1, bounce: 1.18, wind: 0, text: 'Discoteca: el balón baila' },
];

export const LEVELS = [
  { name: 'Fácil', prize: 1 }, { name: 'Normal', prize: 1.5 }, { name: 'Difícil', prize: 2.2 }, { name: 'Leyenda', prize: 3 },
];
export const CUPS = [
  { id: 'copa', name: 'Copa de colegas', text: 'Cuartos, semifinal y final. Si pierdes, fuera.', prize: 120, col: '#d1de2f' },
  { id: 'liga', name: 'Liga de la peña', text: 'Todos contra todos en ocho partidos. Gana quien sume más puntos.', prize: 200, col: '#4fa3ad' },
  { id: 'reto', name: 'Ocho seguidos', text: 'Gana a los ocho, uno tras otro y cada vez más difíciles.', prize: 300, col: '#e8654a' },
];
export const GIFTS = [20, 25, 30, 40, 50, 60, 100];

export const GOALS = [
  { id: 'debut', name: 'Debut', text: 'Juega un partido', goal: 1, prize: 20, v: s => s.games },
  { id: 'win1', name: 'Tres puntos', text: 'Gana un partido', goal: 1, prize: 20, v: s => s.wins },
  { id: 'win25', name: 'Ganador nato', text: 'Gana 25 partidos', goal: 25, prize: 120, v: s => s.wins },
  { id: 'gol10', name: 'Goleador', text: 'Marca 10 goles', goal: 10, prize: 30, v: s => s.scored },
  { id: 'gol100', name: 'Pichichi', text: 'Marca 100 goles', goal: 100, prize: 150, v: s => s.scored },
  { id: 'cero', name: 'Cerrojo', text: 'Gana sin encajar', goal: 1, prize: 40, v: s => s.clean },
  { id: 'paliza', name: 'Paliza', text: 'Gana por 5 goles', goal: 5, prize: 60, v: s => s.diff },
  { id: 'racha', name: 'En racha', text: 'Gana 5 partidos seguidos', goal: 5, prize: 70, v: s => s.bestStreak },
  { id: 'super', name: 'Superpoderes', text: 'Usa 20 súpers', goal: 20, prize: 40, v: s => s.supers },
  { id: 'leyenda', name: 'Leyenda', text: 'Gana en dificultad Leyenda', goal: 1, prize: 120, v: s => s.legend },
  { id: 'copa', name: 'Campeón de copa', text: 'Gana la Copa de colegas', goal: 1, prize: 80, v: s => s.cups.copa || 0 },
  { id: 'liga', name: 'Campeón de liga', text: 'Gana la Liga de la peña', goal: 1, prize: 80, v: s => s.cups.liga || 0 },
  { id: 'reto', name: 'Imparable', text: 'Completa Ocho seguidos', goal: 1, prize: 150, v: s => s.cups.reto || 0 },
  { id: 'todos', name: 'Uno de cada', text: 'Juega con los 9', goal: 9, prize: 60, v: s => s.used.length },
  { id: 'rivales', name: 'No dejo ni uno', text: 'Gana a los otros 8', goal: 8, prize: 80, v: s => s.beaten.length },
  { id: 'ropa', name: 'Presumido', text: 'Compra 8 cosas', goal: 8, prize: 60, v: s => s.owned.length },
];

// ---------- partida guardada ----------
const KEY = 'banana-football-save';
const fresh = () => ({
  picked: false, hero: 'gabi', look: {}, train: {}, sup: {}, owned: [], ball: 'clasico', field: 'barrio', coins: 60,
  quick: { rival: '', level: 1, time: 60, extras: true, field: '', ball: '' },
  song: '', music: 60, sfx: 80, muted: false, vibrate: true, fx: true, pads: 100, seenHelp: false,
  games: 0, wins: 0, scored: 0, clean: 0, diff: 0, streak: 0, bestStreak: 0, supers: 0, legend: 0,
  cups: {}, used: [], beaten: [], goals: [], cup: null, gift: { day: '', streak: 0 },
});
export let save = fresh();
try {
  // Las partidas de antes de poner los nombres guardaban otros identificadores
  const was = { alberto: 'kiko', diego: 'patron', amigo5: 'reymono', amigo6: 'joshua', amigo7: 'gustaf', amigo8: 'benyard', amigo9: 'pini' };
  const old = JSON.parse((localStorage.getItem(KEY) || 'null').replace(/"(alberto|diego|amigo[5-9])"/g, (m, k) => `"${was[k]}"`));
  if (old && old.picked === undefined) old.picked = old.games > 0 || old.owned?.length > 0 || !!old.gift?.day;
  if (old) save = { ...save, ...old, quick: { ...save.quick, ...old.quick } };
} catch (e) {}
export function store() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }
export function wipe() { save = fresh(); store(); }

export const by = (list, id) => list.find(x => x.id === id) || list[0];
export const owns = (kind, item) => !item.price || save.owned.includes(kind + ':' + item.id);

export const defaultLook = c => ({ kit: 'liso', c1: c.col[0], c2: c.col[1], c3: c.col[2], num: c.num, boots: 'negras', extra: 'nada', dance: 'saltos' });
export const dress = l => ({ ...l, ...by(KITS, l.kit).fix });
export const rawLook = c => ({ ...defaultLook(c), ...save.look[c.id] });
export const lookOf = c => dress(rawLook(c));
export const setLook = (c, patch) => { save.look[c.id] = { ...save.look[c.id], ...patch }; store(); };

// Los rivales también se arreglan: siempre igual cada uno
const RIVAL = { kiko: ['rayas', 'cinta'], carlos: ['banda', 'nada'], gabi: ['mitad', 'nada'], patron: ['pecho', 'nada'], reymono: ['aros', 'nada'], joshua: ['mangas', 'nada'], gustaf: ['cuadros', 'gorra'], benyard: ['banda', 'cascos'], pini: ['rayas', 'nada'] };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const far = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));
export function rivalLook(c, mine) {
  const l = { ...defaultLook(c), kit: RIVAL[c.id]?.[0] || 'liso', extra: RIVAL[c.id]?.[1] || 'nada', dance: DANCES[c.num % DANCES.length].id, boots: BOOTS[1 + c.num % 3].id };
  if (mine && far(l.c1, mine.c1) < 110) [l.c1, l.c2] = [l.c2, l.c1];
  if (mine && far(l.c1, mine.c1) < 110) l.c1 = far('#ffffff', mine.c1) > 200 ? '#ffffff' : '#20242e';
  return l;
}
// Entrenar: hasta 5 mejoras por cualidad
export const TRAIN_MAX = 5;
export const trainOf = c => save.train[c.id] || [0, 0, 0];
export const trainPrice = n => 40 + n * 40;
// Súper: cada uno trae la suya gratis; las demás se compran en la Tienda y valen para todos tus jugadores
export const supOf = c => save.sup[c.id] || c.sup;
export const ownsSup = (c, id) => id === c.sup || save.owned.includes('super:' + id);
export const totalStats = (c, look, train = [0, 0, 0]) => c.stats.map((v, i) => v + by(BOOTS, look.boots).plus[i] + train[i] * .6);
