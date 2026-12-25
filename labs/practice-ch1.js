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
})();
