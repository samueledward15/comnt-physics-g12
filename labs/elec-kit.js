/* Comnt Electricity Kit — turns declarative markup into live circuits, graphs and labs.
 * Needs circuit-engine.js + circuit-draw.js first, and a registry file (e.g. ch1-data.js) that fills
 * window.EK = { circuits: {name: {parts:()=>[…], …}}, graphs: {name: {…}} }.
 *
 *   <div data-ek="circuit" data-c="closed" data-controls="flow" data-arrows="L"></div>
 *   <div data-ek="graph" data-g="qt"></div>
 *   <div data-ek="charge"></div>                      Charge Counter lab (I = Q/t)
 *   <div class="cl-lab" data-fs>…</div>               gets a full-screen button
 *   <ol class="cl-steps" data-reveal> <li data-hl="R1,A">…  highlights parts of the step's circuit as each line appears
 *
 * Everything mounts when its step is shown (comnt:step), so sizes are measured on screen. */
(function () {
  'use strict';
  const C = window.ComntCircuit, EK = window.EK || (window.EK = { circuits: {}, graphs: {} });
  const NS = 'http://www.w3.org/2000/svg';
  const AR = (document.documentElement.lang || 'ar').slice(0, 2) !== 'en';
  const el = (tag, attrs, parent, text) => { const e = document.createElementNS(NS, tag); for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
  const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const COL = { sky: '#C9E6FF', yel: '#EFD349', cur: '#FF8A7A', ele: '#8FD3FF', mint: '#7FE0A8', org: '#FFA94D', navy: '#013869', dim: 'rgba(201,230,255,.18)' };
  const fmt = C.fmt;
  const sci = (v, sig) => { if (v === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(v))); const m = v / 10 ** e; return (+m.toPrecision(sig || 3)) + ' × 10' + String(e).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]); };

  // ============ mounting ============
  const MOUNT = { circuit: mountCircuit, graph: mountGraph, charge: mountCharge };
  function mountIn(root) {
    let added = 0;
    root.querySelectorAll('[data-ek]').forEach(n => { if (n._ek) return; const f = MOUNT[n.dataset.ek]; if (f) { n._ek = true; f(n); added++; } });
    root.querySelectorAll('.cl-lab[data-fs]').forEach(fsButton);
    // the lesson engine fitted this step before the drawings existed: ask it to fit again
    if (added) requestAnimationFrame(() => requestAnimationFrame(() => dispatchEvent(new Event('resize'))));
  }
  document.addEventListener('comnt:step', e => { const s = e.detail && e.detail.step && document.getElementById(e.detail.step); if (s) requestAnimationFrame(() => mountIn(s)); });
  window.addEventListener('load', () => document.querySelectorAll('section[data-step]').forEach(s => { if (s.offsetParent) mountIn(s); }));

  // ============ circuit widget ============
  function mountCircuit(n) {
    const def = EK.circuits[n.dataset.c]; if (!def) { n.textContent = 'missing circuit ' + n.dataset.c; return; }
    n.classList.add('ek-board'); if (def.tall) n.classList.add('ek-tall');
    const svg = el('svg', { role: 'img', 'aria-label': def.aria || 'Circuit diagram' }); n.appendChild(svg);
    const controls = (n.dataset.controls || def.controls || '').split(',').filter(Boolean);
    const read = h('<div class="ek-read" hidden></div>');
    const bar = h('<div class="ek-bar"></div>');
    const opts = Object.assign({ flow: n.dataset.flow || def.flow || 'conv', arrows: (n.dataset.arrows || def.arrows || '').split(',').filter(Boolean), nodeV: n.hasAttribute('data-nodev') || !!def.nodeV, batteryState: true, ground: def.ground, points: def.points }, def.opts || {});
    opts.onChange = (r, v) => { if (def.read) { read.hidden = false; read.innerHTML = def.read(r, v, fmt); if (def.ok) read.classList.toggle('is-ok', !!def.ok(r, v)); } };
    const v = C.view(svg, def.parts(), opts);
    n._view = v;
    if (controls.includes('flow')) {
      const g = h(`<span class="ek-bar" style="padding:0"><button class="ek-pill" data-f="conv" aria-pressed="${opts.flow === 'conv'}">Current I</button><button class="ek-pill" data-f="electron" aria-pressed="${opts.flow === 'electron'}">Electrons e⁻</button></span>`);
      g.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); v.setFlow(b.dataset.f); });
      bar.appendChild(g);
    }
    if (controls.includes('nodeV')) {
      const b = h(`<button class="ek-pill ek-pill--y" aria-pressed="${opts.nodeV}">Show V at points</button>`);
      b.onclick = () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); v.setOpt('nodeV', on); };
      bar.appendChild(b);
    }
    if (def.grounds) {   // buttons that move the 0 V point
      const g = h('<span class="ek-bar" style="padding:0"></span>');
      def.grounds.forEach(([name, pt], i) => { const b = h(`<button class="ek-pill ek-pill--y" aria-pressed="${i === 0}">0 V at ${name}</button>`); b.onclick = () => { g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); v.setGround(pt); }; g.appendChild(b); });
      bar.appendChild(g);
    }
    (def.sliders || []).forEach(sl => {
      const p = v.parts.find(q => q.id === sl.id);
      const row = h(`<label class="ek-slider"><span>${sl.label}</span><input type="range" min="${sl.min}" max="${sl.max}" step="${sl.step || 1}" value="${p[sl.prop]}"><b></b></label>`);
      const out = row.querySelector('b'), inp = row.querySelector('input');
      const upd = () => { const val = +inp.value; out.textContent = fmt(val, sl.unit); v.set(sl.id, { [sl.prop]: val }); };
      inp.addEventListener('input', upd); out.textContent = fmt(p[sl.prop], sl.unit);
      n.appendChild(row);
    });
    if (bar.children.length) n.appendChild(bar);
    n.appendChild(read);
    if (def.hint) n.appendChild(h(`<div class="ek-hint">${def.hint}</div>`));
    v.solve();
    // inside a worked example: start with the highlight of the last line already showing
    const sec = n.closest('section'), shown = sec ? [...sec.querySelectorAll('.cl-steps > li[data-hl]:not(.is-hidden)')] : [];
    if (shown.length) v.highlight(shown[shown.length - 1].dataset.hl.split(','));
  }

  // ============ graph widget ============
  function mountGraph(n) {
    const g = EK.graphs[n.dataset.g]; if (!g) { n.textContent = 'missing graph ' + n.dataset.g; return; }
    n.classList.add('ek-board', 'ek-graph');
    const W = 380, H = 260, L = 52, T = 22, PW = 300, PH = 190;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': g.aria || 'Graph' }, n);
    const X = x => L + x / g.x.max * PW, Y = y => T + PH - y / g.y.max * PH;
    // grid + axes
    for (let x = 0; x <= g.x.max + 1e-9; x += g.x.step) { el('line', { x1: X(x), y1: T, x2: X(x), y2: T + PH, stroke: COL.dim }, svg); el('text', { x: X(x), y: T + PH + 18, fill: COL.sky, 'font-size': 13, 'text-anchor': 'middle', 'font-weight': 700 }, svg, g.noNums ? '' : +x.toFixed(3)); }
    for (let y = 0; y <= g.y.max + 1e-9; y += g.y.step) { el('line', { x1: L, y1: Y(y), x2: L + PW, y2: Y(y), stroke: COL.dim }, svg); if (y) el('text', { x: L - 8, y: Y(y) + 4.5, fill: COL.sky, 'font-size': 13, 'text-anchor': 'end', 'font-weight': 700 }, svg, g.noNums ? '' : +y.toFixed(3)); }
    el('line', { x1: L, y1: T + PH, x2: L + PW + 12, y2: T + PH, stroke: COL.sky, 'stroke-width': 2.5 }, svg);
    el('line', { x1: L, y1: T + PH, x2: L, y2: T - 10, stroke: COL.sky, 'stroke-width': 2.5 }, svg);
    el('text', { x: L + PW + 10, y: T + PH - 8, fill: COL.sky, 'font-size': 14, 'font-weight': 800, 'text-anchor': 'end' }, svg, g.x.label);
    el('text', { x: L + 6, y: T - 8, fill: COL.sky, 'font-size': 14, 'font-weight': 800 }, svg, g.y.label);
    const fx = el('g', {}, svg);
    g.lines.forEach(ln => {
      el('polyline', { points: ln.pts.map(([a, b]) => X(a) + ',' + Y(b)).join(' '), fill: 'none', stroke: ln.col || COL.cur, 'stroke-width': 3.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg);
      if (ln.name) { const [a, b] = ln.pts[ln.pts.length - 1]; el('text', { x: X(a) + 8, y: Y(b) + 4, fill: ln.col || COL.cur, 'font-size': 15, 'font-weight': 800 }, svg, ln.name); }
      if (ln.angle) {   // angle arc at the origin
        const r = ln.r || 40, a = ln.angle * Math.PI / 180;
        el('path', { d: `M${L + r} ${T + PH} A${r} ${r} 0 0 0 ${L + r * Math.cos(a)} ${T + PH - r * Math.sin(a)}`, fill: 'none', stroke: ln.col, 'stroke-width': 2 }, svg);
        el('text', { x: L + (r + 16) * Math.cos(a / 2) + 4, y: T + PH - (r + 12) * Math.sin(a / 2) + 5, fill: ln.col, 'font-size': 13, 'font-weight': 800 }, svg, ln.angle + '°');
      }
    });
    const yAt = (ln, x) => { const p = ln.pts; for (let i = 1; i < p.length; i++) if (x <= p[i][0] + 1e-9) { const [a, b] = p[i - 1], [c, d] = p[i]; return b + (d - b) * (x - a) / (c - a || 1); } return p[p.length - 1][1]; };
    const read = h('<div class="ek-read"></div>'); n.appendChild(read);
    if (g.hint) n.appendChild(h(`<div class="ek-hint">${g.hint}</div>`));
    if (!g.mode) { read.innerHTML = g.read ? g.read() : ''; if (!g.read) read.remove(); return; }
    const ln = g.lines[0];
    let t = g.t0 != null ? g.t0 : g.x.max / 2;
    const handle = el('g', { class: 'ek-handle' }, svg);
    function draw() {
      fx.innerHTML = '';
      const y = yAt(ln, t);
      if (g.mode === 'area') {
        const pts = [[0, 0]]; ln.pts.forEach(([a, b]) => { if (a < t) pts.push([a, b]); }); pts.push([t, y], [t, 0]);
        el('polygon', { points: pts.map(([a, b]) => X(a) + ',' + Y(b)).join(' '), fill: COL.yel, opacity: .3 }, fx);
      } else {
        el('path', { d: `M${X(0)} ${Y(0)} L${X(t)} ${Y(0)} L${X(t)} ${Y(y)}`, fill: 'none', stroke: COL.yel, 'stroke-width': 2.5, 'stroke-dasharray': '6 5' }, fx);
        el('text', { x: (X(0) + X(t)) / 2, y: Y(0) - 8, fill: COL.yel, 'font-size': 14, 'font-weight': 800, 'text-anchor': 'middle' }, fx, 'Δt');
        el('text', { x: X(t) + 8, y: (Y(0) + Y(y)) / 2 + 5, fill: COL.yel, 'font-size': 14, 'font-weight': 800 }, fx, 'Δ' + (g.dy || 'Q'));
      }
      handle.innerHTML = '';
      el('line', { x1: X(t), y1: T, x2: X(t), y2: T + PH, stroke: COL.yel, 'stroke-width': 1.5, opacity: .5 }, handle);
      el('circle', { cx: X(t), cy: Y(y), r: 7, fill: COL.yel }, handle);
      el('circle', { cx: X(t), cy: T + PH, r: 13, fill: COL.yel, stroke: COL.navy, 'stroke-width': 3 }, handle);
      el('path', { d: `M${X(t) - 5} ${T + PH} l-3 0 M${X(t) + 5} ${T + PH} l3 0`, stroke: COL.navy, 'stroke-width': 2.5 }, handle);
      read.innerHTML = g.read(t, y, area(t));
    }
    function area(x) { let s = 0; const p = ln.pts; for (let i = 1; i < p.length; i++) { const a = p[i - 1][0], c = Math.min(p[i][0], x); if (c <= a) break; s += (yAt(ln, a) + yAt(ln, c)) / 2 * (c - a); } return s; }
    function pick(ev) {
      const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
      const q = pt.matrixTransform(svg.getScreenCTM().inverse());
      const step = g.snap || g.x.step / 2;
      t = Math.max(step, Math.min(g.x.max, Math.round((q.x - L) / PW * g.x.max / step) * step));
      draw();
    }
    let drag = false;
    svg.addEventListener('pointerdown', e => { drag = true; svg.setPointerCapture(e.pointerId); pick(e); });
    svg.addEventListener('pointermove', e => { if (drag) pick(e); });
    svg.addEventListener('pointerup', () => drag = false);
    svg.style.touchAction = 'none';
    draw();
  }

  // ============ Charge Counter lab (I = Q / t) ============
  function mountCharge(n) {
    n.classList.add('ek-board');
    const E = 1.6e-19;
    const svg = el('svg', { viewBox: '0 0 600 200', role: 'img', 'aria-label': 'Charges flowing through a cross-section of a wire' }, n);
    // wire tube, fixed ions, cross-section
    el('rect', { x: 20, y: 40, width: 560, height: 110, rx: 55, fill: '#0A4A85', stroke: COL.sky, 'stroke-width': 3 }, svg);
    const ions = el('g', {}, svg);
    for (let i = 0; i < 13; i++) for (let j = 0; j < 3; j++) { const x = 62 + i * 39 + (j % 2) * 19, y = 70 + j * 25; el('circle', { cx: x, cy: y, r: 7, fill: 'none', stroke: 'rgba(201,230,255,.35)', 'stroke-width': 2 }, ions); el('text', { x, y: y + 4, fill: 'rgba(201,230,255,.45)', 'font-size': 10, 'text-anchor': 'middle', 'font-weight': 800 }, ions, '+'); }
    el('ellipse', { cx: 300, cy: 95, rx: 18, ry: 55, fill: 'rgba(239,211,73,.12)', stroke: COL.yel, 'stroke-width': 3, 'stroke-dasharray': '7 5' }, svg);
    el('text', { x: 300, y: 178, fill: COL.yel, 'font-size': 14, 'font-weight': 800, 'text-anchor': 'middle' }, svg, 'cross-section');
    const dotG = el('g', {}, svg);
    const arrow = el('text', { x: 300, y: 28, fill: COL.cur, 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle' }, svg, '');
    const dots = Array.from({ length: 42 }, (_, k) => ({ x: 30 + Math.random() * 540, y: 58 + Math.random() * 74, jx: Math.random() * 6.28, e: el('circle', { r: 5.5 }, dotG) }));
    // controls
    const ui = h(`<div>
      <div class="ek-bar"><button class="ek-pill" data-f="conv" aria-pressed="false">Current I</button><button class="ek-pill" data-f="electron" aria-pressed="true">Electrons e⁻</button></div>
      <label class="ek-slider"><span>I</span><input data-i type="range" min="0.5" max="5" step="0.5" value="1"><b></b></label>
      <label class="ek-slider"><span>t</span><input data-t type="range" min="1" max="10" step="1" value="4"><b></b></label>
      <div class="ek-bar"><button class="ek-pill ek-pill--y" data-run>▶ Run</button></div>
      <div class="ek-read"></div></div>`);
    n.appendChild(ui);
    const $ = s => ui.querySelector(s), read = $('.ek-read');
    let mode = 'electron', I = 1, T = 4, run = false, tt = 0, last = 0, raf = 0;
    const goal = n.dataset.goal ? n.dataset.goal.split(',').map(Number) : null;   // [Q, t]
    ui.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { mode = b.dataset.f; ui.querySelectorAll('[data-f]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    const sync = () => { I = +$('[data-i]').value; T = +$('[data-t]').value; $('[data-i]').nextElementSibling.textContent = I + ' A'; $('[data-t]').nextElementSibling.textContent = T + ' s'; if (!run) { tt = 0; show(); } };
    $('[data-i]').oninput = sync; $('[data-t]').oninput = sync;
    $('[data-run]').onclick = () => { tt = 0; run = true; last = 0; $('[data-run]').textContent = '▶ Run again'; };
    function show() {
      const Q = I * tt, N = Q / E;
      let s = `I = <b>${I} A</b> · t = <b>${tt.toFixed(1)} s</b> → Q = I t = <b>${+Q.toFixed(2)} C</b>`;
      if (tt > 0) s += `<br>N = Q / e = <b>${sci(N)}</b> electrons`;
      read.classList.remove('is-ok');
      if (!run && tt >= T - 1e-9 && tt > 0) {
        s = `In <b>${T} s</b>, <b>${+(I * T).toFixed(2)} C</b> passed → I = Q / t = ${+(I * T).toFixed(2)} / ${T} = <b>${I} A</b><br>N = <b>${sci(I * T / E)}</b> electrons`;
        if (goal && Math.abs(I * T - goal[0]) < 1e-9 && T === goal[1]) { s += `<br><span class="ar">✓ المهمة خلصت! ${goal[0]} C في ${goal[1]} s يعني I = ${goal[0] / goal[1]} A</span>`; read.classList.add('is-ok'); }
      }
      if (goal && tt === 0 && !run) s += `<br><span class="ar">🎯 المهمة: خلّي ${goal[0]} C تعدّي في ${goal[1]} s</span>`;
      read.innerHTML = s;
      arrow.textContent = mode === 'electron' ? '← electrons move this way' : 'conventional current I →';
      arrow.setAttribute('fill', mode === 'electron' ? COL.ele : COL.cur);
    }
    function tick(ts) {
      if (!n.isConnected) { cancelAnimationFrame(raf); return; }
      const dt = last ? Math.min(.05, (ts - last) / 1000) : 0; last = ts;
      if (run) { tt += dt * 1.6; if (tt >= T) { tt = T; run = false; } show(); }
      const v = (run ? 1 : 0.25) * (20 + 34 * I) * (mode === 'electron' ? -1 : 1);
      dots.forEach(d => {
        d.x += v * dt + Math.sin(ts / 260 + d.jx) * .5; d.y += Math.cos(ts / 300 + d.jx) * .35;
        if (d.x > 572) d.x = 28; if (d.x < 28) d.x = 572;
        d.e.setAttribute('cx', d.x.toFixed(1)); d.e.setAttribute('cy', d.y.toFixed(1));
        d.e.setAttribute('fill', mode === 'electron' ? COL.ele : COL.cur);
      });
      raf = requestAnimationFrame(tick);
    }
    sync(); raf = requestAnimationFrame(tick);
  }

  // ============ full-screen labs ============
  function fsButton(lab) {
    if (lab._fs) return; lab._fs = true;
    lab.style.position = lab.style.position || 'relative';
    const b = h(`<button class="ek-pill ek-pill--y ek-fsbtn" type="button">${AR ? '⤢ ملء الشاشة' : '⤢ Full screen'}</button>`);
    b.onclick = () => {
      const on = !lab.classList.contains('ek-fs');
      lab.classList.toggle('ek-fs', on); document.body.classList.toggle('ek-noscroll', on);
      b.textContent = on ? (AR ? '✕ رجوع للدرس' : '✕ Back') : (AR ? '⤢ ملء الشاشة' : '⤢ Full screen');
      b.classList.toggle('is-on', on);
    };
    lab.prepend(b);
  }

  // ============ worked examples: highlight parts as each line is revealed ============
  new MutationObserver(ms => ms.forEach(m => {
    const li = m.target; if (!li.matches || !li.matches('.cl-steps > li') || li.classList.contains('is-hidden')) return;
    const sec = li.closest('section'); const board = sec && sec.querySelector('[data-ek="circuit"]');
    if (board && board._view && li.dataset.hl != null) board._view.highlight(li.dataset.hl.split(','));
  })).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['class'] });

  window.ElecKit = { mountIn };
})();
