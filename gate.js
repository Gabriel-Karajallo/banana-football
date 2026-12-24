// ---------- en el navegador solo se ve la pantalla de instalar; el juego arranca desde el icono ----------
(() => {
  const mode = m => matchMedia(`(display-mode: ${m})`).matches, q = new URLSearchParams(location.search), ua = navigator.userAgent;
  const installed = navigator.standalone === true || ['standalone', 'fullscreen', 'minimal-ui'].some(mode);
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);     // en pruebas se juega sin instalar; ?instalar enseña la pantalla
  if ('serviceWorker' in navigator && !local) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (installed || (local && !q.has('instalar'))) {
    const s = document.createElement('script'); s.type = 'module'; s.src = 'js/ui.js';
    s.onerror = () => setTimeout(() => location.reload(), 1200);            // con mala cobertura se vuelve a intentar
    document.body.append(s); return;
  }
  document.getElementById('app').remove(); document.documentElement.classList.add('gated');
  const $ = id => document.getElementById(id), btn = $('g-btn'), msg = $('g-msg'); $('gate').hidden = false;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
  const say = (t, b) => { msg.textContent = t; btn.hidden = !b; if (b) btn.textContent = b; };
  const done = () => { say('Ya está instalado. Ábrelo desde el icono de tu pantalla de inicio.'); $('g-how').hidden = true; };

  if (ios) {
    // Apple no deja instalar desde un botón: hay que pasar por Compartir
    if (!/Safari\//.test(ua) || /Instagram|FBAN|FBAV|Line\//.test(ua)) { say('Para instalarlo, abre este enlace en Safari.', 'Copiar enlace'); btn.onclick = copy; return; }
    btn.onclick = () => { $('g-ios').hidden = false; btn.hidden = true; msg.hidden = true; }; return;
  }
  if (android) {
    if (/; wv\)|Instagram|FBAN|FBAV/.test(ua)) { say('Para instalarlo hay que abrirlo en Chrome.', 'Abrir en Chrome'); btn.onclick = () => { location.href = `intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;end`; }; return; }
    let ev = null, waiting = false;
    const ask = async () => { const e = ev; ev = null; waiting = false; btn.disabled = true; e.prompt(); const r = await e.userChoice; btn.disabled = false; if (r.outcome === 'accepted') say('Instalando… Tardará unos segundos en salir en tu pantalla de inicio.'); else say('Hay que instalarlo para poder jugar.', 'Instalar'); };
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; $('g-how').hidden = true; if (waiting) { btn.disabled = false; say('Todo listo.', 'Instalar'); waiting = false; } });
    addEventListener('appinstalled', done);
    if (navigator.getInstalledRelatedApps) navigator.getInstalledRelatedApps().then(a => { if (a.length) done(); }).catch(() => {});
    btn.onclick = () => {
      if (ev) return ask();
      waiting = true; btn.disabled = true; btn.textContent = 'Preparando…';
      setTimeout(() => { if (!waiting) return; btn.disabled = false; btn.textContent = 'Instalar'; $('g-how').hidden = false; }, 4000);
    };
    return;
  }
  say('Se juega en el móvil. Abre este enlace desde tu iPhone o Android.', 'Copiar enlace'); btn.onclick = copy;
  async function copy() { const url = location.origin + location.pathname; try { await navigator.clipboard.writeText(url); btn.textContent = 'Enlace copiado'; } catch (e) { msg.textContent = url; } }
})();
