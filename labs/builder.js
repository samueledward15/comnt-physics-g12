/* Comnt Circuit Builder — build any DC circuit on a grid and watch it work.
 * One part sits on one grid edge (between two neighbouring points). The same circuit engine
 * and the same drawing as the lessons: circuit-engine.js solves, circuit-draw.js draws.
 * State: `parts` (plain objects, a = − terminal for batteries). Saved in the URL (#c=…) for sharing
 * and in localStorage as a convenience. Presets: #p=<name>. */
(function () {
  'use strict';
  const C = window.ComntCircuit, U = 80, GX = 6, GY = 5;            // grid points x 0..6, y 0..5
  const BOX = [-64, -64, GX * U + 128, GY * U + 128];      // room for labels and chips on the outer rows
  const $ = s => document.querySelector(s);
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };

  // ---------- part types ----------
  const T = {
    wire: { pre: 'w', name: 'Wire', ar: 'سلك' },
    battery: { pre: 'B', name: 'Battery', ar: 'بطارية', def: { emf: 6, r: 0 } },
    resistor: { pre: 'R', name: 'Resistor', ar: 'مقاومة', def: { R: 6 } },
    lamp: { pre: 'L', name: 'Lamp', ar: 'لمبة', def: { R: 12, P0: 3 } },
    switch: { pre: 'K', name: 'Switch', ar: 'مفتاح', def: { closed: false } },
    rheostat: { pre: 'Rh', name: 'Rheostat', ar: 'ريوستات', def: { R: 20, max: 50 } },
    ammeter: { pre: 'A', name: 'Ammeter', ar: 'أميتر' },
    voltmeter: { pre: 'V', name: 'Voltmeter', ar: 'فولتميتر' },
  };
  const RESIST = new Set(['resistor', 'lamp', 'rheostat']);

  // ---------- presets (all on the grid) ----------
  function W(pts) {                    // wires along an axis-aligned path, split into unit edges
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      let [x, y] = pts[i]; const [x2, y2] = pts[i + 1], dx = Math.sign(x2 - x), dy = Math.sign(y2 - y);
      while (x !== x2 || y !== y2) { out.push({ type: 'wire', a: [x, y], b: [x + dx, y + dy] }); x += dx; y += dy; }
    }
    return out;
  }
  const P = (type, a, b, v) => Object.assign({ type, a, b }, T[type].def || {}, v || {});
  const PRESETS = {
    simple: { t: 'Simple circuit', ar: 'دايرة بسيطة', parts: () => [P('battery', [1, 3], [1, 2]), ...W([[1, 2], [1, 1], [2, 1]]), P('switch', [2, 1], [3, 1]), ...W([[3, 1], [5, 1], [5, 2]]), P('lamp', [5, 2], [5, 3]), ...W([[5, 3], [5, 4], [1, 4], [1, 3]])] },
    series: { t: 'Resistors in series', ar: 'مقاومات توالي', parts: () => [P('battery', [1, 3], [1, 2], { emf: 12 }), ...W([[1, 2], [1, 1]]), P('resistor', [1, 1], [2, 1], { R: 2 }), ...W([[2, 1], [3, 1]]), P('resistor', [3, 1], [4, 1], { R: 4 }), ...W([[4, 1], [5, 1], [5, 2]]), P('resistor', [5, 2], [5, 3], { R: 6 }), ...W([[5, 3], [5, 4], [4, 4]]), P('ammeter', [4, 4], [3, 4]), ...W([[3, 4], [1, 4], [1, 3]])] },
    parallel: { t: 'Lamps in parallel', ar: 'لمبات توازي', parts: () => [P('battery', [1, 3], [1, 2]), ...W([[1, 2], [1, 1]]), P('ammeter', [1, 1], [1, 0]), ...W([[1, 0], [2, 0], [2, 4]]), ...[0, 2, 4].flatMap(y => [...W([[2, y], [3, y]]), P('lamp', [3, y], [4, y], { R: 6, P0: 6, side: '-', label: false }), ...W([[4, y], [5, y]])]), ...W([[5, 0], [5, 5], [1, 5], [1, 3]])] },
    dimmer: { t: 'Rheostat dimmer', ar: 'ريوستات بيتحكم في لمبة', parts: () => [P('battery', [1, 3], [1, 2], { emf: 12 }), ...W([[1, 2], [1, 1], [2, 1]]), P('rheostat', [2, 1], [3, 1], { R: 10 }), ...W([[3, 1], [5, 1], [5, 2]]), P('lamp', [5, 2], [5, 3], { R: 12, P0: 6 }), ...W([[5, 3], [5, 4], [4, 4]]), P('ammeter', [4, 4], [3, 4]), ...W([[3, 4], [1, 4], [1, 3]])] },
    meters: { t: 'Ammeter & voltmeter', ar: 'أميتر وفولتميتر', parts: () => [P('battery', [1, 3], [1, 2]), ...W([[1, 2], [1, 1], [2, 1]]), P('ammeter', [2, 1], [3, 1]), ...W([[3, 1], [4, 1], [4, 2]]), P('resistor', [4, 2], [4, 3], { R: 4 }), ...W([[4, 2], [5, 2]]), P('voltmeter', [5, 2], [5, 3]), ...W([[5, 3], [4, 3], [4, 4], [1, 4], [1, 3]])] },
    internal: { t: 'Internal resistance', ar: 'المقاومة الداخلية', parts: () => [P('battery', [1, 3], [1, 2], { emf: 12, r: 1 }), ...W([[1, 2], [0, 2]]), P('voltmeter', [0, 2], [0, 3]), ...W([[0, 3], [1, 3]]), ...W([[1, 2], [1, 1], [2, 1]]), P('ammeter', [2, 1], [3, 1]), ...W([[3, 1], [5, 1], [5, 2]]), P('rheostat', [5, 2], [5, 3], { R: 5 }), ...W([[5, 3], [5, 4], [1, 4], [1, 3]])] },
    kirchhoff: { t: "Two batteries (Kirchhoff)", ar: 'بطاريتين (كيرشوف)', parts: () => [...W([[1, 1], [5, 1]]), P('resistor', [1, 1], [1, 2], { R: 2 }), ...W([[1, 2], [1, 3]]), P('battery', [1, 4], [1, 3], { emf: 6 }), P('resistor', [3, 1], [3, 2], { R: 3 }), ...W([[3, 2], [3, 3]]), P('battery', [3, 4], [3, 3], { emf: 2 }), ...W([[5, 1], [5, 2]]), P('resistor', [5, 2], [5, 3], { R: 5 }), ...W([[5, 3], [5, 4]]), ...W([[1, 4], [5, 4]])] },
    shorted: { t: 'A shorted resistor', ar: 'مقاومة مقصورة', parts: () => [P('battery', [1, 3], [1, 2], { emf: 12 }), ...W([[1, 2], [1, 1], [2, 1]]), P('resistor', [2, 1], [3, 1], { R: 4 }), P('resistor', [3, 1], [4, 1], { R: 8 }), ...W([[3, 1], [3, 0], [4, 0], [4, 1]]), ...W([[4, 1], [5, 1], [5, 4], [1, 4], [1, 3]])] },
    vmistake: { t: 'Fix it: the voltmeter', ar: 'صلّح الغلطة: الفولتميتر', parts: () => [P('battery', [1, 3], [1, 2]), ...W([[1, 2], [1, 1], [2, 1]]), P('voltmeter', [2, 1], [3, 1]), ...W([[3, 1], [5, 1], [5, 2]]), P('lamp', [5, 2], [5, 3]), ...W([[5, 3], [5, 4], [1, 4], [1, 3]])] },
    amistake: { t: 'Fix it: the ammeter', ar: 'صلّح الغلطة: الأميتر', parts: () => [P('battery', [1, 3], [1, 2]), ...W([[1, 2], [1, 1], [2, 1]]), P('resistor', [2, 1], [3, 1], { R: 6 }), ...W([[3, 1], [5, 1], [5, 2]]), P('lamp', [5, 2], [5, 3]), ...W([[5, 2], [4, 2]]), P('ammeter', [4, 2], [4, 3]), ...W([[4, 3], [5, 3]]), ...W([[5, 3], [5, 4], [1, 4], [1, 3]])] },
  };

  // ---------- state ----------
  let parts = [], tool = 'resistor', sel = null, probe = [], view = null, result = null;
  let game = null;                                   // Make it glow: { lv, i, hint, won }
  let undo = [], redo = [];
  const opt = { flow: 'conv', nodeV: false, values: true };
  const k = p => p[0] + ',' + p[1];
  const edgeKey = (a, b) => [k(a), k(b)].sort().join('|');
  const find = (a, b) => parts.find(p => edgeKey(p.a, p.b) === edgeKey(a, b));
  const clean = () => parts.map(p => { const o = {}; for (const key in p) if (key[0] !== '_') o[key] = Array.isArray(p[key]) ? p[key].slice() : p[key]; return o; });
  function ids() {                                   // B1, R1, R2 … in the order the parts were added
    const n = {};
    parts.forEach(p => { if (p.type === 'wire') { p.id = 'w' + (n.w = (n.w || 0) + 1); return; } const pre = T[p.type].pre; n[pre] = (n[pre] || 0) + 1; p.id = pre + n[pre]; });
  }
  function snapshot() { undo.push(JSON.stringify(clean())); if (undo.length > 80) undo.shift(); redo = []; }
  function restore(js) { parts = JSON.parse(js); sel = null; probe = []; render(); }

  // ---------- share / save ----------
  const CODE = { wire: 'w', battery: 'b', resistor: 'r', lamp: 'l', switch: 'k', rheostat: 'h', ammeter: 'a', voltmeter: 'v' };
  const VALS = { battery: ['emf', 'r'], resistor: ['R'], lamp: ['R', 'P0'], switch: ['closed'], rheostat: ['R', 'max'] };   // label side is not shared
  function encode() {
    const arr = parts.map(p => [CODE[p.type], p.a[0], p.a[1], p.b[0], p.b[1], ...(VALS[p.type] || []).map(v => v === 'closed' ? (p.closed ? 1 : 0) : p[v])]);
    return btoa(unescape(encodeURIComponent(JSON.stringify(arr)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decode(s) {
    const type = Object.fromEntries(Object.entries(CODE).map(([t, c]) => [c, t]));
    const arr = JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))));
    return arr.map(r => { const t = type[r[0]], p = P(t, [r[1], r[2]], [r[3], r[4]]); (VALS[t] || []).forEach((v, i) => { p[v] = v === 'closed' ? !!r[5 + i] : +r[5 + i]; }); return p; })
      .filter(p => inGrid(p.a) && inGrid(p.b) && Math.abs(p.a[0] - p.b[0]) + Math.abs(p.a[1] - p.b[1]) === 1);
  }
  const inGrid = q => q[0] >= 0 && q[0] <= GX && q[1] >= 0 && q[1] <= GY && Number.isInteger(q[0]) && Number.isInteger(q[1]);
  function save() { if (game) return; try { localStorage.setItem('comnt:builder', JSON.stringify(clean())); } catch (e) { } }

  // ---------- render ----------
  function render() { board(); panel(); mint(); save(); }
  function board() {
    ids();
    if (view) view.destroy();
    const arrows = opt.values ? parts.filter(p => RESIST.has(p.type)).map(p => p.id) : [];
    view = C.view($('#bd-svg'), parts, { unit: U, box: BOX, flow: opt.flow, nodeV: opt.nodeV, labels: opt.values, arrows, batteryState: true, onChange: r => { result = r; } });
    if (sel && !parts.includes(sel)) sel = null;
    if (sel) view.highlight([sel.id]);
    drawOverlay();
    $('#bd-undo').disabled = !undo.length; $('#bd-redo').disabled = !redo.length;
  }

  // overlay: grid dots, hover ghost, probe marks (on top, receives every tap)
  const ov = $('#bd-ov');
  function drawOverlay(ghost) {
    ov.innerHTML = '';
    ov.setAttribute('viewBox', BOX.join(' '));
    svgEl('rect', { x: BOX[0], y: BOX[1], width: BOX[2], height: BOX[3], fill: 'transparent' }, ov);
    const used = new Set(); parts.forEach(p => { used.add(k(p.a)); used.add(k(p.b)); });
    for (let x = 0; x <= GX; x++) for (let y = 0; y <= GY; y++) if (!used.has(x + ',' + y)) svgEl('circle', { cx: x * U, cy: y * U, r: 3.5, fill: 'rgba(201,230,255,.45)' }, ov);
    if (ghost) {
      const col = ghost.del ? '#FF8A7A' : '#EFD349';
      svgEl('line', { x1: ghost.a[0] * U, y1: ghost.a[1] * U, x2: ghost.b[0] * U, y2: ghost.b[1] * U, stroke: col, 'stroke-width': 14, 'stroke-linecap': 'round', opacity: .35 }, ov);
    }
    if (tool === 'probe') for (let x = 0; x <= GX; x++) for (let y = 0; y <= GY; y++) if (used.has(x + ',' + y)) svgEl('circle', { cx: x * U, cy: y * U, r: 7, fill: 'none', stroke: '#7FE0A8', 'stroke-width': 2, opacity: .7 }, ov);
    probe.forEach((q, i) => {
      svgEl('circle', { cx: q[0] * U, cy: q[1] * U, r: 12, fill: '#7FE0A8' }, ov);
      const t = svgEl('text', { x: q[0] * U, y: q[1] * U + 6, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, 'font-family': 'DM Sans', fill: '#013869' }, ov); t.textContent = i ? 'B' : 'A';
    });
  }

  // pointer → nearest edge / point
  function local(e) { const pt = ov.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const m = ov.getScreenCTM(); return m ? pt.matrixTransform(m.inverse()) : { x: 0, y: 0 }; }
  function nearEdge(e) {
    const { x, y } = local(e), gx = x / U, gy = y / U;
    const h = { d: Math.abs(gy - Math.round(gy)), a: [Math.floor(gx), Math.round(gy)] }; h.b = [h.a[0] + 1, h.a[1]];
    const v = { d: Math.abs(gx - Math.round(gx)), a: [Math.round(gx), Math.floor(gy)] }; v.b = [v.a[0], v.a[1] + 1];
    const c = [h, v].filter(q => inGrid(q.a) && inGrid(q.b)).sort((p, q) => p.d - q.d)[0];
    return c && c.d < 0.38 ? c : null;
  }
  function nearPoint(e) { const { x, y } = local(e), q = [Math.round(x / U), Math.round(y / U)]; return inGrid(q) && Math.hypot(x / U - q[0], y / U - q[1]) < 0.4 ? q : null; }

  ov.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || tool === 'probe') return;
    const ed = nearEdge(e); drawOverlay(ed ? { a: ed.a, b: ed.b, del: tool === 'erase' } : null);
  });
  ov.addEventListener('pointerleave', () => drawOverlay());
  ov.addEventListener('click', e => {
    if (tool === 'probe') {
      const q = nearPoint(e); if (!q) return;
      probe = probe.length >= 2 ? [q] : probe.concat([q]); drawOverlay(); panel(); return;
    }
    const ed = nearEdge(e); if (!ed) { sel = null; render(); return; }
    const old = find(ed.a, ed.b);
    if (tool === 'erase') { if (old && old.lock) { toast('This part belongs to the puzzle'); return; } if (old) { snapshot(); parts.splice(parts.indexOf(old), 1); render(); } return; }
    if (old) {
      if (old.type === 'switch' && old === sel) { snapshot(); old.closed = !old.closed; }
      sel = old; render(); return;
    }
    if (tool === 'select') { sel = null; render(); return; }
    let p;
    if (tool[0] === 'g') {                               // a part from the puzzle's tray
      const it = game.lv.tray[+tool.slice(1)];
      if (parts.filter(q => q.src === tool).length >= it.n) { toast('None left · erase one to move it'); return; }
      snapshot(); p = P(it.type, ed.a, ed.b, Object.assign({}, it.vals, { src: tool }));
    } else { snapshot(); p = P(tool, ed.a, ed.b); }
    parts.push(p);
    sel = tool === 'wire' ? null : p; render(); if (game) gameTray();
  });

  // ---------- side panel: the selected part / the probe ----------
  const fmt = C.fmt;
  function field(label, unit, val, min, max, step, on) {
    const w = document.createElement('label'); w.className = 'bd-field';
    w.innerHTML = `<span>${label}</span><input type="range" min="${min}" max="${max}" step="${step}" value="${val}"><input type="number" min="${min}" max="${max * 10}" step="${step}" value="${val}" inputmode="decimal"><i>${unit}</i>`;
    const [rg, nb] = w.querySelectorAll('input');
    let started = false;
    // live: redraw the board and the readings, but keep this slider (rebuilding it would end the drag)
    const set = v => { if (!isFinite(v) || v < min) return; if (!started) { snapshot(); started = true; } on(v); board(); reads(); mint(); save(); };
    rg.addEventListener('input', () => { nb.value = rg.value; set(+rg.value); });
    rg.addEventListener('change', () => { started = false; });
    nb.addEventListener('change', () => { rg.value = nb.value; set(+nb.value); started = false; });
    return w;
  }
  function panel() {
    const box = $('#bd-panel'); box.innerHTML = '';
    if (tool === 'probe') {
      if (probe.length < 2) { box.innerHTML = `<h3>Probe</h3><p class="ar">دوس على نقطتين في الدايرة: هقولك فرق الجهد بينهم والمقاومة المكافئة بينهم.</p>`; return; }
      const [A, B] = probe, n = result && result.ok ? result.nodes : {};
      const vA = n[k(A)], vB = n[k(B)];
      const V = vA != null && vB != null ? vA - vB : NaN;
      let Rq = C.Req(parts, A, B); if (Rq < 1e-4) Rq = 0;      // the soft solve leaves a micro-ohm where the book has 0
      box.innerHTML = `<h3>Probe A → B</h3><div class="bd-read"><b>V<sub>A</sub> − V<sub>B</sub></b><span>${isNaN(V) ? '—' : fmt(Math.abs(V) < 1e-9 ? 0 : V, 'V')}</span></div><div class="bd-read"><b>R′ between A and B</b><span>${isNaN(Rq) ? '—' : fmt(Rq, 'Ω')}</span></div><p class="ar bd-small">R′ بتتحسب والبطاريات متشالة (مكانها مقاومتها الداخلية بس).</p>`;
      return;
    }
    if (!sel) {
      if (tool[0] === 'g') { const it = game.lv.tray[+tool.slice(1)]; box.innerHTML = `<h3>${T[it.type].name}</h3><p class="ar">دوس على الخط بين أي نقطتين علشان تحطها.${it.edit ? ' وبعد ما تحطها، اختارها وغيّر قيمتها.' : ''}</p>`; return; }
      const tip = { select: 'دوس على أي قطعة علشان تعدّلها.', erase: 'دوس على أي قطعة علشان تمسحها.', wire: 'دوس على الخط بين نقطتين يتحط سلك.' }[tool];
      box.innerHTML = `<h3>${tool in T ? T[tool].name : tool === 'erase' ? 'Eraser' : 'Edit'}</h3><p class="ar">${tip || `دوس على الخط بين أي نقطتين علشان تحط <bdi>${T[tool].name}</bdi>.`}</p>`;
      return;
    }
    const p = sel, r = result && result.ok ? result.parts[p.id] : null;
    const canEdit = !game || (p.src && game.lv.tray[+p.src.slice(1)].edit);
    const h = document.createElement('div');
    h.innerHTML = `<h3>${T[p.type].name} <small>${p.id.replace(/(\d+)$/, '<sub>$1</sub>')}</small></h3>`;
    box.appendChild(h);
    if (canEdit && p.type === 'battery') { box.appendChild(field('emf', 'V', p.emf, 0, 24, 0.5, v => p.emf = v)); box.appendChild(field('r', 'Ω', p.r, 0, 5, 0.1, v => p.r = v)); }
    if (canEdit && p.type === 'resistor') box.appendChild(field('R', 'Ω', p.R, 0.5, 60, 0.5, v => p.R = v));
    if (canEdit && p.type === 'lamp') { box.appendChild(field('R', 'Ω', p.R, 1, 60, 1, v => p.R = v)); box.appendChild(field('Rated P', 'W', p.P0, 0.5, 24, 0.5, v => p.P0 = v)); }
    if (canEdit && p.type === 'rheostat') box.appendChild(field('R', 'Ω', p.R, 0, p.max, 1, v => p.R = Math.min(v, p.max)));
    const rd = document.createElement('div'); rd.id = 'bd-reads'; box.appendChild(rd); reads();
    const act = document.createElement('div'); act.className = 'bd-acts';

    if (p.type === 'switch') act.innerHTML += `<button type="button" data-a="toggle">${p.closed ? 'Open it' : 'Close it'}</button>`;
    if (p.type === 'battery' && !game) act.innerHTML += `<button type="button" data-a="flip">Flip + / −</button>`;
    if (!p.lock) act.innerHTML += `<button type="button" data-a="del" class="bd-del">Delete</button>`;
    else act.innerHTML += `<span class="ar bd-small">القطعة دي جزء من اللغز، مش هتتشال.</span>`;
    act.addEventListener('click', e => {
      const a = e.target.dataset.a; if (!a) return; snapshot();
      if (a === 'toggle') p.closed = !p.closed;
      if (a === 'flip') [p.a, p.b] = [p.b, p.a];
      if (a === 'del') { parts.splice(parts.indexOf(p), 1); sel = null; }
      render(); if (game) gameTray();
    });
    box.appendChild(act);
  }

  function reads() {
    const box = document.getElementById('bd-reads'); if (!box || !sel) return;
    const p = sel, r = result && result.ok ? result.parts[p.id] : null, rows = [];
    if (!r) { box.innerHTML = ''; return; }
      if (p.type === 'ammeter') rows.push(['Reading', fmt(r.reading, 'A')]);
      else if (p.type === 'voltmeter') rows.push(['Reading', fmt(r.reading, 'V')]);
      else if (p.type !== 'wire') {
        rows.push(['I', fmt(Math.abs(r.I) < 1e-9 ? 0 : Math.abs(r.I), 'A')]);
        if (p.type !== 'switch') rows.push([p.type === 'battery' ? 'V (terminals)' : 'V', fmt(Math.abs(r.V) < 1e-9 ? 0 : Math.abs(r.V), 'V')]);
        if (RESIST.has(p.type)) rows.push(['P', fmt(Math.abs(r.P) < 1e-9 ? 0 : Math.abs(r.P), 'W')]);
        if (p.type === 'battery') rows.push(['State', r.state === 'charging' ? 'charging' : r.state === 'discharging' ? 'giving energy' : 'no current']);
      } else rows.push(['I', fmt(Math.abs(r.I) < 1e-9 ? 0 : Math.abs(r.I), 'A')]);
    box.innerHTML = rows.map(([a, b]) => `<div class="bd-read"><b>${a}</b><span>${b}</span></div>`).join('');
  }

  // ---------- Dr. Mint: what is going on in this circuit ----------
  function zeroGroups(list) {               // grid points joined by 0-Ω parts share a node
    const par = {}, f = q => par[q] === undefined || par[q] === q ? (par[q] = q) : (par[q] = f(par[q]));
    list.forEach(p => { if (p.type === 'wire' || (p.type === 'switch' && p.closed) || p.type === 'ammeter') par[f(k(p.a))] = f(k(p.b)); });
    return f;
  }
  const solveQuiet = list => C.solve(list);
  function mint() {
    const out = [], say = (cls, html) => out.push(`<p class="bd-m bd-m--${cls}">${html}</p>`);
    const bats = parts.filter(p => p.type === 'battery');
    const name = p => `<bdi>${p.id.replace(/(\d+)$/, '<sub>$1</sub>')}</bdi>`;
    if (!parts.length) say('tip', 'اختار قطعة من الدرج اللي تحت، ودوس على الخط بين أي نقطتين علشان تتحط. أو افتح دايرة جاهزة من <strong>Presets</strong>.');
    else if (!bats.length) say('tip', 'مفيش بطارية: حط واحدة علشان يمشي تيار.');
    else if (!result || !result.ok || bats.some(b => Math.abs(result.parts[b.id].I) > 500)) say('warn', '<strong>Short circuit!</strong> في سلك (أو أميتر) واصل قطبين البطارية ببعض من غير مقاومة، فالتيار نظريًا ملوش نهاية. شيله أو حط مقاومة في طريقه.');
    else {
      const R = result.parts, live = bats.some(b => Math.abs(R[b.id].I) > 1e-9);
      const resist0 = parts.filter(p => RESIST.has(p.type));
      const vmBlocks = parts.some(vm => { if (vm.type !== 'voltmeter') return false; const s = solveQuiet(clean().map(q => q.id === vm.id ? Object.assign(q, { type: 'wire' }) : q)); return s.ok && resist0.some(q => Math.abs(R[q.id].I) < 1e-9 && Math.abs(s.parts[q.id].I) > 1e-6); });
      if (!live && !vmBlocks) {
        const open = parts.find(p => p.type === 'switch' && !p.closed);
        if (open) say('tip', `المفتاح ${name(open)} مفتوح: اختاره ودوس عليه تاني علشان يقفل الدايرة، أو استخدم زرار <strong><bdi>Close it</bdi></strong>.`);
        else say('tip', 'مفيش تيار: الدايرة مفتوحة. لازم يبقى في مسار مقفول يطلع من <span class="en">+</span> ويرجع لـ <span class="en">−</span>.');
      }
      const resist = parts.filter(p => RESIST.has(p.type)), reported = new Set();
      parts.filter(p => p.type === 'voltmeter').forEach(vm => {
        const alt = clean().map(q => q.id === vm.id ? Object.assign(q, { type: 'wire' }) : q), s = solveQuiet(alt);
        // in series it blocks the path: some part carries no current now and would carry it through a wire; across a part (correct) a wire would short that part instead
        if (s.ok && resist.some(q => Math.abs(R[q.id].I) < 1e-9 && Math.abs(s.parts[q.id].I) > 1e-6) && !resist.some(q => Math.abs(R[q.id].I) > 1e-6 && Math.abs(s.parts[q.id].I) < 1e-9)) say('warn', `الفولتميتر ${name(vm)} متوصّل <strong>على التوالي</strong>: مقاومته كبيرة جدًا فبيقطع التيار. وصّله <strong>على التوازي</strong> مع الجزء اللي عايز تقيس جهده.`);
      });
      parts.filter(p => p.type === 'ammeter').forEach(am => {
        const s = solveQuiet(clean().filter(q => q.id !== am.id));
        const hit = s.ok ? resist.filter(q => Math.abs(R[q.id].I) < 1e-9 && Math.abs(s.parts[q.id].I) > 1e-6) : [];
        if (hit.length) { hit.forEach(q => reported.add(q.id)); say('warn', `الأميتر ${name(am)} متوصّل <strong>على التوازي</strong> مع ${hit.map(name).join(' و ')}: مقاومته تقريبًا صفر فبيقصرها (shorts it). الأميتر مكانه <strong>على التوالي</strong>.`); }
      });
      if (live) {
        const f = zeroGroups(parts);
        resist.filter(q => !reported.has(q.id) && Math.abs(R[q.id].I) < 1e-9 && f(k(q.a)) === f(k(q.b))).forEach(q => say('info', `${name(q)} مقصورة (<bdi>shorted</bdi>): في سلك واصل طرفيها ببعض، فالتيار كله بيعدّي في السلك ومفيش تيار فيها.`));
        bats.filter(b => R[b.id].state === 'charging').forEach(b => say('info', `البطارية ${name(b)} <strong>بتتشحن</strong>: التيار داخل لها من قطبها الموجب.`));
        parts.filter(p => p.type === 'lamp' && Math.abs(R[p.id].P) > 2 * p.P0).forEach(l => say('warn', `اللمبة ${name(l)} هتتحرق! بتاخد <bdi>${fmt(Math.abs(R[l.id].P), 'W')}</bdi>، أكتر من ضعف قدرتها (<bdi>${fmt(l.P0, 'W')}</bdi>).`));
        if (!out.length) {
          const I = bats.reduce((s, b) => s + Math.max(0, R[b.id].I), 0);
          say('ok', `الدايرة شغالة ✓ التيار اللي طالع من ${bats.length > 1 ? 'البطاريات' : 'البطارية'} = <bdi>${fmt(I, 'A')}</bdi>. دوس على أي قطعة تشوف التيار والجهد بتوعها.`);
        }
      }
    }
    $('#bd-mint').innerHTML = out.slice(0, 3).join('');
    if (game) gameCheck();
  }

  // ---------- toolbar, tray, view options ----------
  function pick(b) {
    tool = b.dataset.tool; if (tool !== 'probe') probe = []; if (tool !== 'select') sel = null;
    document.querySelectorAll('[data-tool]').forEach(x => x.setAttribute('aria-pressed', x === b));
    render();
  }
  document.querySelector('.bd-tray').addEventListener('click', e => { const b = e.target.closest('[data-tool]'); if (b) pick(b); });
  $('#bd-undo').addEventListener('click', () => { if (!undo.length) return; redo.push(JSON.stringify(clean())); restore(undo.pop()); });
  $('#bd-redo').addEventListener('click', () => { if (!redo.length) return; undo.push(JSON.stringify(clean())); restore(redo.pop()); });
  $('#bd-clear').addEventListener('click', () => { if (game) { gameLoad(game.i, true); return; } if (!parts.length) return; snapshot(); parts = []; sel = null; probe = []; render(); toast('Board cleared · Undo brings it back'); });
  const pre = $('#bd-presets');
  pre.innerHTML = '<option value="">Presets…</option>' + Object.entries(PRESETS).map(([id, q]) => `<option value="${id}">${q.t} · ${q.ar}</option>`).join('');
  pre.addEventListener('change', () => { if (!pre.value) return; if (game) { gameLoad(+pre.value); return; } load(pre.value); pre.value = ''; });
  function load(id) { if (parts.length) snapshot(); parts = PRESETS[id].parts(); sel = null; probe = []; render(); }
  $('#bd-share').addEventListener('click', async () => {
    const url = location.href.split('#')[0] + '#c=' + encode();
    try { if (navigator.share && matchMedia('(pointer:coarse)').matches) { await navigator.share({ title: 'My circuit · Comnt Physics', url }); return; } } catch (e) { return; }
    try { await navigator.clipboard.writeText(url); toast('Link copied ✓ send it to anyone'); } catch (e) { prompt('Copy this link:', url); }
  });
  document.querySelectorAll('[data-opt]').forEach(b => b.addEventListener('click', () => {
    const [key, val] = b.dataset.opt.split(':');
    opt[key] = val === undefined ? !opt[key] : val;
    syncOpts(); const keep = sel; render(); sel = keep;
  }));
  function syncOpts() { document.querySelectorAll('[data-opt]').forEach(b => { const [key, val] = b.dataset.opt.split(':'); b.setAttribute('aria-pressed', val === undefined ? !!opt[key] : opt[key] === val); }); }
  function toast(s) { const t = $('#bd-toast'); t.textContent = s; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2400); }
  document.addEventListener('keydown', e => {
    if (e.target.matches('input, select')) return;
    if ((e.key === 'Delete' || e.key === 'Backspace') && sel) { snapshot(); parts.splice(parts.indexOf(sel), 1); sel = null; render(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); $(e.shiftKey ? '#bd-redo' : '#bd-undo').click(); }
  });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { const keep = sel; render(); sel = keep; }, 150); });

  // ---------- Make it glow: puzzles on the same board (#g, #g=<level id>, #g=<lesson id>) ----------
  const GKEY = 'comnt:g12:glow';
  const gBest = () => { try { return JSON.parse(localStorage.getItem(GKEY) || '{}') || {}; } catch (e) { return {}; } };
  const stars = n => '★'.repeat(n) + '☆'.repeat(3 - n);
  const STAR = on => `<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" fill="${on ? '#EFD349' : 'none'}" stroke="${on ? '#C99A00' : '#B8C7D6'}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  const starsHtml = n => [0, 1, 2].map(i => STAR(i < n)).join('');
  function gameStart(id) {
    const L = window.ComntGlow, best = gBest();
    document.body.classList.add('bd--game');
    $('.bd-top h1').textContent = 'Make it glow';
    $('#bd-share').style.display = 'none';
    $('#bd-clear').title = 'Start the level again'; $('#bd-clear').setAttribute('aria-label', 'Start the level again');
    document.querySelectorAll('.bd-tray [data-tool]').forEach(b => { if (b.dataset.tool in T && b.dataset.tool !== 'wire') b.style.display = 'none'; });
    const card = document.createElement('div'); card.className = 'bd-card bd-game'; card.id = 'bd-game';
    const place = () => { if (innerWidth < 900) $('.bd-stage').before(card); else $('.bd-side').prepend(card); };
    place(); addEventListener('resize', place);
    let i = L.findIndex(l => l.id === id);
    if (i < 0) i = L.findIndex(l => l.lesson === id);
    if (i < 0) i = Math.max(0, L.findIndex(l => !best[l.id]));
    gameLoad(i);
  }
  function gameLoad(i, again) {
    const L = window.ComntGlow, lv = L[i];
    const h = !!(again && game && game.i === i && game.hint);
    game = { lv, i, hint: h, showHint: h, won: false };
    parts = lv.parts().map(p => Object.assign(p, { lock: true })).concat(lv.start ? lv.start() : []);
    undo = []; redo = []; sel = null; probe = [];
    history.replaceState(null, '', location.pathname + '#g=' + lv.id);
    const best = gBest();
    pre.innerHTML = L.map((l, j) => `<option value="${j}"${j === i ? ' selected' : ''}>${j + 1}. ${l.t}${best[l.id] ? ' ' + stars(best[l.id]) : ''}</option>`).join('');
    gameTray();
    const first = document.querySelector('.bd-tray [data-tool^="g"]'); if (first) pick(first); else render();
  }
  function gameTray() {
    const tray = $('.bd-tray'), lv = game.lv;
    tray.querySelectorAll('[data-tool^="g"]').forEach(b => b.remove());
    const wire = tray.querySelector('[data-tool="wire"]');
    lv.tray.slice().reverse().forEach((it, r) => {
      const j = lv.tray.length - 1 - r, key = 'g' + j, left = it.n - parts.filter(q => q.src === key).length;
      const b = tray.querySelector(`[data-tool="${it.type}"]`).cloneNode(true);
      b.style.display = ''; b.dataset.tool = key; b.setAttribute('aria-pressed', tool === key);
      const v = it.vals || {}, lab = it.type === 'resistor' ? v.R + ' Ω' : it.type === 'lamp' ? v.R + ' Ω · ' + v.P0 + ' W' : T[it.type].name;
      b.lastChild.textContent = lab;
      const n = document.createElement('i'); n.className = 'bd-left'; n.textContent = '×' + left; b.appendChild(n);
      if (!left) b.classList.add('bd-tool--out');
      wire.after(b);
    });
  }
  function gameS(list, res) {
    if (!res || !res.ok || res.shorted) return null;
    return { r: res, t: tag => res.parts[list.find(p => p.tag === tag).id], of: type => list.filter(p => p.type === type).map(p => res.parts[p.id]),
      sw: closed => { const l2 = list.map(p => p.type === 'switch' ? Object.assign({}, p, { closed }) : p); return gameS(l2, C.solve(l2)); } };
  }
  function gameCheck() {
    const lv = game.lv, S = gameS(clean(), result);
    let win = false, read = '—';
    try { if (S) { win = !!lv.check(S); read = lv.show(S); } } catch (e) { win = false; }
    if (win && !game.won) {
      game.won = true;
      const used = parts.filter(p => !p.lock && p.type !== 'wire').length;
      game.stars = 1 + (game.hint ? 0 : 1) + (used <= lv.par ? 1 : 0);
      const best = gBest(); if (!best[lv.id] || best[lv.id] < game.stars) { best[lv.id] = game.stars; try { localStorage.setItem(GKEY, JSON.stringify(best)); } catch (e) { } }
      pre.options[game.i].textContent = `${game.i + 1}. ${lv.t} ${stars(best[lv.id])}`;
      toast(`Solved · ${game.stars} / 3 stars`);
    }
    const L = window.ComntGlow, last = game.i === L.length - 1;
    $('#bd-game').innerHTML = `<div class="bd-gtop"><small>Level ${game.i + 1} / ${L.length}</small><h3>${lv.t}</h3></div>
      <p class="ar">${lv.goal}</p>
      <div class="bd-read bd-goal${win ? ' is-win' : ''}"><b>${win ? 'Solved ✓' : 'Now'}</b><span>${read}</span></div>
      ${game.won ? `<p class="bd-stars" role="img" aria-label="${game.stars} of 3 stars">${starsHtml(game.stars)}</p><p class="ar bd-small">نجمة للحل · نجمة لو من غير تلميح · نجمة لو بأقل عدد قطع (${lv.par}).</p>` : ''}
      ${game.showHint ? `<p class="ar bd-hint">${lv.hint}</p>` : ''}
      <div class="bd-acts">${game.showHint || game.won ? '' : '<button type="button" data-g="hint">Hint · تلميح</button>'}<button type="button" data-g="reset">Start again</button>${game.won ? (last ? '<span class="ar bd-small">خلّصت كل المستويات</span>' : '<button type="button" data-g="next" class="bd-next">Next level →</button>') : ''}</div>`;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-g]'); if (!b || !game) return;
    if (b.dataset.g === 'hint') { game.hint = true; game.showHint = true; gameCheck(); }
    if (b.dataset.g === 'reset') gameLoad(game.i, true);
    if (b.dataset.g === 'next') gameLoad(game.i + 1);
  });

  addEventListener('hashchange', () => { if (/^#(g|p=|c=)/.test(location.hash)) location.reload(); });

  // ---------- start ----------
  function start() {
    const h = location.hash.slice(1), m = /^c=(.+)$/.exec(h), pm = /^p=(\w+)$/.exec(h), gm = /^g(?:=(\w+))?$/.exec(h);
    if (gm && window.ComntGlow) { syncOpts(); gameStart(gm[1]); return; }
    try {
      if (m) { parts = decode(m[1]); history.replaceState(null, '', location.pathname); }
      else if (pm && PRESETS[pm[1]]) parts = PRESETS[pm[1]].parts();
      else { const s = JSON.parse(localStorage.getItem('comnt:builder') || 'null'); parts = Array.isArray(s) && s.length ? s : PRESETS.simple.parts(); }
    } catch (e) { parts = PRESETS.simple.parts(); }
    syncOpts(); render();
  }
  window.ComntBuilder = { PRESETS, encode, decode, get parts() { return parts; }, load };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
})();
