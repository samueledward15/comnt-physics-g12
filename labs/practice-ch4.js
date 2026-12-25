/* Practice bank · Chapter 4 (alternating current circuits).
   Numbers are drawn fresh each time; every answer is computed from the formula. */
(function () {
  'use strict';
  const P = window.ComntPractice, F = P.fmt;
  // series RLC numbers (L or C may be 0 = absent)
  const C_AC = ({ V, f, R, L = 0, C = 0 }) => { const XL = 2 * Math.PI * f * L, XC = C > 0 ? 1 / (2 * Math.PI * f * C) : 0, Z = Math.hypot(R, XL - XC); return { XL, XC, Z, I: V / Z }; };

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

  // ===================== 4-2a · RL and RC circuits =====================
  const triples = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [30, 40, 50], [40, 30, 50], [60, 80, 100], [24, 7, 25]];
  P.add('ch4', 'l42a', 'RL and RC Circuits', '4-2a', [
    { type: 'num', make: R => { const [r, x, z] = R.pick(triples), k = R.pick([1, 2, 10]), cap = R.pick([true, false]);
      return { q: `A <b>${r * k} Ω</b> resistor is in series with a ${cap ? 'capacitor' : 'pure coil'} of reactance <b>${x * k} Ω</b>. Find the impedance.`, ask: 'Z =', unit: 'Ω', ans: z * k,
        traps: [{ v: (r + x) * k, ar: 'المقاومة والمفاعلة بيتجمعوا <strong>اتجاهيًا</strong>: <span class="en">Z = √(R² + X²)</span>.' }],
        sol: ['Z = √(R² + X²)', `= √(${r * k}² + ${x * k}²) = <b>${z * k} Ω</b>`] }; } },
    { type: 'num', make: R => { const [a, b, c] = R.pick(triples), k = R.pick([1, 2, 4]);
      return { q: `A <b>${c * k} V</b> AC source feeds R and a pure coil in series. The voltage across the coil is <b>${b * k} V</b>. Find the voltage across R.`, ask: 'V<sub>R</sub> =', unit: 'V', ans: a * k,
        traps: [{ v: (c - b) * k, ar: 'مش طرح عادي: <span class="en">V<sub>R</sub> = √(V² − V<sub>L</sub>²)</span>.' }],
        sol: ['V² = V<sub>R</sub>² + V<sub>L</sub>²', `V<sub>R</sub> = √(${c * k}² − ${b * k}²) = <b>${a * k} V</b>`] }; } },
    { type: 'num', make: R => { const Rr = R.pick([10, 20, 30, 40]), X = R.pick([10, 20, 30, 40, 60]), cap = R.pick([true, false]), th = Math.atan(X / Rr) * 180 / Math.PI;
      return { q: `R = <b>${Rr} Ω</b> and ${cap ? 'X<sub>C</sub>' : 'X<sub>L</sub>'} = <b>${X} Ω</b> in series. Find the size of the phase angle between the total voltage and the current.`, ask: 'θ =', unit: '°', ans: th,
        traps: [{ v: Math.atan(Rr / X) * 180 / Math.PI, ar: 'النسبة مقلوبة: <span class="en">tan θ = X/R</span>.' }],
        sol: [`tan θ = X/R = ${X}/${Rr} = ${F(X / Rr)}`, `θ = <b>${F(th)}°</b> (${cap ? 'V lags I' : 'V leads I'})`] }; } },
    { type: 'num', make: R => { const [r, x, z] = R.pick([[30, 40, 50], [60, 80, 100], [6, 8, 10], [5, 12, 13]]), V = R.pick([10, 20, 50, 100]), I = V / z, P = I * I * r;
      return { q: `A coil of resistance <b>${r} Ω</b> and reactance <b>${x} Ω</b> is on a <b>${V} V</b> AC source. Find the power it uses.`, ask: 'P =', unit: 'W', ans: P,
        traps: [{ v: V * V / r, ar: 'التيار بيتحدد من Z مش R: <span class="en">I = V/Z</span>.' }, { v: I * I * z, ar: 'القدرة بتتستهلك في R بس: <span class="en">P = I²R</span>.' }],
        sol: [`Z = ${z} Ω → I = ${V}/${z} = ${F(I)} A`, `P = I²R = ${F(I)}² × ${r} = <b>${F(P)} W</b>`] }; } },
    { type: 'num', make: R => { const Rr = R.pick([5, 8, 10, 20]), Vd = R.pick([10, 20, 40]), Id = Vd / Rr, [a, b, c] = R.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17]]), k = Rr / a, Z = c * k, X = b * k, Ia = R.pick([2, 4, 5]), Va = Ia * Z, f = 50, L = X / (2 * Math.PI * f);
      return { q: `A coil takes <b>${F(Id)} A</b> from a <b>${Vd} V</b> DC source and <b>${Ia} A</b> from a <b>${F(Va)} V, ${f} Hz</b> AC source. Find its inductance.`, ask: 'L =', unit: 'H', ans: L,
        traps: [{ v: Z / (2 * Math.PI * f), ar: 'استخدمت Z مكان <span class="en">X<sub>L</sub></span>. اطرح R الأول: <span class="en">X<sub>L</sub> = √(Z² − R²)</span>.' }],
        sol: [`DC: R = ${Vd}/${F(Id)} = ${Rr} Ω · AC: Z = ${F(Va)}/${Ia} = ${F(Z)} Ω`, `X<sub>L</sub> = √(${F(Z)}² − ${Rr}²) = ${F(X)} Ω → L = X<sub>L</sub>/(2π × ${f}) = <b>${F(L)} H</b>`] }; } },
    { type: 'num', make: R => { const Rr = R.pick([25, 30, 40]), V = R.pick([100, 220]), P = R.pick([100, 160, 250, 400]), I = Math.sqrt(P / Rr), Z = V / I, f = R.pick([50, 60]);
      if (Z <= Rr * 1.05) return { q: `A coil of resistance <b>${Rr} Ω</b> uses <b>${P} W</b>. Find the current.`, ask: 'I =', unit: 'A', ans: I, traps: [], sol: ['P = I²R', `I = √(${P}/${Rr}) = <b>${F(I)} A</b>`] };
      const X = Math.sqrt(Z * Z - Rr * Rr), L = X / (2 * Math.PI * f);
      return { q: `A coil of resistance <b>${Rr} Ω</b> on a <b>${V} V, ${f} Hz</b> source uses <b>${P} W</b>. Find its inductance.`, ask: 'L =', unit: 'H', ans: L,
        traps: [{ v: Z / (2 * Math.PI * f), ar: 'Z فيها المقاومة؛ <span class="en">X<sub>L</sub> = √(Z² − R²)</span>.' }],
        sol: [`P = I²R → I = √(${P}/${Rr}) = ${F(I)} A → Z = ${V}/${F(I)} = ${F(Z)} Ω`, `X<sub>L</sub> = √(Z² − R²) = ${F(X)} Ω → L = <b>${F(L)} H</b>`] }; } },
    { type: 'num', make: R => { const V = R.pick([100, 200]), Xc = R.pick([100, 300, 400]), I = R.pick([0.2, 0.25, 0.4]), Z = V / I;
      if (Z <= Xc) return { q: `A capacitor of reactance <b>${Xc} Ω</b> alone on <b>${V} V</b>. Find the current.`, ask: 'I =', unit: 'A', ans: V / Xc, traps: [], sol: ['I = V/X<sub>C</sub>', `= <b>${F(V / Xc)} A</b>`] };
      const Rr = Math.sqrt(Z * Z - Xc * Xc);
      return { q: `On a <b>${V} V</b> source, a capacitor of X<sub>C</sub> = <b>${Xc} Ω</b> is in series with R. The current is <b>${I} A</b>. Find R.`, ask: 'R =', unit: 'Ω', ans: Rr,
        traps: [{ v: Z - Xc, ar: 'مش طرح عادي: <span class="en">R = √(Z² − X<sub>C</sub>²)</span>.' }, { v: Z, ar: 'ده Z كلها.' }],
        sol: [`Z = V/I = ${V}/${I} = ${F(Z)} Ω`, `R = √(${F(Z)}² − ${Xc}²) = <b>${F(Rr)} Ω</b>`] }; } },
    { type: 'mcq', make: R => R.pick([
      { q: 'In an RC series circuit, the total voltage:', choices: [{ t: 'lags the current by an angle between 0° and 90°', ok: true }, { t: 'leads the current', why: 'ده في RL.' }, { t: 'lags the current by exactly 90°', why: '90° بالظبط في المكثف لوحده بس.' }], sol: ['V<sub>C</sub> lags I by 90°, V<sub>R</sub> in phase', 'resultant V <b>lags</b> by θ, 0 &lt; θ &lt; 90°'] },
      { q: 'An AC source is replaced by a DC source equal to its effective voltage, in an RL circuit. The current:', choices: [{ t: 'increases', ok: true }, { t: 'decreases', why: 'على DC مفيش X<sub>L</sub>، فالمعاوقة أقل.' }, { t: 'stays the same', why: 'Z = R على DC بس.' }], sol: ['DC: f = 0 → X<sub>L</sub> = 0 → only R', 'R &lt; Z → <b>bigger current</b>'] },
      { q: 'The graph of Z² against ω² for an RL circuit is a straight line whose slope equals:', choices: [{ t: 'L²', ok: true }, { t: 'R²', why: 'R² هو الجزء المقطوع.' }, { t: '1/C²', why: 'ده لدايرة RC مع 1/ω².' }], sol: ['Z² = R² + ω²L²', 'slope = <b>L²</b>, intercept = R²'] },
      { q: 'In an RL circuit, increasing the frequency makes the phase angle:', choices: [{ t: 'larger', ok: true }, { t: 'smaller', why: 'X<sub>L</sub> ∝ f فبتكبر.' }, { t: 'zero', why: 'العكس.' }], sol: ['tan θ = X<sub>L</sub>/R, X<sub>L</sub> ∝ f', 'θ <b>increases</b>'] },
      { q: 'Every real coil can be represented as:', choices: [{ t: 'a pure inductor in series with a resistor', ok: true }, { t: 'a pure inductor in parallel with a resistor', why: 'المقاومة بتاعة السلك نفسه، فهي على التوالي.' }, { t: 'a pure inductor only', why: 'السلك ليه مقاومة أومية.' }], sol: ['the wire of the coil has resistance', '<b>L and R in series</b>'] },
    ]) },
  ]);

  // ===================== 4-2b · The RLC circuit =====================
  P.add('ch4', 'l42b', 'The RLC Circuit', '4-2b', [
    { type: 'num', make: R => { const [a, b, c] = R.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [40, 30, 50]]), k = R.pick([1, 2, 5]), Xc = R.pick([5, 10, 15, 20]) * k / (k > 1 ? 1 : 1), ind = R.pick([true, false]);
      const Rr = a * k, d = b * k, XL = ind ? Xc + d : Math.max(0, Xc - d), XC = ind ? Xc : XL + d;
      return { q: `R = <b>${Rr} Ω</b>, X<sub>L</sub> = <b>${XL} Ω</b> and X<sub>C</sub> = <b>${XC} Ω</b> in series. Find the impedance.`, ask: 'Z =', unit: 'Ω', ans: c * k,
        traps: [{ v: Math.sqrt(Rr * Rr + (XL + XC) ** 2), ar: 'الملف والمكثف عكس بعض: بنطرح <span class="en">X<sub>L</sub> − X<sub>C</sub></span> مش بنجمع.' }, { v: Rr + XL + XC, ar: 'جمع جبري؟ <span class="en">Z = √(R² + (X<sub>L</sub> − X<sub>C</sub>)²)</span>.' }],
        sol: ['Z = √(R² + (X<sub>L</sub> − X<sub>C</sub>)²)', `= √(${Rr}² + ${XL - XC}²) = <b>${c * k} Ω</b>`] }; } },
    { type: 'num', make: R => { const [a, b, c] = R.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [40, 30, 50]]), k = R.pick([1, 2, 10]), VC = R.pick([20, 30, 50]), VR = a * k, VL = VC + b * k;
      return { q: `In a series RLC circuit V<sub>R</sub> = <b>${VR} V</b>, V<sub>L</sub> = <b>${VL} V</b> and V<sub>C</sub> = <b>${VC} V</b>. Find the source voltage.`, ask: 'V =', unit: 'V', ans: c * k,
        traps: [{ v: VR + VL + VC, ar: 'الجهود مابتتجمعش جبريًا في الـ AC.' }, { v: Math.sqrt(VR * VR + (VL + VC) ** 2), ar: '<span class="en">V<sub>L</sub></span> و<span class="en">V<sub>C</sub></span> بينهم 180° ← اطرح.' }],
        sol: ['V = √(V<sub>R</sub>² + (V<sub>L</sub> − V<sub>C</sub>)²)', `= √(${VR}² + ${VL - VC}²) = <b>${c * k} V</b>`] }; } },
    { type: 'num', make: R => { const Rr = R.pick([10, 20, 30, 40]), XL = R.pick([20, 40, 60, 80, 100]), XC = R.pick([10, 30, 50, 70, 90]), th = Math.atan((XL - XC) / Rr) * 180 / Math.PI;
      return { q: `R = <b>${Rr} Ω</b>, X<sub>L</sub> = <b>${XL} Ω</b>, X<sub>C</sub> = <b>${XC} Ω</b>. Find the phase angle of the total voltage relative to the current (negative if it lags).`, ask: 'θ =', unit: '°', ans: th,
        traps: [{ v: Math.atan((XL + XC) / Rr) * 180 / Math.PI, ar: 'في البسط <span class="en">X<sub>L</sub> − X<sub>C</sub></span>.' }, { v: -th, ar: 'الإشارة: <span class="en">X<sub>L</sub> &gt; X<sub>C</sub></span> ← θ موجبة.' }],
        sol: [`tan θ = (X<sub>L</sub> − X<sub>C</sub>)/R = ${XL - XC}/${Rr}`, `θ = <b>${F(th)}°</b> → ${XL > XC ? 'inductive (V leads)' : 'capacitive (V lags)'}`] }; } },
    { type: 'num', make: R => { const V = R.pick([100, 200, 220]), Rr = R.pick([20, 30, 40]), XL = R.pick([40, 50, 60]), XC = R.pick([10, 20, 30]), Z = Math.hypot(Rr, XL - XC), I = V / Z, VLC = I * Math.abs(XL - XC);
      return { q: `A <b>${V} V</b> source feeds R = <b>${Rr} Ω</b>, X<sub>L</sub> = <b>${XL} Ω</b> and X<sub>C</sub> = <b>${XC} Ω</b>. Find the reading of a voltmeter across the coil and the capacitor together.`, ask: 'V<sub>LC</sub> =', unit: 'V', ans: VLC,
        traps: [{ v: I * (XL + XC), ar: 'بينهم 180° ← الفولتميتر بيقرا الفرق.' }],
        sol: [`Z = √(${Rr}² + ${XL - XC}²) = ${F(Z)} Ω → I = ${F(I)} A`, `V<sub>LC</sub> = I|X<sub>L</sub> − X<sub>C</sub>| = <b>${F(VLC)} V</b>`] }; } },
    { type: 'num', make: R => { const V = R.pick([30, 50, 100]), f = R.pick([50, 100, 400]), L = R.pick([0.05, 0.1, 0.2]), C = R.pick([5, 10, 20, 50]) * 1e-6, Rr = R.pick([50, 90, 100]);
      const c = C_AC({ V, f, R: Rr, L, C });
      return { q: `C = <b>${F(C * 1e6)} μF</b>, L = <b>${L} H</b> and R = <b>${Rr} Ω</b> on a <b>${V} V, ${f} Hz</b> source. Find the current.`, ask: 'I =', unit: 'A', ans: c.I,
        traps: [{ v: V / Math.sqrt(Rr * Rr + (c.XL + c.XC) ** 2), ar: 'اطرح المفاعلتين، ماتجمعهمش.' }, { v: V / Rr, ar: 'ده لو الدايرة في رنين بس.' }],
        sol: [`X<sub>L</sub> = 2πfL = ${F(c.XL)} Ω · X<sub>C</sub> = 1/(2πfC) = ${F(c.XC)} Ω`, `Z = ${F(c.Z)} Ω → I = ${V}/${F(c.Z)} = <b>${F(c.I)} A</b>`] }; } },
    { type: 'num', make: R => { const Rr = R.pick([100, 200]), a1 = R.pick([45, 60]), a2 = R.pick([30, 45]), XL = Rr * Math.tan(a1 * Math.PI / 180), XC = Rr * Math.tan(a2 * Math.PI / 180), V = R.pick([100, 200]), Z = Math.hypot(Rr, XL - XC), I = V / Z;
      return { q: `R = <b>${Rr} Ω</b> on a <b>${V} V</b> source. Removing only the capacitor gives θ = <b>${a1}°</b>; removing only the coil gives θ = <b>${a2}°</b> (V lags). Find the current with all three parts.`, ask: 'I =', unit: 'A', ans: I,
        traps: [{ v: V / Math.sqrt(Rr * Rr + (XL + XC) ** 2), ar: 'في RLC: <span class="en">X<sub>L</sub> − X<sub>C</sub></span>.' }],
        sol: [`X<sub>L</sub> = R tan ${a1}° = ${F(XL)} Ω · X<sub>C</sub> = R tan ${a2}° = ${F(XC)} Ω`, `Z = ${F(Z)} Ω → I = <b>${F(I)} A</b>`] }; } },
    { type: 'mcq', make: R => R.pick([
      { q: 'Two unknown parts x and y in series read V<sub>x</sub> = 70 V and V<sub>y</sub> = 30 V on a 40 V source. They are:', choices: [{ t: 'a coil and a capacitor', ok: true }, { t: 'two resistors', why: 'كانوا هيدّوا 100 V.' }, { t: 'a resistor and a coil', why: 'كان المصدر هيبقى بين 40 و 100.' }], sol: ['V = V<sub>x</sub> − V<sub>y</sub> = 40 V', '180° apart → <b>L and C</b>'] },
      { q: 'In a series RLC circuit X<sub>L</sub> &gt; X<sub>C</sub>. The circuit is:', choices: [{ t: 'inductive: V leads I', ok: true }, { t: 'capacitive: V lags I', why: 'ده لما <span class="en">X<sub>C</sub></span> أكبر.' }, { t: 'ohmic', why: 'ده لما يتساووا.' }], sol: ['tan θ = (X<sub>L</sub> − X<sub>C</sub>)/R &gt; 0', '<b>inductive</b>'] },
      { q: 'X<sub>C</sub> starts above X<sub>L</sub>. C is increased until X<sub>C</sub> is as far below X<sub>L</sub>. The current:', choices: [{ t: 'increases then decreases back to its first value', ok: true }, { t: 'increases all the time', why: 'بعد الرنين Z بيكبر تاني.' }, { t: 'decreases until it vanishes', why: 'Z مش بيبقى ∞.' }], sol: ['|X<sub>L</sub> − X<sub>C</sub>| falls to zero then rises to the same value', 'I <b>rises then falls back</b>'] },
      { q: 'With X<sub>C</sub> = 2X<sub>L</sub> = 2R, shorting the resistor leaves an impedance of:', choices: [{ t: 'R', ok: true }, { t: '3R', why: 'اطرح.' }, { t: '√5 R', why: 'ده لو شلت الملف.' }], sol: ['LC circuit: Z = |X<sub>L</sub> − X<sub>C</sub>|', '= |R − 2R| = <b>R</b>'] },
    ]) },
  ]);

  // ===================== 4-3 · The resonant & oscillating circuits =====================
  P.add('ch4', 'l43', 'The Resonant &amp; Oscillating Circuits', '4-3', [
    { type: 'num', make: R => { const L = R.pick([4, 9, 16, 25, 36]) * 1e-3, C = R.pick([1, 2.5, 4.9, 10]) * 1e-6, f = 1 / (2 * Math.PI * Math.sqrt(L * C));
      return { q: `An RLC circuit is at resonance with L = <b>${F(L * 1000)} mH</b> and C = <b>${F(C * 1e6)} μF</b>. Find its frequency.`, ask: 'f =', unit: 'Hz', ans: f,
        traps: [{ v: 1 / (2 * Math.PI * L * C), ar: 'نسيت الجذر: <span class="en">f = 1/(2π√(LC))</span>.' }, { v: 1 / Math.sqrt(L * C), ar: 'نسيت تقسم على 2π.' }],
        sol: [`√(LC) = √(${F(L)} × ${F(C * 1e6)}×10⁻⁶) = ${F(Math.sqrt(L * C) * 1e4)}×10⁻⁴ s`, `f = 1/(2π√(LC)) = <b>${F(f)} Hz</b>`] }; } },
    { type: 'num', make: R => { const f = R.pick([50, 100, 500, 1000]), L = R.pick([0.05, 0.1, 0.2, 0.5]), C = 1 / (4 * Math.PI ** 2 * f * f * L);
      return { q: `What capacitance makes a coil of L = <b>${L} H</b> resonate at <b>${f} Hz</b>?`, ask: 'C =', unit: 'μF', ans: C * 1e6,
        traps: [{ v: 1 / (2 * Math.PI * f * L) * 1e6, ar: '<span class="en">C = 1/(4π²f²L)</span>: التردد متربّع.' }],
        sol: ['f = 1/(2π√(LC)) → C = 1/(4π²f²L)', `C = 1/(4π² × ${f}² × ${L}) = <b>${F(C * 1e6)} μF</b>`] }; } },
    { type: 'num', make: R => { const V = R.pick([12, 24, 220]), Rr = R.pick([3, 4, 6, 10, 44]), XL = R.pick([4, 8, 10, 20]);
      return { q: `R = <b>${Rr} Ω</b>, a coil of X<sub>L</sub> = <b>${XL} Ω</b> and a <b>variable</b> capacitor on a <b>${V} V</b> source. Find the largest current that can flow.`, ask: 'I<sub>max</sub> =', unit: 'A', ans: V / Rr,
        traps: [{ v: V / Math.hypot(Rr, XL), ar: 'المكثف متغيّر: أكبر تيار عند الرنين، وساعتها <span class="en">Z = R</span>.' }],
        sol: ['largest current at resonance: X<sub>C</sub> = X<sub>L</sub> → Z = R', `I = V/R = ${V}/${Rr} = <b>${F(V / Rr)} A</b>`] }; } },
    { type: 'num', make: R => { const C1 = R.pick([8, 12, 18, 27]), [a, b] = R.pick([[2, 3], [3, 2], [1, 2], [2, 1]]), f1 = a * 1000, f2 = b * 1000, C2 = C1 * (a / b) ** 2;
      return { q: `A circuit with C<sub>1</sub> = <b>${C1} μF</b> resonates at <b>${f1} Hz</b>. With another capacitor C<sub>2</sub> and the same coil, it resonates at <b>${f2} Hz</b>. Find C<sub>2</sub>.`, ask: 'C<sub>2</sub> =', unit: 'μF', ans: C2,
        traps: [{ v: C1 * a / b, ar: '<span class="en">f ∝ 1/√C</span> ← النسبة تتربّع.' }, { v: C1 * (b / a) ** 2, ar: 'مقلوبة: تردد أعلى يعني سعة أقل.' }],
        sol: ['f<sub>1</sub>/f<sub>2</sub> = √(C<sub>2</sub>/C<sub>1</sub>)', `C<sub>2</sub> = ${C1} × (${a}/${b})² = <b>${F(C2)} μF</b>`] }; } },
    { type: 'num', make: R => { const V = R.pick([100, 200, 220]), I = R.pick([2, 4, 5]), Xc = R.pick([10, 20, 30]);
      return { q: `A <b>${V} V</b> source feeds R, L and C (X<sub>C</sub> = <b>${Xc} Ω</b>). The ammeter reads <b>${I} A</b> and a voltmeter across L and C together reads <b>zero</b>. Find the reading of a voltmeter across C alone.`, ask: 'V<sub>C</sub> =', unit: 'V', ans: I * Xc,
        traps: [{ v: 0, ar: 'الصفر على L و C <b>مع بعض</b>، لكن كل واحد لوحده عليه جهد.' }, { v: V, ar: 'ده جهد المقاومة (= جهد المصدر عند الرنين).' }],
        sol: ['V<sub>L</sub> − V<sub>C</sub> = 0 → resonance', `V<sub>C</sub> = I X<sub>C</sub> = ${I} × ${Xc} = <b>${I * Xc} V</b>`] }; } },
    { type: 'num', make: R => { const L = R.pick([0.25, 1, 4]) * 1e-3, C = R.pick([1, 4]) * 1e-6, T = 2 * Math.PI * Math.sqrt(L * C), k = R.pick([4, 2]);
      return { q: `An oscillating circuit has L = <b>${F(L * 1000)} mH</b> and a charged capacitor C = <b>${F(C * 1e6)} μF</b>. After the switch is closed, how long until the capacitor is ${k === 4 ? 'fully discharged for the first time' : 'fully charged the opposite way for the first time'}?`, ask: 't =', unit: 'μs', ans: T / k * 1e6,
        traps: [{ v: T * 1e6, ar: 'ده زمن الدورة الكاملة T.' }, { v: T / (k === 4 ? 2 : 4) * 1e6, ar: k === 4 ? 'أول تفريغ كامل بعد <span class="en">T/4</span>.' : 'الشحن العكسي الكامل بعد <span class="en">T/2</span>.' }],
        sol: [`T = 2π√(LC) = ${F(T * 1e6)} μs`, `${k === 4 ? 'first full discharge at T/4' : 'full opposite charge at T/2'} = <b>${F(T / k * 1e6)} μs</b>`] }; } },
    { type: 'mcq', make: R => R.pick([
      { q: 'The resonant frequency of a series RLC circuit does NOT depend on:', choices: [{ t: 'the ohmic resistance R', ok: true }, { t: 'the inductance L', why: 'f ∝ 1/√L.' }, { t: 'the capacitance C', why: 'f ∝ 1/√C.' }], sol: ['f = 1/(2π√(LC))', 'no R → <b>R</b>'] },
      { q: 'At resonance, the phase angle between V and I is:', choices: [{ t: 'zero', ok: true }, { t: '90°', why: 'ده في ملف أو مكثف لوحده.' }, { t: '45°', why: 'ده لما المفاعلة الصافية = R.' }], sol: ['X<sub>L</sub> − X<sub>C</sub> = 0 → tan θ = 0', 'θ = <b>0</b>'] },
      { q: 'A resonant circuit\'s frequency is made 4 times larger. To keep resonance:', choices: [{ t: 'make L and C each a quarter', ok: true }, { t: 'double L and C', why: 'كده f بتقل للنص.' }, { t: 'double C and quadruple L', why: 'كده f بتقل.' }], sol: ['f ∝ 1/√(LC): ×4 needs LC ÷ 16', '<b>¼ L and ¼ C</b>'] },
      { q: 'Below the resonant frequency, a series RLC circuit is:', choices: [{ t: 'capacitive', ok: true }, { t: 'inductive', why: 'ده فوق تردد الرنين.' }, { t: 'ohmic', why: 'ده عند الرنين بس.' }], sol: ['low f → X<sub>C</sub> large, X<sub>L</sub> small', 'X<sub>C</sub> &gt; X<sub>L</sub> → <b>capacitive</b>'] },
      { q: 'The oscillating circuit is used in:', choices: [{ t: 'signal-transmitting devices', ok: true }, { t: 'measuring DC currents', why: 'ده الأميتر.' }, { t: 'stepping up voltage', why: 'ده المحول.' }], sol: ['it makes a steady AC of one frequency', '<b>transmitters</b>'] },
    ]) },
  ]);
})();
