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

## Cambiar la música de los menús
1. Guarda el archivo en `musica/`. El juego es público: usa solo canciones con licencia para ello.
2. En `js/data.js`, pon su ruta en `MENU_MUSIC` y su título en `MENU_NAME`.
3. En `sw.js`, cambia el archivo en `FILES` y sube el número de `CACHE`. Actualiza los créditos aquí y en `index.html`.

## Créditos
- `musica/funked-up.mp3`: [Funked Up](https://opengameart.org/content/funked-up), de Joth, con licencia CC0.
- `sonidos/estadio.mp3`: [Football supporters in stadium](https://freesound.org/people/devy32/sounds/606958/), de devy32, con licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). En el juego se funde el final con el principio para que suene en bucle.
