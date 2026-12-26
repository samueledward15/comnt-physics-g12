/* Make it glow — circuit puzzles on the Circuit Builder grid.
 * Each level: locked parts (the puzzle), a tray of parts with fixed values, a goal checked on the live solve,
 * a live readout of the goal quantity, a hint, and one reference solution (used by tests/glow.test.js only).
 * Locked parts can carry a `tag` so the goal can find them; the builder gives every part its id.
 * S (passed to check/show): S.t(tag) → that part's result · S.of(type) → results of every part of a type
 * · S.sw(closed) → the same circuit solved with every switch forced open/closed. */
(function (root) {
  'use strict';
  const W = pts => {                       // wires along an axis-aligned path, one per unit edge
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      let [x, y] = pts[i]; const [x2, y2] = pts[i + 1], dx = Math.sign(x2 - x), dy = Math.sign(y2 - y);
      while (x !== x2 || y !== y2) { out.push({ type: 'wire', a: [x, y], b: [x + dx, y + dy] }); x += dx; y += dy; }
    }
    return out;
  };
  const P = (type, a, b, v) => Object.assign({ type, a, b }, v || {});
  const ek = (a, b) => [a + '', b + ''].sort().join('|');
  // the usual loop: battery on the left edge (+ at the top), rectangle x 1..5 · y 1..4, minus the gap edges
  function frame(emf, r, gaps, keep) {
    const skip = new Set(gaps.map(([a, b]) => ek(a, b)).concat((keep || []).map(([a, b]) => ek(a, b))));
    const loop = W([[1, 2], [1, 1], [5, 1], [5, 4], [1, 4], [1, 3]]).filter(w => !skip.has(ek(w.a, w.b)));
    return [P('battery', [1, 3], [1, 2], { emf, r: r || 0, tag: 'B' }), ...loop];
  }
  const near = (v, t, tol) => Math.abs(v - t) <= (tol || 0.01);
  const f = (v, u) => (Math.abs(v) < 1e-9 ? 0 : +v.toFixed(2)) + ' ' + u;
  const amm = S => { const a = S.of('ammeter'); return a.length ? a[0].reading : NaN; };
  const TOP = [[3, 1], [4, 1]];

  const LEVELS = [
    { id: 'g1', lesson: 'l11a', t: 'Close the circuit', ar: 'اقفل الدايرة',
      goal: 'نوّر اللمبة، بس بمفتاح تقدر تفتحه وتقفله.',
      parts: () => frame(6, 0, [TOP]).concat(P('lamp', [5, 2], [5, 3], { R: 12, P0: 3, tag: 'L', side: '-' })).filter(p => !(p.type === 'wire' && ek(p.a, p.b) === ek([5, 2], [5, 3]))),
      tray: [{ type: 'switch', n: 1, vals: { closed: false } }], par: 1,
      check: S => S.of('switch').length > 0 && S.t('L').P > 0.1,
      show: S => 'Lamp: ' + f(Math.abs(S.t('L').P), 'W'),
      hint: 'حط المفتاح في الفتحة اللي فوق، وبعدين دوس عليه مرتين (مرة تختاره ومرة يقفل).',
      sol: () => [P('switch', [3, 1], [4, 1], { closed: true })] },

    { id: 'g2', lesson: 'l11a', t: 'Read the current', ar: 'اقرا التيار',
      goal: 'خلّي الأميتر يقرا <bdi>2 A</bdi>.',
      parts: () => frame(6, 0, [TOP, [[5, 2], [5, 3]]]).concat(P('resistor', [5, 2], [5, 3], { R: 3 })),
      tray: [{ type: 'ammeter', n: 1 }, { type: 'voltmeter', n: 1 }], par: 1,
      check: S => near(amm(S), 2),
      show: S => 'Ammeter: ' + (isNaN(amm(S)) ? '—' : f(amm(S), 'A')),
      hint: 'الأميتر بيتوصّل على التوالي: يعني التيار لازم يعدّي جوّاه. الفولتميتر هنا هيقطع الدايرة.',
      sol: () => [P('ammeter', [3, 1], [4, 1])] },

    { id: 'g3', lesson: 'l11a', t: 'Read 8 V', ar: 'اقرا 8 فولت',
      goal: 'خلّي الفولتميتر يقرا <bdi>8 V</bdi>.',
      parts: () => frame(12, 0, [[[2, 1], [3, 1]], [[5, 2], [5, 3]]]).concat(P('resistor', [2, 1], [3, 1], { R: 4 }), P('resistor', [5, 2], [5, 3], { R: 8 })),
      tray: [{ type: 'voltmeter', n: 1 }], par: 1,
      check: S => S.of('voltmeter').some(v => near(v.reading, 8)),
      show: S => { const v = S.of('voltmeter'); return 'Voltmeter: ' + (v.length ? f(v[0].reading, 'V') : '—'); },
      hint: 'الفولتميتر بيتوصّل على التوازي مع المقاومة: اعمل له طريق جنبها بسلكين، من طرفها لطرفها.',
      sol: () => [...W([[5, 2], [6, 2]]), P('voltmeter', [6, 2], [6, 3]), ...W([[6, 3], [5, 3]])] },

    { id: 'g4', lesson: 'l11b', t: 'Exactly 2 A', ar: '2 أمبير بالظبط',
      goal: 'البطارية <bdi>12 V</bdi>. اختار المقاومة اللي تخلّي الأميتر يقرا <bdi>2 A</bdi>.',
      parts: () => frame(12, 0, [TOP, [[3, 4], [2, 4]]]).concat(P('ammeter', [3, 4], [2, 4])),
      tray: [{ type: 'resistor', n: 1, vals: { R: 2 } }, { type: 'resistor', n: 1, vals: { R: 4 } }, { type: 'resistor', n: 1, vals: { R: 6 } }], par: 1,
      check: S => near(amm(S), 2),
      show: S => 'Ammeter: ' + f(amm(S), 'A'),
      hint: 'R = V ÷ I = 12 ÷ 2. محتاج مقاومة واحدة بس.',
      sol: () => [P('resistor', [3, 1], [4, 1], { R: 6 })] },

    { id: 'g5', lesson: 'l11b', t: 'Lamp at its rating', ar: 'اللمبة على قدرتها',
      goal: 'اللمبة مكتوب عليها <bdi>3 W</bdi> ومقاومتها <bdi>12 Ω</bdi>. خلّيها تاخد <bdi>3 W</bdi> بالظبط، لا تتحرق ولا تبقى ضعيفة.',
      parts: () => frame(12, 0, [TOP, [[5, 2], [5, 3]]]).concat(P('lamp', [5, 2], [5, 3], { R: 12, P0: 3, tag: 'L', side: '-' })),
      tray: [{ type: 'resistor', n: 1, vals: { R: 6 } }, { type: 'resistor', n: 1, vals: { R: 12 } }, { type: 'resistor', n: 1, vals: { R: 24 } }], par: 1,
      check: S => near(Math.abs(S.t('L').P), 3, 0.02),
      show: S => 'Lamp: ' + f(Math.abs(S.t('L').P), 'W') + ' (rated 3 W)',
      hint: 'P = I²R ← اللمبة محتاجة <bdi>I = 0.5 A</bdi>. يبقى المقاومة الكلية <bdi>12 ÷ 0.5 = 24 Ω</bdi>.',
      sol: () => [P('resistor', [3, 1], [4, 1], { R: 12 })] },

    { id: 'g6', lesson: 'l12a', t: '3 Ω from 6 Ω', ar: '3 أوم من 6 أوم',
      goal: 'معاك مقاومات <bdi>6 Ω</bdi> بس. خلّي الأميتر يقرا <bdi>2 A</bdi> من بطارية <bdi>6 V</bdi>.',
      parts: () => frame(6, 0, [TOP, [[3, 4], [2, 4]]]).concat(P('ammeter', [3, 4], [2, 4])),
      tray: [{ type: 'resistor', n: 3, vals: { R: 6 } }], par: 2,
      check: S => near(amm(S), 2),
      show: S => 'Ammeter: ' + f(amm(S), 'A') + ' → R′ = ' + (amm(S) > 1e-9 ? f(6 / amm(S), 'Ω') : '—'),
      hint: 'محتاج <bdi>R′ = 3 Ω</bdi>، أقل من 6. التوازي بيقلّل المقاومة: مقاومتين متساويتين على التوازي = نصّ واحدة.',
      sol: () => [P('resistor', [3, 1], [4, 1], { R: 6 }), ...W([[3, 1], [3, 0]]), P('resistor', [3, 0], [4, 0], { R: 6 }), ...W([[4, 0], [4, 1]])] },

    { id: 'g7', lesson: 'l12a', t: 'Make 9 Ω', ar: 'اعمل 9 أوم',
      goal: 'بثلاث مقاومات <bdi>6 Ω</bdi>، خلّي الأميتر يقرا <bdi>1 A</bdi> من بطارية <bdi>9 V</bdi>.',
      parts: () => frame(9, 0, [[[2, 1], [3, 1]], TOP, [[3, 4], [2, 4]]]).concat(P('ammeter', [3, 4], [2, 4])),
      tray: [{ type: 'resistor', n: 3, vals: { R: 6 } }], par: 3,
      check: S => near(amm(S), 1),
      show: S => 'Ammeter: ' + f(amm(S), 'A') + ' → R′ = ' + (amm(S) > 1e-9 ? f(9 / amm(S), 'Ω') : '—'),
      hint: '<bdi>9 = 6 + 3</bdi>. والـ 3 عملناها في المستوى اللي فات.',
      sol: () => [P('resistor', [2, 1], [3, 1], { R: 6 }), P('resistor', [3, 1], [4, 1], { R: 6 }), ...W([[3, 1], [3, 0]]), P('resistor', [3, 0], [4, 0], { R: 6 }), ...W([[4, 0], [4, 1]])] },

    { id: 'g8', lesson: 'l12a', t: 'Make 4 Ω', ar: 'اعمل 4 أوم',
      goal: 'بثلاث مقاومات <bdi>6 Ω</bdi>، خلّي الأميتر يقرا <bdi>3 A</bdi> من بطارية <bdi>12 V</bdi>.',
      parts: () => frame(12, 0, [[[2, 1], [3, 1]], TOP, [[3, 4], [2, 4]]]).concat(P('ammeter', [3, 4], [2, 4])),
      tray: [{ type: 'resistor', n: 3, vals: { R: 6 } }], par: 3,
      check: S => near(amm(S), 3),
      show: S => 'Ammeter: ' + f(amm(S), 'A') + ' → R′ = ' + (amm(S) > 1e-9 ? f(12 / amm(S), 'Ω') : '—'),
      hint: 'جرّب <bdi>12 Ω</bdi> على التوازي مع <bdi>6 Ω</bdi>: <bdi>(12 × 6) ÷ (12 + 6) = 4</bdi>.',
      sol: () => [P('resistor', [2, 1], [3, 1], { R: 6 }), P('resistor', [3, 1], [4, 1], { R: 6 }), ...W([[2, 1], [2, 0]]), P('resistor', [2, 0], [3, 0], { R: 6 }), ...W([[3, 0], [4, 0], [4, 1]])] },

    { id: 'g9', lesson: 'l12a', t: 'Two bright lamps', ar: 'لمبتين منوّرين على الآخر',
      goal: 'كل لمبة مكتوب عليها <bdi>6 V · 6 W</bdi>. خلّي الاتنين ياخدوا <bdi>6 W</bdi> من البطارية.',
      parts: () => frame(6, 0, [[[5, 2], [5, 3]]]),
      tray: [{ type: 'lamp', n: 2, vals: { R: 6, P0: 6, side: '-' } }], par: 2,
      check: S => { const l = S.of('lamp'); return l.length === 2 && l.every(x => near(Math.abs(x.P), 6, 0.02)); },
      show: S => 'Lamps: ' + (S.of('lamp').map(x => f(Math.abs(x.P), 'W')).join(' · ') || '—'),
      hint: 'على التوالي كل لمبة هتاخد نصّ الجهد بس. على التوازي كل واحدة بتاخد جهد البطارية كله.',
      sol: () => [P('lamp', [5, 2], [5, 3], { R: 6, P0: 6 }), ...W([[5, 2], [6, 2]]), P('lamp', [6, 2], [6, 3], { R: 6, P0: 6 }), ...W([[6, 3], [5, 3]])] },

    { id: 'g10', lesson: 'l12b', t: 'A switch for one lamp', ar: 'مفتاح للمبة واحدة',
      goal: 'لمبة تفضل منوّرة على طول، والتانية تنوّر بس لما تقفل المفتاح. الاتنين <bdi>6 W</bdi> لما ينوّروا.',
      parts: () => frame(6, 0, [[[5, 2], [5, 3]]]),
      tray: [{ type: 'lamp', n: 2, vals: { R: 6, P0: 6, side: '-' } }, { type: 'switch', n: 1, vals: { closed: false } }], par: 3,
      check: S => {
        if (!S.of('switch').length) return false;
        const on = S.sw(true), off = S.sw(false); if (!on || !off) return false;
        const a = on.of('lamp').map(x => Math.abs(x.P)), b = off.of('lamp').map(x => Math.abs(x.P));
        return a.length === 2 && a.every(p => near(p, 6, 0.02)) && b.filter(p => near(p, 6, 0.02)).length === 1 && b.filter(p => p < 1e-6).length === 1;
      },
      show: S => 'Lamps: ' + (S.of('lamp').map(x => f(Math.abs(x.P), 'W')).join(' · ') || '—'),
      hint: 'اللمبتين على التوازي، والمفتاح على التوالي مع لمبة واحدة بس جوّه فرعها.',
      sol: () => [P('lamp', [5, 2], [5, 3], { R: 6, P0: 6 }), P('switch', [5, 2], [6, 2], { closed: true }), P('lamp', [6, 2], [6, 3], { R: 6, P0: 6 }), ...W([[6, 3], [5, 3]])] },

    { id: 'g11', lesson: 'l12b', t: 'Fix the voltmeter', ar: 'صلّح الفولتميتر',
      goal: 'حد وصّل الفولتميتر غلط واللمبة طافية. صلّحها: اللمبة تنوّر والفولتميتر يقرا جهدها <bdi>6 V</bdi>.',
      parts: () => frame(6, 0, [[[2, 1], [3, 1]], [[5, 2], [5, 3]]]).concat(P('lamp', [5, 2], [5, 3], { R: 12, P0: 3, tag: 'L', side: '-' })),
      start: () => [P('voltmeter', [2, 1], [3, 1], { src: 'g0' })],
      tray: [{ type: 'voltmeter', n: 1 }], par: 1,
      check: S => S.t('L').P > 0.1 && S.of('voltmeter').some(v => near(v.reading, 6)),
      show: S => 'Lamp: ' + f(Math.abs(S.t('L').P), 'W') + ' · Voltmeter: ' + (S.of('voltmeter').length ? f(S.of('voltmeter')[0].reading, 'V') : '—'),
      hint: 'امسح الفولتميتر بالـ <bdi>Eraser</bdi> وحط مكانه سلك، وبعدين وصّله جنب اللمبة على التوازي.',
      sol: () => [...W([[2, 1], [3, 1]]), ...W([[5, 2], [6, 2]]), P('voltmeter', [6, 2], [6, 3]), ...W([[6, 3], [5, 3]])] },

    { id: 'g12', lesson: 'l12b', t: 'Dim to 3 W', ar: 'وطّي اللمبة لـ 3 وات',
      goal: 'اللمبة <bdi>12 Ω</bdi> على بطارية <bdi>12 V</bdi>. استخدم الريوستات وخلّي اللمبة تاخد <bdi>3 W</bdi>.',
      parts: () => frame(12, 0, [TOP, [[5, 2], [5, 3]]]).concat(P('lamp', [5, 2], [5, 3], { R: 12, P0: 12, tag: 'L', side: '-' })),
      tray: [{ type: 'rheostat', n: 1, vals: { R: 0, max: 30 }, edit: true }], par: 1,
      check: S => S.of('rheostat').length > 0 && near(Math.abs(S.t('L').P), 3, 0.02),
      show: S => 'Lamp: ' + f(Math.abs(S.t('L').P), 'W'),
      hint: 'حط الريوستات في الفتحة، واختاره وحرّك السلايدر. <bdi>3 W</bdi> على <bdi>12 Ω</bdi> يعني <bdi>I = 0.5 A</bdi>.',
      sol: () => [P('rheostat', [3, 1], [4, 1], { R: 12, max: 30 })] },

    { id: 'g13', lesson: 'l13', t: 'Terminal voltage 10 V', ar: 'فرق جهد القطبين 10 فولت',
      goal: 'البطارية <bdi>12 V</bdi> ومقاومتها الداخلية <bdi>1 Ω</bdi>. خلّي الفولتميتر اللي على أطرافها يقرا <bdi>10 V</bdi>.',
      parts: () => frame(12, 1, [TOP]).concat(W([[1, 2], [0, 2]]), P('voltmeter', [0, 2], [0, 3]), W([[0, 3], [1, 3]])),
      tray: [{ type: 'resistor', n: 1, vals: { R: 2 } }, { type: 'resistor', n: 1, vals: { R: 5 } }, { type: 'resistor', n: 1, vals: { R: 10 } }], par: 1,
      check: S => S.of('voltmeter').some(v => near(v.reading, 10)),
      show: S => 'Voltmeter: ' + f(S.of('voltmeter')[0].reading, 'V'),
      hint: '<bdi>V = V_B − Ir</bdi> ← <bdi>10 = 12 − I × 1</bdi> يعني <bdi>I = 2 A</bdi>، فالمقاومة الخارجية <bdi>10 ÷ 2</bdi>.',
      sol: () => [P('resistor', [3, 1], [4, 1], { R: 5 })] },

    { id: 'g14', lesson: 'l13', t: 'Charge the battery', ar: 'اشحن البطارية',
      goal: 'البطارية <bdi>12 V</bdi> هتشحن البطارية <bdi>6 V</bdi>. خلّي تيار الشحن <bdi>1 A</bdi>.',
      parts: () => frame(12, 0, [TOP, [[5, 2], [5, 3]], [[3, 4], [2, 4]]]).concat(P('battery', [5, 3], [5, 2], { emf: 6, r: 0, tag: 'B2' }), P('ammeter', [3, 4], [2, 4])),
      tray: [{ type: 'resistor', n: 1, vals: { R: 2 } }, { type: 'resistor', n: 1, vals: { R: 4 } }, { type: 'resistor', n: 1, vals: { R: 6 } }], par: 1,
      check: S => S.t('B2').state === 'charging' && near(amm(S), 1),
      show: S => 'Ammeter: ' + f(amm(S), 'A') + ' · 6 V battery: ' + (S.t('B2').state === 'charging' ? 'charging' : S.t('B2').state),
      hint: 'البطاريتين عكس بعض: <bdi>I = (12 − 6) ÷ R</bdi>.',
      sol: () => [P('resistor', [3, 1], [4, 1], { R: 6 })] },

    { id: 'g15', lesson: 'l14', t: 'No current in the middle', ar: 'مفيش تيار في النص',
      goal: 'اختار المقاومة اللي في الفرع اليمين علشان الأميتر اللي في الفرع اللي في النص يقرا <bdi>0</bdi>.',
      parts: () => [...W([[1, 1], [5, 1]]), P('resistor', [1, 1], [1, 2], { R: 2 }), ...W([[1, 2], [1, 3]]), P('battery', [1, 4], [1, 3], { emf: 6, r: 0 }),
        ...W([[3, 1], [3, 2]]), P('ammeter', [3, 2], [3, 3], { tag: 'Am' }), P('battery', [3, 4], [3, 3], { emf: 3, r: 0 }),
        ...W([[5, 2], [5, 4]]), ...W([[1, 4], [5, 4]])],
      tray: [{ type: 'resistor', n: 1, vals: { R: 1 } }, { type: 'resistor', n: 1, vals: { R: 2 } }, { type: 'resistor', n: 1, vals: { R: 4 } }], par: 1,
      check: S => S.of('resistor').length === 2 && S.t('Am').reading < 1e-6,
      show: S => 'Middle ammeter: ' + f(S.t('Am').reading, 'A'),
      hint: 'لو مفيش تيار في النص، يبقى جهد السلك اللي فوق <bdi>3 V</bdi>. الفرع الشمال بيدّي <bdi>(6 − 3) ÷ 2 = 1.5 A</bdi>، وده كله لازم يعدّي في اليمين.',
      sol: () => [P('resistor', [5, 1], [5, 2], { R: 2 })] },
  ];
  root.ComntGlow = LEVELS;
  if (typeof module !== 'undefined' && module.exports) module.exports = LEVELS;
})(typeof window !== 'undefined' ? window : globalThis);
