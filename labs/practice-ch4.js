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
})();
