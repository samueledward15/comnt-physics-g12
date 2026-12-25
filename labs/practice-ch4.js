/* Practice bank · Chapter 4 (alternating current circuits).
   Numbers are drawn fresh each time; every answer is computed from the formula. */
(function () {
  'use strict';
  const P = window.ComntPractice, F = P.fmt;

  // ===================== 4-1a · AC, the hot-wire ammeter & a resistor =====================
  P.add('ch4', 'l41a', 'AC, the Hot-Wire Ammeter &amp; a Resistor', '4-1a', [
    { type: 'num', make: R => { const I1 = R.pick([1, 2]), d1 = R.pick([4, 5, 6, 8, 10]), I2 = R.pick([3, 4, 5]) * I1 / 2 + I1, d2 = d1 * (I2 / I1) ** 2;
      return { q: `A current of <b>${I1} A</b> deflects the pointer of a hot-wire ammeter by <b>${d1}°</b>. What deflection does <b>${F(I2)} A</b> give?`, ask: 'θ =', unit: '°', ans: d2,
        traps: [{ v: d1 * I2 / I1, ar: 'الانحراف في الأميتر الحراري <span class="en">∝ I²</span> مش ∝ I.' }],
        sol: ['heat ∝ I² → θ ∝ I²', `θ = ${d1} × (${F(I2)}/${I1})² = <b>${F(d2)}°</b>`] }; } },
    { type: 'num', make: R => { const I1 = R.pick([1, 2, 3]), d1 = R.pick([3, 5, 6]), k = R.pick([4, 9, 16]), d2 = d1 * k, I2 = I1 * Math.sqrt(k);
      return { q: `A hot-wire ammeter deflects <b>${d1} divisions</b> for <b>${I1} A</b>. What current deflects it <b>${d2} divisions</b>?`, ask: 'I =', unit: 'A', ans: I2,
        traps: [{ v: I1 * k, ar: 'الانحراف اتضرب في ' + k + '، يعني التيار اتضرب في <span class="en">√' + k + '</span> بس.' }],
        sol: [`θ ∝ I² → ${d2}/${d1} = (I/${I1})²`, `I = ${I1} × √${k} = <b>${F(I2)} A</b>`] }; } },
    { type: 'num', make: R => { const V = R.pick([110, 220, 240]), Rr = R.pick([20, 44, 55, 100]), I = V / Rr;
      return { q: `A non-inductive resistor of <b>${Rr} Ω</b> is connected to a <b>${V} V</b> (effective) AC source. What does a hot-wire ammeter in series read?`, ask: 'I =', unit: 'A', ans: I,
        traps: [{ v: I * Math.SQRT2, ar: 'الأميتر الحراري بيقرا القيمة <strong>الفعّالة</strong>، مش العظمى.' }],
        sol: ['the hot-wire ammeter reads the effective value', `I<sub>eff</sub> = V<sub>eff</sub>/R = ${V}/${Rr} = <b>${F(I)} A</b>`] }; } },
    { type: 'mcq', make: R => R.pick([
      { q: 'The scale of the hot-wire ammeter is not uniform because:', choices: [{ t: 'the heat produced is proportional to the square of the current', ok: true }, { t: 'the wire is made of platinum-iridium', why: 'المادة سببها إنها بتتمدد كويس، مش شكل التدريج.' }, { t: 'the spring is not linear', why: 'السبب هو إن الحرارة ∝ I².' }], sol: ['heat ∝ I² → deflection ∝ I²', 'divisions <b>widen</b> as the current grows'] },
      { q: 'The pointer of a hot-wire ammeter settles at a reading when:', choices: [{ t: 'the heat produced in the wire equals the heat it loses in the same time', ok: true }, { t: 'the magnetic torque equals the torque of the springs', why: 'ده شرط الملف المتحرك.' }, { t: 'the current becomes zero', why: 'التيار ماشي؛ الحرارة هي اللي استقرت.' }], sol: ['steady temperature → no more expansion', '<b>heat produced = heat lost</b>'] },
      { q: 'With no current, the room warms above the calibration temperature. The pointer of an uncompensated hot-wire ammeter:', choices: [{ t: 'shows a value above zero', ok: true }, { t: 'goes before the zero mark', why: 'ده لما الجو يبرد.' }, { t: 'stays at zero', why: 'السلك بيتمدد من حرارة الجو كمان.' }], sol: ['the wire expands with the room temperature', 'it loosens → the pointer shows <b>a value above zero</b>'] },
      { q: 'To remove the zero error of the hot-wire ammeter, the wire is stretched on a plate whose expansion coefficient is:', choices: [{ t: 'equal to that of the wire', ok: true }, { t: 'greater than that of the wire', why: 'ساعتها المؤشر يروح قبل الصفر مع الحرارة.' }, { t: 'zero', why: 'لازم اللوح يتمدد زي السلك بالظبط.' }], sol: ['plate and wire expand together', 'no change of tension → <b>no zero error</b>'] },
      { q: 'A moving-coil ammeter is not suitable for measuring AC because:', choices: [{ t: 'the torque reverses every half cycle and the coil\'s inertia stops it following', ok: true }, { t: 'AC has no magnetic effect', why: 'ليه تأثير مغناطيسي بس اتجاهه بيتغير بسرعة.' }, { t: 'its scale is non-uniform', why: 'تدريجه منتظم.' }], sol: ['the field of AC reverses 2f times a second', 'inertia → the coil <b>can\'t respond</b>'] },
      { q: 'In a non-inductive resistor on an AC source, the current and the voltage:', choices: [{ t: 'are in phase', ok: true }, { t: 'differ by 90°', why: 'ده في الملف أو المكثف.' }, { t: 'differ by 180°', why: 'بيكبروا ويصفّروا مع بعض.' }], sol: ['I = V/R at every instant', 'same angle ωt → <b>in phase</b>'] },
      { q: 'The hot-wire ammeter is connected in the circuit:', choices: [{ t: 'in series', ok: true }, { t: 'in parallel', why: 'أي أميتر بيتوصل على التوالي عشان التيار يعدّي فيه.' }, { t: 'across the source only', why: 'لازم التيار المطلوب يعدّي فيه.' }], sol: ['the current to be measured must pass through it', '<b>in series</b>'] },
    ]) },
  ]);

  // ===================== 4-1b · The inductor in an AC circuit =====================
  P.add('ch4', 'l41b', 'The Inductor in an AC Circuit', '4-1b', [
    { type: 'num', make: R => { const f = R.pick([50, 60, 100]), L = R.pick([0.05, 0.1, 0.2, 0.35, 0.7]), X = 2 * Math.PI * f * L;
      return { q: `Find the inductive reactance of a pure coil of <b>${L} H</b> on a <b>${f} Hz</b> AC source.`, ask: 'X<sub>L</sub> =', unit: 'Ω', ans: X,
        traps: [{ v: f * L, ar: 'نسيت <span class="en">2π</span>: <span class="en">X<sub>L</sub> = 2πfL</span>.' }, { v: 1 / (2 * Math.PI * f * L), ar: 'دي صيغة المكثف. للملف <span class="en">X<sub>L</sub> = 2πfL</span>.' }],
        sol: ['X<sub>L</sub> = 2πfL', `= 2π × ${f} × ${L} = <b>${F(X)} Ω</b>`] }; } },
    { type: 'num', make: R => { const V = R.pick([100, 200, 220]), f = R.pick([50, 60]), L = R.pick([0.2, 0.5, 0.7, 1]), X = 2 * Math.PI * f * L, I = V / X;
      return { q: `A pure coil of <b>${L} H</b> is connected to a <b>${V} V, ${f} Hz</b> source. Find the current.`, ask: 'I =', unit: 'A', ans: I,
        traps: [{ v: V / (f * L), ar: 'المفاعلة <span class="en">= 2πfL</span> مش fL.' }],
        sol: [`X<sub>L</sub> = 2π × ${f} × ${L} = ${F(X)} Ω`, `I = V/X<sub>L</sub> = ${V}/${F(X)} = <b>${F(I)} A</b>`] }; } },
    { type: 'num', make: R => { const X = R.pick([20, 31.4, 62.8, 100]), f = R.pick([50, 100]), L = X / (2 * Math.PI * f);
      return { q: `A pure coil has an inductive reactance of <b>${X} Ω</b> at <b>${f} Hz</b>. Find its inductance.`, ask: 'L =', unit: 'H', ans: L,
        traps: [{ v: X * 2 * Math.PI * f, ar: 'اقسم: <span class="en">L = X<sub>L</sub>/(2πf)</span>.' }],
        sol: ['L = X<sub>L</sub> / (2πf)', `= ${X} / (2π × ${f}) = <b>${F(L)} H</b>`] }; } },
    { type: 'num', make: R => { const X1 = R.pick([10, 15, 20, 30]), f1 = R.pick([25, 30, 40, 50]), k = R.pick([2, 3, 4]), X2 = X1 * k;
      return { q: `A coil's reactance is <b>${X1} Ω</b> at <b>${f1} Hz</b>. At what frequency is it <b>${X2} Ω</b>?`, ask: 'f =', unit: 'Hz', ans: f1 * k,
        traps: [{ v: f1 / k, ar: '<span class="en">X<sub>L</sub> ∝ f</span>: طردي مش عكسي.' }],
        sol: ['X<sub>L</sub> ∝ f', `f = ${f1} × ${X2}/${X1} = <b>${f1 * k} Hz</b>`] }; } },
    { type: 'num', make: R => { const n = R.pick([2, 3, 4, 5]), X = R.pick([20, 30, 60, 120]), par = R.pick([true, false]), T = par ? X / n : X * n;
      return { q: `<b>${n}</b> identical pure coils, each of reactance <b>${X} Ω</b>, are connected in <b>${par ? 'parallel' : 'series'}</b>. Find the total inductive reactance.`, ask: 'X<sub>L</sub> =', unit: 'Ω', ans: T,
        traps: [{ v: par ? X * n : X / n, ar: par ? 'في التوازي المفاعلة <strong>بتقل</strong>: <span class="en">X/n</span>.' : 'في التوالي بتتجمع: <span class="en">nX</span>.' }],
        sol: [par ? 'parallel, n equal: X<sub>L</sub> = X/n' : 'series, n equal: X<sub>L</sub> = nX', `= <b>${F(T)} Ω</b>`] }; } },
    { type: 'num', make: R => { const L1 = R.pick([0.2, 0.3, 0.6]), L2 = R.pick([0.3, 0.6]), L3 = R.pick([0.05, 0.08, 0.1]), Lp = L1 * L2 / (L1 + L2), Lt = Lp + L3;
      return { q: `Coils of <b>${L1} H</b> and <b>${L2} H</b> in parallel are joined in series with a <b>${L3} H</b> coil (no mutual induction). Find the total inductance.`, ask: 'L =', unit: 'H', ans: Lt,
        traps: [{ v: L1 + L2 + L3, ar: 'الاتنين الأولانيين على <strong>التوازي</strong>: <span class="en">L<sub>1</sub>L<sub>2</sub>/(L<sub>1</sub>+L<sub>2</sub>)</span>.' }],
        sol: [`parallel: ${L1} × ${L2}/(${L1} + ${L2}) = ${F(Lp)} H`, `+ ${L3} = <b>${F(Lt)} H</b>`] }; } },
    { type: 'num', make: R => { const Vm = R.pick([30, 60, 120]), w = R.pick([100, 120]), Im = R.pick([2, 3, 5]), L = Vm / Im / (w * Math.PI);
      return { q: `The voltage across a pure inductor is <b>V = ${Vm} sin (${w}πt)</b>. The maximum current is <b>${Im} A</b>. Find L.`, ask: 'L =', unit: 'H', ans: L,
        traps: [{ v: Vm / Im / w, ar: 'ω = ' + w + 'π مش ' + w + '.' }],
        sol: [`X<sub>L</sub> = V<sub>max</sub>/I<sub>max</sub> = ${Vm}/${Im} = ${F(Vm / Im)} Ω · ω = ${w}π rad/s`, `L = X<sub>L</sub>/ω = <b>${F(L)} H</b>`] }; } },
    { type: 'mcq', make: R => R.pick([
      { q: 'In a pure inductor connected to an AC source:', choices: [{ t: 'the voltage leads the current by 90°', ok: true }, { t: 'the current leads the voltage by 90°', why: 'ده في المكثف.' }, { t: 'the voltage and current are in phase', why: 'ده في المقاومة الأومية.' }], sol: ['V<sub>L</sub> = L ΔI/Δt: max when I passes zero', '<b>V leads I by 90°</b>'] },
      { q: 'The inductive reactance of a pure coil carrying DC is:', choices: [{ t: 'zero', ok: true }, { t: 'infinite', why: 'ده المكثف على DC.' }, { t: 'equal to its resistance', why: 'المفاعلة مش مقاومة؛ f = 0 → X<sub>L</sub> = 0.' }], sol: ['f = 0', 'X<sub>L</sub> = 2πfL = <b>0</b>'] },
      { q: 'A pure coil is connected to a dynamo; the dynamo turns faster. The current in the coil:', choices: [{ t: 'stays the same', ok: true }, { t: 'increases', why: 'الـ emf بتزيد بس المفاعلة بتزيد بنفس النسبة.' }, { t: 'decreases', why: 'emf ∝ ω و X<sub>L</sub> ∝ ω.' }], sol: ['I = NBAω / ωL', '= NBA/L: <b>independent of ω</b>'] },
      { q: 'At very high frequencies, a pure coil in an AC circuit:', choices: [{ t: 'acts almost as an open circuit', ok: true }, { t: 'acts as a short circuit', why: 'العكس: X<sub>L</sub> بتكبر جدًا.' }, { t: 'has zero reactance', why: 'X<sub>L</sub> ∝ f.' }], sol: ['X<sub>L</sub> ∝ f → very large', 'current almost vanishes → <b>as if open</b>'] },
      { q: 'Unlike an ohmic resistance, the inductive reactance of a pure coil:', choices: [{ t: 'causes no loss of energy as heat', ok: true }, { t: 'turns electric energy into heat', why: 'دي المقاومة الأومية.' }, { t: 'does not depend on the frequency', why: 'X<sub>L</sub> ∝ f.' }], sol: ['energy stored as a magnetic field', 'and given back to the source → <b>no heat</b>'] },
      { q: 'The slope of the graph of X<sub>L</sub> against L for a coil equals:', choices: [{ t: 'ω', ok: true }, { t: '1/ω', why: 'X<sub>L</sub> = ωL → الميل ω.' }, { t: '2πL', why: 'ده ميل X<sub>L</sub> مع f.' }], sol: ['X<sub>L</sub> = ωL', 'slope = <b>ω = 2πf</b>'] },
    ]) },
  ]);
})();
