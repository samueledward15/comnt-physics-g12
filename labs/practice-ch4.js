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

  // ===================== 4-1c · The capacitor in an AC circuit =====================
  P.add('ch4', 'l41c', 'The Capacitor in an AC Circuit', '4-1c', [
    { type: 'num', make: R => { const f = R.pick([50, 60, 100]), C = R.pick([10, 20, 50, 100]), X = 1 / (2 * Math.PI * f * C * 1e-6);
      return { q: `Find the capacitive reactance of a <b>${C} μF</b> capacitor on a <b>${f} Hz</b> source.`, ask: 'X<sub>C</sub> =', unit: 'Ω', ans: X,
        traps: [{ v: 2 * Math.PI * f * C * 1e-6, ar: 'دي <span class="en">2πfC</span>. المفاعلة السعوية = مقلوبها.' }, { v: 1 / (2 * Math.PI * f * C), ar: 'حوّل الميكروفاراد: <span class="en">× 10⁻⁶</span>.' }],
        sol: ['X<sub>C</sub> = 1/(2πfC)', `= 1/(2π × ${f} × ${C}×10⁻⁶) = <b>${F(X)} Ω</b>`] }; } },
    { type: 'num', make: R => { const V = R.pick([100, 200, 220]), f = 50, C = R.pick([20, 40, 80, 140]), X = 1 / (2 * Math.PI * f * C * 1e-6), I = V / X;
      return { q: `A <b>${C} μF</b> capacitor is connected to a <b>${V} V, ${f} Hz</b> source. Find the current.`, ask: 'I =', unit: 'A', ans: I,
        traps: [{ v: V * X, ar: 'I = V / X<sub>C</sub> مش V × X<sub>C</sub>.' }],
        sol: [`X<sub>C</sub> = 1/(2π × ${f} × ${C}×10⁻⁶) = ${F(X)} Ω`, `I = ${V}/${F(X)} = <b>${F(I)} A</b>`] }; } },
    { type: 'num', make: R => { const C1 = R.pick([20, 30, 50]), V1 = R.pick([30, 60, 90]), C2 = R.pick([10, 20, 40]), V = C1 * V1 / (C1 + C2);
      return { q: `A <b>${C1} μF</b> capacitor charged to <b>${V1} V</b> is joined to an uncharged <b>${C2} μF</b> capacitor. Find their common voltage.`, ask: 'V =', unit: 'V', ans: V,
        traps: [{ v: V1, ar: 'الشحنة بتتوزع على الاتنين، فالجهد بيقل.' }, { v: V1 * C2 / (C1 + C2), ar: 'الشحنة الكلية <span class="en">= C<sub>1</sub>V<sub>1</sub></span>، والجهد = Q/(C<sub>1</sub>+C<sub>2</sub>).' }],
        sol: [`Q = C<sub>1</sub>V<sub>1</sub> = ${C1} × ${V1} = ${C1 * V1} μC`, `V = Q/(C<sub>1</sub> + C<sub>2</sub>) = ${C1 * V1}/${C1 + C2} = <b>${F(V)} V</b>`] }; } },
    { type: 'num', make: R => { const a = R.pick([4, 6, 12]), b = R.pick([3, 6, 12]), par = R.pick([true, false]), C = par ? a + b : a * b / (a + b);
      return { q: `Capacitors of <b>${a} μF</b> and <b>${b} μF</b> are connected in <b>${par ? 'parallel' : 'series'}</b>. Find the equivalent capacitance.`, ask: 'C =', unit: 'μF', ans: C,
        traps: [{ v: par ? a * b / (a + b) : a + b, ar: par ? 'المكثفات على <strong>التوازي</strong> بتتجمع.' : 'المكثفات على <strong>التوالي</strong>: <span class="en">1/C = 1/C<sub>1</sub> + 1/C<sub>2</sub></span> (عكس المقاومات).' }],
        sol: [par ? 'parallel: C = C<sub>1</sub> + C<sub>2</sub>' : 'series: C = C<sub>1</sub>C<sub>2</sub>/(C<sub>1</sub> + C<sub>2</sub>)', `= <b>${F(C)} μF</b>`] }; } },
    { type: 'num', make: R => { const X1 = R.pick([60, 100, 200]), k = R.pick([2, 3, 4]), up = R.pick([true, false]), X2 = up ? X1 / k : X1 * k;
      return { q: `A capacitor's reactance is <b>${X1} Ω</b>. The frequency is ${up ? 'multiplied' : 'divided'} by <b>${k}</b>. Find the new reactance.`, ask: 'X<sub>C</sub> =', unit: 'Ω', ans: X2,
        traps: [{ v: up ? X1 * k : X1 / k, ar: '<span class="en">X<sub>C</sub> ∝ 1/f</span>: علاقة <strong>عكسية</strong>.' }],
        sol: ['X<sub>C</sub> ∝ 1/f', `X<sub>C</sub> = ${X1} ${up ? '÷' : '×'} ${k} = <b>${F(X2)} Ω</b>`] }; } },
    { type: 'num', make: R => { const Cx = R.pick([6, 12]), Cy = R.pick([4, 6]), Cz = R.pick([8, 6]), V = R.pick([150, 300]), Cyz = Cy + Cz, Ct = Cx * Cyz / (Cx + Cyz), Q = Ct * V, Vyz = Q / Cyz, Qy = Cy * Vyz;
      return { q: `A <b>${V} V</b> DC source charges x (<b>${Cx} μF</b>) in series with y (<b>${Cy} μF</b>) ∥ z (<b>${Cz} μF</b>). Find the charge on y.`, ask: 'Q<sub>y</sub> =', unit: 'μC', ans: Qy,
        traps: [{ v: Q, ar: 'ده شحنة x (وشحنة y + z مع بعض). y بتاخد جزء بس: <span class="en">Q<sub>y</sub> = C<sub>y</sub>V<sub>yz</sub></span>.' }],
        sol: [`C<sub>yz</sub> = ${Cyz} μF · C = ${Cx} × ${Cyz}/${Cx + Cyz} = ${F(Ct)} μF → Q = ${F(Q)} μC`, `V<sub>yz</sub> = ${F(Q)}/${Cyz} = ${F(Vyz)} V → Q<sub>y</sub> = ${Cy} × ${F(Vyz)} = <b>${F(Qy)} μC</b>`] }; } },
    { type: 'mcq', make: R => R.pick([
      { q: 'In a capacitor connected to an AC source:', choices: [{ t: 'the current leads the voltage by 90°', ok: true }, { t: 'the voltage leads the current by 90°', why: 'ده في الملف.' }, { t: 'they are in phase', why: 'ده في المقاومة.' }], sol: ['I = C ΔV/Δt: max when V passes zero', '<b>I leads V by 90°</b>'] },
      { q: 'The capacitance of a parallel-plate capacitor does NOT depend on:', choices: [{ t: 'the voltage between its plates', ok: true }, { t: 'the area of its plates', why: 'C ∝ A.' }, { t: 'the distance between its plates', why: 'C ∝ 1/d.' }], sol: ['C = εA/d', 'independent of <b>Q and V</b>'] },
      { q: 'At very low frequencies, a capacitor in an AC circuit:', choices: [{ t: 'acts almost as an open circuit', ok: true }, { t: 'acts as a short circuit', why: 'ده عند الترددات العالية.' }, { t: 'has zero reactance', why: 'X<sub>C</sub> ∝ 1/f → كبيرة جدًا.' }], sol: ['X<sub>C</sub> = 1/(2πfC)', 'f small → X<sub>C</sub> huge → <b>as if open</b>'] },
      { q: 'A capacitor is fed by a dynamo whose speed ω increases. The maximum current is proportional to:', choices: [{ t: 'ω²', ok: true }, { t: 'ω', why: 'الـ emf ∝ ω و1/X<sub>C</sub> ∝ ω كمان.' }, { t: '1/ω', why: 'العكس.' }], sol: ['emf ∝ ω, X<sub>C</sub> ∝ 1/ω', 'I = emf/X<sub>C</sub> ∝ <b>ω²</b>'] },
      { q: 'Capacitors connected in parallel all have the same:', choices: [{ t: 'voltage', ok: true }, { t: 'charge', why: 'الشحنة الواحدة في التوالي.' }, { t: 'reactance', why: 'المفاعلة بتعتمد على سعة كل واحد.' }], sol: ['parallel → same terminals', '<b>same V</b>, Q ∝ C'] },
      { q: 'The capacitive reactance of a capacitor:', choices: [{ t: 'stores energy as an electric field and gives it back, so no energy is lost', ok: true }, { t: 'turns electric energy into heat', why: 'دي المقاومة الأومية.' }, { t: 'increases with frequency', why: 'X<sub>C</sub> ∝ 1/f.' }], sol: ['charging: energy stored in the field', 'discharging: given back → <b>no loss</b>'] },
    ]) },
  ]);
})();
