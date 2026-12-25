// Chapter 4 · AC engine: physics self-checks + El-Moasser 2027 answers by printed page.
const A = require('../labs/ac-engine.js');
let fails = 0;
const near = (got, exp, rel, msg) => { const ok = Math.abs(got - exp) <= Math.abs(exp) * rel + 1e-12; if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + msg + '  got ' + (+(+got).toPrecision(5)) + '  expected ' + exp); };
const yes = (c, msg) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + msg); };

// ---- engine ----
near(A.xl(50, 0.1), 31.416, 1e-4, 'X_L = 2πfL'); near(A.xc(50, 100e-6), 31.831, 1e-4, 'X_C = 1/2πfC');
near(A.z(30, 60, 20), 50, 1e-12, 'Z = √(R² + (X_L − X_C)²)'); near(A.phase(30, 70, 40), 45, 1e-12, 'θ = tan⁻¹((X_L − X_C)/R)');
near(A.LSeries(1, 2, 3), 6, 1e-12, 'L series'); near(A.LParallel(2, 2), 1, 1e-12, 'L parallel'); near(A.CSeries(6, 3), 2, 1e-12, 'C series'); near(A.CParallel(6, 3), 9, 1e-12, 'C parallel');
near(A.resonance(0.1, 1e-6), 503.29, 1e-4, 'f₀ = 1/2π√(LC)');
{ const c = A.circuit({ V: 100, f: 50, R: 30, L: 0, C: 0 }); near(c.I, 100 / 30, 1e-12, 'R only: I = V/R'); near(c.phi, 0, 1e-12, 'R only: in phase'); }
{ const f0 = A.resonance(0.2, 20e-6), c = A.circuit({ V: 50, f: f0, R: 10, L: 0.2, C: 20e-6 }); near(c.Z, 10, 1e-9, 'at resonance Z = R'); yes(c.kind === 'ohmic', 'at resonance the circuit is ohmic'); }

// ---- Lesson One (a) · hot-wire ammeter ----
near(1 * (2 / 1) ** 2, 4, 1e-12, 'p258 ex · 2 A deflects 4 divisions when 1 A deflects 1');

console.log(fails ? `\n${fails} FAILED` : '\nALL PASS');
process.exit(fails ? 1 : 0);
