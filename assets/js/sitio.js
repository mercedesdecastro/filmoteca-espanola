/* =====================================================================
   PIEZAS COMUNES · navegación, menú móvil, pie, tarjetas de sesión, utilidades
   Se cargan en todas las páginas. Para cambiar un enlace del menú o del pie: aquí.
   ===================================================================== */
(function () {
  const ESPIRAL = 'M15.5367 2.53275C16.6717 2.42652 17.7564 2.4992 18.841 2.73962C20.1158 3.02476 21.0607 4.08147 22.0223 4.94809C22.5255 5.40655 23.079 5.76438 23.5599 6.2508C24.0407 6.73722 24.1078 7.50879 25.2875 8.40336C25.9808 8.92892 26.4393 10.6342 26.8139 11.5903C27.2667 12.7476 28.4409 15.3866 28.4465 16.1861L28.4576 18.4561C28.4576 19.1717 28.5471 19.8427 28.6869 20.5471C28.754 20.8938 28.6477 21.2684 28.5806 21.615C28.4129 22.476 28.0271 23.2085 27.6861 24.0136C27.004 25.5959 26.1541 27.0551 25.131 28.4361C24.8794 28.7716 24.5998 28.9449 24.2643 29.1909C23.079 30.0519 21.9776 30.9409 20.9209 31.9641C18.8578 33.9601 15.9337 34.8435 13.1437 34.0495C12.2268 33.7868 11.4888 33.1661 10.6278 32.786L8.76594 31.9697C7.11658 31.2484 5.72441 30.2197 4.40492 28.984C2.69406 27.3906 1.4137 25.4449 0.765142 23.1917C0.636548 22.7444 0.653321 22.3307 0.575046 21.8834L0.233991 19.8706C0.12217 19.2165 -0.0287882 18.5903 0.00475817 17.9193C0.0494866 16.8123 0.273129 15.6997 0.75396 14.6989C0.960829 14.2628 1.20684 13.8882 1.34661 13.4241L2.05108 11.0871C2.4145 9.86821 3.29789 8.82828 4.2316 7.97285C4.58942 7.64297 4.94725 7.41374 5.27153 7.04473C5.99278 6.21725 6.76434 5.45687 7.62537 4.77476C8.95045 3.72364 11.4888 3.08067 13.2108 2.95208C14.0159 2.89617 14.7596 2.8738 15.5367 2.53275ZM15.9001 17.159C15.3913 16.488 14.5415 16.3427 13.8426 16.7452C13.1941 17.1254 12.853 17.8467 12.7971 18.5344C12.6517 20.3291 14.7596 21.5815 16.5822 21.2181C18.5782 20.8155 19.758 18.4952 19.3722 16.5216C19.238 15.8395 18.7404 15.2971 18.1981 14.8946C17.2084 14.1566 15.9896 13.8435 14.7707 13.9609C13.6413 14.0727 12.6797 14.6318 11.964 15.4928C11.4441 16.1246 11.0303 16.7899 10.7787 17.5615C10.1637 19.4233 10.6949 21.738 12.5008 22.5823C13.96 23.2644 15.587 23.5048 17.1861 23.2867C18.4664 23.119 19.5846 22.5152 20.3842 21.4976C20.9936 20.726 21.5024 19.8706 21.7819 18.9145C22.3466 16.9856 21.8881 14.9058 20.6469 13.3291C19.2436 11.5511 17.1749 10.472 14.9329 10.3211C13.8762 10.2484 12.8306 10.3938 11.8858 10.869C11.0918 11.266 10.4712 11.8698 9.90652 12.5631C8.45284 14.3243 7.40173 16.3706 6.78671 18.5623C5.853 21.8834 8.12297 25.3387 11.3155 26.5743C14.385 27.754 17.7116 27.6645 20.5519 25.9369C21.8266 25.1598 22.7492 23.4321 23.3362 22.0455C23.75 21.0615 24.1246 20.111 24.4544 19.099C25.0806 17.1757 24.2252 14.3914 22.9393 13.1446L21.5751 11.8195L18.008 7.9393C17.4097 7.28515 16.4984 7.12301 15.6485 7.1286C13.5519 7.13978 11.0415 8.31949 9.14613 9.28674C8.10061 9.82349 7.22281 10.5112 6.49597 11.4337C4.4776 13.9888 3.76195 17.6957 4.12537 20.8826C4.41051 23.4265 6.04869 25.8139 7.98319 27.4409C8.62617 27.9776 9.2915 28.3578 10.0575 28.6709C11.4776 29.258 12.9201 29.6829 14.4185 29.9792C16.7052 30.4321 18.377 29.5543 20.2947 28.2963C23.2076 26.3842 24.8961 23.2644 26.0143 20.0439C26.4784 18.7077 26.6909 17.377 26.579 15.9513C26.4057 13.7372 25.6677 11.2045 24.1917 9.51039C22.6765 7.77157 20.4345 5.96007 18.226 5.28914C16.599 4.79154 14.9664 4.43371 13.2835 4.20447C12.5008 4.09824 11.8187 4.21566 11.0862 4.51757C9.75556 5.0655 8.57026 5.80352 7.36259 6.61981C5.70204 7.74361 4.25396 9.07428 3.11339 10.7236C2.90652 11.02 2.68846 11.3331 2.63815 11.6853L2.4145 13.3291C2.2915 14.2181 1.1677 15.2971 1.11738 16.3371L1.03351 18.0088C0.96642 19.4233 1.06147 20.7987 1.31866 22.1909C1.60939 23.7676 2.21882 25.1821 3.20284 26.4625C4.103 27.631 5.13735 28.5983 6.33383 29.4593C7.72042 30.4601 9.15173 31.3211 10.7116 32.0144C13.5407 33.2668 16.4089 32.7524 19.0758 31.2708C21.0215 30.1917 22.8498 28.984 24.6445 27.6701C24.8626 27.5136 24.9968 27.2508 25.1366 27.0272C25.9752 25.6965 26.6573 24.3099 27.2444 22.8506C27.5519 22.0847 27.7308 21.3411 27.7699 20.5192C27.8258 19.3395 27.8314 18.1877 27.6637 16.9744C27.4513 17.9473 27.2835 18.8363 26.9872 19.7532L26.2324 22.1294C25.9864 23.1973 25.5838 24.1701 24.98 25.1038L21.7148 28.5927C21.1613 29.1853 20.5575 29.655 19.825 30.0072C18.9249 30.4321 18.0024 30.7061 17.0016 30.8235C15.3634 31.0192 13.714 30.98 12.0982 30.5607C10.0407 30.0296 8.17329 28.9449 6.68048 27.4241C5.33303 26.0543 4.28192 24.4721 3.55508 22.6997C2.55428 20.262 2.53192 17.5671 3.30907 15.0847C3.46003 14.6038 3.69486 14.2404 3.9185 13.8099L5.01434 11.7244C6.07105 9.90176 7.46882 8.34745 9.23559 7.17892C10.2588 6.5024 11.3434 6.09425 12.5343 5.90416L14.4297 5.73083C15.3969 5.64138 16.3251 5.79793 17.214 6.22844C18.3155 6.754 19.333 7.41374 20.1773 8.33067L25.0024 13.5975C25.472 14.1062 25.7572 14.6765 25.8913 15.3475C26.4784 18.3834 24.0798 23.0743 22.3243 25.5959C20.9824 27.5136 18.0471 28.2852 15.7324 28.4082C14.8658 28.4585 14.0159 28.4864 13.1661 28.2516C11.6509 27.8267 10.2643 27.0998 8.9784 26.2053C7.46323 25.1542 6.28351 23.7676 6.00396 21.9337C5.62936 19.4289 6.2891 16.7955 7.42409 14.5423C8.64294 12.1326 10.8458 9.92412 13.4401 9.15256C14.2004 8.92333 14.9161 8.95128 15.6709 9.18051C17.1805 9.63898 18.5838 10.3267 19.853 11.2772C22.3131 13.1222 23.7723 15.6606 23.0735 18.7356C22.8107 19.8986 22.3075 20.9329 21.6701 21.9505C20.0375 24.5671 17.1413 25.1765 14.2452 24.5336C11.2148 23.857 8.43607 21.3243 8.90572 18.0144C9.07345 16.8123 9.48719 15.6885 10.2084 14.6989C11.2763 13.234 12.9816 12.2612 14.8099 12.3506C15.9728 12.4066 17.0687 12.8147 18.0974 13.2955C18.6733 13.5639 19.1597 13.9217 19.607 14.3467C20.96 15.6438 20.9489 17.7013 20.0375 19.2724C19.2827 20.5639 18.1142 21.6262 16.6941 22.1574C15.2739 22.6885 13.7979 22.381 12.5679 21.6262C12.21 21.4082 11.9752 21.0951 11.8578 20.6981C11.4105 19.155 11.7068 17.4553 12.7356 16.2252C13.1996 15.6717 13.7699 15.3139 14.4688 15.2244C15.5255 15.1574 16.5375 15.6606 17.1525 16.5328C17.3762 17.4497 17.4209 18.3778 17.1917 19.2724C17.0239 20.0216 16.353 20.4465 15.5982 20.262C15.0894 20.1446 14.5639 19.7867 14.3235 19.2836C14.0327 18.6518 14.2675 17.4217 14.877 17.377C14.9776 17.377 15.2068 17.4273 15.2068 17.5839C15.2068 18.2101 14.9441 19.2165 15.3634 19.4457C15.6877 19.619 16.1797 19.2221 16.2971 18.6294C16.3977 18.1206 16.2468 17.6118 15.9001 17.159Z';
  const LOGO = `<svg viewBox="0 0 29 35" aria-hidden="true"><path fill="currentColor" d="${ESPIRAL}"/></svg><span>Filmoteca<br>Española</span>`;
  window.LOGO_HTML = LOGO;

  const LINKS = [
    ['cartelera.html', 'Cartelera'],
    ['colecciones.html', 'Colecciones'],
    ['la-filmoteca.html', 'La Filmoteca'],
    ['el-dore.html', 'El Doré'],
    ['https://platfo.es/home', 'Platfo', true],
  ];
  const page = document.body.dataset.page || '';
  const link = ([href, txt, ext]) => `<a href="${href}"${ext ? ' target="_blank" rel="noopener"' : ''}${page && href.startsWith(page) ? ' aria-current="page"' : ''}>${txt}${ext ? '<span class="sr"> (se abre en otra pestaña)</span>' : ''}</a>`;

  // Navegación
  const header = document.createElement('header');
  header.innerHTML = `<a class="skip" href="#main">Saltar al contenido</a>
  <div class="nav" id="nav">
    <a class="logo" href="index.html" aria-label="Filmoteca Española · Inicio">${LOGO}</a>
    <nav class="nav-links" aria-label="Principal">${LINKS.map(link).join('')}</nav>
    <button class="nav-menu" aria-expanded="false" aria-controls="menu">Menú</button>
  </div>
  <div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menú">
    <div class="menu-top"><a class="logo" href="index.html" aria-label="Inicio">${LOGO}</a><button id="menuClose">Cerrar</button></div>
    <nav aria-label="Principal móvil">${LINKS.map(link).join('')}</nav>
    <p class="menu-foot">Cine Doré · C/ Santa Isabel 3, Madrid · De martes a domingo</p>
  </div>`;
  document.body.prepend(header);
  const nav = header.querySelector('#nav'), menu = header.querySelector('#menu'), mbtn = header.querySelector('.nav-menu');
  const setMenu = open => { menu.classList.toggle('open', open); mbtn.setAttribute('aria-expanded', open); document.documentElement.style.overflow = open ? 'hidden' : ''; if (open) menu.querySelector('#menuClose').focus(); else mbtn.focus(); };
  mbtn.onclick = () => setMenu(true);
  menu.querySelector('#menuClose').onclick = () => setMenu(false);
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) setMenu(false); });
  // 17 dic: la barra queda siempre visible arriba (ya no se oculta al bajar)

  // Pie
  if (!document.body.hasAttribute('data-sin-pie')) {
    const f = document.createElement('footer');
    f.className = 'foot';
    f.innerHTML = `<div class="foot-cols">
      <div><a class="logo" href="index.html" aria-label="Filmoteca Española · Inicio">${LOGO}</a></div>
      <div><h2>Cine Doré</h2><p>C/ Santa Isabel 3, 28012 Madrid</p><p>Metro Antón Martín (L1) y Lavapiés (L3)</p><p>De martes a domingo</p></div>
      <div class="foot-links"><h2>Explora</h2>${LINKS.map(link).join('')}</div>
      <div class="foot-links"><h2>Información</h2><a href="el-dore.html#visita">Contacto</a><a href="el-dore.html#accesibilidad">Accesibilidad</a><a href="#">Aviso legal</a></div>
      <div class="foot-logos"><img src="assets/img/logos-pie.png" width="319" height="140" alt="Gobierno de España · Ministerio de Cultura · ICAA · Bono Cultural · FIAF · Association des Cinémathèques Européennes"></div>
    </div>
    <hr><p class="legal">© 2026 Filmoteca Española · Ministerio de Cultura · Proyecto académico</p>
    <p class="lema" aria-hidden="true">Cine vivo.</p>`;
    document.body.append(f);
  }
})();

/* ---------------------------------------------------------------- utilidades */
const FE = window.FE = {};
FE.$ = (s, r = document) => r.querySelector(s);
FE.$$ = (s, r = document) => [...r.querySelectorAll(s)];
FE.esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
FE.DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
FE.DIAS3 = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
FE.fecha = iso => new Date(iso + 'T12:00:00');
FE.diaCorto = iso => { const d = FE.fecha(iso); return `${FE.DIAS3[d.getDay()]} ${d.getDate()} dic`; };
FE.diaLargo = iso => { const d = FE.fecha(iso); return `${FE.DIAS[d.getDay()]} ${d.getDate()}`; };
FE.img = (slug, kind = 'mubi') => {
  const m = (window.IMAGENES || {})[slug] || {};
  const pick = kind === 'cartel' ? (m.cartel ? 'cartel' : m.mubi ? 'mubi' : m.stills?.length ? 'still-0' + m.stills[0] : null)
    : kind === 'mubi' ? (m.mubi ? 'mubi' : m.stills?.length ? 'still-0' + m.stills[0] : m.cartel ? 'cartel' : null)
    : kind;
  return pick ? `assets/img/films/${slug}/${pick}.jpg` : 'assets/img/sin-imagen.svg';
};
FE.peli = slug => ({ slug, ...window.PELICULAS[slug] });
FE.ciclo = key => window.CICLOS[key];
FE.sesiones = () => window.SESIONES.map((s, i) => ({ id: i, fecha: s[0], hora: s[1], sala: s[2], slug: s[3], estado: s[4] || '' }))
  .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
FE.sesionesDe = slug => FE.sesiones().filter(s => s.slug === slug && s.fecha >= window.HOY);
FE.ESTADO = { '': 'Disponible', pocas: 'Quedan pocas entradas', presentacion: 'Sesión con presentación', agotado: 'Agotado' };
FE.urlFicha = slug => `pelicula.html?p=${slug}`;
FE.urlCompra = slug => `compra.html?p=${slug}`; // siempre abre en el paso 1 (elegir sesión)

/* Tarjeta de sesión (Home «Hoy en el Doré», Cartelera, Sigue descubriendo) */
FE.tarjeta = (s, { fechaEnSala = false } = {}) => {
  const p = FE.peli(s.slug), c = FE.ciclo(p.ciclo);
  const agot = s.estado === 'agotado';
  return `<article class="card" style="--c:${c.color}">
    <div class="card-time"><b>${s.hora}</b><span>${fechaEnSala ? FE.diaCorto(s.fecha).replace(' dic', '') + ' · ' : ''}Sala ${s.sala}</span></div>
    <div class="card-img"><img src="${FE.img(s.slug, 'cartel')}" alt="Cartel de ${FE.esc(p.t)}" loading="lazy"></div>
    <div class="card-info">
      <p class="k">${c.etiqueta}</p>
      <h3><a href="${FE.urlFicha(s.slug)}">${p.t}</a></h3>
      <p class="m">${p.dir} · ${p.pais} · ${p.anio} · ${p.min} min</p>
      <p class="estado" data-e="${s.estado}">${FE.ESTADO[s.estado]}</p>
      ${agot ? '<span class="btn" aria-disabled="true">Agotado</span>' : `<a class="btn btn-primary" href="${FE.urlFicha(s.slug)}">Comprar entradas</a>`}
    </div>
  </article>`;
};

/* Fila deslizable: arrastrar con el ratón */
FE.arrastre = rail => {
  let x0 = 0, s0 = 0, down = false, moved = false;
  rail.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; x0 = e.clientX; s0 = rail.scrollLeft; });
  addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - x0; if (Math.abs(dx) > 5) { moved = true; rail.classList.add('dragging'); } rail.scrollLeft = s0 - dx; });
  addEventListener('pointerup', () => { if (!down) return; down = false; setTimeout(() => rail.classList.remove('dragging'), 0); });
  rail.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
};

/* Aparición al hacer scroll */
FE.revelar = (root = document) => {
  const els = FE.$$('.reveal', root);
  if (!('IntersectionObserver' in window)) return els.forEach(e => e.classList.add('in'));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach(e => io.observe(e));
};
document.addEventListener('DOMContentLoaded', () => FE.revelar());
