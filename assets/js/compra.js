/* Compra de entradas · 4 pasos (Sesión → Butacas → Tarifas → Pago) + entrada.
   URL: compra.html?p=<slug>[&s=<id de sesión>]. Con s se abre directamente en Butacas.
   La sala 3D (three.js) solo se descarga al elegir sesión. */
import { SALAS } from '../../sala-3d/salas.js';

const FE = window.FE, $ = id => document.getElementById(id);
const q = new URLSearchParams(location.search);
const slug = window.PELICULAS[q.get('p')] ? q.get('p') : 'el-seductor';
const peli = FE.peli(slug), ciclo = FE.ciclo(peli.ciclo);
const color = ciclo.color;
document.documentElement.style.setProperty('--c', color);
document.title = `Entradas · ${peli.t} · Cine Doré`;

const TARIFAS = [
  { id: 'general', nombre: 'General', precio: 3 },
  { id: 'reducida', nombre: 'Reducida', precio: 2 },
  { id: 'menor', nombre: 'Menor de 18', precio: 0 },
];
const euros = n => (Number.isInteger(n) ? n : n.toFixed(2).replace('.', ',')) + ' €';
const euros2 = n => n.toFixed(2).replace('.', ',') + ' €';
const STEPS = ['Sesión', 'Butacas', 'Tarifas', 'Pago'];

const st = { step: 1, ses: null, seats: [], label: '', rates: {}, descuento: 0, metodo: 'tarjeta' };
let sala = null, saMod = null;

/* ---------- Sala: ocupación de ejemplo, estable por sesión ---------- */
function fakeOccupied(hall, seed, fill = .3) {
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const out = [];
  hall.zones.forEach(z => { for (let r = 1; r <= z.rows; r++) { let n = 1; hall.blocks.forEach((cnt, b) => { for (let i = 0; i < cnt; i++, n++) {
    const central = b === 1 && r > 3 && r < z.rows - 2 && z === hall.zones[0];
    if (rnd() < (central ? fill + .2 : fill - .08)) out.push(`${z.id}${r}-${n}`);
  } }); } });
  return out.filter(id => !(hall.pmr || []).includes(id));
}
const hallOf = s => SALAS['sala-' + s.sala] || SALAS['sala-1'];
const seatInfo = (hall, id) => {
  const m = /^([A-Z])(\d+)-(\d+)$/.exec(id) || [];
  const z = hall.zones.find(z => z.id === m[1]) || hall.zones[0];
  return { zona: z === hall.zones[0] ? '' : z.label, fila: +m[2], num: +m[3] };
};
const seatTxt = (hall, id) => { const i = seatInfo(hall, id); return `${i.zona ? i.zona + ', fila' : 'Fila'} ${i.fila}, butaca ${i.num}`; };

/* ---------- Cabecera, progreso y resumen ---------- */
$('kFilm').textContent = peli.t;
function header() {
  const n = Math.min(st.step, 4);
  document.querySelectorAll('.k-prog i').forEach((b, i) => b.classList.toggle('on', i < n));
  $('prog').setAttribute('aria-valuenow', n);
  $('progTxt').textContent = st.step > 4 ? 'Compra terminada' : `Paso ${n} de 4 · ${STEPS[n - 1]}`;
  $('prog').hidden = st.step > 4;
  $('back').textContent = st.step > 4 ? '← Volver' : '← Atrás';
  const showSum = st.step >= 2 && st.step <= 4 && st.ses;
  $('kSum').hidden = !showSum;
  if (showSum) {
    $('sumFilm').textContent = peli.t;
    $("sumSes").textContent = `${FE.diaCorto(st.ses.fecha)} · ${st.ses.hora} · Sala ${st.ses.sala}`;
    $('sumTotal').textContent = st.seats.length ? `Total ${euros(total())}` : '';
    $('kDetR').innerHTML = resumenHTML();
  } else abreDet(false);
}
// Resumen desplegable (móvil): película, sesión, butacas, tarifas y total
function abreDet(o) { $('kDet').hidden = !o; $('sumTg').setAttribute('aria-expanded', o); $('kSum').classList.toggle('abierto', o); }
$('sumTg').onclick = () => abreDet($('kDet').hidden);
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('kDet').hidden) { abreDet(false); $('sumTg').focus(); } });
const precioDe = id => TARIFAS.find(t => t.id === (st.rates[id] || 'general')).precio;
const subtotal = () => st.seats.reduce((a, id) => a + precioDe(id), 0);
const total = () => Math.max(0, subtotal() - st.descuento);

function resumenHTML() {
  const hall = hallOf(st.ses);
  return `<div class="rh"><b>${FE.esc(peli.t)}</b><span>${FE.diaCorto(st.ses.fecha)} · ${st.ses.hora} · ${hall.name}</span></div>
    <div class="rl">${st.seats.map(id => { const t = TARIFAS.find(t => t.id === (st.rates[id] || 'general'));
      return `<p><span>${seatTxt(hall, id)} · ${t.nombre}</span><span>${euros(t.precio)}</span></p>`; }).join('')}
      ${st.descuento ? `<p><span>Abono / código</span><span>−${euros(st.descuento)}</span></p>` : ''}</div>
    <div class="tot"><span>Total</span><b>${euros(total())}</b></div>`;
}
function resumen() {
  const html = resumenHTML();
  document.querySelectorAll('[data-resumen]').forEach(el => (el.innerHTML = html));
  $('payBtn').textContent = total() ? `Pagar ${euros(total())}` : 'Confirmar reserva';
  header();
}

/* ---------- Navegación entre pasos ---------- */
function go(n, { push = true } = {}) {
  st.step = n;
  for (let i = 1; i <= 5; i++) $('step' + i).hidden = i !== n;
  if (n !== 2 && sala) { sala.destroy(); sala = null; }
  if (n === 2) mountSala();
  if (n === 3) rates();
  if (n === 3 || n === 4) resumen();
  if (n === 4) $('cardRow').hidden = st.metodo !== 'tarjeta';
  if (n === 5) done();
  header();
  if (push) history.pushState({ step: n, ses: st.ses?.id }, '', location.pathname + `?p=${slug}${st.ses ? '&s=' + st.ses.id : ''}`);
  scrollTo({ top: 0, behavior: 'instant' in document.documentElement.style ? 'instant' : 'auto' });
  requestAnimationFrame(() => document.querySelector(`#step${n} h1, #step${n} .s3d-title`)?.focus({ preventScroll: true }));
}
addEventListener('popstate', e => {
  const s = e.state?.step || 1;
  if (st.step === 5) { location.href = 'index.html'; return; }
  go(s === 2 && !st.ses ? 1 : s, { push: false });
});
$('back').addEventListener('click', () => {
  if (st.step === 1 || st.step === 5) { location.href = FE.urlFicha(slug); return; }
  go(st.step - 1);
});

/* ---------- Paso 1 · Sesión ---------- */
const sesiones = FE.sesionesDe(slug);
$('kPoster').innerHTML = `<img src="${FE.img(slug, 'cartel')}" alt="">
  <div><p class="k">${FE.esc(ciclo.nombre)}</p><h2>${FE.esc(peli.t)}</h2>
  ${sesiones[0] ? `<p>${sesiones[0].hora} · Sala ${sesiones[0].sala}</p>` : ''}<p>${FE.esc(peli.dir)} · ${FE.esc(peli.pais)} · ${peli.anio} · ${peli.min} min</p></div>`;
$('slist').innerHTML = sesiones.length ? sesiones.map(s => {
  const off = s.estado === 'agotado';
  return `<li><button class="sbtn" data-s="${s.id}" ${off ? 'aria-disabled="true"' : ''}>
    <span><span class="d">${FE.diaCorto(s.fecha)}</span>
    <span class="t">${s.hora}</span>
    <span class="m"><span>Sala ${s.sala}</span><span class="estado" data-e="${s.estado}">${FE.ESTADO[s.estado]}</span></span></span>
    <span class="arrow" aria-hidden="true">→</span></button></li>`;
}).join('') : '<li class="t-blg muted">No quedan sesiones de esta película. <a class="link" href="cartelera.html">Ver la cartelera</a></li>';
$('slist').addEventListener('click', e => {
  const b = e.target.closest('.sbtn'); if (!b || b.getAttribute('aria-disabled') === 'true') return;
  const s = sesiones.find(s => s.id === +b.dataset.s);
  if (st.ses?.id !== s.id) { st.seats = []; st.rates = {}; }
  st.ses = s; go(2);
});

/* ---------- Paso 2 · Butacas (sala 3D) ---------- */
async function mountSala() {
  const root = $('step2'), hall = hallOf(st.ses);
  root.innerHTML = '<p class="t-bmd muted" style="padding:40px 0">Cargando la sala…</p>';
  try {
    saMod = saMod || await import('../../sala-3d/sala-3d.js');
    if (st.step !== 2) return;
    sala?.destroy();
    root.innerHTML = '';
    sala = await saMod.mountSala3D(root, {
      hall,
      session: { date: FE.diaCorto(st.ses.fecha), time: st.ses.hora, version: peli.v },
      occupied: fakeOccupied(hall, 1000 + st.ses.id * 97, st.ses.estado === 'pocas' ? .55 : .3),
      selected: st.seats.length ? st.seats : null,
      screenImage: FE.img(slug, 'mubi'),
      cycleColor: color,
      onChange: ({ seats }) => { st.seats = seats; header(); },
      onContinue: ({ seats, label }) => { st.seats = seats; st.label = label; go(3); },
      onChangeSession: () => go(1),
    });
    root.querySelector('.s3d-title')?.setAttribute('tabindex', '-1');
  } catch (err) {
    console.error(err);
    root.innerHTML = '<p class="t-blg" style="padding:40px 0">No hemos podido cargar el plano de la sala. Recarga la página para intentarlo de nuevo.</p>';
  }
}

/* ---------- Paso 3 · Tarifas ---------- */
function rates() {
  const hall = hallOf(st.ses);
  $('rates').innerHTML = st.seats.map((id, i) => `<div class="rate" role="radiogroup" aria-labelledby="rl${i}"><p class="rate-t" id="rl${i}">${seatTxt(hall, id)}</p>
    ${TARIFAS.map(t => `<label><input type="radio" name="r${i}" value="${t.id}" data-seat="${id}" ${(st.rates[id] || 'general') === t.id ? 'checked' : ''}><b>${euros(t.precio)}</b><span>${t.nombre}</span></label>`).join('')}
  </div>`).join('');
}
$('rates').addEventListener('change', e => { const i = e.target; if (i.dataset.seat) { st.rates[i.dataset.seat] = i.value; resumen(); } });
$('codeBtn').addEventListener('click', () => {
  const open = $('codeField').hidden; $('codeField').hidden = !open; $('codeBtn').setAttribute('aria-expanded', open);
  if (open) $('code').focus();
});
$('codeApply').addEventListener('click', () => {
  const v = $('code').value.trim().toUpperCase();
  if (/^(ABONO|FE)\w{2,}/.test(v)) { st.descuento = Math.min(subtotal(), 3); $('codeMsg').textContent = 'Código aplicado: una entrada general gratis.'; $('codeMsg').classList.remove('err'); }
  else { st.descuento = 0; $('codeMsg').textContent = v ? 'Ese código no existe o ha caducado.' : 'Escribe tu código o número de abono.'; $('codeMsg').classList.add('err'); }
  resumen();
});
$('toPay').addEventListener('click', () => go(4));

/* ---------- Paso 4 · Pago ---------- */
document.querySelector('.methods').addEventListener('click', e => {
  const b = e.target.closest('[data-m]'); if (!b) return;
  st.metodo = b.dataset.m;
  document.querySelectorAll('.methods [data-m]').forEach(x => x.setAttribute('aria-checked', x === b));
  $('cardRow').hidden = st.metodo !== 'tarjeta';
  $('altPay').hidden = st.metodo === 'tarjeta';
});
$('cardNum').addEventListener('input', e => { const d = e.target.value.replace(/\D/g, '').slice(0, 16); e.target.value = d.replace(/(\d{4})(?=\d)/g, '$1 '); });
$('exp').addEventListener('input', e => { const d = e.target.value.replace(/\D/g, '').slice(0, 4); e.target.value = d.length > 2 ? d.slice(0, 2) + ' / ' + d.slice(2) : d; });
$('cvc').addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 3); });

function mark(input, ok) {
  input.setAttribute('aria-invalid', ok ? 'false' : 'true');
  const h = input.parentElement.querySelector('.hint.err'); if (h) h.hidden = ok;
  return ok;
}
$('payForm').addEventListener('submit', e => {
  e.preventDefault();
  $('payErr').hidden = true;
  let ok = mark($('mail'), /^\S+@\S+\.\S+$/.test($('mail').value));
  ok = mark($('name'), $('name').value.trim().length > 1) && ok;
  if (st.metodo === 'tarjeta' && total() > 0) {
    ok = mark($('cardNum'), $('cardNum').value.replace(/\D/g, '').length === 16) && ok;
    const ex = /^(\d{2}) \/ (\d{2})$/.exec($('exp').value);
    ok = mark($('exp'), !!ex && +ex[1] >= 1 && +ex[1] <= 12) && ok;
    ok = mark($('cvc'), $('cvc').value.length === 3) && ok;
  }
  const terms = $('terms').checked;
  $('terms').closest('.check').classList.toggle('is-err', !terms);
  if (!ok || !terms) { document.querySelector('#payForm [aria-invalid="true"]')?.focus() || (!terms && $('terms').focus()); return; }
  const btn = $('payBtn'); btn.disabled = true; btn.textContent = 'Procesando…';
  setTimeout(() => {
    btn.disabled = false;
    if (st.metodo === 'tarjeta' && /0000$/.test($('cardNum').value.replace(/\D/g, ''))) {
      resumen(); $('payErr').hidden = false; $('payErr').scrollIntoView({ block: 'center' }); mark($('cardNum'), false);
      return;
    }
    go(5);
  }, 900);
});

/* ---------- Paso 5 · Entrada ---------- */
function qr(seed) {
  // QR ilustrativo (no legible): 25×25 con los tres buscadores.
  const N = 25; let s = seed, rects = '';
  const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647;
  const finder = (x, y) => x >= 0 && x < 7 && y >= 0 && y < 7;
  const inF = (x, y) => finder(x, y) || finder(x - 18, y) || finder(x, y - 18);
  const fOn = (x, y) => { const a = x % 18 === x ? x : x - 18, b = y % 18 === y ? y : y - 18, m = Math.max(Math.abs(a - 3), Math.abs(b - 3)); return m !== 2; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const on = inF(x, y) ? fOn(x, y) : (x === 7 || y === 7 || x === 17 || y === 17) && (inF(x - 1, y) || inF(x, y - 1) || inF(x + 1, y) || inF(x, y + 1)) ? false : rnd() < .48;
    if (on) rects += `M${x} ${y}h1v1h-1z`;
  }
  return `<svg class="qr" viewBox="-1 -1 27 27" aria-hidden="true"><rect x="-1" y="-1" width="27" height="27" fill="#fff"/><path d="${rects}" fill="#000"/></svg>`;
}
function done() {
  const hall = hallOf(st.ses), n = st.seats.length;
  const d = FE.fecha(st.ses.fecha), fecha = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
  const ref = `FE-${st.ses.fecha.slice(5).replace('-', '')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const mail = $('mail').value || 'tu correo';
  $('doneTxt').textContent = `${n > 1 ? `Tus ${n} entradas están` : 'Tu entrada está'} en ${mail}. Enséñala${n > 1 ? 's' : ''} en la puerta desde el móvil.`;
  $('tickets').innerHTML = st.seats.map((id, i) => {
    const si = seatInfo(hall, id), t = TARIFAS.find(t => t.id === (st.rates[id] || 'general'));
    return `<article class="ticket" style="--r:${i % 2 ? 2 : -2}deg" aria-label="Entrada ${i + 1} de ${n}">
      <div class="shape"></div><span class="notch l"></span><span class="notch r"></span>
      <span class="side l" aria-hidden="true">ENTRADA</span><span class="side r" aria-hidden="true">ENTRADA</span>
      <div class="in">
        <p class="cap">Filmoteca Española</p><h3>Cine Doré</h3>
        <p class="film">${FE.esc(peli.t)}</p><p class="when">${fecha} · ${st.ses.hora}</p>
        <div class="grid"><div><span class="cap">Sala</span><b>${st.ses.sala}</b></div><div><span class="cap">${si.zona ? 'Anf.' : 'Fila'}</span><b>${si.zona ? 'A' : ''}${si.fila}</b></div><div><span class="cap">Butaca</span><b>${si.num}</b></div></div>
        <p class="price"><b>${euros2(t.precio)}</b><span class="cap">Tarifa ${t.nombre}</span></p>
      </div>
      <span class="troquel" aria-hidden="true"></span>
      ${qr(1234 + i * 777 + st.ses.id)}
      <p class="code cap">${ref} · ${i + 1}/${n}</p>
    </article>`;
  }).join('');
  $('wallet').onclick = () => { $('wallet').textContent = 'Añadida a la cartera ✓'; };
}

/* ---------- Arranque ---------- */
// Sin «s» en la dirección (p. ej. desde la ficha) se empieza siempre en el paso 1.
// Ojo: +null es 0, así que antes se colaba la sesión 0 y se saltaba a Butacas.
const sParam = q.get('s');
const pre = sParam !== null && sParam !== '' ? sesiones.find(s => s.id === Number(sParam) && s.estado !== 'agotado') : null;
if (pre) { st.ses = pre; history.replaceState({ step: 1 }, '', location.href); go(2); }
else { history.replaceState({ step: 1 }, '', location.href); go(1, { push: false }); }
