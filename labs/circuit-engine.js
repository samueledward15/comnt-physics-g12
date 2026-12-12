/* Comnt Circuit Engine — one DC solver behind every circuit drawing, lab, example and game.
 *
 * A circuit is a list of parts placed on a grid. Each part joins two grid points a=[x,y] and b=[x,y];
 * points with the same coordinates are the same node. Nothing else defines connectivity.
 *
 *   { id:'B1', type:'battery', a:[0,2], b:[0,0], emf:6, r:0 }   // a = − terminal, b = + terminal
 *   { id:'R1', type:'resistor', a:[0,0], b:[3,0], R:6 }
 *   { id:'L1', type:'lamp',     a:..., b:..., R:12, P0:3 }      // P0 = power at "full" brightness (W)
 *   { id:'Rh', type:'rheostat', a:..., b:..., R:20, max:50 }     // a variable resistor (R is its current value)
 *   { id:'A1', type:'ammeter',  a:..., b:..., r:0 }             // ideal by default
 *   { id:'V1', type:'voltmeter',a:..., b:..., Rv:Infinity }     // ideal by default (draws no current)
 *   { id:'K1', type:'switch',   a:..., b:..., closed:true }
 *   { id:'w1', type:'wire',     a:..., b:... }
 *
 * solve(parts) → { ok, nodes:{key:V}, parts:{id:{I, V, P, ...}} }
 *   I  : current from a → b through the part (A). For a battery that is from − to + inside it,
 *        so I > 0 means the battery is discharging (giving energy), I < 0 means it is charging.
 *   V  : V(a) − V(b)  for passive parts; terminal voltage V(+) − V(−) for batteries.
 *   P  : power used (passive) or delivered to the circuit (battery: emf·I − I²r).
 * Method: modified nodal analysis with partial-pivot Gaussian elimination.
 * Zero-resistance parts (wire, closed switch, ideal ammeter, ideal battery) are 0-ohm "sources"
 * so their currents come out exactly; open parts are left out. */
(function (root) {
  'use strict';
  const key = p => p[0] + ',' + p[1];
  const ZERO_R = new Set(['wire', 'ammeter']);

  function solve(parts, opts) {
    opts = opts || {};
    const ground = opts.ground;                         // optional grid point held at 0 V
    const map = new Map(), order = [];
    const nodeOf = p => { const k = key(p); if (!map.has(k)) { map.set(k, map.size); order.push(k); } return map.get(k); };
    parts.forEach(p => { nodeOf(p.a); nodeOf(p.b); });
    const N = map.size;

    // which parts become 0-ohm voltage sources (extra unknown = their current a→b)
    const src = [];
    parts.forEach(p => {
      const t = p.type;
      if (t === 'switch' && !p.closed) return;
      if (t === 'voltmeter' && !(isFinite(p.Rv) && p.Rv > 0)) return;
      if (t === 'switch' || (ZERO_R.has(t) && !(p.r > 0)) || (t === 'battery' && !(p.r > 0))) src.push(p);
    });
    const M = N + src.length;
    const A = Array.from({ length: M }, () => new Float64Array(M)), z = new Float64Array(M);
    const G = (i, j, g) => { A[i][i] += g; A[j][j] += g; A[i][j] -= g; A[j][i] -= g; };
    const GMIN = 1e-12;                                 // keeps floating pieces solvable
    for (let i = 0; i < N; i++) A[i][i] += GMIN;

    parts.forEach(p => {
      const i = nodeOf(p.a), j = nodeOf(p.b), t = p.type;
      if (t === 'resistor' || t === 'lamp' || t === 'rheostat') G(i, j, 1 / Math.max(p.R, 1e-9));
      else if (t === 'voltmeter' && isFinite(p.Rv) && p.Rv > 0) G(i, j, 1 / p.Rv);
      else if (t === 'ammeter' && p.r > 0) G(i, j, 1 / p.r);
      else if (t === 'battery' && p.r > 0) {           // Norton: emf/r pushed from a(−) to b(+), with 1/r across
        G(i, j, 1 / p.r); z[j] += p.emf / p.r; z[i] -= p.emf / p.r;
      }
    });
    src.forEach((p, k) => {
      const i = nodeOf(p.a), j = nodeOf(p.b), r = N + k;
      // unknown x[r] = current a→b. KCL: leaves i, enters j.  Constraint: V(b) − V(a) = emf (0 for wires)
      A[i][r] += 1; A[j][r] -= 1;
      A[r][j] += 1; A[r][i] -= 1;
      z[r] = p.type === 'battery' ? p.emf : 0;
    });
    // ground: chosen point, else the − terminal of the first battery, else node 0
    const bat = parts.find(p => p.type === 'battery');
    const g = ground ? nodeOf(ground) : bat ? nodeOf(bat.a) : 0;
    for (let c = 0; c < M; c++) A[g][c] = 0; A[g][g] = 1; z[g] = 0;

    const x = gauss(A, z);
    if (!x && !opts.soft) return softSolve(parts, opts);
    if (!x) return { ok: false, error: 'This circuit cannot be solved (a loop of ideal wires or batteries?)' };

    const V = n => x[n], out = {}, nodes = {};
    order.forEach((k, n) => nodes[k] = clean(V(n)));
    let shorted = false;
    parts.forEach(p => {
      const i = nodeOf(p.a), j = nodeOf(p.b), t = p.type, Vab = V(i) - V(j);
      const k = src.indexOf(p);
      let I = 0, r;
      if (k >= 0) I = x[N + k];
      else if (t === 'resistor' || t === 'lamp' || t === 'rheostat') I = Vab / Math.max(p.R, 1e-9);
      else if (t === 'voltmeter' && isFinite(p.Rv) && p.Rv > 0) I = Vab / p.Rv;
      else if (t === 'ammeter' && p.r > 0) I = Vab / p.r;
      else if (t === 'battery' && p.r > 0) I = (p.emf - (V(j) - V(i))) / p.r;
      I = clean(I);
      r = { I, V: clean(Vab) };
      if (t === 'battery') {
        r.V = clean(V(j) - V(i));                        // terminal voltage
        r.P = clean(p.emf * I - I * I * (p.r || 0));     // delivered to the outside circuit
        r.Pemf = clean(p.emf * I);
        r.state = Math.abs(I) < 1e-9 ? 'idle' : I > 0 ? 'discharging' : 'charging';
        if (!(p.r > 0) && Math.abs(I) > 1e6) shorted = true;
      } else {
        r.P = clean(Vab * I);
      }
      if (t === 'ammeter') r.reading = Math.abs(I);
      if (t === 'voltmeter') r.reading = Math.abs(clean(Vab));
      if (t === 'lamp') r.glow = Math.min(1, Math.abs(r.P) / (p.P0 || 1));
      out[p.id] = r;
    });
    return { ok: true, nodes, parts: out, shorted };
  }

  /* A loop made only of 0-Ω parts (two wires side by side, a wire across a closed switch…) leaves the
   * exact system singular. Then every wire, closed switch and ideal ammeter gets a tiny resistance and the
   * circuit is solved again; currents below a millionth of the largest one are read as zero. */
  const SOFT = 1e-6;
  function softSolve(parts, opts) {
    const soft = parts.map(p => (p.type === 'wire' || (p.type === 'switch' && p.closed) || (p.type === 'ammeter' && !(p.r > 0)))
      ? Object.assign({}, p, { type: 'resistor', R: SOFT, _was: p.type }) : p);
    const res = solve(soft, Object.assign({}, opts, { soft: true }));
    if (!res.ok) return res;
    const Imax = Math.max(0, ...Object.values(res.parts).map(r => Math.abs(r.I)));
    parts.forEach(p => {
      const r = res.parts[p.id];
      if (Math.abs(r.I) < 1e-6 * Imax) { r.I = 0; r.P = 0; if (p.type !== 'battery') r.V = clean(r.V); }
      if (p.type === 'battery' && !(p.r > 0) && Math.abs(r.I) > 1e5) res.shorted = true;
      if (p.type === 'wire' || p.type === 'switch' || p.type === 'ammeter') { r.V = 0; r.P = 0; }
      if (p.type === 'ammeter') r.reading = Math.abs(r.I);
      if (p.type === 'lamp') r.glow = Math.min(1, Math.abs(r.P) / (p.P0 || 1));
    });
    res.soft = true;
    return res;
  }

  function gauss(A, b) {
    const n = b.length;
    for (let c = 0; c < n; c++) {
      let piv = c, best = Math.abs(A[c][c]);
      for (let r = c + 1; r < n; r++) { const v = Math.abs(A[r][c]); if (v > best) { best = v; piv = r; } }
      if (best < 1e-15) return null;
      if (piv !== c) { [A[c], A[piv]] = [A[piv], A[c]]; [b[c], b[piv]] = [b[piv], b[c]]; }
      for (let r = c + 1; r < n; r++) {
        const f = A[r][c] / A[c][c]; if (!f) continue;
        for (let k = c; k < n; k++) A[r][k] -= f * A[c][k];
        b[r] -= f * b[c];
      }
    }
    const x = new Float64Array(n);
    for (let r = n - 1; r >= 0; r--) { let s = b[r]; for (let k = r + 1; k < n; k++) s -= A[r][k] * x[k]; x[r] = s / A[r][r]; }
    return x;
  }
  const clean = v => Math.abs(v) < 1e-10 ? 0 : +v.toPrecision(12);

  /* Equivalent resistance seen between two grid points (a test source of 1 V, every battery set to emf 0). */
  function Req(parts, p1, p2) {
    const test = parts.map(p => p.type === 'battery' ? Object.assign({}, p, { emf: 0, type: (p.r > 0 ? 'resistor' : 'wire'), R: p.r }) : p)
      .filter(p => p.type !== 'voltmeter' || (isFinite(p.Rv) && p.Rv > 0));
    test.push({ id: '__t', type: 'battery', a: p2, b: p1, emf: 1, r: 0 });
    const s = solve(test, { ground: p2 });
    if (!s.ok) return NaN;
    const I = s.parts.__t.I;
    return Math.abs(I) < 1e-12 ? Infinity : clean(1 / I);
  }

  /* Number formatting the way the book writes it: 3 significant figures, SI prefixes. */
  function fmt(v, unit, sig) {
    sig = sig || 3;
    if (v == null || Number.isNaN(v)) return '—';
    if (!isFinite(v)) return '∞ ' + unit;
    if (v === 0) return '0 ' + unit;
    const a = Math.abs(v);
    // the book writes 0.5 A, 0.1 Ω, 1.95 V; prefixes only for very large or very small values
    let m = 1, s = '';
    if (a >= 1e6) { m = 1e6; s = 'M'; }
    else if (a >= 1e4 || (unit === 'Ω' && a >= 1e3)) { m = 1e3; s = 'k'; }
    else if (a < 1e-2 && unit !== 'Ω') { if (a >= 1e-3 * 0.9995) { m = 1e-3; s = 'm'; } else { m = 1e-6; s = 'μ'; } }
    return +(v / m).toPrecision(sig) + ' ' + s + unit;
  }

  const API = { solve, Req, fmt, key };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.ComntCircuit = Object.assign(root.ComntCircuit || {}, API);
})(typeof window !== 'undefined' ? window : globalThis);
