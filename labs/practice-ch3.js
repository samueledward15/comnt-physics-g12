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

  // ===================== 3-1b · Induced emf in a moving straight wire =====================
  const sinD = d => Math.sin(d * Math.PI / 180);
  P.add('ch3', 'l31b', 'Induced emf in a Moving Straight Wire', '3-1b', [
    { type: 'num', make: R => { const B = R.pick([0.2, 0.3, 0.4, 0.5, 0.8]), l = R.pick([20, 25, 40, 50, 75]), v = R.pick([2, 3, 4, 5, 10]), e = B * l * 1e-2 * v;
      return { q: `A straight wire <b>${l} cm</b> long moves at <b>${v} m/s</b> perpendicular to a uniform field of <b>${B} T</b>. Find the induced emf between its ends.`, ask: 'emf =', unit: 'V', ans: e,
        traps: [{ v: B * l * v, ar: 'نسيت تحوّل الطول لمتر.' }, { v: B * v, ar: 'نسيت طول السلك ℓ: <span class="en">emf = Bℓv</span>.' }],
        sol: [`ℓ = ${l} × 10⁻² m`, `emf = Bℓv = ${B} × ${n3(l * 1e-2)} × ${v}`, `emf = <b>${F(e)} V</b>`] }; } },
    { type: 'num', make: R => { const B = R.pick([0.2, 0.4, 0.5]), l = R.pick([0.2, 0.4, 0.5]), v = R.pick([4, 6, 8, 10]), th = R.pick([30, 60]), e = B * l * v * sinD(th);
      return { q: `A wire <b>${l} m</b> long moves at <b>${v} m/s</b> in a field of <b>${B} T</b>. Its velocity makes <b>${th}°</b> with the field. Find the emf.`, ask: 'emf =', unit: 'V', ans: e,
        traps: [{ v: B * l * v * Math.cos(th * Math.PI / 180), ar: 'هنا <span class="en">sin θ</span> مش cos: θ بين السرعة والمجال.' }, { v: B * l * v, ar: 'السرعة مش عمودية على المجال، فلازم تضرب في <span class="en">sin θ</span>.' }],
        sol: [`emf = Bℓv sin θ = ${B} × ${l} × ${v} × sin ${th}°`, `emf = <b>${F(e)} V</b>`] }; } },
    { type: 'num', make: R => { const B = R.pick([0.2, 0.4, 0.5, 1]), l = R.pick([0.25, 0.5, 0.75]), v = R.pick([1, 2, 4]), Rr = R.pick([1, 2, 4, 5]), e = B * l * v, I = e / Rr, Fm = B * I * l;
      return { q: `A rod <b>${l} m</b> long, of negligible resistance, slides on rails closed by <b>${Rr} Ω</b>, perpendicular to a field of <b>${B} T</b>. Find the force needed to keep it moving at a constant <b>${v} m/s</b>.`, ask: 'F =', unit: 'N', ans: Fm,
        traps: [{ v: I, ar: 'ده التيار. القوة <span class="en">F = BIℓ</span>.' }, { v: B * e * l, ar: 'استخدمت الـ emf بدل التيار في <span class="en">F = BIℓ</span>. احسب <span class="en">I = emf / R</span> الأول.' }],
        sol: [`emf = Bℓv = ${B} × ${l} × ${v} = ${F(e)} V`, `I = emf / R = ${F(e)} / ${Rr} = ${F(I)} A`, `F = BIℓ = ${B} × ${F(I)} × ${l} = <b>${F(Fm)} N</b>`] }; } },
    { type: 'num', make: R => { const B = R.pick([0.5, 1]), l = R.pick([0.2, 0.25, 0.5]), v = R.pick([2, 4]), r = R.pick([2, 3, 4]), R1 = R.pick([2, 4, 6]), Rp = R1 / 2, e = B * l * v, I = e / (Rp + r);
      return { q: `A rod (<b>${l} m</b>, resistance <b>${r} Ω</b>) moves at <b>${v} m/s</b> perpendicular to a field of <b>${B} T</b>. Its rails are closed at <b>each</b> end by a <b>${R1} Ω</b> resistor. Find the current in the rod.`, ask: 'I =', unit: 'A', ans: I,
        traps: [{ v: e / Rp, ar: 'نسيت مقاومة السلك نفسه: هي المقاومة الداخلية للـ "بطارية".' }, { v: e / (2 * R1 + r), ar: 'المقاومتين على الطرفين <strong>توازي</strong> مش توالي.' }],
        sol: [`emf = Bℓv = ${F(e)} V`, `the two ${R1} Ω resistors are in parallel → ${n3(Rp)} Ω`, `I = emf / (R + r) = ${F(e)} / (${n3(Rp)} + ${r}) = <b>${F(I)} A</b>`] }; } },
    { type: 'num', make: R => { const B = R.pick([0.2, 0.4]), l = R.pick([10, 20]), v1 = R.pick([4, 5, 6]), v2 = R.pick([2, 3]), same = R.pick([true, false]), Rr = R.pick([2, 5, 10]), e = B * l * 1e-2 * (same ? v1 - v2 : v1 + v2), I = e / Rr;
      return { q: `Two rods, each <b>${l} cm</b> long and of negligible resistance, slide on the same rails ${same ? 'in the <b>same</b> direction' : 'in <b>opposite</b> directions'} at <b>${v1} m/s</b> and <b>${v2} m/s</b>, perpendicular to a field of <b>${B} T</b>. The rails are joined through <b>${Rr} Ω</b>. Find the current in it.`, ask: 'I =', unit: 'A', ans: I,
        traps: [{ v: B * l * 1e-2 * (same ? v1 + v2 : v1 - v2) / Rr, ar: same ? 'نفس الاتجاه ← الـ emf بتتطرح: <span class="en">Bℓ(v₁ − v₂)</span>.' : 'عكس بعض ← الـ emf بتتجمع: <span class="en">Bℓ(v₁ + v₂)</span>.' }],
        sol: [same ? `same direction → emf = Bℓ(v₁ − v₂) = ${B} × ${n3(l * 1e-2)} × ${v1 - v2}` : `opposite directions → emf = Bℓ(v₁ + v₂) = ${B} × ${n3(l * 1e-2)} × ${v1 + v2}`, `emf = ${F(e)} V → I = ${F(e)} / ${Rr} = <b>${F(I)} A</b>`] }; } },
    { type: 'num', make: R => { const l = R.pick([0.5, 1, 2]), B = R.pick([0.1, 0.2, 0.4, 0.5]), v = R.pick([5, 10, 20]), e = B * l * v;
      return { q: `A wire <b>${l} m</b> long is moved at different speeds perpendicular to a field. On its emf–v graph, <b>${v} m/s</b> gives <b>${F(e)} V</b>. Find B.`, ask: 'B =', unit: 'T', ans: B,
        traps: [{ v: e / v, ar: 'ده الميل = Bℓ. اقسمه على الطول ℓ عشان تطلع B.' }],
        sol: [`slope of emf–v = emf / v = ${F(e)} / ${v} = Bℓ`, `B = ${F(e / v)} / ${l} = <b>${F(B)} T</b>`] }; } },
    { type: 'mcq', make: R => { const k = R.pick([2, 3]), w = R.pick(['speed', 'length', 'field']);
      return { q: `For a rod on rails moving at constant speed, the <b>${w}</b> is multiplied by <b>${k}</b> (R the same). The force needed to keep it moving becomes:`,
        choices: [{ t: `${w === 'speed' ? k : k * k} times`, ok: true }, { t: `${w === 'speed' ? k * k : k} times`, why: '<span class="en">F = B²ℓ²v / R</span>: B و ℓ متربّعين، و v من غير تربيع.' }, { t: 'the same', why: 'القوة بتعتمد على B و ℓ و v: <span class="en">F = B²ℓ²v / R</span>.' }],
        sol: ['F = BIℓ and I = Bℓv / R → F = B²ℓ²v / R', w === 'speed' ? `v × ${k} → <b>F × ${k}</b>` : `${w === 'field' ? 'B' : 'ℓ'} × ${k} → <b>F × ${k * k}</b>`] }; } },
    { type: 'mcq', make: R => R.pick([
      { q: 'Fleming\'s right hand rule: the thumb points along the motion and the forefinger along the field. The middle finger gives:', choices: [{ t: 'the induced current', ok: true }, { t: 'the magnetic force on the wire', why: 'ده في قاعدة اليد <strong>الشمال</strong> (الموتور).' }, { t: 'the field around the wire', why: 'السبابة هي اللي مع المجال؛ الوسطى = التيار المستحث.' }], sol: ['right hand (generator): thumb = v, forefinger = B', 'middle finger = <b>induced current</b>'] },
      { q: 'A straight wire moves parallel to the field lines. The induced emf is:', choices: [{ t: 'zero', ok: true }, { t: 'maximum', why: 'الأكبر لما الحركة <strong>عمودية</strong> على المجال.' }, { t: 'half the maximum', why: '<span class="en">sin 0° = 0</span>.' }], sol: ['θ = 0° → sin θ = 0', '<b>emf = 0</b> (no field lines are cut)'] },
      { q: 'Rod b on a pair of rails is pulled to the right; rod a lies on the same rails. The magnetic force on rod a is:', choices: [{ t: 'to the right, the same way as rod b', ok: true }, { t: 'to the left', why: 'المساحة بين السلكين بتحاول تفضل ثابتة (لنز) ← السلك التاني بيمشي ورا الأول.' }, { t: 'zero', why: 'التيار المستحث بيعدّي في السلك a كمان، فعليه قوة.' }], sol: ['the loop between the rods grows → Lenz opposes the growth', 'rod a is pushed <b>the same way</b> as rod b'] },
      { q: 'A rod moving on rails is part of a circuit with a battery. Its induced emf opposes the battery. The lamp in the circuit:', choices: [{ t: 'gets dimmer', ok: true }, { t: 'gets brighter', why: 'الـ emf عكس البطارية ← بيتطرحوا ← التيار يقل.' }, { t: 'does not change', why: 'الـ emf المستحثة بتغيّر التيار الكلي.' }], sol: ['net emf = V<sub>B</sub> − emf<sub>induced</sub> → smaller current', 'the lamp <b>gets dimmer</b>'] },
    ]) },
  ]);

  // ===================== 3-2a · Mutual induction =====================
  P.add('ch3', 'l32a', 'Mutual Induction', '3-2a', [
    { type: 'num', make: R => { const M = R.pick([0.1, 0.2, 0.25, 0.4, 0.5]), I1 = R.pick([2, 3, 4, 5]), I2 = R.pick([0, 1, 6, 8]), t = R.pick([0.01, 0.02, 0.05, 0.1]), e = M * Math.abs(I2 - I1) / t;
      return { q: `The mutual inductance of two coils is <b>${M} H</b>. The current in the primary changes from <b>${I1} A</b> to <b>${I2} A</b> in <b>${t} s</b>. Find the average emf induced in the secondary.`, ask: 'emf =', unit: 'V', ans: e,
        traps: [{ v: M * I1 / t, ar: 'استخدم <strong>التغيّر</strong> في التيار <span class="en">ΔI = I₂ − I₁</span>.' }, { v: M * Math.abs(I2 - I1) * t, ar: 'بنقسم على الزمن: <span class="en">emf = M ΔI / Δt</span>.' }],
        sol: [`ΔI₁ = ${I2} − ${I1} = ${I2 - I1} A`, `emf = M |ΔI₁| / Δt = ${M} × ${Math.abs(I2 - I1)} / ${t}`, `emf = <b>${F(e)} V</b> (${I2 > I1 ? 'back' : 'forward'} emf)`] }; } },
    { type: 'num', make: R => { const e = R.pick([2, 4, 6, 10, 12]), dI = R.pick([2, 4, 5]), t = R.pick([0.05, 0.1, 0.2, 0.4]), M = e * t / dI;
      return { q: `A change of <b>${dI} A</b> in <b>${t} s</b> in the primary induces <b>${e} V</b> in the secondary. Find M.`, ask: 'M =', unit: 'H', ans: M,
        traps: [{ v: e * dI / t, ar: '<span class="en">M = emf × Δt / ΔI</span>، مش العكس.' }, { v: e / dI, ar: 'نسيت الزمن: <span class="en">M = emf / (ΔI/Δt)</span>.' }],
        sol: ['M = emf / (ΔI₁ / Δt) = emf × Δt / ΔI₁', `M = ${e} × ${t} / ${dI} = <b>${F(M)} H</b>`] }; } },
    { type: 'num', make: R => { const N2 = R.pick([500, 800, 1000, 1500]), I = R.pick([2, 4, 5]), phi = R.pick([1, 2, 3, 5]), M = N2 * phi * 1e-3 / I;
      return { q: `Coil Y has <b>${N2} turns</b>. A current of <b>${I} A</b> switched on in coil X produces a flux of <b>${phi} × 10⁻³ Wb</b> through coil Y. Find M.`, ask: 'M =', unit: 'H', ans: M,
        traps: [{ v: phi * 1e-3 / I, ar: 'نسيت عدد لفات الثانوي: <span class="en">M ΔI₁ = N₂ Δφ₂</span>.' }, { v: N2 * phi * 1e-3 * I, ar: 'بنقسم على التيار مش نضرب.' }],
        sol: ['M ΔI₁ = N₂ Δφ₂', `M × ${I} = ${N2} × ${phi} × 10⁻³`, `M = <b>${F(M)} H</b>`] }; } },
    { type: 'num', make: R => { const N2 = R.pick([200, 400, 800]), phi = R.pick([0.4, 0.6, 1.2]), dI = R.pick([4, 6, 12]), slope = phi * 1e-3 / dI, M = N2 * slope;
      return { q: `For a secondary of <b>${N2} turns</b>, the graph of the flux through it against the primary current is a straight line from (0, 0) to (<b>${dI} A</b>, <b>${phi} mWb</b>). Find M.`, ask: 'M =', unit: 'H', ans: M,
        traps: [{ v: slope, ar: 'الميل = <span class="en">M / N₂</span>. اضربه في عدد لفات الثانوي.' }],
        sol: [`slope = Δφ₂ / ΔI₁ = ${phi} × 10⁻³ / ${dI} = ${F(slope)} Wb/A`, `M = N₂ × slope = ${N2} × ${F(slope)} = <b>${F(M)} H</b>`] }; } },
    { type: 'num', make: R => { const mu = R.pick([1e-3, 2e-3]), N1 = R.pick([100, 200, 300]), N2 = R.pick([200, 400, 500]), d = R.pick([1, 1.5, 2]), l = R.pick([10, 15, 20]), A = Math.PI * (d / 2 * 1e-2) ** 2, M = mu * N1 * N2 * A / (l * 1e-2);
      return { q: `Two coaxial solenoids are each <b>${l} cm</b> long. The primary has <b>${N1} turns</b> on a core of permeability <b>${mu === 1e-3 ? '1' : '2'} × 10⁻³ Wb/A·m</b>; the secondary has <b>${N2} turns</b> of diameter <b>${d} cm</b>. Find M.`, ask: 'M =', unit: 'H', ans: M,
        traps: [{ v: mu * N1 * N2 * Math.PI * (d * 1e-2) ** 2 / (l * 1e-2), ar: 'المساحة بنص القطر: <span class="en">r = d / 2</span>.' }, { v: mu * N1 * N2 * A / l, ar: 'الطول لازم بالمتر.' }],
        sol: [`r = ${d / 2} cm → A = π r² = ${F(A)} m²`, `M = μ N₁ N₂ A / ℓ = ${mu} × ${N1} × ${N2} × ${F(A)} / ${n3(l * 1e-2)}`, `M = <b>${F(M)} H</b>`] }; } },
    { type: 'mcq', make: R => { const c = R.pick([
        ['the primary is switched on', 'back'], ['the primary is switched off', 'forward'], ['the rheostat resistance in the primary is decreased', 'back'], ['the rheostat resistance in the primary is increased', 'forward'],
        ['the primary is pushed into the secondary', 'back'], ['the primary is pulled out of the secondary', 'forward'], ['the iron core is removed', 'forward'], ['an iron core is inserted', 'back']]);
      const back = c[1] === 'back';
      return { q: `A secondary coil is connected to a galvanometer next to a primary coil. Which emf is induced in the secondary when <b>${c[0]}</b>?`,
        choices: [{ t: 'back emf: induced current opposite to the primary current', ok: back, why: back ? '' : 'الفيض هنا <strong>بيقل</strong> ← طردية، نفس الاتجاه.' }, { t: 'forward emf: induced current in the same direction', ok: !back, why: back ? 'الفيض هنا <strong>بيزيد</strong> ← عكسية بتقاوم الزيادة.' : '' }, { t: 'no emf', why: 'الفيض اللي بيقطع الثانوي بيتغيّر، فلازم يتولّد emf.' }],
        sol: [back ? 'the flux through the secondary increases' : 'the flux through the secondary decreases', back ? '→ <b>back emf</b> (opposes the increase)' : '→ <b>forward emf</b> (makes up for the decrease)'] }; } },
    { type: 'mcq', make: R => R.pick([
      { q: 'Which change does NOT change the mutual inductance M of two coils?', choices: [{ t: 'doubling the rate of change of the primary current', ok: true }, { t: 'inserting an iron core', why: 'القلب بيغيّر μ، فبيغيّر M.' }, { t: 'moving the coils apart', why: 'المسافة من عوامل M.' }, { t: 'adding turns to the secondary', why: 'M ∝ N₂.' }], sol: ['M depends on turns, size, core and distance', 'it does <b>not</b> depend on the current or its rate of change'] },
      { q: 'The graph of M between two fixed coils against the rate of change of the primary current is:', choices: [{ t: 'a horizontal line', ok: true }, { t: 'a rising line through the origin', why: 'اللي بيزيد مع المعدل هو الـ emf، مش M.' }, { t: 'a falling curve', why: 'M ثابت لنفس الملفين.' }], sol: ['M is fixed by the coils themselves', 'M–(ΔI/Δt) is <b>a horizontal line</b>'] },
      { q: 'The henry is equivalent to:', choices: [{ t: 'V·s/A', ok: true }, { t: 'V·A/s', why: 'M = emf / (ΔI/Δt) ← V ÷ (A/s).' }, { t: 'A·s/V', why: 'ده مقلوب الوحدة.' }], sol: ['M = emf / (ΔI/Δt)', 'unit = V ÷ (A/s) = <b>V·s/A</b>'] },
      { q: 'A steady current flows in the primary, and the two coils do not move. The galvanometer on the secondary reads:', choices: [{ t: 'zero', ok: true }, { t: 'a steady current', why: 'التيار الثابت ما بيغيّرش الفيض، فمفيش emf.' }, { t: 'a current that changes direction', why: 'ده يحصل لو تيار الابتدائي <strong>متردد</strong>.' }], sol: ['steady I₁ → constant flux in the secondary', 'Δφ = 0 → <b>no induced current</b>'] },
    ]) },
  ]);

  // ===================== 3-2b · Self induction =====================
  P.add('ch3', 'l32b', 'Self Induction', '3-2b', [
    { type: 'num', make: R => { const e = R.pick([5, 10, 12, 20]), r = R.pick([20, 40, 50, 100]), L = e / r;
      return { q: `A current changing at <b>${r} A/s</b> in a coil induces <b>${e} V</b> in it. Find its self inductance.`, ask: 'L =', unit: 'H', ans: L,
        traps: [{ v: e * r, ar: '<span class="en">L = emf / (ΔI/Δt)</span>: بنقسم مش نضرب.' }],
        sol: ['L = emf / (ΔI/Δt)', `L = ${e} / ${r} = <b>${F(L)} H</b>`] }; } },
    { type: 'num', make: R => { const L = R.pick([0.05, 0.1, 0.2, 0.5]), I1 = R.pick([2, 3, 4]), t = R.pick([0.01, 0.02, 0.05]), e = L * I1 / t;
      return { q: `A current of <b>${I1} A</b> in a coil of self inductance <b>${L} H</b> falls to zero in <b>${t} s</b>. Find the average induced emf.`, ask: 'emf =', unit: 'V', ans: e,
        traps: [{ v: L * I1 * t, ar: 'بنقسم على الزمن: <span class="en">emf = L ΔI / Δt</span>.' }],
        sol: [`emf = L |ΔI| / Δt = ${L} × ${I1} / ${t}`, `emf = <b>${F(e)} V</b> (forward emf: the current fell)`] }; } },
    { type: 'num', make: R => { const N = R.pick([500, 1000, 2000]), A = R.pick([10, 20, 40]), l = R.pick([20, 31.4, 40, 50]), L = 4 * Math.PI * 1e-7 * A * 1e-4 * N * N / (l * 1e-2);
      return { q: `An air-core solenoid <b>${l} cm</b> long has <b>${N} turns</b>, each of area <b>${A} cm²</b> (μ = 4π × 10⁻⁷ T·m/A). Find L.`, ask: 'L =', unit: 'H', ans: L,
        traps: [{ v: 4 * Math.PI * 1e-7 * A * 1e-4 * N / (l * 1e-2), ar: 'عدد اللفات متربّع: <span class="en">L = μ A N² / ℓ</span>.' }, { v: 4 * Math.PI * 1e-7 * A * N * N / (l * 1e-2), ar: 'حوّل المساحة لـ <span class="en">m²</span>.' }],
        sol: [`L = μ A N² / ℓ = 4π × 10⁻⁷ × ${A} × 10⁻⁴ × ${N}² / ${n3(l * 1e-2)}`, `L = <b>${F(L)} H</b>`] }; } },
    { type: 'num', make: R => { const L = R.pick([0.02, 0.05, 0.1]), V = R.pick([6, 12, 24]), r = V / L;
      return { q: `An inductor of <b>L = ${L} H</b> is connected to a <b>${V} V</b> battery. Find the growth rate of the current at the moment the switch is closed.`, ask: 'ΔI/Δt =', unit: 'A/s', ans: r,
        traps: [{ v: V * L, ar: 'لحظة القفل <span class="en">emf = V<sub>B</sub></span>، و <span class="en">ΔI/Δt = emf / L</span>.' }],
        sol: ['at the moment of closing I = 0, so all the battery voltage is across the coil: emf = V<sub>B</sub>', `ΔI/Δt = V<sub>B</sub> / L = ${V} / ${L} = <b>${F(r)} A/s</b>`] }; } },
    { type: 'num', make: R => { const L = R.pick([0.02, 0.04, 0.1]), Rr = R.pick([6, 10, 12]), V = R.pick([6, 12]), rate = R.pick([20, 40, 60, 100].filter(x => L * x < 0.8 * V)), e = L * rate, I = (V - e) / Rr;
      return { q: `A coil (<b>L = ${L} H</b>, <b>R = ${Rr} Ω</b>) is connected to a <b>${V} V</b> battery. Find the current at the moment its growth rate is <b>${rate} A/s</b>.`, ask: 'I =', unit: 'A', ans: I,
        traps: [{ v: V / Rr, ar: 'ده أقصى تيار. الملف لسه بيولّد back emf بتطرح من البطارية.' }, { v: e / Rr, ar: 'الجهد على المقاومة = <span class="en">V<sub>B</sub> − emf</span>، مش الـ emf نفسها.' }],
        sol: [`emf = L ΔI/Δt = ${L} × ${rate} = ${F(e)} V`, `I R = V<sub>B</sub> − emf → I = (${V} − ${F(e)}) / ${Rr} = <b>${F(I)} A</b>`] }; } },
    { type: 'num', make: R => { const N = R.pick([100, 200, 400]), dI = R.pick([2, 4, 5, 10]), phi = R.pick([1, 2, 3, 5]), L = N * phi * 1e-4 / dI;
      return { q: `A change of <b>${dI} A</b> in a coil of <b>${N} turns</b> changes the flux through it by <b>${phi} × 10⁻⁴ Wb</b>. Find its self inductance.`, ask: 'L =', unit: 'H', ans: L,
        traps: [{ v: phi * 1e-4 / dI, ar: 'نسيت عدد اللفات: <span class="en">L ΔI = N Δφ</span>.' }],
        sol: ['L ΔI = N Δφ', `L = ${N} × ${phi} × 10⁻⁴ / ${dI} = <b>${F(L)} H</b>`] }; } },
    { type: 'mcq', make: R => { const c = R.pick([['the number of turns is doubled (same length)', '4 times'], ['the length is doubled (same turns)', 'half'], ['the turns and the length are both doubled', 'double'], ['the radius of the turns is doubled', '4 times'], ['an iron core 500 times more permeable is inserted', '500 times']]);
      const all = ['4 times', 'half', 'double', '500 times', 'the same'];
      const choices = [c[1], ...all.filter(x => x !== c[1]).slice(0, 3)].map(t => t === c[1] ? { t, ok: true } : { t, why: '<span class="en">L = μ A N² / ℓ</span>: ∝ μ، ∝ A (يعني r²)، ∝ N²، ∝ 1/ℓ.' });
      return { q: `For a solenoid, <b>${c[0]}</b>. Its self inductance becomes:`, choices, sol: ['L = μ A N² / ℓ', `→ <b>${c[1]}</b>`] }; } },
    { type: 'mcq', make: R => R.pick([
      { q: 'The current reaches its final value most slowly in:', choices: [{ t: 'a coil with an iron core', ok: true }, { t: 'a straight wire', why: 'السلك المستقيم مفيهوش حث ذاتي تقريبًا، فهو الأسرع.' }, { t: 'a hollow coil', why: 'القلب الحديد بيكبّر L، فبيبطّأ أكتر.' }], sol: ['bigger L → bigger back emf → slower growth', 'iron core = biggest L → <b>slowest</b>'] },
      { q: 'In a coil circuit, the forward emf at switching off compared with the back emf at switching on is:', choices: [{ t: 'greater', ok: true }, { t: 'smaller', why: 'التيار بيختفي أسرع بكتير ما بيتكوّن، فـ ΔI/Δt أكبر.' }, { t: 'equal', why: 'المعدّلين مختلفين.' }], sol: ['the current dies much faster than it grows', '→ the forward emf is <b>greater</b>'] },
      { q: 'Standard resistors are wound with the wire doubled back on itself so that:', choices: [{ t: 'their self induction cancels', ok: true }, { t: 'their resistance doubles', why: 'الهدف مش المقاومة؛ الهدف إلغاء المجال.' }, { t: 'they heat up less', why: 'اللف المزدوج بيلغي المجالات المتعاكسة، فيلغي الحث الذاتي.' }], sol: ['adjacent turns carry opposite currents', 'their fields cancel → <b>no self induction</b>'] },
      { q: 'An air-core coil has L = 0.2 H. An iron core is inserted. Its L becomes:', choices: [{ t: 'greater than 0.2 H', ok: true }, { t: '0.2 H', why: '<span class="en">L ∝ μ</span>، والحديد μ بتاعه أكبر بكتير.' }, { t: 'less than 0.2 H', why: 'الحديد بيجمّع الفيض، فبيزوّد L.' }], sol: ['L ∝ μ and μ(iron) ≫ μ(air)', '→ L becomes <b>greater than 0.2 H</b>'] },
    ]) },
  ]);

  // ===================== 3-3a · The AC generator =====================
  const TAU = 2 * Math.PI;
  P.add('ch3', 'l33a', 'The AC Generator (Dynamo)', '3-3a', [
    { type: 'num', make: R => { const N = R.pick([50, 100, 200, 400]), B = R.pick([0.05, 0.1, 0.2, 0.5]), A = R.pick([0.01, 0.02, 0.05, 0.1]), f = R.pick([25, 50, 60]), e = N * B * A * TAU * f;
      return { q: `A dynamo coil of <b>${N} turns</b>, each of area <b>${A} m²</b>, spins at <b>${f} Hz</b> in a field of <b>${B} T</b>. Find the maximum emf.`, ask: 'emf<sub>max</sub> =', unit: 'V', ans: e,
        traps: [{ v: N * B * A * f, ar: 'نسيت 2π: <span class="en">ω = 2πf</span>.' }, { v: B * A * TAU * f, ar: 'نسيت عدد اللفات N.' }],
        sol: ['emf<sub>max</sub> = NBAω = NBA × 2πf', `= ${N} × ${B} × ${A} × 2π × ${f} = <b>${F(e)} V</b>`] }; } },
    { type: 'num', make: R => { const em = R.pick([100, 200, 220, 300, 400]), th = R.pick([30, 45, 60, 120, 150]), e = em * Math.sin(th * Math.PI / 180);
      return { q: `The maximum emf of a dynamo is <b>${em} V</b>. Find the instantaneous emf when the coil has turned <b>${th}°</b> from the zero (perpendicular) position.`, ask: 'emf =', unit: 'V', ans: e,
        traps: [{ v: em * Math.cos(th * Math.PI / 180), ar: 'من الوضع العمودي القانون <span class="en">emf = emf<sub>max</sub> sin θ</span>، مش cos.' }],
        sol: [`emf = emf<sub>max</sub> sin θ = ${em} × sin ${th}°`, `emf = <b>${F(e)} V</b>`] }; } },
    { type: 'num', make: R => { const em = R.pick([100, 200, 300]), pl = R.pick([30, 60]), th = 90 - pl, e = em * Math.sin(th * Math.PI / 180);
      return { q: `emf<sub>max</sub> = <b>${em} V</b>. Find the emf when the <b>plane</b> of the coil makes <b>${pl}°</b> with the field.`, ask: 'emf =', unit: 'V', ans: e,
        traps: [{ v: em * Math.sin(pl * Math.PI / 180), ar: 'θ بين المجال و<strong>العمودي</strong> على المستوى: <span class="en">θ = 90° − ' + pl + '° = ' + th + '°</span>.' }],
        sol: [`the normal makes θ = 90° − ${pl}° = ${th}° with the field`, `emf = ${em} × sin ${th}° = <b>${F(e)} V</b>`] }; } },
    { type: 'num', make: R => { const N = R.pick([100, 200, 400]), A = R.pick([0.01, 0.02, 0.04]), f = R.pick([25, 50]), em = R.pick([20, 40, 60, 80]), B = em / (N * A * TAU * f);
      return { q: `A dynamo coil of <b>${N} turns</b>, each <b>${A} m²</b>, spins at <b>${f} Hz</b> and gives a maximum emf of <b>${em} V</b>. Find B.`, ask: 'B =', unit: 'T', ans: B,
        traps: [{ v: em / (N * A * f), ar: 'نسيت 2π في <span class="en">ω = 2πf</span>.' }],
        sol: ['B = emf<sub>max</sub> / (NA × 2πf)', `= ${em} / (${N} × ${A} × 2π × ${f}) = <b>${F(B)} T</b>`] }; } },
    { type: 'num', make: R => { const N = R.pick([100, 200, 400]), B = R.pick([0.1, 0.25, 0.5]), l = R.pick([0.2, 0.4, 0.5]), v = R.pick([2, 4, 5]), e = 2 * N * B * l * v;
      return { q: `The long sides (<b>${l} m</b> each) of a <b>${N}-turn</b> dynamo coil move at <b>${v} m/s</b> in a field of <b>${B} T</b>. Find the maximum emf.`, ask: 'emf<sub>max</sub> =', unit: 'V', ans: e,
        traps: [{ v: e / 2, ar: 'الجنبين الطوال الاتنين بيولّدوا emf وبيتجمعوا: <span class="en">2NBℓv</span>.' }],
        sol: ['emf<sub>max</sub> = 2NBℓv', `= 2 × ${N} × ${B} × ${l} × ${v} = <b>${F(e)} V</b>`] }; } },
    { type: 'num', make: R => { const N = R.pick([100, 200]), B = R.pick([0.1, 0.2]), A = R.pick([0.02, 0.05]), f = R.pick([25, 50]), e = N * B * A * 4 * f;
      return { q: `A coil of <b>${N} turns</b>, each <b>${A} m²</b>, spins at <b>${f} Hz</b> in <b>${B} T</b>. Find the <b>average</b> emf over a quarter cycle starting from the perpendicular position.`, ask: 'emf<sub>av</sub> =', unit: 'V', ans: e,
        traps: [{ v: N * B * A * TAU * f, ar: 'ده <span class="en">emf<sub>max</sub></span>. المتوسط = <span class="en">(2/π) emf<sub>max</sub> = NBA × 4f</span>.' }, { v: 0.707 * N * B * A * TAU * f, ar: 'ده القيمة الفعّالة، مش المتوسط.' }],
        sol: ['¼ cycle: Δφ = BA in Δt = T/4 = 1/(4f)', `emf<sub>av</sub> = NBA × 4f = ${N} × ${B} × ${A} × ${4 * f} = <b>${F(e)} V</b>`] }; } },
    { type: 'num', make: R => { const T = R.pick([20, 40, 50]), em = R.pick([40, 100, 200]), t = R.pick([2, 4, 5, 8]), f = 1000 / T, e = em * Math.sin(TAU * f * t / 1000);
      return { q: `A dynamo's emf–t graph shows emf<sub>max</sub> = <b>${em} V</b> and one complete cycle every <b>${T} ms</b>. Find the emf <b>${t} ms</b> after the zero position.`, ask: 'emf =', unit: 'V', ans: e,
        traps: [{ v: em * Math.sin(f * t / 1000), ar: 'الزاوية = <span class="en">2πft</span> (أو <span class="en">360° × f × t</span>).' }],
        sol: [`f = 1 / T = ${F(f)} Hz → θ = 360° × ${F(f)} × ${t / 1000} = ${F(360 * f * t / 1000)}°`, `emf = ${em} sin ${F(360 * f * t / 1000)}° = <b>${F(e)} V</b>`] }; } },
    { type: 'mcq', make: R => { const k = R.pick([[30, 3], [45, 2], [60, 1.5]]);
      return { q: `Starting from zero, a dynamo's emf first reaches <b>${F(Math.sin(k[0] * Math.PI / 180))}</b> of its maximum after time t. It first reaches its maximum after:`,
        choices: [{ t: `${k[1]}t`, ok: true }, { t: '2t', why: 'احسب الزاوية: <span class="en">sin θ</span> = النسبة، والأقصى عند 90°.' }, { t: '4t', why: 'السرعة ثابتة، فالزمن ∝ الزاوية: 90° ÷ θ.' }, { t: 't', why: 'لسه ما وصلش لـ 90°.' }].filter((c, i, a) => a.findIndex(x => x.t === c.t) === i),
        sol: [`sin θ = ${F(Math.sin(k[0] * Math.PI / 180))} → θ = ${k[0]}° after t`, `max at 90° → time = (90 / ${k[0]}) t = <b>${k[1]}t</b>`] }; } },
    { type: 'mcq', make: R => R.pick([
      { q: 'At the moment the plane of a dynamo coil is perpendicular to the field:', choices: [{ t: 'the flux is maximum and the emf is zero', ok: true }, { t: 'the flux and the emf are both maximum', why: 'الفيض أقصى، بس مش بيتغيّر في اللحظة دي ← emf = 0.' }, { t: 'the flux is zero and the emf is maximum', why: 'ده الوضع <strong>الموازي</strong>.' }], sol: ['plane ⟂ B → φ = BA (max)', 'the sides move along the field lines → <b>emf = 0</b>'] },
      { q: 'The average emf of a dynamo over half a cycle starting from the position parallel to the field is:', choices: [{ t: 'zero', ok: true }, { t: '(2/π) emf<sub>max</sub>', why: 'من الموازي للموازي: الفيض صفر في الأول والآخر ← <span class="en">Δφ = 0</span>.' }, { t: 'emf<sub>max</sub>', why: 'المتوسط بيعتمد على Δφ، وهنا Δφ = 0.' }], sol: ['parallel → parallel: φ₁ = φ₂ = 0', 'Δφ = 0 → <b>emf<sub>av</sub> = 0</b>'] },
      { q: 'In Egypt (50 Hz), how many times does the current reverse its direction each second?', choices: [{ t: '100', ok: true }, { t: '50', why: 'بيعكس <strong>مرتين</strong> في كل دورة.' }, { t: '25', why: '50 دورة × 2 = 100.' }], sol: ['two reversals per cycle', '2 × 50 = <b>100</b>'] },
      { q: 'The parts of an AC dynamo that carry the current from the spinning coil to the outside circuit are:', choices: [{ t: 'two slip rings and two graphite brushes', ok: true }, { t: 'a split-ring commutator', why: 'ده في مولّد DC (الدرس الجاي).' }, { t: 'the magnet poles', why: 'المغناطيس بيعمل المجال بس.' }], sol: ['AC dynamo: slip rings spin with the coil', 'graphite brushes touch them → <b>slip rings + brushes</b>'] },
    ]) },
  ]);

  // ===================== 3-3b · Effective value & the DC generator =====================
  P.add('ch3', 'l33b', 'Effective Value &amp; the DC Generator', '3-3b', [
    { type: 'num', make: R => { const m = R.pick([100, 141.4, 200, 311, 340]), e = 0.707 * m;
      return { q: `The maximum emf of an AC source is <b>${m} V</b>. Find its effective emf.`, ask: 'emf<sub>eff</sub> =', unit: 'V', ans: e,
        traps: [{ v: m / 0.707, ar: 'الفعّالة <strong>أصغر</strong> من الأقصى: بنضرب في 0.707.' }, { v: 0.637 * m, ar: 'ده المتوسط في ربع دورة (2/π)، مش الفعّالة.' }],
        sol: ['emf<sub>eff</sub> = 0.707 emf<sub>max</sub>', `= 0.707 × ${m} = <b>${F(e)} V</b>`] }; } },
    { type: 'num', make: R => { const ie = R.pick([2, 5, 10, 15]), im = ie / 0.707;
      return { q: `An AC ammeter reads <b>${ie} A</b>. Find the maximum value of the current.`, ask: 'I<sub>max</sub> =', unit: 'A', ans: im,
        traps: [{ v: ie * 0.707, ar: 'الأميتر بيقيس الفعّالة، والأقصى أكبر منها: <span class="en">I<sub>max</sub> = I<sub>eff</sub> / 0.707</span>.' }],
        sol: ['AC meters read effective values', `I<sub>max</sub> = ${ie} / 0.707 = <b>${F(im)} A</b>`] }; } },
    { type: 'num', make: R => { const V = R.pick([110, 220, 240]), Rr = R.pick([20, 50, 100, 200]), P = V * V / Rr;
      return { q: `A <b>${Rr} Ω</b> heater is connected to a <b>${V} V</b> (effective) AC supply. Find the power it uses.`, ask: 'P =', unit: 'W', ans: P,
        traps: [{ v: (V / 0.707) ** 2 / Rr, ar: 'القدرة بتتحسب بالقيمة <strong>الفعّالة</strong>، مش الأقصى.' }, { v: V / Rr, ar: 'ده التيار. <span class="en">P = V<sub>eff</sub>² / R</span>.' }],
        sol: ['P = emf<sub>eff</sub>² / R', `= ${V}² / ${Rr} = <b>${F(P)} W</b>`] }; } },
    { type: 'num', make: R => { const m = R.pick([100, 200, 250, 300]), f = R.pick([50, 60]), Rr = R.pick([10, 20, 50]), e = 0.707 * m, W = e * e / Rr / f;
      return { q: `emf = <b>${m} sin (${360 * f} t)</b> (angle in degrees) feeds a <b>${Rr} Ω</b> resistor. Find the energy it uses in one cycle.`, ask: 'W =', unit: 'J', ans: W,
        traps: [{ v: m * m / Rr / f, ar: 'استخدم الفعّالة: <span class="en">' + m + ' × 0.707</span>.' }, { v: e * e / Rr, ar: 'ده القدرة. اضربها في زمن الدورة <span class="en">T = 1/f</span>.' }],
        sol: [`emf<sub>max</sub> = ${m} V → emf<sub>eff</sub> = ${F(e)} V · 360° f = ${360 * f} → f = ${f} Hz`, `W = (emf<sub>eff</sub>² / R) × T = (${F(e)}² / ${Rr}) × (1/${f}) = <b>${F(W)} J</b>`] }; } },
    { type: 'num', make: R => { const ee = R.pick([50, 100, 150, 200]), av = ee * 2 * Math.SQRT2 / Math.PI;
      return { q: `A dynamo's effective emf is <b>${ee} V</b>. Find its average emf over a quarter cycle starting from the zero position.`, ask: 'emf<sub>av</sub> =', unit: 'V', ans: av,
        traps: [{ v: ee, ar: 'المتوسط مش زي الفعّالة: النسبة بينهم <span class="en">2√2/π ≈ 0.9</span>.' }, { v: ee / 0.707 * 0.707, ar: 'احسب الأقصى الأول (<span class="en">÷ 0.707</span>)، وبعدين المتوسط = <span class="en">(2/π) × max</span>.' }].slice(0, 1),
        sol: [`emf<sub>max</sub> = ${ee} / 0.707 = ${F(ee / 0.707)} V`, `emf<sub>av</sub> = (2/π) emf<sub>max</sub> = <b>${F(av)} V</b>`] }; } },
    { type: 'num', make: R => { const m = R.pick([200, 300, 400]), Pw = R.pick([40, 60, 100]), im = Pw / (0.707 * m) / 0.707;
      return { q: `An AC source with emf<sub>max</sub> = <b>${m} V</b> lights a <b>${Pw} W</b> lamp. Find the maximum current in the lamp.`, ask: 'I<sub>max</sub> =', unit: 'A', ans: im,
        traps: [{ v: Pw / m, ar: 'القدرة = <span class="en">emf<sub>eff</sub> × I<sub>eff</sub></span>: استخدم الفعّالة الأول.' }, { v: Pw / (0.707 * m), ar: 'ده <span class="en">I<sub>eff</sub></span>. الأقصى = <span class="en">I<sub>eff</sub> / 0.707</span>.' }],
        sol: [`emf<sub>eff</sub> = 0.707 × ${m} = ${F(0.707 * m)} V → I<sub>eff</sub> = ${Pw} / ${F(0.707 * m)} = ${F(Pw / (0.707 * m))} A`, `I<sub>max</sub> = I<sub>eff</sub> / 0.707 = <b>${F(im)} A</b>`] }; } },
    { type: 'mcq', make: R => R.pick([
      { q: 'In a DC dynamo, the current in the coil and in the outside circuit are:', choices: [{ t: 'AC in the coil, unidirectional outside', ok: true }, { t: 'unidirectional in both', why: 'جوّه الملف التيار بيعكس اتجاهه برضه؛ الـ commutator بيبدّل الأطراف بس.' }, { t: 'AC in both', why: 'ده مولّد AC بالحلقتين.' }], sol: ['the commutator swaps the coil ends every half turn', '<b>AC inside, unidirectional outside</b>'] },
      { q: 'The brushes of a DC dynamo touch the insulator between the commutator halves when:', choices: [{ t: 'the coil is perpendicular to the field (emf = 0)', ok: true }, { t: 'the coil is parallel to the field', why: 'ده وقت أقصى emf؛ التبديل لازم يحصل لحظة الصفر.' }, { t: 'the emf is maximum', why: 'الفرش لازم تبدّل وقت ما التيار صفر وبيعكس.' }], sol: ['the current reverses at emf = 0, when the coil ⟂ B', 'the brushes switch halves at <b>that moment</b>'] },
      { q: 'To get an almost constant DC, a dynamo uses many coils, and the commutator is split into:', choices: [{ t: 'twice as many segments as coils', ok: true }, { t: 'as many segments as coils', why: 'كل ملف له طرفين ← قطعتين لكل ملف.' }, { t: 'two halves only', why: 'النصين ده لملف واحد بس.' }], sol: ['each coil has two ends', 'segments = <b>2 × number of coils</b>'] },
      { q: 'The outside resistance of a dynamo is decreased while it turns at the same rate. emf<sub>max</sub> and I<sub>eff</sub>:', choices: [{ t: 'emf<sub>max</sub> unchanged, I<sub>eff</sub> increases', ok: true }, { t: 'both increase', why: '<span class="en">emf<sub>max</sub> = NBAω</span> مفيهاش R.' }, { t: 'both unchanged', why: 'التيار ∝ 1/R، فبيزيد.' }], sol: ['emf<sub>max</sub> = NBAω (no R)', 'I<sub>eff</sub> = 0.707 emf<sub>max</sub> / R → <b>increases</b>'] },
      { q: 'An AC current has an average of zero over a cycle, yet it heats a resistor because:', choices: [{ t: 'the heat depends on I², which is always positive', ok: true }, { t: 'the average is not really zero', why: 'المتوسط فعلًا صفر؛ لكن الحرارة ∝ I².' }, { t: 'only the positive half heats it', why: 'النصين بيسخّنوا بالظبط زي بعض.' }], sol: ['heat ∝ I² R', 'I² > 0 in both halves → <b>heat in both</b>'] },
    ]) },
  ]);

  // ===================== 3-4a · The electric transformer =====================
  P.add('ch3', 'l34a', 'The Electric Transformer', '3-4a', [
    { type: 'num', make: R => { const Vp = R.pick([220, 240, 110]), Np = R.pick([400, 500, 800, 1000, 1200]), Ns = R.pick([20, 40, 50, 100, 2000, 4000]), Vs = Vp * Ns / Np;
      return { q: `An ideal transformer has <b>${Np}</b> primary turns and <b>${Ns}</b> secondary turns, on a <b>${Vp} V</b> AC source. Find the secondary emf.`, ask: 'V<sub>s</sub> =', unit: 'V', ans: Vs,
        traps: [{ v: Vp * Np / Ns, ar: 'النسبة مقلوبة: <span class="en">V<sub>s</sub>/V<sub>p</sub> = N<sub>s</sub>/N<sub>p</sub></span>.' }],
        sol: ['V<sub>s</sub>/V<sub>p</sub> = N<sub>s</sub>/N<sub>p</sub>', `V<sub>s</sub> = ${Vp} × ${Ns}/${Np} = <b>${F(Vs)} V</b>`] }; } },
    { type: 'num', make: R => { const Vs = R.pick([6, 12, 24]), Pw = R.pick([12, 24, 36, 48]), Vp = R.pick([220, 240]), Ns = R.pick([60, 120, 240, 480]), Np = Ns * Vp / Vs;
      return { q: `An ideal transformer runs a <b>${Pw} W, ${Vs} V</b> lamp from a <b>${Vp} V</b> AC source. The secondary has <b>${Ns}</b> turns. Find the number of primary turns.`, ask: 'N<sub>p</sub> =', unit: 'turns', ans: Np,
        traps: [{ v: Ns * Vs / Vp, ar: 'ده خافض، يعني الابتدائي لفاته <strong>أكتر</strong>: <span class="en">N<sub>p</sub> = N<sub>s</sub> V<sub>p</sub>/V<sub>s</sub></span>.' }],
        sol: ['V<sub>s</sub>/V<sub>p</sub> = N<sub>s</sub>/N<sub>p</sub>', `N<sub>p</sub> = ${Ns} × ${Vp}/${Vs} = <b>${F(Np)} turns</b>`] }; } },
    { type: 'num', make: R => { const Vp = R.pick([220, 240]), Vs = R.pick([11, 12, 22, 2200, 4400]), Ip = R.pick([0.5, 1, 2, 5]), Is = Vp * Ip / Vs;
      return { q: `An ideal transformer changes <b>${Vp} V</b> to <b>${Vs} V</b>. The primary current is <b>${Ip} A</b>. Find the secondary current.`, ask: 'I<sub>s</sub> =', unit: 'A', ans: Is,
        traps: [{ v: Vs * Ip / Vp, ar: 'التيار <strong>عكس</strong> الجهد: <span class="en">I<sub>s</sub>/I<sub>p</sub> = V<sub>p</sub>/V<sub>s</sub></span>.' }],
        sol: ['ideal: V<sub>p</sub> I<sub>p</sub> = V<sub>s</sub> I<sub>s</sub>', `I<sub>s</sub> = ${Vp} × ${Ip}/${Vs} = <b>${F(Is)} A</b>`] }; } },
    { type: 'num', make: R => { const Vp = R.pick([200, 220, 240]), Vs = R.pick([400, 430, 480, 1000]), Ip = R.pick([0.5, 1, 2]), eta = R.pick([0.75, 0.8, 0.85, 0.9]), Is = eta * Vp * Ip / Vs;
      return { q: `A transformer of efficiency <b>${eta * 100}%</b> steps <b>${Vp} V</b> up to <b>${Vs} V</b>. The primary current is <b>${Ip} A</b>. Find the secondary current.`, ask: 'I<sub>s</sub> =', unit: 'A', ans: Is,
        traps: [{ v: Vp * Ip / Vs, ar: 'ده لو مثالي. اضرب في الكفاءة: <span class="en">V<sub>s</sub>I<sub>s</sub> = η V<sub>p</sub>I<sub>p</sub></span>.' }, { v: Vp * Ip / Vs / eta, ar: 'الكفاءة بتقلّل الخرج، مش بتزوّده: اضرب في η.' }],
        sol: ['η = V<sub>s</sub> I<sub>s</sub> / (V<sub>p</sub> I<sub>p</sub>)', `I<sub>s</sub> = ${eta} × ${Vp} × ${Ip}/${Vs} = <b>${F(Is)} A</b>`] }; } },
    { type: 'num', make: R => { const Vp = R.pick([150, 220, 2400]), Vs = R.pick([8, 12, 120]), Ns = R.pick([70, 100, 200]), eta = R.pick([0.8, 0.9]), Np = eta * Vp * Ns / Vs;
      return { q: `A step-down transformer of efficiency <b>${eta * 100}%</b> has V<sub>p</sub> = <b>${Vp} V</b>, V<sub>s</sub> = <b>${Vs} V</b> and <b>${Ns}</b> secondary turns. Find the number of primary turns.`, ask: 'N<sub>p</sub> =', unit: 'turns', ans: Np,
        traps: [{ v: Vp * Ns / Vs, ar: 'ده لو مثالي. مع الكفاءة: <span class="en">η = V<sub>s</sub>N<sub>p</sub>/(V<sub>p</sub>N<sub>s</sub>)</span>.' }, { v: Vp * Ns / Vs / eta, ar: 'رتّب العلاقة: <span class="en">N<sub>p</sub> = η V<sub>p</sub> N<sub>s</sub> / V<sub>s</sub></span>.' }],
        sol: ['η = V<sub>s</sub> N<sub>p</sub> / (V<sub>p</sub> N<sub>s</sub>)', `N<sub>p</sub> = ${eta} × ${Vp} × ${Ns}/${Vs} = <b>${F(Np)} turns</b>`] }; } },
    { type: 'num', make: R => { const Pp = R.pick([100, 200, 500, 1000]), eta = R.pick([0.8, 0.85, 0.9, 0.95]), Ps = eta * Pp, Vs = R.pick([12, 24, 110]), Is = Ps / Vs;
      return { q: `A transformer of efficiency <b>${eta * 100}%</b> takes <b>${Pp} W</b> from the mains. Its secondary gives <b>${Vs} V</b>. Find the secondary current.`, ask: 'I<sub>s</sub> =', unit: 'A', ans: Is,
        traps: [{ v: Pp / Vs, ar: 'القدرة الخارجة <span class="en">= η × P<sub>p</sub></span>، مش كل القدرة الداخلة.' }],
        sol: [`P<sub>s</sub> = η P<sub>p</sub> = ${eta} × ${Pp} = ${F(Ps)} W`, `I<sub>s</sub> = P<sub>s</sub>/V<sub>s</sub> = <b>${F(Is)} A</b>`] }; } },
    { type: 'num', make: R => { const Vp = R.pick([200, 220]), Np = R.pick([200, 440, 1000]), a = R.pick([[12, 0.5], [6, 1], [24, 2]]), b = R.pick([[80, 1.2], [100, 0.5], [48, 1.5]]), Ip = (a[0] * a[1] + b[0] * b[1]) / Vp;
      return { q: `An ideal transformer on <b>${Vp} V</b> has two secondaries running a device (<b>${a[0]} V, ${a[1]} A</b>) and another (<b>${b[0]} V, ${b[1]} A</b>) at the same time. Find the primary current.`, ask: 'I<sub>p</sub> =', unit: 'A', ans: Ip,
        traps: [{ v: (a[0] * a[1]) / Vp, ar: 'الجهازين شغالين مع بعض: اجمع القدرتين.' }, { v: a[1] + b[1], ar: 'التيارات متجمعش مباشرة: استخدم القدرات <span class="en">V<sub>p</sub>I<sub>p</sub> = ΣV<sub>s</sub>I<sub>s</sub></span>.' }],
        sol: ['V<sub>p</sub> I<sub>p</sub> = V<sub>s1</sub> I<sub>s1</sub> + V<sub>s2</sub> I<sub>s2</sub>', `${Vp} I<sub>p</sub> = ${F(a[0] * a[1])} + ${F(b[0] * b[1])} → I<sub>p</sub> = <b>${F(Ip)} A</b>`] }; } },
    { type: 'num', make: R => { const Pw = R.pick([1e6, 2e6, 5e6]), V = R.pick([10e3, 11e3, 20e3, 100e3]), Rr = R.pick([2, 4, 5, 10]), I = Pw / V, loss = I * I * Rr;
      return { q: `A station sends <b>${Pw / 1e6} MW</b> at <b>${V / 1e3} kV</b> along wires of total resistance <b>${Rr} Ω</b>. Find the power lost in the wires.`, ask: 'loss =', unit: 'W', ans: loss,
        traps: [{ v: V * V / Rr, ar: 'الـ ' + (V / 1e3) + ' kV مش واقعة على السلك. احسب التيار الأول <span class="en">I = P/V</span>، وبعدين <span class="en">I²R</span>.' }, { v: I * Rr, ar: 'ده هبوط الجهد <span class="en">IR</span>. الفقد في القدرة <span class="en">= I²R</span>.' }],
        sol: [`I = P/V = ${F(Pw)}/${F(V)} = ${F(I)} A`, `loss = I² R = ${F(I)}² × ${Rr} = <b>${F(loss)} W</b>`] }; } },
    { type: 'num', make: R => { const Pk = R.pick([200, 300, 400, 500]), V = R.pick([1000, 1200, 2000, 2500]), Rr = R.pick([0.2, 0.4, 0.5, 0.8]), I = Pk * 1e3 / V, loss = I * I * Rr, eff = (Pk * 1e3 - loss) / (Pk * 1e3) * 100;
      return { q: `A station sends <b>${Pk} kW</b> at <b>${V} V</b> through a line of resistance <b>${Rr} Ω</b>. Find the efficiency of transmission.`, ask: 'efficiency =', unit: '%', ans: eff,
        traps: [{ v: loss / (Pk * 1e3) * 100, ar: 'ده نسبة الفقد. الكفاءة = اللي <strong>وصل</strong> ÷ اللي اتبعت.' }],
        sol: [`I = P/V = ${F(Pk * 1e3)}/${V} = ${F(I)} A → loss = I²R = ${F(loss)} W`, `efficiency = (P − loss)/P × 100 = <b>${F(eff)}%</b>`] }; } },
    { type: 'mcq', make: R => R.pick([
      { q: 'A transformer cannot step a DC voltage up or down because:', choices: [{ t: 'the flux of a DC current is constant, so no emf is induced', ok: true }, { t: 'DC currents are too small', why: 'الحجم مش القصة؛ المهم إن الفيض مبيتغيرش.' }, { t: 'copper does not conduct DC', why: 'النحاس بيوصّل DC عادي.' }], sol: ['mutual induction needs a changing flux', 'DC → constant flux → <b>no induced emf</b> (except at switching)'] },
      { q: 'With the secondary circuit open, the primary of an ideal transformer takes almost no power because:', choices: [{ t: 'a back emf by self induction balances the source', ok: true }, { t: 'no current can exist in the primary', why: 'فيه تيار صغير جدًا، لكن الـ back emf بتوازن المصدر.' }, { t: 'the core stops conducting', why: 'القلب مش جزء من الدايرة الكهربية.' }], sol: ['open secondary → back emf in the primary ≈ source emf', 'so the primary takes <b>almost no power</b>'] },
      { q: 'The core of a transformer is made of insulated thin sheets of silicon iron mainly to:', choices: [{ t: 'reduce the eddy currents', ok: true }, { t: 'increase the eddy currents', why: 'العكس: الشرايح المعزولة بتقلّلها.' }, { t: 'increase the flux leakage', why: 'التسريب بنقلّله بلف الثانوي فوق الابتدائي.' }], sol: ['insulated thin sheets → high resistance to eddy currents', '<b>less heat</b> lost in the core'] },
      { q: 'Electric power is transmitted over long distances at very high voltage so that:', choices: [{ t: 'the current is small and the I²R loss is small', ok: true }, { t: 'the power sent is bigger', why: 'القدرة نفسها؛ اللي بيتغير هو التيار.' }, { t: 'the wires can be thicker', why: 'بالعكس: التيار الصغير يسمح بأسلاك أرفع.' }], sol: ['same P = VI → high V, small I', 'loss = I²R → <b>much smaller</b>'] },
      { q: 'In an ideal step-up transformer, compared with the primary, the secondary has:', choices: [{ t: 'more turns and a smaller current', ok: true }, { t: 'more turns and a bigger current', why: 'التيار عكس عدد اللفات.' }, { t: 'fewer turns and a smaller current', why: 'الرافع لفات ثانويه أكتر.' }], sol: ['step-up: N<sub>s</sub> > N<sub>p</sub>, V<sub>s</sub> > V<sub>p</sub>', 'I<sub>s</sub>/I<sub>p</sub> = N<sub>p</sub>/N<sub>s</sub> → <b>I<sub>s</sub> &lt; I<sub>p</sub></b>'] },
    ]) },
  ]);

  // ===================== 3-4b · The DC motor =====================
  P.add('ch3', 'l34b', 'The DC Motor', '3-4b', [
    { type: 'num', make: R => { const V = R.pick([6, 9, 12, 24]), Rr = R.pick([1, 2, 3, 4]), I = R.pick([0.5, 1, 1.5]) * V / Rr / 3, e = V - I * Rr;
      return { q: `A DC motor's coil has a resistance of <b>${Rr} Ω</b> and runs on <b>${V} V</b>. At full speed it draws <b>${F(I)} A</b>. Find the back emf.`, ask: 'emf<sub>back</sub> =', unit: 'V', ans: e,
        traps: [{ v: I * Rr, ar: 'ده الجهد على المقاومة. الـ back emf = <span class="en">V − IR</span>.' }, { v: V, ar: 'لو الـ back emf = V كان التيار يبقى صفر.' }],
        sol: ['I = (V − emf<sub>back</sub>)/R', `emf<sub>back</sub> = V − IR = ${V} − ${F(I)} × ${Rr} = <b>${F(e)} V</b>`] }; } },
    { type: 'num', make: R => { const V = R.pick([6, 12, 24, 220]), Rr = R.pick([2, 4, 5, 10]), Ij = V / Rr;
      return { q: `A DC motor with coil resistance <b>${Rr} Ω</b> on a <b>${V} V</b> supply is jammed so it cannot turn. Find the current in its coil.`, ask: 'I =', unit: 'A', ans: Ij,
        traps: [{ v: 0, ar: 'الموتور واقف بس متوصّل: التيار مش صفر، بالعكس كبير جدًا لأن مفيش emf عكسية.' }],
        sol: ['jammed → no back emf', `I = V/R = ${V}/${Rr} = <b>${F(Ij)} A</b>`] }; } },
    { type: 'num', make: R => { const V = R.pick([12, 24]), Rr = R.pick([2, 3, 4]), e = R.pick([0.5, 0.6, 0.75]) * V, run = (V - e) / Rr, jam = V / Rr, ratio = jam / run;
      return { q: `A motor (coil <b>${Rr} Ω</b>, supply <b>${V} V</b>) has a back emf of <b>${F(e)} V</b> at full speed. How many times bigger is the current if it is jammed?`, ask: 'I<sub>jammed</sub> / I<sub>running</sub> =', unit: '', ans: ratio,
        traps: [{ v: ratio * ratio, ar: 'ده نسبة الحرارة <span class="en">(I²)</span>، المطلوب نسبة التيار.' }],
        sol: [`I<sub>running</sub> = (${V} − ${F(e)})/${Rr} = ${F(run)} A · I<sub>jammed</sub> = ${V}/${Rr} = ${F(jam)} A`, `ratio = <b>${F(ratio)}</b>`] }; } },
    { type: 'num', make: R => { const c = R.pick([2, 3, 4, 6, 8, 12]);
      return { q: `A DC motor has <b>${c}</b> coils at small equal angles. How many segments must its commutator cylinder have?`, ask: 'segments =', unit: '', ans: 2 * c,
        traps: [{ v: c, ar: 'كل ملف له طرفين، يعني قطعتين لكل ملف.' }], sol: ['segments = 2 × number of coils', `= 2 × ${c} = <b>${2 * c}</b>`] }; } },
    { type: 'mcq', make: R => R.pick([
      { q: 'The torque on the coil of a DC motor is maximum when:', choices: [{ t: 'the plane of the coil is parallel to the field', ok: true }, { t: 'the plane of the coil is perpendicular to the field', why: 'ده وضع العزم صفر: الفرش على العازل.' }, { t: 'the brushes touch the insulator', why: 'ساعتها التيار صفر والعزم صفر.' }], sol: ['the couple has its biggest arm when the plane ∥ B', '<b>plane ∥ B → max torque</b>'] },
      { q: 'The split-ring commutator in a DC motor:', choices: [{ t: 'reverses the current in the coil every half turn, so the torque keeps one direction', ok: true }, { t: 'turns the battery current into AC outside', why: 'البطارية بتدّي DC، والـ commutator بيعكس التيار جوّه الملف بس.' }, { t: 'makes the current in the coil unidirectional', why: 'العكس: بيخليه يعكس جوّه الملف.' }], sol: ['the halves swap brushes when the plane ⟂ B', 'current in the coil reverses → <b>torque in one direction</b>'] },
      { q: 'If the split cylinder of a motor is replaced by two slip rings, the coil:', choices: [{ t: 'moves about half a turn and comes back', ok: true }, { t: 'turns faster', why: 'من غير عكس التيار، العزم بيعكس بعد الوضع العمودي.' }, { t: 'stops being affected by the field', why: 'القوى لسه موجودة، بس اتجاه العزم بيتغير.' }], sol: ['the current in the coil keeps one direction', 'torque reverses after ⟂ → <b>it returns</b>'] },
      { q: 'The back emf in a running DC motor:', choices: [{ t: 'opposes the battery and steadies the speed', ok: true }, { t: 'adds to the battery voltage', why: 'بقاعدة لنز، هي عكس السبب.' }, { t: 'appears only when the motor is jammed', why: 'بالعكس: لما يتزنق بتختفي.' }], sol: ['the turning coil cuts the flux → induced emf', 'Lenz → <b>opposes</b> the battery, limits the current'] },
      { q: 'The scientific base of both the DC motor and the moving-coil galvanometer is:', choices: [{ t: 'the torque on a current-carrying coil in a magnetic field', ok: true }, { t: 'electromagnetic induction', why: 'ده أساس الدينامو والمحوّل.' }, { t: 'the heating effect of current', why: 'ده أساس الأميتر الحراري.' }], sol: ['both: a current loop in a field feels a couple', '<b>torque on a current coil</b>'] },
    ]) },
  ]);
})();
