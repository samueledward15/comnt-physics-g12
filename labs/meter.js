/* Lesson 2-4 lab: Build-a-Meter — turn one galvanometer into an ammeter (shunt), a voltmeter (multiplier) or an ohmmeter. */
(function () {
  const root = document.getElementById('meter-lab');
  if (!root) return;
  const $ = s => root.querySelector(s);
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, parent, text) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
  const SKY = '#C9E6FF', YEL = '#EFD349', CORAL = '#FF8A7A', MINT = '#7FE0A8', ORANGE = '#FFA94D';
  const txt = (p, x, y, s, c, size, anchor) => el('text', { x, y, fill: c || SKY, 'font-size': size || 12, 'font-family': 'DM Sans', 'font-weight': 700, 'text-anchor': anchor || 'middle' }, p, s);
  const fmt = (v, unit) => {
    if (!isFinite(v)) return '∞';
    if (v === 0) return '0 ' + unit;
    const a = Math.abs(v);
    if (unit === 'Ω') { if (a >= 1000) return +(v / 1000).toPrecision(3) + ' kΩ'; if (a < 1) return +(v * 1000).toPrecision(3) + ' mΩ'; return +v.toPrecision(4) + ' Ω'; }
    if (unit === 'A') { if (a < 1e-3) return +(v * 1e6).toPrecision(3) + ' μA'; if (a < 1) return +(v * 1e3).toPrecision(3) + ' mA'; return +v.toPrecision(3) + ' A'; }
    return +v.toPrecision(3) + ' ' + unit;
  };

  root.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => {
    root.querySelectorAll('[data-tab]').forEach(x => x.setAttribute('aria-pressed', x === b));
    root.querySelectorAll('[data-pane]').forEach(p => p.hidden = p.dataset.pane !== b.dataset.tab);
  }));

  // ---------- shared drawing ----------
  const CX = 160, CY = 128, R = 96, A0 = -150, SPAN = 120;
  const pt = (f, r) => { const a = (A0 + SPAN * f) * Math.PI / 180; return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; };
  // ticks: [{f, label}] ; frac: needle position 0..1 (clamped at 1.08 for overload)
  function dial(svg, ticks, frac, unitLabel) {
    const [x0, y0] = pt(0, R), [x1, y1] = pt(1, R);
    el('path', { d: `M${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1}`, fill: 'none', stroke: SKY, 'stroke-width': 3 }, svg);
    ticks.forEach(t => {
      const [a, b] = pt(t.f, R), [c, d] = pt(t.f, R - (t.label != null ? 12 : 7));
      el('line', { x1: a, y1: b, x2: c, y2: d, stroke: SKY, 'stroke-width': 2 }, svg);
      if (t.label != null) { const [lx, ly] = pt(t.f, R - 26); txt(svg, lx, ly + 4, t.label, t.color || SKY, 11); }
    });
    txt(svg, CX, CY - 34, unitLabel, YEL, 13);
    const over = frac > 1.001, f = Math.max(-0.02, Math.min(frac, 1.08));
    const [nx, ny] = pt(f, R - 6);
    el('line', { x1: CX, y1: CY, x2: nx, y2: ny, stroke: over ? ORANGE : CORAL, 'stroke-width': 4, 'stroke-linecap': 'round' }, svg);
    el('circle', { cx: CX, cy: CY, r: 7, fill: YEL }, svg);
    if (over) txt(svg, CX, CY + 24, 'OVERLOAD! the coil can burn', ORANGE, 12);
  }
  const zig = (p, x1, x2, y, c) => { let d = `M${x1} ${y}`; const n = 6, w = (x2 - x1) / n; for (let i = 0; i < n; i++) d += ` L${x1 + w * (i + .5)} ${y + (i % 2 ? 7 : -7)}`; d += ` L${x2} ${y}`; el('path', { d, fill: 'none', stroke: c, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, p); };
  const wire = (p, pts) => el('polyline', { points: pts.map(q => q.join(',')).join(' '), fill: 'none', stroke: SKY, 'stroke-width': 2 }, p);
  const gBox = (p, x, y) => { el('circle', { cx: x, cy: y, r: 12, fill: '#013869', stroke: YEL, 'stroke-width': 2.5 }, p); txt(p, x, y + 4.5, 'G', YEL, 13); };
  const scaleTicks = (max, unit) => [0, .25, .5, .75, 1].map(f => ({ f, label: +(max * f).toPrecision(3) + '' })).concat([.125, .375, .625, .875].map(f => ({ f })));

  // ---------- Ammeter ----------
  const RANGES_A = [0.05, 0.1, 0.5, 1, 5, 10], RG_A = 50, IG_A = 5e-3;
  const aR = $('#ma-r'), aI = $('#ma-i'), sA = $('#ma-svg');
  function drawAmm() {
    const Imax = RANGES_A[+aR.value], I = Imax * (+aI.value / 100);
    $('#ma-rv').textContent = Imax; $('#ma-iv').textContent = +I.toPrecision(3);
    const Rs = IG_A * RG_A / (Imax - IG_A), Ram = RG_A * Rs / (RG_A + Rs);
    const Ig = I * Rs / (RG_A + Rs), Is = I - Ig;
    sA.innerHTML = '';
    dial(sA, scaleTicks(Imax), I / Imax, 'A');
    wire(sA, [[20, 186], [95, 186]]); wire(sA, [[95, 172], [95, 210]]); wire(sA, [[225, 172], [225, 210]]); wire(sA, [[225, 186], [300, 186]]);
    wire(sA, [[95, 172], [148, 172]]); wire(sA, [[172, 172], [225, 172]]); gBox(sA, 160, 172);
    wire(sA, [[95, 210], [125, 210]]); zig(sA, 125, 195, 210, MINT); wire(sA, [[195, 210], [225, 210]]);
    txt(sA, 160, 228, 'Rs (shunt) in parallel', MINT, 11);
    txt(sA, 40, 178, 'I', CORAL, 12); txt(sA, 255, 160, 'Ig = ' + fmt(Ig, 'A'), CORAL, 11);
    $('#ma-out').innerHTML = `Rs = I<sub>g</sub>R<sub>g</sub> / (I − I<sub>g</sub>) = (5×10<sup>-3</sup> × 50) / (${Imax} − 0.005) = <b>${fmt(Rs, 'Ω')}</b><br>R<sub>ammeter</sub> = R<sub>g</sub>R<sub>s</sub>/(R<sub>g</sub>+R<sub>s</sub>) = <b>${fmt(Ram, 'Ω')}</b> · the shunt carries <b>${(100 * Is / (I || 1)).toFixed(1)}%</b> of the current<br>Sensitivity ÷ ${+(Imax / IG_A).toPrecision(3)} (I<sub>g</sub>/I = ${+(IG_A / Imax).toPrecision(2)})`;
  }
  [aR, aI].forEach(x => x.addEventListener('input', drawAmm));

  // ---------- Voltmeter ----------
  const RANGES_V = [1, 5, 10, 50, 100], RG_V = 50, IG_V = 1e-3;
  const vR = $('#mv-r'), vV = $('#mv-v'), sV = $('#mv-svg');
  function drawVolt() {
    const Vmax = RANGES_V[+vR.value], V = Vmax * (+vV.value / 100);
    $('#mv-rv').textContent = Vmax; $('#mv-vv').textContent = +V.toPrecision(3);
    const Rm = (Vmax - IG_V * RG_V) / IG_V, Rv = Vmax / IG_V, Ig = V / Rv;
    sV.innerHTML = '';
    dial(sV, scaleTicks(Vmax), V / Vmax, 'V');
    wire(sV, [[30, 190], [78, 190]]); gBox(sV, 90, 190); wire(sV, [[102, 190], [140, 190]]); zig(sV, 140, 230, 190, MINT); wire(sV, [[230, 190], [290, 190]]);
    el('circle', { cx: 30, cy: 190, r: 4, fill: YEL }, sV); el('circle', { cx: 290, cy: 190, r: 4, fill: YEL }, sV);
    txt(sV, 185, 216, 'Rm (multiplier) in series', MINT, 11); txt(sV, 30, 214, '+', YEL, 14); txt(sV, 290, 214, '−', YEL, 14);
    txt(sV, 90, 170, 'Ig = ' + fmt(Ig, 'A'), CORAL, 11);
    $('#mv-out').innerHTML = `R<sub>m</sub> = (V − I<sub>g</sub>R<sub>g</sub>) / I<sub>g</sub> = (${Vmax} − 1×10<sup>-3</sup> × 50) / 1×10<sup>-3</sup> = <b>${fmt(Rm, 'Ω')}</b><br>R<sub>voltmeter</sub> = V / I<sub>g</sub> = <b>${fmt(Rv, 'Ω')}</b> · big resistance ⟹ it draws almost no current from the circuit`;
  }
  [vR, vV].forEach(x => x.addEventListener('input', drawVolt));

  // ---------- Ohmmeter ----------
  const VB = 1.5, RG_O = 250, IG_O = 400e-6, RC = 3000;
  const RX = [0, 250, 500, 1250, 2500, 3750, 5000, 7500, 11250, 20000, 50000, Infinity];
  const oV = $('#mo-v'), oX = $('#mo-x'), sO = $('#mo-svg');
  function drawOhm() {
    const Rvar = +oV.value, Rx = RX[+oX.value], Rin = RG_O + RC + Rvar;
    $('#mo-vv').textContent = Rvar; $('#mo-xv').textContent = isFinite(Rx) ? fmt(Rx, 'Ω') : '∞ (open)';
    const I = isFinite(Rx) ? VB / (Rin + Rx) : 0, frac = I / IG_O;
    sO.innerHTML = '';
    // ohm scale: f = Rin/(Rin+Rx) → label Rx = Rin(1/f − 1)
    const ticks = [{ f: 1, label: '0', color: MINT }, { f: 0, label: '∞', color: MINT }];
    [[.75, 1 / 3], [.5, 1], [.25, 3]].forEach(([f, k]) => ticks.push({ f, label: fmt(Rin * k, 'Ω').replace(' ', ''), color: MINT }));
    [.875, .625, 1 / 3, .15, .08].forEach(f => ticks.push({ f }));
    dial(sO, ticks, frac, 'Ω');
    // series loop: cell | G | Rc | Rv → probes → Rx
    el('line', { x1: 34, y1: 178, x2: 34, y2: 202, stroke: YEL, 'stroke-width': 3 }, sO); el('line', { x1: 42, y1: 184, x2: 42, y2: 196, stroke: YEL, 'stroke-width': 3 }, sO);
    wire(sO, [[42, 190], [62, 190]]); gBox(sO, 74, 190); wire(sO, [[86, 190], [100, 190]]); zig(sO, 100, 150, 190, SKY); wire(sO, [[150, 190], [162, 190]]); zig(sO, 162, 212, 190, SKY);
    el('line', { x1: 168, y1: 204, x2: 206, y2: 176, stroke: CORAL, 'stroke-width': 2 }, sO);
    wire(sO, [[212, 190], [246, 190]]); el('circle', { cx: 246, cy: 190, r: 4, fill: YEL }, sO);
    wire(sO, [[34, 190], [20, 190], [20, 222], [300, 222], [300, 190]]); el('circle', { cx: 300, cy: 190, r: 4, fill: YEL }, sO);
    if (isFinite(Rx)) { if (Rx > 0) zig(sO, 252, 294, 190, MINT); else wire(sO, [[250, 190], [296, 190]]); }
    txt(sO, 38, 172, 'Vb', YEL, 11); txt(sO, 125, 176, 'Rc', SKY, 11); txt(sO, 187, 172, 'Rv', CORAL, 11); txt(sO, 273, 176, 'Rx', MINT, 11);
    const zeroed = Rvar === 500;
    let msg = `R<sub>ohmmeter</sub> = R<sub>g</sub> + R<sub>c</sub> + R<sub>v</sub> = 250 + 3000 + ${Rvar} = <b>${fmt(Rin, 'Ω')}</b><br>I = V<sub>B</sub> / (R<sub>ohmmeter</sub> + R<sub>x</sub>) = <b>${fmt(I, 'A')}</b> = <b>${(100 * frac).toFixed(0)}%</b> of I<sub>g</sub>`;
    if (Rx === 0) msg += zeroed ? ' · <b style="color:#2C9B5E">✓ zeroed: full-scale with the probes touching</b>' : ' · adjust R<sub>v</sub> until the needle sits exactly on full scale (0 Ω)';
    else if (zeroed && isFinite(Rx)) msg += ` · R<sub>x</sub>/R<sub>ohmmeter</sub> = ${+(Rx / Rin).toPrecision(3)} ⟹ needle at ${+(Rin / (Rin + Rx)).toPrecision(3)} of the scale`;
    $('#mo-out').innerHTML = msg;
  }
  [oV, oX].forEach(x => x.addEventListener('input', drawOhm));

  drawAmm(); drawVolt(); drawOhm();
})();
