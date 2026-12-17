/* =====================================================================
   FICHA DE PELÍCULA · pelicula.html?p=<slug>
   Lee datos.js (básicos + sesiones) y fichas.js (textos largos).
   ===================================================================== */
(() => {
  const $ = FE.$;
  const slug = new URLSearchParams(location.search).get('p') || 'el-seductor';
  const p = window.PELICULAS[slug] ? FE.peli(slug) : FE.peli('el-seductor');
  const c = FE.ciclo(p.ciclo), F = window.FICHAS[p.slug] || {}, M = window.IMAGENES[p.slug] || { stills: [] };
  document.title = `${p.t} (${p.dir}, ${p.anio}) · Cine Doré · Filmoteca Española`;
  document.body.style.setProperty('--c', c.color);
  const credito = `${p.t} (${p.dir}, ${p.anio}) © de sus productoras`;

  // Cabecera
  $('#heroImg').src = FE.img(p.slug, 'mubi'); $('#heroImg').alt = `Fotograma de ${p.t}`;
  $('#fTitle').innerHTML = p.t.split(' ').map((w, i) => `<span class="w"><span style="animation-delay:${i * 60}ms">${FE.esc(w)}</span></span>`).join(' ');
  $('#fTitle').classList.toggle('largo', p.t.length > 22);
  $('#fCycle').textContent = c.largo;
  // al hacer scroll la imagen se encoge dentro de un marco del color del ciclo
  const hi = $('.f-hero-img'), hero = $('#fHero');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) addEventListener('scroll', () => {
    const k = Math.min(Math.max(scrollY / hero.offsetHeight, 0), 1), m = k * 40;
    hi.style.inset = `${m}px ${m}px ${m}px ${m}px`;
  }, { passive: true });

  // Sesiones
  const ses = FE.sesionesDe(p.slug), prox = ses.find(s => s.estado !== 'agotado');
  const hoyLabel = s => s.fecha === window.HOY ? `Hoy, ${s.hora}` : `${FE.diaCorto(s.fecha).replace(' dic', '')}, ${s.hora}`;
  const comprar = prox ? FE.urlCompra(p.slug) : '#';

  // Información
  const rep = F.reparto ? `<div><p class="lbl">Reparto</p><div class="cast">${F.reparto.map(([a, r]) => `<div><b>${a}</b>${r ? `<span>${r}</span>` : ''}</div>`).join('')}</div></div>` : '';
  const sin = F.sinopsis ? `<div class="syn"><span class="lbl">Sinopsis</span>${F.sinopsis.map(t => `<p>${t}</p>`).join('')}</div>` : '';
  const dato = (k, v) => v ? `<div><dt>${k}</dt><dd>${v}</dd></div>` : '';
  $('#fInfo').innerHTML = `<div class="f-dir"><p class="lbl">Dirección</p><h2>${p.dir}</h2></div>${rep}${sin}
    <dl class="datos">${dato('Guion', F.guion)}${dato('Fotografía', F.foto)}${dato('Música', F.musica)}${dato('País y año', F.paisAnio || `${p.pais}, ${p.anio}`)}${dato('Duración', p.min + ' min')}${dato('Versión', p.v)}${dato('Copia', F.copia)}${dato('Ciclo', c.largo)}</dl>
    ${F.nota ? `<p class="f-note">${F.nota}</p>` : ''}`;

  $('#fTix').innerHTML = prox ? `<div><p class="t-cap muted">Próxima sesión</p><p class="t-title">${hoyLabel(prox)} · Sala ${prox.sala}</p></div>
    <a class="btn btn-primary" href="${comprar}">Comprar entradas</a>
    <p class="t-bsm muted">${ses.length} ${ses.length === 1 ? 'sesión' : 'sesiones'} hasta el ${FE.fecha(ses[ses.length - 1].fecha).getDate()} de diciembre · desde 2 €</p>`
    : `<div><p class="t-cap muted">Próxima sesión</p><p class="t-title">Sin sesiones este mes</p></div><a class="btn btn-secondary" href="cartelera.html">Ver la cartelera</a>`;
  $('#fBar').innerHTML = prox ? `<div><p>Próxima sesión</p><b>${hoyLabel(prox)} · Sala ${prox.sala}</b></div><a class="btn btn-primary" href="${comprar}">Comprar entradas</a>` : '';

  // Fotogramas disponibles
  const stills = M.stills.map(n => `assets/img/films/${p.slug}/still-0${n}.jpg`);
  if (M.mubi) stills.push(`assets/img/films/${p.slug}/mubi.jpg`);

  // Tráiler: vídeo de YouTube con subtítulos en español. Sin tráiler, el bloque desaparece.
  // Dentro del visor de Claude no se pueden incrustar vídeos de otras webs: ahí el botón abre YouTube.
  const tr = $('#trailer'), T = (window.TRAILERS || {})[p.slug];
  if (!T) tr.remove();
  else {
    const [yt, dur] = T, subs = 'cc_load_policy=1&cc_lang_pref=es&hl=es';
    const incrustable = !/claude/i.test(location.hostname);
    const posterN = F.poster && M.stills.includes(F.poster) ? F.poster : M.stills[Math.min(2, M.stills.length - 1)];
    const posterSrc = posterN ? `assets/img/films/${p.slug}/still-0${posterN}.jpg` : FE.img(p.slug, 'mubi');
    const urlYT = `https://www.youtube.com/watch?v=${yt}&${subs}`;
    tr.innerHTML = `<img class="poster-img" src="${posterSrc}" alt="" loading="lazy">
      <p class="lab">Tráiler · ${dur} · Subtítulos en español</p><h2>${p.t}</h2>
      ${incrustable ? `<button class="play" id="play" aria-label="Reproducir el tráiler de ${FE.esc(p.t)}">▶ Play</button>`
        : `<a class="play" id="play" href="${urlYT}" target="_blank" rel="noopener" aria-label="Ver el tráiler de ${FE.esc(p.t)} en YouTube">▶ Play</a>`}
      <button class="stop" id="stop">Cerrar</button>`;
    const play = $('#play');
    const stop = () => { tr.classList.remove('playing'); tr.querySelector('iframe')?.remove(); };
    if (incrustable) play.onclick = () => {
      tr.classList.add('playing');
      tr.insertAdjacentHTML('beforeend', `<iframe class="yt" src="https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0&${subs}" title="Tráiler de ${FE.esc(p.t)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`);
    };
    $('#stop').onclick = stop;
    // el botón PLAY sigue al cursor (cursor «PLAY»)
    if (matchMedia('(hover: hover)').matches) {
      tr.addEventListener('pointermove', e => { if (tr.classList.contains('playing')) return; const r = tr.getBoundingClientRect(); play.style.left = (e.clientX - r.left) + 'px'; play.style.top = (e.clientY - r.top) + 'px'; });
      tr.addEventListener('pointerleave', () => { play.style.left = '50%'; play.style.top = '50%'; });
      tr.addEventListener('click', e => { if (!tr.classList.contains('playing') && (e.target === tr || e.target.classList.contains('poster-img'))) play.click(); });
    }
  }

  // Galería
  const gal = $('#gal');
  if (stills.length) {
    gal.innerHTML = `<div class="g-head"><span>Fotogramas · ${String(stills.length).padStart(2, '0')}</span><span>Arrastra ←→ · Clic para ampliar</span></div>
      <div class="rail" id="galRail">${stills.map((s, i) => `<button data-i="${i}" aria-label="Ampliar fotograma ${i + 1}"><img src="${s}" alt="Fotograma ${i + 1} de ${FE.esc(p.t)}" loading="lazy"></button>`).join('')}</div>
      <p class="cred cred-m">${credito}</p>`;
    FE.arrastre($('#galRail'));
  } else gal.remove();

  // Visor
  const lb = $('#lb'); let cur = 0, opener = null;
  const show = i => { cur = (i + stills.length) % stills.length; $('#lbImg').src = stills[cur]; $('#lbImg').alt = `Fotograma ${cur + 1} de ${p.t}`; $('#lbCap').textContent = `${String(cur + 1).padStart(2, '0')} / ${String(stills.length).padStart(2, '0')} · ${credito}`; };
  const open = i => { opener = document.activeElement; show(i); lb.hidden = false; document.documentElement.style.overflow = 'hidden'; $('#lbClose').focus(); };
  const close = () => { lb.hidden = true; document.documentElement.style.overflow = ''; opener?.focus(); };
  gal.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) open(+b.dataset.i); });
  $('#lbClose').onclick = close; $('#lbPrev').onclick = () => show(cur - 1); $('#lbNext').onclick = () => show(cur + 1);
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  addEventListener('keydown', e => { if (lb.hidden) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') show(cur + 1); if (e.key === 'ArrowLeft') show(cur - 1); });

  // Cartel original
  const cartel = F.cartel || (M.cartel ? { pais: p.pais, anio: p.anio, titulo: p.t, tecnica: '—', signatura: '—' } : null);
  if (cartel && M.cartel) {
    $('#poster').innerHTML = `<img src="assets/img/films/${p.slug}/cartel.jpg" alt="Cartel original de ${FE.esc(p.t)}" loading="lazy">
      <div><p class="k">Cartel original</p><h2>Una pieza de archivo</h2>
      <dl>${[['Pieza', 'Cartel original'], ['País', cartel.pais], ['Año', cartel.anio], ['Título', cartel.titulo], ['Técnica', cartel.tecnica], ['Fondo', 'Colección Filmoteca Española'], ['Signatura', cartel.signatura]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div>`;
  } else $('#poster').remove();

  // Sigue descubriendo: próxima sesión de otras películas, primero las del mismo ciclo
  const vistas = new Set([p.slug]), recs = [];
  const futuras = FE.sesiones().filter(s => s.fecha >= window.HOY && s.estado !== 'agotado');
  for (const pass of [s => FE.peli(s.slug).ciclo === p.ciclo, () => true]) for (const s of futuras.filter(x => x.fecha > window.HOY)) { if (recs.length >= 5) break; if (!vistas.has(s.slug) && pass(s)) { vistas.add(s.slug); recs.push(s); } }
  $('#moreRail').innerHTML = recs.map(s => FE.tarjeta(s, { fechaEnSala: true })).join('');
  FE.arrastre($('#moreRail'));
})();
