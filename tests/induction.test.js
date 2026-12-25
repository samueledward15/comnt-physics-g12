// Chapter 3 · induction engine. Part 1: physics self-checks (the engine agrees with itself and with calculus).
// Part 2 (to add when the book pages arrive): El-Moasser 2027 worked examples and Test-yourself answers by printed page.
const I = require('../labs/induction-engine.js');
let fails = 0;
const near = (got, exp, rel, msg) => { const ok = Math.abs(got - exp) <= Math.abs(exp) * rel + 1e-12; if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + msg + '  got ' + (+(+got).toPrecision(5)) + '  expected ' + exp); };
const yes = (c, msg) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + msg); };

// ---- Faraday & Lenz ----
near(I.faraday(100, 0 - 0.02, 0.1), 20, 1e-12, 'flux falls 0.02 → 0 Wb in 0.1 s through 100 turns → +20 V');
yes(I.faraday(1, +1, 1) < 0, 'Lenz: a growing flux gives a negative emf (the induced current opposes it)');
near(I.faradayRate(50, 0.01, 2), -1, 1e-12, 'field rising 2 T/s through 50 turns of 0.01 m² → −1 V');
near(I.faradayRate(50, 0.01, 2, 60), -0.5, 1e-12, '… with the normal at 60° to the field → −0.5 V');
near(I.faradayArea(1, 0.5, 0.2), -0.1, 1e-12, 'area growing 0.2 m²/s in 0.5 T → −0.1 V');

// ---- a moving rod ----
near(I.motional(0.2, 0.5, 4), 0.4, 1e-12, 'rod 0.5 m at 4 m/s ⟂ 0.2 T → 0.4 V');
near(I.motional(0.2, 0.5, 4, 30), 0.2, 1e-12, '… at 30° to the field → 0.2 V');
near(I.motional(0.2, 0.5, 4, 0), 0, 1e-12, '… moving along the field → no emf');
{ const r = I.rail({ B: 0.5, L: 0.4, v: 3, R: 2 }); near(r.emf, 0.6, 1e-12, 'rail emf'); near(r.I, 0.3, 1e-12, 'rail current'); near(r.F, 0.06, 1e-12, 'rail drag F = BIL');
  near(r.Pmech, r.Pelec, 1e-12, 'rail: mechanical power in = electrical power out (energy is conserved)'); }
// the rail emf is the same as Faraday on the circuit's area: d(BLx)/dt = BLv
near(-I.faradayArea(1, 0.5, 0.4 * 3), I.motional(0.5, 0.4, 3), 1e-12, 'BLv = −dφ/dt of the growing loop');

// ---- mutual & self induction ----
near(I.mutualEmf(0.2, 50), -10, 1e-12, 'M = 0.2 H, dI/dt = 50 A/s → −10 V');
near(I.selfEmf(0.5, -100), 50, 1e-12, 'switching off: dI/dt = −100 A/s in 0.5 H → +50 V (it tries to keep the current)');
near(I.solenoidL(1000, 1e-3, 0.5), 4 * Math.PI * 1e-7 * 1e6 * 1e-3 / 0.5, 1e-12, 'L = μN²A/ℓ');
near(I.solenoidL(1000, 1e-3, 0.5, 500 * I.MU0) / I.solenoidL(1000, 1e-3, 0.5), 500, 1e-12, 'an iron core with μ = 500 μ₀ multiplies L by 500');
near(I.coaxialM(1000, 200, 1e-3, 0.5), I.MU0 * 1000 * 200 * 1e-3 / 0.5, 1e-12, 'M = μN₁N₂A/ℓ');
near(I.coaxialM(1000, 1000, 1e-3, 0.5), I.solenoidL(1000, 1e-3, 0.5), 1e-12, 'M of a coil with itself = L');
near(I.selfFromFlux(500, 0.004, 2), 1, 1e-12, 'L = NΔφ/ΔI');
near(I.energyL(2, 3), 9, 1e-12, 'W = ½ L I²');

// ---- RL: self-induction delays the current ----
near(I.rlGrowth(12, 4, 2, 1e9), 3, 1e-9, 'after a long time I = V/R');
near(I.rlGrowth(12, 4, 2, I.tau(2, 4)) / 3, 1 - Math.exp(-1), 1e-12, 'after one time constant L/R: 63 % of the final current');
near(I.rlDecay(3, 4, 2, I.tau(2, 4)) / 3, Math.exp(-1), 1e-12, 'switching off: 37 % left after L/R');

// ---- the generator ----
{ const g = I.generator(100, 0.5, 0.02, 50);
  near(g.peak, 100 * 0.5 * 0.02 * 2 * Math.PI * 50, 1e-12, 'peak emf = NBAω (≈ 314 V)'); near(g.eff, g.peak * 0.7071, 1e-4, 'effective = 0.707 × peak');
  near(g.emfAtAngle(90), g.peak, 1e-12, 'peak when the coil\'s plane is parallel to B (θ = 90°)'); near(g.emfAtAngle(0), 0, 1e-12, 'zero in the neutral position (plane ⟂ B)');
  near(g.emfAtAngle(30), g.peak / 2, 1e-12, 'emf at 30° = half the peak');
  // emf = −N dφ/dt of φ(t) = BA cos ωt (numerical derivative)
  const t = 0.0031, h = 1e-7; near(-100 * (g.phiAt(t + h) - g.phiAt(t - h)) / (2 * h), g.emfAt(t), 1e-6, 'emf(t) = −N dφ/dt');
  // average of |emf| over half a turn = 2 peak / π (numerical)
  let s = 0; const n = 20000; for (let k = 0; k < n; k++) s += g.emfAt((k + .5) / n * g.period / 2); near(s / n, g.avgHalf, 1e-6, 'average over half a cycle = 2 Vmax/π');
  // effective value = rms (numerical)
  let q = 0; for (let k = 0; k < n; k++) q += g.emfAt((k + .5) / n * g.period) ** 2; near(Math.sqrt(q / n), g.eff, 1e-6, 'effective value = root-mean-square'); }
near(I.peakFromEff(220), 311.13, 1e-4, 'mains 220 V effective → 311 V peak');
// ac vs dc rotor
{ const o = { N: 50, B: 0.4, A: 0.01, f: 25 };
  const a = I.rotor(o, 0.03), d = I.rotor(Object.assign({ dc: true }, o), 0.03); yes(a.emf < 0 && d.emf > 0 && Math.abs(a.emf + d.emf) < 1e-12, 'commutator: dc output = |ac emf|, never reverses');
  let cross = 0, prev = I.rotor(o, 0).emf; for (let k = 1; k <= 400; k++) { const e = I.rotor(o, k / 400 / o.f).emf; if (prev * e < 0) cross++; prev = e; } yes(cross === 1, 'ac changes direction twice per turn (one sign change inside the open turn, one at its end)'); }

// ---- the transformer ----
{ const t = I.transformer(220, 1000, 50); near(t.Vs, 11, 1e-12, '220 V, 1000 : 50 turns → 11 V (step-down)'); yes(t.step === 'down', 'step-down');
  near(t.Ip(2), 0.1, 1e-12, 'ideal: Ip Vp = Is Vs → 2 A out → 0.1 A in'); }
{ const t = I.transformer(220, 100, 1000, 0.9); near(t.Vs, 2200, 1e-12, 'step-up ×10'); near(t.Ip(0.5), 0.5 * 2200 / (220 * 0.9), 1e-12, '90 % efficient: Pp = Ps / η'); }
near(I.efficiency(90, 100), 0.9, 1e-12, 'η = Pout / Pin');

// ---- the motor ----
{ const m = I.motor(24, 2, 20); near(m.I, 2, 1e-12, 'I = (V − back emf) / R'); near(m.Pin, m.Pmech + m.Pheat, 1e-12, 'Pin = mechanical + heat'); near(m.eta, 20 / 24, 1e-12, 'η = back emf / V'); }
yes(I.motor(24, 2, 0).I === 12, 'at start (no back emf) the current is largest: V / R');

// ---- Faraday lab model: a magnet pushed in and pulled out ----
{ const a = 0.02, N = 200, m = 2;
  // analytic: dφ/dx of the dipole flux; numerical check
  const x = 0.03, h = 1e-7, dfdx = (I.magnetFlux(m, x + h, N, a) - I.magnetFlux(m, x - h, N, a)) / (2 * h);
  const exact = -N * I.MU0 * m * a * a * 1.5 * 2 * x / (2 * Math.pow(x * x + a * a, 2.5)); near(dfdx, exact, 1e-6, 'dipole flux: dφ/dx matches the analytic derivative');
  const v = 0.5, sim = I.faradaySim(t => 0.15 - v * t, { m, N, a, t1: 0.3, steps: 3000 });   // N pole approaching at 0.5 m/s
  const k = sim.findIndex(p => p.x <= x); near(sim[k].emf, dfdx * v, 2e-2, 'sim emf = −N dφ/dt = −(dφ/dx)(dx/dt)');
  yes(sim.slice(10).every(p => p.emf < 0), 'approaching: flux grows, emf keeps one sign (opposes the change)');
  const back = I.faradaySim(t => 0.0 + v * t, { m, N, a, t1: 0.2, steps: 2000 }); yes(back.slice(10).every(p => p.emf > 0), 'pulling away: the emf reverses');
  const fast = I.faradaySim(t => 0.15 - 2 * v * t, { m, N, a, t1: 0.15, steps: 3000 }), mx = s => Math.max(...s.map(p => Math.abs(p.emf)));
  near(mx(fast) / mx(sim), 2, 2e-2, 'twice as fast → twice the peak emf (the same flux change in half the time)');
  const still = I.faradaySim(() => 0.03, { m, N, a }); yes(still.every(p => p.emf === 0), 'magnet at rest inside → no emf');
  // the total flux change is the same however fast: ∫emf dt = −Δ(Nφ)
  let area = 0; for (let j = 1; j < sim.length; j++) area += sim[j].emf * (sim[j].t - sim[j - 1].t);
  near(area, -(sim[sim.length - 1].link - sim[0].link), 1e-9, '∫ emf dt = −Δ(Nφ)'); }


// ================= Part 2 · El-Moasser 2027, Chapter 3 (printed pages) =================
// ---- Lesson One · Faraday's law ----
near(Math.abs(I.faraday(200, 5e-3 - 7e-3, 0.1)), 4, 1e-12, 'p178 ex · 200 turns, 7→5 × 10⁻³ Wb in 0.1 s → 4 V');
{ const A = 0.01, N = 500, B = 0.1;
  near(Math.abs(I.faraday(N, -2 * B * A, 0.05)), 20, 1e-12, 'p182 (a) inverted in 0.05 s (Δφ = −2BA) → 20 V');
  near(Math.abs(I.faraday(N, -B * A, 0.025)), 20, 1e-12, 'p182 (b) quarter turn in 0.025 s → 20 V');
  near(Math.abs(I.faraday(N, -B * A, 0.15)), 3.33, 2e-3, 'p182 (c) flux fades in 0.15 s → 3.33 V');
  near(Math.abs(I.faradayRate(N, A, (0.3 - 0.1) / 0.75)), 1.33, 3e-3, 'p182 (d) B 0.1 → 0.3 T in 0.75 s → 1.33 V'); }
near(Math.abs(I.faradayArea(20, 0.2, (0.077 - 0.385) / 1.4)), 0.88, 1e-9, 'p188 TY2 · area 0.385 → 0.077 m² in 1.4 s, 20 turns, 0.2 T → 0.88 V');
// p185: frames of side L and 2L from the same wire, same dB/dt: emf ∝ L², R ∝ 4L → I ∝ L
{ const I_ = L => (L * L) / (4 * L); near(I_(1) / I_(2), 0.5, 1e-12, 'p185 ex · I_a / I_b = 1/2'); }

// ---- Lesson One (b) · moving straight wire ----
{ const r = I.rail({ B: 0.18, L: 0.75, v: 1, R: 2 }); near(r.emf, 0.135, 1e-12, 'p192 ex1 · emf 0.135 V'); near(r.I, 0.0675, 1e-12, 'p192 ex1 · I 0.0675 A'); near(r.F, 9.11e-3, 1e-3, 'p192 ex1 · F 9.11 × 10⁻³ N'); }
{ const e = I.motional(1, 0.25, 2), Ir = e / (1 + 4); near(e, 0.5, 1e-12, 'p192 ex2 · emf 0.5 V'); near(Ir, 0.1, 1e-12, 'p193 ex2 · rod current 0.1 A'); near(Ir / 2 * 2, 0.1, 1e-12, 'p193 ex2 · V across R1 = 0.1 V'); }
near(I.motional(0.2, 0.1, 10) / 5, 0.04, 1e-12, 'p195 ex · opposite rods → 0.04 A');
near(I.motional(0.5, 0.4, 6, 30), 0.6, 1e-12, 'emf = Bℓv sin 30° → 0.6 V');

// ---- Lesson Two (a) · mutual induction ----
near(Math.abs(I.mutualEmf(0.2, -4 / 0.01)), 80, 1e-12, 'p200 ex · M 0.2 H, 4 A vanishes in 0.01 s → 80 V');
near(I.mutualFromFlux(1500, 3e-3, 5), 0.9, 1e-12, 'p202 ex · 1500 turns, 3 mWb, 5 A → 0.9 H');
near(I.mutualFromFlux(800, 0.6e-3, 6), 0.08, 1e-12, 'p203 ex · slope 10⁻⁴ × 800 → 0.08 H');
near(I.coaxialM(100, 200, Math.PI * 0.0075 ** 2, 0.15, 2e-3), 0.047, 3e-3, 'p204 ex · coaxial solenoids → 0.047 H');

// ---- Lesson Two (b) · self induction ----
near(Math.abs(I.selfEmf(1, 40)) / 40 * 10 / 1, 10, 1e-12, 'sanity');
near(10 / 40, 0.25, 1e-12, 'p209 ex1 · 10 V at 40 A/s → 0.25 H');
near(I.solenoidL(1000, 20e-4, 0.314, 4 * 3.14e-7), 8e-3, 1e-9, 'p209 ex2 · 1000 turns, 20 cm², 31.4 cm → 8 × 10⁻³ H');
near(6 / 0.02, 300, 1e-12, 'p210 ex3 (a) · 300 A/s'); near(0.25 * 6 / 0.02, 75, 1e-12, 'p210 ex3 (b) · 75 A/s'); near((6 - 0.02 * 120) / 12, 0.3, 1e-12, 'p210 ex3 (c) · 0.3 A');
near(I.selfFromFlux(100, 3e-4, 2), 0.015, 1e-12, 'p211 ex4 (a) · L_A = 0.015 H'); near(I.mutualFromFlux(200, 1.5e-4, 2), 0.015, 1e-12, 'p211 ex4 (b) · M = 0.015 H'); near(0.015 * 2 / 0.1, 0.3, 1e-12, 'p211 ex4 (c) · 0.3 V');
near(I.solenoidL(5, Math.PI * 0.04 ** 2, 1.25) / I.solenoidL(8, Math.PI * 0.02 ** 2, 1), 1.25, 1e-12, 'p212 ex5 · L1/L2 = 5/4');
near(I.selfFromFlux(200, 1e-3, 10), 0.02, 1e-12, 'p212 TY2 · L_A 0.02 H'); near(I.mutualFromFlux(800, 1e-4, 10), 8e-3, 1e-12, 'p212 TY2 · M 8 × 10⁻³ H');

// ---- Lesson Three (a) · AC generator (π = 22/7 where the book uses it) ----
{ const P7 = 22 / 7; near(100 * 1e-3 * 0.21 * 2 * P7 * 50, 6.6, 1e-9, 'p218 ex · emf max 6.6 V'); near(6.6 * Math.sin(Math.PI / 6), 3.3, 1e-9, 'p218 ex · 3.3 V at 30°');
  near(3 / 150 / (100 * 20e-4), 0.1, 1e-12, 'p219 ex · B 0.1 T from the slope');
  near(40 / (400 * 0.02 * 2 * P7 * 25), 0.03, 0.07, 'p223 ex · B ≈ 0.03 T (book rounds 0.0318)'); near(4 * Math.sin(2 * Math.PI * 25 * 0.008), 3.8, 0.01, 'p223 ex · I ≈ 3.8 A');
  near(2 * 400 * 0.25 * 0.5 * 4, 400, 1e-12, 'p224 ex · 2NBℓv = 400 V'); near(400 * Math.sin(Math.PI / 4), 282.84, 1e-4, 'p224 ex · 282.84 V at 45°');
  near(100 * 0.07 * 0.06 * 2 * P7 * 25, 66, 1e-9, 'p228 ex · 66 V'); near(100 * 0.07 * 0.06 * 4 * 25, 42, 1e-9, 'p228 ex · average ¼ cycle 42 V');
  near(6 * (20 / (2 * Math.PI)) * (1 - 0.5), 9.55, 1e-3, 'p229 ex · average ⅙ cycle 9.55 V');
  near(200 * 0.2 * 0.02 * 4 * 50, 160, 1e-12, 'p229 TY1 · 160 V'); }
{ const g = I.generator(100, 1e-3, 0.21, 50); near(g.peak, 2 * Math.PI * 50 * 0.021, 1e-12, 'engine peak = NBAω'); near(g.avgHalf / g.peak, 2 / Math.PI, 1e-12, 'engine avg = 2/π peak'); }

// ---- Lesson Three (b) · effective value ----
near(10 / 0.707, 14.14, 1e-3, 'p231 ex · I max 14.14 A'); near(240 / 0.707, 339.46, 1e-4, 'p232 ex · emf max 339.46 V');
near(100 * 2 * Math.SQRT2 / Math.PI, 90, 0.01, 'p233 ex · average ¼ cycle ≈ 90 V');
near(I.effective(250), 176.78, 1e-4, 'p233 ex · emf eff 176.78 V'); near(21600 / 360, 60, 1e-12, 'p233 ex · f 60 Hz'); near(2 * 22 / 7 * 60, 377.14, 1e-4, 'p233 ex · ω 377.14 rad/s');
near(I.effective(250) ** 2 / 10 / 60, 52.08, 1e-3, 'p233 ex · energy per cycle 52.08 J');
near(I.effective(100 * 0.04 * 0.35 * 2 * Math.PI * 25), 110 * Math.SQRT2, 0.005, 'p234 TY1 · 110√2 V');
near(60 / I.effective(300) / 0.7071, 0.4, 0.01, 'p234 TY3 · I max 0.4 A');

// ---- Lesson Four (a) · transformer ----
near(24 / 12, 2, 1e-12, 'p240 ex · I s 2 A'); near(480 * 240 / 12, 9600, 1e-9, 'p240 ex · N p 9600');
near(Math.sqrt(5 / 125), 1 / 5, 1e-12, 'p241 ex · N1/N2 = 1/5');
near(0.9 * 0 + 120 * 4000 / (2400 * 0.9), 222.22, 1e-3, 'p244 ex · N s 222.22'); near(13500 / 120, 112.5, 1e-12, 'p244 ex · I s 112.5 A'); near(13500 / 0.9 / 2400, 6.25, 1e-12, 'p244 ex · I p 6.25 A');
near(0.8 * 150 * 0.25 / 8, 3.75, 1e-12, 'p244 choose · I s 3.75 A'); near(0.8 * 150 * 70 / 8, 1050, 1e-9, 'p244 choose · N p 1050');
near((0.9 * 1 / 50) / (0.75 * 2 / 200), 2.4, 1e-12, 'p245 ex · volts-per-turn ratio 2.4');
near(200 * 12 / 200, 12, 1e-12, 'p246 ex · (N s)1 12'); near((12 * 0.5 + 80 * 1.2) / 200, 0.51, 1e-12, 'p246 ex · I p 0.51 A');
near((100 + 100) * 100 / 80, 250, 1e-12, 'p247 ex · P p 250 W'); near(430 * 0.2 / (200 * 0.5), 0.86, 1e-12, 'p247 TY · η 86%');
near(0.25 * 2 / 0.8, 0.625, 1e-12, 'p248 TY · I p 0.625 A');

// ---- Lesson Four (b) · transmission & motor ----
near(4e6 / 2e4, 200, 1e-12, 'p249 ex · I 200 A'); near(200 * 0.5, 100, 1e-12, 'p249 ex · drop 100 V'); near(200 ** 2 * 0.5, 2e4, 1e-9, 'p249 ex · loss 2e4 W');
near(300e3 / 1200 * 0.8, 200, 1e-12, 'p249 TY · drop 200 V'); near((300e3 - (300e3 / 1200) ** 2 * 0.8) / 300e3 * 100, 83.33, 1e-3, 'p249 TY · efficiency 83.33%');

console.log(fails ? `\n${fails} FAILED` : '\nALL PASS');
process.exit(fails ? 1 : 0);
