/* Comnt Field Engine — one magnetic-field solver behind every Chapter 2 drawing, lab, example and test.
 *
 * Positions are in metres, currents in amperes, B in tesla. The page is the x–y plane, z points out of the page.
 * A setup is a list of sources:
 *   { type:'wire',    at:[x,y], I:+5 }          // long straight wire ⟂ page. I > 0 = out of the page (⊙), I < 0 = into (⊗)
 *   { type:'line',    a:[x,y], b:[x,y], I:2 }   // long straight wire lying IN the page, current flows a → b
 *   { type:'uniform', B:[Bx,By,Bz] }            // external uniform field (Earth, a magnet, "× × ×" region)
 *   { type:'loop',    at:[x,y], r, I, N }       // circular coil lying IN the page. I > 0 = anticlockwise as seen → ⊙ at its centre
 *
 * Side view of coils (the plane through their common axis): loopRZ / loopPsi give the exact field of one loop
 * (elliptic integrals); the level lines of Σψ are the field lines of a loop or a solenoid.
 *
 * B(sources, p)        → [Bx, By, Bz] at point p (superposition)
 * Az(sources, p)       → z-vector potential of ⟂-wires + in-plane uniform field; its level lines ARE the field lines
 * neutral(sources, box)→ points where |B| = 0 inside box [x0,y0,x1,y1]
 * Formula helpers (same numbers the book uses): wireB, loopB, arcTurns, solenoidB, flux, force, mutual, torque, dipole.
 * μ defaults to μ_air = 4π × 10⁻⁷ Wb/A·m; pass mu to change the medium. */
(function (root) {
  'use strict';
  const MU0 = 4 * Math.PI * 1e-7, rad = d => d * Math.PI / 180;

  function B(src, p, mu) {
    mu = mu || MU0; let bx = 0, by = 0, bz = 0;
    for (const s of src) {
      if (s.type === 'wire') {
        const dx = p[0] - s.at[0], dy = p[1] - s.at[1], r2 = dx * dx + dy * dy; if (r2 < 1e-14) continue;
        const k = (s.mu || mu) * s.I / (2 * Math.PI * r2);   // right-hand rule: ⊙ current → counter-clockwise field
        bx += -k * dy; by += k * dx;
      } else if (s.type === 'line') {
        const ux = s.b[0] - s.a[0], uy = s.b[1] - s.a[1], L = Math.hypot(ux, uy);
        const cross = (ux * (p[1] - s.a[1]) - uy * (p[0] - s.a[0])) / L;   // > 0 → point is to the LEFT of the current
        if (Math.abs(cross) < 1e-9) continue;
        bz += (s.mu || mu) * s.I / (2 * Math.PI * cross);  // left of the current: out of the page (+z)
      } else if (s.type === 'uniform') { bx += s.B[0] || 0; by += s.B[1] || 0; bz += s.B[2] || 0; }
      else if (s.type === 'loop') {
        const rho = Math.hypot(p[0] - s.at[0], p[1] - s.at[1]); if (Math.abs(rho - s.r) < 1e-6 * s.r) continue;
        bz += (s.N || 1) * loopRZ(s.r, s.I, rho, 0, s.mu || mu)[1];
      }
    }
    return [bx, by, bz];
  }
  // complete elliptic integrals K(m), E(m), m = k² (arithmetic–geometric mean)
  function ellipKE(m) {
    let a = 1, b = Math.sqrt(1 - m), c2 = m, sum = c2 / 2, pw = 0.5;
    for (let i = 0; i < 30 && Math.abs(a - b) > 1e-15; i++) { const an = (a + b) / 2, cn = (a - b) / 2; b = Math.sqrt(a * b); a = an; pw *= 2; sum += pw * cn * cn; }
    const K = Math.PI / (2 * a); return [K, K * (1 - sum)];
  }
  // one circular loop, radius a, in the plane z = 0, axis = z. I > 0 → B along +z at the centre.  → [B_rho, B_z]
  function loopRZ(a, I, rho, z, mu) {
    mu = mu || MU0; rho = Math.abs(rho);
    const r2 = rho * rho + z * z, al2 = a * a + r2 - 2 * a * rho, be2 = a * a + r2 + 2 * a * rho, be = Math.sqrt(be2);
    if (al2 < 1e-18) return [0, 0];
    const [K, E] = ellipKE(1 - al2 / be2), C = mu * I / Math.PI;
    const Bz = C / (2 * al2 * be) * ((a * a - r2) * E + al2 * K);
    const Br = rho < 1e-12 ? 0 : C * z / (2 * al2 * be * rho) * ((a * a + r2) * E - al2 * K);
    return [Br, Bz];
  }
  // Stokes stream function ψ = ρ·A_φ (its level lines are the field lines in the side view)
  function loopPsi(a, I, rho, z, mu) {
    mu = mu || MU0; rho = Math.abs(rho); if (rho < 1e-12) return 0;
    const m = 4 * a * rho / ((a + rho) ** 2 + z * z); if (m >= 1) return Infinity;
    const [K, E] = ellipKE(m), k = Math.sqrt(m);
    return rho * mu * I / (Math.PI * k) * Math.sqrt(a / rho) * ((1 - m / 2) * K - E);
  }
  const mag = v => Math.hypot(v[0], v[1], v[2]);

  function Az(src, p, mu) {
    mu = mu || MU0; let a = 0;
    for (const s of src) {
      if (s.type === 'wire') { const r = Math.hypot(p[0] - s.at[0], p[1] - s.at[1]) || 1e-9; a += -(s.mu || mu) * s.I / (2 * Math.PI) * Math.log(r); }
      else if (s.type === 'uniform') a += (s.B[0] || 0) * p[1] - (s.B[1] || 0) * p[0];
    }
    return a;
  }

  // Zeros of |B|: coarse grid → local minima → Newton-free refinement by shrinking pattern search.
  function neutral(src, box, mu) {
    const [x0, y0, x1, y1] = box, n = 120, hx = (x1 - x0) / n, hy = (y1 - y0) / n, out = [];
    const f = (x, y) => mag(B(src, [x, y], mu));
    const g = []; for (let j = 0; j <= n; j++) { g.push([]); for (let i = 0; i <= n; i++) g[j].push(f(x0 + i * hx, y0 + j * hy)); }
    let scale = 0; g.forEach(r => r.forEach(v => { if (isFinite(v)) scale = Math.max(scale, v); }));
    for (let j = 1; j < n; j++) for (let i = 1; i < n; i++) {
      const v = g[j][i]; let min = true;
      for (let dj = -1; dj <= 1 && min; dj++) for (let di = -1; di <= 1; di++) if ((di || dj) && g[j + dj][i + di] < v) { min = false; break; }
      if (!min) continue;
      let x = x0 + i * hx, y = y0 + j * hy, s = Math.max(hx, hy), best = v;
      for (let k = 0; k < 80 && s > 1e-9; k++) {
        let moved = false;
        for (const [dx, dy] of [[s, 0], [-s, 0], [0, s], [0, -s]]) { const w = f(x + dx, y + dy); if (w < best) { best = w; x += dx; y += dy; moved = true; break; } }
        if (!moved) s /= 2;
      }
      if (best < 1e-6 * scale && !out.some(q => Math.hypot(q[0] - x, q[1] - y) < 2 * hx)) out.push([x, y]);
    }
    return out;
  }

  const F = {
    MU0, B, Az, mag, neutral, ellipKE, loopRZ, loopPsi,
    wireB: (I, d, mu) => (mu || MU0) * I / (2 * Math.PI * d),                     // B = μI / 2πd
    loopB: (N, I, r, mu) => (mu || MU0) * N * I / (2 * r),                         // B = μNI / 2r (centre)
    arcTurns: deg => deg / 360,                                                    // N = θ / 360°
    turnsFromLength: (len, r) => len / (2 * Math.PI * r),                          // N = ℓ / 2πr
    solenoidB: (N, I, L, mu) => (mu || MU0) * N * I / L,                           // B = μNI / L = μnI
    flux: (Bv, A, thetaDeg) => Bv * A * Math.cos(rad(thetaDeg)),                   // φ = BA cos θ (θ: field ∠ normal)
    force: (Bv, I, L, thetaDeg) => Bv * I * L * Math.sin(rad(thetaDeg)),           // F = BIL sin θ (θ: field ∠ wire)
    mutual: (I1, I2, d, L, mu) => (mu || MU0) * I1 * I2 * L / (2 * Math.PI * d),   // F = μ I₁ I₂ L / 2πd
    torque: (Bv, I, A, N, thetaDeg) => Bv * I * A * N * Math.sin(rad(thetaDeg)),   // τ = BIAN sin θ (θ: field ∠ normal)
    dipole: (I, A, N) => I * A * N,                                                // |m_d| = IAN
    // a ring fed at two points: arc 1 (θ1°, cross-section A1) and arc 2 (rest, A2) share I in inverse ratio of R ∝ θ/A.
    // Their fields at the centre are opposite. → { I1, I2, B1, B2, Bt }
    ring: (I, r, theta1, A1, A2, mu) => {
      const R1 = theta1 / (A1 || 1), R2 = (360 - theta1) / (A2 || 1), I1 = I * R2 / (R1 + R2), I2 = I - I1;
      const B1 = (mu || MU0) * (theta1 / 360) * I1 / (2 * r), B2 = (mu || MU0) * ((360 - theta1) / 360) * I2 / (2 * r);
      return { I1, I2, B1, B2, Bt: Math.abs(B1 - B2) };
    },
    // force per metre on every wire ⟂ page from all the OTHER sources (wires + uniform fields): f = I ẑ × B → [−I·By, I·Bx] (N/m)
    wireForces: (src, mu) => src.filter(s => s.type === 'wire').map(w => {
      const b = B(src.filter(o => o !== w), w.at, mu); return { id: w.id, f: [-w.I * b[1], w.I * b[0]] };
    }),
    // ---- measuring instruments (lesson 2-4) ----
    sensitivity: (theta, I) => theta / I,                                          // deg per unit current
    shunt: (Ig, Rg, I) => Ig * Rg / (I - Ig),                                      // Rs = IgRg / (I − Ig)
    ammeterRange: (Ig, Rg, Rs) => Ig * (Rg + Rs) / Rs,                             // I = Ig + IgRg/Rs
    multiplier: (Ig, Rg, V) => V / Ig - Rg,                                        // Rm = (V − IgRg) / Ig
    voltmeterRange: (Ig, Rg, Rm) => Ig * (Rg + Rm),                                // V = Ig(Rg + Rm)
    parallel: (a, b) => a * b / (a + b),
    ohmmeter: (VB, Ig) => VB / Ig,                                                 // R' = VB / Ig (probes shorted, full scale)
    ohmFraction: (R0, Rx) => R0 / (R0 + Rx),                                       // I / Ig = R' / (R' + Rx)
  };
  F.fmt = (v, sig) => { if (v === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(v))); if (e >= -2 && e < 4) return String(+v.toPrecision(sig || 3)); const m = v / 10 ** e; return (+m.toPrecision(sig || 3)) + ' × 10' + String(e).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]); };

  if (typeof module !== 'undefined' && module.exports) module.exports = F; else root.ComntField = F;
})(typeof window !== 'undefined' ? window : this);
