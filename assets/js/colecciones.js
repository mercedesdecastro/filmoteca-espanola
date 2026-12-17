/* COLECCIONES · textos editables arriba; los colores salen de CICLOS (datos.js) */
{
  const FE = window.FE;
  // Tira de fotogramas de la cabecera: [slug, tipo de imagen]
  const TIRA = [['el-seductor', 'still'], ['el-bueno-el-feo-y-el-malo', 'mubi'], ['la-hora-de-los-valientes', 'mubi']];
  // Las protagonistas del mes
  const DESTACADAS = [
    { ciclo: 'eastwood', n: '01 / Retrospectiva', titulo: 'Clint<br>Eastwood', txt: 'Rostros y rastros de América. Ética, fatalismo y redención en la obra de un cineasta imprescindible.', img: ['escalofrio-en-la-noche', 'still'] },
    { ciclo: 'dolar', n: '02 / Imprescindibles', titulo: 'Trilogía<br>del Dólar', txt: 'Tres películas que cambiaron las reglas del western. Descubre el universo de Sergio Leone.', img: ['la-muerte-tenia-un-precio', 'mubi'] },
  ];
  // Las 9 colecciones: [ciclo, temática, titular, subtítulo, película de la foto]
  const COLECCIONES = [
    ['eastwood', 'Retrospectiva', 'Clint Eastwood', 'Rostros y rastros de América', 'el-seductor'],
    ['dolar', 'Clásicos', 'Trilogía del Dólar', 'El western reinventado', 'por-un-punado-de-dolares'],
    ['guerra', 'Memoria', 'Guerra Civil', 'Escenas de fuego y llanto', 'las-bicicletas-son-para-el-verano'],
    ['multiversiones', 'Archivo', 'Multiversiones', '¡Al Hollywood parisino!', 'bajo-los-techos-de-paris'],
    ['jr', 'Familias', 'Filmoteca Jr.', 'Cuentos gamberros de Navidad', 'santa-claus-conquista-a-los-marcianos'],
    ['archivo', 'Archivo', 'Archivo inquieto', 'El pasado sigue hablando', 'memorias-del-subdesarrollo'],
    ['argentino', 'Territorios', 'Cine argentino', 'El presente en escena', 'la-libertad'],
    ['mapuche', 'Territorios', 'Cine mapuche', 'Re-presentaciones de un pueblo del sur', 'mala-junta'],
    ['dikhipen', 'Diversidad', 'O Dikhipen', 'Pluralidad gitana', 'gipsy-queen'],
  ];
  // ¿Qué te apetece descubrir? [titular, texto, color, película, enlace]
  const GANAS = [
    ['Para descubrir<br>un clásico.', 'Eso que siempre te han dicho que tienes que ver.', 'var(--amarillo)', 'el-bueno-el-feo-y-el-malo', 'cartelera.html?cat=Autores'],
    ['Para sentir<br>algo.', 'Sal del cine siendo un poquito diferente.', 'var(--rosa)', 'las-bicicletas-son-para-el-verano', 'cartelera.html?cat=Memoria'],
    ['Para mirar de<br>otra manera.', 'Hay muchas formas de contar el mundo.', 'var(--morado)', 'memorias-del-subdesarrollo', 'cartelera.html?cat=Archivo'],
    ['Para dejarte<br>sorprender.', 'Entra sin expectativas. Sal con una historia.', 'var(--azul-claro)', 'rare-exports', 'cartelera.html'],
  ];

  const src = (slug, k) => { const st = window.IMAGENES[slug]?.stills || []; return k === 'still' && st.length ? FE.img(slug, 'still-0' + st[0]) : FE.img(slug, k === 'still' ? 'mubi' : k); };
  const alt = slug => `Fotograma de ${window.PELICULAS[slug]?.t || ''}`;
  const urlCiclo = k => `coleccion.html?c=${k}`;
  const flecha = '<span class="arrow-btn" aria-hidden="true">→</span>';

  // Cabecera: la tira cambia con las flechas (corte y revelado)
  const POOL = [...TIRA, ['bajo-los-techos-de-paris', 'still'], ['memorias-del-subdesarrollo', 'still'], ['santa-claus-conquista-a-los-marcianos', 'still'], ['la-libertad', 'still'], ['ciudad-sin-sueno', 'still'], ['las-bicicletas-son-para-el-verano', 'still']];
  const strip = document.getElementById('coStrip');
  let base = 0;
  const pintaTira = dir => {
    strip.innerHTML = [0, 1, 2].map(i => { const [s, k] = POOL[(base + i) % POOL.length]; return `<img src="${src(s, k)}" alt="${alt(s)}">`; }).join('');
    if (dir) { strip.classList.remove('corte', 'izq'); void strip.offsetWidth; strip.classList.add('corte'); strip.classList.toggle('izq', dir < 0); }
  };
  pintaTira(0);
  document.getElementById('coPrev').onclick = () => { base = (base + POOL.length - 3) % POOL.length; pintaTira(-1); };
  document.getElementById('coNext').onclick = () => { base = (base + 3) % POOL.length; pintaTira(1); };

  document.getElementById('destacadas').innerHTML = DESTACADAS.map((d, i) => `
    <a class="dest reveal${i % 2 ? ' inv' : ''}" href="${urlCiclo(d.ciclo)}" style="--c:${FE.ciclo(d.ciclo).color}">
      <div class="dest-txt"><p class="t-cap">${d.n}</p><h3 class="t-xl">${d.titulo}</h3><p class="t-bmd">${d.txt}</p>${flecha}</div>
      <img src="${src(...d.img)}" alt="${alt(d.img[0])}" loading="lazy">
    </a>`).join('');

  // Desplegables propios (Mes y Temática): se abren en la página, teclado y Escape
  const grid = document.getElementById('coGrid'), sel = { value: '' };
  function desplegable(el, nombre, ops, val, onPick) {
    const id = el.id + 'L';
    el.innerHTML = `<button class="dd-btn" aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}"><span class="sr">${nombre}: </span><span class="dd-v"></span></button><ul class="dd-list" id="${id}" role="listbox" aria-label="${nombre}" hidden></ul>`;
    const btn = el.querySelector('.dd-btn'), list = el.querySelector('.dd-list');
    const pintaD = () => { el.querySelector('.dd-v').textContent = ops.find(o => o[0] === val)[1]; list.innerHTML = ops.map(([v, t, dis]) => `<li role="option" tabindex="-1" data-v="${v}" aria-selected="${v === val}"${dis ? ' aria-disabled="true"' : ''}>${t}</li>`).join(''); el.classList.toggle('activo', val !== ops[0][0]); };
    const abre = o => { list.hidden = !o; btn.setAttribute('aria-expanded', o); if (o) (list.querySelector('[aria-selected="true"]') || list.firstChild).focus(); };
    btn.onclick = () => abre(list.hidden);
    list.onclick = e => { const li = e.target.closest('li'); if (!li || li.getAttribute('aria-disabled')) return; val = li.dataset.v; pintaD(); abre(false); btn.focus(); onPick(val); };
    list.onkeydown = e => {
      const lis = [...list.children], i = lis.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); lis[(i + (e.key === 'ArrowDown' ? 1 : -1) + lis.length) % lis.length].focus(); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); document.activeElement.click(); }
      else if (e.key === 'Escape' || e.key === 'Tab') { abre(false); btn.focus(); }
    };
    document.addEventListener('click', e => { if (!el.contains(e.target)) { list.hidden = true; btn.setAttribute('aria-expanded', false); } });
    pintaD();
  }
  desplegable(document.getElementById('ddMes'), 'Mes', [['2026-12', 'Diciembre 2026'], ['2027-01', 'Enero 2027 · Próximamente', true]], '2026-12', () => {});
  const temas = [...new Set(COLECCIONES.map(c => c[1]))];
  desplegable(document.getElementById('ddTema'), 'Temática', [['', 'Todas las temáticas'], ...temas.map(t => [t, t])], '', v => { sel.value = v; pinta(); });
  const otra = slug => { const st = window.IMAGENES[slug]?.stills || []; return st.length > 1 ? FE.img(slug, 'still-0' + st[1]) : st.length ? FE.img(slug, 'still-0' + st[0]) : ''; };
  function pinta() {
    const lista = COLECCIONES.filter(c => !sel.value || c[1] === sel.value);
    document.getElementById('cuenta').textContent = `${lista.length} ${lista.length === 1 ? 'colección' : 'colecciones'}`;
    grid.innerHTML = lista.map(([k, tema, tit, sub, slug]) => `
      <a class="col" href="${urlCiclo(k)}" style="--c:${FE.ciclo(k).color}">
        <span class="col-img"><img src="${FE.img(slug, 'mubi')}" alt="${alt(slug)}" loading="lazy">${otra(slug) ? `<img class="alt" src="${otra(slug)}" alt="" loading="lazy">` : ''}</span>
        <div class="col-txt"><p class="t-cap">${tema} / Diciembre</p><h3>${tit}</h3><p class="t-bsm">${sub}</p>${flecha}<span class="col-btn" aria-hidden="true">Explorar colección</span></div>
      </a>`).join('');
  }
  pinta();

  document.getElementById('ganas').innerHTML = GANAS.map(([t, x, c, slug, url]) => `
    <a class="gana reveal" href="${url}" style="--c:${c}">
      <img src="${FE.img(slug, 'mubi')}" alt="${alt(slug)}" loading="lazy">
      <div class="gana-txt"><h3>${t}</h3><p class="t-bmd">${x}</p>${flecha}</div>
    </a>`).join('');

}
