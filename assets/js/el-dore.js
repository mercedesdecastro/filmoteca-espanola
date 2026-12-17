/* EL DORÉ · historia en escenas, Hoy en el Doré, horario e índice de colecciones */
{
  const FE = window.FE, $ = id => document.getElementById(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // La historia: [año, titular, texto, foto, pie]
  const ESCENAS = [
    ['1912', 'Abre el Salón Doré', 'El 19 de diciembre, en la calle Santa Isabel, con sitio para 1.250 espectadores.', 'primer-cine-carnaval', 'Así era el cine en aquellos años · «Carnaval en la Castellana»'],
    ['1923', 'El edificio que vemos hoy', 'Críspulo Moro Cabeza levanta la fachada modernista.', 'dore-fachada-detalle', 'La fachada de 1923, hoy © Filmoteca Española'],
    ['1930', 'El palacio de las pipas', 'Cine de reestreno de barrio, bautizado por las pipas que se comían en la sala.', 'dore-sala-1-tribuna', 'La sala, hoy'],
    ['1963', 'Se apagan las luces', 'El Doré cierra y queda abandonado dos décadas.', 'dore-cerrado-80', 'El Doré cerrado, años 80 © Filmoteca Española'],
    ['1989', 'Segunda vida', 'Restaurado por Javier Feduchi, reabre el 28 de febrero de 1989 como sala de la Filmoteca.', 'dore-sala-1-pantalla', 'La Sala 1 tras la restauración © Filmoteca Española'],
    ['Hoy', 'Un cine de película', 'Almodóvar lo filma en Hable con ella y Time Out lo elige entre los 10 mejores cines del mundo.', 'dore-sala-1-publico', 'Público en la Sala 1 © Filmoteca Española'],
  ];
  ESCENAS.forEach(e => { const i = new Image(); i.src = `assets/img/sitio/${e[3]}.jpg`; });
  $('hLinea').innerHTML = ESCENAS.map((e, i) => `<li><button data-i="${i}" aria-label="${e[0]}: ${e[1]}">${e[0]}</button></li>`).join('');
  let idx = 0, timer = null;
  const ir = i => {
    idx = (i + ESCENAS.length) % ESCENAS.length;
    const [a, t, x, f, c] = ESCENAS[idx], esc = $('escena');
    esc.classList.remove('in'); void esc.offsetWidth;
    $('hImg').src = `assets/img/sitio/${f}.jpg`; $('hImg').alt = c.split(' © ')[0];
    // año en la caja: completo y en líneas controladas («1930–» / «1963»); el selector de abajo sigue con la versión corta
    const largo = a === '30–63' ? ['1930–', '1963'] : [a.toUpperCase()];
    $('hAno').innerHTML = largo.map(l => `<span>${l}</span>`).join('');
    $('hAno').setAttribute('aria-label', largo.join(''));
    $('hCap').textContent = c; $('hTit').textContent = t; $('hTxt').textContent = x;
    esc.classList.add('in');
    document.querySelectorAll('#hLinea button').forEach((b, j) => b.setAttribute('aria-current', j === idx));
  };
  // Navegación manual: flechas, años, teclado (← → Inicio Fin) y deslizar con el dedo
  const auto = () => {};
  const hist = $('escena').closest('section') || $('escena');
  hist.addEventListener('keydown', e => {
    if (/input|textarea|select/i.test(e.target.tagName)) return;
    const m = { ArrowRight: idx + 1, ArrowLeft: idx - 1, Home: 0, End: ESCENAS.length - 1 }[e.key];
    if (m != null) { e.preventDefault(); ir(m); }
  });
  let x0 = null, y0 = 0;
  $('escena').addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; });
  $('escena').addEventListener('pointerup', e => { if (x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) ir(idx + (dx < 0 ? 1 : -1)); });
  $('escena').style.touchAction = 'pan-y';
  if (!hist.hasAttribute('tabindex') && hist === $('escena')) hist.tabIndex = 0;
  $('hPrev').onclick = () => { ir(idx - 1); auto(); };
  $('hNext').onclick = () => { ir(idx + 1); auto(); };
  $('hLinea').onclick = e => { const b = e.target.closest('button'); if (b) { ir(+b.dataset.i); auto(); } };
  ir(0);

  // Hoy en el Doré (mismas tarjetas que la Home)
  const rail = $('hoyRail'), all = FE.sesiones();
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const pinta = r => {
    const d0 = FE.fecha(window.HOY); let list, f = window.HOY;
    if (r === 'hoy') list = all.filter(s => s.fecha === f);
    else if (r === 'manana') { d0.setDate(d0.getDate() + 1); f = iso(d0); list = all.filter(s => s.fecha === f); }
    else { d0.setDate(d0.getDate() + 6); const lim = iso(d0); list = all.filter(s => s.fecha >= window.HOY && s.fecha <= lim); }
    const d = FE.fecha(f);
    $('hoyFecha').textContent = r === 'semana' ? 'Del 15 al 21 de diciembre' : `${FE.DIAS[d.getDay()]} ${d.getDate()} dic`;
    rail.innerHTML = list.length ? list.map(s => FE.tarjeta(s, { fechaEnSala: r === 'semana' })).join('') : '<p class="hoy-vacio">El Doré cierra los lunes. Mañana volvemos con más cine.</p>';
    $('hoyLista').innerHTML = list.map(s => { const p = FE.peli(s.slug), c = FE.ciclo(p.ciclo); return `<li style="--c:${c.color}"><div class="hl-top"><b>${s.hora}</b><span>${r === 'semana' ? FE.diaCorto(s.fecha) + ' · ' : ''}Sala ${s.sala}</span></div><h3><a href="${FE.urlFicha(s.slug)}">${p.t}</a></h3><p>${p.dir} · ${p.anio} · 3 €</p>${s.estado === 'agotado' ? '<span class="btn" aria-disabled="true">Agotado</span>' : `<a class="btn btn-primary" href="${FE.urlCompra(s.slug, s.id)}">Entradas</a>`}</li>`; }).join('');
  };
  document.querySelectorAll('.hoy .chip').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.hoy .chip').forEach(x => x.setAttribute('aria-pressed', x === b)); pinta(b.dataset.r);
  }));
  // indicador del carrusel en móvil, como en la Home: «● ○ ○   1 / 3»
  const ind = () => { const n = rail.querySelectorAll('.card').length, w = (rail.firstElementChild?.offsetWidth || 300) + 12, i = Math.min(n - 1, Math.round(rail.scrollLeft / w)); $('hoyInd').textContent = n > 1 ? Array.from({ length: n }, (_, k) => k === i ? '●' : '○').join(' ') + `   ${i + 1} / ${n}` : ''; };
  rail.addEventListener('scroll', ind, { passive: true });
  document.querySelectorAll('.hoy .chip').forEach(b => b.addEventListener('click', () => { rail.scrollLeft = 0; requestAnimationFrame(ind); }));
  pinta('hoy'); FE.arrastre && FE.arrastre(rail); ind();

  // Horario de taquilla (hoy = jueves, como en el diseño)
  const HORARIO = [['Lunes', 'Cerrado'], ['Martes', '17:00–20:00'], ['Miércoles', '17:00–20:00'], ['Jueves', '17:00–20:00'], ['Viernes', '17:00–20:00'], ['Sábado', '17:00–20:00'], ['Domingo', '17:00–20:00']];
  const HOY_DIA = 'Jueves';
  $('taqTabla').innerHTML = HORARIO.map(([d, h]) => `<tr${d === HOY_DIA ? ' class="hoy"' : ''}><td>${d}${d === HOY_DIA ? ' · hoy' : ''}</td><td>${h}</td></tr>`).join('');

  // Índice de colecciones con los 9 colores
  const IDX = [['eastwood', 'Eastwood'], ['dolar', 'Dólar'], ['guerra', 'Guerra Civil'], ['multiversiones', 'Hollywood parisino'], ['jr', 'Filmoteca Jr.'], ['archivo', 'Archivo inquieto'], ['argentino', 'Presente en escena'], ['mapuche', 'Cine mapuche'], ['dikhipen', 'O Dikhipen']];
  $('indice').innerHTML = IDX.map(([k, n], i) => `<li style="--c:${FE.ciclo(k).color}"><a href="cartelera.html?ciclo=${k}"><span class="n">${String(i + 1).padStart(2, "0")}</span><span class="pie"><b>${n}</b><span aria-hidden="true">→</span></span></a></li>`).join('');

  // Inicio · entras en la sala con el scroll y la pantalla proyecta la historia del Doré. De aquí sale --p (0–1):
  // 0–,30 entrada (cortinas, pasillo, te sientas) · ,30–,90 la historia, una escena cada ,10 · ,90–1 luces y cierre.
  // Si sube el scroll, va hacia atrás. Con movimiento reducido no se activa: queda la sala abierta y, debajo,
  // la historia como carrusel normal (la sección #historia, que solo se oculta cuando la sala está activa).
  const sala = $('sala'), salaScroll = $('salaScroll');
  if (sala && salaScroll) {
    const E = ESCENAS.length, foto = $('salaFoto'), url = k => `assets/img/sitio/${ESCENAS[k][3]}.jpg`;
    const anoHTML = a => (a === '30–63' ? ['1930–', '1963'] : [a.toUpperCase()]).map(l => `<span>${l}</span>`).join('');
    // proyección: negro del cambio de rollo, destello y cuenta atrás, dentro de la pantalla
    foto.insertAdjacentHTML('afterend', '<div class="pr-negro" aria-hidden="true"></div><div class="pr-flash" aria-hidden="true"></div><div class="pr-cuenta" aria-hidden="true"><i></i><b>3</b></div>');
    // subtítulos (las seis escenas en el HTML, en orden), controles, aviso para lectores de pantalla y «Saltar la historia»
    sala.insertAdjacentHTML('beforeend', `<div class="sala-fundido" aria-hidden="true"></div>
      <div class="sala-sub" role="group" aria-label="La historia del Doré">${ESCENAS.map(([a, t, x, , c], i) => `<article class="sub" data-i="${i}"><b class="sub-ano" aria-label="${a === '30–63' ? '1930–1963' : a}">${anoHTML(a)}</b><div><h2>${t}</h2><p>${x}</p></div><p class="sub-pie">${c}</p></article>`).join('')}</div>
      <div class="sala-ctl"><button class="h-btn" id="sPrev" type="button" aria-label="Escena anterior"><i class="hc">←</i> <span>Anterior</span></button><ol class="h-linea" id="sLinea">${ESCENAS.map((e, i) => `<li><button type="button" data-i="${i}" aria-label="${e[0]}: ${e[1]}">${e[0]}</button></li>`).join('')}</ol><button class="h-btn" id="sNext" type="button" aria-label="Escena siguiente"><span>Siguiente</span> <i class="hc">→</i></button></div>
      <p class="sr" id="salaVivo" aria-live="polite"></p>
      <button class="sala-saltar" id="salaSaltarH" type="button">Saltar la historia</button>`);
    const subs = [...sala.querySelectorAll('.sub')], anos = [...sala.querySelectorAll('#sLinea button')], cuentaN = sala.querySelector('.pr-cuenta b');
    foto.src = url(0); foto.alt = ESCENAS[0][4].split(' © ')[0];
    $('salaButacas').innerHTML = Array.from({ length: 7 }, () => `<div class="fila">${'<span></span>'.repeat(18)}</div>`).join('');
    $('salaButacas').querySelectorAll('.fila').forEach((f, i) => f.style.setProperty('--i', i));
    const seg = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
    const suave = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const lerp = (a, b, t) => a + (b - a) * t;
    const set = (k, v) => salaScroll.style.setProperty(k, v);
    let ultimo = -1;
    let kAct = -1;
    const muestra = k => {   // cambia de escena (ocurre tapado por el negro del cambio de rollo)
      if (k === kAct) return;
      subs.forEach((el, i) => { el.classList.toggle('act', i === k); el.classList.toggle('sale', i === kAct && i !== k); el.setAttribute('aria-current', i === k); });
      anos.forEach((b, i) => b.setAttribute('aria-current', i === k));
      foto.src = url(k); foto.alt = ESCENAS[k][4].split(' © ')[0]; foto.classList.toggle('color', k === E - 1);   // «Hoy», a color
      if (k + 1 < E) { const pre = new Image(); pre.src = url(k + 1); }   // precarga solo la siguiente
      if (kAct !== -1) $('salaVivo').textContent = `${ESCENAS[k][0]}. ${ESCENAS[k][1]}. ${ESCENAS[k][2]}`;
      kAct = k;
    };
    let pAct = 0;
    const pinta = p => {
      if (p === ultimo) return; ultimo = p; pAct = p;
      // 1 · entrada (0–,30): los tramos de antes, comprimidos
      const c = suave(seg(p, .045, .12)), w = suave(seg(p, .12, .225)), s = suave(seg(p, .225, .27));
      const paso = seg(p, .12, .225), sp = seg(p, .15, .195), cz = suave(seg(p, .9, .96));
      set('--p', p.toFixed(4));
      set('--cort', c.toFixed(4));
      set('--z', (lerp(0, 150, c) + lerp(0, 550, w)).toFixed(1) + 'px');           // 0 → 150 → 700
      set('--y', (lerp(0, 40, w) + lerp(0, 50, s)).toFixed(1) + 'px');             // caminas y te sientas
      set('--rz', (paso > 0 && paso < 1 ? Math.sin(paso * Math.PI * 6) * .6 : 0).toFixed(3) + 'deg');   // ±0,6° al andar
      set('--luz', (p < .12 ? lerp(.5, .15, c) : lerp(.15, 0, s)).toFixed(3));
      set('--pant', (sp <= 0 ? 0 : sp >= 1 ? 1 : [0, .8, .2, .9, .4, 1][Math.min(5, Math.floor(sp * 6))]).toFixed(2));   // se enciende
      set('--haz', (suave(seg(p, .126, .18)) * (1 - cz)).toFixed(3));
      set('--blur', (s * 4).toFixed(2) + 'px');
      set('--vin', s.toFixed(3));
      set('--intro', (1 - seg(p, .024, .06)).toFixed(3));
      // 2 · la historia (,30–,90): seis tramos de ,10; al empezar cada uno (salvo el primero), cambio de rollo
      const h = Math.min(E - 1e-6, Math.max(0, (p - .3) / .1)), k = Math.floor(h), t = h - k;
      const enHist = p >= .3 && p < .9, corte = enHist && k > 0 && t < .06 ? t / .06 : -1;
      muestra(p < .3 ? 0 : k);
      set('--zoom', (1 + .06 * (p < .3 ? 0 : p >= .9 ? 1 : t)).toFixed(4));       // zoom muy lento dentro de cada escena
      set('--negro', (corte < 0 ? 0 : corte < .85 ? 1 : (1 - corte) / .15).toFixed(3));
      set('--flash', (corte > .8 && corte < .92 ? .9 : 0).toFixed(2));
      const cu = corte >= 0 && corte < .8 ? corte / .8 : -1;
      set('--cuenta', cu < 0 ? '0' : '1'); set('--giro', (cu < 0 ? 0 : cu * 1080).toFixed(0) + 'deg');
      if (cu >= 0) cuentaN.textContent = 3 - Math.min(2, Math.floor(cu * 3));
      const vis = Math.min(seg(p, .3, .32), 1 - seg(p, .88, .9));
      set('--ctl', vis.toFixed(3)); set('--sub', vis.toFixed(3));
      sala.classList.toggle('fase-entrada', p < .3); sala.classList.toggle('fase-historia', enHist);
      // 3 · cierre (,90–1): todo funde a negro puro y aparece el título con los botones
      set('--apaga', cz.toFixed(3)); set('--fundido', cz.toFixed(3));
      set('--fin', suave(seg(p, .93, .97)).toFixed(3));
      set('--fin2', suave(seg(p, .95, 1)).toFixed(3));
    };
    const navH = () => parseFloat(getComputedStyle(sala).top) || 0;
    let raf = 0;
    const lee = () => {
      raf = 0;
      const total = salaScroll.offsetHeight - sala.offsetHeight;
      pinta(total > 0 ? Math.min(1, Math.max(0, (navH() - salaScroll.getBoundingClientRect().top) / total)) : 1);
    };
    if (!reduce) {
      salaScroll.classList.add('activa');
      addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(lee); }, { passive: true });
      addEventListener('resize', lee);
      new IntersectionObserver(es => salaScroll.classList.toggle('en-pantalla', es[0].isIntersecting)).observe(salaScroll);
      lee();
      // los controles mueven el scroll (nunca la escena por su cuenta), así scroll y escena no se desincronizan
      const irP = p => { const total = salaScroll.offsetHeight - sala.offsetHeight; scrollTo({ top: salaScroll.getBoundingClientRect().top + scrollY - navH() + p * total, behavior: 'smooth' }); };
      const irEsc = k => irP(.3 + Math.max(0, Math.min(E - 1, k)) * .1 + .07);
      $('salaSaltar').addEventListener('click', () => irEsc(0));            // «Saltar la entrada»: al inicio de la historia
      $('salaSaltarH').addEventListener('click', () => { irP(.96); sala.querySelector('.sala-t').focus({ preventScroll: true }); });   // al cierre
      $('sPrev').onclick = () => irEsc(kAct - 1);
      $('sNext').onclick = () => irEsc(kAct + 1);
      $('sLinea').onclick = e => { const b = e.target.closest('button'); if (b) irEsc(+b.dataset.i); };
      addEventListener('keydown', e => {
        if (!(pAct >= .3 && pAct < .9) || /input|textarea|select/i.test(e.target.tagName)) return;
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); irEsc(kAct + (e.key === 'ArrowRight' ? 1 : -1)); }
      });
      // movimiento de cabeza con el ratón (±2°), sumado a la cámara; no en móvil
      if (matchMedia('(hover: hover) and (min-width: 760px)').matches) {
        const tilt = $('salaTilt');
        let r2 = 0, rx = 0, ry = 0;
        const pon = () => { r2 = 0; tilt.style.setProperty('--rx', rx.toFixed(2) + 'deg'); tilt.style.setProperty('--ry', ry.toFixed(2) + 'deg'); };
        const mueve = (x, y) => { ry = x * 2; rx = -y * 2; if (!r2) r2 = requestAnimationFrame(pon); };
        sala.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = sala.getBoundingClientRect(); mueve((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); });
        sala.addEventListener('pointerleave', () => mueve(0, 0));
      }
    }
  }
}
