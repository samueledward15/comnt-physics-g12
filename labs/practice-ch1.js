/* Practice bank · Chapter 1. Numbers are drawn fresh each time; every answer is computed from the formula.
   Questions in English like the book; the worked solution notes in Egyptian colloquial ("ar:" lines). */
(function () {
  'use strict';
  const P = window.ComntPractice, F = P.fmt, e = 1.6e-19;
  const sci = (v, s) => F(v, s || 3);

  // ===================== 1-1a · Electric current & potential difference =====================
  P.add('ch1', 'l11a', 'Electric Current &amp; Potential Difference', '1-1a', [
    { type: 'num', make: R => { const Q = R.pick([6, 9, 12, 15, 18, 24, 30, 45, 60]), m = R.pick([1, 2, 3, 5]), I = Q * 1e-3 / (m * 60);
      return { q: `A charge of <b>${Q} mC</b> passes through a cross-section of a wire in <b>${m} min</b>. Find the current intensity.`, ask: 'I =', unit: 'mA', ans: I * 1e3,
        traps: [{ v: Q / m, ar: 'نسيت تحوّل الدقايق لثواني. الزمن لازم يبقى بالثانية: <span class="en">' + m + ' min = ' + m * 60 + ' s</span>.' }],
        sol: [`t = ${m} min = ${m * 60} s · Q = ${Q} × 10⁻³ C`, `I = Q / t = ${Q} × 10⁻³ / ${m * 60}`, `I = <b>${sci(I * 1e3)} mA</b>`, 'ar:أول خطوة دايمًا: حوّل الوحدات. الكولوم والثانية، وبعدين ارجع للـ mA في الآخر.'] }; } },

    { type: 'num', make: R => { const I = R.pick([0.8, 1.6, 2, 3.2, 4, 5, 8, 20]), t = R.pick([2, 4, 5, 10, 20]), N = I * t / e;
      return { q: `A metal wire carries a current of <b>${I} A</b>. How many electrons pass through a cross-section of it in <b>${t} s</b>? (e = 1.6 × 10⁻¹⁹ C)`, ask: 'N =', unit: 'electrons', ans: N,
        traps: [{ v: I / e, ar: 'استخدمت التيار على طول. لازم تجيب الشحنة الأول: <span class="en">Q = I t</span>، وبعدين <span class="en">N = Q / e</span>.' }, { v: I * t * e, ar: 'ضربت في e بدل ما تقسم. عدد الإلكترونات = الشحنة ÷ شحنة الإلكترون الواحد.' }],
        sol: [`Q = I t = ${I} × ${t} = ${+(I * t).toFixed(3)} C`, `N = Q / e = ${+(I * t).toFixed(3)} / (1.6 × 10⁻¹⁹)`, `N = <b>${sci(N)} electrons</b>`] }; } },

    { type: 'num', make: R => { const k = R.pick([1, 2, 2.5, 3, 5]), p = R.pick([18, 19, 20]), N = k * Math.pow(10, p), t = R.pick([2, 4, 5, 8, 10]), I = N * e / t;
      return { q: `<b>${F(N)}</b> electrons pass through a cross-section of a conductor in <b>${t} s</b>. Find the current. (e = 1.6 × 10⁻¹⁹ C)`, ask: 'I =', unit: 'A', ans: I,
        traps: [{ v: N * e, ar: 'ده الشحنة Q، مش التيار. لسه فاضل تقسم على الزمن: <span class="en">I = Q / t</span>.' }],
        sol: [`Q = N e = ${F(N)} × 1.6 × 10⁻¹⁹ = ${sci(N * e)} C`, `I = Q / t = ${sci(N * e)} / ${t}`, `I = <b>${sci(I)} A</b>`] }; } },

    { type: 'num', make: R => { const Q = R.pick([2, 4, 5, 8, 10, 15, 20]), V = R.pick([1.5, 3, 4, 6, 9, 12]), W = Q * V;
      return { q: `Moving <b>${Q} C</b> of charge between the ends of a conductor needs <b>${+W.toFixed(2)} J</b> of work. Find the potential difference between its ends.`, ask: 'V =', unit: 'V', ans: V,
        traps: [{ v: W * Q, ar: 'ضربت بدل ما تقسم. فرق الجهد = الشغل لكل كولوم: <span class="en">V = W / Q</span>.' }, { v: Q / W, ar: 'قسمت بالمقلوب. <span class="en">V = W / Q</span> (الجول على الكولوم).' }],
        sol: [`V = W / Q = ${+W.toFixed(2)} / ${Q}`, `V = <b>${V} V</b>`, 'ar:1 فولت = 1 جول لكل كولوم.'] }; } },

    { type: 'num', make: R => { const a = R.pick([5, 10, 12, 20, 30]), b = -R.pick([3, 5, 8, 10, 20, 30]), Q = R.pick([2, 4, 5, 10, 20]), W = (a - b) * Q;
      return { q: `A lamp is connected between point a at <b>+${a} V</b> and point b at <b>${String(b).replace('-', '−')} V</b>. Find the work needed to move <b>${Q} C</b> of charge through the lamp.`, ask: 'W =', unit: 'J', ans: W,
        traps: [{ v: (a + b) * Q, ar: 'طرحت من غير ما تاخد بالك من الإشارة السالبة. <span class="en">V = ' + a + ' − (' + String(b).replace('-', '−') + ') = ' + (a - b) + ' V</span>.' }, { v: (a - b) / Q, ar: 'قسمت على الشحنة. الشغل = فرق الجهد × الشحنة.' }],
        sol: [`V = V<sub>higher</sub> − V<sub>lower</sub> = ${a} − (${String(b).replace('-', '−')}) = ${a - b} V`, `W = V Q = ${a - b} × ${Q}`, `W = <b>${W} J</b>`, 'ar:خلي بالك من الإشارة السالبة: الفرق بين +' + a + ' و ' + String(b).replace('-', '−') + ' أكبر من ' + a + '.'] }; } },

    { type: 'num', make: R => { const t = R.pick([4, 5, 8, 10]), Q = R.pick([2, 4, 6, 8, 10, 12, 16, 20].filter(v => v !== t)), I = Q / t;
      return { q: 'The graph shows the charge Q that passes through a wire against time t. Find the current.', ask: 'I =', unit: 'A', ans: I,
        fig: P.graph({ x: { max: t, step: t / (t % 4 ? 5 : 4), label: 't (s)' }, y: { max: Q, step: Q / 4, label: 'Q (C)' }, lines: [{ pts: [[0, 0], [t, Q]] }] }),
        traps: [{ v: t / Q, ar: 'قسمت بالمقلوب. الميل = <span class="en">ΔQ / Δt</span> (رأسي على أفقي).' }, { v: Q * t, ar: 'في رسمة Q–t التيار هو <strong>الميل</strong> مش المساحة. المساحة بتاعت رسمة I–t.' }],
        sol: [`I = slope = ΔQ / Δt`, `I = ${Q} / ${t}`, `I = <b>${+I.toFixed(3)} A</b>`] }; } },

    { type: 'mcq', make: R => { const tx = R.pick([10, 8, 6, 5]), ty = R.pick([2, 3, 4].filter(v => v < tx)), g = (a, b) => b ? g(b, a % b) : a, d = g(tx, ty);
      const ok = `${ty / d}/${tx / d}`, inv = `${tx / d}/${ty / d}`, opts = [...new Set([ok, inv, `1/${tx}`, `${ty}/${tx + ty}`, '1/2'])].slice(0, 4);
      return { q: `The graph shows Q–t for two circuits x and y. Both reach the same charge, x after <b>${tx}</b> squares and y after <b>${ty}</b>. The ratio I<sub>x</sub> / I<sub>y</sub> is:`,
        fig: P.graph({ x: { max: 10, step: 1, label: 't', sq: 1 }, y: { max: 5, step: 1, label: 'Q', sq: 1 }, lines: [{ pts: [[0, 0], [tx, 4]], name: 'x' }, { pts: [[0, 0], [ty, 4]], name: 'y', col: '#FF8A7A' }] }),
        choices: opts.map(t => ({ t, ok: t === ok, why: t === inv ? 'قلبت النسبة. نفس الشحنة في زمن أقل = تيار <strong>أكبر</strong>، يعني <span class="en">I ∝ 1/Δt</span>.' : '' })),
        sol: [`same ΔQ → I = ΔQ / Δt ∝ 1 / Δt`, `I<sub>x</sub> / I<sub>y</sub> = Δt<sub>y</sub> / Δt<sub>x</sub> = ${ty} / ${tx} = <b>${ok}</b>`] }; } },

    { type: 'num', make: R => { const t1 = R.pick([1, 2, 3]), t2 = t1 + R.pick([1, 2, 3]), I = R.pick([2, 4, 6, 8, 10]), Q = 0.5 * t1 * I + (t2 - t1) * I;
      return { q: `The current rises steadily from 0 to <b>${I} A</b> in <b>${t1} s</b>, then stays at ${I} A until t = <b>${t2} s</b> (see the graph). Find the total charge that passes.`, ask: 'Q =', unit: 'C', ans: Q,
        fig: P.graph({ x: { max: t2 + 1, step: 1, label: 't (s)' }, y: { max: I * 1.25, step: I / 4, label: 'I (A)' }, lines: [{ pts: [[0, 0], [t1, I], [t2, I]] }], shade: [[0, 0], [t1, I], [t2, I], [t2, 0]] }),
        traps: [{ v: t2 * I, ar: 'حسبت المساحة كلها مستطيل. أول جزء <strong>مثلث</strong>: <span class="en">½ × ' + t1 + ' × ' + I + '</span>.' }, { v: I / t2, ar: 'في رسمة I–t الشحنة هي <strong>المساحة</strong> تحت الخط، مش الميل.' }],
        sol: [`Q = area under the I–t line = triangle + rectangle`, `Q = ½ × ${t1} × ${I} + ${t2 - t1} × ${I} = ${0.5 * t1 * I} + ${(t2 - t1) * I}`, `Q = <b>${Q} C</b>`] }; } },

    { type: 'num', make: R => { const I = R.pick([0.2, 0.25, 0.5, 0.4, 2]), m = R.pick([1, 2, 4, 5]), V = R.pick([3, 6, 9, 12]), Q = I * m * 60, W = V * Q;
      return { q: `A lamp carries <b>${I} A</b> for <b>${m} min</b> and uses <b>${+W.toFixed(2)} J</b> of electric energy. Find the potential difference across the lamp.`, ask: 'V =', unit: 'V', ans: V,
        traps: [{ v: W / (I * m), ar: 'نسيت تحوّل الدقايق لثواني قبل ما تحسب الشحنة.' }, { v: W / I, ar: 'لازم تجيب الشحنة الأول: <span class="en">Q = I t</span>، وبعدين <span class="en">V = W / Q</span>.' }],
        sol: [`t = ${m} min = ${m * 60} s`, `Q = I t = ${I} × ${m * 60} = ${+Q.toFixed(2)} C`, `V = W / Q = ${+W.toFixed(2)} / ${+Q.toFixed(2)} = <b>${V} V</b>`] }; } },

    { type: 'num', make: R => { const Vx = R.pick([3, 5, 6, 10, 12]), I = R.pick([1, 2, 4]), t = R.pick([2, 4, 5]), V = R.pick([4, 8, 10, 16]), W = V * I * t, Vy = Vx - V;
      return { q: `A current of <b>${I} A</b> flows from point x (<b>+${Vx} V</b>) to point y through a lamp. The lamp uses <b>${W} J</b> in <b>${t} s</b>. Find the potential at y.`, ask: 'V<sub>y</sub> =', unit: 'V', ans: Vy, tol: 0.01,
        traps: [{ v: Vx + V, ar: 'التيار بيمشي من الجهد <strong>الأعلى</strong> للأقل، يعني x أعلى من y: <span class="en">V<sub>y</sub> = V<sub>x</sub> − V</span>.' }, { v: V, ar: 'ده فرق الجهد بين النقطتين، مش جهد y نفسه.' }],
        sol: [`Q = I t = ${I} × ${t} = ${I * t} C`, `V = W / Q = ${W} / ${I * t} = ${V} V`, `current goes x → y, so x is higher: V<sub>y</sub> = ${Vx} − ${V} = <b>${String(Vy).replace('-', '−')} V</b>`] }; } },

    { type: 'mcq', make: R => { const a = R.pick([10, 6, 2, 0, -4]), b = R.pick([8, 2, 0, -4, -6].filter(v => v !== a)), up = a > b;
      return { q: `Point a is at <b>${String(a).replace('-', '−')} V</b> and point b is at <b>${String(b).replace('-', '−')} V</b>, with a lamp between them. The conventional current in the lamp flows:`,
        choices: [{ t: 'from a to b', ok: up }, { t: 'from b to a', ok: !up }, { t: 'no current flows, because one point is negative', why: 'مش مهم الإشارة. المهم إن في <strong>فرق</strong> جهد بين النقطتين.' }, ...(a * b < 0 ? [{ t: 'from the negative point to the positive point', ok: false, why: 'ده اتجاه حركة الإلكترونات. التيار الاصطلاحي من الأعلى للأقل.' }] : [])].map(c => c.why === undefined && !c.ok ? Object.assign(c, { why: 'التيار الاصطلاحي بيمشي من الجهد <strong>الأعلى</strong> للجهد <strong>الأقل</strong>.' }) : c),
        sol: [`current flows from the higher potential to the lower one`, `${up ? 'a' : 'b'} (${String(Math.max(a, b)).replace('-', '−')} V) is higher → <b>${up ? 'a → b' : 'b → a'}</b>`] }; } },

    { type: 'mcq', make: R => { const set = R.pick([['copper', 'conductor'], ['silver', 'conductor'], ['aluminium', 'conductor'], ['rubber', 'insulator'], ['wood', 'insulator'], ['sulfur', 'insulator'], ['silicon', 'semiconductor'], ['germanium', 'semiconductor']]);
      const why = { conductor: 'الموصل فيه إلكترونات حرة كتير (زي المعادن).', insulator: 'العازل إلكتروناته مربوطة، تقريبًا مفيش حرة.', semiconductor: 'شبه الموصل في النص بين الاتنين (السيليكون والجرمانيوم).' };
      return { q: `<b>${set[0][0].toUpperCase() + set[0].slice(1)}</b> is classified as:`, choices: ['conductor', 'insulator', 'semiconductor'].map(t => ({ t: 'a ' + t, ok: t === set[1], why: why[set[1]] })),
        sol: [`${set[0]} → <b>${set[1]}</b>`, 'ar:' + why[set[1]]] }; } },

    { type: 'mcq', make: () => ({ q: 'Inside a battery that is driving a current in a circuit, the <b>conventional</b> current flows:',
        choices: [{ t: 'from − to +', ok: true }, { t: 'from + to −', why: 'ده برّه المصدر بس. جوّه البطارية التيار الاصطلاحي من <span class="en">−</span> لـ <span class="en">+</span> عشان الدايرة تكمل.' }, { t: 'it does not flow inside the battery', why: 'التيار بيلف في الدايرة كلها، جوّه البطارية وبرّاها.' }],
        sol: ['outside the source: + → −', 'inside the source: <b>− → +</b>', 'ar:الإلكترونات عكس كده في الحالتين.'] }) },

    { type: 'mcq', make: R => { const m = R.pick(['ammeter', 'voltmeter']);
      return { q: `To measure ${m === 'ammeter' ? 'the current in a lamp' : 'the potential difference across a lamp'}, the <b>${m}</b> is connected:`,
        choices: [{ t: 'in series with the lamp', ok: m === 'ammeter' }, { t: 'in parallel with the lamp', ok: m === 'voltmeter' }].map(c => c.ok ? c : Object.assign(c, { why: 'الأميتر <strong>توالي</strong> (عشان نفس التيار يعدّي فيه)، والفولتميتر <strong>توازي</strong> (عشان ياخد نفس فرق الجهد).' })),
        sol: [`ammeter → in series · voltmeter → in parallel`] }; } },

    { type: 'mcq', make: () => ({ q: 'A wire gets thinner at section B than at section A. In the same time, the charge that passes through B is:',
        choices: [{ t: 'the same as through A', ok: true }, { t: 'less than through A', why: 'الشحنات مش بتتجمع ولا بتختفي في السلك، فنفس الشحنة بتعدّي من أي مقطع في نفس الزمن.' }, { t: 'more than through A', why: 'الشحنات مش بتتجمع ولا بتختفي في السلك، فنفس الشحنة بتعدّي من أي مقطع في نفس الزمن.' }],
        sol: ['charge is not stored or lost in the wire', 'so the same current passes every section → <b>the same</b>'] }) },

    { type: 'mcq', make: () => ({ q: 'A bird stands with both feet on one high-voltage power line and is safe. Why?',
        choices: [{ t: 'The potential difference between its feet is almost zero', ok: true }, { t: 'Its feet are good insulators', why: 'مش ده السبب. رجليه الاتنين على نفس السلك وقريبين، فالجهد عندهم تقريبًا واحد ← مفيش فرق جهد ← مفيش تيار.' }, { t: 'The current in the line is too small', why: 'التيار في السلك كبير. المهم إن مفيش فرق جهد بين رجليه.' }, { t: 'Birds have a very small resistance', why: 'المقاومة مش هي السبب. من غير فرق جهد مفيش تيار أصلًا.' }],
        sol: ['both feet touch the same wire, very close together', 'V between them ≈ 0 → no current through the bird', 'ar:الخطر لو لمس سلكين بجهدين مختلفين، أو السلك والأرض.'] }) },

    { type: 'mcq', make: () => ({ q: 'Electrons drift through a wire at only about 0.1 mm/s, yet a lamp lights the moment you close the switch. Why?',
        choices: [{ t: 'The wire is already full of free electrons, and the battery pushes all of them at once', ok: true }, { t: 'Electrons really move at the speed of light', why: 'الإلكترون نفسه بطيء جدًا. اللي بيجري بسرعة هي «الزقة» في السلك.' }, { t: 'The battery shoots new electrons into the wire', why: 'البطارية مش بتعمل إلكترونات جديدة، هي بتحرّك اللي موجود في السلك.' }],
        sol: ['the wire is full of free electrons', 'closing the switch pushes all of them together → the lamp lights at once'] }) },
  ]);

  // ---------- small helpers for the circuit figures (1 unit = 80 px; battery a = −, b = +) ----------
  const Wr = (id, a, b) => ({ id, type: 'wire', a, b });
  const Rs = (id, R, a, b, o) => Object.assign({ id, type: 'resistor', a, b, R }, o || {});
  const Bt = (emf, r, a, b, o) => Object.assign({ id: 'B', type: 'battery', a, b, emf, r: r || 0, label: emf + ' V' + (r ? ' · r = ' + r + ' Ω' : '') }, o || {});
  const par = (a, b) => a * b / (a + b);
  const n3 = v => +(+v).toFixed(3);
  // a source on the left and branches stacked one under another (phones are tall)
  function stack(emf, r, Rlist, ids) {
    const parts = [Bt(emf, r, [0, 2.6], [0, 0])], ys = Rlist.map((_, i) => i * 1.1), k = Rlist.length;
    parts.push(Wr('t', [0, 0], [0.8, 0]));
    Rlist.forEach((R, i) => { const y = ys[i]; parts.push(Wr('l' + i, [0.8, y], [1.3, y]), Rs(ids[i], R, [1.3, y], [2.3, y]), Wr('r' + i, [2.3, y], [2.8, y]));
      if (i) parts.push(Wr('L' + i, [0.8, ys[i - 1]], [0.8, y]), Wr('R' + i, [2.8, ys[i - 1]], [2.8, y])); });
    parts.push(Wr('d', [2.8, ys[k - 1]], [2.8, 2.6]), Wr('b', [2.8, 2.6], [0, 2.6]));
    return parts;
  }
  // a source and resistors one after another around the loop
  function loop(emf, r, Rlist, ids) {
    const parts = [Bt(emf, r, [0, 2.4], [0, 0])], k = Rlist.length;
    const spots = [[[0.3, 0], [1.3, 0]], [[1.7, 0], [2.7, 0]], [[3, 0.7], [3, 1.7]]].slice(0, k);
    let at = [0, 0];
    spots.forEach((sp, i) => { parts.push(Wr('w' + i, at, sp[0]), Rs(ids[i], Rlist[i], sp[0], sp[1])); at = sp[1]; });
    if (at[0] < 3) parts.push(Wr('wc', at, [3, 0]), Wr('wd', [3, 0], [3, 2.4])); else parts.push(Wr('wd', at, [3, 2.4]));
    if (k === 3) { parts.splice(parts.findIndex(x => x.id === 'w2'), 1, Wr('w2', [2.7, 0], [3, 0]), Wr('w2b', [3, 0], [3, 0.7])); }
    parts.push(Wr('wb', [3, 2.4], [0, 2.4]));
    return parts.filter((x, i, a) => !(x.id === 'wd' && k === 3 && a.some(y => y.id === 'w2b') && x.a[1] === 0));
  }

  // ===================== 1-1b · Resistance, Ohm's law & power =====================
  P.add('ch1', 'l11b', 'Resistance, Ohm\'s Law &amp; Electric Power', '1-1b', [
    { type: 'num', make: R => { const Q = R.pick([1.2, 2.4, 3.6, 4.8, 6]), m = R.pick([1, 2]), V = R.pick([60, 120, 150, 300]), I = Q / (m * 60), Rr = V / I;
      return { q: `A charge of <b>${Q} C</b> passes through a conductor in <b>${m} min</b>. The potential difference across it is <b>${V} V</b>. Find its resistance.`, ask: 'R =', unit: 'Ω', ans: Rr,
        traps: [{ v: V / (Q / m), ar: 'نسيت تحوّل الدقايق لثواني قبل ما تحسب التيار.' }, { v: V * I, ar: 'ده القدرة <span class="en">P = V I</span>، مش المقاومة. <span class="en">R = V / I</span>.' }],
        sol: [`t = ${m * 60} s → I = Q / t = ${Q} / ${m * 60} = ${n3(I)} A`, `R = V / I = ${V} / ${n3(I)}`, `R = <b>${F(Rr)} Ω</b>`] }; } },
    { type: 'num', make: R => { const k = R.pick([1, 2, 2.5, 4, 5]), N = k * 1e19, V = R.pick([16, 32, 48, 64, 80]), I = N * e, Rr = V / I;
      return { q: `<b>${V} V</b> is applied across a wire, and <b>${F(N)}</b> electrons pass its cross-section each second (e = 1.6 × 10⁻¹⁹ C). Find its resistance.`, ask: 'R =', unit: 'Ω', ans: Rr,
        traps: [{ v: V * I, ar: 'ضربت بدل ما تقسم. <span class="en">R = V / I</span>.' }],
        sol: [`I = N e / t = ${F(N)} × 1.6 × 10⁻¹⁹ / 1 = ${n3(I)} A`, `R = V / I = ${V} / ${n3(I)} = <b>${F(Rr)} Ω</b>`] }; } },
    { type: 'mcq', make: R => { const a = R.pick([2, 3, 4]), b = R.pick([1, 2, 3, 4].filter(x => x !== a)), sa = a / b;   // A: I=a at V=b ; B: I=b at V=a
      const ratio = (b / a) / (a / b), opt = v => { const f = [[1, 1], [1, 4], [4, 1], [9, 4], [4, 9], [1, 9], [9, 1], [16, 9], [9, 16], [1, 16], [16, 1], [4, 16]].find(x => Math.abs(x[0] / x[1] - v) < 1e-9); return f ? `${f[0]}/${f[1]}`.replace(/\/1$/, '') : n3(v); };
      const ok = opt(ratio), wrong = [opt(1 / ratio), opt(a / b), opt(b / a)].filter((v, i, x) => v !== ok && x.indexOf(v) === i);
      return { q: `On an I–V graph, conductor A passes through (V = <b>${b} V</b>, I = <b>${a} A</b>) and conductor B through (V = <b>${a} V</b>, I = <b>${b} A</b>). Both lines start at the origin. The ratio R<sub>A</sub> / R<sub>B</sub> is:`,
        fig: P.graph({ x: { max: 5, step: 1, label: 'V (V)' }, y: { max: 5, step: 1, label: 'I (A)' }, lines: [{ pts: [[0, 0], [b, a]], name: 'A' }, { pts: [[0, 0], [a, b]], name: 'B', col: '#FF8A7A' }] }),
        choices: [{ t: ok, ok: true }, ...wrong.slice(0, 3).map(t => ({ t, why: 'في رسمة <span class="en">I–V</span> الميل = <span class="en">1/R</span>. يعني الخط الأميل مقاومته <strong>أقل</strong>.' }))],
        sol: [`slope = I / V = 1 / R → R = V / I`, `R<sub>A</sub> = ${b} / ${a} · R<sub>B</sub> = ${a} / ${b}`, `R<sub>A</sub> / R<sub>B</sub> = <b>${ok}</b>`] }; } },
    { type: 'num', make: R => { const V = R.pick([12, 50, 75, 110, 220]), I = R.pick([0.5, 1.5, 2, 2.5]), m = R.pick([2, 5, 10]), P_ = V * I, W = P_ * m * 60;
      return { q: `A bulb has <b>${V} V</b> across it and carries <b>${I} A</b>. Find the electric energy it uses in <b>${m} minutes</b>.`, ask: 'W =', unit: 'J', ans: W,
        traps: [{ v: P_ * m, ar: 'نسيت تحوّل الدقايق لثواني. <span class="en">' + m + ' min = ' + m * 60 + ' s</span>.' }, { v: P_, ar: 'ده القدرة (الطاقة في الثانية). الطاقة الكلية = <span class="en">P × t</span>.' }],
        sol: [`P = V I = ${V} × ${I} = ${n3(P_)} W`, `t = ${m} min = ${m * 60} s`, `W = P t = ${n3(P_)} × ${m * 60} = <b>${F(W)} J</b>`] }; } },
    { type: 'num', make: R => { const Rr = R.pick([2, 4, 5, 8, 10]), I2 = R.pick([2, 4, 5, 6]), P_ = Rr * I2;
      return { q: `The graph shows the power P of a conductor against I² (the square of its current). Find its resistance.`, ask: 'R =', unit: 'Ω', ans: Rr,
        fig: P.graph({ x: { max: I2 * 1.25, step: I2 / 4, label: 'I² (A²)' }, y: { max: P_ * 1.25, step: P_ / 4, label: 'P (W)' }, lines: [{ pts: [[0, 0], [I2, P_]] }] }),
        traps: [{ v: 1 / Rr, ar: 'قسمت بالمقلوب. <span class="en">P = I² R</span> يعني الميل (P على I²) = R.' }],
        sol: [`P = R × I² → slope = R`, `R = ${P_} / ${I2} = <b>${Rr} Ω</b>`] }; } },
    { type: 'mcq', make: R => { const opts = R.shuffle([['2 A in 5 Ω', 20], ['4 V across 4 Ω', 4], ['10 V with 2 A', 20], ['20 V with 4 A', 80], ['3 A in 2 Ω', 18], ['12 V across 6 Ω', 24]]).slice(0, 4);
      const mx = Math.max(...opts.map(o => o[1])); if (opts.filter(o => o[1] === mx).length > 1) opts[0] = ['20 V with 4 A', 80];
      const m2 = Math.max(...opts.map(o => o[1]));
      return { q: 'Which resistor uses the <b>most</b> power?', choices: opts.map(o => ({ t: o[0], ok: o[1] === m2, why: 'احسب القدرة لكل واحد: <span class="en">P = VI = I²R = V²/R</span>، واختار القانون اللي معاك أرقامه.' })),
        sol: opts.map(o => `${o[0]} → P = ${o[1]} W`).concat([`most → <b>${opts.find(o => o[1] === m2)[0]}</b>`]) }; } },
    { type: 'num', make: R => { const L = R.pick([10, 20, 40, 50]), A = R.pick([0.1, 0.2, 0.5]), V = R.pick([6, 10, 12]), I = R.pick([0.5, 1, 2]), Rr = V / I, rho = Rr * A * 1e-6 / L;
      return { q: `A wire is <b>${L} m</b> long with a cross-section of <b>${A} mm²</b>. With <b>${V} V</b> across it, <b>${I} A</b> flows. Find the resistivity of its material.`, ask: 'ρ<sub>e</sub> =', unit: 'Ω·m', ans: rho,
        traps: [{ v: Rr * A / L, ar: 'نسيت تحوّل الـ <span class="en">mm²</span> لـ <span class="en">m²</span>: اضرب في <span class="en">10⁻⁶</span>.' }, { v: Rr * L / (A * 1e-6), ar: 'قلبت القانون. <span class="en">ρ<sub>e</sub> = R A / L</span>.' }],
        sol: [`R = V / I = ${V} / ${I} = ${n3(Rr)} Ω`, `A = ${A} mm² = ${A} × 10⁻⁶ m²`, `ρ<sub>e</sub> = R A / L = ${n3(Rr)} × ${A} × 10⁻⁶ / ${L} = <b>${F(rho)} Ω·m</b>`] }; } },
    { type: 'num', make: R => { const rho = R.pick([1.7e-8, 2.8e-8, 1e-7, 5e-7]), L = R.pick([5, 10, 20, 50]), A = R.pick([0.5, 1, 2]), Rr = rho * L / (A * 1e-6);
      return { q: `A wire has resistivity <b>${F(rho)} Ω·m</b>, length <b>${L} m</b> and cross-section <b>${A} mm²</b>. Find its resistance.`, ask: 'R =', unit: 'Ω', ans: Rr,
        traps: [{ v: rho * L / A, ar: 'نسيت تحوّل المساحة: <span class="en">' + A + ' mm² = ' + A + ' × 10⁻⁶ m²</span>.' }],
        sol: [`R = ρ<sub>e</sub> L / A = ${F(rho)} × ${L} / (${A} × 10⁻⁶)`, `R = <b>${F(Rr)} Ω</b>`] }; } },
    { type: 'num', make: R => { const n = R.pick([2, 3, 4]), R0 = R.pick([2, 4, 5, 10]), R2 = R0 * n * n;
      return { q: `A wire of resistance <b>${R0} Ω</b> is drawn out uniformly until its length becomes <b>${n} times</b> as long. Find its new resistance.`, ask: 'R₂ =', unit: 'Ω', ans: R2,
        traps: [{ v: R0 * n, ar: 'الطول بس مش كفاية: الحجم ثابت، فالمساحة كمان بقت <span class="en">1/' + n + '</span>. يعني <span class="en">R × ' + n + ' × ' + n + '</span>.' }, { v: R0 / n, ar: 'المقاومة بتزيد مع الطول، مش بتقل.' }],
        sol: [`same volume: L × ${n} → A ÷ ${n}`, `R₂ / R₁ = (L₂ / L₁)² = ${n}² = ${n * n}`, `R₂ = ${n * n} × ${R0} = <b>${R2} Ω</b>`] }; } },
    { type: 'num', make: R => { const N = R.pick([50, 100, 200]), rr = 7 / 22, A = 1e-6, rho = R.pick([1e-7, 2e-7, 5e-8]), V = R.pick([10, 20, 50]), L = N * 2 * (22 / 7) * rr, Rr = rho * L / A, I = V / Rr;
      return { q: `A wire of cross-section <b>1 mm²</b> and resistivity <b>${F(rho)} Ω·m</b> is wound into a coil of <b>${N} turns</b>, radius <b>7/22 m</b>. With <b>${V} V</b> across it, find the current. (π = 22/7)`, ask: 'I =', unit: 'A', ans: I,
        traps: [{ v: V / (rho * N * rr / A), ar: 'طول السلك = عدد اللفات × محيط اللفة: <span class="en">L = N × 2πr</span>.' }],
        sol: [`L = N × 2πr = ${N} × 2 × (22/7) × (7/22) = ${n3(L)} m`, `R = ρ<sub>e</sub> L / A = ${F(rho)} × ${n3(L)} / 10⁻⁶ = ${n3(Rr)} Ω`, `I = V / R = ${V} / ${n3(Rr)} = <b>${F(I)} A</b>`] }; } },
    { type: 'mcq', make: () => ({ q: 'You cut a wire into two equal halves. For each half:', choices: [{ t: 'R is halved, ρ<sub>e</sub> stays the same', ok: true }, { t: 'R and ρ<sub>e</sub> are both halved', why: 'ρ<sub>e</sub> صفة للمادة: بتعتمد على نوعها ودرجة حرارتها بس، مش على الطول.' }, { t: 'R stays the same, ρ<sub>e</sub> is halved', why: 'R بتتناسب طرديًا مع الطول، فالنص طوله نص فمقاومته نص. وρ<sub>e</sub> ثابتة.' }, { t: 'nothing changes, it is the same material', why: 'المادة واحدة فـ ρ<sub>e</sub> ثابتة، لكن R بتعتمد على الطول كمان.' }],
        sol: ['R = ρ<sub>e</sub> L / A, and L is halved → R halved', 'ρ<sub>e</sub> depends only on the material and temperature → <b>unchanged</b>'] }) },
    { type: 'mcq', make: R => { const k = R.pick([2, 3]), q = R.pick(['V', 'I']);
      return { q: `For an ohmic resistor, you make the ${q === 'V' ? 'potential difference across it' : 'current in it'} <b>${k} times</b> bigger. Its power becomes:`, choices: [k * k, k, 1, 1 / k].map((f, i) => ({ t: f === 1 ? 'the same' : (f < 1 ? `1/${k} as much` : `${f} times bigger`), ok: i === 0, why: 'R ثابتة، و <span class="en">P = V²/R = I²R</span> ← القدرة بتتناسب مع <strong>المربع</strong>.' })),
        sol: [`P = ${q === 'V' ? 'V² / R' : 'I² R'} with R constant`, `× ${k} → P × ${k}² = <b>${k * k} times bigger</b>`] }; } },
    { type: 'mcq', make: () => ({ q: 'The resistance of a metal conductor does <b>not</b> depend on:', choices: [{ t: 'the potential difference across it', ok: true }, { t: 'its temperature', why: 'الحرارة بتزوّد اهتزاز الذرات، فالخبطات تزيد وR تزيد.' }, { t: 'its length and cross-section', why: '<span class="en">R = ρ<sub>e</sub> L / A</span>: بتعتمد على الأبعاد.' }, { t: 'the type of material', why: 'كل مادة ليها ρ<sub>e</sub> مختلفة.' }],
        sol: ['R depends on the material, the dimensions and the temperature', 'not on V or I, even though R = V / I → <b>the potential difference</b>'] }) },
  ]);

  // ===================== 1-2a · Resistors in series & parallel =====================
  P.add('ch1', 'l12a', 'Resistors in Series &amp; Parallel', '1-2a', [
    { type: 'num', make: R => { const r1 = R.pick([2, 4, 5, 10]), r2 = R.pick([3, 6, 8, 15]), r3 = R.pick([5, 7, 10, 12]), Rt = r1 + r2 + r3, V = Rt * R.pick([0.5, 1, 2]), I = V / Rt;
      return { q: `The three resistors are in series with a <b>${V} V</b> source (r negligible). Find the voltage across R₂.`, ask: 'V₂ =', unit: 'V', ans: I * r2, fig: P.circuit(loop(V, 0, [r1, r2, r3], ['R1', 'R2', 'R3'])),
        traps: [{ v: V, ar: 'في التوالي الجهد <strong>بيتقسم</strong> على المقاومات. اللي ثابت هو التيار.' }, { v: V / 3, ar: 'الجهد مش بيتقسم بالتساوي: كل مقاومة تاخد <span class="en">V = I R</span>، الأكبر تاخد أكتر.' }],
        sol: [`R′ = ${r1} + ${r2} + ${r3} = ${Rt} Ω`, `I = V / R′ = ${V} / ${Rt} = ${n3(I)} A (the same in all)`, `V₂ = I R₂ = ${n3(I)} × ${r2} = <b>${n3(I * r2)} V</b>`] }; } },
    { type: 'num', make: R => { const set = R.pick([[3, 6], [4, 12], [6, 12], [10, 15], [20, 30], [12, 24]]), V = R.pick([6, 12, 24]), Rt = par(...set);
      return { q: `R₁ = <b>${set[0]} Ω</b> and R₂ = <b>${set[1]} Ω</b> are in parallel on a <b>${V} V</b> source (r = 0). Find the total current.`, ask: 'I =', unit: 'A', ans: V / Rt, fig: P.circuit(stack(V, 0, set, ['R1', 'R2'])),
        traps: [{ v: V / (set[0] + set[1]), ar: 'جمعتهم كأنهم توالي. في التوازي: <span class="en">R′ = R₁R₂ / (R₁ + R₂)</span>، وهي أصغر من أصغر واحدة.' }],
        sol: [`R′ = R₁R₂ / (R₁ + R₂) = ${set[0]} × ${set[1]} / ${set[0] + set[1]} = ${n3(Rt)} Ω`, `I = V / R′ = ${V} / ${n3(Rt)} = <b>${n3(V / Rt)} A</b>`, 'ar:أو: كل فرع لوحده <span class="en">' + n3(V / set[0]) + ' + ' + n3(V / set[1]) + '</span>.'] }; } },
    { type: 'num', make: R => { const set = R.pick([[25, 70, 85], [10, 20, 30], [6, 12, 4], [5, 10, 15], [20, 30, 60]]), Rt = 1 / set.reduce((t, x) => t + 1 / x, 0);
      return { q: `Resistors of <b>${set.join(' Ω, ')} Ω</b> are connected in parallel. Find the equivalent resistance.`, ask: 'R′ =', unit: 'Ω', ans: Rt,
        traps: [{ v: set.reduce((t, x) => t + x, 0), ar: 'ده مجموع التوالي. في التوازي بنجمع <strong>المقلوبات</strong>.' }, { v: set.reduce((t, x) => t + 1 / x, 0), ar: 'ده مجموع المقلوبات <span class="en">1/R′</span>. لسه فاضل تقلبه.' }],
        sol: [`1/R′ = ${set.map(x => '1/' + x).join(' + ')} = ${n3(1 / Rt)}`, `R′ = <b>${n3(Rt)} Ω</b>`, 'ar:R′ في التوازي دايمًا أصغر من أصغر مقاومة.'] }; } },
    { type: 'num', make: R => { const n = R.pick([3, 4, 5, 6, 10]), r0 = R.pick([10, 12, 20, 30, 60]);
      return { q: `<b>${n}</b> identical resistors of <b>${r0} Ω</b> each are connected in parallel. Find the equivalent resistance.`, ask: 'R′ =', unit: 'Ω', ans: r0 / n,
        traps: [{ v: r0 * n, ar: 'ده لو كانوا توالي. المتساويين توازي: <span class="en">R′ = R / N</span>.' }],
        sol: [`identical in parallel: R′ = R / N`, `R′ = ${r0} / ${n} = <b>${n3(r0 / n)} Ω</b>`] }; } },
    { type: 'num', make: R => { const set = R.pick([[3, 6], [4, 12], [6, 3], [10, 40], [2, 8]]), I = R.pick([3, 4, 6, 9, 10]), I1 = I * set[1] / (set[0] + set[1]);
      return { q: `A total current of <b>${I} A</b> divides between R₁ = <b>${set[0]} Ω</b> and R₂ = <b>${set[1]} Ω</b> in parallel. Find the current in R₁.`, ask: 'I₁ =', unit: 'A', ans: I1,
        traps: [{ v: I * set[0] / (set[0] + set[1]), ar: 'التيار بيتقسم <strong>عكسيًا</strong> مع المقاومة: الأصغر تاخد تيار أكبر.' }, { v: I / 2, ar: 'مش بيتقسم بالنص إلا لو المقاومتين متساويين.' }],
        sol: [`I₁ = I × R₂ / (R₁ + R₂)`, `I₁ = ${I} × ${set[1]} / ${set[0] + set[1]} = <b>${n3(I1)} A</b>`, 'ar:التيار بيتقسم عكسيًا مع المقاومة.'] }; } },
    { type: 'num', make: R => { const ra = R.pick([3, 4, 6]), rb = R.pick([6, 12]), rs = R.pick([5, 7, 8, 10]), pp = par(ra, rb), Rt = pp + rs, V = R.pick([12, 18, 24, 36]), I = V / Rt;
      const parts = [Bt(V, 0, [0, 2.4], [0, 0]), Wr('a', [0, 0], [0.6, 0]), Wr('a1', [0.6, 0], [0.6, 0.6]), Wr('a2', [0.6, 0], [0.6, -0.6]), Wr('a3', [0.6, 0.6], [0.9, 0.6]), Wr('a4', [0.6, -0.6], [0.9, -0.6]), Rs('RA', ra, [0.9, -0.6], [1.9, -0.6]), Rs('RB', rb, [0.9, 0.6], [1.9, 0.6]), Wr('b3', [1.9, 0.6], [2.2, 0.6]), Wr('b4', [1.9, -0.6], [2.2, -0.6]), Wr('b1', [2.2, -0.6], [2.2, 0]), Wr('b2', [2.2, 0.6], [2.2, 0]), Wr('c', [2.2, 0], [3, 0]), Rs('R3', rs, [3, 0.4], [3, 1.6], { side: '-' }), Wr('c1', [3, 0], [3, 0.4]), Wr('c2', [3, 1.6], [3, 2.4]), Wr('d', [3, 2.4], [0, 2.4])];
      return { q: `R<sub>A</sub> = <b>${ra} Ω</b> and R<sub>B</sub> = <b>${rb} Ω</b> are in parallel, and the pair is in series with <b>${rs} Ω</b> on a <b>${V} V</b> source (r = 0). Find the current in R<sub>A</sub>.`, ask: 'I<sub>A</sub> =', unit: 'A', ans: I * pp / ra, fig: P.circuit(parts),
        traps: [{ v: I, ar: 'ده التيار الكلي. لازم تجيب جهد المجموعة <span class="en">V = I × ' + n3(pp) + '</span> وتقسمه على R<sub>A</sub>.' }, { v: V / ra, ar: 'R<sub>A</sub> مش واخدة جهد المصدر كله: جزء منه بيروح على الـ ' + rs + ' Ω اللي توالي.' }],
        sol: [`${ra} ∥ ${rb} = ${n3(pp)} Ω → R′ = ${n3(pp)} + ${rs} = ${n3(Rt)} Ω`, `I = ${V} / ${n3(Rt)} = ${n3(I)} A`, `V across the pair = ${n3(I)} × ${n3(pp)} = ${n3(I * pp)} V`, `I<sub>A</sub> = ${n3(I * pp)} / ${ra} = <b>${n3(I * pp / ra)} A</b>`] }; } },
    { type: 'mcq', make: () => ({ q: 'You add one more resistor <b>in parallel</b> with a group of resistors. The equivalent resistance:', choices: [{ t: 'decreases', ok: true }, { t: 'increases', why: 'كل مقاومة توازي جديدة = طريق <strong>زيادة</strong> للتيار، فالمعارضة الكلية بتقل.' }, { t: 'stays the same', why: 'كل فرع جديد بيزوّد طريق للتيار، فـ R′ بتقل.' }],
        sol: ['a new parallel branch is one more path for the current', '1/R′ gets bigger → R′ <b>decreases</b>'] }) },
    { type: 'mcq', make: R => { const q = R.pick(['series', 'parallel']);
      return { q: `Resistors connected in <b>${q}</b> all have the same:`, choices: [{ t: 'current', ok: q === 'series' }, { t: 'potential difference', ok: q === 'parallel' }, { t: 'resistance', why: 'مش لازم المقاومات تبقى متساوية.' }, { t: 'power', why: 'القدرة بتعتمد على R كمان، فمش لازم تبقى واحدة.' }].map(c => c.ok || c.why ? c : Object.assign(c, { why: 'التوالي: نفس <strong>التيار</strong>. التوازي: نفس <strong>الجهد</strong>.' })),
        sol: ['series → one path → the same current', 'parallel → the same two points → the same potential difference'] }; } },
    { type: 'num', make: R => { const r = R.pick([10, 20, 30, 40]), a = R.pick([1, 2]), sides = [r, r * 2, r * 3, r * 4];
      // square a-b-c-d, source across a and the next corner: the side ab alone ∥ the other three in series
      const ab = sides[0], rest = sides[1] + sides[2] + sides[3], Rt = par(ab, rest);
      return { q: `Four resistors form a square: ab = <b>${sides[0]} Ω</b>, bc = <b>${sides[1]} Ω</b>, cd = <b>${sides[2]} Ω</b>, da = <b>${sides[3]} Ω</b>. Find the equivalent resistance between a and b.`, ask: 'R′<sub>ab</sub> =', unit: 'Ω', ans: Rt,
        traps: [{ v: ab + rest, ar: 'دول مش كلهم توالي. بين a و b في طريقين: الـ ' + ab + ' Ω لوحدها، والتلاتة التانيين توالي. والطريقين <strong>توازي</strong>.' }, { v: ab, ar: 'في طريق تاني من a لـ b عن طريق c و d، ولازم يدخل في الحساب.' }],
        sol: [`path 1: ab alone = ${ab} Ω`, `path 2: bc + cd + da = ${rest} Ω`, `R′ = ${ab} × ${rest} / ${ab + rest} = <b>${n3(Rt)} Ω</b>`] }; } },
    { type: 'num', make: R => { const r1 = R.pick([4, 6, 8]), r2 = R.pick([2, 3, 5]), V = (r1 + r2) * R.pick([1, 2]), I = V / (r1 + r2);
      return { q: `R₁ = <b>${r1} Ω</b> and R₂ = <b>${r2} Ω</b> are in series on <b>${V} V</b>. Find the ratio V₁ / V₂.`, ask: 'V₁ / V₂ =', unit: '', ans: r1 / r2,
        traps: [{ v: r2 / r1, ar: 'في التوالي الجهد بيتناسب <strong>طرديًا</strong> مع المقاومة: <span class="en">V₁/V₂ = R₁/R₂</span>.' }],
        sol: [`same I in series → V ∝ R`, `V₁ / V₂ = R₁ / R₂ = ${r1} / ${r2} = <b>${n3(r1 / r2)}</b>`] }; } },
  ]);

  // ===================== 1-2b · Switches, meters & lamps =====================
  P.add('ch1', 'l12b', 'Switches, Meters &amp; Lamps in Circuits', '1-2b', [
    { type: 'num', make: R => { const a = R.pick([4, 6, 8]), b = R.pick([6, 12]), c = R.pick([12, 24]), V = R.pick([12, 24]), I1 = V / (a + b), pp = par(b, c), I = V / (a + pp), I2 = I * c / (b + c);
      return { q: `A <b>${V} V</b> source (r = 0) drives <b>${a} Ω</b> in series with <b>${b} Ω</b>. A switch K connects <b>${c} Ω</b> in parallel with the ${b} Ω resistor. An ammeter is in series with the ${b} Ω resistor only. Find the ammeter reading <b>after</b> K is closed.`, ask: 'I =', unit: 'A', ans: I2,
        traps: [{ v: I1, ar: 'ده قبل ما تقفل K. بعد القفل الـ ' + c + ' Ω بقت توازي مع الـ ' + b + ' Ω، فـ R′ قلّت.' }, { v: I, ar: 'ده التيار الكلي. الأميتر بيقيس فرع الـ ' + b + ' Ω بس: <span class="en">I × ' + c + ' / ' + (b + c) + '</span>.' }],
        sol: [`K closed: ${b} ∥ ${c} = ${n3(pp)} Ω → R′ = ${a} + ${n3(pp)} = ${n3(a + pp)} Ω`, `I = ${V} / ${n3(a + pp)} = ${n3(I)} A`, `ammeter (the ${b} Ω branch): ${n3(I)} × ${c} / ${b + c} = <b>${n3(I2)} A</b>`] }; } },
    { type: 'mcq', make: () => ({ q: 'A closed switch is connected directly across (in parallel with) one resistor in a circuit. That resistor:', choices: [{ t: 'carries no current; it is shorted out', ok: true }, { t: 'shares the current equally with the switch', why: 'المفتاح المقفول = سلك مقاومته صفر، فالتيار كله بيعدّي فيه.' }, { t: 'carries the whole current', why: 'العكس: التيار بيختار طريق المقاومة الصفر (المفتاح).' }],
        sol: ['a closed switch = a wire of zero resistance', 'V across the resistor = I × 0 = 0 → no current → <b>shorted</b>'] }) },
    { type: 'num', make: R => { const r0 = R.pick([10, 20, 40]), V = R.pick([12, 20, 30, 60]), mid = R.pick([5, 10, 20, 30]);
      return { q: `Two equal branches, each made of two <b>${r0} Ω</b> resistors in series, are connected in parallel to <b>${V} V</b> (r = 0). A <b>${mid} Ω</b> resistor joins the midpoints of the two branches. Find the total current.`, ask: 'I =', unit: 'A', ans: V / r0,
        traps: [{ v: V / par(r0 * 2, r0 * 2) * 0 + V / (r0 + par(r0, mid) + r0) * 0 + V / (r0 * 2), ar: 'ده تيار فرع واحد بس. فيه فرعين متساويين توازي.' }],
        sol: [`the midpoints are at the same potential → no current in ${mid} Ω → remove it`, `each branch = ${2 * r0} Ω → R′ = ${2 * r0} / 2 = ${r0} Ω`, `I = ${V} / ${r0} = <b>${n3(V / r0)} A</b>`, 'ar:نقطتين على نفس الجهد ← مفيش تيار بينهم، فالمقاومة اللي بينهم بتتشال من الحساب.'] }; } },
    { type: 'mcq', make: R => { const big = R.pick(['series', 'parallel']);
      return { q: `Two bulbs with R₁ &gt; R₂ are connected in <b>${big}</b> to a source. Which glows brighter?`, choices: [{ t: 'bulb 1 (the bigger R)', ok: big === 'series' }, { t: 'bulb 2 (the smaller R)', ok: big === 'parallel' }, { t: 'they glow equally', why: 'القدرة بتعتمد على R، فمش هيبقوا زي بعض.' }].map(c => c.ok || c.why ? c : Object.assign(c, { why: 'توالي: نفس I ← <span class="en">P = I²R</span> ← الأكبر R أنور. توازي: نفس V ← <span class="en">P = V²/R</span> ← الأصغر R أنور.' })),
        sol: big === 'series' ? ['series → same I → P = I² R ∝ R', 'the bigger R → <b>bulb 1</b>'] : ['parallel → same V → P = V² / R ∝ 1/R', 'the smaller R → <b>bulb 2</b>'] }; } },
    { type: 'num', make: R => { const V = R.pick([110, 220]), p1 = R.pick([40, 60, 100]), p2 = R.pick([25, 60, 75, 100].filter(x => x !== p1)), Rt = V * V / (p1 + p2);
      return { q: `Two bulbs in parallel on <b>${V} V</b> work at <b>${p1} W</b> and <b>${p2} W</b>. Find the equivalent resistance of the two.`, ask: 'R′ =', unit: 'Ω', ans: Rt,
        traps: [{ v: V * V / p1 + V * V / p2, ar: 'جمعت المقاومتين كأنهم توالي. هما توازي.' }],
        sol: [`total power = ${p1} + ${p2} = ${p1 + p2} W (parallel: same V)`, `R′ = V² / P = ${V}² / ${p1 + p2} = <b>${n3(Rt)} Ω</b>`, 'ar:أو احسب كل مقاومة <span class="en">R = V²/P</span> واعملهم توازي.'] }; } },
    { type: 'mcq', make: () => ({ q: 'Three identical bulbs: x and y in series with each other, and z connected directly across the same source (r = 0). The ratio P<sub>x</sub> : P<sub>y</sub> : P<sub>z</sub> is:', choices: [{ t: '1 : 1 : 4', ok: true }, { t: '1 : 1 : 2', why: 'z واخدة V كلها وx واخدة V/2. القدرة <span class="en">∝ V²</span> مش V.' }, { t: '1 : 2 : 4', why: 'x و y متساويين (توالي ونفس R)، فقدرتهم واحدة.' }, { t: '1 : 4 : 1', why: 'z هي اللي واخدة جهد المصدر كله، فهي الأنور.' }],
        sol: ['x, y share V → V/2 each · z has the full V', 'P = V² / R → (V/2)² : (V/2)² : V² = <b>1 : 1 : 4</b>'] }) },
    { type: 'mcq', make: () => ({ q: 'Bulb B is in series with bulb A. Closing a switch connects another bulb in parallel with A (r = 0). What happens to B and A?', choices: [{ t: 'B gets brighter, A gets dimmer', ok: true }, { t: 'both get brighter', why: 'R′ قلّت فالتيار الكلي زاد ← B أنور. لكن جهد B زاد، فجهد A قلّ ← A أضلم.' }, { t: 'B gets dimmer, A gets brighter', why: 'العكس: التيار الكلي بيعدّي في B، والتيار ده زاد.' }, { t: 'nothing changes', why: 'إضافة فرع توازي بتقلل R′، فالتيار الكلي بيتغير.' }],
        sol: ['new parallel branch → R′ ↓ → total I ↑ → P<sub>B</sub> = I² R ↑ (brighter)', 'V(A) = V<sub>B</sub> − V(B), and V(B) went up → V(A) ↓ → <b>A dimmer</b>'] }) },
    { type: 'num', make: R => { const r = R.pick([6, 12]), V = R.pick([12, 24]), I = V / (r + par(r, 2 * r)), Pb = I * I * r;
      return { q: `Bulb B is in series with bulb A; bulbs C and D (in series) are connected in parallel with A. Each bulb is <b>${r} Ω</b>, the source is <b>${V} V</b> (r = 0). Find the power of B.`, ask: 'P<sub>B</sub> =', unit: 'W', ans: Pb,
        traps: [{ v: (V / (2 * r)) ** 2 * r, ar: 'ده لو C و D مش موجودين. A ∥ (C + D) = <span class="en">' + r + ' ∥ ' + 2 * r + ' = ' + n3(par(r, 2 * r)) + ' Ω</span>.' }],
        sol: [`A ∥ (C + D) = ${r} ∥ ${2 * r} = ${n3(par(r, 2 * r))} Ω`, `R′ = ${r} + ${n3(par(r, 2 * r))} = ${n3(r + par(r, 2 * r))} Ω → I = ${V} / ${n3(r + par(r, 2 * r))} = ${n3(I)} A`, `P<sub>B</sub> = I² R = ${n3(I)}² × ${r} = <b>${n3(Pb)} W</b>`] }; } },
    { type: 'mcq', make: () => ({ q: 'A voltmeter is connected across a rheostat S that is in series with a fixed resistor R (source r = 0). You increase S. The voltmeter reading:', choices: [{ t: 'increases', ok: true }, { t: 'decreases', why: 'التيار بيقل، فالجهد على R الثابتة <span class="en">(IR)</span> بيقل، والباقي من جهد المصدر بيروح على S، فجهد S يزيد.' }, { t: 'stays the same', why: 'كان هيفضل ثابت لو S متوصلة لوحدها على المصدر. هنا في R معاها.' }],
        sol: ['S ↑ → R′ ↑ → I ↓ → V across R = IR ↓', 'V<sub>S</sub> = V<sub>B</sub> − IR → <b>increases</b>'] }) },
    { type: 'num', make: R => { const r = R.pick([6, 9, 12]), V = R.pick([12, 18]);
      return { q: `Three identical lamps of <b>${r} Ω</b>: two in parallel, and that pair in series with the third, on <b>${V} V</b> (r = 0). Find the current in one of the parallel lamps.`, ask: 'I =', unit: 'A', ans: V / (r + r / 2) / 2,
        traps: [{ v: V / (r + r / 2), ar: 'ده التيار الكلي (اللي في اللمبة اللي لوحدها). بيتقسم نصين على اللمبتين التوازي.' }, { v: V / r, ar: 'اللمبة دي مش واخدة جهد المصدر كله.' }],
        sol: [`pair = ${r} / 2 = ${r / 2} Ω → R′ = ${r} + ${r / 2} = ${1.5 * r} Ω`, `I = ${V} / ${1.5 * r} = ${n3(V / (1.5 * r))} A`, `each parallel lamp = I / 2 = <b>${n3(V / (1.5 * r) / 2)} A</b>`] }; } },
  ]);

  // ===================== 1-3 · Ohm's law for the closed circuit =====================
  P.add('ch1', 'l13', 'Ohm\'s Law for the Closed Circuit', '1-3', [
    { type: 'num', make: R => { const VB = R.pick([1.5, 2, 3, 6, 12]), r = R.pick([0.1, 0.2, 0.5, 1]), Rx = R.pick([1.4, 2.9, 3.9, 5.5, 9.5].map(x => +(x).toFixed(1))), I = VB / (Rx + r);
      return { q: `A cell of emf <b>${VB} V</b> and internal resistance <b>${r} Ω</b> is connected to a <b>${Rx} Ω</b> resistor. Find the current.`, ask: 'I =', unit: 'A', ans: I, fig: P.circuit(loop(VB, r, [Rx], ['R'])),
        traps: [{ v: VB / Rx, ar: 'نسيت المقاومة الداخلية. <span class="en">I = V<sub>B</sub> / (R + r)</span>.' }],
        sol: [`I = V<sub>B</sub> / (R + r) = ${VB} / (${Rx} + ${r}) = ${VB} / ${n3(Rx + r)}`, `I = <b>${n3(I)} A</b>`] }; } },
    { type: 'num', make: R => { const VB = R.pick([6, 12, 24]), r = R.pick([0.5, 1, 2]), Rx = R.pick([4, 5, 10, 11]), I = VB / (Rx + r), V = VB - I * r;
      return { q: `A battery of emf <b>${VB} V</b> and internal resistance <b>${r} Ω</b> drives a <b>${Rx} Ω</b> resistor. Find the potential difference across the battery's terminals.`, ask: 'V =', unit: 'V', ans: V,
        traps: [{ v: VB, ar: 'ده لو الدايرة مفتوحة. والتيار ماشي، جزء <span class="en">I r</span> بيضيع جوّه البطارية.' }, { v: VB + I * r, ar: 'البطارية بتفرّغ هنا، فبنطرح: <span class="en">V = V<sub>B</sub> − I r</span>.' }],
        sol: [`I = ${VB} / (${Rx} + ${r}) = ${n3(I)} A`, `V = V<sub>B</sub> − I r = ${VB} − ${n3(I)} × ${r} = <b>${n3(V)} V</b>`] }; } },
    { type: 'num', make: R => { const VB = R.pick([12, 24, 30]), r = R.pick([1, 2, 3]), I = R.pick([1, 2, 3]), V = VB - I * r;
      return { q: `With the switch open, a voltmeter across a battery reads <b>${VB} V</b>. With the switch closed, the ammeter reads <b>${I} A</b> and the voltmeter reads <b>${V} V</b>. Find the internal resistance.`, ask: 'r =', unit: 'Ω', ans: r,
        traps: [{ v: V / I, ar: 'ده المقاومة الخارجية R. الداخلية: <span class="en">r = (V<sub>B</sub> − V) / I</span>.' }],
        sol: [`switch open → V<sub>B</sub> = ${VB} V`, `${V} = ${VB} − ${I} r → r = (${VB} − ${V}) / ${I} = <b>${r} Ω</b>`] }; } },
    { type: 'num', make: R => { const r = R.pick([0.5, 1, 2]), VB = R.pick([12, 18, 24]), I1 = R.pick([0.5, 1]), R1 = VB / I1 - r, I2 = I1 * R.pick([2, 3]), R2 = VB / I2 - r;   // VB / I2 ≥ 4 Ω, so R2 > 0
      return { q: `A battery gives <b>${I1} A</b> through <b>${n3(R1)} Ω</b>, and <b>${I2} A</b> through <b>${n3(R2)} Ω</b>. Find its emf.`, ask: 'V<sub>B</sub> =', unit: 'V', ans: VB,
        traps: [{ v: I1 * R1, ar: 'ده الجهد على المقاومة الخارجية بس. فيه كمان <span class="en">I r</span> جوّه البطارية.' }],
        sol: [`V<sub>B</sub> = I₁ (R₁ + r) = I₂ (R₂ + r)`, `${I1} (${n3(R1)} + r) = ${I2} (${n3(R2)} + r) → r = ${n3(r)} Ω`, `V<sub>B</sub> = ${I1} × (${n3(R1)} + ${n3(r)}) = <b>${VB} V</b>`] }; } },
    { type: 'num', make: R => { const V1 = R.pick([6, 10, 12]), r1 = R.pick([0.5, 1]), V2 = R.pick([8, 14, 16]), r2 = R.pick([1, 1.5, 2]), Rx = R.pick([6, 10, 12]), I = (V1 + V2) / (Rx + r1 + r2);
      return { q: `Cells of <b>${V1} V (r = ${r1} Ω)</b> and <b>${V2} V (r = ${r2} Ω)</b> are connected in series, <b>aiding</b> each other (opposite poles joined), through an external <b>${Rx} Ω</b>. Find the current.`, ask: 'I =', unit: 'A', ans: I,
        traps: [{ v: (V2 - V1) / (Rx + r1 + r2), ar: 'دول <strong>بيساعدوا</strong> بعض (قطب مختلف مع مختلف)، فبنجمع: <span class="en">V₁ + V₂</span>.' }, { v: (V1 + V2) / Rx, ar: 'نسيت المقاومات الداخلية في المقام.' }],
        sol: [`aiding → I = (V₁ + V₂) / (R + r₁ + r₂)`, `I = ${V1 + V2} / ${n3(Rx + r1 + r2)} = <b>${n3(I)} A</b>`] }; } },
    { type: 'num', make: R => { const V1 = R.pick([20, 24]), r1 = R.pick([1, 2]), V2 = R.pick([6, 10, 12]), r2 = R.pick([1, 2]), Rx = R.pick([5, 7, 9]), I = (V1 - V2) / (Rx + r1 + r2), Vs = V2 + I * r2;
      return { q: `Cells of <b>${V1} V (r = ${r1} Ω)</b> and <b>${V2} V (r = ${r2} Ω)</b> <b>oppose</b> each other (like poles joined) through <b>${Rx} Ω</b>. Find the terminal voltage of the <b>${V2} V</b> cell.`, ask: 'V₂ =', unit: 'V', ans: Vs,
        traps: [{ v: V2 - I * r2, ar: 'الخلية الأصغر هنا <strong>بتتشحن</strong> (التيار داخل فيها عكس اتجاهها)، فبنجمع: <span class="en">V = V<sub>B</sub> + I r</span>.' }, { v: V2, ar: 'في تيار ماشي، فالجهد على أطرافها مش هو الـ emf.' }],
        sol: [`opposing → I = (V₁ − V₂) / (R + r₁ + r₂) = ${V1 - V2} / ${Rx + r1 + r2} = ${n3(I)} A`, `the smaller cell is being charged → V₂ = V<sub>B</sub> + I r = ${V2} + ${n3(I)} × ${r2} = <b>${n3(Vs)} V</b>`] }; } },
    { type: 'num', make: R => { const n = R.pick([4, 5, 8, 10]), Ib = R.pick([0.25, 0.5]), VB = R.pick([110, 220]), r = R.pick([1, 2, 2.5]), I = n * Ib, V = VB - I * r, Rb = V / Ib;
      return { q: `<b>${n}</b> identical bulbs in parallel are connected to a source of emf <b>${VB} V</b> and internal resistance <b>${r} Ω</b>. Each bulb carries <b>${Ib} A</b>. Find the resistance of each bulb.`, ask: 'R =', unit: 'Ω', ans: Rb,
        traps: [{ v: VB / Ib, ar: 'الجهد على اللمبات مش <span class="en">' + VB + ' V</span>: فيه <span class="en">I r</span> بيضيع جوّه المصدر، و I هنا التيار <strong>الكلي</strong>.' }, { v: (VB - Ib * r) / Ib, ar: 'التيار اللي بيعدّي في المصدر هو الكلي: <span class="en">' + n + ' × ' + Ib + ' = ' + I + ' A</span>.' }],
        sol: [`total I = ${n} × ${Ib} = ${I} A`, `V = V<sub>B</sub> − I r = ${VB} − ${I} × ${r} = ${n3(V)} V`, `R = V / I<sub>bulb</sub> = ${n3(V)} / ${Ib} = <b>${n3(Rb)} Ω</b>`] }; } },
    { type: 'mcq', make: R => { const rr = R.pick(['r ≠ 0', 'r = 0']);
      return { q: `A lamp is connected to a battery (${rr === 'r = 0' ? 'internal resistance <b>negligible</b>' : 'internal resistance <b>not</b> negligible'}). You close a switch that connects a resistor in parallel with the lamp. The lamp:`,
        choices: [{ t: 'gets dimmer', ok: rr === 'r ≠ 0' }, { t: 'keeps the same brightness', ok: rr === 'r = 0' }, { t: 'gets brighter', why: 'التيار الكلي زاد، لكن ده مش بيخلّي جهد اللمبة يزيد.' }].map(c => c.ok || c.why ? c : Object.assign(c, { why: 'لو <span class="en">r = 0</span>: جهد اللمبة = V<sub>B</sub> دايمًا ← ثابتة. لو <span class="en">r ≠ 0</span>: التيار زاد، <span class="en">I r</span> زاد، والجهد على اللمبة قلّ ← أضلم.' })),
        sol: rr === 'r = 0' ? ['r = 0 → V across the lamp = V<sub>B</sub> always', '→ <b>same brightness</b>'] : ['R′ ↓ → I ↑ → I r ↑ → V = V<sub>B</sub> − I r ↓', 'P = V² / R ↓ → <b>dimmer</b>'] }; } },
    { type: 'mcq', make: () => ({ q: 'On the graph of a real battery\'s terminal voltage V (y-axis) against its current I (x-axis), the slope equals:', choices: [{ t: '−r (minus the internal resistance)', ok: true }, { t: 'the emf V<sub>B</sub>', why: 'الـ emf هي <strong>نقطة التقاطع</strong> مع محور V (لما I = 0)، مش الميل.' }, { t: 'the external resistance R', why: '<span class="en">V = V<sub>B</sub> − I r</span>: الميل = <span class="en">−r</span>.' }, { t: '1 / r', why: '<span class="en">V = V<sub>B</sub> − I r</span>: الميل = <span class="en">−r</span>.' }],
        sol: ['V = V<sub>B</sub> − r I → like y = c + m x', 'slope = <b>−r</b> · intercept on the V axis = V<sub>B</sub>'] }) },
    { type: 'num', make: R => { const r = R.pick([1, 2, 4]), Rr = R.pick([4, 6, 8, 10]), I1 = R.pick([1.2, 2.4]), VB = I1 * (2 * Rr + r), Ip = VB / (Rr / 2 + r) / 2;
      return { q: `Two equal resistors of <b>${Rr} Ω</b> in series on a cell with r = <b>${r} Ω</b> carry <b>${I1} A</b>. Find the current in each resistor when they are connected in parallel on the same cell.`, ask: 'I =', unit: 'A', ans: Ip,
        traps: [{ v: VB / (Rr / 2 + r), ar: 'ده التيار الكلي في التوازي. كل مقاومة بتاخد نصه.' }],
        sol: [`V<sub>B</sub> = I (2R + r) = ${I1} × ${2 * Rr + r} = ${n3(VB)} V`, `parallel: R′ = ${Rr / 2} Ω → I = ${n3(VB)} / (${Rr / 2} + ${r}) = ${n3(VB / (Rr / 2 + r))} A`, `each = <b>${n3(Ip)} A</b>`] }; } },
  ]);

  // ===================== 1-4 · Kirchhoff's laws =====================
  // a two-loop circuit: E1 (left branch, with R1), R3 (middle branch), E2 (right branch, with R2). Solved exactly.
  function kirch(E1, R1, E2, R2, R3) {   // currents up the left (I1) and up the right (I2) branches, down the middle (I3 = I1 + I2)
    // E1 = I1 R1 + I3 R3 ; E2 = I2 R2 + I3 R3
    const a = R1 + R3, b = R3, c = R3, d = R2 + R3, det = a * d - b * c, I1 = (E1 * d - b * E2) / det, I2 = (a * E2 - c * E1) / det;
    return { I1, I2, I3: I1 + I2 };
  }
  const kParts = (E1, R1, E2, R2, R3) => [
    Wr('t1', [0, 0], [1.5, 0]), Wr('t2', [1.5, 0], [3, 0]), Rs('R1', R1, [0, 0.3], [0, 1.2], { side: '-' }), Wr('l1', [0, 0], [0, 0.3]), Wr('l2', [0, 1.2], [0, 1.5]),
    Object.assign(Bt(E1, 0, [0, 2.4], [0, 1.5]), { id: 'B1', label: E1 + ' V' }), Rs('R3', R3, [1.5, 0.5], [1.5, 1.7]), Wr('m1', [1.5, 0], [1.5, 0.5]), Wr('m2', [1.5, 1.7], [1.5, 2.4]),
    Rs('R2', R2, [3, 0.3], [3, 1.2]), Wr('r1', [3, 0], [3, 0.3]), Wr('r2', [3, 1.2], [3, 1.5]), Object.assign(Bt(E2, 0, [3, 2.4], [3, 1.5]), { id: 'B2', label: E2 + ' V', side: '-' }),
    Wr('b1', [0, 2.4], [1.5, 2.4]), Wr('b2', [1.5, 2.4], [3, 2.4])];
  P.add('ch1', 'l14', 'Kirchhoff\'s Laws', '1-4', [
    { type: 'num', make: R => { const ins = [R.pick([2, 3, 5]), R.pick([1, 4, 6])], outs = [R.pick([1, 2, 3])], x = ins[0] + ins[1] - outs[0];
      return { q: `At a junction, currents of <b>${ins[0]} A</b> and <b>${ins[1]} A</b> flow in, and <b>${outs[0]} A</b> flows out along one wire. Find the current in the only other wire, which flows out.`, ask: 'I =', unit: 'A', ans: x,
        traps: [{ v: ins[0] + ins[1] + outs[0], ar: 'جمعت الداخل والخارج مع بعض. قاعدة كيرشوف الأولى: مجموع الداخل = مجموع الخارج.' }],
        sol: [`ΣI<sub>in</sub> = ΣI<sub>out</sub>`, `${ins[0]} + ${ins[1]} = ${outs[0]} + I → I = <b>${x} A</b>`, 'ar:الشحنة مش بتتجمع عند نقطة التفرع ولا بتختفي.'] }; } },
    { type: 'num', make: R => { const E1 = R.pick([6, 12]), R1 = R.pick([2, 3]), E2 = R.pick([2, 4, 6]), R2 = R.pick([1, 3, 4]), R3 = R.pick([5, 6]), k = kirch(E1, R1, E2, R2, R3);
      return { q: `In the circuit, the left branch has a <b>${E1} V</b> cell and <b>${R1} Ω</b>, the middle branch <b>${R3} Ω</b>, and the right branch a <b>${E2} V</b> cell and <b>${R2} Ω</b> (both cells push current up their branch, r = 0). Find the current in the middle ${R3} Ω resistor.`, ask: 'I₃ =', unit: 'A', ans: k.I3, fig: P.circuit(kParts(E1, R1, E2, R2, R3)), tol: 0.02,
        sol: [`loop 1 (left): ${E1} = ${R1} I₁ + ${R3} I₃`, `loop 2 (right): ${E2} = ${R2} I₂ + ${R3} I₃`, `junction: I₃ = I₁ + I₂`, `→ I₁ = ${n3(k.I1)} A · I₂ = ${n3(k.I2)} A`, `I₃ = <b>${n3(k.I3)} A</b>`, 'ar:لو طلع تيار بالسالب، يبقى اتجاهه الحقيقي عكس اللي فرضته. ده عادي ومش غلط.'] }; } },
    { type: 'num', make: R => { const E1 = R.pick([10, 12]), R1 = R.pick([2, 4]), E2 = R.pick([4, 5, 6]), R2 = R.pick([2, 3]), R3 = R.pick([3, 4]), k = kirch(E1, R1, E2, R2, R3);
      return { q: `For the same kind of circuit (left: <b>${E1} V</b> and <b>${R1} Ω</b>; middle: <b>${R3} Ω</b>; right: <b>${E2} V</b> and <b>${R2} Ω</b>; both cells push current up; r = 0), find the current in the right branch (I₂, positive if it flows up through the ${E2} V cell).`, ask: 'I₂ =', unit: 'A', ans: k.I2, tol: 0.03, fig: P.circuit(kParts(E1, R1, E2, R2, R3)),
        traps: [{ v: -k.I2, ar: 'الإشارة: I₂ موجب يعني طالع لفوق في الخلية. اتأكد من اتجاه اللفة في المعادلة.' }],
        sol: [`${E1} = ${R1} I₁ + ${R3} (I₁ + I₂)`, `${E2} = ${R2} I₂ + ${R3} (I₁ + I₂)`, `solve (calculator EQN mode) → I₁ = ${n3(k.I1)} A`, `I₂ = <b>${n3(k.I2)} A</b>${k.I2 < 0 ? ' (negative → it actually flows down, the cell is being charged)' : ''}`] }; } },
    { type: 'num', make: R => { const E = R.pick([12, 24]), e2 = R.pick([2, 4, 6]), Rr = R.pick([2, 4, 6]), I = (E - e2) / Rr;
      return { q: `A single loop has a <b>${E} V</b> cell and a <b>${e2} V</b> cell connected <b>opposing</b> each other, and a <b>${Rr} Ω</b> resistor (r = 0). Use Kirchhoff's second law to find the current.`, ask: 'I =', unit: 'A', ans: I,
        traps: [{ v: (E + e2) / Rr, ar: 'الخليتين عكس بعض، فإشارة الأصغر سالبة في <span class="en">ΣV<sub>B</sub></span>.' }],
        sol: [`ΣV<sub>B</sub> = ΣIR`, `${E} − ${e2} = I × ${Rr}`, `I = <b>${n3(I)} A</b>`] }; } },
    { type: 'mcq', make: () => ({ q: 'Kirchhoff\'s first law (the junction rule) is a result of the conservation of:', choices: [{ t: 'charge', ok: true }, { t: 'energy', why: 'الطاقة دي قاعدة كيرشوف <strong>التانية</strong> (اللفة). الأولى: الشحنة مش بتتجمع ولا بتختفي عند نقطة التفرع.' }, { t: 'mass', why: 'القاعدة الأولى عن الشحنة: مجموع التيار الداخل = الخارج.' }, { t: 'momentum', why: 'القاعدة الأولى عن الشحنة: مجموع التيار الداخل = الخارج.' }],
        sol: ['junction rule: ΣI<sub>in</sub> = ΣI<sub>out</sub> → conservation of <b>charge</b>', 'loop rule: ΣV<sub>B</sub> = ΣIR → conservation of energy'] }) },
    { type: 'mcq', make: () => ({ q: 'Kirchhoff\'s second law (the loop rule) is a result of the conservation of:', choices: [{ t: 'energy', ok: true }, { t: 'charge', why: 'الشحنة دي القاعدة <strong>الأولى</strong>. التانية: مجموع الـ emf في اللفة = مجموع الـ IR، يعني بقاء الطاقة.' }, { t: 'mass', why: 'القاعدة التانية عن الطاقة في اللفة المقفولة.' }],
        sol: ['ΣV<sub>B</sub> = ΣIR around a closed loop → conservation of <b>energy</b>'] }) },
    { type: 'mcq', make: () => ({ q: 'Solving a Kirchhoff problem, you get I₂ = −0.5 A. This means:', choices: [{ t: 'the current is 0.5 A in the direction opposite to the one you assumed', ok: true }, { t: 'you made a mistake and must start again', why: 'الإشارة السالبة مش غلط: معناها إن الاتجاه الحقيقي عكس اللي فرضته، والقيمة صح.' }, { t: 'no current flows in that branch', why: 'التيار 0.5 A، بس اتجاهه عكس اللي افترضته.' }],
        sol: ['a negative answer = the real direction is opposite to the assumed one', 'the size is right: <b>0.5 A</b>, the other way'] }) },
    { type: 'num', make: R => { const E1 = R.pick([6, 12]), E2 = R.pick([6, 12]), R1 = R.pick([2, 3]), R2 = R.pick([2, 6]), R3 = R.pick([4, 6]), k = kirch(E1, R1, E2, R2, R3), V = k.I3 * R3;
      return { q: `Left branch: <b>${E1} V</b> with <b>${R1} Ω</b>; middle: <b>${R3} Ω</b>; right: <b>${E2} V</b> with <b>${R2} Ω</b> (both cells push current up, r = 0). Find the potential difference across the middle resistor.`, ask: 'V =', unit: 'V', ans: V, tol: 0.03, fig: P.circuit(kParts(E1, R1, E2, R2, R3)),
        sol: [`${E1} = ${R1} I₁ + ${R3} I₃ · ${E2} = ${R2} I₂ + ${R3} I₃ · I₃ = I₁ + I₂`, `→ I₃ = ${n3(k.I3)} A`, `V = I₃ × ${R3} = <b>${n3(V)} V</b>`] }; } },
  ]);

})();
