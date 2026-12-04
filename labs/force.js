/* Lesson 2-3 lab: force on a current-carrying wire (F = BIL sin θ) and torque on a coil (τ = BIAN sin θ). */
(function () {
  const root = document.getElementById('force-lab');
  if (!root) return;
  const $ = s => root.querySelector(s);
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, parent, text) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
  const head = (x, y, ang, p, c) => { const a1 = ang + 2.6, a2 = ang - 2.6; el('path', { d: `M${x + 9 * Math.cos(a1)} ${y + 9 * Math.sin(a1)} L${x} ${y} L${x + 9 * Math.cos(a2)} ${y + 9 * Math.sin(a2)}`, fill: 'none', stroke: c, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, p); };
  const fieldArrows = (p, h) => { for (let y = 30; y < h; y += 40) { el('line', { x1: 14, y1: y, x2: 306, y2: y, stroke: '#C9E6FF', 'stroke-width': 1.4, opacity: .55 }, p); head(306, y, 0, p, '#C9E6FF'); } };

  root.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => {
    root.querySelectorAll('[data-tab]').forEach(x => x.setAttribute('aria-pressed', x === b));
    root.querySelectorAll('[data-pane]').forEach(p => p.hidden = p.dataset.pane !== b.dataset.tab);
  }));

  // ---------- Wire in a field ----------
  const s1 = $('#fl-svg1'), T1 = $('#fl-t'), I1 = $('#fl-i'), B1 = $('#fl-b');
  function drawWire() {
    const th = +T1.value, I = +I1.value, B = +B1.value / 100, L = 0.2;
    $('#fl-tv').textContent = th; $('#fl-iv').textContent = I; $('#fl-bv').textContent = B.toFixed(2);
    s1.innerHTML = ''; fieldArrows(s1, 200);
    el('text', { x: 250, y: 22, fill: '#C9E6FF', 'font-size': 13, 'font-family': 'DM Sans', 'font-weight': 700 }, s1, 'B →');
    const a = -th * Math.PI / 180, cx = 160, cy = 105, len = 85;
    const x1 = cx - len * Math.cos(a), y1 = cy - len * Math.sin(a), x2 = cx + len * Math.cos(a), y2 = cy + len * Math.sin(a);
    el('line', { x1, y1, x2, y2, stroke: '#EFD349', 'stroke-width': 7, 'stroke-linecap': 'round' }, s1);
    head(x2, y2, a, s1, '#FF8A7A');
    el('text', { x: x2 + 8, y: y2 - 8, fill: '#FF8A7A', 'font-size': 13, 'font-family': 'DM Sans', 'font-weight': 800 }, s1, 'I');
    // angle arc
    if (th > 0) el('path', { d: `M${cx + 36} ${cy} A36 36 0 0 0 ${cx + 36 * Math.cos(a)} ${cy + 36 * Math.sin(a)}`, fill: 'none', stroke: '#FFFFFF', 'stroke-width': 2 }, s1);
    el('text', { x: cx + 42, y: cy - 8, fill: '#FFFFFF', 'font-size': 13, 'font-family': 'DM Sans', 'font-weight': 700 }, s1, `θ = ${th}°`);
    const F = B * I * L * Math.sin(th * Math.PI / 180);
    // force symbol (into the page by Fleming's left hand rule for this layout)
    const fx = 60, fy = 165;
    el('circle', { cx: fx, cy: fy, r: 16, fill: F > 1e-9 ? '#7FE0A8' : '#4A5D80', stroke: '#FFFFFF', 'stroke-width': 2.5 }, s1);
    if (F > 1e-9) el('path', { d: `M${fx - 7} ${fy - 7}L${fx + 7} ${fy + 7}M${fx + 7} ${fy - 7}L${fx - 7} ${fy + 7}`, stroke: '#013869', 'stroke-width': 3 }, s1);
    el('text', { x: fx + 24, y: fy + 5, fill: '#FFFFFF', 'font-size': 13, 'font-family': 'DM Sans', 'font-weight': 700 }, s1, F > 1e-9 ? 'F: into the page' : 'F = 0 (wire ∥ B)');
    $('#fl-out1').innerHTML = `F = BIL sin θ = ${B.toFixed(2)} × ${I} × 0.2 × sin ${th}° = <b>${F.toFixed(4)} N</b>${th === 90 ? ' (maximum)' : th === 0 ? ' (zero)' : ''}`;
  }
  [T1, I1, B1].forEach(i => i.addEventListener('input', drawWire));

  // ---------- Coil torque (top view: the coil is seen edge-on as a line) ----------
  const s2 = $('#fl-svg2'), T2 = $('#ft-t'), N2 = $('#ft-n'), play = $('#ft-play');
  let theta = 90, timer = null, omega = 0;
  function drawCoil() {
    const N = +N2.value, B = 0.5, I = 1.2, A = 50e-4;
    T2.value = Math.round(theta); $('#ft-tv').textContent = Math.round(theta); $('#ft-nv').textContent = N;
    s2.innerHTML = ''; fieldArrows(s2, 210);
    const cx = 160, cy = 110, w = 70, t = theta * Math.PI / 180;
    // the normal makes angle θ with B (B points right) → the coil plane is perpendicular to the normal
    const nx = Math.cos(t), ny = -Math.sin(t), px = -ny, py = nx;
    const ax = cx + w * px, ay = cy + w * py, bx = cx - w * px, by = cy - w * py;
    el('line', { x1: ax, y1: ay, x2: bx, y2: by, stroke: '#EFD349', 'stroke-width': 7, 'stroke-linecap': 'round' }, s2);
    // side currents: one side ⊙ one side ⊗ → forces up/down (perpendicular to B)
    // side a carries current into the page (⊗) → force down; side b out of the page (⊙) → force up (F = IL × B, B to the right)
    el('circle', { cx: ax, cy: ay, r: 9, fill: '#FFFFFF', stroke: '#013869', 'stroke-width': 2 }, s2); el('path', { d: `M${ax - 4} ${ay - 4}L${ax + 4} ${ay + 4}M${ax + 4} ${ay - 4}L${ax - 4} ${ay + 4}`, stroke: '#013869', 'stroke-width': 2.5 }, s2);
    el('circle', { cx: bx, cy: by, r: 9, fill: '#FFFFFF', stroke: '#013869', 'stroke-width': 2 }, s2); el('circle', { cx: bx, cy: by, r: 3, fill: '#013869' }, s2);
    el('line', { x1: ax, y1: ay, x2: ax, y2: ay + 38, stroke: '#7FE0A8', 'stroke-width': 4 }, s2); head(ax, ay + 38, Math.PI / 2, s2, '#7FE0A8');
    el('line', { x1: bx, y1: by, x2: bx, y2: by - 38, stroke: '#7FE0A8', 'stroke-width': 4 }, s2); head(bx, by - 38, -Math.PI / 2, s2, '#7FE0A8');
    // normal (dipole moment direction)
    el('line', { x1: cx, y1: cy, x2: cx + 50 * nx, y2: cy + 50 * ny, stroke: '#FF8A7A', 'stroke-width': 3, 'stroke-dasharray': '5 4' }, s2); head(cx + 50 * nx, cy + 50 * ny, Math.atan2(ny, nx), s2, '#FF8A7A');
    el('text', { x: cx + 56 * nx - 6, y: cy + 56 * ny - 6, fill: '#FF8A7A', 'font-size': 13, 'font-family': 'DM Sans', 'font-weight': 800 }, s2, 'm_d');
    const tau = B * I * A * N * Math.sin(t);
    $('#fl-out2').innerHTML = `τ = BIAN sin θ = 0.5 × 1.2 × 50×10<sup>-4</sup> × ${N} × sin ${Math.round(theta)}° = <b>${Math.abs(tau).toFixed(3)} N·m</b> · |m<sub>d</sub>| = IAN = ${(I * A * N).toFixed(2)} A·m²${Math.abs(Math.sin(t)) < 0.02 ? ' — coil plane ⟂ B: no torque' : ''}`;
  }
  T2.addEventListener('input', () => { theta = +T2.value; stop(); drawCoil(); });
  N2.addEventListener('input', drawCoil);
  function stop() { if (timer) { cancelAnimationFrame(timer); timer = null; play.textContent = 'Release the coil ▶'; } }
  play.addEventListener('click', () => {
    if (timer) return stop();
    play.textContent = 'Stop ■'; omega = 0;
    const step = () => {                       // torque turns the dipole toward B; light damping
      omega += -0.0009 * Math.sin(theta * Math.PI / 180) * +N2.value; omega *= 0.96; theta += omega * 6;
      drawCoil(); if (Math.abs(omega) < 0.01 && Math.abs(Math.sin(theta * Math.PI / 180)) < 0.01) return stop();
      timer = requestAnimationFrame(step);
    };
    timer = requestAnimationFrame(step);
  });
  drawWire(); drawCoil();
})();
