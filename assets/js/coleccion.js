/* =====================================================================
   PÁGINA DE COLECCIÓN · coleccion.html?c=<clave de CICLOS>
   Textos de las 9 colecciones aquí; películas y sesiones salen de datos.js.
   ===================================================================== */
(() => {
  const FE = window.FE, $ = FE.$;
  // [subtítulo, titular, texto, frase de contexto, relacionadas, foto a la izquierda]
  const TXT = {
    eastwood: ['Rostros y rastros de América', 'Más allá del vaquero solitario.', 'Del western al thriller, esta retrospectiva recorre un universo de decisiones difíciles, códigos morales y personajes que nunca son del todo héroes. Una oportunidad para descubrir las muchas caras de Eastwood.', 'Escalofrío en la noche fue el debut de Eastwood como director.', ['dolar', 'guerra']],
    dolar: ['El western reinventado', 'El western que cambió el western.', 'Sergio Leone transformó el género con miradas, silencios, música y duelos que se convirtieron en historia del cine. Tres películas que merecen volver a verse en pantalla grande.', 'El western de Leone convirtió el silencio y el primer plano en herramientas narrativas.', ['eastwood', 'guerra']],
    guerra: ['Escenas de fuego y llanto', 'La memoria también se proyecta.', 'El cine permite mirar la Guerra Civil desde experiencias humanas y perspectivas distintas. Esta selección propone volver al pasado para entender mejor el presente.', 'La ficción cinematográfica puede contar la memoria histórica desde la vida cotidiana.', ['archivo', 'multiversiones'], true],
    multiversiones: ['¡Al Hollywood parisino!', 'Cuando el cine aprendió a hablar.', 'Los primeros años del sonoro abrieron un laboratorio de idiomas, versiones y formas de producción. Un viaje al cine europeo de los años treinta.', 'La llegada del sonoro impulsó la producción de versiones en diferentes idiomas.', ['guerra', 'archivo']],
    jr: ['Cuentos gamberros de Navidad', 'La Navidad no tiene un único guion.', 'Una selección familiar para descubrir historias inesperadas, humor absurdo y fantasía lejos de la postal navideña convencional.', 'El cine fantástico también permite descubrir tradiciones y géneros poco convencionales.', ['dolar', 'archivo'], true],
    archivo: ['El pasado sigue hablando', 'El pasado sigue haciendo preguntas.', 'El patrimonio cinematográfico es una forma de conversar con el presente. Películas que recuperan miradas, cuestionan relatos y abren debates.', 'La restauración y la conservación permiten volver a ver películas de otras épocas.', ['guerra', 'argentino']],
    argentino: ['El presente en escena', 'El presente en escena.', 'Descubre distintas formas de observar lo cotidiano, el tiempo y los territorios a través del cine argentino contemporáneo.', 'El presente en escena se desarrolla en colaboración con el Museo Reina Sofía.', ['mapuche', 'archivo'], true],
    mapuche: ['Re-presentaciones de un pueblo del sur', 'Otras miradas, otros territorios.', 'Una invitación a acercarse a narraciones sobre identidad, territorio y representación del pueblo mapuche desde el cine.', 'La representación cinematográfica abre conversaciones sobre territorio e identidad.', ['argentino', 'dikhipen']],
    dikhipen: ['Pluralidad gitana', 'Pluralidad gitana.', 'El cine permite explorar experiencias y miradas que no siempre encuentran espacio en la pantalla. Esta selección invita a descubrir la diversidad de relatos.', 'O Dikhipen propone una muestra de cine en torno a la pluralidad gitana.', ['mapuche', 'argentino']],
  };
  const NOMBRE = { guerra: 'Guerra Civil', mapuche: 'Cine mapuche' };
  const k = TXT[new URLSearchParams(location.search).get('c')] ? new URLSearchParams(location.search).get('c') : 'eastwood';
  const c = FE.ciclo(k), [sub, tit, txt, ctx, rel, izq] = TXT[k];
  const nombre = k => NOMBRE[k] || FE.ciclo(k).nombre;
  document.title = `${nombre(k)} · Colecciones · Filmoteca Española`;
  document.body.style.setProperty('--c', c.color);

  const pelis = Object.keys(window.PELICULAS).filter(s => window.PELICULAS[s].ciclo === k);
  const sesDe = slug => FE.sesionesDe(slug).filter(x => x.fecha <= '2026-12-24');   // las de la Cartelera del Figma
  const conSes = pelis.filter(s => sesDe(s).length);
  const lista = conSes.length ? conSes : pelis;
  // fotos: fotograma de la primera película (cabecera) y de la segunda (contexto)
  const foto = (slug, n = 0) => { const m = window.IMAGENES[slug] || {}; return m.stills?.length ? FE.img(slug, 'still-0' + m.stills[Math.min(n, m.stills.length - 1)]) : FE.img(slug, 'mubi'); };
  // imágenes como en el Figma (558:100…): contexto = foto de la colección en la portada de Colecciones
  const GRID = { eastwood: 'el-seductor', dolar: 'por-un-punado-de-dolares', guerra: 'las-bicicletas-son-para-el-verano', multiversiones: 'bajo-los-techos-de-paris', jr: 'santa-claus-conquista-a-los-marcianos', archivo: 'memorias-del-subdesarrollo', argentino: 'la-libertad', mapuche: 'mala-junta', dikhipen: 'gipsy-queen' };
  const HERO = { eastwood: ['escalofrio-en-la-noche', 0], dolar: ['el-bueno-el-feo-y-el-malo', 'mubi'] };
  const ctxSlug = GRID[k] || lista[1] || lista[0], ctxSrc = FE.img(ctxSlug, 'mubi');
  const heroSlug = HERO[k] ? HERO[k][0] : (lista.find(x => x !== ctxSlug) || lista[0]);
  const heroSrc = HERO[k] && HERO[k][1] === 'mubi' ? FE.img(heroSlug, 'mubi') : foto(heroSlug, 0);

  $('#clHero').classList.toggle('izq', !!izq);
  $('#clHero').innerHTML = `<div class="cl-hero-txt">
      <p class="t-cap">Colecciones / Diciembre 2026</p>
      <h1 class="cl-title">${nombre(k)}</h1>
      <p class="cl-sub">${sub}</p>
      <a class="btn btn-primary" href="#h-pelis">Ver sesiones</a>
    </div>
    <div class="cl-hero-img"><img src="${heroSrc}" alt="Fotograma de ${FE.esc(window.PELICULAS[heroSlug].t)}"></div>`;

  $('#clIntro').innerHTML = `<div class="cl-txt reveal"><p class="t-cap">La colección</p><h2>${tit}</h2><p class="t-blg">${txt}</p></div>
    <div class="cl-ctx reveal"><img src="${ctxSrc}" alt="Fotograma de ${FE.esc(window.PELICULAS[ctxSlug].t)}" loading="lazy"><div><p class="t-cap">El cine en su contexto</p><p class="cl-ctx-f">${ctx}</p></div><p class="cl-ctx-m">Una mirada a la colección</p></div>`;

  $('#clPelis').innerHTML = lista.map(slug => {
    const p = FE.peli(slug), ses = sesDe(slug).length ? sesDe(slug) : FE.sesionesDe(slug), s = ses.find(x => x.estado !== 'agotado') || ses[0];
    const agot = !s || s.estado === 'agotado';
    return `<article class="pf reveal">
      <a class="pf-img" href="${FE.urlFicha(slug)}" tabindex="-1" aria-hidden="true"><img class="a" src="${FE.img(slug, 'cartel')}" alt="" loading="lazy"><img class="b" src="${foto(slug, 0)}" alt="" loading="lazy"></a>
      <div class="pf-info">
        <h3><a href="${FE.urlFicha(slug)}">${p.t}</a></h3>
        <p class="m">${p.dir} · ${p.pais} · ${p.anio} · ${p.min} min</p>
        <p class="w">${s ? `${FE.diaCorto(s.fecha)} · ${s.hora} · Sala ${s.sala}` : 'Sin sesiones este mes'}</p>
        ${s ? `<p class="estado" data-e="${s.estado}">${FE.ESTADO[s.estado]}</p>` : ''}
        ${agot ? (s ? `<a class="btn btn-primary" href="${FE.urlFicha(slug)}">Ver otras sesiones</a>` : '<span class="btn" aria-disabled="true">Próximamente</span>') : `<a class="btn btn-primary" href="${FE.urlFicha(slug)}">Comprar entradas</a>`}
      </div></article>`;
  }).join('');

  const FOTO_REL = { eastwood: 'el-seductor', dolar: 'por-un-punado-de-dolares', guerra: 'las-bicicletas-son-para-el-verano', multiversiones: 'bajo-los-techos-de-paris', jr: 'santa-claus-conquista-a-los-marcianos', archivo: 'memorias-del-subdesarrollo', argentino: 'la-libertad', mapuche: 'mala-junta', dikhipen: 'ciudad-sin-sueno' };
  $('#clRel').innerHTML = rel.map(r => `<a class="rel reveal" href="coleccion.html?c=${r}" style="--c:${FE.ciclo(r).color}">
      <img src="${FE.img(FOTO_REL[r], 'mubi')}" alt="" loading="lazy"><span class="rel-txt"><span class="rel-n">${nombre(r)}</span><span class="arrow-btn negro" aria-hidden="true">→</span></span></a>`).join('');
})();
