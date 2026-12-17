/* LA FILMOTECA · filtro por edad, flipbook y visor del primer cine */
{
  const $ = id => document.getElementById(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Elige su edad
  document.querySelector('.edades').addEventListener('click', e => {
    const b = e.target.closest('[data-e]'); if (!b) return;
    document.querySelectorAll('.edades [data-e]').forEach(x => x.setAttribute('aria-pressed', x === b));
    document.querySelectorAll('#actsGrid .ta').forEach(c => { c.hidden = b.dataset.e !== 'todas' && !c.dataset.edad.split(' ').includes(b.dataset.e); if (!c.hidden) { c.style.animation = 'none'; void c.offsetWidth; c.style.animation = 'expoIn .35s var(--ease) both'; } });
  });


  // Flipbook: 12 hojas; cada hoja se pasa doblándose sobre el lomo y deja ver la siguiente, con la pelota un poco más alta o más baja
  const bolaEn = k => { const h = Math.abs(Math.sin(k / 12 * Math.PI)) * 120; return `translateY(${-h}px) scaleY(${k === 0 ? .8 : 1})`; };
  const pintaHoja = (pg, k) => { pg.querySelector('.num').textContent = String(k + 1).padStart(2, '0'); pg.querySelector('.bola').style.transform = bolaEn(k); };
  const debajo = $('pgDebajo'), gira = $('pgGira');
  pintaHoja(debajo, 1); pintaHoja(gira, 0);
  let flipT = null;
  const PASO = reduce ? 300 : 110;
  $('pasar').addEventListener('click', () => {
    if (flipT) return;
    let i = 0;
    const paso = () => {
      const k = i % 12;
      pintaHoja(gira, k); pintaHoja(debajo, (k + 1) % 12);
      if (!reduce) { gira.classList.remove('pasa'); void gira.offsetWidth; gira.classList.add('pasa'); }
      else pintaHoja(gira, (k + 1) % 12);
      if (++i > 36) { clearInterval(flipT); flipT = null; gira.classList.remove('pasa'); pintaHoja(gira, 0); pintaHoja(debajo, 1); $('pasar').textContent = 'Volver a pasar las hojas'; }
    };
    paso(); flipT = setInterval(paso, PASO);
  });

  // Visor: los fotogramas del primer cine giran a 12 fps
  const FOT = [['primer-cine-sortie', 'Sortie d’usine'], ['primer-cine-alabarderos', 'Alabarderos'], ['primer-cine-alfonso', 'Alfonso XIII en Barcelona'], ['primer-cine-nieve', 'Batalla de nieve'], ['primer-cine-camellos', 'Caravana de camellos'], ['primer-cine-coches', 'Coches con flores'], ['primer-cine-bodas', 'Bodas reales'], ['primer-cine-carnaval', 'Carnaval en la Castellana'], ['primer-cine', 'Les dénicheurs'], ['primer-cine-alabarderos', 'Alabarderos']];
  FOT.forEach(([f]) => { const i = new Image(); i.src = `assets/img/sitio/${f}.jpg`; });
  let n = 0, play = false, last = 0;   // empieza quieto: gira al pulsar «Girar»
  const pinta = () => { const [f, t] = FOT[n]; $('visorImg').src = `assets/img/sitio/${f}.jpg`; $('visorN').textContent = `Fotograma ${String(n + 1).padStart(2, '0')} / 10`; $('visorT').textContent = t; };
  const loop = ts => { if (play && ts - last > 1000 / 12) { last = ts; n = (n + 1) % FOT.length; pinta(); } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  const btn = $('visorBtn');
  const sync = () => { btn.innerHTML = play ? 'Pausar <span class="pp" aria-hidden="true"></span>' : 'Girar <span class="pl" aria-hidden="true"></span>'; btn.setAttribute('aria-pressed', !play); $('visorEst').textContent = play ? 'Girando · 12 fotogramas por segundo' : 'En pausa'; };
  btn.addEventListener('click', () => { play = !play; sync(); }); sync();
}
