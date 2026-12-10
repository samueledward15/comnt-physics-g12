// Chapter 2 · field engine checked against El-Moasser 2027 worked examples and Test-yourself answers (printed pages).
const F = require('../labs/field-engine.js');
let fails = 0;
const near = (got, exp, rel, msg) => { const ok = Math.abs(got - exp) <= Math.abs(exp) * rel + 1e-15; if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + msg + '  got ' + (+got.toPrecision(4)) + '  expected ' + exp); };
const W = (x, y, I) => ({ type: 'wire', at: [x, y], I });
const Bm = (s, p) => F.mag(F.B(s, p));

// ---- Lesson 2-1 · flux ----
near(F.flux(0.05, 0.3, 0), 0.015, 1e-9, 'p91 φ perpendicular = BA');
near(Math.abs(F.flux(0.05, 0.3, 90)), 0, 1e-9, 'p91 φ parallel = 0');
near(F.flux(0.05, 0.3, 90 - 30), 7.5e-3, 1e-9, 'p91 φ at 30° with the flux');
near(F.flux(0.05, 2, 30), 0.0866, 1e-3, 'p92 rotate 30° from perpendicular → 0.087 Wb');
near(F.flux(0.05, 2, 60), 0.05, 1e-9, 'p92 rotate 30° from parallel → 0.05 Wb');
near(F.flux(1, 2, 90 - 60) / F.flux(1, 1, 0), 1.732, 1e-3, 'p94 TY1 φM/φP (M: 2A at 60° to the field)');
near(5e-4 / 0.2 / Math.sin(Math.PI / 3), 2.89e-3, 2e-3, 'p95 TY2 B from φ–A slope at 60°');

// ---- straight wire ----
near(F.wireB(10, 0.1), 2e-5, 1e-9, 'p98 ex1 B = μI/2πd');
near(F.wireB(4, 0.05 * Math.sin(Math.PI / 6)), 3.2e-5, 1e-9, 'p98 ex2 d = x sin30');
near(Bm([W(0, 0, 1)], [0.01, 0]) / Bm([W(0, 0, 1)], [-0.03, 0]), 3, 1e-9, 'p100 TY1 Bx/By = 3');
// p100 TY2: wire in the page, current DOWN, external 2e-5 T into the page, a 2 cm left (total 6e-5), b 4 cm right → 0
{ const I = 6e-5 - 2e-5; const cur = I / F.wireB(1, 0.02);  // wire field at a must be 4e-5 into the page
  const s = [{ type: 'line', a: [0, 1], b: [0, -1], I: cur }, { type: 'uniform', B: [0, 0, -2e-5] }];
  near(Math.abs(F.B(s, [-0.02, 0])[2]), 6e-5, 1e-9, 'p100 TY2 total at a'); near(Math.abs(F.B(s, [0.04, 0])[2]), 0, 1e-9, 'p100 TY2 total at b = 0'); }
// p99 example: total at a (d) = 2B → total at b (2d, other side) = B/2
{ const s = [{ type: 'line', a: [0, -1], b: [0, 1], I: 1 }, { type: 'uniform', B: [0, 0, F.wireB(1, 0.1)] }];
  near(F.B(s, [-0.1, 0])[2] / F.B(s, [0.2, 0])[2], 4, 1e-9, 'p99 ex · (B_t)a / (B_t)b = 2B / (B/2)'); }

// ---- two parallel wires & neutral point ----
// p103: 30 cm apart, 20 A and 40 A, point between them 20 cm from the 40 A wire
near(Bm([W(0, 0, 20), W(0.3, 0, 40)], [0.1, 0]), 0, 1e-9, 'p103 same direction → 0');
near(Bm([W(0, 0, 20), W(0.3, 0, -40)], [0.1, 0]), 8e-5, 1e-9, 'p103 opposite → 8e-5 T');
// p103–104: 2 A and 3 A, 0.3 m apart
{ const n = F.neutral([W(0, 0, 2), W(0.3, 0, 3)], [-1, -0.2, 1.3, 0.2]); near(n.length, 1, 0, 'p104a one neutral point'); near(n[0][0], 0.12, 1e-3, 'p104a 0.12 m from the 2 A wire'); }
{ const n = F.neutral([W(0, 0, 2), W(0.3, 0, -3)], [-1.5, -0.2, 1.3, 0.2]); near(n.length, 1, 0, 'p104b one neutral point'); near(n[0][0], -0.6, 1e-3, 'p104b 0.6 m outside, beyond the 2 A wire'); }
near(F.neutral([W(0, 0, 2), W(0.3, 0, -2)], [-3, -1, 3, 1]).length, 0, 0, 'p103 equal & opposite currents → no neutral point');
// p104 ex3: a(2I) y b(I) x c(2I); a–y = d, y–b = d, b–x = 2d, x–c = d. B_x = B → B_y = B/2
{ const s = [W(0, 0, 2), W(2, 0, 1), W(5, 0, 2)]; near(Bm(s, [1, 0]) / Bm(s, [4, 0]), 0.5, 1e-9, 'p104 ex3 B_y = B/2'); }
// p106: perpendicular wires: 40 A ⟂ page 20 cm above X, 22.5 A in the page 20 cm below X → 4.6e-5 T
{ const s = [W(0, 0.2, 40), { type: 'line', a: [-1, -0.2], b: [1, -0.2], I: 22.5 }]; near(Bm(s, [0, 0]), 4.6e-5, 5e-3, 'p106 √(B₁² + B₂²) (book rounds 4.59 → 4.6)'); }
// p107 TY1: vertical wire 2I up, horizontal wire I to the left (crossing at 0,0). Neutral = where |x| = 2|y| with opposite fields
{ const s = [{ type: 'line', a: [0, -5], b: [0, 5], I: 2 }, { type: 'line', a: [5, 0], b: [-5, 0], I: 1 }];
  near(Math.abs(F.B(s, [-6, 3])[2]), 0, 1e-9, 'p107 TY1 point a (6 left, 3 up) is neutral');
  near(Math.abs(F.B(s, [6, 3])[2]) > 0 ? 1 : 0, 1, 0, 'p107 TY1 point c is not'); }
// p107 TY2: y (2I) and z (I) 20 cm apart, x in the middle; move z 5 cm toward y → x neutral
near(Bm([W(0, 0, 2), W(0.15, 0, 1)], [0.1, 0]), 0, 1e-9, 'p107 TY2 (b) move z 5 cm towards y');
// p107 TY3: 6 A ⊙ 4 cm left of x, 3 A ⊗ 2 cm above and below → 3e-5 T
near(Bm([W(-0.04, 0, 6), W(0, 0.02, -3), W(0, -0.02, -3)], [0, 0]), 3e-5, 1e-9, 'p107 TY3 → 3 × 10⁻⁵ T');
// p107 essay: I1 at d, I2 at 2d, x between, same direction → I1/I2 = 1/2
near(Bm([W(0, 0, 1), W(3, 0, 2)], [1, 0]), 0, 1e-9, 'p107 essay I1/I2 = 1/2');

// ---- Lesson 2-2a · circular coil ----
near(F.loopRZ(0.11, 20 * 1.4, 0, 0)[1], 1.6e-4, 1e-3, 'engine loop field at the centre = μNI/2r (p111)');
near(F.loopRZ(0.1, 1, 0, 0.1)[1], F.MU0 * 0.01 / (2 * Math.pow(0.02, 1.5)), 1e-9, 'loop on-axis field μIr²/2(r²+z²)^1.5');
{ // ψ is a stream function: B_z = (1/ρ) ∂ψ/∂ρ
  const a = .05, rho = .03, z = .02, h = 1e-6, dz = (F.loopPsi(a, 1, rho + h, z) - F.loopPsi(a, 1, rho - h, z)) / (2 * h) / rho;
  near(dz, F.loopRZ(a, 1, rho, z)[1], 1e-5, 'ψ derivative matches B_z off-axis'); }
near(F.loopB(1, 1, 0.04 * 4) / F.loopB(1, 4, 0.04), 1 / 16, 1e-9, 'p111 ex2 semicircles: same V, r₁ = 4r → B₂ = 16B');
near(F.loopB(F.arcTurns(270), 40, 0.02), 9.43e-4, 1e-3, 'p112 arc 270° → 9.43 × 10⁻⁴ T');
near(F.ring(8, 0.04, 90, 1, 1).Bt, 0, 1e-9, 'p113 ex1 uniform ring fed at two points → 0');
near(F.ring(8, 0.04, 270, 3, 1).Bt, 3.14e-5, 2e-3, 'p113 ex2 wires x (3A) and y → 3.14 × 10⁻⁵ T');
near(F.loopB(6, 1, 1) / F.loopB(3, 1, 2), 4, 1e-9, 'p114 rewinding 3 → 6 turns: B × 4 (1.2 → 4.8 × 10⁻⁴ T)');
{ const Bc = F.loopB(3, 1, 0.05), I = Bc / F.wireB(1, 0.15); near(I, 28.27, 2e-3, 'p115 (a) wire current for zero field at the centre (book 28.29 A)');
  const s = [{ type: 'loop', at: [0, 0], r: .05, N: 3, I: -1 }, { type: 'line', a: [1, .15], b: [-1, .15], I }];
  near(F.mag(F.B(s, [0, 0])), 0, 1e-9, 'p115 (a) the map engine agrees: B = 0 at the centre');
  near(Bc + F.wireB(I, 0.15), 7.54e-5, 2e-3, 'p115 (b) reversed → 7.54 × 10⁻⁵ T'); }
near(Math.PI * 0.21, 0.66, 1e-2, 'p116 tangent wire: I_wire = π N I_coil → 0.66 A');
near(F.loopB(1, 3, .05) + F.wireB(5, .05), 5.77e-5, 2e-3, 'p117 tangent (a) 5.77 × 10⁻⁵ T');
near(F.loopB(1, 3, .05) - F.wireB(5, .05), 1.77e-5, 3e-3, 'p117 tangent (b) 1.77 × 10⁻⁵ T');
{ const s = [{ type: 'loop', at: [0, .05], r: .05, I: 2 }, { type: 'line', a: [1, 0], b: [-1, 0], I: 2 }];
  near(F.mag(F.B(s, [0, .05])), 1.71e-5, 2e-3, 'p117 ex3 wound ring + wire → 1.71 × 10⁻⁵ T'); }
{ const s = [{ type: 'loop', at: [0, 0], r: .2, I: 5 }, { type: 'wire', at: [.2, 0], I: 20 }];
  near(F.mag(F.B(s, [0, 0])), 2.54e-5, 2e-3, 'p118 wire ⟂ the coil, touching it → 2.54 × 10⁻⁵ T'); }
{ const B1 = F.loopB(300, 10, .4), B2 = F.loopB(400, 6, .3); near(B1 + B2, 9.74e-3, 2e-3, 'p119 (a) concentric, same direction');
  near(Math.hypot(B1, B2), 6.89e-3, 2e-3, 'p119 (b) planes ⟂ → √(B₁² + B₂²)'); }
{ const N = 0.5 / (2 * (22 / 7) * (7 / 22) * 1e-2), I = 1.98e-2 * 2 * (7 / 22) * 1e-2 / (4 * (22 / 7) * 1e-7 * N); near(I, 4, 5e-3, 'p120 TY1 (π = 22/7, book rounds B) → 4 A'); }
near(F.loopB(15, 2, .1) + 1e-5, 1.99e-4, 3e-3, 'p120 TY5 clockwise coil + field into the page → 1.99 × 10⁻⁴ T');
near(F.loopB(F.arcTurns(270), 4, .05 * Math.PI) / F.wireB(1, .2), 12, 1e-9, 'p121 TY6 → 12 A');

// ---- Lesson 2-2b · solenoid ----
near(F.solenoidB(1, 10, 2 * 0.3e-2, 2e-3), 3.33, 2e-3, 'p125 touching turns, iron core → 3.33 T');
near(F.solenoidB(21, 1, .44) * 1.5, 9e-5, 2e-3, 'p125 cut ⅓ off on the same battery → 9 × 10⁻⁵ T');
near(F.solenoidB(10, 2, 1) + F.solenoidB(20, 4, 1), 1.25e-4, 1e-2, 'p126 coaxial same direction (book rounds)');
near(F.solenoidB(20, 4, 1) - F.solenoidB(10, 2, 1), 7.5e-5, 1e-2, 'p126 coaxial opposite (book rounds)');
near(F.solenoidB(100, 2, .5) + F.loopB(20, 1, .15), 5.868e-4, 2e-3, 'p127 solenoid + coil same direction');
near(F.solenoidB(100, 2, .5) - F.loopB(20, 1, .15), 4.192e-4, 2e-3, 'p127 solenoid + coil opposite');
near(3e-2 * 2 * 5 / 100, 3e-3, 1e-9, 'p128 coil → solenoid: B_c/B_s = ℓ/2r');
near(Math.hypot(F.wireB(50, .2), F.solenoidB(100, .7, 1)), 1.01e-4, 3e-3, 'p128 wire ∥ axis → 1.01 × 10⁻⁴ T');
near(8e-4 / 40 / F.MU0, 16, 1e-2, 'p129 TY1 I from the B–n slope ≈ 16 A');
near(F.solenoidB(200, 2, .2), 2.51e-3, 2e-3, '2-2b challenge');

// ---- formula helpers used later in the chapter ----
near(F.loopB(20, 1.4, 0.11), 1.6e-4, 1e-3, 'p111 loop B = μNI/2r');
near(F.solenoidB(800, 0.7, 0.2), 3.52e-3, 1e-3, 'p123 solenoid B = μNI/L');

console.log(fails ? `\n${fails} FAILED` : '\nALL PASS'); process.exit(fails ? 1 : 0);
