/* Lesson 2-1 lab: magnetic field of a straight wire + two parallel wires (neutral point).
   SVG only, no libraries. mu0 = 4π×10⁻⁷ Wb/A·m, so B = 2×10⁻⁷ I / d (air). */
(function () {
  const root = document.getElementById('wire-lab');
  if (!root) return;
  const $ = s => root.querySelector(s);
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const fmt = x => { if (x === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(x))); const m = x / Math.pow(10, e); return `${m.toFixed(2)} × 10<sup>${e}</sup>`; };

  // ---------- Tabs ----------
  root.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => {
    root.querySelectorAll('[data-tab]').forEach(x => x.setAttribute('aria-pressed', x === b));
    root.querySelectorAll('[data-pane]').forEach(p => p.hidden = p.dataset.pane !== b.dataset.tab);
  }));

  // ---------- Pane 1: one wire ----------
  const s1 = $('#wl-svg1'), I1 = $('#wl-i'), D1 = $('#wl-d'), dirBtn = $('#wl-dir');
  let out = true; // current out of the page (dot) or into it (cross)
  dirBtn.addEventListener('click', () => { out = !out; dirBtn.textContent = out ? 'Current: out of page ⊙' : 'Current: into page ⊗'; draw1(); });
  function draw1() {
    const I = +I1.value, dcm = +D1.value, d = dcm / 100;
    $('#wl-iv').textContent = I; $('#wl-dv').textContent = dcm;
    s1.innerHTML = '';
    const cx = 160, cy = 120, px = 11; // 11 px per cm, view ≈ 14 cm radius
    // field rings: equal steps of B → rings crowd near the wire and with more current
    const dB = 4e-6;
    let lastR = 1e9, n = 0;
    for (let k = 1; k <= 60; k++) {
      const r = 2e-7 * I / (k * dB) * 100 * px;   // radius where B = k·ΔB → rings crowd near the wire and with more current
      if (r < 18) break; if (r > 150) continue;
      if (lastR - r < 7) continue;                 // keep rings readable
      lastR = r; n++;
      el('circle', { cx, cy, r, fill: 'none', stroke: '#C9E6FF', 'stroke-width': 1.6, opacity: .75 }, s1);
      // arrow tangent to the ring: counter-clockwise (seen from above) when the current is out of the page
      const a = -Math.PI / 2 - 0.55 * n, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
      const sgn = out ? -1 : 1;                    // CCW tangent on screen (y down) = (sin a, -cos a)
      const tx = sgn * -Math.sin(a), ty = sgn * Math.cos(a), nx = -ty, ny = tx;
      el('path', { d: `M${x - 6 * tx + 4 * nx} ${y - 6 * ty + 4 * ny} L${x} ${y} L${x - 6 * tx - 4 * nx} ${y - 6 * ty - 4 * ny}`, fill: 'none', stroke: '#EFD349', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, s1);
    }
    el('circle', { cx, cy, r: 11, fill: '#EFD349', stroke: '#013869', 'stroke-width': 3 }, s1);
    if (out) el('circle', { cx, cy, r: 3.5, fill: '#013869' }, s1);
    else { el('path', { d: `M${cx - 5} ${cy - 5}L${cx + 5} ${cy + 5}M${cx + 5} ${cy - 5}L${cx - 5} ${cy + 5}`, stroke: '#013869', 'stroke-width': 3 }, s1); }
    // probe point P to the right of the wire, field arrow is tangent (up if out, down if in)
    const pxp = cx + dcm * px;
    el('line', { x1: cx, y1: cy, x2: pxp, y2: cy, stroke: '#FFFFFF', 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, s1);
    el('circle', { cx: pxp, cy, r: 6, fill: '#FF8A7A', stroke: '#FFFFFF', 'stroke-width': 2 }, s1);
    const len = 18 + 40 * Math.min(1, (2e-7 * I / d) / 2e-4), up = out ? -1 : 1;
    el('line', { x1: pxp, y1: cy, x2: pxp, y2: cy + up * len, stroke: '#7FE0A8', 'stroke-width': 4, 'stroke-linecap': 'round' }, s1);
    el('path', { d: `M${pxp - 6} ${cy + up * (len - 8)}L${pxp} ${cy + up * len}L${pxp + 6} ${cy + up * (len - 8)}`, fill: 'none', stroke: '#7FE0A8', 'stroke-width': 4, 'stroke-linejoin': 'round' }, s1);
    const t = el('text', { x: pxp + 9, y: cy + 18, fill: '#FFFFFF', 'font-size': 13, 'font-family': 'DM Sans', 'font-weight': 700 }, s1); t.textContent = 'P';
    const B = 2e-7 * I / d;
    $('#wl-out1').innerHTML = `B = μI / 2πd = 2×10<sup>-7</sup> × ${I} / ${d.toFixed(2)} = <b>${fmt(B)} T</b> · direction at P: <b>${out ? 'up ↑' : 'down ↓'}</b>`;
  }
  [I1, D1].forEach(i => i.addEventListener('input', draw1));

  // ---------- Pane 2: two parallel wires ----------
  const s2 = $('#wl-svg2'), A = $('#wl-a'), Bc = $('#wl-b'), Sp = $('#wl-s'), same = $('#wl-same');
  let sameDir = true;
  same.addEventListener('click', () => { sameDir = !sameDir; same.textContent = sameDir ? 'Currents: same direction ⊙ ⊙' : 'Currents: opposite ⊙ ⊗'; draw2(); });
  function neutral(i1, i2, s) {
    // positions in cm measured from wire 1 (wire 2 at +s). Returns x or null.
    if (sameDir) return s * i1 / (i1 + i2);                     // between the wires
    if (i1 === i2) return null;                                  // equal & opposite → none
    return i1 < i2 ? -s * i1 / (i2 - i1) : s + s * i2 / (i1 - i2); // outside, nearer the smaller current
  }
  function draw2() {
    const i1 = +A.value, i2 = +Bc.value, s = +Sp.value;
    $('#wl-av').textContent = i1; $('#wl-bv').textContent = i2; $('#wl-sv').textContent = s;
    s2.innerHTML = '';
    const x0 = -40, x1 = s + 40, W = 300, X = x => 10 + (x - x0) / (x1 - x0) * W, midY = 110, k = 2e-7;
    // signed field (perpendicular to the line) of a wire at xw with current sign q (+1 out, -1 in)
    const f = (x, xw, I, q) => q * k * I / ((x - xw) / 100);
    const q2 = sameDir ? 1 : -1;
    let path = '', scale = 70 / (k * Math.max(i1, i2) / 0.05);
    for (let x = x0; x <= x1; x += 0.25) {
      if (Math.abs(x) < 0.6 || Math.abs(x - s) < 0.6) { path += ' '; continue; }
      const b = f(x, 0, i1, 1) + f(x, s, i2, q2);
      const y = Math.max(15, Math.min(205, midY - b * scale));
      path += (path.endsWith(' ') || !path ? 'M' : 'L') + X(x).toFixed(1) + ' ' + y.toFixed(1);
    }
    el('line', { x1: 10, y1: midY, x2: 310, y2: midY, stroke: '#FFFFFF', 'stroke-width': 1.5, opacity: .6 }, s2);
    el('path', { d: path.trim(), fill: 'none', stroke: '#EFD349', 'stroke-width': 3, 'stroke-linejoin': 'round' }, s2);
    [[0, i1, 1, 'I₁'], [s, i2, q2, 'I₂']].forEach(([x, I, q, lab]) => {
      el('circle', { cx: X(x), cy: midY, r: 10, fill: '#FFFFFF', stroke: '#013869', 'stroke-width': 3 }, s2);
      if (q > 0) el('circle', { cx: X(x), cy: midY, r: 3, fill: '#013869' }, s2);
      else el('path', { d: `M${X(x) - 4} ${midY - 4}L${X(x) + 4} ${midY + 4}M${X(x) + 4} ${midY - 4}L${X(x) - 4} ${midY + 4}`, stroke: '#013869', 'stroke-width': 2.5 }, s2);
      const t = el('text', { x: X(x) - 8, y: midY + 30, fill: '#FFFFFF', 'font-size': 12, 'font-family': 'DM Sans', 'font-weight': 700 }, s2); t.textContent = `${lab}=${I}A`;
    });
    const n = neutral(i1, i2, s);
    if (n !== null && n > x0 && n < x1) {
      el('circle', { cx: X(n), cy: midY, r: 7, fill: '#7FE0A8', stroke: '#013869', 'stroke-width': 2.5 }, s2);
      const t = el('text', { x: X(n) - 6, y: midY - 14, fill: '#7FE0A8', 'font-size': 13, 'font-family': 'DM Sans', 'font-weight': 800 }, s2); t.textContent = 'N';
    }
    const r = n === null ? '<b>No neutral point</b> (equal currents in opposite directions).'
      : `Neutral point N: <b>${Math.abs(n).toFixed(1)} cm</b> from wire 1 and <b>${Math.abs(s - n).toFixed(1)} cm</b> from wire 2 — ${n > 0 && n < s ? 'between the wires' : 'outside the wires'}, nearer the smaller current.`;
    $('#wl-out2').innerHTML = r;
  }
  [A, Bc, Sp].forEach(i => i.addEventListener('input', draw2));
  draw1(); draw2();
})();
