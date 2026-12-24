# Banana Football

Juego estático, sin compilar nada. Para subirlo a Vercel, desde esta carpeta: `vercel --prod`.

## Poner la cara de un amigo
1. Guarda el recorte de la ilustración en `caras/`: solo la cabeza, sin cuello ni fondo, en WebP o PNG de unos 560 px de alto.
2. En `js/data.js`, en su línea de `CHARS`, cambia `name` y `nick`, añade `src: 'caras/nombre.webp'`, quita `toon` y ajusta `skin` (color de piel) y `bg` (fondo de su cartel).
3. En `sw.js`, añade la foto a `FILES` y sube el número de `CACHE`.

## Archivos
- `js/data.js`: personajes, súpers, equipación, botas, balones, campos, torneos, logros y partida guardada
- `js/sim.js`: físicas, súpers, sorpresas e IA
- `js/draw.js`: dibujo · `js/game.js`: partido y controles · `js/ui.js`: menús · `js/cup.js`: torneos · `js/audio.js`: sonido

En cada publicación hay que subir el número de `CACHE` en `sw.js`.

En el navegador solo sale la pantalla de instalar (`gate.js`). En localhost se juega directamente; con `?instalar` se ve esa pantalla.
