/* Comnt AC engine — Chapter 4 (alternating current circuits). Pure functions, SI units, angles in degrees unless named *Rad.
 *   reactances, impedance, phase angle, series/parallel of L and C, resonance, a full series RLC solve, capacitor charge & energy. */
(function (root) {
  'use strict';
  const PI = Math.PI, SQ2 = Math.SQRT2;
  const xl = (f, L) => 2 * PI * f * L;                                   // inductive reactance X_L = ωL
  const xc = (f, C) => (C > 0 ? 1 / (2 * PI * f * C) : 0);                 // capacitive reactance X_C = 1/ωC (no capacitor → 0)
  const z = (R, XL, XC) => Math.hypot(R, (XL || 0) - (XC || 0));          // impedance of a series circuit
  const phase = (R, XL, XC) => Math.atan2((XL || 0) - (XC || 0), R) * 180 / PI;   // + : current lags the total voltage (inductive)
  const sum = a => a.reduce((s, x) => s + x, 0);
  const inv = a => 1 / sum(a.map(x => 1 / x));
  const LSeries = (...a) => sum(a), LParallel = (...a) => inv(a);          // inductors (no mutual induction)
  const CSeries = (...a) => inv(a), CParallel = (...a) => sum(a);          // capacitors
  const resonance = (L, C) => 1 / (2 * PI * Math.sqrt(L * C));             // f₀ = 1 / 2π√(LC)
  const effective = m => m / SQ2, maximum = e => e * SQ2;
  const charge = (C, V) => C * V, energyC = (C, V) => 0.5 * C * V * V, energyL = (L, I) => 0.5 * L * I * I;
  const wavelength = f => 3e8 / f;
  // a series circuit on an AC source of effective voltage V: L = 0 means no coil, C = 0 means no capacitor (a wire)
  function circuit({ V = 220, f = 50, R = 0, L = 0, C = 0 }) {
    const XL = xl(f, L), XC = xc(f, C), Z = z(R, XL, XC), I = Z > 0 ? V / Z : Infinity;
    return { XL, XC, Z, I, VR: I * R, VL: I * XL, VC: I * XC, phi: phase(R, XL, XC), P: I * I * R, kind: XL > XC + 1e-9 ? 'inductive' : XC > XL + 1e-9 ? 'capacitive' : 'ohmic' };
  }
  const api = { xl, xc, z, phase, LSeries, LParallel, CSeries, CParallel, resonance, effective, maximum, charge, energyC, energyL, wavelength, circuit };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ComntAC = api;
})(typeof window !== 'undefined' ? window : this);
