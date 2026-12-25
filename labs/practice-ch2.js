/* Practice bank · Chapter 2 (magnetic effects of the current & measuring instruments).
   μ₀ = 4π × 10⁻⁷ Wb/A·m. Numbers are drawn fresh each time; every answer is computed from the formula. */
(function () {
  'use strict';
  const P = window.ComntPractice, F = P.fmt, mu = 4 * Math.PI * 1e-7, PI = Math.PI;
  const n3 = v => +(+v).toFixed(3), deg = d => d * PI / 180;

  // ===================== 2-1a · Flux & the field of a straight wire =====================
  P.add('ch2', 'l21a', 'Magnetic Flux &amp; the Field of a Straight Wire', '2-1a', [
    { type: 'num', make: R => { const B = R.pick([0.2, 0.4, 0.5, 0.8]), A = R.pick([20, 40, 50, 100]), th = R.pick([0, 30, 60]), ph = B * A * 1e-4 * Math.cos(deg(th));
      return { q: `A flat coil of area <b>${A} cm²</b> is in a uniform field of <b>${B} T</b>. The normal to its face makes <b>${th}°</b> with the field. Find the magnetic flux through it.`, ask: 'φ<sub>m</sub> =', unit: 'Wb', ans: ph,
        traps: [{ v: B * A * Math.cos(deg(th)), ar: 'نسيت تحوّل الـ <span class="en">cm²</span> لـ <span class="en">m²</span>: اضرب في <span class="en">10⁻⁴</span>.' }, ...(th ? [{ v: B * A * 1e-4 * Math.sin(deg(th)), ar: 'الزاوية هنا بين المجال و<strong>العمودي</strong> على السطح، فبنستخدم <span class="en">cos θ</span>.' }] : [])],
        sol: [`A = ${A} cm² = ${A} × 10⁻⁴ m²`, `φ<sub>m</sub> = B A cos θ = ${B} × ${A} × 10⁻⁴ × cos ${th}°`, `φ<sub>m</sub> = <b>${F(ph)} Wb</b>`] }; } },
    { type: 'num', make: R => { const I = R.pick([2, 5, 10, 20]), d = R.pick([2, 4, 5, 10]), B = mu * I / (2 * PI * d * 1e-2);
      return { q: `A long straight wire carries <b>${I} A</b>. Find the magnetic flux density at a point <b>${d} cm</b> from it.`, ask: 'B =', unit: 'T', ans: B,
        traps: [{ v: mu * I / (2 * PI * d), ar: 'نسيت تحوّل السنتيمتر لمتر.' }, { v: mu * I / (2 * d * 1e-2), ar: 'ده قانون الملف الدائري <span class="en">μI/2r</span>. السلك المستقيم: <span class="en">B = μI / 2πd</span>.' }],
        sol: [`B = μ I / 2π d`, `B = 4π × 10⁻⁷ × ${I} / (2π × ${d} × 10⁻²) = 2 × 10⁻⁷ × ${I} / ${n3(d * 1e-2)}`, `B = <b>${F(B)} T</b>`] }; } },
    { type: 'num', make: R => { const B = R.pick([2, 4, 5, 8]) * 1e-5, d = R.pick([2, 5, 10]), I = B * 2 * PI * d * 1e-2 / mu;
      return { q: `The magnetic flux density at <b>${d} cm</b> from a long straight wire is <b>${F(B)} T</b>. Find the current in the wire.`, ask: 'I =', unit: 'A', ans: I,
        traps: [{ v: B * 2 * PI * d / mu, ar: 'نسيت تحوّل السنتيمتر لمتر.' }],
        sol: [`I = 2π d B / μ = 2π × ${d} × 10⁻² × ${F(B)} / (4π × 10⁻⁷)`, `I = <b>${n3(I)} A</b>`] }; } },
    { type: 'mcq', make: R => { const k = R.pick([2, 3, 4]), w = R.pick(['distance', 'current']);
      return { q: `For a long straight wire, you make the ${w === 'distance' ? 'distance from the wire' : 'current'} <b>${k} times</b> bigger (everything else the same). The flux density B becomes:`,
        choices: [{ t: `${k} times bigger`, ok: w === 'current' }, { t: `1/${k} of its value`, ok: w === 'distance' }, { t: `${k * k} times bigger`, why: '<span class="en">B = μI / 2πd</span>: مفيش تربيع هنا.' }, { t: `1/${k * k} of its value`, why: '<span class="en">B = μI / 2πd</span>: B بتتناسب عكسيًا مع d (مش d²).' }].map(c => c.ok || c.why ? c : Object.assign(c, { why: '<span class="en">B ∝ I</span> و <span class="en">B ∝ 1/d</span>.' })),
        sol: [`B = μ I / 2π d → B ∝ I / d`, w === 'current' ? `I × ${k} → <b>B × ${k}</b>` : `d × ${k} → <b>B ÷ ${k}</b>`] }; } },
    { type: 'mcq', make: R => { const dir = R.pick(['up', 'down']);
      return { q: `A straight wire lies in the plane of the page and carries a current <b>${dir}</b> the page. At a point to the <b>right</b> of the wire, the magnetic field is:`, choices: [{ t: dir === 'up' ? 'into the page ⊗' : 'out of the page ⊙', ok: true }, { t: dir === 'up' ? 'out of the page ⊙' : 'into the page ⊗', why: 'قاعدة اليد اليمنى: الإبهام مع التيار، والصوابع بتلف مع المجال. يمين السلك المجال <strong>' + (dir === 'up' ? 'داخل' : 'خارج') + '</strong> الورقة.' }, { t: 'to the right', why: 'خطوط المجال حوالين السلك دواير عمودية عليه، فيمين السلك المجال عمودي على الورقة.' }, { t: 'parallel to the wire', why: 'المجال بيلف <strong>حوالين</strong> السلك، مش موازي له.' }],
        sol: ['right-hand rule: thumb along I, curled fingers give B', `to the right of a current going ${dir} → <b>${dir === 'up' ? 'into ⊗' : 'out of ⊙'} the page</b>`] }; } },
    { type: 'mcq', make: () => ({ q: 'The magnetic flux through a surface is greatest when:', choices: [{ t: 'the field lines are perpendicular to the surface', ok: true }, { t: 'the field lines are parallel to the surface', why: 'لو الخطوط موازية للسطح، مفيش خطوط بتخترقه ← <span class="en">φ = 0</span>.' }, { t: 'the surface makes 45° with the field', why: '<span class="en">φ = BA cos θ</span> وأكبر قيمة لما <span class="en">θ = 0</span> (العمودي على السطح مع المجال).' }],
        sol: ['φ = B A cos θ, θ between B and the normal', 'largest when θ = 0 → B <b>perpendicular to the surface</b>'] }) },
    { type: 'num', make: R => { const ph = R.pick([2, 4, 6, 8]) * 1e-4, A = R.pick([20, 40, 50]), B = ph / (A * 1e-4);
      return { q: `A flux of <b>${F(ph)} Wb</b> passes normally through an area of <b>${A} cm²</b>. Find the flux density.`, ask: 'B =', unit: 'T', ans: B,
        traps: [{ v: ph / A, ar: 'نسيت تحوّل المساحة لـ <span class="en">m²</span>.' }, { v: ph * A * 1e-4, ar: 'ضربت بدل ما تقسم: <span class="en">B = φ / A</span>.' }],
        sol: [`B = φ<sub>m</sub> / A = ${F(ph)} / (${A} × 10⁻⁴)`, `B = <b>${n3(B)} T</b> (= Wb/m²)`] }; } },
  ]);

  // ===================== 2-1b · Two wires & the neutral point =====================
  P.add('ch2', 'l21b', 'Two Wires &amp; the Neutral Point', '2-1b', [
    { type: 'num', make: R => { const I1 = R.pick([2, 4, 6]), k = R.pick([2, 3]), I2 = I1 * k, d = R.pick([10, 20, 30, 40]), x = d * I1 / (I1 + I2);
      return { q: `Two long parallel wires <b>${d} cm</b> apart carry <b>${I1} A</b> and <b>${I2} A</b> in the <b>same</b> direction. Find the distance of the neutral point from the ${I1} A wire.`, ask: 'x =', unit: 'cm', ans: x,
        traps: [{ v: d * I2 / (I1 + I2), ar: 'نقطة التعادل بتبقى أقرب للسلك ذو التيار <strong>الأصغر</strong>: <span class="en">x / I₁ = (d − x) / I₂</span>.' }, { v: d / 2, ar: 'مش في النص إلا لو التيارين متساويين.' }],
        sol: [`same direction → the neutral point is between the wires, nearer the smaller current`, `I₁ / x = I₂ / (d − x) → ${I1} / x = ${I2} / (${d} − x)`, `x = <b>${n3(x)} cm</b> from the ${I1} A wire`] }; } },
    { type: 'num', make: R => { const I1 = R.pick([2, 3, 4]), k = R.pick([2, 3, 4]), I2 = I1 * k, d = R.pick([10, 20, 30]), x = d * I1 / (I2 - I1);
      return { q: `Two long parallel wires <b>${d} cm</b> apart carry <b>${I1} A</b> and <b>${I2} A</b> in <b>opposite</b> directions. Find the distance of the neutral point from the ${I1} A wire (it lies outside, beyond that wire).`, ask: 'x =', unit: 'cm', ans: x,
        traps: [{ v: d * I1 / (I1 + I2), ar: 'التيارين عكس بعض، فنقطة التعادل <strong>برّه</strong> السلكين، جنب الأصغر: <span class="en">I₁ / x = I₂ / (x + d)</span>.' }],
        sol: [`opposite → outside the wires, beside the smaller current`, `${I1} / x = ${I2} / (x + ${d})`, `x = <b>${n3(x)} cm</b>`] }; } },
    { type: 'num', make: R => { const I1 = R.pick([5, 10]), I2 = R.pick([5, 10, 15]), d = R.pick([10, 20]), m = d / 2 * 1e-2, B = mu * I1 / (2 * PI * m) + mu * I2 / (2 * PI * m);
      return { q: `Two long parallel wires <b>${d} cm</b> apart carry <b>${I1} A</b> and <b>${I2} A</b> in <b>opposite</b> directions. Find the flux density at the midpoint between them.`, ask: 'B =', unit: 'T', ans: B,
        traps: [{ v: Math.abs(mu * I1 / (2 * PI * m) - mu * I2 / (2 * PI * m)), ar: 'عكس بعض ← في النص بين السلكين المجالين في <strong>نفس</strong> الاتجاه، فبنجمع.' }],
        sol: [`at the midpoint, opposite currents give fields in the same direction → add`, `B = 2 × 10⁻⁷ (${I1} + ${I2}) / ${n3(m)}`, `B = <b>${F(B)} T</b>`] }; } },
    { type: 'mcq', make: R => { const same = R.pick([true, false]);
      return { q: `Two parallel wires carry currents in the <b>${same ? 'same' : 'opposite'}</b> direction${same ? 's' : 's'}, with I₁ &lt; I₂. The neutral point lies:`, choices: [{ t: 'between the wires, nearer I₁', ok: same }, { t: 'outside the wires, beside I₁', ok: !same }, { t: 'between the wires, nearer I₂', why: 'نقطة التعادل دايمًا أقرب للتيار <strong>الأصغر</strong>.' }, { t: 'outside the wires, beside I₂', why: 'نقطة التعادل دايمًا أقرب للتيار <strong>الأصغر</strong>.' }].map(c => c.ok || c.why ? c : Object.assign(c, { why: 'نفس الاتجاه ← بين السلكين. عكس بعض ← برّه السلكين. وفي الحالتين جنب الأصغر.' })),
        sol: [same ? 'same direction → the fields oppose between the wires' : 'opposite directions → the fields oppose outside the wires', 'always nearer the smaller current → <b>' + (same ? 'between, nearer I₁' : 'outside, beside I₁') + '</b>'] }; } },
    { type: 'num', make: R => { const I = R.pick([5, 10, 20]), d = R.pick([5, 10]), Be = R.pick([2, 4]) * 1e-5, x = mu * I / (2 * PI * Be) * 100;
      return { q: `A long vertical wire carrying <b>${I} A</b> is in a uniform horizontal field of <b>${F(Be)} T</b>. At what distance from the wire is the resultant field zero?`, ask: 'd =', unit: 'cm', ans: x,
        traps: [{ v: x / 100, ar: 'ده بالمتر. السؤال بالسنتيمتر.' }],
        sol: [`neutral point: μ I / 2π d = B<sub>ext</sub>`, `d = 2 × 10⁻⁷ × ${I} / ${F(Be)} = ${n3(x / 100)} m`, `d = <b>${n3(x)} cm</b>`] }; } },
  ]);

  // ===================== 2-2a · The circular coil =====================
  P.add('ch2', 'l22a', 'The Circular Coil', '2-2a', [
    { type: 'num', make: R => { const N = R.pick([10, 20, 50, 100]), I = R.pick([0.5, 1, 2, 5]), r = R.pick([5, 10, 11, 22]), B = mu * N * I / (2 * r * 1e-2);
      return { q: `A circular coil of <b>${N} turns</b> and radius <b>${r} cm</b> carries <b>${I} A</b>. Find the flux density at its centre.`, ask: 'B =', unit: 'T', ans: B,
        traps: [{ v: mu * N * I / (2 * PI * r * 1e-2), ar: 'ده قانون السلك المستقيم. الملف الدائري: <span class="en">B = μNI / 2r</span> (من غير π في المقام).' }, { v: mu * N * I / (2 * r), ar: 'نسيت تحوّل نصف القطر لمتر.' }, { v: mu * I / (2 * r * 1e-2), ar: 'نسيت عدد اللفات N.' }],
        sol: [`B = μ N I / 2r`, `B = 4π × 10⁻⁷ × ${N} × ${I} / (2 × ${r} × 10⁻²)`, `B = <b>${F(B)} T</b>`] }; } },
    { type: 'num', make: R => { const L = R.pick([4.4, 8.8, 13.2, 22]), r = R.pick([7, 14]) * 1e-2, N = L / (2 * PI * r);
      return { q: `A wire <b>${L} m</b> long is wound into a circular coil of radius <b>${r * 100} cm</b>. How many turns does it make? (π = 22/7)`, ask: 'N =', unit: 'turns', ans: L / (2 * 22 / 7 * r), tol: 0.01,
        traps: [{ v: L / (PI * r), ar: 'محيط اللفة <span class="en">2πr</span>، مش <span class="en">πr</span>.' }, { v: L / (2 * 22 / 7 * r * 100), ar: 'نسيت تحوّل نصف القطر لمتر.' }],
        sol: [`length of one turn = 2πr = 2 × (22/7) × ${n3(r)} = ${n3(2 * 22 / 7 * r)} m`, `N = L / 2πr = ${L} / ${n3(2 * 22 / 7 * r)} = <b>${n3(L / (2 * 22 / 7 * r))}</b>`] }; } },
    { type: 'mcq', make: R => { const k = R.pick([2, 3]);
      return { q: `A wire of fixed length is rewound into a circular coil with <b>${k} times</b> as many turns (same current). The flux density at the centre becomes:`, choices: [{ t: `${k * k} times bigger`, ok: true }, { t: `${k} times bigger`, why: 'N زادت ' + k + ' مرات، والطول ثابت فنصف القطر قلّ ' + k + ' مرات كمان ← <span class="en">B ∝ N/r</span> ← × ' + k * k + '.' }, { t: 'the same', why: 'الطول ثابت: <span class="en">L = N × 2πr</span>، فلما N تزيد r تقل، وB تزيد مرتين.' }, { t: `1/${k} of its value`, why: '<span class="en">B = μNI/2r</span>: N زادت وr قلت، فالاتنين بيزوّدوا B.' }],
        sol: [`L = N × 2πr fixed → N × ${k} → r ÷ ${k}`, `B ∝ N / r → × ${k} × ${k} = <b>${k * k} times bigger</b>`] }; } },
    { type: 'num', make: R => { const r = R.pick([10, 11, 14, 22]), I = R.pick([2, 3, 5, 7]), frac = R.pick([0.5, 0.25, 0.75]), B = mu * frac * I / (2 * r * 1e-2);
      return { q: `A wire bent into a <b>${frac === 0.5 ? 'semicircle' : frac === 0.25 ? 'quarter circle' : 'three-quarter circle'}</b> of radius <b>${r} cm</b> carries <b>${I} A</b>. Find the flux density at the centre of the arc.`, ask: 'B =', unit: 'T', ans: B,
        traps: [{ v: mu * I / (2 * r * 1e-2), ar: 'دي لفة كاملة. هنا جزء من لفة: <span class="en">N = ' + frac + '</span>.' }],
        sol: [`N = ${frac} turn`, `B = μ N I / 2r = 4π × 10⁻⁷ × ${frac} × ${I} / (2 × ${r} × 10⁻²)`, `B = <b>${F(B)} T</b>`] }; } },
    { type: 'mcq', make: R => { const cw = R.pick([true, false]);
      return { q: `Looking at a circular coil, the current flows <b>${cw ? 'clockwise' : 'anticlockwise'}</b>. The face you are looking at behaves as:`, choices: [{ t: 'a south pole', ok: cw }, { t: 'a north pole', ok: !cw }, { t: 'neither; a coil has no poles', why: 'الملف اللي فيه تيار بيعمل زي مغناطيس: وش شمالي ووش جنوبي.' }].map(c => c.ok || c.why ? c : Object.assign(c, { why: 'لو التيار مع عقارب الساعة ← الوش ده <strong>جنوبي</strong> (S). عكس عقارب الساعة ← <strong>شمالي</strong> (N).' })),
        sol: ['clockwise → S face · anticlockwise → N face', `${cw ? 'clockwise' : 'anticlockwise'} → <b>${cw ? 'south' : 'north'} pole</b>`] }; } },
    { type: 'num', make: R => { const B = R.pick([2, 4, 6.28]) * 1e-4, r = R.pick([5, 10]), I = R.pick([1, 2, 5]), N = B * 2 * r * 1e-2 / (mu * I);
      return { q: `A circular coil of radius <b>${r} cm</b> carries <b>${I} A</b>, and the flux density at its centre is <b>${F(B)} T</b>. Find the number of turns.`, ask: 'N =', unit: 'turns', ans: N,
        traps: [{ v: B * 2 * r / (mu * I), ar: 'نسيت تحوّل نصف القطر لمتر.' }],
        sol: [`N = 2 r B / μ I = 2 × ${r} × 10⁻² × ${F(B)} / (4π × 10⁻⁷ × ${I})`, `N = <b>${n3(N)}</b>`] }; } },
  ]);

  // ===================== 2-2b · The solenoid =====================
  P.add('ch2', 'l22b', 'The Solenoid', '2-2b', [
    { type: 'num', make: R => { const N = R.pick([200, 400, 500, 1000]), L = R.pick([20, 25, 40, 50]), I = R.pick([0.5, 1, 2, 4]), B = mu * N / (L * 1e-2) * I;
      return { q: `A solenoid <b>${L} cm</b> long has <b>${N} turns</b> and carries <b>${I} A</b>. Find the flux density at a point on its axis inside it.`, ask: 'B =', unit: 'T', ans: B,
        traps: [{ v: mu * N / L * I, ar: 'نسيت تحوّل الطول لمتر.' }, { v: mu * N * I / (2 * L * 1e-2), ar: 'ده قانون الملف الدائري. الملف الحلزوني: <span class="en">B = μ n I</span> و <span class="en">n = N / L</span>.' }],
        sol: [`n = N / L = ${N} / ${n3(L * 1e-2)} = ${n3(N / (L * 1e-2))} turns/m`, `B = μ n I = 4π × 10⁻⁷ × ${n3(N / (L * 1e-2))} × ${I}`, `B = <b>${F(B)} T</b>`] }; } },
    { type: 'num', make: R => { const d = R.pick([0.5, 1, 2]), I = R.pick([1, 2, 5]), n = 1 / (d * 1e-3), B = mu * n * I;
      return { q: `A solenoid is wound with turns touching each other from a wire of diameter <b>${d} mm</b> and carries <b>${I} A</b>. Find the flux density inside it.`, ask: 'B =', unit: 'T', ans: B,
        traps: [{ v: mu * (1 / d) * I, ar: 'نسيت تحوّل القطر لمتر. اللفات متلاصقة ← <span class="en">n = 1 / قطر السلك</span>.' }],
        sol: [`turns touching → n = 1 / (wire diameter) = 1 / (${d} × 10⁻³) = ${n3(n)} turns/m`, `B = μ n I = 4π × 10⁻⁷ × ${n3(n)} × ${I} = <b>${F(B)} T</b>`] }; } },
    { type: 'mcq', make: R => { const what = R.pick(['cut', 'stretch']);
      return what === 'cut'
        ? { q: 'A long solenoid is cut into two equal halves; each half carries the same current as before. The flux density inside each half:', choices: [{ t: 'stays the same', ok: true }, { t: 'is halved', why: 'N نصت والطول نص، فعدد اللفات لكل متر <span class="en">n</span> زي ما هو ← B ثابتة.' }, { t: 'doubles', why: '<span class="en">B = μ n I</span>، و n ما اتغيرتش.' }], sol: ['N ÷ 2 and L ÷ 2 → n = N / L unchanged', 'B = μ n I → <b>the same</b>'] }
        : { q: 'A solenoid is stretched to twice its length (same number of turns, same current). The flux density inside it:', choices: [{ t: 'is halved', ok: true }, { t: 'stays the same', why: 'نفس N على ضعف الطول ← n بقت النص ← B النص.' }, { t: 'doubles', why: '<span class="en">n = N/L</span>: الطول زاد فـ n قلت.' }], sol: ['same N, L × 2 → n ÷ 2', 'B = μ n I → <b>halved</b>'] }; } },
    { type: 'mcq', make: () => ({ q: 'Putting a soft iron core inside a current-carrying solenoid:', choices: [{ t: 'increases the flux density, because iron has a much higher permeability', ok: true }, { t: 'decreases the flux density, because iron blocks the field', why: 'العكس: الحديد بيركّز خطوط المجال (نفاذيته كبيرة)، فـ B تزيد.' }, { t: 'has no effect on the field', why: '<span class="en">B = μ n I</span>، والحديد بيكبّر μ جامد.' }],
        sol: ['B = μ n I, and μ of iron ≫ μ of air', 'the core <b>increases B</b> a lot (an electromagnet)'] }) },
    { type: 'num', make: R => { const B = R.pick([2, 4, 6.28, 8]) * 1e-3, I = R.pick([1, 2, 5]), n = B / (mu * I);
      return { q: `The flux density inside a solenoid carrying <b>${I} A</b> is <b>${F(B)} T</b>. Find the number of turns per metre.`, ask: 'n =', unit: 'turns/m', ans: n,
        traps: [{ v: B / mu, ar: 'نسيت تقسم على التيار.' }],
        sol: [`n = B / μ I = ${F(B)} / (4π × 10⁻⁷ × ${I})`, `n = <b>${n3(n)} turns/m</b>`] }; } },
  ]);

  // ===================== 2-3a · Force on a wire & between wires =====================
  P.add('ch2', 'l23a', 'Magnetic Force on a Wire &amp; Between Wires', '2-3a', [
    { type: 'num', make: R => { const B = R.pick([0.2, 0.4, 0.5, 0.8]), I = R.pick([2, 5, 10]), L = R.pick([10, 20, 50]), th = R.pick([90, 30, 60]), Fm = B * I * L * 1e-2 * Math.sin(deg(th));
      return { q: `A wire <b>${L} cm</b> long carries <b>${I} A</b> in a uniform field of <b>${B} T</b>, at <b>${th}°</b> to the field. Find the force on it.`, ask: 'F =', unit: 'N', ans: Fm,
        traps: [{ v: B * I * L * Math.sin(deg(th)), ar: 'نسيت تحوّل الطول لمتر.' }, ...(th !== 90 ? [{ v: B * I * L * 1e-2 * Math.cos(deg(th)), ar: 'القوة بـ <span class="en">sin θ</span> (θ بين السلك والمجال): لما السلك موازي للمجال القوة صفر.' }] : [])],
        sol: [`F = B I ℓ sin θ = ${B} × ${I} × ${n3(L * 1e-2)} × sin ${th}°`, `F = <b>${n3(Fm)} N</b>`] }; } },
    { type: 'mcq', make: () => ({ q: 'A current-carrying wire placed <b>parallel</b> to a uniform magnetic field feels a force that is:', choices: [{ t: 'zero', ok: true }, { t: 'maximum', why: 'أكبر قوة لما السلك <strong>عمودي</strong> على المجال (<span class="en">sin 90° = 1</span>).' }, { t: 'half the maximum', why: '<span class="en">F = BIℓ sin θ</span> و <span class="en">sin 0° = 0</span>.' }],
        sol: ['F = B I ℓ sin θ with θ = 0°', 'sin 0° = 0 → <b>F = 0</b>'] }) },
    { type: 'num', make: R => { const I1 = R.pick([2, 5, 10]), I2 = R.pick([2, 4, 5, 10]), d = R.pick([2, 5, 10]), f = mu * I1 * I2 / (2 * PI * d * 1e-2);
      return { q: `Two long parallel wires <b>${d} cm</b> apart carry <b>${I1} A</b> and <b>${I2} A</b>. Find the force per metre between them.`, ask: 'F / ℓ =', unit: 'N/m', ans: f,
        traps: [{ v: mu * I1 * I2 / (2 * PI * d), ar: 'نسيت تحوّل المسافة لمتر.' }, { v: mu * I1 / (2 * PI * d * 1e-2), ar: 'ده المجال B بتاع سلك واحد. القوة لكل متر = <span class="en">B × I₂</span>.' }],
        sol: [`F / ℓ = μ I₁ I₂ / 2π d = 2 × 10⁻⁷ × ${I1} × ${I2} / ${n3(d * 1e-2)}`, `F / ℓ = <b>${F(f)} N/m</b>`] }; } },
    { type: 'mcq', make: R => { const same = R.pick([true, false]);
      return { q: `Two parallel wires carry currents in <b>${same ? 'the same direction' : 'opposite directions'}</b>. They:`, choices: [{ t: 'attract each other', ok: same }, { t: 'repel each other', ok: !same }, { t: 'feel no force', why: 'كل سلك في مجال التاني، فبيحصل قوة.' }].map(c => c.ok || c.why ? c : Object.assign(c, { why: 'نفس الاتجاه ← <strong>تجاذب</strong>. عكس بعض ← <strong>تنافر</strong>.' })),
        sol: [`${same ? 'same' : 'opposite'} directions → <b>${same ? 'attract' : 'repel'}</b>`] }; } },
    { type: 'num', make: R => { const m = R.pick([5, 10, 20]), L = R.pick([10, 20, 50]), B = R.pick([0.2, 0.5, 1]), I = m * 1e-3 * 9.8 / (B * L * 1e-2);
      return { q: `A horizontal wire <b>${L} cm</b> long and of mass <b>${m} g</b> hangs in a horizontal field of <b>${B} T</b>, perpendicular to it. What current makes the magnetic force just balance its weight? (g = 9.8 m/s²)`, ask: 'I =', unit: 'A', ans: I,
        traps: [{ v: m * 9.8 / (B * L * 1e-2), ar: 'نسيت تحوّل الجرامات لكيلوجرام.' }, { v: m * 1e-3 * 9.8 / (B * L), ar: 'نسيت تحوّل الطول لمتر.' }],
        sol: [`B I ℓ = m g`, `I = m g / B ℓ = ${m} × 10⁻³ × 9.8 / (${B} × ${n3(L * 1e-2)})`, `I = <b>${n3(I)} A</b>`] }; } },
    { type: 'mcq', make: () => ({ q: 'Fleming\'s left-hand rule: the forefinger points along the field and the middle finger along the current. The thumb gives:', choices: [{ t: 'the direction of the force (motion)', ok: true }, { t: 'the direction of the field', why: 'السبابة هي اللي مع المجال.' }, { t: 'the direction of the current', why: 'الوسطى هي اللي مع التيار.' }],
        sol: ['forefinger → field · middle finger → current', 'thumb → <b>force / motion</b>'] }) },
  ]);

  // ===================== 2-3b · Torque & the dipole moment =====================
  P.add('ch2', 'l23b', 'Torque on a Coil &amp; the Dipole Moment', '2-3b', [
    { type: 'num', make: R => { const B = R.pick([0.1, 0.2, 0.5]), I = R.pick([1, 2, 5]), a = R.pick([5, 10, 20]), N = R.pick([10, 50, 100]), th = R.pick([90, 30, 60]), A = (a * 1e-2) ** 2, t = B * I * A * N * Math.sin(deg(th));
      return { q: `A square coil of side <b>${a} cm</b> and <b>${N} turns</b> carries <b>${I} A</b> in a field of <b>${B} T</b>. The normal to its face makes <b>${th}°</b> with the field. Find the torque on it.`, ask: 'τ =', unit: 'N·m', ans: t,
        traps: [{ v: B * I * a * a * N * Math.sin(deg(th)), ar: 'نسيت تحوّل المساحة: <span class="en">(' + a + ' × 10⁻²)² m²</span>.' }, { v: B * I * A * Math.sin(deg(th)), ar: 'نسيت عدد اللفات N.' }],
        sol: [`A = (${n3(a * 1e-2)})² = ${F(A)} m²`, `τ = B I A N sin θ = ${B} × ${I} × ${F(A)} × ${N} × sin ${th}°`, `τ = <b>${F(t)} N·m</b>`] }; } },
    { type: 'num', make: R => { const I = R.pick([0.5, 1, 2]), r = R.pick([7, 14]), N = R.pick([50, 100, 200]), A = PI * (r * 1e-2) ** 2, md = I * A * N;
      return { q: `A circular coil of radius <b>${r} cm</b> and <b>${N} turns</b> carries <b>${I} A</b>. Find its magnetic dipole moment.`, ask: 'm<sub>d</sub> =', unit: 'A·m²', ans: md,
        traps: [{ v: I * PI * r * r * N, ar: 'نسيت تحوّل نصف القطر لمتر.' }, { v: I * 2 * PI * r * 1e-2 * N, ar: 'ده المحيط. عزم ثنائي القطب بالمساحة: <span class="en">A = πr²</span>.' }],
        sol: [`A = π r² = π × (${n3(r * 1e-2)})² = ${F(A)} m²`, `m<sub>d</sub> = I A N = ${I} × ${F(A)} × ${N} = <b>${F(md)} A·m²</b>`] }; } },
    { type: 'mcq', make: () => ({ q: 'The torque on a current-carrying coil in a uniform field is greatest when:', choices: [{ t: 'the plane of the coil is parallel to the field', ok: true }, { t: 'the plane of the coil is perpendicular to the field', why: 'لما مستوى الملف عمودي على المجال، العمودي على الملف موازي للمجال ← <span class="en">sin 0 = 0</span> ← العزم صفر.' }, { t: 'the coil makes 45° with the field', why: 'أكبر عزم لما <span class="en">sin θ = 1</span>، يعني مستوى الملف موازي للمجال.' }],
        sol: ['τ = B I A N sin θ, θ between B and the normal', 'largest at θ = 90° → the coil\'s plane is <b>parallel to the field</b>'] }) },
    { type: 'num', make: R => { const md = R.pick([0.02, 0.05, 0.1, 0.2]), B = R.pick([0.2, 0.5, 1]), t = md * B;
      return { q: `A coil of dipole moment <b>${md} A·m²</b> is placed with its plane parallel to a field of <b>${B} T</b>. Find the torque on it.`, ask: 'τ =', unit: 'N·m', ans: t,
        sol: [`plane parallel to B → θ (normal, B) = 90°`, `τ = m<sub>d</sub> B sin 90° = ${md} × ${B} = <b>${n3(t)} N·m</b>`] }; } },
    { type: 'mcq', make: R => { const k = R.pick([2, 3]);
      return { q: `A wire of fixed length makes a circular coil of 1 turn. It is rewound into a coil of <b>${k} turns</b> (same current, same field, plane parallel to the field). The maximum torque becomes:`, choices: [{ t: `1/${k} of its value`, ok: true }, { t: `${k} times bigger`, why: 'N زادت ' + k + '، لكن r قلت ' + k + ' فالمساحة قلت ' + k * k + ' ← <span class="en">A N</span> = 1/' + k + '.' }, { t: 'the same', why: 'المساحة بتقل بالمربع، والعدد بيزيد بس مرة واحدة.' }, { t: `${k * k} times bigger`, why: 'ده الملف الدائري (المجال في المركز). العزم بيعتمد على <span class="en">A N</span>.' }],
        sol: [`N × ${k} → r ÷ ${k} → A ÷ ${k * k}`, `τ ∝ A N → (1/${k * k}) × ${k} = <b>1/${k}</b>`] }; } },
  ]);

  // ===================== 2-4a · The galvanometer & the ammeter =====================
  P.add('ch2', 'l24a', 'The Galvanometer &amp; the Ammeter', '2-4a', [
    { type: 'num', make: R => { const Rg = R.pick([20, 50, 100]), Ig = R.pick([1, 2, 5, 10]) * 1e-3, I = R.pick([1, 2, 5]), Rs = Ig * Rg / (I - Ig);
      return { q: `A galvanometer of resistance <b>${Rg} Ω</b> gives full-scale deflection at <b>${F(Ig * 1e3)} mA</b>. Find the shunt resistance that turns it into an ammeter reading up to <b>${I} A</b>.`, ask: 'R<sub>s</sub> =', unit: 'Ω', ans: Rs,
        traps: [{ v: Ig * Rg / I, ar: 'التيار في المجزئ = <span class="en">I − I<sub>g</sub></span>، مش I كله.' }, { v: Ig * 1e3 * Rg / (I - Ig * 1e3), ar: 'نسيت تحوّل الـ <span class="en">mA</span> لـ <span class="en">A</span>.' }],
        sol: [`V<sub>g</sub> = V<sub>s</sub> → I<sub>g</sub> R<sub>g</sub> = (I − I<sub>g</sub>) R<sub>s</sub>`, `R<sub>s</sub> = ${F(Ig)} × ${Rg} / (${I} − ${F(Ig)})`, `R<sub>s</sub> = <b>${F(Rs)} Ω</b>`] }; } },
    { type: 'num', make: R => { const Rg = R.pick([45, 90, 99, 180]), k = R.pick([10, 100]), Rs = Rg / (k - 1);
      return { q: `What shunt resistance makes a galvanometer of <b>${Rg} Ω</b> able to measure <b>${k} times</b> its full-scale current?`, ask: 'R<sub>s</sub> =', unit: 'Ω', ans: Rs,
        traps: [{ v: Rg / k, ar: 'المجزئ بياخد <span class="en">(n − 1)</span> من التيار، فـ <span class="en">R<sub>s</sub> = R<sub>g</sub> / (n − 1)</span>.' }],
        sol: [`I = ${k} I<sub>g</sub> → R<sub>s</sub> = R<sub>g</sub> / (n − 1)`, `R<sub>s</sub> = ${Rg} / ${k - 1} = <b>${n3(Rs)} Ω</b>`] }; } },
    { type: 'num', make: R => { const Rg = R.pick([50, 100]), Rs = R.pick([0.5, 1, 2]), Ig = R.pick([5, 10]) * 1e-3, I = Ig * (Rg + Rs) / Rs;
      return { q: `A galvanometer (<b>${Rg} Ω</b>, full scale <b>${F(Ig * 1e3)} mA</b>) has a <b>${Rs} Ω</b> shunt. What is the full-scale reading of the ammeter?`, ask: 'I =', unit: 'A', ans: I,
        traps: [{ v: Ig * Rg / Rs, ar: 'ده تيار المجزئ بس. القراءة الكلية = <span class="en">I<sub>g</sub> + I<sub>s</sub></span>.' }],
        sol: [`V<sub>g</sub> = ${F(Ig)} × ${Rg} = ${n3(Ig * Rg)} V → I<sub>s</sub> = ${n3(Ig * Rg)} / ${Rs} = ${n3(Ig * Rg / Rs)} A`, `I = I<sub>g</sub> + I<sub>s</sub> = <b>${n3(I)} A</b>`] }; } },
    { type: 'mcq', make: () => ({ q: 'The shunt of an ammeter is connected:', choices: [{ t: 'in parallel with the galvanometer, and it has a small resistance', ok: true }, { t: 'in series with the galvanometer, and it has a large resistance', why: 'ده مضاعف الجهد بتاع الفولتميتر. المجزئ <strong>توازي</strong> وصغير، عشان ياخد معظم التيار.' }, { t: 'in parallel with the galvanometer, and it has a large resistance', why: 'لو كبيرة مش هتاخد تيار كتير. المجزئ صغير عشان معظم التيار يعدّي فيه.' }],
        sol: ['shunt → parallel, small R → it carries most of the current', 'so the galvanometer gets only I<sub>g</sub>'] }) },
    { type: 'num', make: R => { const Rg = R.pick([40, 50, 90]), Rs = R.pick([5, 10]), Ra = par(Rg, Rs);
      return { q: `A galvanometer of <b>${Rg} Ω</b> with a shunt of <b>${Rs} Ω</b>. Find the resistance of the ammeter.`, ask: 'R<sub>A</sub> =', unit: 'Ω', ans: Ra,
        traps: [{ v: Rg + Rs, ar: 'المجزئ <strong>توازي</strong> مع الجلفانومتر، مش توالي.' }],
        sol: [`R<sub>A</sub> = R<sub>g</sub> R<sub>s</sub> / (R<sub>g</sub> + R<sub>s</sub>) = ${Rg} × ${Rs} / ${Rg + Rs}`, `R<sub>A</sub> = <b>${n3(Ra)} Ω</b>`, 'ar:مقاومة الأميتر صغيرة جدًا، عشان ميأثرش على التيار اللي بيقيسه.'] }; } },
    { type: 'mcq', make: () => ({ q: 'The sensitivity of a galvanometer is:', choices: [{ t: 'the deflection per unit current', ok: true }, { t: 'the current per unit deflection', why: 'ده المقلوب. الحساسية = زاوية الانحراف لكل وحدة تيار: كل ما تكبر، الجهاز يحس بتيار أصغر.' }, { t: 'its full-scale current', why: 'الحساسية = <span class="en">θ / I</span>.' }],
        sol: ['sensitivity = θ / I (deflection per unit current)'] }) },
  ]);

  // ===================== 2-4b · The voltmeter & the ohmmeter =====================
  P.add('ch2', 'l24b', 'The Voltmeter &amp; the Ohmmeter', '2-4b', [
    { type: 'num', make: R => { const Rg = R.pick([20, 50, 100]), Ig = R.pick([1, 2, 5]) * 1e-3, V = R.pick([5, 10, 20, 50]), Rm = V / Ig - Rg;
      return { q: `A galvanometer of <b>${Rg} Ω</b> gives full-scale deflection at <b>${F(Ig * 1e3)} mA</b>. Find the multiplier that turns it into a voltmeter reading up to <b>${V} V</b>.`, ask: 'R<sub>m</sub> =', unit: 'Ω', ans: Rm,
        traps: [{ v: V / Ig, ar: 'ده المقاومة <strong>الكلية</strong> للفولتميتر. المضاعف = <span class="en">V/I<sub>g</sub> − R<sub>g</sub></span>.' }, { v: V / (Ig * 1e3) - Rg, ar: 'نسيت تحوّل الـ <span class="en">mA</span> لـ <span class="en">A</span>.' }],
        sol: [`V = I<sub>g</sub> (R<sub>g</sub> + R<sub>m</sub>)`, `R<sub>m</sub> = V / I<sub>g</sub> − R<sub>g</sub> = ${V} / ${F(Ig)} − ${Rg}`, `R<sub>m</sub> = <b>${F(Rm)} Ω</b>`] }; } },
    { type: 'num', make: R => { const Rg = R.pick([50, 100, 200]), k = R.pick([5, 10, 20]), Rm = Rg * (k - 1);
      return { q: `What multiplier lets a galvanometer of <b>${Rg} Ω</b> measure <b>${k} times</b> the voltage it measured alone?`, ask: 'R<sub>m</sub> =', unit: 'Ω', ans: Rm,
        traps: [{ v: Rg * k, ar: 'المضاعف = <span class="en">R<sub>g</sub> (n − 1)</span>، لأن الجلفانومتر نفسه بياخد جزء من الجهد.' }],
        sol: [`V = n V<sub>g</sub> → R<sub>m</sub> = R<sub>g</sub> (n − 1)`, `R<sub>m</sub> = ${Rg} × ${k - 1} = <b>${Rm} Ω</b>`] }; } },
    { type: 'mcq', make: () => ({ q: 'The multiplier of a voltmeter is connected:', choices: [{ t: 'in series with the galvanometer, and it has a large resistance', ok: true }, { t: 'in parallel with the galvanometer, and it has a small resistance', why: 'ده المجزئ بتاع الأميتر. المضاعف <strong>توالي</strong> وكبير، عشان ياخد معظم الجهد.' }, { t: 'in series with the galvanometer, and it has a small resistance', why: 'لازم يبقى كبير عشان الفولتميتر ميسحبش تيار من الدايرة.' }],
        sol: ['multiplier → series, large R → it takes most of the voltage', 'a voltmeter must have a large resistance'] }) },
    { type: 'num', make: R => { const VB = R.pick([1.5, 3, 6]), Ig = R.pick([1, 2, 5]) * 1e-3, R0 = VB / Ig, frac = R.pick([0.5, 0.25, 0.75]), Rx = R0 * (1 / frac - 1);
      return { q: `An ohmmeter has a <b>${VB} V</b> cell and full-scale current <b>${F(Ig * 1e3)} mA</b>. With an unknown resistor between its terminals, the pointer is at <b>${frac === 0.5 ? 'half' : frac === 0.25 ? 'a quarter of' : 'three-quarters of'}</b> the full scale. Find the unknown resistance.`, ask: 'R<sub>x</sub> =', unit: 'Ω', ans: Rx,
        traps: [{ v: R0, ar: 'ده مقاومة الأوميتر الداخلية <span class="en">R′ = V<sub>B</sub> / I<sub>g</sub></span>. لسه فاضل تجيب R<sub>x</sub>.' }],
        sol: [`R′ = V<sub>B</sub> / I<sub>g</sub> = ${VB} / ${F(Ig)} = ${n3(R0)} Ω`, `I = ${frac} I<sub>g</sub> → V<sub>B</sub> / (R′ + R<sub>x</sub>) = ${frac} V<sub>B</sub> / R′`, `R<sub>x</sub> = R′ (1/${frac} − 1) = <b>${n3(Rx)} Ω</b>`, 'ar:عند نص التدريج: <span class="en">R<sub>x</sub> = R′</span>.'] }; } },
    { type: 'mcq', make: () => ({ q: 'The scale of an ohmmeter is:', choices: [{ t: 'reversed (zero at full deflection) and not uniform', ok: true }, { t: 'uniform, with zero on the left', why: 'الصفر عند أقصى انحراف (يمين)، لأن <span class="en">R<sub>x</sub> = 0</span> بيدي أكبر تيار. والتدريج مش منتظم لأن <span class="en">I = V/(R′ + R<sub>x</sub>)</span>.' }, { t: 'reversed and uniform', why: 'مقلوب أيوه، لكن مش منتظم: التيار مش بيتناسب طرديًا مع R<sub>x</sub>.' }],
        sol: ['R<sub>x</sub> = 0 → biggest current → full deflection → zero on the right (reversed)', 'I = V<sub>B</sub> / (R′ + R<sub>x</sub>) is not linear in R<sub>x</sub> → <b>not uniform</b>'] }) },
    { type: 'num', make: R => { const Rg = R.pick([50, 100]), Ig = R.pick([1, 5]) * 1e-3, V = R.pick([10, 20]), Rv = V / Ig;
      return { q: `A voltmeter made from a galvanometer (full scale <b>${F(Ig * 1e3)} mA</b>, <b>${Rg} Ω</b>) reads up to <b>${V} V</b>. Find the total resistance of the voltmeter.`, ask: 'R<sub>V</sub> =', unit: 'Ω', ans: Rv,
        traps: [{ v: Rv - Rg, ar: 'ده المضاعف بس. مقاومة الفولتميتر الكلية = <span class="en">R<sub>g</sub> + R<sub>m</sub></span>.' }],
        sol: [`R<sub>V</sub> = V / I<sub>g</sub> = ${V} / ${F(Ig)}`, `R<sub>V</sub> = <b>${F(Rv)} Ω</b>`] }; } },
  ]);

  function par(a, b) { return a * b / (a + b); }
})();
