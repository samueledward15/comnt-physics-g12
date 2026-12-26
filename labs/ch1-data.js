/* Chapter 1 · circuits and graphs used by the lessons (read by elec-kit.js).
 * Grid: 1 unit = 80 px. Keep circuits ≤ 3.5 units wide so they stay readable on phones.
 * Battery: a = − terminal, b = + terminal. Page numbers are the printed book pages (El-Moasser 2027). */
(function () {
  const EK = window.EK || (window.EK = { circuits: {}, graphs: {} });
  const W = (id, a, b) => ({ id, type: 'wire', a, b });
  const f = window.ComntCircuit.fmt;

  Object.assign(EK.circuits, {
    // 1-1a · a lamp lights only when the circuit is closed
    closed: {
      aria: 'A battery, a switch K and a lamp in a loop',
      parts: () => [
        { id: 'B', type: 'battery', a: [0, 2.2], b: [0, 0], emf: 6, label: '6 V' },
        { id: 'K', type: 'switch', a: [0, 0], b: [1.6, 0], closed: false },
        W('w1', [1.6, 0], [3, 0]),
        { id: 'L', type: 'lamp', a: [3, 0], b: [3, 2.2], R: 12, P0: 3, label: 'lamp' },
        W('w2', [3, 2.2], [0, 2.2])],
      read: r => r.parts.K.I ? '<span class="ar">الدائرة <b>مقفولة</b> ← التيار بيمشي واللمبة بتنوّر</span>' : '<span class="ar">الدائرة <b>مفتوحة</b> ← مفيش تيار، واللمبة مطفية</span>',
      hint: 'دوس على المفتاح <bdi>K</bdi> عشان تفتحه أو تقفله',
    },
    // 1-1a · conventional current vs electrons
    direction: {
      aria: 'A battery and a lamp with moving charges',
      flow: 'conv',
      parts: () => [
        { id: 'B', type: 'battery', a: [0, 2.2], b: [0, 0], emf: 6, label: '6 V' },
        W('w1', [0, 0], [3, 0]),
        { id: 'L', type: 'lamp', a: [3, 0], b: [3, 2.2], R: 12, P0: 3, label: 'lamp' },
        W('w2', [3, 2.2], [0, 2.2])],
      controls: 'flow',
      hint: 'بدّل بين <bdi>Current I</bdi> و<bdi>Electrons e⁻</bdi>، وبص على اتجاه الحركة برّه البطارية وجوّاها',
    },
    // 1-1a · ammeter in series, voltmeter in parallel
    meters: {
      aria: 'An ammeter in series with a lamp and a voltmeter across the lamp',
      parts: () => [
        { id: 'B', type: 'battery', a: [0, 2.2], b: [0, 0], emf: 6, label: '6 V' },
        { id: 'A', type: 'ammeter', a: [0, 0], b: [2.4, 0] },
        { id: 'L', type: 'lamp', a: [2.4, 0], b: [2.4, 2.2], R: 12, P0: 3, label: 'lamp', side: '-' },
        { id: 'V', type: 'voltmeter', a: [3.6, 0], b: [3.6, 2.2] },
        W('v1', [2.4, 0], [3.6, 0]), W('v2', [2.4, 2.2], [3.6, 2.2]),
        W('w2', [2.4, 2.2], [0, 2.2])],
      read: r => `Ammeter (series): <b>${f(r.parts.A.reading, 'A')}</b> · Voltmeter (parallel): <b>${f(r.parts.V.reading, 'V')}</b>`,
    },
    // 1-1a · potential at a point depends on where 0 V is; the difference does not
    potential: {
      aria: 'A 12 V battery with two resistors in series; points A, B and C',
      parts: () => [
        { id: 'B', type: 'battery', a: [0, 2.4], b: [0, 0], emf: 12, label: '12 V' },
        W('w1', [0, 0], [0.6, 0]),
        { id: 'R1', type: 'resistor', a: [0.6, 0], b: [3, 0], R: 4, label: '4 Ω' },
        { id: 'R2', type: 'resistor', a: [3, 0], b: [3, 2.4], R: 8, label: '8 Ω' },
        W('w2', [3, 2.4], [0, 2.4])],
      ground: [0, 2.4],
      grounds: [['C', [0, 2.4]], ['B', [3, 0]], ['A', [0, 0]]],
      points: [['A', [0, 0], -16, -12], ['B', [3, 0], -16, 24], ['C', [0, 2.4], -18, -10]],
      nodeV: true,
      read: (r) => {
        const V = k => r.nodes[k], A = V('0,0'), B = V('3,0'), C = V('0,2.4');
        return `V<sub>A</sub> = ${f(A, 'V')} · V<sub>B</sub> = ${f(B, 'V')} · V<sub>C</sub> = ${f(C, 'V')}<br>V<sub>A</sub> − V<sub>B</sub> = <b>${f(A - B, 'V')}</b> · V<sub>B</sub> − V<sub>C</sub> = <b>${f(B - C, 'V')}</b>`;
      },
    },
  });

  // tan θ only equals the slope when both axes use the same scale: the plot box is 300 × 190 px
  const sq = 190 / 300;
  Object.assign(EK.graphs, {
    // p. 17 table: Q = 2, 4, 6, 8 C at t = 1, 2, 3, 4 s
    qt: {
      aria: 'Charge Q against time t: a straight line through the origin',
      x: { label: 't (s)', max: 4, step: 1 }, y: { label: 'Q (C)', max: 8, step: 2 },
      lines: [{ pts: [[0, 0], [4, 8]] }], mode: 'slope', t0: 3,
      read: (t, y) => `I = slope = ΔQ / Δt = ${+y.toFixed(2)} C / ${+t.toFixed(2)} s = <b>2 A</b>`,
      hint: 'اسحب النقطة الصفرا على محور <bdi>t</bdi>: المثلث بيكبر، بس الميل ثابت = <bdi>I</bdi>',
    },
    it: {
      aria: 'Current I against time t: a horizontal line at 2 A',
      x: { label: 't (s)', max: 4, step: 1 }, y: { label: 'I (A)', max: 3, step: 1 },
      lines: [{ pts: [[0, 2], [4, 2]] }], mode: 'area', t0: 2,
      read: (t, y, a) => `Q = area under the line = I × t = 2 × ${+t.toFixed(2)} = <b>${+a.toFixed(2)} C</b>`,
      hint: 'اسحب النقطة الصفرا: المساحة المتلوّنة = الشحنة اللي عدّت',
    },
    // p. 18 Example 2: two Q–t lines at 45° (x) and 30° (y), same drawing scale
    ex2: {
      aria: 'Two lines from the origin: x at 45 degrees, y at 30 degrees',
      x: { label: 't (s)', max: 4, step: 0.5 }, y: { label: 'Q (C)', max: 4 * sq, step: 0.5 }, noNums: true,
      lines: [{ pts: [[0, 0], [4 * sq, 4 * sq]], col: '#FF8A7A', name: 'x', angle: 45, r: 70 }, { pts: [[0, 0], [4, 4 * Math.tan(Math.PI / 6)]], col: '#7FE0A8', name: 'y', angle: 30, r: 42 }],
    },
    // p. 19 Test yourself 2: y reaches the top at 2/5 of the width x needs
    ty2: {
      aria: 'Two Q–t lines from the origin, y steeper than x',
      x: { label: 't (s)', max: 5, step: 0.5 }, y: { label: 'Q (C)', max: 5, step: 0.5 }, noNums: true,
      lines: [{ pts: [[0, 0], [5, 5]], col: '#FF8A7A', name: 'x' }, { pts: [[0, 0], [2, 5]], col: '#7FE0A8', name: 'y' }],
    },
    // p. 19 Test yourself 3: I rises 0 → 8 A in 2 s, then stays 8 A to 4 s
    ty3: {
      aria: 'Current rises from 0 to 8 A in 2 s then stays at 8 A until 4 s',
      x: { label: 't (s)', max: 4, step: 1 }, y: { label: 'I (A)', max: 8, step: 2 },
      lines: [{ pts: [[0, 0], [2, 8], [4, 8]] }],
    },
  });

  // ---------------- 1-1b ----------------
  Object.assign(EK.circuits, {
    // p. 24 note: a variable resistor on a battery (r = 0): V stays = emf, I ∝ 1/R
    rheo: {
      aria: 'A battery, an ammeter and a variable resistor with a voltmeter across it',
      parts: () => [
        { id: 'B', type: 'battery', a: [0, 2.2], b: [0, 0], emf: 12, label: '12 V' },
        { id: 'A', type: 'ammeter', a: [0, 0], b: [2.2, 0] },
        { id: 'R', type: 'rheostat', a: [2.2, 0], b: [2.2, 2.2], R: 6, side: '-' },
        { id: 'V', type: 'voltmeter', a: [3.4, 0], b: [3.4, 2.2] },
        W('v1', [2.2, 0], [3.4, 0]), W('v2', [2.2, 2.2], [3.4, 2.2]),
        W('w2', [2.2, 2.2], [0, 2.2])],
      sliders: [{ id: 'R', prop: 'R', label: 'R', min: 2, max: 24, step: 2, unit: 'Ω' }],
      read: r => `V = <b>${f(r.parts.V.reading, 'V')}</b> (constant) · I = V / R = <b>${f(r.parts.A.reading, 'A')}</b>`,
    },
    // power in a lamp: P = V² / R
    power: {
      aria: 'A variable battery and a 12 ohm lamp',
      parts: () => [
        { id: 'B', type: 'battery', a: [0, 2.2], b: [0, 0], emf: 6 },
        { id: 'A', type: 'ammeter', a: [0, 0], b: [3, 0] },
        { id: 'L', type: 'lamp', a: [3, 0], b: [3, 2.2], R: 12, P0: 12, label: 'R = 12 Ω' },
        W('w2', [3, 2.2], [0, 2.2])],
      sliders: [{ id: 'B', prop: 'emf', label: 'V', min: 0, max: 12, step: 1, unit: 'V' }],
      read: r => { const V = r.parts.L.V, I = r.parts.A.reading; return `P = V I = ${f(V, 'V')} × ${f(I, 'A')} = <b>${f(V * I, 'W')}</b> · P = V² / R = ${+V.toFixed(2)}² / 12 = <b>${f(V * V / 12, 'W')}</b>`; },
      hint: 'ضاعف الجهد وشوف القدرة بتتضاعف كام مرة',
    },
  });
  Object.assign(EK.graphs, {
    // p. 25 Example 2: A passes (2 V, 4 A), B passes (4 V, 2 A)
    ivab: {
      aria: 'I against V for conductors A (steep) and B (shallow)',
      x: { label: 'V (V)', max: 6, step: 1 }, y: { label: 'I (A)', max: 6, step: 1 },
      lines: [{ pts: [[0, 0], [3, 6]], col: '#7FE0A8', name: 'A' }, { pts: [[0, 0], [6, 3]], col: '#FF8A7A', name: 'B' }],
    },
    // ohmic (straight) vs non-ohmic (a lamp filament: curve bending down)
    ohmic: {
      aria: 'I against V: a straight line for an ohmic resistor and a curve for a lamp filament',
      x: { label: 'V (V)', max: 6, step: 1 }, y: { label: 'I (A)', max: 3, step: 0.5 }, noNums: true,
      lines: [{ pts: [[0, 0], [6, 3]], col: '#7FE0A8' },
              { pts: Array.from({ length: 13 }, (_, i) => { const v = i * 0.5; return [v, 2.6 * Math.sqrt(v / 6) * (1 - 0.0 * v)]; }), col: '#FFA94D', name: '' }],
      read: () => '<span style="color:#7FE0A8">━ ohmic resistor: straight line through the origin</span><br><span style="color:#FFA94D">━ lamp filament: a curve (R rises as it heats up) → non-ohmic</span>',
    },
    // p. 27 Test yourself 4(1): P = 30 W at I² = 6 A²
    pi2: {
      aria: 'Power against current squared: a straight line through (6, 30)',
      x: { label: 'I² (A²)', max: 6, step: 1 }, y: { label: 'P (W)', max: 30, step: 5 },
      lines: [{ pts: [[0, 0], [6, 30]] }],
    },
    // p. 31 Example 4: R–L lines for sets x (45°) and y (30°), same scale
    rl: {
      aria: 'R against length for wire sets x (45 degrees) and y (30 degrees)',
      x: { label: 'L (m)', max: 4, step: 0.5 }, y: { label: 'R (Ω)', max: 4 * sq, step: 0.5 }, noNums: true,
      lines: [{ pts: [[0, 0], [4 * sq, 4 * sq]], col: '#FF8A7A', name: 'x', angle: 45, r: 70 }, { pts: [[0, 0], [4, 4 * Math.tan(Math.PI / 6)]], col: '#7FE0A8', name: 'y', angle: 30, r: 42 }],
    },
  });

  // ---------------- 1-2a ----------------
  const series = (R, emf, extra) => () => [
    { id: 'B', type: 'battery', a: [0, 2.2], b: [0, 0], emf, label: emf + ' V' },
    { id: 'R1', type: 'resistor', a: [0, 0], b: [1.6, 0], R: R[0], Iname: 'I1' },
    { id: 'R2', type: 'resistor', a: [1.6, 0], b: [3.2, 0], R: R[1], Iname: 'I2' },
    { id: 'R3', type: 'resistor', a: [3.2, 0], b: [3.2, 2.2], R: R[2], Iname: 'I3', side: '-' },
    W('w', [3.2, 2.2], [0, 2.2])];
  const parallel = (R, emf) => () => {   // branches stacked (phones are tall); + feeds the left rail, the right rail returns to −
    const xl = 1.1, xr = 3.5, yb = 3.2;
    return [
      { id: 'B', type: 'battery', a: [0, yb], b: [0, 0], emf, label: emf + ' V' },
      W('tl', [0, 0], [xl, 0]), W('l1', [xl, 0], [xl, 1.2]), W('l2', [xl, 1.2], [xl, 2.4]),
      W('r1', [xr, 0], [xr, 1.2]), W('r2', [xr, 1.2], [xr, 2.4]), W('rd', [xr, 2.4], [xr, yb]), W('bt', [xr, yb], [0, yb]),
      ...R.map((r, i) => ({ id: 'R' + (i + 1), type: 'resistor', a: [xl, i * 1.2], b: [xr, i * 1.2], R: r, Iname: 'I' + (i + 1) }))];
  };
  const sumV = r => ['R1', 'R2', 'R3'].map(k => Math.abs(r.parts[k].V));
  const sumI = r => ['R1', 'R2', 'R3'].map(k => Math.abs(r.parts[k].I));
  Object.assign(EK.circuits, {
    series3: {
      aria: 'Three resistors in series with a 12 V battery',
      parts: series([2, 4, 6], 12), arrows: 'R1,R2,R3',
      sliders: [{ id: 'R3', prop: 'R', label: 'R₃', min: 2, max: 18, step: 2, unit: 'Ω' }],
      read: r => { const v = sumV(r); return `same I everywhere = <b>${f(r.parts.B.I, 'A')}</b><br>V₁ + V₂ + V₃ = ${v.map(x => +x.toFixed(2)).join(' + ')} = <b>${+(v[0] + v[1] + v[2]).toFixed(2)} V</b> = V<sub>B</sub>`; },
    },
    parallel3: {
      aria: 'Three resistors in parallel with a 12 V battery',
      parts: parallel([4, 6, 12], 12), arrows: 'R1,R2,R3',
      sliders: [{ id: 'R3', prop: 'R', label: 'R₃', min: 2, max: 24, step: 2, unit: 'Ω' }],
      read: r => { const i = sumI(r); return `same V on each = <b>12 V</b><br>I = I₁ + I₂ + I₃ = ${i.map(x => +x.toFixed(2)).join(' + ')} = <b>${f(r.parts.B.I, 'A')}</b> → R′ = 12 / I = <b>${+(12 / r.parts.B.I).toFixed(2)} Ω</b>`; },
    },
    // p. 38 example: 25, 70, 85 Ω in series on 45 V
    exSeries: { aria: '25, 70 and 85 ohm resistors in series on 45 V', parts: series([25, 70, 85], 45), arrows: 'R1,R2,R3' },
    // p. 41 example: the same three in parallel on 45 V
    exParallel: { aria: '25, 70 and 85 ohm resistors in parallel on 45 V', parts: parallel([25, 70, 85], 45), arrows: 'R1,R2,R3' },
    // p. 39 Test yourself: 4 Ω and 2 Ω in series
    ty39: {
      aria: 'A 4 ohm and a 2 ohm resistor in series with a battery',
      parts: () => [
        { id: 'B', type: 'battery', a: [0, 0], b: [3.2, 0], emf: 6, label: 'V' },
        { id: 'R1', type: 'resistor', a: [0, 1.6], b: [1.6, 1.6], R: 4, side: '-' },
        { id: 'R2', type: 'resistor', a: [1.6, 1.6], b: [3.2, 1.6], R: 2, side: '-' },
        W('l', [0, 0], [0, 1.6]), W('r', [3.2, 1.6], [3.2, 0])],
      flow: 'off',
    },
    // p. 43 Test yourself (1): x, y, z in parallel
    tyxyz: { aria: 'Resistors of 5, 10 and 15 ohm in parallel', parts: parallel([5, 10, 15], 30), flow: 'off', opts: { labels: true } },
    // p. 43 example: a square of resistors; the source goes across a–b or a–c
    square: {
      aria: 'Four resistors in a square: 10 ohm d–a, 40 ohm a–b, 30 ohm b–c, 20 ohm c–d',
      parts: () => [
        { id: 'Rda', type: 'resistor', a: [0, 0], b: [2.8, 0], R: 10, label: '10 Ω' },
        { id: 'Rab', type: 'resistor', a: [2.8, 0], b: [2.8, 2.2], R: 40, label: '40 Ω' },
        { id: 'Rbc', type: 'resistor', a: [2.8, 2.2], b: [0, 2.2], R: 30, label: '30 Ω', side: '-' },
        { id: 'Rcd', type: 'resistor', a: [0, 2.2], b: [0, 0], R: 20, label: '20 Ω' }],
      points: [['d', [0, 0], -14, -12], ['a', [2.8, 0], 14, -12], ['b', [2.8, 2.2], 14, 22], ['c', [0, 2.2], -14, 22]],
      flow: 'off', pairs: [['a – b', [2.8, 0], [2.8, 2.2]], ['a – c', [2.8, 0], [0, 2.2]]],
    },
    // p. 44 Test yourself (2): a rectangle 12 (a–b), 8 (b–c), 4 (c–d), 6 (d–e), 6 (e–a)
    rect: {
      aria: 'Five resistors around a rectangle a, b, c, d, e',
      parts: () => [
        { id: 'Rab', type: 'resistor', a: [0, 0], b: [3, 0], R: 12, label: '12 Ω' },
        { id: 'Rbc', type: 'resistor', a: [3, 0], b: [3, 2.2], R: 8, label: '8 Ω' },
        { id: 'Rcd', type: 'resistor', a: [3, 2.2], b: [1.5, 2.2], R: 4, label: '4 Ω', side: '-' },
        { id: 'Rde', type: 'resistor', a: [1.5, 2.2], b: [0, 2.2], R: 6, label: '6 Ω', side: '-' },
        { id: 'Rea', type: 'resistor', a: [0, 2.2], b: [0, 0], R: 6, label: '6 Ω' }],
      points: [['a', [0, 0], -14, -12], ['b', [3, 0], 14, -12], ['c', [3, 2.2], 14, 22], ['d', [1.5, 2.2], 0, 26], ['e', [0, 2.2], -14, 22]],
      flow: 'off',
    },
  });

  // ---------------- 1-2b ----------------
  const lampP = r => k => r.parts[k].P;
  Object.assign(EK.circuits, {
    // like p. 50: two equal branches; the 20 Ω joins two points at the same potential → no current
    bridge: {
      aria: 'Two branches of two 10 ohm resistors with a 20 ohm resistor between their midpoints, on 30 V',
      parts: () => [
        { id: 'B', type: 'battery', a: [0, 2.4], b: [0, 0], emf: 30, label: '30 V' },
        W('t0', [0, 0], [1, 0]), W('t1', [1, 0], [3.4, 0]), W('b1', [3.4, 2.4], [1, 2.4]), W('b0', [1, 2.4], [0, 2.4]),
        { id: 'R1', type: 'resistor', a: [1, 0], b: [1, 1.2], R: 10, label: '10 Ω', side: '-' },
        { id: 'R2', type: 'resistor', a: [1, 1.2], b: [1, 2.4], R: 10, label: '10 Ω', side: '-' },
        { id: 'R3', type: 'resistor', a: [3.4, 0], b: [3.4, 1.2], R: 10, label: '10 Ω' },
        { id: 'R4', type: 'resistor', a: [3.4, 1.2], b: [3.4, 2.4], R: 10, label: '10 Ω' },
        { id: 'R5', type: 'resistor', a: [1, 1.2], b: [3.4, 1.2], R: 20, label: '20 Ω' }],
      points: [['x', [1, 1.2], 14, -11], ['y', [3.4, 1.2], -14, -11]], chipAt: { '1,1.2': [30, 20], '3.4,1.2': [-30, 20] },
      read: r => `V<sub>x</sub> = ${f(r.nodes['1,1.2'] , 'V')} · V<sub>y</sub> = ${f(r.nodes['3.4,1.2'], 'V')} → I in 20 Ω = <b>${f(Math.abs(r.parts.R5.I), 'A')}</b><br>R′ = 30 / ${f(r.parts.B.I, 'A')} = <b>${+(30 / r.parts.B.I).toFixed(2)} Ω</b>`,
    },
    // a switch across a resistor (p. 51 case 4): closed → that resistor carries no current
    kshort: {
      aria: 'A 4 ohm and an 8 ohm resistor in series; switch K is connected across the 8 ohm',
      parts: () => [
        { id: 'B', type: 'battery', a: [0, 2.2], b: [0, 0], emf: 12, label: '12 V' },
        { id: 'A', type: 'ammeter', a: [0, 0], b: [1.4, 0] },
        { id: 'R1', type: 'resistor', a: [1.4, 0], b: [3, 0], R: 4, label: '4 Ω' },
        { id: 'R2', type: 'resistor', a: [3, 0], b: [3, 2.2], R: 8, label: '8 Ω', side: '-' },
        W('k1', [3, 0], [4.2, 0]), { id: 'K', type: 'switch', a: [4.2, 0], b: [4.2, 2.2], closed: false }, W('k2', [4.2, 2.2], [3, 2.2]),
        W('w', [3, 2.2], [0, 2.2])],
      read: r => `K ${r.parts.K.I ? '<b>closed</b>: the 8 Ω is shorted (no current in it)' : '<b>open</b>'} → R′ = <b>${+(12 / r.parts.B.I).toFixed(2)} Ω</b> · I = <b>${f(r.parts.A.reading, 'A')}</b>`,
      hint: 'دوس على المفتاح <bdi>K</bdi>',
    },
    // p. 56 example: 4 Ω in series; 6 Ω (with the ammeter) in parallel with 12 Ω (with K)
    ex56: {
      aria: 'A 4 ohm resistor in series with a 6 ohm branch holding the ammeter and a 12 ohm branch holding switch K, on 12 V',
      parts: () => [
        { id: 'B', type: 'battery', a: [0, 2.6], b: [0, 0], emf: 12, label: '12 V' },
        { id: 'R1', type: 'resistor', a: [0, 0], b: [1.6, 0], R: 4, label: '4 Ω' },
        W('l', [1.6, 0], [1.6, 1.3]),
        { id: 'A', type: 'ammeter', a: [1.6, 0], b: [2.5, 0] }, { id: 'R2', type: 'resistor', a: [2.5, 0], b: [4, 0], R: 6, label: '6 Ω' },
        { id: 'K', type: 'switch', a: [1.6, 1.3], b: [2.5, 1.3], closed: false }, { id: 'R3', type: 'resistor', a: [2.5, 1.3], b: [4, 1.3], R: 12, label: '12 Ω', side: '-' },
        W('r', [4, 0], [4, 1.3]), W('rd', [4, 1.3], [4, 2.6]), W('bt', [4, 2.6], [0, 2.6])],
      read: r => `K ${r.parts.K.I ? 'closed' : 'open'} → ammeter reads <b>${f(r.parts.A.reading, 'A')}</b>`,
      hint: 'دوس على المفتاح <bdi>K</bdi> وقارن قراءة الأميتر',
    },
    // p. 54 example: 3 Ω ∥ 6 Ω, then 7 Ω in series, 18 V
    ex54: {
      aria: 'A 3 ohm and a 6 ohm resistor in parallel, in series with 7 ohm, on 18 V',
      parts: () => [
        { id: 'B', type: 'battery', a: [0, 2.4], b: [0, 0], emf: 18, label: '18 V' },
        W('t', [0, 0], [1, 0]), W('l', [1, 0], [1, 1.2]), W('r', [3, 0], [3, 1.2]),
        { id: 'RA', type: 'resistor', a: [1, 0], b: [3, 0], R: 3, label: 'RA = 3 Ω', Iname: 'IA' },
        { id: 'RB', type: 'resistor', a: [1, 1.2], b: [3, 1.2], R: 6, label: 'RB = 6 Ω', Iname: 'IB', side: '-' },
        W('rd', [3, 1.2], [3, 2.4]), { id: 'RC', type: 'resistor', a: [3, 2.4], b: [0, 2.4], R: 7, label: '7 Ω', side: '-' }],
      arrows: 'RA,RB',
    },
    // pp. 55–56 example: 18 Ω in parallel with [4 Ω + (12 Ω ∥ 24 Ω)], 10.8 V
    ex55: {
      aria: 'An 18 ohm branch in parallel with a 4 ohm resistor in series with 12 ohm and 24 ohm in parallel, on 10.8 V',
      parts: () => [
        { id: 'B', type: 'battery', a: [0, 3.2], b: [0, 0], emf: 10.8, label: '10.8 V' },
        W('t', [0, 0], [1, 0]), W('l', [1, 0], [1, 1.4]),
        { id: 'R18', type: 'resistor', a: [1, 0], b: [4.2, 0], R: 18, label: '18 Ω', Iname: 'I18' },
        { id: 'R4', type: 'resistor', a: [1, 1.4], b: [2.2, 1.4], R: 4, label: '4 Ω', side: '-' },
        W('m', [2.2, 1.4], [2.2, 2.4]),
        { id: 'R12', type: 'resistor', a: [2.2, 1.4], b: [4.2, 1.4], R: 12, label: '12 Ω', Iname: 'I12' },
        { id: 'R24', type: 'resistor', a: [2.2, 2.4], b: [4.2, 2.4], R: 24, label: '24 Ω', Iname: 'I24', side: '-' },
        W('r1', [4.2, 0], [4.2, 1.4]), W('r2', [4.2, 1.4], [4.2, 2.4]), W('rd', [4.2, 2.4], [4.2, 3.2]), W('bt', [4.2, 3.2], [0, 3.2])],
    },
    // p. 57: voltmeter V₁ across the variable resistor S, V₂ across the source (r = 0)
    vrheo: {
      aria: 'A fixed resistor R and a variable resistor S in series; voltmeter V1 across S and V2 across the source',
      parts: () => [
        { id: 'B', type: 'battery', a: [0, 2.2], b: [0, 0], emf: 12, label: '12 V' },
        { id: 'R', type: 'resistor', a: [0, 0], b: [2.4, 0], R: 6, label: 'R = 6 Ω' },
        { id: 'S', type: 'rheostat', a: [2.4, 0], b: [2.4, 2.2], R: 6, label: 'S', side: '-' },
        { id: 'V1', type: 'voltmeter', a: [3.6, 0], b: [3.6, 2.2] }, W('v1', [2.4, 0], [3.6, 0]), W('v2', [2.4, 2.2], [3.6, 2.2]),
        W('w', [2.4, 2.2], [0, 2.2]),
        { id: 'V2', type: 'voltmeter', a: [-1.3, 2.2], b: [-1.3, 0], side: '-' }, W('u1', [0, 0], [-1.3, 0]), W('u2', [0, 2.2], [-1.3, 2.2])],
      sliders: [{ id: 'S', prop: 'R', label: 'S', min: 2, max: 30, step: 2, unit: 'Ω' }],
      read: r => `V₁ (across S) = <b>${f(r.parts.V1.reading, 'V')}</b> · V₂ (across the source) = <b>${f(r.parts.V2.reading, 'V')}</b>`,
    },
    // p. 62: bulb x in series with S on one branch, bulb y straight across the source
    xy: {
      aria: 'Bulb x in series with variable resistor S, and bulb y in parallel, on a 12 V source',
      parts: () => [
        { id: 'B', type: 'battery', a: [0, 2.4], b: [0, 0], emf: 12, label: '12 V' },
        W('t', [0, 0], [1, 0]), W('l', [1, 0], [1, 1.4]), W('r', [3.6, 0], [3.6, 1.4]),
        { id: 'Ly', type: 'lamp', a: [1, 0], b: [3.6, 0], R: 12, P0: 12, label: 'y' },
        { id: 'Lx', type: 'lamp', a: [1, 1.4], b: [2.3, 1.4], R: 12, P0: 12, label: 'x', side: '-' },
        { id: 'S', type: 'rheostat', a: [2.3, 1.4], b: [3.6, 1.4], R: 6, label: 'S', side: '-' },
        W('rd', [3.6, 1.4], [3.6, 2.4]), W('bt', [3.6, 2.4], [0, 2.4])],
      sliders: [{ id: 'S', prop: 'R', label: 'S', min: 0, max: 36, step: 4, unit: 'Ω' }],
      read: r => `P<sub>x</sub> = <b>${f(r.parts.Lx.P, 'W')}</b> · P<sub>y</sub> = <b>${f(r.parts.Ly.P, 'W')}</b>`,
    },
    // p. 60: identical bulbs; x and y in series, z across the source
    xyz: {
      aria: 'Identical bulbs: x and y in series on one branch, z on its own branch',
      parts: () => [
        { id: 'B', type: 'battery', a: [0, 2.4], b: [0, 0], emf: 12, label: '12 V' },
        W('t', [0, 0], [1, 0]), W('l', [1, 0], [1, 1.4]), W('r', [3.6, 0], [3.6, 1.4]),
        { id: 'Lx', type: 'lamp', a: [1, 0], b: [2.3, 0], R: 12, P0: 12, label: 'x' },
        { id: 'Ly', type: 'lamp', a: [2.3, 0], b: [3.6, 0], R: 12, P0: 12, label: 'y' },
        { id: 'Lz', type: 'lamp', a: [1, 1.4], b: [3.6, 1.4], R: 12, P0: 12, label: 'z', side: '-' },
        W('rd', [3.6, 1.4], [3.6, 2.4]), W('bt', [3.6, 2.4], [0, 2.4])],
      read: r => { const P = lampP(r); return `P<sub>x</sub> : P<sub>y</sub> : P<sub>z</sub> = ${f(P('Lx'), 'W')} : ${f(P('Ly'), 'W')} : ${f(P('Lz'), 'W')} = <b>1 : 1 : 4</b>`; },
    },
    // based on p. 63: four identical bulbs; B in series; closing K adds the C + D branch beside A
    four: {
      aria: 'Bulb B in series with bulb A; switch K adds a branch with bulbs C and D in parallel with A',
      parts: () => [
        { id: 'B', type: 'battery', a: [0, 2.4], b: [0, 0], emf: 12, label: '12 V' },
        { id: 'LB', type: 'lamp', a: [0, 0], b: [1.4, 0], R: 12, P0: 12, label: 'B' },
        W('l', [1.4, 0], [1.4, 1.3]), W('r', [4.2, 0], [4.2, 1.3]),
        { id: 'LA', type: 'lamp', a: [1.4, 0], b: [4.2, 0], R: 12, P0: 12, label: 'A' },
        { id: 'K', type: 'switch', a: [1.4, 1.3], b: [2.2, 1.3], closed: false, side: '-' },
        { id: 'LC', type: 'lamp', a: [2.2, 1.3], b: [3.2, 1.3], R: 12, P0: 12, label: 'C', side: '-' },
        { id: 'LD', type: 'lamp', a: [3.2, 1.3], b: [4.2, 1.3], R: 12, P0: 12, label: 'D', side: '-' },
        W('rd', [4.2, 1.3], [4.2, 2.4]), W('bt', [4.2, 2.4], [0, 2.4])],
      read: r => `P<sub>B</sub> = <b>${f(r.parts.LB.P, 'W')}</b> · P<sub>A</sub> = <b>${f(r.parts.LA.P, 'W')}</b>`,
      hint: 'دوس على المفتاح <bdi>K</bdi> وراقب B و A',
    },
    // p. 58 example: 40 Ω + 60 Ω in series, in parallel with 20 Ω, on 50 V
    ex58: {
      aria: '40 and 60 ohm in series, in parallel with 20 ohm, on 50 V',
      parts: () => [
        { id: 'B', type: 'battery', a: [0, 2.4], b: [0, 0], emf: 50, label: '50 V' },
        W('t', [0, 0], [1, 0]), W('l', [1, 0], [1, 1.3]), W('r', [4, 0], [4, 1.3]),
        { id: 'R40', type: 'resistor', a: [1, 0], b: [2.5, 0], R: 40, label: '40 Ω' },
        { id: 'R60', type: 'resistor', a: [2.5, 0], b: [4, 0], R: 60, label: '60 Ω' },
        { id: 'R20', type: 'resistor', a: [1, 1.3], b: [4, 1.3], R: 20, label: '20 Ω', side: '-' },
        W('rd', [4, 1.3], [4, 2.4]), W('bt', [4, 2.4], [0, 2.4])],
      read: r => `V<sub>20</sub> = ${f(Math.abs(r.parts.R20.V), 'V')} · V<sub>40</sub> = ${f(Math.abs(r.parts.R40.V), 'V')} · V<sub>60</sub> = ${f(Math.abs(r.parts.R60.V), 'V')} → R′ = <b>${+(50 / r.parts.B.I).toFixed(2)} Ω</b>`,
    },
  });

  // ---------------- 1-3 ----------------
  Object.assign(EK.circuits, {
    // p. 67: cell 2 V, r = 0.1 Ω, R = 3.9 Ω; voltmeter across the cell, switch K
    cell67: {
      aria: 'A 2 V cell with internal resistance 0.1 ohm, a switch K, a 3.9 ohm resistor and an ammeter; a voltmeter across the cell',
      parts: () => [
        { id: 'B', type: 'battery', a: [0, 2], b: [0, 0], emf: 2, r: 0.1, side: '-' },
        { id: 'V', type: 'voltmeter', a: [-1.5, 2], b: [-1.5, 0], side: '-' }, W('u1', [0, 0], [-1.5, 0]), W('u2', [0, 2], [-1.5, 2]),
        { id: 'K', type: 'switch', a: [0, 0], b: [1.4, 0], closed: true },
        { id: 'R', type: 'resistor', a: [1.4, 0], b: [3, 0], R: 3.9 },
        { id: 'A', type: 'ammeter', a: [3, 0], b: [3, 2] }, W('w', [3, 2], [0, 2])],
      read: r => r.parts.K.I ? `I = 2 / (3.9 + 0.1) = <b>${f(r.parts.A.reading, 'A')}</b> · V = V<sub>B</sub> − I r = <b>${f(r.parts.V.reading, 'V')}</b>` : `K open: I = 0 → V = V<sub>B</sub> = <b>${f(r.parts.V.reading, 'V')}</b>`,
      hint: 'دوس على <bdi>K</bdi>: الفولتميتر يقرا كام وهي مفتوحة وكام وهي مقفولة؟',
    },
    // pp. 69–70: V = 24 V (open), 20 V and 2 A (closed) → r = 2 Ω, R = 10 Ω
    cell69: {
      aria: 'A cell (emf 24 V, r = 2 ohm), switch K, ammeter and resistor R = 10 ohm; voltmeter across the cell',
      parts: () => [
        { id: 'B', type: 'battery', a: [0, 2], b: [0, 0], emf: 24, r: 2, label: 'emf · r', side: '-' },
        { id: 'V', type: 'voltmeter', a: [-1.5, 2], b: [-1.5, 0], side: '-' }, W('u1', [0, 0], [-1.5, 0]), W('u2', [0, 2], [-1.5, 2]),
        { id: 'K', type: 'switch', a: [0, 0], b: [1.4, 0], closed: false },
        { id: 'A', type: 'ammeter', a: [1.4, 0], b: [3, 0] },
        { id: 'R', type: 'resistor', a: [3, 0], b: [3, 2], R: 10, label: 'R', side: '-' }, W('w', [3, 2], [0, 2])],
      read: r => `voltmeter <b>${f(r.parts.V.reading, 'V')}</b> · ammeter <b>${f(r.parts.A.reading, 'A')}</b>`,
      hint: 'دوس على <bdi>K</bdi>',
    },
    // p. 66: rheostat S in series with R on a source with r ≠ 0
    rS: {
      aria: 'A source with internal resistance r feeding a fixed resistor and a rheostat; voltmeter across the source',
      parts: () => [
        { id: 'B', type: 'battery', a: [0, 2], b: [0, 0], emf: 12, r: 2, label: '12 V · r', side: '-' },
        { id: 'V', type: 'voltmeter', a: [-1.5, 2], b: [-1.5, 0], side: '-' }, W('u1', [0, 0], [-1.5, 0]), W('u2', [0, 2], [-1.5, 2]),
        { id: 'A', type: 'ammeter', a: [0, 0], b: [1.4, 0] },
        { id: 'R', type: 'resistor', a: [1.4, 0], b: [3, 0], R: 4, label: 'R = 4 Ω' },
        { id: 'S', type: 'rheostat', a: [3, 0], b: [3, 2], R: 6, label: 'S', side: '-' }, W('w', [3, 2], [0, 2])],
      sliders: [{ id: 'S', prop: 'R', label: 'S', min: 0, max: 30, step: 2, unit: 'Ω' }, { id: 'B', prop: 'r', label: 'r', min: 0, max: 4, step: 1, unit: 'Ω' }],
      read: r => `I = <b>${f(r.parts.A.reading, 'A')}</b> · V across R = <b>${f(Math.abs(r.parts.R.V), 'V')}</b> · V across the source = <b>${f(r.parts.V.reading, 'V')}</b>`,
    },
    // pp. 67–68: a lamp on a source; closing K adds R in parallel. Try r = 0 and r ≠ 0
    lampK: {
      aria: 'A lamp across a source; switch K connects a resistor in parallel with the lamp',
      parts: () => [
        { id: 'B', type: 'battery', a: [0, 2.4], b: [0, 0], emf: 12, r: 3, label: '12 V · r', side: '-' },
        W('t', [0, 0], [1, 0]), W('l', [1, 0], [1, 1.3]), W('rr', [3.6, 0], [3.6, 1.3]),
        { id: 'L', type: 'lamp', a: [1, 0], b: [3.6, 0], R: 12, P0: 12, label: 'lamp' },
        { id: 'K', type: 'switch', a: [1, 1.3], b: [2, 1.3], closed: false, side: '-' },
        { id: 'R', type: 'resistor', a: [2, 1.3], b: [3.6, 1.3], R: 6, label: 'R', side: '-' },
        W('rd', [3.6, 1.3], [3.6, 2.4]), W('bt', [3.6, 2.4], [0, 2.4])],
      sliders: [{ id: 'B', prop: 'r', label: 'r', min: 0, max: 4, step: 1, unit: 'Ω' }],
      read: r => `V across the lamp = <b>${f(Math.abs(r.parts.L.V), 'V')}</b> · P<sub>lamp</sub> = <b>${f(r.parts.L.P, 'W')}</b>`,
    },
    // p. 71: aiding cells 10 V (0.5 Ω) and 14 V (1.5 Ω), external 10 Ω
    aid: {
      aria: 'Two cells connected with opposite poles together (aiding), 10 V and 14 V, with a 10 ohm resistor',
      parts: () => [
        { id: 'B1', type: 'battery', a: [0, 2], b: [0, 1], emf: 10, r: 0.5, label: '10 V · 0.5 Ω', side: '-' },
        { id: 'B2', type: 'battery', a: [0, 1], b: [0, 0], emf: 14, r: 1.5, label: '14 V · 1.5 Ω', side: '-' },
        W('t', [0, 0], [3, 0]), { id: 'R', type: 'resistor', a: [3, 0], b: [3, 2], R: 10, label: 'R = 10 Ω' }, W('b', [3, 2], [0, 2])],
      read: r => `I = (10 + 14) / (10 + 0.5 + 1.5) = <b>${f(r.parts.R.I, 'A')}</b><br>V₁ = ${f(r.parts.B1.V, 'V')} · V₂ = ${f(r.parts.B2.V, 'V')} (both discharging)`,
    },
    // pp. 71–72: opposing cells 24 V (2 Ω) and 12 V (1 Ω), external 9 Ω
    oppose: {
      aria: 'Two cells connected with like poles together (opposing), 24 V and 12 V, with a 9 ohm resistor',
      parts: () => [
        { id: 'B1', type: 'battery', a: [0, 2], b: [0, 0], emf: 24, r: 2, label: '24 V · 2 Ω', side: '-' },
        W('t', [0, 0], [3.4, 0]),
        { id: 'B2', type: 'battery', a: [3.4, 2], b: [3.4, 0], emf: 12, r: 1, label: '12 V · 1 Ω' },
        { id: 'R', type: 'resistor', a: [3.4, 2], b: [0, 2], R: 9, label: 'R = 9 Ω', side: '-' }],
      opts: { batteryState: true },
      read: r => `I = (24 − 12) / (9 + 2 + 1) = <b>${f(Math.abs(r.parts.R.I), 'A')}</b><br>V₁ = ${f(r.parts.B1.V, 'V')} (discharging) · V₂ = ${f(r.parts.B2.V, 'V')} (charging) · V<sub>R</sub> = ${f(Math.abs(r.parts.R.V), 'V')}`,
    },
  });

  // ---------------- 1-4 ----------------
  const kir82 = (e1, e2) => () => [   // pp. 82–84: 6 V + 2 Ω | 2 V + 3 Ω | 5 Ω, both cells + toward the top rail
    { id: 'B1', type: 'battery', a: [0, 2.6], b: [0, 1.4], emf: e1, label: e1 + ' V', side: '-' },
    { id: 'R1', type: 'resistor', a: [0, 1.4], b: [0, 0], R: 2, label: '2 Ω', Iname: 'I1', side: '-' },
    { id: 'B2', type: 'battery', a: [2, 2.6], b: [2, 1.4], emf: e2, label: e2 + ' V' },
    { id: 'R2', type: 'resistor', a: [2, 1.4], b: [2, 0], R: 3, label: '3 Ω', Iname: 'I2' },
    { id: 'R3', type: 'resistor', a: [4, 0], b: [4, 2.6], R: 5, label: '5 Ω', Iname: 'I3' },
    W('t1', [0, 0], [2, 0]), W('t2', [2, 0], [4, 0]), W('b1', [0, 2.6], [2, 2.6]), W('b2', [2, 2.6], [4, 2.6])];
  const loops = (r, v) => {
    const e1 = v.parts[0].emf, e2 = v.parts[2].emf, I1 = r.parts.R1.I, I2 = r.parts.R2.I, I3 = r.parts.R3.I, n = x => (+x.toFixed(3));
    return `node: I₁ + I₂ = ${n(I1)} + (${n(I2)}) = <b>${n(I1 + I2)} A</b> = I₃ ✓<br>`
      + `loop 1: ${e1} = 2 × ${n(I1)} + 5 × ${n(I3)} = <b>${n(2 * I1 + 5 * I3)} V</b> ✓<br>`
      + `loop 2: ${e2} = 3 × (${n(I2)}) + 5 × ${n(I3)} = <b>${n(3 * I2 + 5 * I3)} V</b> ✓`;
  };
  Object.assign(EK.circuits, {
    kirLab: {
      aria: 'Two cells in parallel branches with 2 and 3 ohm resistors, and a 5 ohm load',
      parts: kir82(6, 2), arrows: 'R1,R2,R3',
      sliders: [{ id: 'B1', prop: 'emf', label: 'V₁', min: 0, max: 12, step: 1, unit: 'V' }, { id: 'B2', prop: 'emf', label: 'V₂', min: 0, max: 12, step: 1, unit: 'V' }],
      read: loops,
    },
    ex82: { aria: 'Kirchhoff example: 6 V with 2 ohm, 2 V with 3 ohm, and 5 ohm', parts: kir82(6, 2), arrows: 'R1,R2,R3', points: [['a', [0, 0], -16, -12], ['b', [0, 2.6], -16, 24]] },
    // based on pp. 80–81: 12 V + 3 Ω | 4 Ω | 5 V + 2 Ω (the 5 V cell is charged)
    ex80: {
      aria: 'Three branches: 12 V with 3 ohm, 4 ohm alone, 5 V with 2 ohm',
      parts: () => [
        { id: 'B1', type: 'battery', a: [0, 2.6], b: [0, 1.3], emf: 12, label: '12 V', side: '-' },
        { id: 'R3', type: 'resistor', a: [0, 1.3], b: [0, 0], R: 3, label: '3 Ω', Iname: 'I3', side: '-' },
        W('t1', [0, 0], [2, 0]), W('t2', [2, 0], [4, 0]),
        { id: 'R4', type: 'resistor', a: [2, 0], b: [2, 2.6], R: 4, label: '4 Ω', Iname: 'I1' },
        { id: 'R2', type: 'resistor', a: [4, 0], b: [4, 1.3], R: 2, label: '2 Ω', Iname: 'I2' },
        { id: 'B2', type: 'battery', a: [4, 2.6], b: [4, 1.3], emf: 5, label: '5 V' },
        W('b1', [4, 2.6], [2, 2.6]), W('b0', [2, 2.6], [0, 2.6])],
      arrows: 'R3,R4,R2', opts: { batteryState: true },
    },
    // p. 84: 15 V (1 Ω) + 9.5 Ω | 10 V (0.5 Ω) | 3 V (0.1 Ω) + 1.4 Ω
    ex84: {
      aria: 'Three branches: 15 V with 1 ohm internal and 9.5 ohm, 10 V with 0.5 ohm internal, 3 V with 0.1 ohm internal and 1.4 ohm',
      parts: () => [
        { id: 'B1', type: 'battery', a: [0, 2.6], b: [0, 1.4], emf: 15, r: 1, label: '15 V · 1 Ω', side: '-' },
        { id: 'R1', type: 'resistor', a: [0, 1.4], b: [0, 0], R: 9.5, label: '9.5 Ω', Iname: 'I1', side: '-' },
        { id: 'B2', type: 'battery', a: [2, 0], b: [2, 2.6], emf: 10, r: 0.5, label: '10 V · 0.5 Ω', Iname: 'I2' },
        { id: 'B3', type: 'battery', a: [4, 2.6], b: [4, 1.4], emf: 3, r: 0.1, label: '3 V · 0.1 Ω' },
        { id: 'R3', type: 'resistor', a: [4, 1.4], b: [4, 0], R: 1.4, label: '1.4 Ω', Iname: 'I3' },
        W('t1', [0, 0], [2, 0]), W('t2', [2, 0], [4, 0]), W('b1', [0, 2.6], [2, 2.6]), W('b2', [2, 2.6], [4, 2.6])],
      arrows: 'R1,B2,R3', tall: true,
    },
  });
})();
