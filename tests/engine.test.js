const C = require('../labs/circuit-engine.js');
let fails = 0;
const near = (got, exp, tol, msg) => { const ok = Math.abs(got - exp) <= tol; if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + msg + '  got ' + got + '  expected ' + exp); };

// p65: cell emf 2 V, r = 0.1 Ω, R = 3.9 Ω  → I = 0.5 A, terminal V = 1.95 V
let s = C.solve([
  { id: 'B', type: 'battery', a: [0, 1], b: [0, 0], emf: 2, r: 0.1 },
  { id: 'R', type: 'resistor', a: [0, 0], b: [1, 0], R: 3.9 },
  { id: 'w', type: 'wire', a: [1, 0], b: [1, 1] },
  { id: 'w2', type: 'wire', a: [1, 1], b: [0, 1] }]);
near(s.parts.B.I, 0.5, 1e-9, 'p65 closed-circuit current');
near(s.parts.B.V, 1.95, 1e-9, 'p65 terminal voltage V = VB − Ir');

// p80 Kirchhoff: left 6 V + 2 Ω, middle 2 V + 3 Ω, right 5 Ω  → I1 = 1.226, I2 = −0.516, I3 = 0.71
// top rail y=0, bottom rail y=2, branches at x = 0, 2, 4. Both batteries + toward the top.
s = C.solve([
  { id: 'B1', type: 'battery', a: [0, 2], b: [0, 1], emf: 6, r: 0 },
  { id: 'R1', type: 'resistor', a: [0, 1], b: [0, 0], R: 2 },
  { id: 'B2', type: 'battery', a: [2, 2], b: [2, 1], emf: 2, r: 0 },
  { id: 'R2', type: 'resistor', a: [2, 1], b: [2, 0], R: 3 },
  { id: 'R3', type: 'resistor', a: [4, 0], b: [4, 2], R: 5 },
  { id: 't1', type: 'wire', a: [0, 0], b: [2, 0] }, { id: 't2', type: 'wire', a: [2, 0], b: [4, 0] },
  { id: 'b1', type: 'wire', a: [0, 2], b: [2, 2] }, { id: 'b2', type: 'wire', a: [2, 2], b: [4, 2] }]);
near(s.parts.R1.I, 1.226, 5e-4, 'p80 I1 (up the 6 V branch)');
near(s.parts.R2.I, -0.516, 5e-4, 'p80 I2 (negative = opposite to assumed)');
near(s.parts.R3.I, 0.71, 5e-3, 'p80 I3 (down the 5 Ω)');
near(s.nodes['0,0'] - s.nodes['0,1'] + 0 , -1.226*2, 1e-3, 'p80 drop across 2 Ω');
const P = ['R1','R2','R3'].reduce((t,k)=>t+s.parts[k].P,0);
near(P, 6.33, 0.01, 'p80 total power in resistors');

// p82: left 15 V r=1 + 9.5 Ω (up), middle 10 V r=0.5 (driving down), right 3 V r=0.1 + 1.4 Ω (up)
s = C.solve([
  { id: 'B1', type: 'battery', a: [0, 2], b: [0, 1], emf: 15, r: 1 },
  { id: 'R1', type: 'resistor', a: [0, 1], b: [0, 0], R: 9.5 },
  { id: 'B2', type: 'battery', a: [2, 0], b: [2, 2], emf: 10, r: 0.5 },
  { id: 'B3', type: 'battery', a: [4, 2], b: [4, 1], emf: 3, r: 0.1 },
  { id: 'R3', type: 'resistor', a: [4, 1], b: [4, 0], R: 1.4 },
  { id: 't1', type: 'wire', a: [0, 0], b: [2, 0] }, { id: 't2', type: 'wire', a: [2, 0], b: [4, 0] },
  { id: 'b1', type: 'wire', a: [0, 2], b: [2, 2] }, { id: 'b2', type: 'wire', a: [2, 2], b: [4, 2] }]);
near(s.parts.B1.I, 2, 1e-9, 'p82 I1');
near(s.parts.B2.I, 8, 1e-9, 'p82 I through 10 V cell');
near(s.parts.B3.I, 6, 1e-9, 'p82 I3');

// Ohm's law experiment: ammeter in series, voltmeter across R, rheostat; open switch → zero
const ohm = (closed) => C.solve([
  { id: 'B', type: 'battery', a: [0, 2], b: [0, 0], emf: 12, r: 0 },
  { id: 'K', type: 'switch', a: [0, 0], b: [1, 0], closed },
  { id: 'A', type: 'ammeter', a: [1, 0], b: [2, 0] },
  { id: 'R', type: 'resistor', a: [2, 0], b: [4, 0], R: 6 },
  { id: 'V', type: 'voltmeter', a: [2, -1], b: [4, -1] },
  { id: 'v1', type: 'wire', a: [2, 0], b: [2, -1] }, { id: 'v2', type: 'wire', a: [4, 0], b: [4, -1] },
  { id: 'Rh', type: 'rheostat', a: [4, 0], b: [4, 2], R: 6, max: 20 },
  { id: 'w', type: 'wire', a: [4, 2], b: [0, 2] }]);
s = ohm(true);
near(s.parts.A.reading, 1, 1e-9, 'ammeter reading 12/(6+6)');
near(s.parts.V.reading, 6, 1e-9, 'voltmeter across R');
near(s.parts.V.I, 0, 1e-12, 'ideal voltmeter takes no current');
s = ohm(false);
near(s.parts.A.reading, 0, 1e-9, 'open switch → no current');
near(s.parts.K.V, 12, 1e-6, 'open switch carries the whole emf');

// Req: 3 Ω in series with (6 ∥ 3) = 5 Ω ; parallel 6∥6∥6 = 2
const net = [
  { id: 'a', type: 'resistor', a: [0, 0], b: [1, 0], R: 3 },
  { id: 'b', type: 'resistor', a: [1, 0], b: [2, 0], R: 6 },
  { id: 'c', type: 'resistor', a: [1, 0], b: [2, 0.0001], R: 3 },
  { id: 'w', type: 'wire', a: [2, 0.0001], b: [2, 0] }];
near(C.Req(net, [0, 0], [2, 0]), 5, 1e-9, 'Req series + parallel');
near(C.Req([1,2,3].map(i=>({id:'r'+i,type:'resistor',a:[0,0],b:[1,0],R:6})), [0,0],[1,0]), 2, 1e-9, 'Req three 6 Ω in parallel');
// a shorted resistor (wire across it) carries no current
s = C.solve([{ id: 'B', type: 'battery', a: [0, 1], b: [0, 0], emf: 9, r: 1 },
  { id: 'R1', type: 'resistor', a: [0, 0], b: [1, 0], R: 2 },
  { id: 'R2', type: 'resistor', a: [1, 0], b: [1, 1], R: 4 },
  { id: 's', type: 'wire', a: [1, 0], b: [1.0001, 1] }, { id: 's2', type: 'wire', a: [1.0001, 1], b: [1, 1] },
  { id: 'w', type: 'wire', a: [1, 1], b: [0, 1] }]);
near(s.parts.R2.I, 0, 1e-9, 'shorted resistor gets no current');
near(s.parts.B.I, 3, 1e-9, 'current = 9/(2+1)');

// ---- lesson 1-2a (book pp. 38–44), built from the lesson's own circuits
{
  global.window = { ComntCircuit: C }; require('../labs/ch1-data.js'); const E = window.EK.circuits;
  const sq = E.square.parts(), re = E.rect.parts();
  near(C.Req(sq, [2.8, 0], [2.8, 2.2]), 24, 1e-6, 'p43 square a–b'); near(C.Req(sq, [2.8, 0], [0, 2.2]), 21, 1e-6, 'p43 square a–c');
  near(C.Req(re, [0, 2.2], [1.5, 2.2]), 5, 1e-6, 'p44 TY e–d'); near(C.Req(re, [1.5, 2.2], [3, 0]), 8, 1e-6, 'p44 TY d–b');
  let r = C.solve(E.exSeries.parts()); near(r.parts.B.I, 0.25, 1e-6, 'p39 series I'); near(r.parts.R3.V, 21.25, 1e-6, 'p39 V across 85 Ω');
  r = C.solve(E.exParallel.parts()); near(r.parts.B.I, 2.972, 1e-3, 'p41 parallel total I'); near(45 / r.parts.B.I, 15.14, 5e-3, "p41 R'");
  r = C.solve(E.tyxyz.parts()); near(r.parts.R1.I / r.parts.R3.I, 3, 1e-9, 'p43 TY 6:3:2');
}

// ---- lesson 1-2b (book pp. 50–63)
{
  const E = window.EK.circuits, sw = (c, on) => { const p = c.parts(); p.find(x => x.id === 'K').closed = on; return C.solve(p); };
  let r = C.solve(E.bridge.parts()); near(r.parts.B.I, 3, 1e-6, 'p50 total I'); near(r.parts.R5.I, 0, 1e-9, 'p50 no current in 20 Ω');
  near(sw(E.ex56, false).parts.A.reading / sw(E.ex56, true).parts.A.reading, 1.2, 1e-6, 'p56 ammeter ratio 6/5');
  r = C.solve(E.ex54.parts()); near(r.parts.RA.I, 4 / 3, 1e-6, 'p54 I_A'); near(r.parts.RB.I, 2 / 3, 1e-6, 'p54 I_B');
  r = C.solve(E.ex55.parts()); near(r.parts.B.I, 1.5, 1e-6, 'p55 total I'); near(r.parts.R24.I, 0.3, 1e-6, 'p56 I in 24 Ω');
  r = C.solve(E.xyz.parts()); near(r.parts.Lz.P / r.parts.Lx.P, 4, 1e-6, 'p60 bulbs 1:1:4');
  r = C.solve(E.ex58.parts()); near(50 / r.parts.B.I, 16.667, 1e-3, "p58 R'");
  near(sw(E.four, true).parts.LA.P, 1.92, 1e-6, 'p63 A dims'); near(sw(E.four, true).parts.LB.P, 4.32, 1e-6, 'p63 B brightens');
}

// ---- lesson 1-3 (book pp. 67–72)
{
  const E = window.EK.circuits;
  let r = C.solve(E.cell67.parts()); near(r.parts.A.reading, 0.5, 1e-6, 'p67 I'); near(r.parts.V.reading, 1.95, 1e-6, 'p67 V = VB − Ir');
  let p = E.cell69.parts(); near(C.solve(p).parts.V.reading, 24, 1e-6, 'p69 open: V = VB');
  p.find(x => x.id === 'K').closed = true; r = C.solve(p); near(r.parts.V.reading, 20, 1e-6, 'p70 closed V'); near(r.parts.A.reading, 2, 1e-6, 'p70 closed I');
  p.find(x => x.id === 'R').R = 4; r = C.solve(p); near(r.parts.A.reading, 4, 1e-6, 'p70 R = 4 Ω: I'); near(r.parts.V.reading, 16, 1e-6, 'p70 R = 4 Ω: V');
  r = C.solve(E.aid.parts()); near(r.parts.B1.V, 9, 1e-6, 'p71 aiding V1'); near(r.parts.B2.V, 11, 1e-6, 'p71 aiding V2');
  r = C.solve(E.oppose.parts()); near(r.parts.B1.V, 22, 1e-6, 'p71 opposing V1'); near(r.parts.B2.V, 13, 1e-6, 'p72 charging V2 = VB + Ir');
}

// ---- lesson 1-4 (book pp. 80–84)
{
  const E = window.EK.circuits;
  let r = C.solve(E.ex82.parts()); near(r.parts.R1.I, 1.226, 5e-4, 'p84 I1'); near(r.parts.R2.I, -0.516, 5e-4, 'p84 I2 (negative)'); near(r.nodes['0,0'] - r.nodes['0,2.6'], 3.548, 5e-3, 'p84 V_ab');
  r = C.solve(E.ex84.parts()); near(r.parts.B2.I, 8, 1e-6, 'p84 three-branch I2 = 8 A'); near(r.parts.R3.I, 6, 1e-6, 'p84 three-branch I3 = 6 A');
  r = C.solve(E.ex80.parts()); near(r.parts.R4.I, 1.5, 1e-6, 'p81 I1 = 1.5 A'); near(r.parts.R2.I, 0.5, 1e-6, 'p81 |I2| = 0.5 A'); near(r.parts.R3.I, 2, 1e-6, 'p81 I3 = 2 A');
}
console.log(fails ? fails + ' FAILED' : 'ALL PASS');
