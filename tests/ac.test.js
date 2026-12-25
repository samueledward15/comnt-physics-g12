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

// ---- Lesson One (b) · inductor ----
near(A.xl(50, 0.7) * (22 / 7) / Math.PI, 220, 1e-9, 'p263 ex · X_L = 220 Ω (π = 22/7)'); near(200 / 220, 0.909, 1e-3, 'p263 ex · I = 0.91 A');
{ const L = 4 * Math.PI * 1e-7 * 10e-4 * 5000 ** 2 / (0.25 * Math.PI); near(L, 0.04, 1e-12, 'p264 ex · L = 0.04 H'); near(A.xl(50, L), 12.57, 1e-3, 'p264 ex · X_L = 12.57 Ω'); near(150 / A.xl(50, L), 11.93, 1e-3, 'p264 ex · I = 11.93 A'); }
near((200 / 0.8) / (100 / 0.8), 2, 1e-12, 'p264 ex · ω_a/ω_b = 2');
near(30 / 5 / (120 * Math.PI), 0.016, 0.01, 'p265 TY1 · L ≈ 0.016 H');
{ const L = 0.002 * (22 / 7) * 0.022 ** 2 * 100 ** 2 / 0.15, X = 2 * (22 / 7) * 50 * 0.2; near(L, 0.2, 0.02, 'p267 ex · L ≈ 0.2 H'); near(X, 62.86, 1e-3, 'p267 ex · X each 62.86 Ω'); near(3 * X, 188.58, 1e-3, 'p267 ex · series 188.58 Ω'); near(X / 3, 20.95, 1e-3, 'p267 ex · parallel 20.95 Ω'); }
near(20 / (25 / 15 - 1) + 20, 50, 1e-12, 'p269 TY3 · f2 = 50 Hz');

// ---- Lesson One (c) · capacitor ----
near(50e-6 * 60 / 60e-6, 50, 1e-12, 'p272 ex · common voltage 50 V');
{ const X = 1 / (2 * (22 / 7) * 125 * 5e-6); near(X, 254.55, 1e-4, 'p277 ex · X_C = 254.55 Ω'); near(50 / Math.SQRT2 / X, 0.139, 0.01, 'p277 ex · I ≈ 0.14 A'); }
{ const X = 1 / (2 * (22 / 7) * 50 * 140e-6); near(X, 22.73, 1e-3, 'p279 ex · X_C = 22.73 Ω'); near(100 / X, 4.4, 1e-3, 'p279 ex · I = 4.4 A'); }
near(A.CSeries(A.CParallel(9, 9), 9), 6, 1e-12, 'p279 ex · network → 6 μF part');
{ const C = A.CSeries(6, A.CParallel(4, 8)); near(C, 4, 1e-12, 'p280 ex · C total 4 μF'); near(C * 300, 1200, 1e-9, 'p280 ex · Q_x = 1200 μC'); near(4 * (300 - 1200 / 6), 400, 1e-9, 'p280 ex · Q_y = 400 μC'); }
near(A.CParallel(6, A.CSeries(6, 6)), 9, 1e-12, 'p282 TY1 · 9 μF from 6 μF capacitors');

// ---- Lesson Two (a) · RL and RC ----
{ const c = A.circuit({ V: 80, f: 50, R: 40, L: 3 / (10 * Math.PI) }); near(c.Z, 50, 1e-9, 'p285 ex · Z = 50 Ω'); near(c.VR, 64, 1e-9, 'p285 ex · V_R 64 V'); near(c.VL, 48, 1e-9, 'p285 ex · V_L 48 V'); near(c.phi, 36.87, 1e-4, 'p286 ex · θ = 36.87°'); }
{ const I = Math.sqrt(400 / 25), Z = 220 / I, X = Math.sqrt(Z * Z - 625); near(X / (2 * Math.PI * 60), 0.13, 0.01, 'p287 ex · L ≈ 0.13 H'); }
near(Math.sqrt(40 ** 2 - 10 ** 2) / (2 * Math.PI * 50), 0.12, 0.03, 'p288 ex · L ≈ 0.12 H');
near(Math.sqrt(20 ** 2 - 12 ** 2), 16, 1e-12, 'p289 TY1 · V_R = 16 V'); near(A.phase(1, 2, 0), 63.43, 1e-4, 'p289 TY2 · θ = 63.43°');
{ const c = A.circuit({ V: 10, f: 50, R: 30, L: 40 / (2 * Math.PI * 50) }); near(c.P, 1.2, 1e-9, 'p289 TY3 · P = 1.2 W'); }
{ const c = A.circuit({ V: 200, f: 62.5, R: 6000, C: 1e-6 / Math.PI }); near(c.XC, 8000, 1e-9, 'p292 ex · X_C = 8000 Ω'); near(c.VC, 160, 1e-9, 'p292 ex · V_C 160 V'); near(c.VR, 120, 1e-9, 'p292 ex · V_R 120 V'); }
near(Math.sqrt(500 ** 2 - 100 ** 2), 490, 0.001, 'p292 ex · R ≈ 490 Ω'); near(Math.tan(Math.PI / 4) / Math.tan(Math.PI / 6), Math.sqrt(3), 1e-12, 'p293 ex · C2 = √3 C1');
{ const c = A.circuit({ V: 1, f: 60, R: 500, C: 12e-6 }); near(c.Z, 546.7, 0.002, 'p294 TY1 · Z ≈ 547 Ω'); near(-c.phi, 23.8, 0.01, 'p294 TY1 · θ ≈ 23.8°'); }

// ---- Lesson Two (b) · RLC ----
near(Math.hypot(40, 80 - 50), 50, 1e-12, 'p296 ex · V = 50 V'); near(Math.atan(30 / 40) * 180 / Math.PI, 36.87, 1e-3, 'p296 ex · θ = 36.87°');
{ const c = A.circuit({ V: 30, f: 400, R: 90, L: 0.06, C: 5e-6 }); near(c.XL, 150.86, 0.001, 'p297 ex · X_L'); near(c.XC, 79.55, 0.001, 'p297 ex · X_C'); near(c.Z, 114.83, 0.001, 'p297 ex · Z'); near(c.I, 0.26, 0.02, 'p297 ex · I'); near(c.phi, 38.39, 0.002, 'p297 ex · θ'); }
near(Math.atan(Math.sqrt(50 ** 2 - 40 ** 2) / 40) * 180 / Math.PI, 36.87, 1e-3, 'p298 ex · θ = 36.87°');
{ const XL = 200, XC = 200 * Math.tan(Math.PI / 6), Z = Math.hypot(200, XL - XC); near(Z, 217.13, 0.001, 'p299 ex · Z'); near(200 / Z, 0.92, 0.01, 'p299 ex · I = 0.92 A'); }
{ const Z = Math.hypot(20, 30 - 15); near(Z, 25, 1e-12, 'p300 ex · Z = 25'); near(200 / Z, 8, 1e-12, 'p300 ex · I = 8 A'); }
{ const XL = 2 * Math.PI * 50 * 0.1, XC = 107.01; near(Math.hypot(50, XL) / Math.hypot(50, XC), 0.5, 0.01, 'p300 ex · ratio 1/2'); near(1 / (2 * Math.PI * 50 * XC) * 1e6, 29.7, 0.01, 'p301 ex · C ≈ 30 μF'); }
near(Math.atan((3 - 2) / 1) * 180 / Math.PI, 45, 1e-12, 'p302 TY · θ = 45°');

// ---- Lesson Three · resonance & oscillation ----
near(A.resonance(16e-3, 4.9e-6), 568.18, 0.001, 'p305 ex · f = 568.18 Hz');
near(220 / 5, 44, 1e-12, 'p306 ex · R = 44 Ω'); near(5 * 10, 50, 1e-12, 'p306 ex · V_C = 50 V');
near(12 / 3, 4, 1e-12, 'p306 ex · I max = 4 A');
near(18 * (2 / 3) ** 2, 8, 1e-12, 'p307 ex · C2 = 8 μF');
near(A.resonance(1, 1) / A.resonance(1 / 4, 1 / 4), 1 / 4, 1e-12, 'p307 TY1 · quarter L and C → ×4');
near(2 * Math.PI * Math.sqrt(0.25e-3 * 1e-6) / 4 * 1e6, 25, 0.01, 'p311 TY · T/4 ≈ 25 μs');
{ const c = A.circuit({ V: 12, f: A.resonance(0.1, 2e-6), R: 20, L: 0.1, C: 2e-6 }); near(c.Z, 20, 1e-9, 'resonance · Z = R'); near(c.phi, 0, 1e-6, 'resonance · θ = 0'); }

console.log(fails ? `\n${fails} FAILED` : '\nALL PASS');
process.exit(fails ? 1 : 0);
