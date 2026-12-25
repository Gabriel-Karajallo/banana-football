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
  fire: { name: 'Cañonazo', text: 'Tu próximo toque sale ardiendo directo a puerta.', col: '#ee5a2b', price: 450 },
  ice: { name: 'Congelar', text: 'Deja al rival hecho un cubito dos segundos.', col: '#7cc4dc', price: 450 },
  giant: { name: 'Modo gigante', text: 'Creces y chutas más fuerte durante seis segundos.', col: '#9a78d0', price: 360 },
  snake: { name: 'Tiro serpiente', text: 'El balón va a puerta haciendo eses.', col: '#7fb04a', price: 360 },
  teleport: { name: 'Teletransporte', text: 'Apareces detrás del balón y chutas.', col: '#e07a9c', price: 540 },
  magnet: { name: 'Imán', text: 'El balón se te pega al pie durante cinco segundos.', col: '#e8654a', price: 450 },
  ghost: { name: 'Balón fantasma', text: 'Chute fuerte con el balón casi invisible.', col: '#cfc8dc', price: 540 },
  quake: { name: 'Terremoto', text: 'El rival sale volando y el balón, hacia su puerta.', col: '#d99a4a', price: 600 },
  multi: { name: 'Lluvia de balones', text: 'Tres balones en juego y todos valen gol.', col: '#d1de2f', price: 750 },
};

export const KITS = [
  // La Lisa es la única con colores a tu gusto. El resto son de equipos: colores fijos, no se pueden imitar
  { id: 'liso', name: 'Lisa', price: 0 },
  { id: 'banana', name: 'Banana FC', price: 600, pat: 'banana', fix: { c1: '#f7cf3d', c2: '#5a3420', c3: '#5a3420' } },
  // LaLiga 2026/27: se compran en la Tienda
  { id: 'madrid', name: 'Real Madrid', price: 2000, lg: 'LaLiga', pat: 'ribete', fix: { c1: '#f6f4ee', c2: '#d9b24a', c3: '#f6f4ee' } },
  { id: 'barsa', name: 'FC Barcelona', price: 2000, lg: 'LaLiga', pat: 'barsa', fix: { c1: '#a50044', c2: '#1d4fa0', c3: '#1d2650' } },
  { id: 'atleti', name: 'Atlético de Madrid', price: 1600, lg: 'LaLiga', pat: 'rayas', fix: { c1: '#f6f4ee', c2: '#cb2a2a', c3: '#26357a' } },
  { id: 'athletic', name: 'Athletic Club', price: 1300, lg: 'LaLiga', pat: 'rayas', fix: { c1: '#f6f4ee', c2: '#d2232a', c3: '#16141c' } },
  { id: 'betis', name: 'Real Betis', price: 1300, lg: 'LaLiga', pat: 'rayas', fix: { c1: '#f6f4ee', c2: '#0b8a43', c3: '#f6f4ee' } },
  { id: 'sevilla', name: 'Sevilla FC', price: 1300, lg: 'LaLiga', pat: 'ribete', fix: { c1: '#f6f4ee', c2: '#d8262f', c3: '#f6f4ee' } },
  { id: 'valencia', name: 'Valencia CF', price: 1100, lg: 'LaLiga', pat: 'ribete', fix: { c1: '#f6f4ee', c2: '#ef7d1a', c3: '#16141c' } },
  { id: 'villarreal', name: 'Villarreal CF', price: 1100, lg: 'LaLiga', pat: 'ribete', fix: { c1: '#f7d117', c2: '#1d3c7a', c3: '#f7d117' } },
  { id: 'realsociedad', name: 'Real Sociedad', price: 1100, lg: 'LaLiga', pat: 'rayas', fix: { c1: '#0a4aa3', c2: '#f6f4ee', c3: '#f6f4ee' } },
  { id: 'celta', name: 'RC Celta', price: 900, lg: 'LaLiga', pat: 'ribete', fix: { c1: '#8ac4ea', c2: '#f6f4ee', c3: '#f6f4ee' } },
  { id: 'rayo', name: 'Rayo Vallecano', price: 900, lg: 'LaLiga', pat: 'banda', fix: { c1: '#f6f4ee', c2: '#d8262f', c3: '#f6f4ee' } },
  { id: 'espanyol', name: 'RCD Espanyol', price: 900, lg: 'LaLiga', pat: 'rayas', fix: { c1: '#f6f4ee', c2: '#1f5fae', c3: '#1f5fae' } },
  { id: 'osasuna', name: 'CA Osasuna', price: 800, lg: 'LaLiga', pat: 'ribete', fix: { c1: '#c8102e', c2: '#1d2650', c3: '#1d2650' } },
  { id: 'getafe', name: 'Getafe CF', price: 800, lg: 'LaLiga', pat: 'ribete', fix: { c1: '#1f4fa0', c2: '#f6f4ee', c3: '#1f4fa0' } },
  { id: 'alaves', name: 'Deportivo Alavés', price: 800, lg: 'LaLiga', pat: 'rayas', fix: { c1: '#1f4fa0', c2: '#f6f4ee', c3: '#1f4fa0' } },
  { id: 'levante', name: 'Levante UD', price: 800, lg: 'LaLiga', pat: 'rayas', fix: { c1: '#1d3e8a', c2: '#a3123a', c3: '#1d3e8a' } },
  { id: 'elche', name: 'Elche CF', price: 800, lg: 'LaLiga', pat: 'pecho', fix: { c1: '#f6f4ee', c2: '#0b7a3e', c3: '#f6f4ee' } },
  { id: 'racing', name: 'Racing de Santander', price: 800, lg: 'LaLiga', pat: 'ribete', fix: { c1: '#f6f4ee', c2: '#0a7a3e', c3: '#16141c' } },
  { id: 'depor', name: 'Deportivo', price: 800, lg: 'LaLiga', pat: 'rayas', fix: { c1: '#1f4fa0', c2: '#f6f4ee', c3: '#1f4fa0' } },
  { id: 'malaga', name: 'Málaga CF', price: 800, lg: 'LaLiga', pat: 'rayas', fix: { c1: '#f6f4ee', c2: '#4fa0e0', c3: '#1f4fa0' } },
  // Champions League 2026/27 (los de fuera) y selecciones: solo salen en el cofre del Pase de Desafíos
  { id: 'aek', name: 'AEK Atenas', price: 3000, chest: true, lg: 'Champions', pat: 'ribete', fix: { c1: '#f5c800', c2: '#16141c', c3: '#16141c' } },
  { id: 'arsenal', name: 'Arsenal', price: 3000, chest: true, lg: 'Champions', pat: 'mangas', fix: { c1: '#db0007', c2: '#f6f4ee', c3: '#f6f4ee' } },
  { id: 'villa', name: 'Aston Villa', price: 3000, chest: true, lg: 'Champions', pat: 'mangas', fix: { c1: '#6e1531', c2: '#8ec5ea', c3: '#f6f4ee' } },
  { id: 'bayern', name: 'Bayern Múnich', price: 3000, chest: true, lg: 'Champions', pat: 'ribete', fix: { c1: '#dc052d', c2: '#f6f4ee', c3: '#dc052d' } },
  { id: 'bodo', name: 'Bodø/Glimt', price: 3000, chest: true, lg: 'Champions', pat: 'liso', fix: { c1: '#f5d800', c2: '#f5d800', c3: '#f5d800' } },
  { id: 'dortmund', name: 'Borussia Dortmund', price: 3000, chest: true, lg: 'Champions', pat: 'ribete', fix: { c1: '#fde100', c2: '#16141c', c3: '#16141c' } },
  { id: 'brujas', name: 'Club Brujas', price: 3000, chest: true, lg: 'Champions', pat: 'barsa', fix: { c1: '#0a4aa3', c2: '#16141c', c3: '#16141c' } },
  { id: 'como', name: 'Como', price: 3000, chest: true, lg: 'Champions', pat: 'ribete', fix: { c1: '#2b6fc0', c2: '#f6f4ee', c3: '#f6f4ee' } },
  { id: 'fenerbahce', name: 'Fenerbahçe', price: 3000, chest: true, lg: 'Champions', pat: 'rayas', fix: { c1: '#f6d200', c2: '#14256b', c3: '#f6f4ee' } },
  { id: 'feyenoord', name: 'Feyenoord', price: 3000, chest: true, lg: 'Champions', pat: 'mitad', fix: { c1: '#f6f4ee', c2: '#d8262f', c3: '#16141c' } },
  { id: 'galatasaray', name: 'Galatasaray', price: 3000, chest: true, lg: 'Champions', pat: 'mitad', fix: { c1: '#f2a900', c2: '#a90432', c3: '#f6f4ee' } },
  { id: 'inter', name: 'Inter de Milán', price: 3000, chest: true, lg: 'Champions', pat: 'rayas', fix: { c1: '#0b3fa0', c2: '#16141c', c3: '#16141c' } },
  { id: 'lask', name: 'LASK', price: 3000, chest: true, lg: 'Champions', pat: 'rayas', fix: { c1: '#f6f4ee', c2: '#16141c', c3: '#16141c' } },
  { id: 'leipzig', name: 'RB Leipzig', price: 3000, chest: true, lg: 'Champions', pat: 'ribete', fix: { c1: '#f6f4ee', c2: '#dd0741', c3: '#f6f4ee' } },
  { id: 'lens', name: 'Lens', price: 3000, chest: true, lg: 'Champions', pat: 'ribete', fix: { c1: '#f7d117', c2: '#d8262f', c3: '#16141c' } },
  { id: 'lille', name: 'Lille', price: 3000, chest: true, lg: 'Champions', pat: 'ribete', fix: { c1: '#c8102e', c2: '#1d2650', c3: '#1d2650' } },
  { id: 'liverpool', name: 'Liverpool', price: 3000, chest: true, lg: 'Champions', pat: 'liso', fix: { c1: '#c8102e', c2: '#c8102e', c3: '#c8102e' } },
  { id: 'city', name: 'Manchester City', price: 3000, chest: true, lg: 'Champions', pat: 'ribete', fix: { c1: '#6cabdd', c2: '#f6f4ee', c3: '#f6f4ee' } },
  { id: 'united', name: 'Manchester United', price: 3000, chest: true, lg: 'Champions', pat: 'ribete', fix: { c1: '#da291c', c2: '#16141c', c3: '#f6f4ee' } },
  { id: 'napoli', name: 'Napoli', price: 3000, chest: true, lg: 'Champions', pat: 'ribete', fix: { c1: '#12a0d7', c2: '#f6f4ee', c3: '#f6f4ee' } },
  { id: 'psg', name: 'PSG', price: 3000, chest: true, lg: 'Champions', pat: 'centro', fix: { c1: '#14256b', c2: '#d8262f', c3: '#14256b' } },
  { id: 'porto', name: 'Oporto', price: 3000, chest: true, lg: 'Champions', pat: 'rayas', fix: { c1: '#f6f4ee', c2: '#0a3fa0', c3: '#0a3fa0' } },
  { id: 'psv', name: 'PSV', price: 3000, chest: true, lg: 'Champions', pat: 'rayas', fix: { c1: '#ed1c24', c2: '#f6f4ee', c3: '#16141c' } },
  { id: 'roma', name: 'AS Roma', price: 3000, chest: true, lg: 'Champions', pat: 'ribete', fix: { c1: '#8e1f2f', c2: '#f0bc42', c3: '#f6f4ee' } },
  { id: 'sabah', name: 'Sabah', price: 3000, chest: true, lg: 'Champions', pat: 'ribete', fix: { c1: '#f6f4ee', c2: '#ef7d1a', c3: '#f6f4ee' } },
  { id: 'shakhtar', name: 'Shakhtar Donetsk', price: 3000, chest: true, lg: 'Champions', pat: 'ribete', fix: { c1: '#f47a1f', c2: '#16141c', c3: '#16141c' } },
  { id: 'slavia', name: 'Slavia Praga', price: 3000, chest: true, lg: 'Champions', pat: 'mitad', fix: { c1: '#f6f4ee', c2: '#d8262f', c3: '#f6f4ee' } },
  { id: 'slovan', name: 'Slovan Bratislava', price: 3000, chest: true, lg: 'Champions', pat: 'ribete', fix: { c1: '#7cb8e4', c2: '#f6f4ee', c3: '#f6f4ee' } },
  { id: 'sporting', name: 'Sporting CP', price: 3000, chest: true, lg: 'Champions', pat: 'aros', fix: { c1: '#f6f4ee', c2: '#007a3d', c3: '#16141c' } },
  { id: 'stuttgart', name: 'Stuttgart', price: 3000, chest: true, lg: 'Champions', pat: 'pecho', fix: { c1: '#f6f4ee', c2: '#e32219', c3: '#f6f4ee' } },
  { id: 'viking', name: 'Viking', price: 3000, chest: true, lg: 'Champions', pat: 'liso', fix: { c1: '#1a3a7a', c2: '#1a3a7a', c3: '#f6f4ee' } },
  { id: 'espana', name: 'España', price: 3000, chest: true, lg: 'Selección', pat: 'ribete', fix: { c1: '#c8102e', c2: '#f1bf00', c3: '#1d2650' } },
  { id: 'argentina', name: 'Argentina', price: 3000, chest: true, lg: 'Selección', pat: 'rayas', fix: { c1: '#f6f4ee', c2: '#74acdf', c3: '#16141c' } },
];
// Música de los menús: ruta del archivo (por ejemplo 'musica/menu.mp3'). Vacío, no suena nada y se oculta su control en Ajustes.
export const MENU_MUSIC = 'musica/funked-up.mp3', MENU_NAME = 'Funked Up, de Joth';
export const COLORS = ['#f6efdf', '#a9a3b4', '#23141f', '#e64626', '#8f1f3a', '#ee7b32', '#eda32c', '#f2d33c', '#d1de2f', '#4c8f3c', '#2a8a8c', '#6bb8d8', '#3a4fa8', '#1d2650', '#6b4fa8', '#e07a9c'];

// plus: lo que suman a [velocidad, salto, tiro]
export const BOOTS = [
  { id: 'negras', name: 'Clásicas', price: 0, c: ['#20242e', '#ffffff'], plus: [0, 0, 0] },
  { id: 'blancas', name: 'Blancas', price: 150, c: ['#ffffff', '#2f7de0'], plus: [1, 0, 0] },
  { id: 'rojas', name: 'Toro', price: 150, c: ['#e23b3b', '#ffffff'], plus: [0, 0, 1] },
  { id: 'verdes', name: 'Rana', price: 150, c: ['#7fc241', '#1f5c2e'], plus: [0, 1, 0] },
  { id: 'fluor', name: 'Flúor', price: 390, c: ['#e8ff3a', '#ff4d9d'], plus: [2, 0, 0] },
  { id: 'chanclas', name: 'Chanclas', price: 450, c: ['#17b8a6', '#ffe14d'], plus: [0, 2, 0], fx: 'flip' },
  { id: 'botas', name: 'Montaña', price: 450, c: ['#8a5a2f', '#ffb01f'], plus: [0, 0, 2], fx: 'high' },
  { id: 'patines', name: 'Patines', price: 780, c: ['#5cc3ff', '#ffffff'], plus: [3, 0, 0], fx: 'skate' },
  { id: 'aladas', name: 'Aladas', price: 960, c: ['#fff4d6', '#ffb01f'], plus: [1, 3, 0], fx: 'wing' },
  { id: 'fuego', name: 'De fuego', price: 1140, c: ['#ff5a1f', '#ffe14d'], plus: [1, 0, 3], fx: 'fire' },
  { id: 'oro', name: 'De oro', price: 2100, c: ['#ffcf3f', '#fff6c9'], plus: [2, 2, 2], fx: 'shine' },
  { id: 'galaxia', name: 'Galaxia', price: 420, c: ['#6a3fd0', '#ff6fb0'], plus: [1, 1, 0] },
  { id: 'chicle', name: 'Chicle', price: 420, c: ['#ff7ab8', '#ffffff'], plus: [0, 1, 1] },
  { id: 'mandarina', name: 'Mandarina', price: 420, c: ['#ff8a1f', '#20242e'], plus: [1, 0, 1] },
  { id: 'militares', name: 'Militares', price: 600, c: ['#5a6b3a', '#c9b98a'], plus: [0, 0, 2], fx: 'high' },
  { id: 'apreski', name: 'Après-ski', price: 900, c: ['#dfe8f2', '#5cc3ff'], plus: [0, 2, 1], fx: 'high' },
  { id: 'hielo', name: 'Patines de hielo', price: 1300, c: ['#bfe8ff', '#2f7de0'], plus: [4, 0, 0], fx: 'skate' },
  { id: 'plata', name: 'De plata', price: 1500, c: ['#cfd6de', '#ffffff'], plus: [2, 1, 1], fx: 'shine' },
  { id: 'angel', name: 'De ángel', price: 1700, c: ['#ffffff', '#5cc3ff'], plus: [1, 4, 0], fx: 'wing' },
  { id: 'cohete', name: 'Cohete', price: 1800, c: ['#e23b3b', '#ffe14d'], plus: [2, 0, 3], fx: 'fire' },
  { id: 'diamante', name: 'De diamante', price: 3500, c: ['#8fe8ff', '#ffffff'], plus: [3, 2, 2], fx: 'shine' },
];

export const EXTRAS = [
  { id: 'nada', name: 'Nada', price: 0 }, { id: 'cinta', name: 'Cinta', price: 0 }, { id: 'gorra', name: 'Gorra', price: 120 },
  { id: 'gafas', name: 'Gafas de sol', price: 180 }, { id: 'noel', name: 'Papá Noel', price: 180 }, { id: 'cresta', name: 'Cresta', price: 240 },
  { id: 'cascos', name: 'Cascos', price: 270 }, { id: 'mexicano', name: 'Mexicano', price: 360 }, { id: 'chef', name: 'Chef', price: 360 },
  { id: 'vikingo', name: 'Vikingo', price: 480 }, { id: 'pirata', name: 'Parche', price: 480 }, { id: 'diablo', name: 'Diablo', price: 600 },
  { id: 'halo', name: 'Santo', price: 600 }, { id: 'corona', name: 'Corona', price: 1500 },
  { id: 'boina', name: 'Boina', price: 150 }, { id: 'lana', name: 'Gorro de lana', price: 200 }, { id: 'bandana', name: 'Bandana', price: 240 },
  { id: 'flor', name: 'Flor', price: 300 }, { id: 'antenas', name: 'Antenas', price: 390 }, { id: 'buceo', name: 'Gafas de buceo', price: 420 },
  { id: 'vaquero', name: 'Vaquero', price: 540 }, { id: 'bombero', name: 'Bombero', price: 660 }, { id: 'chistera', name: 'Chistera', price: 780 },
  { id: 'mago', name: 'Mago', price: 900 }, { id: 'unicornio', name: 'Unicornio', price: 1200 }, { id: 'laurel', name: 'Laurel', price: 2000 },
];
export const DANCES = [
  { id: 'saltos', name: 'Saltos', price: 0 }, { id: 'giro', name: 'Giro', price: 180 }, { id: 'robot', name: 'Robot', price: 270 },
  { id: 'avion', name: 'Avión', price: 270 }, { id: 'voltereta', name: 'Voltereta', price: 420 }, { id: 'ola', name: 'Gusano', price: 540 },
];

// r: radio; bounce: rebote; g: peso; kick: fuerza del chute; drag: freno del aire
export const BALLS = [
  { id: 'clasico', name: 'Clásico', price: 0, r: 17, bounce: .74, g: 1, kick: 1, drag: .12, text: 'Equilibrado' },
  { id: 'cuero', name: 'De cuero', price: 120, r: 17, bounce: .58, g: 1.12, kick: 1.02, drag: .1, text: 'Bota poco' },
  { id: 'playa', name: 'De playa', price: 180, r: 24, bounce: .8, g: .55, kick: .84, drag: .5, text: 'Grande y flota' },
  { id: 'basket', name: 'Baloncesto', price: 270, r: 20, bounce: .87, g: 1.08, kick: .98, drag: .1, text: 'Bota mucho' },
  { id: 'tenis', name: 'Tenis', price: 330, r: 12, bounce: .82, g: 1, kick: 1.08, drag: .1, text: 'Pequeño y rápido' },
  { id: 'bolos', name: 'Bolos', price: 390, r: 18, bounce: .34, g: 1.35, kick: 1.06, drag: .03, text: 'Pesa un montón' },
  { id: 'disco', name: 'Discoteca', price: 540, r: 18, bounce: .82, g: .85, kick: 1, drag: .12, text: 'Ligero y con brillo' },
  { id: 'sandia', name: 'Sandía', price: 600, r: 21, bounce: .55, g: 1.1, kick: 1, drag: .1, text: 'Gorda y torpe' },
  { id: 'kiwi', name: 'Kiwi', price: 750, r: 15, bounce: .78, g: .95, kick: 1.05, drag: .1, text: 'Viene de otro juego' },
  { id: 'oro', name: 'De oro', price: 1800, r: 17, bounce: .76, g: 1, kick: 1.1, drag: .08, text: 'Sale disparado' },
  { id: 'sala', name: 'Fútbol sala', price: 240, r: 15, bounce: .5, g: 1.05, kick: 1, drag: .1, text: 'Pequeño y bota poco' },
  { id: 'beisbol', name: 'Béisbol', price: 360, r: 12, bounce: .6, g: 1.05, kick: 1.12, drag: .08, text: 'Pequeño y duro' },
  { id: 'naranja', name: 'Naranja', price: 450, r: 18, bounce: .6, g: 1, kick: 1, drag: .12, text: 'Huele a zumo' },
  { id: 'coco', name: 'Coco', price: 520, r: 19, bounce: .4, g: 1.3, kick: 1.04, drag: .05, text: 'Duro como una piedra' },
  { id: 'billar', name: 'Bola 8', price: 650, r: 14, bounce: .7, g: 1.2, kick: 1.05, drag: .06, text: 'De billar' },
  { id: 'donut', name: 'Dónut', price: 800, r: 18, bounce: .6, g: .8, kick: .95, drag: .2, text: 'Dulce y blandito' },
  { id: 'golf', name: 'Golf', price: 900, r: 10, bounce: .85, g: .9, kick: 1.15, drag: .06, text: 'Diminuto' },
  { id: 'tierra', name: 'Planeta Tierra', price: 1200, r: 20, bounce: .75, g: .9, kick: 1, drag: .12, text: 'El mundo a tus pies' },
  { id: 'fuego', name: 'Bola de fuego', price: 2500, r: 17, bounce: .8, g: 1, kick: 1.12, drag: .08, text: 'Quema las manos del portero' },
];

// g: gravedad; grip: agarre; bounce: rebote; wind: viento
// El `id` es interno (está en las partidas guardadas): para cambiar un sitio, toca el nombre y su dibujo en draw.js
export const FIELDS = [
  { id: 'barrio', name: 'Bormujos', price: 0, g: 1, grip: 1, bounce: 1, wind: 0, text: 'Las pistas azules' },
  { id: 'estadio', name: 'Benito Villamarín', price: 0, g: 1, grip: 1, bounce: 1, wind: 0, text: 'Césped y grada llena' },
  { id: 'playa', name: 'Chipiona', price: 210, g: 1, grip: .8, bounce: .7, wind: 0, text: 'En la arena bota poco' },
  { id: 'nieve', name: 'Sierra Nevada', price: 330, g: 1, grip: .22, bounce: .95, wind: 0, text: 'El suelo resbala' },
  { id: 'azotea', name: 'Triana', price: 450, g: 1, grip: 1, bounce: 1.05, wind: 1, text: 'El viento mueve el balón' },
  { id: 'desierto', name: 'Feria de Abril', price: 540, g: 1, grip: .85, bounce: .85, wind: .6, text: 'Albero y algo de viento' },
  { id: 'volcan', name: 'Sevilla en agosto', price: 720, g: 1.1, grip: 1, bounce: 1.12, wind: 0, text: 'A 45 grados bota más' },
  { id: 'luna', name: 'La Cartuja', price: 1050, g: .45, grip: .7, bounce: 1, wind: 0, text: 'Casi sin gravedad' },
  { id: 'banana', name: 'Estadio Banana', price: 900, g: .95, grip: 1, bounce: 1.18, wind: 0, text: 'Discoteca: el balón baila' },
  { id: 'bernabeu', name: 'Bernabéu', price: 5000, chest: true, g: 1, grip: 1, bounce: 1, wind: 0, text: 'Noche de Champions' },
  { id: 'campnou', name: 'Camp Nou', price: 5000, chest: true, g: 1, grip: 1, bounce: 1, wind: 0, text: 'Cien mil en la grada' },
  { id: 'pizjuan', name: 'Sánchez-Pizjuán', price: 5000, chest: true, g: 1, grip: 1, bounce: 1, wind: 0, text: 'El grito de Nervión' },
  { id: 'metropolitano', name: 'Metropolitano', price: 5000, chest: true, g: 1, grip: 1, bounce: 1, wind: 0, text: 'Bajo los focos rojiblancos' },
  { id: 'anfield', name: 'Anfield', price: 5000, chest: true, g: 1, grip: 1, bounce: 1, wind: 0, text: 'La grada del Kop' },
  { id: 'allianz', name: 'Allianz Arena', price: 5000, chest: true, g: 1, grip: 1, bounce: 1, wind: 0, text: 'La caja que brilla' },
  { id: 'sansiro', name: 'San Siro', price: 5000, chest: true, g: 1, grip: 1, bounce: 1, wind: 0, text: 'Las torres de Milán' },
  { id: 'parque', name: 'Parque de los Príncipes', price: 5000, chest: true, g: 1, grip: 1, bounce: 1, wind: 0, text: 'Noche en París' },
  { id: 'etihad', name: 'Etihad', price: 5000, chest: true, g: 1, grip: 1, bounce: 1, wind: 0, text: 'Azul cielo en Mánchester' },
  { id: 'oldtrafford', name: 'Old Trafford', price: 5000, chest: true, g: 1, grip: 1, bounce: 1, wind: 0, text: 'El teatro de los sueños' },
  { id: 'emirates', name: 'Emirates', price: 5000, chest: true, g: 1, grip: 1, bounce: 1, wind: 0, text: 'Los cañoneros en casa' },
  { id: 'dortmund', name: 'Signal Iduna Park', price: 5000, chest: true, g: 1, grip: 1, bounce: 1, wind: 0, text: 'El muro amarillo' },
  { id: 'sanmames', name: 'San Mamés', price: 5000, chest: true, g: 1, grip: 1, bounce: 1, wind: 0, text: 'La catedral' },
  { id: 'mestalla', name: 'Mestalla', price: 5000, chest: true, g: 1, grip: 1, bounce: 1, wind: 0, text: 'La grada más empinada' },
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

// Logros en cinco niveles. t: 0 Principiante, 1 Profesional, 2 Experto, 3 Leyenda, 4 Imposible. Los ids antiguos se mantienen para no perder lo cobrado
export const TIERS = ['Principiante', 'Profesional', 'Experto', 'Leyenda', 'Imposible'];
const most = o => Math.max(0, ...Object.values(o || {})), sum = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
export const GOALS = [
  { id: 'debut', t: 0, name: 'Debut', text: 'Juega un partido', goal: 1, prize: 50, v: s => s.games },
  { id: 'win1', t: 0, name: 'Tres puntos', text: 'Gana un partido', goal: 1, prize: 50, v: s => s.wins },
  { id: 'gol10', t: 0, name: 'Goleador', text: 'Marca 10 goles', goal: 10, prize: 80, v: s => s.scored },
  { id: 'cero', t: 0, name: 'Cerrojo', text: 'Gana un partido sin que te marquen ningún gol', goal: 1, prize: 80, v: s => s.clean },
  { id: 'cabeza1', t: 0, name: 'Primer cabezazo', text: 'Marca un gol de cabeza', goal: 1, prize: 60, v: s => s.heads },
  { id: 'super', t: 0, name: 'Superpoderes', text: 'Lanza tu súper 20 veces', goal: 20, prize: 100, v: s => s.supers },
  { id: 'ropa', t: 0, name: 'Presumido', text: 'Consigue 8 cosas de la Tienda o del cofre', goal: 8, prize: 100, v: s => s.owned.length },
  { id: 'todos', t: 0, name: 'Uno de cada', text: 'Juega al menos un partido con cada uno de los 9 jugadores', goal: 9, prize: 120, v: s => s.used.length },
  { id: 'coladero', t: 0, name: 'El coladero', text: 'Que te marquen 10 goles en un mismo partido', goal: 10, prize: 100, v: s => s.maxConceded },
  { id: 'novato', t: 1, name: 'Novato prometedor', text: 'Gana 10 partidos', goal: 10, prize: 200, v: s => s.wins },
  { id: 'win25', t: 1, name: 'Ganador nato', text: 'Gana 25 partidos', goal: 25, prize: 300, v: s => s.wins },
  { id: 'gol100', t: 1, name: 'Máquina goleadora', text: 'Marca 100 goles', goal: 100, prize: 400, v: s => s.scored },
  { id: 'cabeceador', t: 1, name: 'Cabeceador', text: 'Marca 20 goles de cabeza', goal: 20, prize: 300, v: s => s.heads },
  { id: 'aereo', t: 1, name: 'Dominio aéreo', text: 'Marca 5 goles mientras estás saltando', goal: 5, prize: 250, v: s => s.airGoals },
  { id: 'especialista', t: 1, name: 'Especialista', text: 'Marca 20 goles con el disparo de tu súper', goal: 20, prize: 300, v: s => s.superGoals },
  { id: 'paliza', t: 1, name: 'Paliza', text: 'Gana un partido con 5 goles de diferencia (5-0, 6-1…)', goal: 5, prize: 250, v: s => s.diff },
  { id: 'racha', t: 1, name: 'En racha', text: 'Gana 5 partidos seguidos', goal: 5, prize: 250, v: s => s.bestStreak },
  { id: 'relampago', t: 1, name: 'Gol relámpago', text: 'Marca un gol en los 5 primeros segundos del partido', goal: 1, prize: 250, v: s => s.flash },
  { id: 'copa', t: 1, name: 'Campeón de copa', text: 'Gana la Copa de colegas', goal: 1, prize: 250, v: s => s.cups.copa || 0 },
  { id: 'liga', t: 1, name: 'Campeón de liga', text: 'Gana la Liga de la peña', goal: 1, prize: 300, v: s => s.cups.liga || 0 },
  { id: 'rivales', t: 1, name: 'No dejo ni uno', text: 'Gana al menos una vez a cada uno de los otros 8 jugadores', goal: 8, prize: 300, v: s => s.beaten.length },
  { id: 'saltimbanqui', t: 1, name: 'Saltimbanqui', text: 'Salta 500 veces en total, sumando todos los partidos', goal: 500, prize: 200, v: s => s.jumps },
  { id: 'poste', t: 1, name: 'El poste es mi amigo', text: 'Dale al poste o al larguero 10 veces', goal: 10, prize: 200, v: s => s.posts },
  { id: 'desaparecido', t: 1, name: 'El desaparecido', text: 'Acaba 5 partidos sin marcar ni un gol', goal: 5, prize: 150, v: s => s.blanks },
  { id: 'veterano', t: 2, name: 'Veterano', text: 'Gana 50 partidos', goal: 50, prize: 700, v: s => s.wins },
  { id: 'portero', t: 2, name: 'Portero de hierro', text: 'Gana 25 partidos sin que te marquen ningún gol', goal: 25, prize: 700, v: s => s.clean },
  { id: 'leyenda', t: 2, name: 'Sin miedo', text: 'Gana un partido con la dificultad en Leyenda', goal: 1, prize: 600, v: s => s.legend },
  { id: 'reto', t: 2, name: 'Imparable', text: 'Gana los 8 partidos del modo Ocho seguidos', goal: 1, prize: 700, v: s => s.cups.reto || 0 },
  { id: 'maquina', t: 2, name: 'Máquina de guerra', text: 'Marca 10 goles en un mismo partido', goal: 10, prize: 600, v: s => s.maxGoals },
  { id: 'ultimo', t: 2, name: 'El último segundo', text: 'Marca en el último segundo del partido y gana', goal: 1, prize: 500, v: s => s.lastSecond },
  { id: 'sinpoderes', t: 2, name: 'Sin poderes', text: 'Gana 10 partidos sin lanzar tu súper', goal: 10, prize: 500, v: s => s.noSuperWins },
  { id: 'suelo', t: 2, name: 'Pies en el suelo', text: 'Gana 5 partidos sin saltar ni una vez', goal: 5, prize: 600, v: s => s.noJumpWins },
  { id: 'sufridor', t: 2, name: 'El sufridor', text: 'Pierde 10 partidos por un solo gol de diferencia', goal: 10, prize: 400, v: s => s.oneGoalLoss },
  { id: 'paquete', t: 2, name: 'El paquete', text: 'Pierde 10 partidos seguidos', goal: 10, prize: 400, v: s => s.worstLoss },
  { id: 'leyenda200', t: 3, name: 'Leyenda viva', text: 'Gana 200 partidos', goal: 200, prize: 1500, v: s => s.wins },
  { id: 'invencible', t: 3, name: 'Invencible', text: 'Gana 20 partidos seguidos sin perder ninguno', goal: 20, prize: 1500, v: s => s.bestStreak },
  { id: 'pichichi', t: 3, name: 'Pichichi', text: 'Marca 500 goles', goal: 500, prize: 1500, v: s => s.scored },
  { id: 'humillador', t: 3, name: 'Humillador', text: 'Gana un partido con 10 goles de diferencia', goal: 10, prize: 1200, v: s => s.diff },
  { id: 'remontada', t: 3, name: 'Remontada imposible', text: 'Gana un partido en el que ibas perdiendo por 5 goles', goal: 5, prize: 1500, v: s => s.comeback },
  { id: 'sinpiedad', t: 3, name: 'Sin piedad', text: 'Gana 20 partidos con 5 goles o más de diferencia', goal: 20, prize: 1200, v: s => s.bigWins },
  { id: 'campeon', t: 3, name: 'Campeón', text: 'Gana 10 torneos (Copa, Liga u Ocho seguidos)', goal: 10, prize: 1200, v: s => sum(s.cups) },
  { id: 'fiel', t: 3, name: 'El fiel', text: 'Gana 50 partidos con el mismo jugador', goal: 50, prize: 1000, v: s => most(s.heroWins) },
  { id: 'saco', t: 3, name: 'El saco de boxeo', text: 'Que te marquen 500 goles en total', goal: 500, prize: 800, v: s => s.conceded },
  { id: 'perfeccion', t: 4, name: 'Perfección absoluta', text: 'Gana 10 partidos seguidos sin que te marquen ningún gol', goal: 10, prize: 3000, v: s => s.bestClean },
  { id: 'aereo5', t: 4, name: 'Rey del aire', text: 'Marca 5 goles de cabeza en un mismo partido', goal: 5, prize: 2500, v: s => s.maxHeadsMatch },
  { id: 'dios', t: 4, name: 'Dios del cabezón', text: 'Gana 50 partidos seguidos', goal: 50, prize: 4000, v: s => s.bestStreak },
  { id: 'emperador', t: 4, name: 'El emperador', text: 'Gana 100 partidos seguidos', goal: 100, prize: 6000, v: s => s.bestStreak },
  { id: 'bananagod', t: 4, name: 'Banana God', text: 'Consigue las 10 medallas de nivel Experto', goal: 10, prize: 5000, v: s => s.goals.filter(id => GOALS.find(g => g.id === id)?.t === 2).length },
];

// Desafíos que se renuevan: cada día salen 3 y cada lunes otros 3. n: lo que pide [diario, semanal]; prize: monedas [diario, semanal]
export const TASKS = [
  { id: 'play', name: 'Calentando', text: n => `Juega ${n} partidos`, ev: 'play', n: [3, 12], prize: [50, 180], go: 'quick' },
  { id: 'win', name: 'Tres puntos', text: n => n > 1 ? `Gana ${n} partidos` : 'Gana un partido', ev: 'win', n: [2, 8], prize: [80, 250], go: 'quick' },
  { id: 'goal', name: 'Goleador del grupo', text: n => `Marca ${n} goles`, ev: 'goal', n: [8, 30], prize: [70, 230], go: 'quick' },
  { id: 'clean', name: 'Muro defensivo', text: n => n > 1 ? `Gana ${n} partidos sin que te marquen ningún gol` : 'Gana un partido sin que te marquen ningún gol', ev: 'clean', n: [1, 4], prize: [90, 260], go: 'quick' },
  { id: 'rout', name: 'Paliza', text: n => n > 1 ? `Gana ${n} partidos con 3 goles o más de diferencia` : 'Gana con 3 goles o más de diferencia (3-0, 4-1…)', ev: 'rout', n: [1, 3], prize: [100, 280], go: 'quick' },
  { id: 'hard', name: 'Sin miedo', text: n => n > 1 ? `Gana ${n} partidos con la dificultad en Difícil o Leyenda` : 'Gana un partido con la dificultad en Difícil o Leyenda', ev: 'hard', n: [1, 4], prize: [110, 300], go: 'quick' },
  { id: 'super', name: 'Superpoderes', text: n => `Lanza tu súper ${n} veces (cuando se llena la barra)`, ev: 'super', n: [5, 20], prize: [60, 200], go: 'quick' },
  { id: 'train', name: 'Entrenamiento duro', text: n => n > 1 ? `Sube ${n} veces una estadística en Mejorar jugador` : 'Sube una estadística en Mejorar jugador', ev: 'train', n: [1, 4], prize: [60, 200], go: 'upgrade' },
  { id: 'buy', name: 'De compras', text: n => n > 1 ? `Compra ${n} cosas en la Tienda` : 'Compra algo en la Tienda', ev: 'buy', n: [1, 3], prize: [50, 180], go: 'tienda' },
];
// Posiciones de la carta. Sin elegir, sale la de su mejor estadística
export const POSITIONS = [['POR', 'Portero'], ['DFC', 'Defensa central'], ['LI', 'Lateral izquierdo'], ['LD', 'Lateral derecho'], ['MCD', 'Mediocentro defensivo'], ['MC', 'Mediocentro'],
  ['MCO', 'Mediapunta'], ['EI', 'Extremo izquierdo'], ['ED', 'Extremo derecho'], ['EXT', 'Extremo'], ['SD', 'Segundo delantero'], ['DC', 'Delantero centro']];
export const PASS = 10;   // desafíos cobrados para abrir el cofre

const KEY = 'banana-football-save';
const fresh = () => ({
  picked: false, hero: 'gabi', look: {}, train: {}, sup: {}, owned: [], ball: 'clasico', field: 'barrio', coins: 60,
  quick: { rival: '', level: 1, time: 60, extras: true, field: '', ball: '' },
  song: '', music: 60, sfx: 80, muted: false, vibrate: true, fx: true, pads: 100, seenHelp: false,
  games: 0, wins: 0, scored: 0, clean: 0, diff: 0, streak: 0, bestStreak: 0, supers: 0, legend: 0,
  cups: {}, used: [], beaten: [], goals: [], ready: [], cup: null, gift: { day: '', streak: 0 },
  tasks: { day: '', week: '', d: [], w: [] }, pass: 0,
  heads: 0, airGoals: 0, superGoals: 0, jumps: 0, posts: 0, losses: 0, lossStreak: 0, worstLoss: 0, conceded: 0, blanks: 0, oneGoalLoss: 0,
  maxGoals: 0, maxConceded: 0, maxHeadsMatch: 0, comeback: 0, lastSecond: 0, flash: 0, noSuperWins: 0, noJumpWins: 0, bigWins: 0, cleanStreak: 0, bestClean: 0, heroWins: {},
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
// La Lisa no tiene segundo color: el cuello sale de la camiseta, un tono más oscuro
const darker = h => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * .62).toString(16).padStart(2, '0')).join('');
export const dress = l => { const f = by(KITS, l.kit).fix; return f ? { ...l, ...f } : { ...l, c2: darker(l.c1 || '#888888') }; };
export const rawLook = c => { const l = { ...defaultLook(c), ...save.look[c.id] }; if (!KITS.some(k => k.id === l.kit)) l.kit = 'liso'; return l; };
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
export const trainPrice = n => 120 + n * 110;   // 120, 230, 340, 450, 560: subir a un jugador al máximo cuesta de verdad
// Súper: cada uno trae la suya gratis; las demás se compran en la Tienda y valen para todos tus jugadores
export const supOf = c => save.sup[c.id] || c.sup;
export const ownsSup = (c, id) => id === c.sup || save.owned.includes('super:' + id);
export const totalStats = (c, look, train = [0, 0, 0]) => c.stats.map((v, i) => v + by(BOOTS, look.boots).plus[i] + train[i] * .6);
