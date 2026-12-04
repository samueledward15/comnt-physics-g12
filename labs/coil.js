/* Lesson 2-2 lab: circular coil and solenoid builder.
   Loop: B = μNI / 2r at the centre · Solenoid: B = μNI / L = μnI at the middle of the axis. */
(function () {
  const root = document.getElementById('coil-lab');
  if (!root) return;
  const $ = s => root.querySelector(s);
  const NS = 'http://www.w3.org/2000/svg', MU = 4 * Math.PI * 1e-7;
  const el = (tag, attrs, parent, text) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
  const fmt = x => { const e = Math.floor(Math.log10(Math.abs(x))); return `${(x / Math.pow(10, e)).toFixed(2)} × 10<sup>${e}</sup>`; };
  const arrowHead = (x, y, ang, parent, color) => {
    const a1 = ang + 2.6, a2 = ang - 2.6;
    el('path', { d: `M${x + 8 * Math.cos(a1)} ${y + 8 * Math.sin(a1)} L${x} ${y} L${x + 8 * Math.cos(a2)} ${y + 8 * Math.sin(a2)}`, fill: 'none', stroke: color, 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, parent);
  };

  root.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => {
    root.querySelectorAll('[data-tab]').forEach(x => x.setAttribute('aria-pressed', x === b));
    root.querySelectorAll('[data-pane]').forEach(p => p.hidden = p.dataset.pane !== b.dataset.tab);
  }));

  // ---------- Loop (seen face-on) ----------
  const sL = $('#cl-svg1'), N1 = $('#cl-n'), I1 = $('#cl-i'), R1 = $('#cl-r'), cw = $('#cl-cw');
  let clockwise = false;
  cw.addEventListener('click', () => { clockwise = !clockwise; cw.textContent = clockwise ? 'Current: clockwise ↻' : 'Current: anticlockwise ↺'; drawLoop(); });
  function drawLoop() {
    const N = +N1.value, I = +I1.value, rcm = +R1.value;
    $('#cl-nv').textContent = N; $('#cl-iv').textContent = I; $('#cl-rv').textContent = rcm;
    sL.innerHTML = '';
    const cx = 160, cy = 113, R = 22 + rcm * 5.5;
    for (let k = 0; k < Math.min(N, 6); k++) el('circle', { cx, cy, r: R + k * 2.2, fill: 'none', stroke: '#EFD349', 'stroke-width': 2.2, opacity: 1 - k * .12 }, sL);
    // current arrows on the loop
    [0, Math.PI / 2, Math.PI, 3 * Math.PI / 2].forEach(a => {
      const x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
      const tang = clockwise ? a + Math.PI / 2 : a - Math.PI / 2;
      arrowHead(x, y, tang, sL, '#FF8A7A');
    });
    // field at the centre: anticlockwise (as seen) → out of the page (⊙), clockwise → into (⊗)
    el('circle', { cx, cy, r: 16, fill: '#FFFFFF', stroke: '#7FE0A8', 'stroke-width': 3 }, sL);
    if (!clockwise) el('circle', { cx, cy, r: 4.5, fill: '#013869' }, sL);
    else el('path', { d: `M${cx - 7} ${cy - 7}L${cx + 7} ${cy + 7}M${cx + 7} ${cy - 7}L${cx - 7} ${cy + 7}`, stroke: '#013869', 'stroke-width': 3 }, sL);
    el('text', { x: 8, y: 226, fill: '#FFFFFF', 'font-size': 12, 'font-family': 'DM Sans', 'font-weight': 800 }, sL, `Face you see = ${clockwise ? 'SOUTH pole (S)' : 'NORTH pole (N)'}`);
    const B = MU * N * I / (2 * rcm / 100);
    $('#cl-out1').innerHTML = `B = μNI / 2r = 4π×10<sup>-7</sup> × ${N} × ${I} / (2 × ${(rcm / 100).toFixed(2)}) = <b>${fmt(B)} T</b> · ${clockwise ? 'into the page ⊗' : 'out of the page ⊙'}`;
  }
  [N1, I1, R1].forEach(i => i.addEventListener('input', drawLoop));

  // ---------- Solenoid (side view) ----------
  const sS = $('#cl-svg2'), N2 = $('#cs-n'), I2 = $('#cs-i'), L2 = $('#cs-l'), core = $('#cs-core'), dirS = $('#cs-dir');
  let iron = false, rightward = true;
  core.addEventListener('click', () => { iron = !iron; core.textContent = iron ? 'Iron core: IN' : 'Iron core: out'; drawSol(); });
  dirS.addEventListener('click', () => { rightward = !rightward; drawSol(); });
  function drawSol() {
    const N = +N2.value, I = +I2.value, Lcm = +L2.value;
    $('#cs-nv').textContent = N; $('#cs-iv').textContent = I; $('#cs-lv').textContent = Lcm;
    sS.innerHTML = '';
    const W = 120 + Lcm * 3, x0 = 160 - W / 2, x1 = 160 + W / 2, top = 80, bot = 150, cy = 115;
    if (iron) el('rect', { x: x0 - 8, y: cy - 14, width: W + 16, height: 28, rx: 6, fill: '#8A9BB0', stroke: '#FFFFFF', 'stroke-width': 1.5 }, sS);
    // field lines inside (straight, parallel) — more lines when B is larger
    const B = MU * N * I / (Lcm / 100) * (iron ? 1 : 1);
    const lines = Math.max(1, Math.min(5, Math.round(Math.log10(B * 1e5) * 1.6)));
    for (let k = 0; k < lines; k++) {
      const y = cy + (k - (lines - 1) / 2) * 11;
      el('line', { x1: x0 - 22, y1: y, x2: x1 + 22, y2: y, stroke: '#7FE0A8', 'stroke-width': 2 }, sS);
      arrowHead(rightward ? x1 + 22 : x0 - 22, y, rightward ? 0 : Math.PI, sS, '#7FE0A8');
    }
    // turns
    const turns = Math.min(N, 40), step = W / turns;
    for (let k = 0; k <= turns; k++) {
      const x = x0 + k * step;
      el('ellipse', { cx: x, cy, rx: 5, ry: (bot - top) / 2, fill: 'none', stroke: '#EFD349', 'stroke-width': 1.8, opacity: .9 }, sS);
    }
    // poles: field leaves the north end
    el('text', { x: rightward ? x1 + 30 : x0 - 44, y: cy - 30, fill: '#FF8A7A', 'font-size': 22, 'font-family': 'DM Sans', 'font-weight': 800 }, sS, 'N');
    el('text', { x: rightward ? x0 - 44 : x1 + 30, y: cy - 30, fill: '#C9E6FF', 'font-size': 22, 'font-family': 'DM Sans', 'font-weight': 800 }, sS, 'S');
    el('text', { x: 14, y: 26, fill: '#FFFFFF', 'font-size': 13, 'font-family': 'DM Sans', 'font-weight': 700 }, sS, `n = N/L = ${(N / (Lcm / 100)).toFixed(0)} turns/m`);
    $('#cl-out2').innerHTML = iron
      ? `Air core: B = μNI / L = <b>${fmt(B)} T</b>. With the iron core B becomes <b>much larger</b> (μ<sub>iron</sub> ≫ μ<sub>air</sub>) — the solenoid is now an electromagnet.`
      : `B = μNI / L = 4π×10<sup>-7</sup> × ${N} × ${I} / ${(Lcm / 100).toFixed(2)} = <b>${fmt(B)} T</b>`;
  }
  [N2, I2, L2].forEach(i => i.addEventListener('input', drawSol));
  drawLoop(); drawSol();
})();
