# Banana Football

Juego estático, sin compilar nada. Para subirlo a Vercel, desde esta carpeta: `vercel --prod`.

## Cambiar la cara de un amigo
1. Guarda el recorte de la ilustración en `caras/`: solo la cabeza, sin cuello ni fondo, en WebP o PNG de unos 560 px de alto.
2. En `js/data.js`, en su línea de `CHARS`, revisa `name`, `nick` y `src`, y ajusta `skin` (color de piel) y `bg` (fondo de su cartel).
3. En `sw.js`, añade la foto a `FILES` y sube el número de `CACHE`.

## Archivos
- `js/data.js`: personajes, súpers, equipación, botas, balones, campos, torneos, logros y partida guardada
- `js/sim.js`: físicas, súpers, sorpresas e IA
- `js/draw.js`: dibujo · `js/game.js`: partido y controles · `js/ui.js`: menús · `js/cup.js`: torneos · `js/audio.js`: sonido · `js/fx.js`: efectos visuales de los menús

## Poner música en los menús
1. Guarda el archivo en `musica/`, por ejemplo `musica/menu.mp3`.
2. En `js/data.js`, pon su ruta en `MENU_MUSIC`. El control de volumen aparece solo en Ajustes.
3. En `sw.js`, añade el archivo a `FILES` y sube el número de `CACHE`.

En los partidos no suena música, solo efectos.

En cada publicación hay que subir el número de `CACHE` en `sw.js`.

En el navegador solo sale la pantalla de instalar (`gate.js`). En localhost se juega directamente; con `?instalar` se ve esa pantalla.
