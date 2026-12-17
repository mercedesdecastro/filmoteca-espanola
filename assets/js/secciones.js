/* SECCIONES · comportamiento compartido: pestañas por #hash, cabecera con zoom,
   comparador antes/después, tiras en movimiento con pausa, newsletter */
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Zoom suave de la foto de cabecera con el scroll (1 → 1,15)
  const hero = $('.s-hero');
  if (hero && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const f = () => hero.style.setProperty('--k', Math.min(Math.max(scrollY / hero.offsetHeight, 0), 1).toFixed(3));
    addEventListener('scroll', f, { passive: true }); f();
  }

  // Pestañas: cada <a href="#id"> de .tabs muestra el <section class="panel" id="id">
  const tabs = $$('.tabs a');
  if (tabs.length) {
    const ids = tabs.map(a => a.hash.slice(1));
    const show = (id, scroll) => {
      if (!ids.includes(id)) id = ids[0];
      tabs.forEach(a => a.setAttribute('aria-current', a.hash === '#' + id));
      $$('.panel').forEach(p => (p.hidden = p.id !== id));
      $(`.tabs a[href="#${id}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center' });
      if (scroll) {
        const t = $('.tabs');
        if (matchMedia('(max-width:899px)').matches) {
          // móvil: el principio de la sección queda justo debajo de la barra fija y de las pestañas,
          // así su título se ve entero al llegar (se calcula sobre la sección, no sobre la barra pegada)
          const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav')) || 64;
          const p = document.getElementById(id);
          scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + scrollY - nav - t.offsetHeight), behavior: 'smooth' });
        } else scrollTo({ top: t.offsetTop - 1 + (hero ? 0 : 0), behavior: 'smooth' });
      }
    };
    tabs.forEach(a => a.addEventListener('click', e => { e.preventDefault(); history.replaceState(null, '', a.hash); show(a.hash.slice(1), true); }));
    addEventListener('hashchange', () => show(location.hash.slice(1), true));
    show(location.hash.slice(1), false);
  }

  // Comparador antes / después (arrastre, clic o teclado)
  $$('.comp').forEach(c => {
    const r = $('input', c);
    const set = v => { c.style.setProperty('--p', v + '%'); r.value = v; r.setAttribute('aria-valuetext', `${Math.round(v)} % de la imagen antigua`); };
    r.addEventListener('input', () => set(+r.value)); set(+r.value);
  });

  // Tiras de imágenes: se duplican para el bucle y se pueden pausar
  $$('.tira').forEach(t => {
    const ul = $('ul', t); ul.innerHTML += ul.innerHTML.replace(/<li/g, '<li aria-hidden="true"');
    const b = t.nextElementSibling?.matches('.pausar') ? t.nextElementSibling : null;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) t.classList.add('pausa');
    b?.addEventListener('click', () => { const p = t.classList.toggle('pausa'); b.textContent = p ? 'Reanudar animación' : 'Pausar animación'; b.setAttribute('aria-pressed', p); });
  });

  // Newsletter (sin envío real)
  $$('.news form').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault(); const i = $('input', f);
    if (!/^\S+@\S+\.\S+$/.test(i.value)) { i.setAttribute('aria-invalid', 'true'); i.focus(); return; }
    i.removeAttribute('aria-invalid'); f.nextElementSibling.hidden = false; f.reset();
  }));
}
