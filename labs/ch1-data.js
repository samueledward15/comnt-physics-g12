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
      read: r => r.parts.K.I ? '<span class="ar">الدائرة <b>مقفولة</b> ← التيار بيمشي واللمبة بتنوّر 💡</span>' : '<span class="ar">الدائرة <b>مفتوحة</b> ← مفيش تيار، واللمبة مطفية</span>',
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
})();
