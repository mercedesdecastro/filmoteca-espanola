/* =====================================================================
   CARTELERA · como el Figma (página «Cartelera»)
   - Carteles (192:1327 / 192:1423): Martes 15 y Miércoles 16 completos + «Próximas sesiones» (17–24) en fila.
   - Filtros (823:507): panel lateral con buscador, una colección y una temática.
   - Filtro activo (838:905): franja «Colección: X · Quitar filtro» y todos los días con sesiones.
   - Elegir fecha (824:640) desde «Todas las fechas». Lunes 21 (823:1589): el Doré cierra.
   - Buscador (844:2145): «Resultados de búsqueda»; sin resultados (823:1575).
   - Película a película (398:704…, spec 402:536): carteles en perspectiva, 350 ms ease-in-out, sin autoplay,
     teclado, deslizar, carteles laterales seleccionables, fotograma al pasar por encima (180 ms).
   La URL guarda el estado: ?dia=2026-12-16&ciclo=eastwood&cat=Autores&q=leone&vista=cine
   ===================================================================== */
(() => {
  const $ = FE.$, FIN = '2026-12-24';
  const all = FE.sesiones().filter(s => s.fecha >= window.HOY && s.fecha <= FIN);
  const url = new URLSearchParams(location.search);
  const st = { dia: url.get('dia') || '', ciclo: url.get('ciclo') || '', cat: url.get('cat') || '', q: url.get('q') || '', vista: url.get('vista') === 'cine' ? 'cine' : 'carteles', idx: 0, cineDia: '' };
  if (st.ciclo && !window.CICLOS[st.ciclo]) st.ciclo = '';
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const ses = n => `${n} ${n === 1 ? 'sesión' : 'sesiones'}`;
  const addDays = (iso, n) => { const d = FE.fecha(iso); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  const DIAS = Array.from({ length: 10 }, (_, i) => addDays(window.HOY, i));   // Mar 15 … Jue 24
  const cerrado = iso => FE.fecha(iso).getDay() === 1;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Panel de filtros ---------- */
  const drawer = $('#drawer'), dbg = $('#drawerBg'), fbtn = $('#filterBtn');
  $('#fCiclos').innerHTML = Object.entries(window.CICLOS).map(([k, c]) => `<button data-c="${k}" style="--t:${c.tint};--c:${c.color};--c2:var(--ink)" aria-pressed="false">${c.nombre}</button>`).join('');
  $('#fCats').innerHTML = window.CATEGORIAS.map(c => `<button data-k="${c}" aria-pressed="false">${c}</button>`).join('');
  let lastFocus = null;
  const abreFiltros = () => { lastFocus = document.activeElement; drawer.hidden = dbg.hidden = false; fbtn.setAttribute('aria-expanded', true); document.documentElement.style.overflow = 'hidden'; $('#dq').value = st.q; $('#dClose').focus(); };
  const cierraFiltros = () => { if (drawer.hidden) return; drawer.hidden = dbg.hidden = true; fbtn.setAttribute('aria-expanded', false); document.documentElement.style.overflow = ''; (lastFocus || fbtn).focus(); };
  fbtn.onclick = abreFiltros; $('#dClose').onclick = $('#dOk').onclick = dbg.onclick = cierraFiltros;
  drawer.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const f = [...drawer.querySelectorAll('button,input')]; const a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });
  $('#fCiclos').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.ciclo = st.ciclo === b.dataset.c ? '' : b.dataset.c; st.idx = 0; pinta(); };
  $('#fCats').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.cat = st.cat === b.dataset.k ? '' : b.dataset.k; st.idx = 0; pinta(); };
  $('#fClear').onclick = () => { st.ciclo = st.cat = st.q = st.dia = ''; $('#q').value = $('#dq').value = ''; st.idx = 0; pinta(); };
  $('#q').value = st.q;
  const busca = v => { st.q = v; st.idx = 0; pinta(); };
  $('#q').addEventListener('input', e => { $('#dq').value = e.target.value; busca(e.target.value); });
  $('#dq').addEventListener('input', e => { $('#q').value = e.target.value; busca(e.target.value); });

  /* ---------- Elegir fecha ---------- */
  const cal = $('#cal'), dateBtn = $('#dateBtn');
  const pintaCal = () => {
    cal.innerHTML = `<div class="cal-top"><h3>Diciembre 2026</h3><button class="x" aria-label="Cerrar">×</button></div>
      <div class="cal-grid">${DIAS.map(d => { const f = FE.fecha(d); return `<button data-d="${d}" aria-pressed="${st.dia === d}">${FE.DIAS3[f.getDay()]} ${f.getDate()}</button>`; }).join('')}</div>`;
    cal.querySelector('.x').onclick = cierraCal;
  };
  const cierraCal = () => { if (cal.hidden) return; cal.hidden = true; dateBtn.setAttribute('aria-expanded', false); dateBtn.focus(); };
  dateBtn.onclick = () => { if (!cal.hidden) return cierraCal(); pintaCal(); cal.hidden = false; dateBtn.setAttribute('aria-expanded', true); cal.querySelector('.cal-grid button').focus(); };
  cal.addEventListener('click', e => { const b = e.target.closest('button[data-d]'); if (!b) return; st.dia = st.dia === b.dataset.d ? '' : b.dataset.d; cal.hidden = true; dateBtn.setAttribute('aria-expanded', false); pinta(); dateBtn.focus(); });
  document.addEventListener('click', e => { if (!cal.hidden && !cal.contains(e.target) && !dateBtn.contains(e.target)) { cal.hidden = true; dateBtn.setAttribute('aria-expanded', false); } });
  addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!drawer.hidden) cierraFiltros(); else if (!cal.hidden) cierraCal(); });

  /* ---------- Formato ---------- */
  document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => { if (st.vista === b.dataset.view) return; st.vista = b.dataset.view; st.idx = 0; pinta(); scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

  const filtra = (conDia = true) => all.filter(s => {
    const p = FE.peli(s.slug), c = FE.ciclo(p.ciclo);
    if (conDia && st.dia && s.fecha !== st.dia) return false;
    if (st.ciclo && p.ciclo !== st.ciclo) return false;
    if (st.cat && c.categoria !== st.cat) return false;
    if (st.q && !norm(p.t + ' ' + p.dir).includes(norm(st.q))) return false;
    return true;
  });

  function syncUrl() {
    const u = new URLSearchParams();
    if (st.dia) u.set('dia', st.dia); if (st.ciclo) u.set('ciclo', st.ciclo); if (st.cat) u.set('cat', st.cat);
    if (st.q) u.set('q', st.q); if (st.vista === 'cine') u.set('vista', 'cine');
    history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : ''));
  }

  const nombreFiltro = () => [st.ciclo && FE.ciclo(st.ciclo).nombre, st.cat].filter(Boolean).join(' · ');
  const dsec = (d, lista) => `<div class="dsec"><h2>${FE.diaLargo(d)}</h2><p class="n">${ses(lista.length)} · Diciembre</p><div class="row">${lista.map(s => FE.tarjeta(s)).join('')}</div></div>`;

  function pinta() {
    const list = filtra();
    // estado de los controles
    document.querySelectorAll('#fCiclos button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === st.ciclo));
    document.querySelectorAll('#fCats button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === st.cat));
    document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === st.vista));
    $('#sumC').textContent = `Colección: ${st.ciclo ? FE.ciclo(st.ciclo).nombre : 'todas'}`;
    $('#sumT').textContent = `Temática: ${st.cat || 'todas'}`;
    const nf = (st.ciclo ? 1 : 0) + (st.cat ? 1 : 0);
    fbtn.setAttribute('aria-label', nf ? `Filtros, ${nf} aplicado${nf > 1 ? 's' : ''}` : 'Filtros');
    const conFiltro = !!(st.ciclo || st.cat || st.dia || st.q);
    $('#main').classList.toggle('con-filtro', conFiltro);
    $('#rWhen').textContent = st.dia ? cap(FE.diaLargo(st.dia)) + ' de diciembre' : 'Todas las fechas';
    $('#rCount').textContent = ses(list.length);
    $('#countM').textContent = ses(list.length);
    // franja de filtro activo
    const act = $('#active');
    if (st.ciclo || st.cat) {
      const t = [st.ciclo && `Colección: ${FE.ciclo(st.ciclo).nombre}`, st.cat && `Temática: ${st.cat}`].filter(Boolean).join(' · ');
      act.hidden = false;
      act.innerHTML = `<div class="strip"><p>${t}</p><button id="quita">Quitar filtro</button></div><p class="res">${nombreFiltro()} · ${ses(filtra(false).length)}</p>`;
      $('#quita').onclick = () => { st.ciclo = st.cat = ''; st.idx = 0; pinta(); };
    } else { act.hidden = true; act.innerHTML = ''; }
    syncUrl();

    const cine = st.vista === 'cine';
    document.body.classList.toggle('modo-cine', cine);
    document.body.classList.toggle('nav-fija', cine);
    $('#cine').hidden = !cine;
    if (cine) { $('#out').innerHTML = ''; pintaCine(); return; }
    $('#cine').innerHTML = '';
    pintaCarteles(list);
  }

  /* ---------- Carteles ---------- */
  function pintaCarteles(list) {
    const out = $('#out');
    const estado = (h, p, acts) => `<div class="c-state"><h2>${h}</h2><p>${p}</p><div class="acts">${acts}</div></div>`;
    if (st.dia && cerrado(st.dia)) {
      out.innerHTML = estado(cap(FE.diaLargo(st.dia)), `El Cine Doré está cerrado el ${FE.diaLargo(st.dia)} de diciembre.`, '<button data-a="todo">← Toda la cartelera</button><button data-a="filtros">Filtros</button>');
    } else if (!list.length && st.q) {
      out.innerHTML = estado('Buscador', 'Prueba una búsqueda del prototipo', '<button data-a="seductor">Buscar «El seductor»</button><button data-a="todo">← Toda la cartelera</button>');
    } else if (!list.length) {
      out.innerHTML = estado('Sin sesiones', 'No hay sesiones con estos filtros.', '<button data-a="todo">← Toda la cartelera</button><button data-a="filtros">Filtros</button>');
    } else {
      const porDia = {}; list.forEach(s => (porDia[s.fecha] ||= []).push(s));
      const dias = Object.keys(porDia).sort();
      const todo = !!(st.ciclo || st.cat || st.dia || st.q);
      let h = st.q ? '<h2 class="c-res-h">Resultados de búsqueda</h2>' : '';
      if (todo) h += dias.map(d => dsec(d, porDia[d])).join('');
      else {
        h += dias.slice(0, 2).map(d => dsec(d, porDia[d])).join('');
        const resto = dias.slice(2);
        if (resto.length) h += `<div class="next"><div class="next-head"><div><h2>Próximas sesiones</h2><p class="next-sub">17–24 dic · Desplaza para ver más →</p></div><div class="arrows"><button data-dir="-1" aria-label="Sesiones anteriores">←</button><button data-dir="1" aria-label="Sesiones siguientes">→</button></div></div>
          <div class="next-rail" id="nextRail" tabindex="0" aria-label="Próximas sesiones, del 17 al 24 de diciembre">${resto.map(d => porDia[d].map((s, i) => `<div class="next-item${i === 0 && d !== resto[0] ? ' d1' : ''}"><p>${FE.diaLargo(d)} dic</p>${FE.tarjeta(s)}</div>`).join('')).join('')}</div></div>`;
      }
      out.innerHTML = h;
      const r = $('#nextRail');
      if (r) { FE.arrastre(r); out.querySelectorAll('.arrows button').forEach(b => b.onclick = () => r.scrollBy({ left: +b.dataset.dir * 564, behavior: reduce ? 'auto' : 'smooth' })); }
    }
    out.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
      const a = b.dataset.a;
      if (a === 'filtros') return abreFiltros();
      st.dia = st.ciclo = st.cat = ''; st.q = a === 'seductor' ? 'El seductor' : '';
      $('#q').value = $('#dq').value = st.q; pinta();
    });
  }

  /* ---------- Película a película ---------- */
  let cineList = [];
  function pintaCine() {
    const cine = $('#cine');
    const filtrado = !!(st.ciclo || st.cat || st.q);
    const base = filtra(false);
    const dias = [...new Set(base.map(s => s.fecha))].sort();
    cine.classList.toggle('filtrado', filtrado);
    if (!base.length) {
      cine.innerHTML = `<div class="cv-empty"><h2>${st.q ? 'Buscador' : 'Sin sesiones'}</h2><p>${st.q ? 'Prueba una búsqueda del prototipo' : 'No hay sesiones con estos filtros.'}</p></div>`;
      return;
    }
    if (filtrado) cineList = base;
    else {
      st.cineDia = dias.includes(st.dia) ? st.dia : dias.includes(st.cineDia) ? st.cineDia : dias[0];
      cineList = base.filter(s => s.fecha === st.cineDia);
    }
    st.idx = Math.max(0, Math.min(st.idx, cineList.length - 1));
    const top = filtrado
      ? `<div>${st.ciclo ? `<span class="cv-chip" style="--c:${FE.ciclo(st.ciclo).color}">${FE.ciclo(st.ciclo).nombre}</span>` : st.cat ? `<span class="cv-chip" style="--c:var(--paper)">${st.cat}</span>` : `<span class="cv-chip" style="--c:var(--paper)">«${FE.esc(st.q)}»</span>`}<button class="cv-quitar" id="cvQuita">Quitar filtro</button></div>`
      : `<div class="cv-days" role="group" aria-label="Elegir día">${dias.map(d => { const f = FE.fecha(d); return `<button data-d="${d}" aria-pressed="${d === st.cineDia}">${FE.DIAS3[f.getDay()]} ${f.getDate()}</button>`; }).join('')}</div>`;
    cine.innerHTML = `<div class="cv-top">${top}<p class="cv-when" aria-live="polite"></p></div>
      <div class="cv-stage" tabindex="0" aria-roledescription="carrusel" aria-label="Carteles en perspectiva. Usa las flechas del teclado para cambiar de película">
        <div class="cv-track">${cineList.map((s, i) => { const p = FE.peli(s.slug); return `<a class="cv-p" data-i="${i}" href="${FE.urlFicha(s.slug)}" draggable="false" aria-label="${FE.esc(p.t)}, ${s.hora}"><img src="${FE.img(s.slug, 'cartel')}" alt="" draggable="false"><img class="fg" src="${FE.img(s.slug, 'mubi')}" alt="" draggable="false" loading="lazy"></a>`; }).join('')}</div>
        <div class="cv-arrows"><button class="cv-mv cv-prev" data-m="-1"><span aria-hidden="true">←</span> Anterior</button><button class="cv-mv cv-next" data-m="1">Siguiente <span aria-hidden="true">→</span></button></div>
      </div>
      <div class="cv-panel"><div class="cv-txt"></div><div class="cv-act"></div></div>`;
    // en móvil los botones van debajo de los carteles
    if (innerWidth < 900) cine.querySelector('.cv-stage').after(cine.querySelector('.cv-arrows'));
    cine.querySelectorAll('[data-m]').forEach(b => b.onclick = () => mueve(+b.dataset.m));
    const q = cine.querySelector('#cvQuita'); if (q) q.onclick = () => { st.ciclo = st.cat = st.q = ''; $('#q').value = $('#dq').value = ''; st.idx = 0; pinta(); };
    cine.querySelectorAll('.cv-days button').forEach(b => b.onclick = () => { st.cineDia = b.dataset.d; st.dia = ''; st.idx = 0; pinta(); });
    const stage = cine.querySelector('.cv-stage');
    stage.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); mueve(e.key === 'ArrowRight' ? 1 : -1); } });
    let x0 = null, arrastra = false;
    stage.addEventListener('pointerdown', e => { if (e.target.closest('.cv-mv')) return; x0 = e.clientX; arrastra = false; });
    stage.addEventListener('pointermove', e => { if (x0 != null && Math.abs(e.clientX - x0) > 10) arrastra = true; });
    stage.addEventListener('pointerup', e => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) mueve(dx < 0 ? 1 : -1); });
    cine.querySelector('.cv-track').addEventListener('click', e => { const f = e.target.closest('.cv-p'); if (!f) return; if (arrastra) { e.preventDefault(); arrastra = false; return; } const i = +f.dataset.i; if (i !== st.idx) { e.preventDefault(); st.idx = i; coloca(); } });
    coloca(true);
  }
  function mueve(d) { if (!cineList.length) return; st.idx = (st.idx + d + cineList.length) % cineList.length; coloca(); }
  function coloca(primera) {
    const cine = $('#cine'), n = cineList.length, s = cineList[st.idx];
    if (!s) return;
    const movil = innerWidth < 900;
    // en escritorio el cartel crece o mengua con el alto de la pantalla: la separación y la caída de los laterales lo acompañan
    const w0 = cine.querySelector('.cv-p')?.offsetWidth || 264;
    const paso = movil ? 129 : Math.round(w0 * 318 / 264), esc = movil ? 108 / 158 : 225 / 264, bajada = movil ? 37 : Math.round(w0 * 27 / 264);
    cine.querySelectorAll('.cv-p').forEach((el, i) => {
      let d = i - st.idx;
      if (n > 2) { if (d > n / 2) d -= n; if (d < -n / 2) d += n; }   // carrusel circular: siempre un cartel a cada lado
      const a = Math.abs(d);
      el.style.transform = a === 0 ? 'none' : `translateX(${d * paso}px) translateY(${bajada}px) scale(${esc}) rotateY(${d < 0 ? 18 : -18}deg)${a > 1 ? ' translateZ(-200px)' : ''}`;
      el.style.opacity = a > 1 ? 0 : 1;
      el.style.zIndex = 10 - a; el.tabIndex = a === 0 ? 0 : -1;
      el.classList.toggle('is-on', a === 0); el.style.pointerEvents = a > 1 ? 'none' : '';
      el.setAttribute('aria-hidden', a > 1);
    });
    const f = FE.fecha(s.fecha);
    cine.querySelector('.cv-when').textContent = cine.classList.contains('filtrado')
      ? `${f.getDate()} dic · ${st.idx + 1} / ${n}`
      : `${FE.diaLargo(s.fecha)} dic · ${st.idx + 1}/${n}`;
    const p = FE.peli(s.slug), c = FE.ciclo(p.ciclo), agot = s.estado === 'agotado';
    // contador, fecha y estado junto al botón solo se ven en escritorio (≥ 1024 px); en móvil y tableta queda como estaba
    const est = cls => `<p class="estado ${cls}" data-e="${s.estado}">${FE.ESTADO[s.estado]}</p>`;
    const html = `<p class="k"><span>${c.etiqueta || c.nombre}</span><span class="cv-n">${st.idx + 1} / ${n}</span></p><h2><a href="${FE.urlFicha(s.slug)}">${p.t}</a></h2><p class="w"><span class="cv-fecha">${FE.diaCorto(s.fecha)} · </span>${s.hora} · Sala ${s.sala}</p>
      <p class="m">${p.dir} · ${p.pais} · ${p.anio} · ${p.min} min</p>${est('cv-est-m')}`;
    const btn = est('cv-est-d') + (agot ? '<span class="cv-buy" aria-disabled="true">Agotado</span>' : `<a class="cv-buy" href="${FE.urlFicha(s.slug)}">Comprar entradas</a>`);
    const panel = cine.querySelector('.cv-panel'), txt = panel.querySelector('.cv-txt'), act = panel.querySelector('.cv-act');
    panel.style.setProperty('--c', c.color);
    if (primera || reduce) { txt.innerHTML = html; act.innerHTML = btn; return; }
    txt.classList.add('out');
    clearTimeout(coloca.t); coloca.t = setTimeout(() => { txt.innerHTML = html; act.innerHTML = btn; txt.classList.remove('out'); }, 175);
  }
  addEventListener('keydown', e => {
    if (st.vista !== 'cine' || !drawer.hidden || /input|textarea|select/i.test(document.activeElement.tagName) || document.activeElement.closest('.cv-stage')) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') mueve(e.key === 'ArrowRight' ? 1 : -1);
  });
  let rw = innerWidth < 900;
  addEventListener('resize', () => { const m = innerWidth < 900; if (st.vista === 'cine') { if (m !== rw) pintaCine(); else coloca(true); } rw = m; });
  pinta();
})();
