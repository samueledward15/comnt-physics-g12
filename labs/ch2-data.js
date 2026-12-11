/* Chapter 2 · field maps used by the lessons (read by field-kit.js). Lengths in cm, currents in A.
 * Wire ⟂ page: I > 0 = ⊙ out of the page, I < 0 = ⊗ into. Line in the page: current a → b.
 * Page numbers are the printed book pages (El-Moasser 2027). Keep views ≈ 3:2 or flatter so they fit phones. */
(function () {
  const FK = window.FK || (window.FK = { maps: {} }), F = window.ComntField, f = F.fmt;
  const W = (id, x, y, I, label) => ({ id, type: 'wire', at: [x, y], I, label });
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const T = v => (Math.abs(v) < 1e-12 ? '0' : f(v)) + ' T';
  const tot = (st, p) => F.mag(st.B(p));

  Object.assign(FK.maps, {
    // ---------- 2-1a ----------
    wire1: {   // p.96–97 · one wire, drag the compass
      aria: 'Field lines around one long straight wire, seen from above',
      view: [-7, -4.5, 7, 4.5], sources: [W('w1', 0, 0, 8)], probe: [3, 0], flip: true,
      sliders: [{ id: 'w1', min: 1, max: 20, label: 'I' }],
      read: st => { const d = dist(st.probe, [0, 0]); return d < .2 ? '<span class="ar">بعّد البوصلة عن السلك</span>' : `d = ${f(d)} cm → B = μI / 2πd = <b>${T(tot(st, st.probe))}</b>`; },
      hint: 'اسحب البوصلة، ودوس على السلك عشان تعكس التيار',
    },
    ex98: {   // p.98 example 1
      aria: 'A wire carrying 10 A and a point 10 cm away', view: [-14, -7, 14, 7], density: .45,
      sources: [W('w1', 0, 0, 10)], points: { P: [10, 0] },
    },
    ex98b: {   // p.98 example 2 · wire at 30° in the page, point a on the horizontal 5 cm from where it crosses
      aria: 'A wire inclined at 30 degrees and a point a', view: [-2, -2.5, 7, 3.5],
      sources: [{ id: 'w', type: 'line', a: [-2 * Math.cos(Math.PI / 6), -2 * Math.sin(Math.PI / 6)], b: [6 * Math.cos(Math.PI / 6), 6 * Math.sin(Math.PI / 6)], I: 4, labelAt: [3.4, 2.9] }],
      points: { a: [5, 0], d: [5 - 2.5 * Math.sin(Math.PI / 6), 2.5 * Math.cos(Math.PI / 6)] },
    },
    earthWire: {   // p.99 · a wire in Earth's field: one side adds, the other side cancels
      aria: 'A vertical wire in the horizontal field of the Earth, seen from above (north is up)',
      view: [-12, -7, 12, 7], sources: [W('w1', 0, 0, 10), { type: 'uniform', B: [0, 3e-5, 0], name: 'B Earth (north ↑)' }],
      probe: [6, 0], flip: true, neutral: 'button',
      sliders: [{ id: 'w1', min: 2, max: 20, label: 'I' }],
      read: st => `B<sub>total</sub> at the compass = <b>${T(tot(st, st.probe))}</b>`,
      hint: 'حرّك البوصلة حوالين السلك، ودوس <bdi>Show B = 0</bdi>',
    },
    wireExt: {   // p.99 example · wire in the page + uniform field out of the page
      aria: 'A wire in the page inside a uniform field out of the page, with points a and b',
      view: [-6, -3, 7, 3], sources: [{ id: 'w', type: 'line', a: [0, -3], b: [0, 3], I: 5, labelAt: [.4, 2.3] }, { type: 'uniform', B: [0, 0, F.wireB(5, .02)] }],
      points: { a: [-2, 0], b: [4, 0] }, neutral: 'show',
    },
    ty100: {   // p.100 TY 2 · current down, external 2e-5 T into the page
      aria: 'Answer: a wire with current downwards in a field into the page; the field at b is zero',
      view: [-4, -3, 6, 3], sources: [{ id: 'w', type: 'line', a: [0, 3], b: [0, -3], I: 2, labelAt: [.4, 2.3] }, { type: 'uniform', B: [0, 0, -2e-5] }],
      points: { a: [-2, 0], b: [4, 0] }, neutral: 'show',
      read: st => `B<sub>a</sub> = ${T(tot(st, [-2, 0]))} · B<sub>b</sub> = <b>${T(tot(st, [4, 0]))}</b>`,
    },

    // ---------- 2-1b ----------
    twoSame: {   // p.103–104 (a) · 2 A and 3 A, 30 cm apart, same direction
      aria: 'Two parallel wires, 2 A and 3 A, currents in the same direction, seen from above',
      view: [-20, -12, 50, 12], density: .22, sources: [W('w1', 0, 0, 2), W('w2', 30, 0, 3)], probe: [12, 0], probeAxis: true, graph: true, neutral: 'button',
      read: st => `x = ${f(st.probe[0])} cm → B = <b>${T(tot(st, st.probe))}</b>`,
      hint: 'اسحب البوصلة على الخط، وشوف المنحنى الأصفر بيقطع الصفر فين',
    },
    twoOpp: {   // p.104 (b) · opposite directions
      aria: 'Two parallel wires, 2 A and 3 A, currents in opposite directions',
      view: [-80, -17, 45, 17], density: .22, sources: [W('w1', 0, 0, 2), W('w2', 30, 0, -3)], probe: [-60, 0], probeAxis: true, graph: true, neutral: 'button',
      read: st => `x = ${f(st.probe[0])} cm → B = <b>${T(tot(st, st.probe))}</b>`,
    },
    ex103: {   // p.103 example: 20 A and 40 A, 30 cm apart, point 20 cm from the 40 A wire
      aria: 'Two wires 30 cm apart, 20 A and 40 A, and a point between them', view: [-12, -9, 42, 9], density: .2,
      sources: [W('w1', 0, 0, 20), W('w2', 30, 0, 40)], points: { P: [10, 0] }, graph: true, flip: true,
      read: st => `B at P = <b>${T(tot(st, [10, 0]))}</b>`,
      hint: 'دوس على السلك التاني عشان تعكس تياره',
    },
    three: {   // p.104 example 3 · a(2I) y b(I) x c(2I), d = 4 cm
      aria: 'Three parallel wires a, b and c with points y and x', view: [-6, -7, 26, 7], density: .25,
      sources: [W('a', 0, 0, 4, 'a'), W('b', 8, 0, 2, 'b'), W('c', 20, 0, 4, 'c')], points: { y: [4, 0], x: [16, 0] }, graph: true,
      read: st => `B<sub>y</sub> / B<sub>x</sub> = <b>${f(tot(st, [4, 0]) / tot(st, [16, 0]))}</b>`,
    },
    perp: {   // p.106 · 40 A ⊙ 20 cm above X, 22.5 A in the page 20 cm below X
      aria: 'A wire out of the page above point X and a wire in the page below X', view: [-36, -26, 36, 26], density: .35,
      sources: [W('w1', 0, 20, 40), { id: 'w2', type: 'line', a: [-30, -20], b: [30, -20], I: 22.5, labelAt: [8, -15] }], points: { X: [0, 0] },
      read: st => { const b = st.B([0, 0]); return `B₁ (in the page) = ${T(Math.hypot(b[0], b[1]))} · B₂ (⊙) = ${T(Math.abs(b[2]))} → B<sub>t</sub> = √(B₁² + B₂²) = <b>${T(F.mag(b))}</b>`; },
    },
    cross: {   // p.107 TY1 · crossing insulated wires in the page
      aria: 'Two crossing wires in the page with points a, b, c and d', view: [-9, -7, 9, 7], neutral: 'button',
      sources: [{ id: 'v', type: 'line', a: [0, -7], b: [0, 7], I: 2, label: '2I ·', labelAt: [.6, 4] }, { id: 'h', type: 'line', a: [9, 0], b: [-9, 0], I: 1, label: 'I ·', labelAt: [-6, .8] }],
      points: { a: [-6, 3], b: [-6, -3], c: [6, 6], d: [2, -6] },
    },
    ty3: {   // p.107 TY3
      aria: 'A 6 A wire out of the page and two 3 A wires into the page around point x', view: [-7, -4, 3, 4], density: .3,
      sources: [W('w1', -4, 0, 6), W('w2', 0, 2, -3), W('w3', 0, -2, -3)], points: { x: [0, 0] },
      read: st => `B at x = <b>${T(tot(st, [0, 0]))}</b>`,
    },
    // ---------- 2-2a ----------
    loop1: {   // p.110 · 20 turns, 11 cm, 1.4 A
      aria: 'A circular coil in the page: field out of the page inside, into the page outside', view: [-20, -13, 20, 13], flip: true,
      sources: [{ id: 'c', type: 'loop', at: [0, 0], r: 11, N: 20, I: 1.4 }], points: { c: [0, 0] },
      read: st => `B at the centre = <b>${T(tot(st, [0, 0]))}</b>`, hint: 'دوس على الملف عشان تعكس التيار: ⊙ و ⊗ بيتبدّلوا',
    },
    coilWire: {   // p.115 · coil (3 turns, 5 cm, 1 A, clockwise) + straight wire 15 cm from its centre
      aria: 'A circular coil and a straight wire in the same plane', view: [-18, -7, 18, 17],
      sources: [{ id: 'c', type: 'loop', at: [0, 0], r: 5, N: 3, I: -1 }, { id: 'w', type: 'line', a: [18, 15], b: [-18, 15], I: F.loopB(3, 1, .05) / F.wireB(1, .15), labelAt: [5, 12.6] }],
      points: { c: [0, 0] }, neutral: 'show',
      read: st => `B at the centre = <b>${T(tot(st, [0, 0]))}</b>`,
    },
    coilLab: {   // Coil & Wire Lab
      aria: 'Coil and Wire Lab: change the currents and flip them to cancel the field at the centre', view: [-18, -7, 18, 17], flip: true,
      sources: [{ id: 'c', type: 'loop', at: [0, 0], r: 5, N: 3, I: -1 }, { id: 'w', type: 'line', a: [18, 15], b: [-18, 15], I: 10, labelAt: [5, 12.6] }],
      points: { c: [0, 0] }, neutral: 'button',
      sliders: [{ id: 'w', min: 0, max: 60, step: 1, label: 'I wire' }, { id: 'c', min: 1, max: 5, step: 1, label: 'I coil' }],
      tasks: [
        { t: 'خلّي المجال عند المركز <b>صفر</b>', ok: st => tot(st, [0, 0]) < 4e-7 },
        { t: 'خلّي المجال عند المركز <b>أكبر من 10⁻⁴ T</b>', ok: st => tot(st, [0, 0]) > 1e-4 },
      ],
      read: st => `B at the centre = <b>${T(tot(st, [0, 0]))}</b>`,
      hint: 'دوس على السلك أو الملف عشان تعكس التيار، وغيّر التيارات من الشريط',
    },
    tangent: {   // p.116 · 1 turn, 5 cm, 3 A + wire 5 A touching it
      aria: 'A one-turn coil with a straight wire touching it', view: [-14, -9, 14, 9], flip: true,
      sources: [{ id: 'c', type: 'loop', at: [0, 0], r: 5, I: 3 }, { id: 'w', type: 'line', a: [-5, 9], b: [-5, -9], I: 5, labelAt: [-12.5, 7] }],
      points: { c: [0, 0] },
      read: st => `B at the centre = <b>${T(tot(st, [0, 0]))}</b>`, hint: 'دوس على الملف عشان تعكس اتجاه تياره',
    },
    wound: {   // p.117 ex3 · a long wire with a ring of 5 cm wound in it, 2 A
      aria: 'A long wire with one part wound into a ring', view: [-14, -6, 14, 12],
      sources: [{ id: 'c', type: 'loop', at: [0, 5], r: 5, I: 2 }, { id: 'w', type: 'line', a: [14, 0], b: [-14, 0], I: 2, labelAt: [8, -2.8] }],
      points: { c: [0, 5] },
      read: st => `B<sub>c</sub> = <b>${T(tot(st, [0, 5]))}</b>`,
    },
    perpCoil: {   // p.118 · wire ⟂ the coil's plane, touching it
      aria: 'A straight wire perpendicular to the plane of a coil and touching it', view: [-32, -24, 36, 24],
      sources: [{ id: 'c', type: 'loop', at: [0, 0], r: 20, I: 5 }, W('w', 20, 0, 20)],
      points: { c: [0, 0] },
      read: st => { const b = st.B([0, 0]); return `B<sub>wire</sub> = ${T(Math.hypot(b[0], b[1]))} · B<sub>coil</sub> = ${T(Math.abs(b[2]))} → <b>${T(F.mag(b))}</b>`; },
    },
    concentric: {   // p.119 · two concentric coils in one plane, same direction
      aria: 'Two concentric coils in the same plane', view: [-60, -44, 60, 44], flip: true,
      sources: [{ id: 'c1', type: 'loop', at: [0, 0], r: 40, N: 300, I: 10 }, { id: 'c2', type: 'loop', at: [0, 0], r: 30, N: 400, I: 6 }],
      points: { c: [0, 0] },
      read: st => `B at the common centre = <b>${T(tot(st, [0, 0]))}</b>`, hint: 'دوس على أي ملف عشان تعكس تياره',
    },
    lab: {   // Wire Field Lab (full screen)
      aria: 'Wire Field Lab: move wires, flip currents and find the neutral point', view: [-25, -12, 35, 12], density: .22,
      sources: [W('w1', -10, 0, 3, 'I₁'), W('w2', 20, 0, -3, 'I₂')], probe: [5, 0], probeAxis: true, graph: true, neutral: 'button', flip: true, drag: 'x',
      points: { P: [5, 0] },
      sliders: [{ id: 'w1', min: 1, max: 10, label: 'I₁' }, { id: 'w2', min: 1, max: 10, label: 'I₂' }],
      tasks: [
        { t: 'خلّي نقطة التعادل <b>بين</b> السلكين', ok: st => st.neutral.some(p => { const xs = st.src.filter(o => o.type === 'wire').map(o => o.at[0]); return p[0] > Math.min(...xs) && p[0] < Math.max(...xs); }) },
        { t: 'خلّي نقطة التعادل <b>برّه</b> السلكين', ok: st => st.neutral.some(p => { const xs = st.src.filter(o => o.type === 'wire').map(o => o.at[0]); return p[0] < Math.min(...xs) || p[0] > Math.max(...xs); }) },
        { t: 'خلّي المجال عند <b>P</b> يساوي صفر', ok: st => st.neutral.some(p => Math.abs(p[0] - 5) < .3 && Math.abs(p[1]) < .3) },
      ],
      read: st => `x = ${f(st.probe[0])} cm → B = <b>${T(tot(st, st.probe))}</b>`,
      hint: 'البداية: تيارين متساويين وعكس بعض، فمفيش نقطة تعادل. اسحب السلك يمين وشمال · دوس عليه يعكس التيار · غيّر التيار من الشريط',
    },

    // ---------- 2-3a · forces ----------
    catapult: {   // p.130 fig 2 · a wire ⊙ in a uniform field: lines crowd on one side → the wire is pushed to the other side
      aria: 'A current-carrying wire in a uniform field: the combined field lines and the force on the wire',
      view: [-9, -5.5, 9, 5.5], density: .5, sources: [W('w1', 0, 0, 10), { type: 'uniform', B: [5e-5, 0, 0], name: 'B ext →' }], flip: true, forces: true,
      sliders: [{ id: 'w1', min: 2, max: 20, label: 'I' }],
      read: st => { const q = st.forces[0].f; return `F/ℓ = B<sub>ext</sub> I = <b>${f(Math.hypot(...q))} N/m</b> ${q[1] > 0 ? '↑' : '↓'} <span class="ar">(من ناحية الخطوط الكتير لناحية الخطوط القليلة)</span>`; },
      hint: 'دوس على السلك يعكس التيار، وشوف الخطوط اتزحمت فين والقوة راحت فين',
    },
    pair: {   // p.137 · two parallel wires: same direction attract, opposite repel
      aria: 'Two long parallel wires seen end-on, with the force on each', view: [-12, -6, 12, 6], density: .4,
      sources: [W('w1', -4, 0, 10, 'I₁'), W('w2', 4, 0, 10, 'I₂')], flip: true, drag: 'x', forces: 'label',
      sliders: [{ id: 'w1', min: 1, max: 20, label: 'I₁' }, { id: 'w2', min: 1, max: 20, label: 'I₂' }],
      read: st => { const [a, b] = st.src, d = Math.abs(a.at[0] - b.at[0]), same = a.I * b.I > 0; return `d = ${f(d)} cm → F/ℓ = μI₁I₂ / 2πd = <b>${f(F.mutual(Math.abs(a.I), Math.abs(b.I), d / 100, 1))} N/m</b> · <span class="ar">${same ? 'نفس الاتجاه ← <b>تجاذب</b>' : 'عكس بعض ← <b>تنافر</b>'}</span>`; },
      hint: 'دوس على سلك يعكس تياره · اسحبه يمين وشمال · القوة على الاتنين <b>متساوية</b> حتى لو التيارين مختلفين',
    },
    ex140: {   // p.140 example · two wires 8 cm apart, x in the middle
      aria: 'Two parallel wires 8 cm apart with point x between them', view: [-9, -6, 9, 6], density: .4,
      sources: [W('w1', 0, 4, 2, 'I₁'), W('w2', 0, -4, 4, 'I₂')], points: { x: [0, 0] }, forces: 'label',
    },
    three142: {   // p.142 · three wires a, b, c: 40 cm and 20 cm apart, 5 A each
      aria: 'Three parallel wires a, b and c with the force on each', view: [-52, -16, 32, 16], density: .28,
      sources: [W('a', -40, 0, 5, 'a'), W('b', 0, 0, 5, 'b'), W('c', 20, 0, 5, 'c')], flip: true, forces: 'label',
      read: st => { const fb = st.forces[1].f[0]; return `force on b = <b>${f(Math.abs(fb))} N/m</b> ${fb > 0 ? '→' : '←'} · <span class="ar">${st.src[0].I * st.src[2].I > 0 ? 'a و c نفس الاتجاه ← بيطرحوا' : 'a و c عكس بعض ← بيتجمعوا'}</span>`; },
      hint: 'دوس على <bdi>c</bdi> عشان تعكس تياره وتشوف الحالة (b)',
    },
    pqr: {   // p.143 TY4 · P and R into the page, Q out
      aria: 'Three wires P, Q and R with the net force on P', view: [-4, -6, 8, 2.5], density: .45,
      sources: [W('P', 0, 0, -5, 'P'), W('Q', 5, 0, 5, 'Q'), W('R', 0, -5, -5, 'R')], forces: true,
    },
    wiresLab: {   // Parallel Wires Lab (full screen)
      aria: 'Parallel Wires Lab: move wires, flip currents and watch the forces', view: [-18, -8, 18, 8], density: .3,
      sources: [W('w1', -9, 0, 6, 'I₁'), W('w2', 0, 0, 6, 'I₂'), W('w3', 9, 0, 3, 'I₃')], flip: true, drag: 'x', forces: 'label',
      sliders: [{ id: 'w1', min: 1, max: 12, label: 'I₁' }, { id: 'w2', min: 1, max: 12, label: 'I₂' }, { id: 'w3', min: 1, max: 12, label: 'I₃' }],
      tasks: [
        { t: 'خلّي السلكين اللي على الأطراف <b>يتزقّوا لبرّه</b> الاتنين', ok: st => st.forces[0].f[0] < 0 && st.forces[2].f[0] > 0 },
        { t: 'خلّي السلك الأوسط <b>مفيش عليه قوة</b>', ok: st => { const m = Math.max(...st.forces.map(q => Math.hypot(...q.f))); return Math.hypot(...st.forces[1].f) < m * .02; } },
        { t: 'خلّي السلك الأوسط <b>مفيش عليه قوة</b> والتيارات <b>مش متساوية</b>', ok: st => { const m = Math.max(...st.forces.map(q => Math.hypot(...q.f))); const I = st.src.map(o => Math.abs(o.I)); return Math.hypot(...st.forces[1].f) < m * .02 && I[0] !== I[2]; } },
      ],
      read: st => 'F/ℓ on I₂ = <b>' + f(Math.hypot(...st.forces[1].f)) + ' N/m</b>',
      hint: 'اسحب أي سلك · دوس عليه يعكس التيار · غيّر التيارات من الشرائط',
    },
  });
})();
