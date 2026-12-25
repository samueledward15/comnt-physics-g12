/* Comnt Induction Engine — one solver behind every Chapter 3 drawing, lab, example and test
 * (electromagnetic induction, the generator, the transformer and the motor).
 *
 * SI units throughout: B in tesla, areas in m², lengths in m, angles in degrees unless a name ends in Rad.
 * Signs follow Faraday–Lenz: emf = −N dφ/dt, so a growing flux gives a negative emf (the induced current opposes the change).
 *
 * Formula helpers (the same numbers the book uses):
 *   flux, faraday, faradayRate, motional, inducedCurrent, rodForce, mutualEmf, selfEmf,
 *   solenoidL, coaxialM, energyL, generator (peak, eff, avg, emfAt, phiAt), transformer, efficiency, motor.
 * Lab models (what the widgets animate):
 *   magnetFlux(m, x, N, a)   flux of a bar magnet (a dipole on the coil's axis) through N turns of radius a
 *   faradaySim(path, opts)   magnet moved along a path x(t) → flux, emf and current over time (Lenz from the sign)
 *   rail(opts)               a rod sliding on rails in a field: emf, current, magnetic drag, power in = power out
 *   rotor(opts, tRad)        a coil spinning in a field: angle, flux, emf; ac (slip rings) or dc (split-ring commutator)
 *   rlGrowth(V, R, L, t)     current growing in a coil after the switch closes (self-induction delays it)
 *   rlDecay(I0, R, L, t)     current dying away after the switch opens */
(function (root) {
  'use strict';
  const MU0 = 4 * Math.PI * 1e-7, rad = d => d * Math.PI / 180, TAU = 2 * Math.PI;

  const I = {
    MU0,
    // ---- flux & Faraday's law ----
    flux: (B, A, thetaDeg) => B * A * Math.cos(rad(thetaDeg || 0)),                   // φ = BA cos θ (θ: field ∠ normal)
    faraday: (N, dphi, dt) => -N * dphi / dt,                                          // emf = −N Δφ/Δt
    faradayRate: (N, A, dBdt, thetaDeg) => -N * A * dBdt * Math.cos(rad(thetaDeg || 0)), // field changing in a fixed coil
    faradayArea: (N, B, dAdt) => -N * B * dAdt,                                        // area changing in a fixed field
    // ---- a straight conductor moving in a field ----
    motional: (B, L, v, thetaDeg) => B * L * v * Math.sin(rad(thetaDeg == null ? 90 : thetaDeg)),   // emf = BLv sin θ (θ: velocity ∠ field)
    inducedCurrent: (emf, R, r) => emf / (R + (r || 0)),                               // I = emf / (R + r)
    rodForce: (B, Icur, L) => B * Icur * L,                                            // the drag on the rod, F = BIL (Lenz: it opposes v)
    // ---- mutual & self induction ----
    mutualEmf: (M, dIdt) => -M * dIdt,                                                 // emf₂ = −M dI₁/dt
    selfEmf: (L, dIdt) => -L * dIdt,                                                   // emf = −L dI/dt
    mutualFromFlux: (N2, dphi2, dI1) => N2 * dphi2 / dI1,                              // M = N₂ Δφ₂ / ΔI₁
    selfFromFlux: (N, dphi, dI) => N * dphi / dI,                                      // L = N Δφ / ΔI
    solenoidL: (N, A, len, mu) => (mu || MU0) * N * N * A / len,                       // L = μ N² A / ℓ
    coaxialM: (N1, N2, A, len, mu) => (mu || MU0) * N1 * N2 * A / len,                 // M = μ N₁ N₂ A / ℓ (inner coil fully inside)
    energyL: (L, Icur) => 0.5 * L * Icur * Icur,                                       // W = ½ L I²
    // ---- the generator (dynamo) ----
    generator: (N, B, A, f) => {
      const w = TAU * f, peak = N * B * A * w;
      return {
        omega: w, peak, eff: peak / Math.SQRT2, avgHalf: 2 * peak / Math.PI, period: 1 / f,
        emfAt: tSec => peak * Math.sin(w * tSec),                                      // starting with the coil's plane ⟂ to B (φ max, emf 0)
        emfAtAngle: deg => peak * Math.sin(rad(deg)),                                  // θ: angle turned from the neutral position
        phiAt: tSec => B * A * Math.cos(w * tSec),                                     // flux through one turn
      };
    },
    effective: peak => peak / Math.SQRT2,                                              // V_eff = V_max / √2 (= 0.707 V_max)
    peakFromEff: eff => eff * Math.SQRT2,
    // ---- the transformer ----
    transformer: (Vp, Np, Ns, eta) => {   // ideal unless eta < 1 is given (then the power out = η × the power in)
      const Vs = Vp * Ns / Np, k = Ns / Np;
      return { Vs, ratio: k, step: k > 1 ? 'up' : k < 1 ? 'down' : 'none',
        Ip: Is => Is * Vs / (Vp * (eta || 1)),                                         // Pp = Ps / η
        Is: Ip => Ip * Vp * (eta || 1) / Vs };
    },
    efficiency: (Ps, Pp) => Ps / Pp,                                                   // η = P_out / P_in
    // ---- the dc motor ----
    motor: (V, R, backEmf) => { const Icur = (V - backEmf) / R; return { I: Icur, Pin: V * Icur, Pmech: backEmf * Icur, Pheat: Icur * Icur * R, eta: backEmf / V }; },
    torque: (B, Icur, A, N, thetaDeg) => B * Icur * A * N * Math.sin(rad(thetaDeg == null ? 90 : thetaDeg)),

    // ================= lab models =================
    // a bar magnet as a dipole on the coil's axis: B_axis = μ₀ m / (2π (x² + a²)^{3/2}) at the coil's centre plane,
    // and the flux of a dipole through a loop of radius a at distance x is exactly φ = μ₀ m a² / (2 (x² + a²)^{3/2}).
    magnetFlux: (m, x, N, a) => N * MU0 * m * a * a / (2 * Math.pow(x * x + a * a, 1.5)),
    // path(t) → x in metres (distance from the coil's centre along its axis); m flips with the magnet (N pole first = +)
    faradaySim: (path, o) => {
      o = Object.assign({ m: 2, N: 200, a: 0.02, R: 50, t0: 0, t1: 2, steps: 400 }, o || {});
      const out = [], dt = (o.t1 - o.t0) / o.steps;
      let prev = null;
      for (let k = 0; k <= o.steps; k++) {
        const t = o.t0 + k * dt, x = path(t), phi = I.magnetFlux(o.m, x, o.N, o.a);   // N·φ (flux linkage)
        const emf = prev == null ? 0 : -(phi - prev) / dt; prev = phi;
        out.push({ t, x, link: phi, emf, I: emf / o.R });
      }
      if (out.length > 1) { out[0].emf = out[1].emf; out[0].I = out[1].I; }
      return out;
    },
    // a rod of length L sliding at speed v on rails closed through R, in a field B ⟂ the rails' plane
    rail: o => {
      const emf = I.motional(o.B, o.L, o.v), Icur = emf / (o.R + (o.r || 0)), F = I.rodForce(o.B, Icur, o.L);
      return { emf, I: Icur, F, Pmech: F * o.v, Pelec: emf * Icur };
    },
    // a coil of N turns, area A, spinning at f in B. ac: slip rings; dc: split-ring commutator (output never reverses)
    rotor: (o, tRad) => {
      const w = TAU * o.f, th = (o.theta0 || 0) + w * tRad, phi = o.B * o.A * Math.cos(th), e = o.N * o.B * o.A * w * Math.sin(th);
      return { theta: th, deg: ((th * 180 / Math.PI) % 360 + 360) % 360, phi, emf: o.dc ? Math.abs(e) : e, coilEmf: e };
    },
    rlGrowth: (V, R, L, t) => V / R * (1 - Math.exp(-R * t / L)),
    rlDecay: (I0, R, L, t) => I0 * Math.exp(-R * t / L),
    tau: (L, R) => L / R,
  };
  I.fmt = (v, sig) => { if (v === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(v))); if (e >= -2 && e < 4) return String(+v.toPrecision(sig || 3)); const m = v / 10 ** e; return (+m.toPrecision(sig || 3)) + ' × 10' + String(e).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]); };

  if (typeof module !== 'undefined' && module.exports) module.exports = I; else root.ComntInduction = I;
})(typeof window !== 'undefined' ? window : this);
