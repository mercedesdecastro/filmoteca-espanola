/* EL DORÉ · visita con scroll: 01 Llegas (fachada) → 02 Entras (puerta, taquilla, Sala 1 en 3D) → relevo a 03 La historia.
   Scroll nativo: el escenario es sticky y el progreso p se lee en cada fotograma. Nada intercepta el gesto vertical. */
const $ = id => document.getElementById(id);
const root = document.documentElement;
const tour = $('tour'), stage = $('tourStage'), canvas = $('tourCanvas'), corte = $('tourCorte');
const historia = $('historia'), capitulos = $('capitulos');
const mq = matchMedia('(max-width: 899px)');
const DEBUG = new URLSearchParams(location.search).has('debug');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => t * t * (3 - 2 * t);
const easeOut = t => 1 - Math.pow(1 - t, 3);
const seg = (p, a, b) => clamp((p - a) / (b - a));

// Mientras las fotos sean de baja resolución, el acercamiento se limita (fachada ×1,15 en vez de ×2,5; puerta ×1,1 en vez de ×1,5)
const ZOOM = { fachada: 1.15, puerta: 1.1 };
const TRAMOS = { puerta: .30, taquilla: .45, sala: .62, relevo: .97 };

const conWebGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
const fija = matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData) || !conWebGL;

/* ---------- Scroll suave propio (600 ms) para el índice y los botones ---------- */
let anim = null;
function irA(y) {
  cancelAnimationFrame(anim);
  const y0 = scrollY, d = y - y0, t0 = performance.now();
  if (fija || Math.abs(d) < 2) { scrollTo(0, y); return; }
  const paso = now => { const k = clamp((now - t0) / 600); scrollTo(0, y0 + d * easeOut(k)); if (k < 1) anim = requestAnimationFrame(paso); };
  anim = requestAnimationFrame(paso);
}
['wheel', 'touchstart', 'keydown'].forEach(ev => addEventListener(ev, () => cancelAnimationFrame(anim), { passive: true }));
const topAbs = el => el.getBoundingClientRect().top + scrollY;
const barra = () => (document.body.classList.contains('nav-oculta') ? 0 : parseFloat(getComputedStyle(root).getPropertyValue('--nav')) || 64) + capitulos.offsetHeight;
let travel = 1;
const yDeP = p => topAbs(tour) + p * travel;

/* ---------- Índice de capítulos ---------- */
const enlaces = [...capitulos.querySelectorAll('ol a')];
capitulos.addEventListener('click', e => {
  const a = e.target.closest('ol a'); if (!a) return;
  e.preventDefault();
  const id = a.getAttribute('href').slice(1);
  if (!fija && a.dataset.p != null) irA(yDeP(+a.dataset.p));
  else irA(topAbs($(id)) - (id === 'llegas' ? 0 : barra()));
  history.replaceState(null, '', '#' + id);
});
function marcaCapitulo(p) {
  let n = 0;
  const lim = innerHeight * .4;
  if (fija) { n = 0; if (historia.getBoundingClientRect().top < lim) n = 2; }
  else n = p < TRAMOS.puerta ? 0 : p < TRAMOS.relevo ? 1 : 2;
  if ($('hoy').getBoundingClientRect().top < lim) n = 3;
  if ($('visita').getBoundingClientRect().top < lim) n = 4;
  enlaces.forEach((a, i) => a.setAttribute('aria-current', i === n));
}

if (fija) {
  root.classList.add('tour-fija');
  $('tEmpezar').addEventListener('click', e => { e.preventDefault(); irA(topAbs(tour.querySelector('.tour-fijo')) - barra()); });
  addEventListener('scroll', () => marcaCapitulo(0), { passive: true });
  marcaCapitulo(0);
} else {
  iniciar();
}

function iniciar() {
  root.classList.add('tour-on');
  const escenas = {}; tour.querySelectorAll('.t-escena').forEach(e => (escenas[e.dataset.e] = e));
  const imgs = {}; Object.keys(escenas).forEach(k => (imgs[k] = escenas[k].querySelector('img')));
  escenas.fachada.querySelector('img').style.setProperty('--fx', '50%'); imgs.fachada.style.setProperty('--fy', '72%');
  imgs.puerta.style.setProperty('--fx', '70%'); imgs.puerta.style.setProperty('--fy', '42%');
  const pies = [...tour.querySelectorAll('.t-pie')];
  const llegas = $('tLlegas'), rotulo = $('tTaquilla'), sala = $('tSala'), pista = $('tPista'), carga = $('tCarga'), saltar = $('tSaltar');

  // Altura del recorrido en px, una sola vez (no en cada resize: la barra del móvil cambia innerHeight)
  const fijaAltura = () => {
    const vh = innerHeight / 100;
    tour.style.setProperty('--tour-h', ((mq.matches ? 450 : 600) + 100) * vh + 'px');
    travel = Math.max(1, tour.offsetHeight - stage.offsetHeight);
    $('entras').style.top = TRAMOS.puerta * travel + 'px';
  };
  fijaAltura();
  mq.addEventListener('change', fijaAltura);

  $('tEmpezar').addEventListener('click', e => { e.preventDefault(); irA(yDeP(TRAMOS.puerta)); });
  saltar.addEventListener('click', e => { e.preventDefault(); irA(yDeP(1)); });

  /* ---------- Cortes a negro: 150 ms de entrada, 600 ms de revelado; por tiempo, sin cola ---------- */
  let mostrada = 'fachada', fase = 0, t0 = 0, o0 = 0, oCorte = 0;
  const muestra = k => {
    Object.entries(escenas).forEach(([n, el]) => (el.hidden = n !== k || (k === 'sala' && tres.listo)));
    pies.forEach(pe => pe.classList.toggle('on', pe.dataset.e === k));
    canvas.classList.toggle('listo', k === 'sala' && tres.listo);
    carga.hidden = !(k === 'sala' && !tres.listo);
    if (k === 'sala') { cargarTres(); tres.sucio = true; }
  };
  const corteTick = (now, quiere) => {
    if (quiere !== mostrada && fase !== 1) { fase = 1; t0 = now; o0 = oCorte; }
    if (fase === 1) {
      const k = clamp((now - t0) / 150); oCorte = o0 + (1 - o0) * k;
      if (k >= 1) { mostrada = quiere; muestra(mostrada); fase = 2; t0 = now; }
    } else if (fase === 2) {
      const k = clamp((now - t0) / 600); oCorte = 1 - easeOut(k);
      if (k >= 1) fase = 0;
    }
    corte.style.opacity = oCorte.toFixed(3);
  };

  /* ---------- Mirar alrededor (solo en la parada de la Sala 1) ---------- */
  const mira = { yaw: 0, pitch: 0, yawT: 0, pitchT: 0, usado: false };
  const LIM = () => mq.matches ? { y: 70, p: 0 } : { y: 70, p: 25 };
  let enParada = false, gesto = null;
  stage.addEventListener('pointerdown', e => {
    if (!enParada || !tres.listo || e.button > 0) return;
    gesto = { x: e.clientX, y: e.clientY, id: e.pointerId, eje: e.pointerType === 'mouse' ? 'libre' : null, yaw: mira.yawT, pitch: mira.pitchT };
    if (gesto.eje) { stage.setPointerCapture(e.pointerId); tour.classList.add('arrastra'); }
  });
  stage.addEventListener('pointermove', e => {
    if (!gesto || e.pointerId !== gesto.id) return;
    const dx = e.clientX - gesto.x, dy = e.clientY - gesto.y;
    if (!gesto.eje) { // táctil: umbral de 8 px; si es vertical, el scroll nativo sigue su curso
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dy) >= Math.abs(dx)) { gesto = null; return; }
      gesto.eje = 'h'; gesto.x = e.clientX; stage.setPointerCapture(e.pointerId); return;
    }
    const L = LIM(), f = 70 / Math.max(320, stage.clientWidth * .5);
    mira.yawT = clamp(gesto.yaw - dx * f, -L.y, L.y);
    if (gesto.eje === 'libre') mira.pitchT = clamp(gesto.pitch - dy * f, -L.p, L.p);
    mira.usado = true;
  });
  const suelta = () => { gesto = null; tour.classList.remove('arrastra'); };
  stage.addEventListener('pointerup', suelta); stage.addEventListener('pointercancel', suelta);
  addEventListener('keydown', e => {
    if (!enParada || !tres.listo || /input|textarea|select/i.test(e.target.tagName)) return;
    const d = { ArrowLeft: 15, ArrowRight: -15 }[e.key];
    if (d != null) { e.preventDefault(); mira.yawT = clamp(mira.yawT + d, -LIM().y, LIM().y); mira.usado = true; }
  });

  // Paralaje de la taquilla (±3°) con el puntero
  let px = 0, py = 0;
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; } }, { passive: true });

  /* ---------- Sala 1 en 3D (three, cargado al acercarse) ---------- */
  const tres = { listo: false, cargando: false, sucio: true };
  async function cargarTres() {
    if (tres.cargando) return; tres.cargando = true;
    const url = new URL('../../sala-3d/vendor/three.module.min.js', import.meta.url).href;
    const pon = n => (carga.querySelector('span').textContent = Math.round(n));
    try {
      const r = await fetch(url); const total = +r.headers.get('content-length') || 691648;
      const rd = r.body.getReader(); let got = 0;
      for (;;) { const { done, value } = await rd.read(); if (done) break; got += value.length; pon(Math.min(85, got / total * 85)); }
    } catch (e) { /* la importación de abajo vuelve a intentarlo */ }
    try {
      const T = await import(url); pon(90);
      const foto = await cargaImg('assets/img/sitio/primer-cine-carnaval.jpg'); pon(100);
      construir(T, foto);
      tres.listo = true; tres.sucio = true;
      if (mostrada === 'sala') muestra('sala');
    } catch (e) {
      console.warn('Sala 3D no disponible', e); carga.hidden = true; tres.fallo = true;
    }
  }
  const cargaImg = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });
  // Precarga en reposo, para que al llegar a la sala ya esté
  addEventListener('load', () => (window.requestIdleCallback || setTimeout)(() => { if (scrollY > 50 || !mq.matches) cargarTres(); }, { timeout: 3000 }));

  // La foto de 1912 tal como se ve en 03 (sepia .9 · saturación 1,3 · brillo .85, escala final 1,06)
  function texturaPantalla(T, img) {
    const W = 1024, H = Math.round(W * 4.86 / 9), c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    const s = Math.max(W / img.width, H / img.height) * 1.06, w = img.width * s, h = img.height * s;
    g.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
    const d = g.getImageData(0, 0, W, H), px = d.data;
    const a = .9, sp = [[.393 + .607 * (1 - a), .769 - .769 * (1 - a), .189 - .189 * (1 - a)], [.349 - .349 * (1 - a), .686 + .314 * (1 - a), .168 - .168 * (1 - a)], [.272 - .272 * (1 - a), .534 - .534 * (1 - a), .131 + .869 * (1 - a)]];
    const z = 1.3, st = [[.213 + .787 * z, .715 - .715 * z, .072 - .072 * z], [.213 - .213 * z, .715 + .285 * z, .072 - .072 * z], [.213 - .213 * z, .715 - .715 * z, .072 + .928 * z]];
    const M = st.map(r => [0, 1, 2].map(j => (r[0] * sp[0][j] + r[1] * sp[1][j] + r[2] * sp[2][j]) * .85));
    for (let i = 0; i < px.length; i += 4) {
      const r = px[i], gg = px[i + 1], b = px[i + 2];
      px[i] = M[0][0] * r + M[0][1] * gg + M[0][2] * b; px[i + 1] = M[1][0] * r + M[1][1] * gg + M[1][2] * b; px[i + 2] = M[2][0] * r + M[2][1] * gg + M[2][2] * b;
    }
    g.putImageData(d, 0, 0);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }

  function texturaTecho(T) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 1024; const g = c.getContext('2d');
    const gr = g.createRadialGradient(256, 512, 40, 256, 512, 620); gr.addColorStop(0, '#4A6A9C'); gr.addColorStop(1, '#2C4A7A');
    g.fillStyle = gr; g.fillRect(0, 0, 512, 1024);
    g.strokeStyle = '#B8955A'; g.lineWidth = 10; g.beginPath(); g.ellipse(256, 512, 200, 400, 0, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#D9CBB0'; g.lineWidth = 4; g.beginPath(); g.ellipse(256, 512, 170, 360, 0, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#D9CBB0';
    for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; g.beginPath(); g.arc(256 + Math.cos(a) * 185, 512 + Math.sin(a) * 380, 5, 0, Math.PI * 2); g.fill(); }
    g.strokeStyle = '#B8955A'; g.lineWidth = 3; g.beginPath(); g.ellipse(256, 512, 60, 110, 0, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#B8955A'; g.lineWidth = 12; g.strokeRect(14, 14, 484, 996);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }

  const SCR = { w: 9, h: 4.86, x: 0, y: 4.13, z: -13.3 };
  function construir(T, foto) {
    const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.outputColorSpace = T.SRGBColorSpace;
    tres.dpr = Math.min(devicePixelRatio || 1, mq.matches ? 1.5 : 1.75); r.setPixelRatio(tres.dpr);
    const esc = new T.Scene(); esc.background = new T.Color(0x000000); esc.fog = new T.Fog(0x000000, 12, 40);
    const cam = new T.PerspectiveCamera(50, 1, .05, 80);
    const lam = (c, o = {}) => new T.MeshLambertMaterial({ color: c, ...o });
    const add = (geo, mat, x, y, z, rx = 0, ry = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); esc.add(m); return m; };
    const caja = (w, h, d, mat, x, y, z) => add(new T.BoxGeometry(w, h, d), mat, x, y, z);
    const W = 15, L = 26, H = 11, PEND = .0737, suelo = z => (z <= -7.5 ? 0 : (z + 7.5) * PEND);
    const pared = lam('#D9CBB0'), zocalo = lam('#7A1F24'), oro = lam('#B8955A'), rojo = lam('#7A1F24'), madera = lam('#2A1A16');

    // Suelo: plano delante, en pendiente detrás
    add(new T.PlaneGeometry(W, 5.5), madera, 0, 0, -10.25, -Math.PI / 2);
    const a = Math.atan(PEND), lr = 20.5 / Math.cos(a);
    add(new T.PlaneGeometry(W, lr), madera, 0, suelo(2.75), 2.75, -(Math.PI / 2 + a));
    // Paredes
    add(new T.PlaneGeometry(L, H), pared, -W / 2, H / 2, 0, 0, Math.PI / 2);
    add(new T.PlaneGeometry(L, H), pared, W / 2, H / 2, 0, 0, -Math.PI / 2);
    add(new T.PlaneGeometry(W, H), pared, 0, H / 2, L / 2, 0, Math.PI);
    // Zócalo que sigue la pendiente
    const franja = (x, ry) => {
      const g = new T.PlaneGeometry(L, 1, 26, 1), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const u = p.getX(i), z = ry > 0 ? -u : u; p.setY(i, suelo(z) + (p.getY(i) > 0 ? 1.2 : 0)); }
      g.computeVertexNormals(); add(g, zocalo, x, 0, 0, 0, ry);
    };
    franja(-W / 2 + .01, Math.PI / 2); franja(W / 2 - .01, -Math.PI / 2);
    // Techo con el óvalo
    add(new T.PlaneGeometry(W, L), new T.MeshLambertMaterial({ map: texturaTecho(T) }), 0, H, 0, Math.PI / 2);
    caja(W, .3, .3, oro, 0, H - .15, L / 2 - .15); caja(.3, .3, L, oro, -W / 2 + .15, H - .15, 0); caja(.3, .3, L, oro, W / 2 - .15, H - .15, 0);
    // Proscenio 12 × 7,5 en z = -13, telón y pantalla
    const PB = 1, PT = PB + 7.5;
    caja(1.5, H, .4, pared, -6.75, H / 2, -13); caja(1.5, H, .4, pared, 6.75, H / 2, -13); caja(12, H - PT, .4, pared, 0, (H + PT) / 2, -13);
    caja(.25, 7.5, .5, oro, -6.1, PB + 3.75, -12.9); caja(.25, 7.5, .5, oro, 6.1, PB + 3.75, -12.9); caja(12.45, .3, .5, oro, 0, PT, -12.9);
    caja(12, PB, 1.2, madera, 0, PB / 2, -12.4); caja(12, .08, .1, oro, 0, PB, -11.8);
    add(new T.PlaneGeometry(14, 10), lam('#140c0a'), 0, 5, -13.9);
    const pliegues = (w, h) => { const g = new T.PlaneGeometry(w, h, Math.round(w * 8), 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 9) * .08); g.computeVertexNormals(); return g; };
    const telon = lam('#6E1A1F');
    add(pliegues(1.5, 7.5), telon, -5.25, PB + 3.75, -13.15); add(pliegues(1.5, 7.5), telon, 5.25, PB + 3.75, -13.15);
    add(pliegues(12, 1.1), telon, 0, PT - .55, -13.1);
    const pantalla = add(new T.PlaneGeometry(SCR.w, SCR.h), new T.MeshBasicMaterial({ map: texturaPantalla(T, foto), toneMapped: false, fog: false }), SCR.x, SCR.y, SCR.z);
    // Palcos a 4,2 m en los laterales y anfiteatro al fondo
    [-1, 1].forEach(s => {
      const x = s * (W / 2 - .6);
      caja(1.2, .25, 19, madera, x, 4.2, .5);
      caja(.08, 1, 19, rojo, x - s * .6, 4.7, .5);
      caja(.14, .08, 19, oro, x - s * .6, 5.22, .5); caja(.12, .08, 19, oro, x - s * .6, 4.2, .5);
      for (let k = 0; k <= 6; k++) caja(1.2, 1.6, .06, oro, x, 5, -9 + k * 19 / 6);
    });
    caja(W, .25, 3.2, madera, 0, 4.2, 11.4); caja(W - 2.4, 1, .08, rojo, 0, 4.7, 9.8);
    caja(W - 2.4, .08, .14, oro, 0, 5.22, 9.8); caja(W - 2.4, .08, .12, oro, 0, 4.2, 9.8);
    // Butacas: 18 filas, 9 por lado, pasillo central de 1,4 m
    const N = 18 * 18, resp = new T.InstancedMesh(new T.BoxGeometry(.5, .75, .08), lam('#8E2329'), N), asi = new T.InstancedMesh(new T.BoxGeometry(.5, .12, .45), lam('#8E2329'), N);
    const o = new T.Object3D(); let n = 0;
    for (let f = 0; f < 18; f++) { const z = -7 + f * .95, y = suelo(z);
      for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const x = s * (.7 + .275 + i * .55);
        o.position.set(x, y + .45, z); o.updateMatrix(); asi.setMatrixAt(n, o.matrix);
        o.position.set(x, y + .45 + .375, z + .24); o.updateMatrix(); resp.setMatrixAt(n++, o.matrix); } }
    esc.add(resp, asi);
    // Luz de sala
    const hemi = new T.HemisphereLight(0xfff0d8, 0x3a2418, 1.6), dir = new T.DirectionalLight(0xffe2b8, 1.4);
    dir.position.set(2, 9, 6); esc.add(hemi, dir);
    const curva = new T.CatmullRomCurve3([new T.Vector3(0, 3.05, 11.5), new T.Vector3(0, 2.6, 5), new T.Vector3(0, 1.55, -2.25)]);
    Object.assign(tres, { T, r, esc, cam, hemi, dir, curva, pantalla, mira: new T.Vector3(SCR.x, SCR.y, SCR.z), q0: new T.Quaternion(), qI: new T.Quaternion(), v: new T.Vector3() });
    tamano();
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); tres.listo = false; canvas.classList.remove('listo'); escenas.sala.hidden = false; });
  }
  function tamano() {
    if (!tres.r) return;
    const w = stage.clientWidth, h = stage.clientHeight;
    tres.r.setSize(w, h, false); tres.cam.aspect = w / h; tres.cam.updateProjectionMatrix(); tres.sucio = true;
  }
  addEventListener('resize', () => { travel = Math.max(1, tour.offsetHeight - stage.offsetHeight); $('entras').style.top = TRAMOS.puerta * travel + 'px'; tamano(); });

  // Cámara paralela que hace coincidir la pantalla 3D con la pantalla de 03
  const ph = historia.querySelector('.escena .ph');
  function poseAlineada(fov) {
    const R = ph.getBoundingClientRect(), W = stage.clientWidth, H = stage.clientHeight, th = fov * Math.PI / 180;
    const d = SCR.w * H / (2 * Math.tan(th / 2) * R.width), k = 2 * d * Math.tan(th / 2) / H;
    const cx = R.left + R.width / 2, cy = R.top + R.height / 2;
    return [SCR.x - (cx - W / 2) * k, SCR.y + (cy - H / 2) * k, SCR.z + d];
  }

  let tiempos = [], ultimo = performance.now();
  function pintaSala(pS, dt) {
    const t = tres, cam = t.cam, movil = mq.matches;
    const F0 = movil ? 60 : 50, F1 = movil ? 55 : 45;
    const u = ease(seg(pS, .70, .88)), al = ease(seg(pS, .88, .97));
    cam.fov = F0 + (F1 - F0) * u;
    t.curva.getPoint(u, cam.position);
    const luz = 1 - .5 * u; t.hemi.intensity = 1.6 * luz; t.dir.intensity = 1.4 * luz;
    cam.up.set(0, 1, 0); cam.lookAt(t.mira); t.q0.copy(cam.quaternion);
    if (al > 0) {
      const [x, y, z] = poseAlineada(F1);
      cam.position.lerp(t.v.set(x, y, z), al);
      cam.quaternion.slerpQuaternions(t.q0, t.qI, al);
    }
    // Mirar alrededor
    const k = 1 - Math.exp(-dt * 8);
    mira.yaw += (mira.yawT - mira.yaw) * k; mira.pitch += (mira.pitchT - mira.pitch) * k;
    if (Math.abs(mira.yaw) > .01 || Math.abs(mira.pitch) > .01) { cam.rotateY(mira.yaw * Math.PI / 180); cam.rotateX(mira.pitch * Math.PI / 180); }
    cam.updateProjectionMatrix();
    const a0 = performance.now(); t.r.render(t.esc, cam);
    // Si va lento, bajar la resolución
    tiempos.push(performance.now() - a0 + dt * 1000 * 0); if (tiempos.length > 40) tiempos.shift();
  }
  // Rebaja de resolución si el ritmo de fotogramas cae
  let dts = [];
  function vigila(dt) {
    dts.push(dt); if (dts.length < 45) return;
    const m = dts.reduce((a, b) => a + b) / dts.length; dts = [];
    if (m > 1 / 30 && tres.dpr > .75) { tres.dpr = Math.max(.75, tres.dpr - .5); tres.r.setPixelRatio(tres.dpr); tamano(); }
  }

  /* ---------- Bucle: p se lee en rAF ---------- */
  let pS = 0, pPrev = -1, visible = true, relevo = false, dbg = null;
  new IntersectionObserver(es => es.forEach(e => (visible = e.isIntersecting)), { rootMargin: '200px 0px' }).observe(tour);
  if (DEBUG) { dbg = document.createElement('div'); dbg.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99;background:#000c;color:#0f0;font:12px/1.4 monospace;padding:6px 8px;pointer-events:none;white-space:pre'; document.body.appendChild(dbg); }

  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(.1, (now - ultimo) / 1000); ultimo = now;
    const p = clamp(-tour.getBoundingClientRect().top / travel);
    pS += (p - pS) * (1 - Math.exp(-dt * 10));
    if (Math.abs(p - pS) < 1e-4) pS = p;
    marcaCapitulo(p);
    if (!visible && !relevo) return;
    const quiere = p < TRAMOS.puerta ? 'fachada' : p < TRAMOS.taquilla ? 'puerta' : p < TRAMOS.sala ? 'taquilla' : 'sala';
    corteTick(now, quiere);

    // 01 Llegas: textos que se desvanecen y suben 40 px entre .04 y .12
    const kt = seg(pS, .04, .12);
    llegas.style.opacity = (1 - kt).toFixed(3); llegas.style.transform = `translateY(${-40 * kt}px)`;
    llegas.style.pointerEvents = kt > .5 ? 'none' : '';
    saltar.classList.toggle('on', p >= .06 && p < TRAMOS.relevo);

    // Cámara de las escenas de foto
    if (mostrada === 'fachada') imgs.fachada.style.transform = `scale(${1 + (ZOOM.fachada - 1) * ease(seg(pS, .06, .30))})`;
    if (mostrada === 'puerta') imgs.puerta.style.transform = `scale(${1 + (ZOOM.puerta - 1) * ease(seg(pS, .30, .45))})`;
    if (mostrada === 'taquilla') imgs.taquilla.style.transform = `perspective(1400px) rotateY(${(px * 3).toFixed(2)}deg) rotateX(${(-py * 3).toFixed(2)}deg) scale(${1.1 - .1 * seg(pS, .45, .62)})`;
    rotulo.classList.toggle('on', mostrada === 'taquilla' && p >= .47 && p < .60);

    // Sala 1
    enParada = mostrada === 'sala' && p >= .62 && p < .70;
    tour.classList.toggle('mira', enParada && tres.listo);
    if (!enParada) { mira.yawT = 0; mira.pitchT = 0; gesto = null; }
    sala.classList.toggle('on', mostrada === 'sala' && p >= .62 && p < .70);
    pista.classList.toggle('on', enParada && tres.listo && !mira.usado);
    const moviendo = Math.abs(mira.yaw - mira.yawT) > .02 || Math.abs(mira.pitch - mira.pitchT) > .02;
    if (tres.listo && mostrada === 'sala' && p < TRAMOS.relevo && (tres.sucio || pS !== pPrev || moviendo || (pS > .88))) {
      pintaSala(pS, dt); tres.sucio = false; vigila(dt);
    }
    pPrev = pS;

    // Relevo a 03 La historia
    const r = p >= TRAMOS.relevo && (tres.listo || tres.fallo || mostrada !== 'sala');
    if (r !== relevo) {
      relevo = r;
      if (r && mq.matches) { historia.style.transition = 'none'; historia.style.clipPath = 'inset(28.4%)'; void historia.offsetWidth; historia.style.transition = ''; requestAnimationFrame(() => (historia.style.clipPath = 'inset(0)')); }
      if (!r) historia.style.clipPath = '';
      historia.classList.toggle('relevo', r);
    }

    if (dbg) {
      let extra = '';
      if (tres.listo) {
        const R = ph.getBoundingClientRect(), v = tres.v.clone ? new tres.T.Vector3() : null, W = stage.clientWidth, H = stage.clientHeight;
        const esq = [[-1, 1], [1, -1]].map(([sx, sy]) => { v.set(SCR.x + sx * SCR.w / 2, SCR.y + sy * SCR.h / 2, SCR.z).project(tres.cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; });
        extra = `\n03   ${R.left.toFixed(1)},${R.top.toFixed(1)} ${R.width.toFixed(1)}×${R.height.toFixed(1)}\n3D   ${esq[0][0].toFixed(1)},${esq[0][1].toFixed(1)} ${(esq[1][0] - esq[0][0]).toFixed(1)}×${(esq[1][1] - esq[0][1]).toFixed(1)}\ndpr ${tres.dpr}`;
      }
      dbg.textContent = `p ${p.toFixed(3)}  pS ${pS.toFixed(3)}  ${mostrada}  ${innerWidth}×${innerHeight}${extra}`;
    }
  }
  muestra('fachada');
  requestAnimationFrame(tick);
  addEventListener('pagehide', () => { if (tres.r) { tres.r.dispose(); tres.r.forceContextLoss(); } });
}
