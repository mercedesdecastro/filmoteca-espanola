/* SEDES · Palacio de Perales y Centro de Conservación Carlos Saura.
   Todo el contenido está en SEDES: para cambiar un texto, una foto o el horario, se edita aquí. */
{
  const F = 'assets/img/sitio/';
  const SEDES = {
    perales: {
      color: 'var(--verde-oscuro)', hoyColor: 'var(--azul-claro)',
      titulo: 'Palacio de Perales', foto: ['perales-fachada', 'Fachada barroca del Palacio de Perales en la calle Magdalena'],
      entradilla: 'Es la casa de la Filmoteca Española desde 2002. Aquí trabajan sus equipos, está el Centro de Investigación Dolores Devesa —biblioteca, archivo documental y fondos del museo— y la sala de exposiciones, con entrada gratuita.',
      historiaTitulo: 'Tres siglos en la calle Magdalena',
      // hitos: [año, titular, texto, foto, color, forma: ancho | mitad, bloque a la izquierda]
      hitos: [
        ['1732', 'Pedro de Ribera levanta el palacio', 'Residencia de los marqueses de Perales del Río, con una portada barroca que todavía preside la calle.', 'perales-fachada', 'var(--amarillo)', 'ancho', false, 'r'],
        ['1970', 'Hemeroteca Nacional', 'Antes de la Filmoteca, el palacio fue Hemeroteca Nacional, entre otros usos públicos.', 'perales-escalera', 'var(--rosa)', 'mitad', true, 'l'],
        ['1995', 'Monumento de Interés Nacional', 'El palacio se declara monumento y se protege su arquitectura barroca.', 'perales-exposiciones', 'var(--morado)', 'mitad', false, 'l'],
        ['2002', 'Llega la Filmoteca', 'Tras su rehabilitación, la Filmoteca se instala en mayo de 2002. Hasta 2014 también guardó aquí las películas.', 'perales-proyector', 'var(--verde-claro)', 'ancho', true, 'l'],
      ],
      hacer: [
        ['Ahora', 'Escenas de fuego y llanto', 'La exposición sobre el cine y la Guerra Civil. Hasta el 27 jun 2027, entrada gratuita.', 'la-filmoteca.html#exposiciones', 'var(--rojo)'],
        ['Con cita previa', 'Biblioteca y archivo', 'Libros, revistas, carteles, fotos y documentos en el Centro de Investigación Dolores Devesa.', 'la-filmoteca.html#biblioteca', 'var(--azul-claro)'],
        ['Visitas comentadas', 'Visita el palacio', 'Una hora por la historia del palacio y de la Filmoteca. Grupos de hasta 20 personas.', 'la-filmoteca.html#visitar', 'var(--verde-oscuro)'],
      ],
      mapa: ['mapa-perales', 'Mapa en blanco y negro del centro de Madrid con el Palacio de Perales marcado en la calle Magdalena'],
      direccion: 'C/ Magdalena 10, 28012 Madrid', comoLlegar: 'Metro Antón Martín y Tirso de Molina (L1) y Lavapiés (L3). Teléfono 914 672 600.',
      osm: 'Calle Magdalena 10 Madrid',
      estado: 'Hoy abierto', estadoTxt: 'Jueves 17 dic, de 16:00 a 19:00.',
      columnas: ['Exposición', 'Biblioteca'],
      horario: [['Lunes', '—', '09:00–14:00'], ['Martes', '—', '09:00–14:00'], ['Miércoles', '16:00–19:00', '09:00–14:00'], ['Jueves', '16:00–19:00', '09:00–14:00'], ['Viernes', '16:00–19:00', '09:00–14:00'], ['Sábado', '12:30–20:00', '—'], ['Domingo', '12:30–20:00', '—']],
      notaHorario: 'Exposición gratuita, sin reserva. Biblioteca con cita previa. Cerrado 24, 25 y 31 dic, 1 y 6 ene y 1 may.',
      acc: ['Acceso parcial', 'Un palacio del siglo XVIII: la planta baja es accesible, pero algunas salas tienen escalones. Si nos avisas, te acompañamos.', [
        ['Silla de ruedas', 'Entrada principal sin escalones (puerta de 78 cm). Recorrido interior parcial.'],
        ['Atención', 'Mostrador junto a la entrada; te acompañamos por el palacio.'],
        ['Señalética', 'En relieve en la entrada principal, legible y a altura accesible.'],
        ['Perros de asistencia', 'Pueden entrar en todas las salas.']]],
      otras: [['carlos-saura.html', 'ccr-exterior', 'Sede', 'Centro de Conservación Carlos Saura', 'Donde se guardan y restauran las películas.'], ['el-dore.html', 'dore-fachada-noche', 'Sala', 'Cine Doré', 'La sala de la Filmoteca, en la calle Santa Isabel.']],
    },
    'carlos-saura': {
      color: 'var(--morado)', hoyColor: 'var(--rosa)',
      titulo: 'Centro de Conservación Carlos Saura', medio: true, foto: ['ccr-vestibulo', 'Vestíbulo del Centro de Conservación Carlos Saura con proyectores antiguos'],
      entradilla: 'Desde 2014 guarda las películas de la Filmoteca Española en almacenes climatizados, con un depósito especial para la película de nitrato, y tiene los laboratorios de restauración y digitalización. Está en la Ciudad de la Imagen, en Pozuelo de Alarcón.',
      historiaTitulo: 'Un edificio hecho para conservar',
      hitos: [
        ['1990', 'La Comunidad de Madrid cede el suelo', 'Arpegio, empresa pública de la Comunidad, cede las parcelas de la Ciudad de la Imagen. Las películas seguían en la antigua Escuela de Cine y en el Palacio de Perales.', 'ccr-obra', 'var(--amarillo)', 'ancho', false, 'r'],
        ['2014', 'Abre el centro', 'Proyecto del arquitecto Víctor López Cotelo, pensado para guardar y restaurar las colecciones. Las películas dejan el Palacio de Perales.', 'ccr-exterior', 'var(--azul-claro)', 'mitad', true, 'r'],
        ['2023', 'Lleva el nombre de Carlos Saura', 'El ICAA le da el nombre del cineasta tras su muerte, en febrero de 2023.', 'ccr-laboratorio', 'var(--rojo)', 'mitad', true, 'r'],
      ],
      hacer: [
        ['Para estudiantes', 'Visita el centro', 'Para grupos de FP de grado superior, grado o máster de cine y audiovisual. Un martes al mes, de 12:00 a 14:00.', 'la-filmoteca.html#visitar', 'var(--rosa)'],
        ['Profesionales', 'Servicios para profesionales', 'Consulta de fondos, préstamo de materiales fílmicos y entrega obligatoria de copias.', 'la-filmoteca.html#biblioteca', 'var(--marron)'],
        ['Restauración', 'Así restauramos', 'Del escaneo a la copia nueva: cómo vuelve a verse una película dañada.', 'la-filmoteca.html#que-hacemos', 'var(--morado)'],
      ],
      mapa: ['mapa-ccr', 'Mapa en blanco y negro de la Ciudad de la Imagen con el centro marcado'],
      direccion: 'C/ Juan de Orduña 1, 28223 Pozuelo de Alarcón', comoLlegar: 'Metro Ligero ML3, parada Ciudad de la Imagen. Autobús 572.',
      osm: 'Calle Juan de Orduña 1 Pozuelo de Alarcón',
      estado: 'Hoy hay visita', estadoTxt: 'Jueves 17 dic, de 16:00 a 19:00. Solo grupos con reserva.',
      columnas: ['Visitas', 'Profesionales'],
      horario: [['Lunes', '—', '09:00–14:00'], ['Martes', '—', '09:00–14:00'], ['Miércoles', '—', '09:00–14:00'], ['Jueves', '16:00–19:00*', '09:00–14:00'], ['Viernes', '—', '09:00–14:00'], ['Sábado', '—', '—'], ['Domingo', '—', '—']],
      notaHorario: '* Visita del jueves 17 dic. Próximas fechas: 13 abr, 25 may y 15 jun 2027. Servicios profesionales con cita previa. Fuera de las visitas el centro no abre al público.',
      acc: ['Edificio accesible', 'Un edificio de 2014 pensado sin barreras. Los almacenes y laboratorios solo se visitan con el equipo del centro.', [
        ['Sin escalones', 'Acceso a nivel de calle y ascensor a las plantas visitables.'],
        ['Aseo adaptado', 'En la planta baja, junto a recepción.'],
        ['Aparcamiento', 'Plazas reservadas en la Ciudad de la Imagen.'],
        ['Zonas técnicas', 'Almacenes de nitrato y laboratorios, siempre acompañados.']]],
      otras: [['perales.html', 'perales-fachada', 'Sede', 'Palacio de Perales', 'Sede de la Filmoteca, biblioteca y exposiciones.'], ['el-dore.html', 'dore-fachada-noche', 'Sala', 'Cine Doré', 'La sala de la Filmoteca, en la calle Santa Isabel.']],
    },
  };

  const S = SEDES[document.body.dataset.sede], esc = window.FE.esc, HOY = 'Jueves';
  const flecha = '<span class="arrow-btn" aria-hidden="true">→</span>';
  document.getElementById('main').innerHTML = `
  <header class="s-hero">
    <img src="${F}${S.foto[0]}.jpg" alt="${esc(S.foto[1])}">
    <div class="s-hero-in"><h1${S.medio ? ' class="medio"' : ''}>${esc(S.titulo)}</h1></div>
  </header>

  <section class="s-sec">
    <h2 class="s-title">${esc(S.historiaTitulo)}</h2>
    <div class="hitos">${S.hitos.map(([a, t, x, f, c, forma, izq, al]) => `
      <article class="hito ${forma}${izq ? ' hizq' : ''}">
        <div class="ph"><img src="${F}${f}.jpg" alt="" loading="lazy"></div>
        <div class="bl${izq ? ' izq' : ''} al-${al}" style="--c:${c}"><span class="yr" aria-hidden="true">${a}</span><h3><span class="sr">${a}. </span>${esc(t)}</h3><p>${esc(x)}</p></div>
      </article>`).join('')}
    </div>
  </section>

  <section class="s-sec">
    <h2 class="s-title">Qué puedes hacer aquí</h2>
    <div class="mods">${S.hacer.map(([tag, t, x, url, c]) => `
      <a class="mod color c4" style="--c:${c}" href="${url}"><h3>${esc(t)}</h3><p>${esc(x)}</p>${flecha}</a>`).join('')}
    </div>
  </section>

  <section class="s-sec" style="--c:${S.color}">
    <h2 class="s-title">Información práctica</h2>
    <div class="info2">
      <div class="mapa"><img src="${F}${S.mapa[0]}.jpg" alt="${esc(S.mapa[1])}" loading="lazy"><small>© OpenStreetMap</small></div>
      <a class="dir" href="https://www.openstreetmap.org/search?query=${encodeURIComponent(S.osm)}" target="_blank" rel="noopener">
        <h3>${esc(S.direccion)}</h3><p>${esc(S.comoLlegar)}</p><span class="arrow-btn" aria-hidden="true">→</span>
      </a>
      <div class="taquilla" style="--c:${S.hoyColor}">
        <p class="estado t-cap">Hoy · jueves 17</p>
        <h3>${esc(S.estado)}</h3><p>${esc(S.estadoTxt)}</p>
        <table><thead><tr><th>Día</th>${S.columnas.map(c => `<th>${c}</th>`).join('')}</tr></thead>
        <tbody>${S.horario.map(([d, ...h]) => `<tr${d === HOY ? ' class="hoy"' : ''}><td><span class="dl">${d}${d === HOY ? ' · hoy' : ''}</span><span class="dc" aria-hidden="true">${d.slice(0, 3).toUpperCase().replace('MIÉ', 'MIÉ')}${d === HOY ? ' · HOY' : ''}</span></td>${h.map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>
        <p class="nota">${esc(S.notaHorario)}</p>
      </div>
      <div class="lado acc">
        <h3>${esc(S.acc[0])}</h3><p>${esc(S.acc[1])}</p>
        <ol>${S.acc[2].map(([t, x], i) => `<li><b>0${i + 1}</b><h4>${esc(t)}</h4><p>${esc(x)}</p></li>`).join('')}</ol>
        <p class="contacto"><span class="t-cap">¿Necesitas apoyo? Escríbenos antes de venir</span><br><a href="mailto:visitas.filmo@cultura.gob.es">visitas.filmo@cultura.gob.es</a></p>
      </div>
    </div>
  </section>

  <section class="s-sec">
    <h2 class="s-title">Las otras sedes</h2>
    <div class="mods">${S.otras.map(([url, f, tag, t, x]) => `
      <a class="mod c6" href="${url}"><img src="${F}${f}.jpg" alt="" loading="lazy"><h3>${esc(t)}</h3><p>${esc(x)}</p>${flecha}</a>`).join('')}
    </div>
  </section>
`;
}
