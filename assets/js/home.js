/* =====================================================================
   HOME · hero animado, Hoy en el Doré, ¿Qué te apetece ver?, colecciones, cine vivo
   ===================================================================== */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------------------------------------------------------- 4.1 Hero · paneles apilados (como a24films.com)
   Un panel por película, uno debajo de otro; al hacer scroll cada uno sube y tapa al anterior, que se queda
   pegado arriba (position: sticky en home.css, sin JavaScript). Aquí solo se escriben los paneles.
   Para cambiar las películas: esta lista (sesión = id de la sesión en datos.js; pos = encuadre de la imagen). */
const HERO = [
  { slug: 'el-bueno-el-feo-y-el-malo', t: ['El bueno, el feo', 'y el malo'], tm: ['El bueno, el', 'feo y el malo'], sesion: 10, pos: 'center 35%' },
  { slug: 'el-seductor', t: ['El seductor'], tm: ['El seductor'], sesion: 2, pos: 'center 30%' },
  { slug: 'por-un-punado-de-dolares', sesion: null, pos: 'center 35%' },   // sin id: usa su próxima sesión
];
(() => {
  const ses = FE.sesiones(), box = document.getElementById('hero');
  if (!box) return;
  box.innerHTML = HERO.map((h, i) => {
    const p = FE.peli(h.slug), c = FE.ciclo(p.ciclo), s = ses.find(x => x.id === h.sesion) || FE.sesionesDe(h.slug)[0];
    const H = i ? 'h2' : 'h1';   // el primer título es el h1 de la página
    const buy = s ? FE.urlCompra(h.slug, s.id) : FE.urlFicha(h.slug);
    return `<article class="ap" style="--cyc:${c.color}">
      <img src="${FE.img(h.slug, 'mubi')}" alt="Fotograma de ${FE.esc(p.t)} (${FE.esc(p.dir)}, ${p.anio})" style="object-position:${h.pos}" ${i ? 'loading="lazy" decoding="async"' : 'fetchpriority="high"'}>
      <div class="ap-in">
        <${H} class="ap-t"><a href="${FE.urlFicha(h.slug)}">${p.t}</a></${H}>
        <a class="btn ap-buy" href="${buy}" aria-label="Comprar entradas para ${FE.esc(p.t)}">Comprar entradas</a>
      </div>
    </article>`;
  }).join('');
})();

/* ---------------------------------------------------------------- 4.3 Hoy en el Doré */
(() => {
  const rail = document.getElementById('hoyRail'), fecha = document.getElementById('hoyFecha');
  const all = FE.sesiones();
  const next = iso => { const d = FE.fecha(iso); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); };
  const pinta = r => {
    let list, f = window.HOY;
    if (r === 'hoy') list = all.filter(s => s.fecha === f);
    else if (r === 'manana') { f = next(f); list = all.filter(s => s.fecha === f); }
    else { const fin = FE.fecha(window.HOY); fin.setDate(fin.getDate() + 6); const lim = fin.toISOString().slice(0, 10); list = all.filter(s => s.fecha >= window.HOY && s.fecha <= lim); }
    const d = FE.fecha(f);
    fecha.textContent = r === 'semana' ? 'Del 15 al 21 de diciembre' : `${FE.DIAS[d.getDay()]} ${d.getDate()} dic`;
    rail.innerHTML = list.length ? list.map(s => FE.tarjeta(s, { fechaEnSala: r === 'semana' })).join('') : `<p class="hoy-vacio">El Doré cierra los lunes. Mañana volvemos con más cine.</p>`;
    rail.scrollLeft = 0; ind();
  };
  // indicador del carrusel en móvil: «● ○ ○ ○ ○   1 / 5»
  const ind = () => { const n = rail.children.length, w = (rail.firstElementChild?.offsetWidth || 300) + 12, i = Math.min(n - 1, Math.round(rail.scrollLeft / w)); document.getElementById('hoyInd').textContent = n > 1 ? Array.from({ length: n }, (_, j) => j === i ? '●' : '○').join(' ') + `   ${i + 1} / ${n}` : ''; };
  rail.addEventListener('scroll', ind, { passive: true });
  document.querySelectorAll('.hoy .chip').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.hoy .chip').forEach(x => x.setAttribute('aria-pressed', x === b));
    pinta(b.dataset.r);
  }));
  pinta('hoy'); FE.arrastre(rail);
})();

/* ---------------------------------------------------------------- 4.4 ¿Qué te apetece ver? (253:2125 + 1065:903)
   Tres tarjetas de 443; con el ratón o el foco una se amplía a 672 y las otras pasan a 328.
   Toda la tarjeta abre la compra de ESA sesión. Datos: [película, etiqueta, fecha, hora, imagen en reposo] */
const RECOS = {
  'Con ganas de reír': [['le-pere-noel-est-une-ordure', 'FILMOTECA JR.', '2026-12-16', '17:00', 'cartel'], ['bajo-los-techos-de-paris', 'MULTIVERSIONES', '2026-12-18', '17:30', 'cartel'], ['santa-claus-conquista-a-los-marcianos', 'FILMOTECA JR.', '2026-12-15', '17:00', 'cartel']],
  'Con el corazón encogido': [['las-bicicletas-son-para-el-verano', 'GUERRA CIVIL · 90 AÑOS', '2026-12-15', '17:30', 'cartel'], ['tierra-y-libertad', 'GUERRA CIVIL · 90 AÑOS', '2026-12-16', '17:30', 'cartel'], ['mala-junta', 'CINE MAPUCHE', '2026-12-23', '17:30', 'mubi']],
  'Con ganas de adrenalina': [['el-bueno-el-feo-y-el-malo', 'Trilogía del Dólar', '2026-12-17', '17:30', 'mubi'], ['escalofrio-en-la-noche', 'Clint Eastwood', '2026-12-16', '19:30', 'mubi'], ['la-hora-de-los-valientes', 'Guerra Civil · 90 años', '2026-12-17', '20:15', 'mubi']],
  'Con ganas de soñar': [['bajo-los-techos-de-paris', 'MULTIVERSIONES', '2026-12-18', '17:30', 'cartel'], ['el-hombre-robado', 'CINE ARGENTINO', '2026-12-22', '20:15', 'mubi'], ['ciudad-sin-sueno', 'O DIKHIPEN', '2026-12-24', '20:15', 'cartel']],
  'Con ganas de pensar': [['memorias-del-subdesarrollo', 'ARCHIVO INQUIETO', '2026-12-15', '20:00', 'cartel'], ['la-libertad', 'CINE ARGENTINO', '2026-12-20', '20:15', 'cartel'], ['bajo-sospecha-zokunentu', 'CINE MAPUCHE', '2026-12-23', '20:15', 'cartel']],
  'Con los peques': [['santa-claus-conquista-a-los-marcianos', 'FILMOTECA JR.', '2026-12-15', '17:00', 'mubi'], 'jr'],
};
const SINOPSIS = { 'el-bueno-el-feo-y-el-malo': 'Tres pistoleros, un tesoro enterrado y el duelo más famoso del cine.', 'escalofrio-en-la-noche': 'Un locutor de radio y una oyente que no le deja en paz.', 'la-hora-de-los-valientes': 'Un vigilante del Prado intenta salvar un Goya bajo las bombas.' };
(() => {
  const chips = document.getElementById('animoChips'), grid = document.getElementById('animoGrid');
  const keys = Object.keys(RECOS), INI = 'Con ganas de reír', ses = FE.sesiones();
  chips.innerHTML = keys.map(k => `<button type="button" aria-pressed="${k === INI}">${k}</button>`).join('');
  const sin = slug => SINOPSIS[slug] || ((window.FICHAS || {})[slug]?.sinopsis?.[0] || '').split(/(?<=\.)\s/)[0] || '';
  const tarjeta = r => {
    if (r === 'jr') return `<div class="reco-jr"><p class="t">Filmoteca Jr.</p><p class="p">Explora las sesiones de la colección familiar.</p><a class="btn" href="coleccion.html?c=jr">Ver Filmoteca Jr.</a></div>`;
    const [slug, etq, fecha, hora, reposo] = r, p = FE.peli(slug), c = FE.ciclo(p.ciclo);
    const s = ses.find(x => x.slug === slug && x.fecha === fecha && x.hora === hora) || FE.sesionesDe(slug).find(x => x.estado !== 'agotado');
    const cuando = s ? `${FE.diaCorto(s.fecha)} · ${s.hora} · Sala ${s.sala}` : 'Próximamente';
    const alta = FE.img(slug, reposo), ancha = FE.img(slug, 'mubi');
    return `<a class="reco" style="--c:${c.color}" href="${FE.urlFicha(slug)}" aria-label="${FE.esc(p.t)}, ${cuando}. Ver ficha y comprar entradas">
      <span class="ph"><img class="alta" src="${alta}" alt="" loading="lazy">${alta !== ancha ? `<img class="ancha" src="${ancha}" alt="" loading="lazy">` : ''}</span>
      <span class="info"><span class="k">${etq}</span><span class="t">${p.t}</span><span class="w">${cuando}</span><span class="sin">${sin(slug)}</span></span></a>`;
  };
  const pinta = k => {
    grid.innerHTML = RECOS[k].map(tarjeta).join('');
    grid.classList.remove('swap', 'ampl'); void grid.offsetWidth; grid.classList.add('swap'); grid.scrollLeft = 0;
  };
  // ampliar la tarjeta con ratón o teclado (solo escritorio)
  const amplia = el => { const on = el && innerWidth >= 900; grid.classList.toggle('ampl', !!on); grid.querySelectorAll('.reco').forEach(x => x.classList.toggle('on', x === el)); };
  grid.addEventListener('pointerover', e => { const r = e.target.closest('.reco'); if (r) amplia(r); });
  grid.addEventListener('pointerleave', () => amplia(null));
  grid.addEventListener('focusin', e => amplia(e.target.closest('.reco')));
  grid.addEventListener('focusout', () => setTimeout(() => { if (!grid.contains(document.activeElement)) amplia(null); }));
  chips.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; chips.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); pinta(b.textContent); });
  pinta(INI);
})();

/* ---------------------------------------------------------------- 4.5 índice de colecciones */
const IDX = { eastwood: 'Clint Eastwood', dolar: 'Trilogía del dólar', guerra: 'Guerra Civil', multiversiones: 'Multiversiones', jr: 'Filmoteca Jr.', archivo: 'Archivo inquieto', argentino: 'Cine argentino', mapuche: 'Cine mapuche', dikhipen: 'O Dikhipen' };
document.getElementById('idx').innerHTML = Object.entries(window.CICLOS).map(([k, c]) => `<a href="coleccion.html?c=${k}" style="--c:${c.color}">${IDX[k] || c.nombre}<span aria-hidden="true">→</span></a>`).join('');

/* ---------------------------------------------------------------- 4.6 newsletter */
document.getElementById('newsForm').addEventListener('submit', e => {
  e.preventDefault(); const i = document.getElementById('email');
  if (!i.checkValidity()) { i.setAttribute('aria-invalid', 'true'); i.focus(); return; }
  i.removeAttribute('aria-invalid'); document.getElementById('newsOk').hidden = false; e.target.reset();
});

/* ---------------------------------------------------------------- 4.2 Cine vivo (555:5496 / 555:5510)
   «CINE VIVO.» a sangre: la copia de papel delante y detrás 9 copias de color que asoman hacia arriba
   (21 px cada una a 1440). En escritorio la estela apunta al ratón con un muelle y vuelve al soltarlo;
   en móvil las capas se despliegan al entrar en pantalla. */
(() => {
  const vivo = document.getElementById('vivo'), stack = document.getElementById('stack'), base = stack.querySelector('.base');
  const PAL = ['azul-oscuro', 'amarillo', 'rojo', 'rosa', 'verde-claro', 'morado', 'azul-claro', 'marron', 'verde-oscuro'].map(v => `var(--${v})`);
  base.style.color = 'var(--paper)';
  const layers = PAL.map((c, k) => { const h = base.cloneNode(true); h.className = 'ly'; h.style.color = c; h.style.zIndex = 9 - k; h.setAttribute('aria-hidden', 'true'); stack.appendChild(h); return h; });
  function fit() { const bleed = innerWidth < 900 ? 12 : 16; stack.style.setProperty('--fs', '100px'); const w = base.scrollWidth; stack.style.setProperty('--fs', (100 * (innerWidth - bleed * 2) / w) + 'px'); }
  fit(); addEventListener('resize', fit); document.fonts && document.fonts.ready.then(fit);
  const cur = layers.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 })); let lastT = performance.now(), visible = false, t0 = 0;
  const ptr = { on: false, x: 0, y: -1 };
  vivo.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = vivo.getBoundingClientRect(); ptr.on = true; ptr.x = ((e.clientX - r.left) / r.width - .5) * 2; ptr.y = ((e.clientY - r.top) / r.height - .5) * 2; });
  vivo.addEventListener('pointerleave', () => { ptr.on = false; });
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !t0) t0 = performance.now(); }).observe(vivo);
  function tick(now) {
    const dt = Math.min((now - lastT) / 1000, .05); lastT = now;
    if (visible) {
      const step = stack.offsetWidth * 21 / 1408;
      const abre = reduce ? 1 : Math.min(1, (now - t0) / 1600);
      let dx = 0, dy = -1;
      if (ptr.on && !reduce) { const m = Math.hypot(ptr.x, ptr.y) || 1; dx = ptr.x / m; dy = ptr.y / m; }
      layers.forEach((h, k) => {
        const reach = (k + 1) * Math.min(1, abre * PAL.length / (k + 1));
        const breath = reduce ? 0 : Math.sin(now / 900 + k * .55) * step * .12;
        const tx = reach * step * dx, ty = reach * step * dy + breath, c = cur[k], K = 140 - k * 9, D = 14;
        if (reduce) { c.x = tx; c.y = ty; } else { c.vx += (K * (tx - c.x) - D * c.vx) * dt; c.x += c.vx * dt; c.vy += (K * (ty - c.y) - D * c.vy) * dt; c.y += c.vy * dt; }
        h.style.transform = `translate(${c.x}px,${c.y}px)`;
      });
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
