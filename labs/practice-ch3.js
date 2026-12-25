/* Practice bank · Chapter 3 (electromagnetic induction).
   Numbers are drawn fresh each time; every answer is computed from the formula. */
(function () {
  'use strict';
  const P = window.ComntPractice, F = P.fmt;
  const n3 = v => +(+v).toFixed(3);

  // ===================== 3-1a · Faraday's law & Lenz's rule =====================
  P.add('ch3', 'l31a', 'Faraday\'s Law &amp; Lenz\'s Rule', '3-1a', [
    // flux changes from φ1 to φ2
    { type: 'num', make: R => { const N = R.pick([100, 200, 250, 500]), p1 = R.pick([2, 4, 6, 8]), p2 = R.pick([1, 3, 5, 9]), t = R.pick([0.05, 0.1, 0.2, 0.4]), e = N * Math.abs(p2 - p1) * 1e-3 / t;
      return { q: `The flux through a coil of <b>${N} turns</b> changes uniformly from <b>${p1} × 10⁻³ Wb</b> to <b>${p2} × 10⁻³ Wb</b> in <b>${t} s</b>. Find the magnitude of the induced emf.`, ask: 'emf =', unit: 'V', ans: e,
        traps: [{ v: Math.abs(p2 - p1) * 1e-3 / t, ar: 'نسيت تضرب في عدد اللفات N.' }, { v: N * p2 * 1e-3 / t, ar: 'القانون فيه <strong>التغيّر</strong> في الفيض <span class="en">Δφ = φ₂ − φ₁</span>، مش الفيض النهائي.' }, { v: N * Math.abs(p2 - p1) * 1e-3 * t, ar: 'بنقسم على الزمن مش نضرب: <span class="en">emf = N Δφ / Δt</span>.' }],
        sol: [`Δφ = ${p2} × 10⁻³ − ${p1} × 10⁻³ = ${n3(p2 - p1)} × 10⁻³ Wb`, `emf = N |Δφ| / Δt = ${N} × ${Math.abs(p2 - p1)} × 10⁻³ / ${t}`, `emf = <b>${F(e)} V</b>`] }; } },
    // rotation from perpendicular
    { type: 'num', make: R => { const N = R.pick([100, 200, 400, 500]), A = R.pick([20, 25, 50, 100]), B = R.pick([0.1, 0.2, 0.4, 0.5]), k = R.pick([90, 180]), t = R.pick([0.01, 0.02, 0.05, 0.1]), d = k === 180 ? 2 : 1, e = N * d * B * A * 1e-4 / t;
      return { q: `A coil of <b>${N} turns</b> and area <b>${A} cm²</b> is perpendicular to a uniform field of <b>${B} T</b>. It is turned through <b>${k}°</b> in <b>${t} s</b>. Find the average induced emf.`, ask: 'emf =', unit: 'V', ans: e,
        traps: [k === 180 ? { v: e / 2, ar: 'لما الملف يتقلب 180°، الفيض بيروح من <span class="en">+BA</span> لـ <span class="en">−BA</span>، فـ <span class="en">Δφ = 2BA</span> مش BA.' } : { v: e * 2, ar: 'ربع لفة من العمودي: الفيض بيروح من BA لصفر، فـ <span class="en">Δφ = BA</span> بس.' }, { v: e * 1e4, ar: 'نسيت تحوّل الـ <span class="en">cm²</span> لـ <span class="en">m²</span>.' }],
        sol: [`A = ${A} × 10⁻⁴ m² · BA = ${F(B * A * 1e-4)} Wb`, k === 180 ? `inverted: Δφ = 2BA = ${F(2 * B * A * 1e-4)} Wb` : `¼ turn: Δφ = BA = ${F(B * A * 1e-4)} Wb`, `emf = N Δφ / Δt = ${N} × ${F(d * B * A * 1e-4)} / ${t} = <b>${F(e)} V</b>`] }; } },
    // B changes, area fixed
    { type: 'num', make: R => { const N = R.pick([50, 100, 200, 500]), l = R.pick([5, 10, 20]), B1 = R.pick([0.1, 0.2]), B2 = R.pick([0.3, 0.5, 0.6]), t = R.pick([0.25, 0.5, 0.75, 1]), A = (l * 1e-2) ** 2, e = N * A * (B2 - B1) / t;
      return { q: `A square coil of side <b>${l} cm</b> and <b>${N} turns</b> is perpendicular to a field that rises uniformly from <b>${B1} T</b> to <b>${B2} T</b> in <b>${t} s</b>. Find the induced emf.`, ask: 'emf =', unit: 'V', ans: e,
        traps: [{ v: N * A * B2 / t, ar: 'استخدم <strong>التغيّر</strong> في B: <span class="en">ΔB = B₂ − B₁</span>.' }, { v: N * l * 1e-2 * (B2 - B1) / t, ar: 'المساحة = مربع الضلع: <span class="en">A = l²</span>.' }],
        sol: [`A = (${l} × 10⁻²)² = ${F(A)} m²`, `emf = N A ΔB / Δt = ${N} × ${F(A)} × ${n3(B2 - B1)} / ${t}`, `emf = <b>${F(e)} V</b>`] }; } },
    // area changes
    { type: 'num', make: R => { const N = R.pick([10, 20, 40]), B = R.pick([0.2, 0.4, 0.5]), A1 = R.pick([0.4, 0.5, 0.6]), A2 = R.pick([0.1, 0.2]), t = R.pick([0.5, 1, 2]), e = N * B * (A1 - A2) / t;
      return { q: `A flexible coil of <b>${N} turns</b> is perpendicular to a field of <b>${B} T</b>. It is squeezed so its area falls from <b>${A1} m²</b> to <b>${A2} m²</b> in <b>${t} s</b>. Find the induced emf.`, ask: 'emf =', unit: 'V', ans: e,
        traps: [{ v: N * B * A1 / t, ar: 'الـ emf بتيجي من <strong>التغيّر</strong> في المساحة <span class="en">ΔA</span>.' }, { v: B * (A1 - A2) / t, ar: 'نسيت عدد اللفات N.' }],
        sol: [`ΔA = ${A2} − ${A1} = ${n3(A2 - A1)} m²`, `emf = N B |ΔA| / Δt = ${N} × ${B} × ${n3(A1 - A2)} / ${t}`, `emf = <b>${F(e)} V</b>`] }; } },
    // charge through the coil
    { type: 'num', make: R => { const N = R.pick([50, 100, 200]), A = R.pick([20, 40, 50]), B = R.pick([0.2, 0.4, 0.5]), Rr = R.pick([5, 10, 20]), t = R.pick([0.1, 0.2, 0.5]), Q = N * 2 * B * A * 1e-4 / Rr;
      return { q: `A coil of <b>${N} turns</b>, area <b>${A} cm²</b> and resistance <b>${Rr} Ω</b> is perpendicular to a field of <b>${B} T</b>. It is inverted in <b>${t} s</b>. Find the charge that flows through it.`, ask: 'Q =', unit: 'C', ans: Q,
        traps: [{ v: Q / 2, ar: 'القلب = 180° ← <span class="en">Δφ = 2BA</span>.' }, { v: N * 2 * B * A * 1e-4 / (Rr * t), ar: 'ده التيار I مش الشحنة. <span class="en">Q = I × t</span>، والزمن بيروح مع بعضه.' }],
        sol: [`Δφ = 2BA = ${F(2 * B * A * 1e-4)} Wb`, `emf = N Δφ / Δt → I = emf / R → Q = I Δt = N Δφ / R`, `Q = ${N} × ${F(2 * B * A * 1e-4)} / ${Rr} = <b>${F(Q)} C</b> (the time cancels)`] }; } },
    // two frames from the same wire
    { type: 'mcq', make: R => { const k = R.pick([2, 3, 4]);
      return { q: `The same uniform wire is used to make two square frames, of sides <b>L</b> and <b>${k}L</b>. Both are perpendicular to a field that changes at a uniform rate. I<sub>L</sub> / I<sub>${k}L</sub> =`,
        choices: [{ t: `1/${k}`, ok: true }, { t: `1/${k * k}`, why: 'ده نسبة الـ emf بس. المقاومة كمان بتختلف: <span class="en">R ∝ L</span>، فـ <span class="en">I ∝ L² / L = L</span>.' }, { t: `${k}`, why: 'الإطار الأكبر تياره أكبر: <span class="en">I ∝ L</span>.' }, { t: '1', why: 'الـ emf بتتناسب مع المساحة <span class="en">L²</span> والمقاومة مع المحيط <span class="en">L</span>، فالتيار مش متساوي.' }],
        sol: ['emf ∝ A ∝ L² · R ∝ perimeter ∝ L', `I = emf / R ∝ L → I<sub>L</sub> / I<sub>${k}L</sub> = <b>1/${k}</b>`] }; } },
    // scaling N and t
    { type: 'mcq', make: R => { const a = R.pick([2, 3]), b = R.pick([2, 3]), r = a * b;
      return { q: `The number of turns of a coil is multiplied by <b>${a}</b>, and the same change of flux now happens in <b>1/${b}</b> of the time. The induced emf becomes:`,
        choices: [{ t: `${r} times`, ok: true }, { t: `${a} times`, why: 'الزمن كمان قلّ، والـ emf بتتناسب عكسيًا مع Δt.' }, { t: `${a}/${b} of it`, why: 'الزمن <strong>قلّ</strong> فالـ emf <strong>تزيد</strong>: <span class="en">emf ∝ N / Δt</span>.' }, { t: 'the same', why: '<span class="en">emf = N Δφ / Δt</span>: الاتنين اتغيّروا.' }],
        sol: ['emf ∝ N / Δt', `× ${a} ÷ (1/${b}) = <b>× ${r}</b>`] }; } },
    // Lenz poles
    { type: 'mcq', make: R => { const pole = R.pick(['N', 'S']), dir = R.pick(['towards', 'away from']), same = dir === 'towards', got = same ? pole : (pole === 'N' ? 'S' : 'N');
      return { q: `The <b>${pole}</b> pole of a magnet is moved <b>${dir}</b> one end of a coil connected to a galvanometer. That end of the coil becomes:`,
        choices: [{ t: `${got}, so it ${same ? 'repels' : 'attracts'} the magnet`, ok: true }, { t: `${got === 'N' ? 'S' : 'N'}, so it ${same ? 'attracts' : 'repels'} the magnet`, why: same ? 'القطب <strong>الجاي</strong> بيتكوّن قدّامه قطب <strong>شبهه</strong> عشان يصدّه.' : 'القطب <strong>الماشي</strong> بيتكوّن قدّامه قطب <strong>عكسه</strong> عشان يشدّه ويقاوم بُعده.' }, { t: 'no pole, because the magnet is not inside the coil', why: 'الفيض بيتغيّر حتى والمغناطيس برّه، فبيتولّد تيار وقطب.' }],
        sol: ['Lenz: the induced current opposes the change in flux', same ? `${pole} approaching → flux rises → the coil repels it → <b>${got}</b>` : `${pole} leaving → flux falls → the coil holds it back → <b>${got}</b>`] }; } },
    // graphs
    { type: 'mcq', make: R => { const w = R.pick(['rises', 'falls', 'stays constant']);
      return { q: `The magnetic flux through a coil <b>${w}</b>${w === 'stays constant' ? '' : ' at a uniform rate'}. The induced emf is:`,
        choices: [{ t: 'a negative constant', ok: w === 'rises' }, { t: 'a positive constant', ok: w === 'falls' }, { t: 'zero', ok: w === 'stays constant' }, { t: 'increasing steadily', why: 'الميل ثابت، فالـ emf ثابتة، مش بتزيد.' }].map(c => c.ok || c.why ? c : Object.assign(c, { why: '<span class="en">emf = −N × (slope of φ–t)</span>.' })),
        sol: ['emf = −N Δφ / Δt = −N × slope of φ–t', w === 'rises' ? 'positive slope → <b>negative constant</b>' : w === 'falls' ? 'negative slope → <b>positive constant</b>' : 'zero slope → <b>zero</b>'] }; } },
    // concepts
    { type: 'mcq', make: R => R.pick([
      { q: 'A coil perpendicular to a uniform field makes one complete turn. The average emf over the turn is:', choices: [{ t: 'zero', ok: true }, { t: '2NBA / t', why: 'ده نص لفة. اللفة الكاملة بترجّع الفيض لنفس قيمته.' }, { t: '4NBA / t', why: 'بعد لفة كاملة <span class="en">Δφ = 0</span>.' }], sol: ['after a full turn φ<sub>final</sub> = φ<sub>initial</sub>', 'Δφ = 0 → <b>average emf = 0</b>'] },
      { q: 'Transformer cores are built from thin, insulated sheets of soft iron mainly to:', choices: [{ t: 'reduce eddy currents by raising the core\'s resistance', ok: true }, { t: 'increase the eddy currents', why: 'التيارات الدوامية بتضيّع طاقة، فإحنا عايزين نقللها.' }, { t: 'make the core a permanent magnet', why: 'الحديد المطاوع بيتمغنط مؤقتًا، والشرايح هدفها تقليل التيارات الدوامية.' }], sol: ['insulated sheets → higher resistance to eddy currents', '<b>less heat lost</b> in the core'] },
      { q: 'A coil moves parallel to a long straight current-carrying wire, keeping the same distance from it. The induced current in the coil is:', choices: [{ t: 'zero', ok: true }, { t: 'clockwise', why: 'المسافة ثابتة ← B ثابت ← الفيض مش بيتغيّر.' }, { t: 'counter-clockwise', why: 'الحركة لوحدها مش كفاية؛ لازم الفيض يتغيّر.' }], sol: ['same distance → same B → same flux', 'Δφ = 0 → <b>no induced current</b>'] },
      { q: 'A coil rotates about an axis parallel to a uniform field, so the angle between the field and its plane never changes. The induced emf is:', choices: [{ t: 'zero', ok: true }, { t: 'maximum', why: 'الزاوية ثابتة ← الفيض ثابت ← مفيش emf.' }, { t: 'alternating', why: 'المتردد بييجي لما الزاوية <strong>تتغيّر</strong> (زي الدينامو).' }], sol: ['the angle stays the same → φ stays the same', '<b>emf = 0</b>'] },
    ]) },
  ]);
})();
