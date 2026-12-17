/**
 * Sala 3D · Filmoteca Española / Cine Doré
 * Paso «Butacas» de la compra de entradas: plano accesible + vista 3D desde la butaca.
 *
 * Uso:
 *   import { mountSala3D } from './sala-3d.js';
 *   import { SALA_1 } from './salas.js';
 *   const sala = await mountSala3D(document.querySelector('#butacas'), {
 *     hall: SALA_1,
 *     session: { date: 'Mar 15 dic', time: '19:30', version: 'VOSE' },
 *     occupied: ['P1-1', 'P4-7'],          // del backend
 *     screenImage: '/img/el-seductor-pantalla.jpg',
 *     cycleColor: '#3C82B4',               // color del ciclo
 *     onChange: ({ seats, label }) => {},
 *     onContinue: ({ seats }) => {},       // → paso 3 Tarifas
 *     onChangeSession: () => {},           // → paso 1 Sesiones
 *   });
 *   sala.destroy();
 *
 * three.js se carga con import('three') SOLO al montar, así que no se descarga nada
 * hasta que se elige sesión. En la web con bundler: `npm i three`. Sin bundler: import map.
 * Los mismos avisos salen también como eventos DOM en el contenedor:
 *   sala3d:change · sala3d:continue · sala3d:change-session
 */

const DEFAULTS = {
  maxSeats: 8,
  suggest: 2,              // nº de butacas que se proponen al entrar (0 = ninguna)
  selected: null,          // o una lista de id para empezar con esas
  cycleColor: '#3C82B4',
  holdText: 'Te las guardamos 10 minutos',
  holdTextShort: 'Guardadas 10 min',
};

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------------------------------------------------------------- Modelo */
export function buildSeats(hall) {
  const SEAT_W = 0.55, AISLE = 1.0;
  const perRow = hall.blocks.reduce((a, b) => a + b, 0);
  const totalW = perRow * SEAT_W + (hall.blocks.length - 1) * AISLE;
  const rows = [], seats = [];
  hall.zones.forEach(zone => {
    for (let r = 0; r < zone.rows; r++) {
      const row = { zone, n: r + 1, z: zone.z0 + r * zone.dz, y: zone.y0 + r * zone.dy, seats: [] };
      let x = -totalW / 2 + SEAT_W / 2, num = 1;
      hall.blocks.forEach((cnt, b) => {
        for (let i = 0; i < cnt; i++) {
          const st = { id: `${zone.id}${row.n}-${num}`, zone, row: row.n, num, block: b, x, y: row.y, z: row.z };
          st.pmr = (hall.pmr || []).includes(st.id);
          row.seats.push(st); seats.push(st);
          x += SEAT_W; num++;
        }
        x += AISLE;
      });
      rows.push(row);
    }
  });
  return { rows, seats, byId: Object.fromEntries(seats.map(s => [s.id, s])) };
}

const isFirstZone = (hall, st) => hall.zones[0] === st.zone;
export function seatName(hall, st, { short = false } = {}) {
  const zonePrefix = isFirstZone(hall, st) ? '' : `${st.zone.label}, `;
  return short ? `${zonePrefix}F${st.row} · B${st.num}` : `${zonePrefix}${zonePrefix ? 'fila' : 'Fila'} ${st.row}, butaca ${st.num}`;
}

/** «Fila 7 · butacas 9 y 10» / corto «Fila 7 · 9 y 10» */
export function selectionLabel(hall, list) {
  if (!list.length) return { long: 'Elige en el plano', short: 'Elige butaca' };
  const rowsSet = [...new Set(list.map(st => (isFirstZone(hall, st) ? 'Fila ' : `${st.zone.label}, fila `) + st.row))];
  if (rowsSet.length === 1) {
    const n = list.map(st => st.num).sort((a, b) => a - b);
    const nums = n.length > 1 ? n.slice(0, -1).join(', ') + ' y ' + n.at(-1) : String(n[0]);
    return { long: `${rowsSet[0]} · ${n.length > 1 ? 'butacas' : 'butaca'} ${nums}`, short: `${rowsSet[0]} · ${nums}` };
  }
  return { long: `${list.length} butacas`, short: `${list.length} butacas` };
}

/** Mejor grupo de n butacas libres contiguas (mismo bloque), cerca del punto ideal: 2/3 del patio, centro. */
export function suggestSeats(hall, model, occupied, n) {
  if (!n) return [];
  const first = model.rows.filter(r => r.zone === hall.zones[0]);
  const idealRow = Math.max(1, Math.round(first.length * 0.58));
  let best = null;
  for (const row of model.rows) {
    for (let i = 0; i + n <= row.seats.length; i++) {
      const grp = row.seats.slice(i, i + n);
      if (grp.some(s => occupied.has(s.id) || s.pmr || s.block !== grp[0].block)) continue;
      const cx = grp.reduce((a, s) => a + s.x, 0) / n;
      const zonePenalty = row.zone === hall.zones[0] ? 0 : 6;
      const score = Math.abs(row.n - idealRow) * 1.2 + Math.abs(cx) * 1.5 + zonePenalty;
      if (!best || score < best.score) best = { score, ids: grp.map(s => s.id) };
    }
  }
  return best ? best.ids : [];
}

/* ---------------------------------------------------------------- Plantilla */
function template(hall, opts) {
  const s = opts.session || {};
  const sessionLine = [s.date, s.time, hall.name].filter(Boolean).join(' · ');
  return `<div class="s3d-layout">
  <div class="s3d-session-bar">
    <span>${esc(sessionLine)}</span>
    <button type="button" class="s3d-link" data-act="session">Cambiar<span class="s3d-sr"> de sesión</span></button>
  </div>
  <section class="s3d-stage" aria-label="Vista desde la butaca">
    <canvas class="s3d-canvas" aria-hidden="true"></canvas>
    <div class="s3d-hud">
      <p class="s3d-where"><span class="s3d-where-title">—</span><small class="s3d-where-meta">—</small></p>
      <button type="button" class="s3d-pill" data-act="mode" aria-pressed="false"><span class="s3d-long">Ver toda la sala</span><span class="s3d-short">Toda la sala</span></button>
    </div>
    <div class="s3d-fade" aria-hidden="true"></div>
    <p class="s3d-nogl" hidden>Tu navegador no puede mostrar la vista 3D. Puedes elegir igualmente tus butacas en el plano.</p>
  </section>
  <div class="s3d-side">
    <h2 class="s3d-title">Elige tus butacas</h2>
    <div class="s3d-session-card">
      <div>
        <p class="s3d-sc-date">${esc(s.date || '')}</p>
        <p class="s3d-sc-time">${esc(s.time || '')}</p>
        <p class="s3d-sc-meta">${esc([hall.name, s.version].filter(Boolean).join(' · '))}</p>
      </div>
      <button type="button" class="s3d-link s3d-link--light" data-act="session">Cambiar<span class="s3d-sr"> de sesión</span></button>
    </div>
    <div class="s3d-map-wrap">
      <p class="s3d-sr" id="${opts.uid}-help">Plano de la sala con la pantalla arriba. Usa las flechas para moverte entre butacas y Intro o Espacio para elegir o quitar una.</p>
      <div class="s3d-map" role="group" aria-label="Plano de ${esc(hall.name)}" aria-describedby="${opts.uid}-help"></div>
      <ul class="s3d-legend" aria-hidden="true">
        <li><i class="s3d-k-free"></i>Libre</li><li><i class="s3d-k-sel"></i>Tu butaca</li><li><i class="s3d-k-occ"></i>Ocupada</li>${hall.pmr?.length ? '<li><i class="s3d-k-pmr">\u267F\uFE0E</i>Silla de ruedas</li>' : ''}
      </ul>
    </div>
    <div class="s3d-summary">
      <div>
        <p class="s3d-chosen"><span class="s3d-long"></span><span class="s3d-short"></span></p>
        <p class="s3d-hold"><span class="s3d-long">${esc(opts.holdText)}</span><span class="s3d-short">${esc(opts.holdTextShort)}</span></p>
      </div>
      <button type="button" class="s3d-cta" data-act="continue">Continuar</button>
    </div>
  </div>
  </div>
  <p class="s3d-sr" aria-live="polite" data-live></p>`;
}

/* ---------------------------------------------------------------- Montaje */
let uidCounter = 0;
export async function mountSala3D(root, options) {
  const opts = { ...DEFAULTS, ...options, uid: 's3d' + (++uidCounter) };
  const hall = opts.hall;
  if (!hall) throw new Error('mountSala3D: falta opts.hall (ver salas.js)');
  const model = buildSeats(hall);
  const { byId } = model;
  const occupied = new Set((opts.occupied || []).filter(id => byId[id]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  root.classList.add('s3d');
  root.style.setProperty('--s3d-cycle', opts.cycleColor);
  root.innerHTML = template(hall, opts);
  const $ = sel => root.querySelector(sel);
  const live = $('[data-live]');
  const announce = msg => { live.textContent = ''; requestAnimationFrame(() => (live.textContent = msg)); };

  const initial = (opts.selected || suggestSeats(hall, model, occupied, opts.suggest)).filter(id => byId[id] && !occupied.has(id));
  const selected = new Set(initial);
  let viewId = initial.at(-1) || null;
  if (!viewId) { // sin selección: miramos desde una butaca central de referencia
    const r = model.rows.find(r => r.zone === hall.zones[0] && r.n === Math.max(1, Math.round(hall.zones[0].rows * 0.58)));
    viewId = r.seats[Math.floor(r.seats.length / 2)].id;
  }
  let mode = 'seat';

  /* ---------- Plano (HTML, botones con tabindex itinerante) ---------- */
  const map = $('.s3d-map');
  const cols = ['[lbl] 14px', ...hall.blocks.flatMap((n, i) => (i ? ['10px', `repeat(${n}, minmax(0, 1fr))`] : [`repeat(${n}, minmax(0, 1fr))`])), '14px'].join(' ');
  map.style.setProperty('--s3d-cols', cols);
  map.style.setProperty('--s3d-per-row', hall.blocks.reduce((a, b) => a + b, 0));
  const seatBtns = {};
  const screenEl = document.createElement('div');
  screenEl.className = 's3d-screen'; screenEl.setAttribute('aria-hidden', 'true'); screenEl.innerHTML = '<span>Pantalla</span>';
  map.appendChild(screenEl);
  let lastZone = null;
  model.rows.forEach(row => {
    if (row.zone !== lastZone && lastZone) {
      const z = document.createElement('div'); z.className = 's3d-zone'; z.setAttribute('aria-hidden', 'true'); z.textContent = row.zone.label; map.appendChild(z);
    }
    lastZone = row.zone;
    const rEl = document.createElement('div');
    rEl.className = 's3d-row'; rEl.setAttribute('role', 'group');
    rEl.setAttribute('aria-label', isFirstZone(hall, row.seats[0]) ? `Fila ${row.n}` : `${row.zone.label}, fila ${row.n}`);
    const lbl = n => { const l = document.createElement('span'); l.className = 's3d-rowlbl'; l.setAttribute('aria-hidden', 'true'); l.textContent = n; return l; };
    rEl.appendChild(lbl(row.n));
    row.seats.forEach((st, i) => {
      if (i && st.block !== row.seats[i - 1].block) rEl.appendChild(Object.assign(document.createElement('span'), { className: 's3d-aisle' }));
      const b = document.createElement('button');
      b.type = 'button'; b.className = 's3d-seat'; b.dataset.id = st.id; b.tabIndex = -1;
      b.setAttribute('aria-label', `Butaca ${st.num}${st.pmr ? ', espacio para silla de ruedas' : ''}${occupied.has(st.id) ? ', ocupada' : ''}`);
      if (occupied.has(st.id)) { b.classList.add('is-occ'); b.setAttribute('aria-disabled', 'true'); }
      if (st.pmr) b.classList.add('is-pmr');
      b.innerHTML = st.pmr ? '<i aria-hidden="true">\u267F\uFE0E</i>' : '<i aria-hidden="true"></i>';
      seatBtns[st.id] = b; rEl.appendChild(b);
    });
    rEl.appendChild(lbl(row.n));
    map.appendChild(rEl);
  });
  let focusId = viewId;
  seatBtns[focusId].tabIndex = 0;

  function moveFocus(id) {
    if (!seatBtns[id]) return;
    seatBtns[focusId].tabIndex = -1; focusId = id; seatBtns[id].tabIndex = 0; seatBtns[id].focus();
  }
  function neighbour(st, key) {
    const rows = model.rows; const ri = rows.findIndex(r => r.zone === st.zone && r.n === st.row);
    const row = rows[ri]; const i = row.seats.indexOf(st);
    if (key === 'ArrowLeft') return row.seats[Math.max(0, i - 1)];
    if (key === 'ArrowRight') return row.seats[Math.min(row.seats.length - 1, i + 1)];
    if (key === 'Home') return row.seats[0];
    if (key === 'End') return row.seats.at(-1);
    const nr = rows[ri + (key === 'ArrowUp' ? -1 : 1)];
    if (!nr) return st;
    return nr.seats.reduce((a, s) => (Math.abs(s.x - st.x) < Math.abs(a.x - st.x) ? s : a)); // la más cercana en x
  }
  map.addEventListener('keydown', e => {
    const b = e.target.closest('.s3d-seat'); if (!b) return;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) {
      e.preventDefault(); moveFocus(neighbour(byId[b.dataset.id], e.key).id);
    }
  });
  map.addEventListener('click', e => {
    const b = e.target.closest('.s3d-seat'); if (!b) return;
    if (focusId !== b.dataset.id) { seatBtns[focusId].tabIndex = -1; focusId = b.dataset.id; b.tabIndex = 0; }
    toggle(b.dataset.id);
  });

  /* ---------- Selección ---------- */
  function toggle(id) {
    const st = byId[id];
    if (occupied.has(id)) { announce(`${seatName(hall, st)}: ocupada.`); return; }
    if (selected.has(id)) {
      selected.delete(id);
      announce(`${seatName(hall, st)} quitada. ${selected.size ? selectionLabel(hall, [...selected].map(i => byId[i])).long : 'No tienes butacas elegidas.'}`);
      if (viewId === id && selected.size) setView([...selected].at(-1), false);
    } else {
      if (selected.size >= opts.maxSeats) { announce(`Puedes elegir hasta ${opts.maxSeats} butacas.`); return; }
      selected.add(id);
      setView(id, false);
      announce(`${seatName(hall, st)} elegida. ${viewMeta(st)}.`);
    }
    sync();
  }
  function setView(id, doSync = true) {
    viewId = id; mode = 'seat';
    if (three) { three.flash(); three.flyTo(); }
    if (doSync) sync();
  }
  function sync() {
    for (const [id, b] of Object.entries(seatBtns)) {
      const on = selected.has(id);
      b.classList.toggle('is-sel', on); b.classList.toggle('is-view', id === viewId && mode === 'seat');
      if (!occupied.has(id)) b.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    const list = [...selected].map(id => byId[id]);
    const lab = selectionLabel(hall, list);
    $('.s3d-chosen .s3d-long').textContent = lab.long;
    $('.s3d-chosen .s3d-short').textContent = lab.short;
    $('.s3d-cta').disabled = !list.length;
    const st = byId[viewId];
    $('.s3d-where-title').textContent = mode === 'seat' ? seatName(hall, st) : 'Toda la sala';
    $('.s3d-where-meta').textContent = mode === 'seat' ? viewMeta(st) : `${hall.name} · ${selected.size ? 'tus butacas en azul' : 'elige en el plano'}`;
    const mb = $('[data-act="mode"]');
    mb.setAttribute('aria-pressed', mode === 'room' ? 'true' : 'false');
    mb.querySelector('.s3d-long').textContent = mode === 'seat' ? 'Ver toda la sala' : 'Ver desde la butaca';
    mb.querySelector('.s3d-short').textContent = mode === 'seat' ? 'Toda la sala' : 'Desde la butaca';
    three?.paint();
    const detail = { seats: [...selected], label: lab.long, hall: hall.id };
    opts.onChange?.(detail);
    root.dispatchEvent(new CustomEvent('sala3d:change', { detail }));
  }
  const eyeOf = st => ({ x: st.x, y: st.y + 1.18, z: st.z - 0.05 });
  function viewMeta(st) {
    const e = eyeOf(st), cy = hall.screen.y + hall.screen.h / 2;
    const d = Math.hypot(e.x, e.y - cy, e.z);
    const off = Math.abs(Math.atan2(e.x, e.z) * 180 / Math.PI);
    return `Pantalla a ${Math.round(d)} m · ${off > 14 ? 'lateral' : off > 6 ? 'casi centrada' : 'centrada'}`;
  }

  root.addEventListener('click', e => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'mode') { mode = mode === 'seat' ? 'room' : 'seat'; three?.flyTo(); sync(); }
    if (act === 'session') { opts.onChangeSession?.(); root.dispatchEvent(new CustomEvent('sala3d:change-session')); }
    if (act === 'continue' && selected.size) {
      const detail = { seats: [...selected], label: selectionLabel(hall, [...selected].map(i => byId[i])).long, hall: hall.id };
      opts.onContinue?.(detail); root.dispatchEvent(new CustomEvent('sala3d:continue', { detail }));
    }
  });

  /* ---------- 3D ---------- */
  let three = null;
  try {
    const THREE = opts.THREE || await import('three');
    three = createScene(THREE, { root, hall, model, occupied, selected, reduce, opts, get viewId() { return viewId; }, get mode() { return mode; }, eyeOf, onPick: id => toggle(id) });
  } catch (err) {
    console.warn('[sala-3d] Sin vista 3D:', err);
    $('.s3d-canvas').hidden = true; $('.s3d-hud').hidden = true; $('.s3d-nogl').hidden = false;
  }
  sync();

  return {
    get selected() { return [...selected]; },
    view(id) { if (byId[id]) { setView(id); } },
    showRoom() { mode = 'room'; three?.flyTo(); sync(); },
    destroy() { three?.dispose(); root.innerHTML = ''; root.classList.remove('s3d'); },
  };
}

/* ---------------------------------------------------------------- Escena three.js */
function createScene(THREE, ctx) {
  const { root, hall, model, occupied, selected, reduce, opts, eyeOf } = ctx;
  const canvas = root.querySelector('.s3d-canvas');
  const stage = root.querySelector('.s3d-stage');
  const fadeEl = root.querySelector('.s3d-fade');
  const ROOM = hall.room, SCREEN = hall.screen;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#050404');
  scene.fog = new THREE.Fog('#050404', ROOM.d * 0.75, ROOM.d * 1.7);
  const camera = new THREE.PerspectiveCamera(46, 1, 0.05, 80);

  const hemi = new THREE.HemisphereLight('#6d5c50', '#0a0606', 0.55); scene.add(hemi);
  const houseLight = new THREE.DirectionalLight('#ffe2c4', 0); houseLight.position.set(-2, ROOM.h - 0.3, ROOM.d * 0.6); scene.add(houseLight); // «luces de sala» para la vista general
  const screenLight = new THREE.PointLight('#cfd8e6', 60, 30, 1.6); screenLight.position.set(0, SCREEN.y + 2.2, 2.5); scene.add(screenLight);
  const fill = new THREE.PointLight('#ffb27a', 18, 22, 1.4); fill.position.set(0, ROOM.h * 0.8, ROOM.d * 0.58); scene.add(fill);

  const mats = {};
  const mat = (c, r = .85, extra) => {
    const k = c + r + (extra ? Math.random() : '');
    return mats[k] ||= new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0, ...(extra || {}) });
  };
  const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); scene.add(b); return b; };

  // Paredes, suelo, techo
  const wallM = mat('#2a221e'), floorM = mat('#1a1412', .95);
  box(ROOM.w, 0.2, ROOM.d, floorM, 0, -0.1, ROOM.d / 2);
  const ceiling = box(ROOM.w, 0.2, ROOM.d, mat('#17110f'), 0, ROOM.h, ROOM.d / 2);
  box(0.2, ROOM.h, ROOM.d, wallM, -ROOM.w / 2, ROOM.h / 2, ROOM.d / 2);
  box(0.2, ROOM.h, ROOM.d, wallM, ROOM.w / 2, ROOM.h / 2, ROOM.d / 2);
  box(ROOM.w, ROOM.h, 0.2, wallM, 0, ROOM.h / 2, ROOM.d);
  box(ROOM.w, ROOM.h, 0.2, mat('#0d0a09'), 0, ROOM.h / 2, -0.15);
  // Pilastras y apliques (guiño al Doré modernista)
  const lampG = new THREE.SphereGeometry(0.12, 16, 12), lampM = new THREE.MeshBasicMaterial({ color: '#ffcf96' });
  for (let z = 3; z < ROOM.d; z += 3.2) for (const sx of [-1, 1]) {
    box(0.25, ROOM.h, 0.5, mat('#3a2e27', .7), sx * (ROOM.w / 2 - 0.15), ROOM.h / 2, z);
    const lamp = new THREE.Mesh(lampG, lampM); lamp.position.set(sx * (ROOM.w / 2 - 0.45), Math.min(3.6, ROOM.h * 0.5), z); scene.add(lamp);
    const pl = new THREE.PointLight('#ffb070', 1.6, 4.5, 2); pl.position.copy(lamp.position); scene.add(pl);
  }
  // Escenario, pantalla, aforillo, telón y proscenio
  box(ROOM.w - 0.4, Math.min(0.9, SCREEN.y - 0.4), 3.0, mat('#120d0b'), 0, Math.min(0.9, SCREEN.y - 0.4) / 2, 1.5);
  const tex = new THREE.TextureLoader().load(opts.screenImage || '', () => requestRender());
  tex.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN.w, SCREEN.h), new THREE.MeshBasicMaterial({ map: opts.screenImage ? tex : null, color: opts.screenImage ? '#fff' : '#d9d4c8', toneMapped: false }));
  screen.position.set(0, SCREEN.y + SCREEN.h / 2, 0.06); scene.add(screen);
  box(SCREEN.w + 0.6, 0.3, 0.05, mat('#000'), 0, SCREEN.y + SCREEN.h + 0.15, 0.08);
  box(SCREEN.w + 0.6, 0.3, 0.05, mat('#000'), 0, SCREEN.y - 0.15, 0.08);
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 8;
  const cc = cv.getContext('2d');
  for (let i = 0; i < 256; i++) { const v = 0.55 + 0.45 * Math.sin(i / 256 * Math.PI * 14); cc.fillStyle = `rgb(${Math.round(120 * v)},${Math.round(14 * v)},${Math.round(18 * v)})`; cc.fillRect(i, 0, 1, 8); }
  const ctex = new THREE.CanvasTexture(cv); ctex.colorSpace = THREE.SRGBColorSpace;
  const curtainH = Math.min(8.5, ROOM.h - 1.8);
  const curtainM = new THREE.MeshStandardMaterial({ color: '#fff', roughness: .9, map: ctex });
  for (const sx of [-1, 1]) {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(2.4, curtainH), curtainM);
    c.position.set(sx * (SCREEN.w / 2 + 1.5), curtainH / 2, 0.3); scene.add(c);
  }
  box(ROOM.w, 1.4, 0.6, mat('#3b2d25', .6), 0, ROOM.h - 1.0, 0.4);

  // Gradas
  model.rows.forEach(row => {
    if (!row.zone.balcony) box(ROOM.w - 0.4, 0.13 + row.y, row.zone.dz, floorM, 0, (0.13 + row.y) / 2 - 0.065, row.z + 0.15);
    else box(ROOM.w - 0.4, 0.3, row.zone.dz, floorM, 0, row.y - 0.15, row.z + 0.15);
  });
  hall.zones.filter(z => z.balcony).forEach(z => {
    const z0 = z.z0 - 0.65, slabY = z.y0 - 0.45;
    box(ROOM.w - 0.4, 0.5, ROOM.d - z0, mat('#1c1512'), 0, slabY, (ROOM.d + z0) / 2);
    box(ROOM.w - 0.4, 1.0, 0.18, mat('#4a3529', .55), 0, z.y0 + 0.45, z0);
    box(ROOM.w - 0.4, 0.08, 0.22, mat('#5e4631', .5), 0, z.y0 + 0.98, z0);
  });

  // Butacas instanciadas: respaldo + asiento
  const seats = model.seats;
  const backG = new THREE.BoxGeometry(0.48, 0.62, 0.09); backG.translate(0, 0.72, 0.22);
  const cushG = new THREE.BoxGeometry(0.48, 0.14, 0.44); cushG.translate(0, 0.44, 0);
  const seatM = new THREE.MeshStandardMaterial({ color: '#fff', roughness: .95 });
  const backs = new THREE.InstancedMesh(backG, seatM, seats.length);
  const cushs = new THREE.InstancedMesh(cushG, seatM, seats.length);
  scene.add(backs, cushs);
  const dummy = new THREE.Object3D();
  const C_FREE = new THREE.Color('#6a1c1f'), C_OCC = new THREE.Color('#2a1113'), C_SEL = new THREE.Color(opts.cycleColor);
  function paint() {
    hemi.intensity = ctx.mode === 'room' ? 1.6 : 0.55; houseLight.intensity = ctx.mode === 'room' ? 1.4 : 0;
    scene.fog.far = ctx.mode === 'room' ? ROOM.d * 3 : ROOM.d * 1.7; scene.fog.near = ctx.mode === 'room' ? ROOM.d * 1.5 : ROOM.d * 0.75;
    seats.forEach((st, i) => {
      const c = selected.has(st.id) ? C_SEL : occupied.has(st.id) ? C_OCC : C_FREE;
      backs.setColorAt(i, c); cushs.setColorAt(i, c);
      const hide = ctx.mode === 'seat' && st.id === ctx.viewId; // no nos tapamos con nuestra propia butaca
      dummy.position.set(st.x, hide ? -50 : st.y, st.z);
      dummy.rotation.y = Math.atan2(-st.x, st.z) * 0.35;
      dummy.updateMatrix(); backs.setMatrixAt(i, dummy.matrix); cushs.setMatrixAt(i, dummy.matrix);
    });
    backs.instanceColor.needsUpdate = cushs.instanceColor.needsUpdate = true;
    backs.instanceMatrix.needsUpdate = cushs.instanceMatrix.needsUpdate = true;
    backs.computeBoundingSphere(); cushs.computeBoundingSphere();
    requestRender();
  }

  /* Cámara */
  const target = new THREE.Vector3(0, SCREEN.y + SCREEN.h / 2, 0);
  // «Toda la sala»: desde la esquina superior trasera, pegada al techo, como si fuera una cámara de la propia sala
  const ROOM_VIEW = { pos: new THREE.Vector3(ROOM.w / 2 - 0.9, ROOM.h - 0.5, ROOM.d - 0.9), look: new THREE.Vector3(-ROOM.w * 0.08, 0.6, ROOM.d * 0.3) };
  const cam = { pos: new THREE.Vector3(), look: target.clone(), ready: false };
  let yaw = 0, pitch = 0, tw = null;
  // Con anfiteatro, si tu butaca está en el patio la cámara se pone en la esquina del techo justo encima
  // del borde del anfiteatro, para que el peto no tape el patio.
  const balcony = hall.zones.find(z => z.balcony);
  const ROOM_VIEW_PATIO = balcony && { pos: new THREE.Vector3(ROOM.w / 2 - 0.9, ROOM.h - 0.4, balcony.z0 + 1.2), look: new THREE.Vector3(-ROOM.w * 0.08, 0.4, balcony.z0 * 0.45) };
  const roomView = () => (ROOM_VIEW_PATIO && model.byId[ctx.viewId].zone !== balcony ? ROOM_VIEW_PATIO : ROOM_VIEW);
  const goal = () => (ctx.mode === 'seat' ? { pos: new THREE.Vector3(...Object.values(eyeOf(model.byId[ctx.viewId]))), look: target } : roomView());
  function flyTo() {
    const g = goal(); yaw = pitch = 0;
    if (reduce || !cam.ready) { cam.pos.copy(g.pos); cam.look.copy(g.look); cam.ready = true; requestRender(); return; }
    tw = { t0: performance.now(), d: 1100, p0: cam.pos.clone(), l0: cam.look.clone(), g };
    requestRender();
  }
  const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  function flash() {
    if (reduce) return;
    fadeEl.style.opacity = .85;
    requestAnimationFrame(() => setTimeout(() => (fadeEl.style.opacity = 0), 60));
  }

  /* Interacción: arrastrar = girar la cabeza; tocar una butaca en «toda la sala» = elegirla */
  let drag = null;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, yaw, pitch, moved: 0 }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!drag) return;
    drag.moved = Math.max(drag.moved, Math.hypot(e.clientX - drag.x, e.clientY - drag.y));
    yaw = THREE.MathUtils.clamp(drag.yaw - (e.clientX - drag.x) * 0.004, -1.1, 1.1);
    pitch = THREE.MathUtils.clamp(drag.pitch + (e.clientY - drag.y) * 0.003, -0.5, 0.5);
    requestRender();
  });
  const endDrag = e => {
    if (drag && drag.moved < 5 && ctx.mode === 'room' && e.type === 'pointerup') {
      const r = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects([backs, cushs])[0];
      if (hit) ctx.onPick(seats[hit.instanceId].id);
    }
    drag = null; requestRender();
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  /* Tamaño y bucle: solo se dibuja cuando hace falta y si está en pantalla */
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = Math.max(46, 2 * Math.atan(Math.tan(32 * Math.PI / 180) / camera.aspect) * 180 / Math.PI);
    camera.updateProjectionMatrix(); requestRender();
  }
  const ro = new ResizeObserver(resize); ro.observe(stage);
  let visible = true;
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; requestRender(); }); io.observe(stage);
  const onVis = () => requestRender(); document.addEventListener('visibilitychange', onVis);

  const lookV = new THREE.Vector3(), dir = new THREE.Vector3();
  let raf = 0, flick = 0, dirty = true;
  function requestRender() { dirty = true; if (!raf) raf = requestAnimationFrame(frame); }
  function frame(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    if (tw) {
      const k = Math.min(1, (now - tw.t0) / tw.d), e = ease(k);
      cam.pos.lerpVectors(tw.p0, tw.g.pos, e); cam.look.lerpVectors(tw.l0, tw.g.look, e);
      cam.pos.y += Math.sin(e * Math.PI) * 0.6; // pequeño arco entre butacas
      if (k === 1) tw = null;
    }
    if (!drag && !tw && (Math.abs(yaw) > 1e-3 || Math.abs(pitch) > 1e-3)) { yaw *= 0.92; pitch *= 0.92; dirty = true; }
    camera.position.copy(cam.pos);
    dir.subVectors(cam.look, cam.pos);
    const r = dir.length(), th = Math.atan2(dir.x, dir.z) + yaw, ph = Math.asin(dir.y / r) + pitch;
    lookV.set(cam.pos.x + Math.sin(th) * Math.cos(ph) * r, cam.pos.y + Math.sin(ph) * r, cam.pos.z + Math.cos(th) * Math.cos(ph) * r);
    camera.lookAt(lookV);
    const animating = !!tw || !!drag || dirty || !reduce; // el parpadeo del proyector mantiene el bucle vivo
    if (!reduce) { flick += 0.08; screenLight.intensity = 60 + Math.sin(flick * 3.1) * 2 + Math.sin(flick * 7.3) * 1.5; }
    renderer.render(scene, camera);
    dirty = false;
    if (animating && (tw || drag || !reduce || Math.abs(yaw) > 1e-3)) raf = requestAnimationFrame(frame);
  }
  resize(); flyTo(); paint();

  return {
    paint, flyTo, flash,
    dispose() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', onVis);
      scene.traverse(o => { o.geometry?.dispose(); [].concat(o.material || []).forEach(m => { m.map?.dispose(); m.dispose(); }); });
      tex.dispose(); ctex.dispose(); renderer.dispose(); renderer.forceContextLoss();
    },
  };
}
