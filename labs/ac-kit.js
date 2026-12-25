/* Comnt AC Kit — the Chapter 4 widgets, driven by labs/ac-engine.js.
 *   <div data-ac="hotwire"></div>              the hot-wire ammeter: heat → expansion → pulley → pointer on a non-uniform scale (+ a moving-coil meter beside it)
 *   <div data-ac="phasor" data-mode="R|L|C|RL|RC|RLC"></div>   an AC source with R / L / C in series: rotating phasors, v and i waves, reactances, impedance
 * Same look as the induction kit: navy board, sky lines, coral current, yellow answers, mint "checked". */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg', AC = window.ComntAC, W = 420;
  const COL = { navy: '#013869', sky: '#C9E6FF', yel: '#EFD349', cur: '#FF8A7A', mint: '#7FE0A8', red: '#D82B35', org: '#F5A35C', dim: 'rgba(201,230,255,.35)', line: 'rgba(201,230,255,.55)' };
  const el = (tag, attrs, parent, text) => { const e = document.createElementNS(NS, tag); for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
  const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
  const arrow = (g, x, y, ang, col, s) => { s = s || 9; const c = Math.cos(ang), sn = Math.sin(ang); el('path', { d: `M${x + c * s} ${y + sn * s}L${x - c * s * .6 - sn * s * .6} ${y - sn * s * .6 + c * s * .6}L${x - c * s * .6 + sn * s * .6} ${y - sn * s * .6 - c * s * .6}Z`, fill: col }, g); };
  const vec = (g, x0, y0, x1, y1, col, w, lab, lx, ly) => { const L = Math.hypot(x1 - x0, y1 - y0); if (L < 3) return; const a = Math.atan2(y1 - y0, x1 - x0);
    el('line', { x1: x0, y1: y0, x2: x1 - Math.cos(a) * 6, y2: y1 - Math.sin(a) * 6, stroke: col, 'stroke-width': w || 2.6, 'stroke-linecap': 'round' }, g); arrow(g, x1 - Math.cos(a) * 3, y1 - Math.sin(a) * 3, a, col, 7);
    if (lab) el('text', { x: lx != null ? lx : x1 + Math.cos(a) * 12, y: ly != null ? ly : y1 + Math.sin(a) * 12 + 4, class: 'fk-lab fk-lab--s', fill: col }, g, lab); };
  const f3 = (v, d) => { const a = Math.abs(v); if (!isFinite(v)) return '∞'; return a >= 1000 ? Math.round(v).toString() : a >= 100 ? v.toFixed(d == null ? 0 : d) : a >= 10 ? v.toFixed(1) : v.toFixed(2); };
  const slider = (k, lab, min, max, stp, v) => h(`<label class="ek-slider"><span>${lab}</span><input type="range" min="${min}" max="${max}" step="${stp}" value="${v}" data-k="${k}"><b></b></label>`);
  const loop = (n, step) => { let raf = 0, last = null; const tick = now => { raf = 0; const dt = last == null ? 0 : Math.min(0.05, (now - last) / 1000); last = now; const more = step(dt); if (more && n.isConnected && n.offsetParent) raf = requestAnimationFrame(tick); else last = null; };
    const go = () => { if (!raf) raf = requestAnimationFrame(tick); }; document.addEventListener('comnt:step', () => { last = null; go(); }); return go; };

  // ============ the hot-wire ammeter ============
  function mountHotwire(n) {
    n.classList.add('ek-board', 'ac-hotwire');
    const H = 268, IMAX = 3, TAU = 1.6;
    const st = { I: 0, ac: true, amb: 25, plate: false, heat: 0, t: 0 };
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'A hot-wire ammeter: a platinum-iridium wire between two screws, a silk thread round a pulley with a pointer, a spring and a shunt; a moving-coil ammeter beside it' }, n);
    const bar = h(`<div class="ek-bar"><button class="ek-pill" data-k="ac" aria-pressed="true">AC</button><button class="ek-pill" data-k="dc" aria-pressed="false">DC</button><button class="ek-pill" data-k="plate" aria-pressed="false">Compensating plate</button></div>`);
    const sI = slider('I', 'Current (effective)', 0, 3, 0.1, 0), sT = slider('amb', 'Room temperature', 5, 45, 1, 25);
    const read = h('<div class="ek-read"></div>');
    n.append(svg, bar, sI, sT, read);
    const scaleAng = i => -150 + 120 * Math.min(1, (i / IMAX) ** 2);   // deflection ∝ I² → non-uniform scale (degrees, 0 = right)
    function draw() {
      svg.innerHTML = '';
      const heatI = Math.sqrt(Math.max(0, st.heat)) * IMAX, drift = st.plate ? 0 : (st.amb - 25) / 20 * 0.55;   // equivalent "current" of the extra expansion
      const sag = Math.max(-0.3, Math.min(1.05, st.heat + (st.plate ? 0 : (st.amb - 25) / 20 * 0.2)));
      // ---- the device box
      el('rect', { x: 8, y: 8, width: 262, height: 250, rx: 14, fill: '#022C52', stroke: 'rgba(201,230,255,.35)', 'stroke-width': 2 }, svg);
      if (st.plate) el('rect', { x: 26, y: 170, width: 226, height: 14, rx: 4, fill: '#8FA3B8', opacity: .55 }, svg);
      // scale arc + pointer (pulley at 139,128)
      const PX = 139, PY = 128, RS = 92;
      const arc = (a0, a1, r) => { const p = a => [PX + r * Math.cos(a * Math.PI / 180), PY + r * Math.sin(a * Math.PI / 180)]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${x0} ${y0}A${r} ${r} 0 0 1 ${x1} ${y1}`; };
      el('path', { d: arc(-155, -25, RS), fill: 'none', stroke: COL.sky, 'stroke-width': 2 }, svg);
      for (let i = 0; i <= IMAX + 1e-9; i += 0.5) { const a = scaleAng(i) * Math.PI / 180, big = Math.abs(i - Math.round(i)) < 1e-6;
        el('line', { x1: PX + (RS - (big ? 10 : 6)) * Math.cos(a), y1: PY + (RS - (big ? 10 : 6)) * Math.sin(a), x2: PX + RS * Math.cos(a), y2: PY + RS * Math.sin(a), stroke: COL.sky, 'stroke-width': big ? 2 : 1.4 }, svg);
        if (big) el('text', { x: PX + (RS + 12) * Math.cos(a), y: PY + (RS + 12) * Math.sin(a) + 4, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, String(i)); }
      el('text', { x: PX, y: 30, class: 'fk-lab fk-lab--s', fill: COL.yel }, svg, 'A (effective)');
      const shown = Math.max(-0.45, Math.min(IMAX * 1.05, heatI + drift * (drift >= 0 ? 1 : 1)));
      const pa = (shown >= 0 ? scaleAng(shown) : -150 - 25 * (-shown / 0.45)) * Math.PI / 180;
      el('line', { x1: PX, y1: PY, x2: PX + (RS - 4) * Math.cos(pa), y2: PY + (RS - 4) * Math.sin(pa), stroke: COL.yel, 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
      el('circle', { cx: PX, cy: PY, r: 12, fill: COL.navy, stroke: COL.sky, 'stroke-width': 2.4 }, svg);
      el('text', { x: PX - 18, y: PY - 16, class: 'fk-lab fk-lab--s', fill: COL.sky, style: 'text-anchor:end' }, svg, 'pulley');
      // the hot wire between screws A and B, sagging with heat
      const AXx = 34, BXx = 244, WY = 196, mid = (AXx + BXx) / 2, sy = WY - 22 * sag, hot = Math.max(0, Math.min(1, st.heat));
      const wcol = `rgb(${Math.round(201 + 54 * hot)},${Math.round(230 - 120 * hot)},${Math.round(255 - 170 * hot)})`;
      el('path', { d: `M${AXx} ${WY}Q${mid} ${2 * sy - WY} ${BXx} ${WY}`, fill: 'none', stroke: wcol, 'stroke-width': 2.4 + 1.6 * hot }, svg);
      if (hot > 0.35) for (let k = 0; k < 3; k++) el('path', { d: `M${mid - 60 + k * 30 + (k > 1 ? 60 : 0)} ${WY - 8}q-4 -7 0 -14q4 -7 0 -14`, fill: 'none', stroke: COL.cur, 'stroke-width': 1.8, opacity: hot }, svg);
      [[AXx, 'A'], [BXx, 'B']].forEach(([x, t]) => { el('circle', { cx: x, cy: WY, r: 7, fill: '#5B6B7C', stroke: COL.sky, 'stroke-width': 1.6 }, svg); el('text', { x, y: WY + 24, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, t); });
      el('text', { x: mid, y: WY + 26, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, 'platinum-iridium wire');
      // silk thread: wire middle → round the pulley → spring on the right
      el('path', { d: `M${mid} ${sy}L${PX - 12} ${PY}`, fill: 'none', stroke: '#F4E7C6', 'stroke-width': 1.6 }, svg);
      el('path', { d: `M${PX - 12} ${PY}A12 12 0 0 1 ${PX + 12} ${PY}L${PX + 12} ${PY + 6}`, fill: 'none', stroke: '#F4E7C6', 'stroke-width': 1.6 }, svg);
      let sp = `M${PX + 12} ${PY + 6}`; for (let k = 0; k < 8; k++) sp += `L${PX + 18 + k * 7} ${PY + (k % 2 ? 0 : 12)}`; sp += `L${PX + 82} ${PY + 6}`;
      el('path', { d: sp, fill: 'none', stroke: COL.mint, 'stroke-width': 1.8 }, svg); el('rect', { x: PX + 82, y: PY - 6, width: 6, height: 24, fill: '#5B6B7C' }, svg);
      el('text', { x: PX + 50, y: PY + 30, class: 'fk-lab fk-lab--s', fill: COL.mint }, svg, 'spring');
      el('text', { x: 70, y: 160, class: 'fk-lab fk-lab--s', fill: '#F4E7C6' }, svg, 'silk thread');
      // shunt in parallel with AB
      el('path', { d: `M${AXx} ${WY + 7}L${AXx} 238L${BXx} 238L${BXx} ${WY + 7}`, fill: 'none', stroke: COL.line, 'stroke-width': 1.6 }, svg);
      el('rect', { x: mid - 20, y: 231, width: 40, height: 14, rx: 3, fill: COL.navy, stroke: COL.sky, 'stroke-width': 1.6 }, svg);
      el('text', { x: mid, y: 242, class: 'fk-lab fk-lab--s', fill: COL.sky, style: 'stroke:none' }, svg, 'shunt');
      // ---- a moving-coil ammeter beside it
      const MX = 345, MY = 96, MR = 56;
      el('rect', { x: 284, y: 8, width: 128, height: 150, rx: 14, fill: '#022C52', stroke: 'rgba(201,230,255,.35)', 'stroke-width': 2 }, svg);
      el('path', { d: `M${MX - MR * .87} ${MY - MR * .5}A${MR} ${MR} 0 0 1 ${MX + MR * .87} ${MY - MR * .5}`, fill: 'none', stroke: COL.sky, 'stroke-width': 2 }, svg);
      for (let i = 0; i <= 3; i++) { const a = (-150 + 40 * i) * Math.PI / 180; el('line', { x1: MX + (MR - 8) * Math.cos(a), y1: MY + (MR - 8) * Math.sin(a), x2: MX + MR * Math.cos(a), y2: MY + MR * Math.sin(a), stroke: COL.sky, 'stroke-width': 1.6 }, svg);
        el('text', { x: MX + (MR + 10) * Math.cos(a), y: MY + (MR + 10) * Math.sin(a) + 4, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, String(i)); }
      const mc = st.ac ? 0.06 * st.I * Math.sin(st.t * 2 * Math.PI * 7) : st.I;   // AC: the coil can only shiver around zero
      const ma = (-150 + 40 * Math.max(-0.2, Math.min(3.1, mc))) * Math.PI / 180;
      el('line', { x1: MX, y1: MY, x2: MX + (MR - 6) * Math.cos(ma), y2: MY + (MR - 6) * Math.sin(ma), stroke: COL.cur, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, svg);
      el('circle', { cx: MX, cy: MY, r: 6, fill: COL.navy, stroke: COL.sky, 'stroke-width': 2 }, svg);
      el('text', { x: MX, y: 132, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, 'moving-coil');
      el('text', { x: MX, y: 148, class: 'fk-lab fk-lab--s', fill: st.ac && st.I > 0 ? COL.cur : COL.mint }, svg, st.ac && st.I > 0 ? 'useless on AC' : 'uniform scale');
      // current trace
      el('rect', { x: 284, y: 168, width: 128, height: 90, rx: 12, fill: 'rgba(201,230,255,.05)', stroke: 'rgba(201,230,255,.2)' }, svg);
      const cy0 = 213; el('line', { x1: 292, y1: cy0, x2: 404, y2: cy0, stroke: COL.dim }, svg);
      let d = ''; for (let i = 0; i <= 60; i++) { const u = i / 60, v = st.ac ? st.I * Math.SQRT2 * Math.sin(2 * Math.PI * (2 * u) - st.t * 3) : st.I; d += (i ? 'L' : 'M') + (292 + u * 112).toFixed(1) + ' ' + (cy0 - v / (IMAX * 1.42) * 36).toFixed(1); }
      el('path', { d, fill: 'none', stroke: COL.cur, 'stroke-width': 2 }, svg);
      el('text', { x: 348, y: 184, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, st.ac ? 'AC current' : 'DC current');
      // readout
      const steady = Math.abs(st.heat - (st.I / IMAX) ** 2) < 0.01;
      let msg;
      if (st.I === 0 && Math.abs(drift) > 0.02) msg = drift > 0 ? 'مفيش تيار، والمؤشر <b>فوق الصفر</b>: الجو أسخن من درجة المعايرة فالسلك اتمدد لوحده (خطأ صفري). دوس <bdi>Compensating plate</bdi>.' : 'مفيش تيار، والمؤشر <b>قبل الصفر</b>: الجو أبرد فالسلك انكمش. دوس <bdi>Compensating plate</bdi>.';
      else if (st.I > 0 && !steady) msg = 'المؤشر بيتحرك <b>ببطء</b>: السلك لسه بيسخن. القراءة تتاخد لما الحرارة المتولدة = الحرارة الضايعة.';
      else if (st.I > 0) msg = 'استقر: معدل توليد الحرارة = معدل فقدها. لاحظ إن الأقسام بتوسع كل ما التيار يزيد، لأن الحرارة <bdi>∝ I²</bdi>.';
      else msg = 'زوّد التيار وشوف السلك يسخن ويرتخي، والخيط الحرير يلف البكرة. جرّب AC وDC بنفس القيمة الفعّالة.';
      read.innerHTML = `I<sub>eff</sub> = <b>${st.I.toFixed(1)} A</b> · hot-wire reads <b>${Math.max(0, heatI + drift).toFixed(2)} A</b> · wire heating ∝ I² = <b>${(st.I * st.I).toFixed(2)}</b><br><span class="ar">${msg}</span>`;
      sI.querySelector('b').textContent = st.I.toFixed(1) + ' A'; sT.querySelector('b').textContent = st.amb + ' °C';
      bar.querySelector('[data-k=ac]').setAttribute('aria-pressed', st.ac); bar.querySelector('[data-k=dc]').setAttribute('aria-pressed', !st.ac); bar.querySelector('[data-k=plate]').setAttribute('aria-pressed', st.plate);
    }
    const go = loop(n, dt => { const target = (st.I / IMAX) ** 2; st.heat += (target - st.heat) * Math.min(1, dt / TAU); st.t += dt; draw();
      return Math.abs(st.heat - target) > 0.001 || (st.ac && st.I > 0); });
    bar.addEventListener('click', e => { const z = e.target.closest('button'); if (!z) return; const k = z.dataset.k; if (k === 'ac') st.ac = true; if (k === 'dc') st.ac = false; if (k === 'plate') st.plate = !st.plate; draw(); go(); });
    [sI, sT].forEach(l => l.querySelector('input').addEventListener('input', e => { st[e.target.dataset.k] = +e.target.value; draw(); go(); }));
    draw();
  }

  // ============ the phasor lab: an AC source + R / L / C in series ============
  function mountPhasor(n) {
    const mode = (n.dataset.mode || 'RLC').toUpperCase(), hasR = mode.includes('R'), hasL = mode.includes('L'), hasC = mode.includes('C');
    n.classList.add('ek-board', 'ac-phasor');
    const H = 274;
    const st = { V: 220, f: 50, R: hasR ? 60 : 0, L: hasL ? 0.3 : 0, C: hasC ? 50e-6 : 0, ph: 0.6, run: true };
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `An AC source in series with ${[hasR && 'a resistor', hasL && 'an inductor', hasC && 'a capacitor'].filter(Boolean).join(', ')}: rotating phasors and the voltage and current waves` }, n);
    const bar = h(`<div class="ek-bar"><button class="ek-pill" data-k="run" aria-pressed="true">Pause</button></div>`);
    const sl = [slider('f', 'Frequency f', 10, 200, 5, st.f)];
    if (hasR) sl.push(slider('R', 'Resistance R', 10, 200, 5, st.R));
    if (hasL) sl.push(slider('L', 'Inductance L', 0.02, 1, 0.02, st.L));
    if (hasC) sl.push(slider('C', 'Capacitance C', 5, 200, 5, st.C * 1e6));
    const read = h('<div class="ek-read"></div>');
    n.append(svg, bar, ...sl, read);
    function draw() {
      svg.innerHTML = '';
      const c = AC.circuit(st), Ief = c.I, phi = c.phi * Math.PI / 180, wt = st.ph;
      // ---- phasor diagram (current phasor rotates; voltages ride on it)
      const OX = 92, OY = 104, RR = 76;
      el('circle', { cx: OX, cy: OY, r: RR, fill: 'none', stroke: 'rgba(201,230,255,.15)', 'stroke-width': 1.4 }, svg);
      el('line', { x1: OX - RR - 6, y1: OY, x2: OX + RR + 6, y2: OY, stroke: COL.dim }, svg); el('line', { x1: OX, y1: OY - RR - 6, x2: OX, y2: OY + RR + 6, stroke: COL.dim }, svg);
      const vmax = Math.max(st.V, c.VR, c.VL, c.VC, 1), sc = (RR - 6) / vmax;
      const dir = a => [Math.cos(a), -Math.sin(a)];   // screen: angle measured anticlockwise
      const [ix, iy] = dir(wt);
      // voltage parts: VR along I, VL leads by 90°, VC lags by 90° — drawn head-to-tail
      const part = (mag, off, col, lab) => { if (mag < 0.01) return; const [dx, dy] = dir(wt + off); vec(svg, OX, OY, OX + dx * mag * sc, OY + dy * mag * sc, col, 2.4, lab); };
      if (hasR) part(c.VR, 0, COL.mint, 'V_R');
      if (hasL) part(c.VL, Math.PI / 2, COL.sky, 'V_L');
      if (hasC) part(c.VC, -Math.PI / 2, COL.org, 'V_C');
      const nParts = [hasR, hasL, hasC].filter(Boolean).length;
      if (nParts > 1) { const [vx, vy] = dir(wt + phi); vec(svg, OX, OY, OX + vx * st.V * sc, OY + vy * st.V * sc, COL.yel, 3, 'V'); }
      const iL = 40; vec(svg, OX, OY, OX + ix * iL, OY + iy * iL, COL.cur, 3, 'I');
      el('text', { x: OX, y: OY + RR + 22, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, 'phasors');
      // ---- waves: total voltage and current over two cycles, ending "now"
      const gL = 190, gT = 12, gW = 222, gH = 112, mid = gT + gH / 2;
      el('rect', { x: gL, y: gT, width: gW, height: gH, rx: 8, fill: 'rgba(201,230,255,.05)', stroke: 'rgba(201,230,255,.2)' }, svg);
      el('line', { x1: gL, y1: mid, x2: gL + gW, y2: mid, stroke: COL.dim }, svg);
      const Im = isFinite(Ief) ? Ief * Math.SQRT2 : 0, Vm = st.V * Math.SQRT2, Imax = Math.max(Im, 1e-9);
      const wave = (amp, off, col, sc2) => { let d = ''; for (let i = 0; i <= 120; i++) { const u = i / 120, a = wt - 4 * Math.PI * (1 - u); d += (i ? 'L' : 'M') + (gL + u * gW).toFixed(1) + ' ' + (mid - amp * Math.sin(a + off) * sc2).toFixed(1); } el('path', { d, fill: 'none', stroke: col, 'stroke-width': 2.2 }, svg); };
      wave(1, phi, COL.yel, (gH / 2 - 8)); wave(1, 0, COL.cur, (gH / 2 - 8) * 0.62);
      el('text', { x: gL + 8, y: gT + 15, class: 'fk-lab fk-lab--s', fill: COL.yel, 'text-anchor': 'start' }, svg, 'v');
      el('text', { x: gL + 22, y: gT + 15, class: 'fk-lab fk-lab--s', fill: COL.cur, 'text-anchor': 'start' }, svg, 'i');
      const ang = Math.round(Math.abs(c.phi));
      el('rect', { x: gL + gW - 108, y: gT + 3, width: 102, height: 17, rx: 8, fill: COL.navy, opacity: .85 }, svg); el('text', { x: gL + gW - 57, y: gT + 15, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, ang < 1 ? 'in phase' : `θ = ${ang}° · I ${c.phi > 0 ? 'lags' : 'leads'}`);
      // ---- reactance against frequency (L and C modes)
      if (hasL || hasC) {
        const rL = 190, rT = 134, rW = 222, rH = 70, fmax = 200, top = Math.max(150, 1.6 * Math.max(c.XL, c.XC, st.R), hasL ? 1.05 * AC.xl(200, st.L) : 0);
        el('rect', { x: rL, y: rT, width: rW, height: rH, rx: 8, fill: 'rgba(201,230,255,.05)', stroke: 'rgba(201,230,255,.2)' }, svg);
        const px = f => rL + 6 + f / fmax * (rW - 12), py = X => rT + rH - 6 - Math.min(1, X / top) * (rH - 18);
        const curve = (fn, col) => { let d = ''; for (let i = 1; i <= 80; i++) { const f = i / 80 * fmax; d += (i > 1 ? 'L' : 'M') + px(f).toFixed(1) + ' ' + py(fn(f)).toFixed(1); } el('path', { d, fill: 'none', stroke: col, 'stroke-width': 2 }, svg); };
        if (hasL) { curve(f => AC.xl(f, st.L), COL.sky); el('circle', { cx: px(st.f), cy: py(c.XL), r: 4.5, fill: COL.sky }, svg); }
        if (hasC) { curve(f => AC.xc(f, st.C), COL.org); el('circle', { cx: px(st.f), cy: py(c.XC), r: 4.5, fill: COL.org }, svg); }
        if (hasR) { el('line', { x1: rL + 6, y1: py(st.R), x2: rL + rW - 6, y2: py(st.R), stroke: COL.mint, 'stroke-width': 1.4, 'stroke-dasharray': '4 5' }, svg); }
        el('text', { x: rL + 8, y: rT + 14, class: 'fk-lab fk-lab--s', fill: COL.sky, 'text-anchor': 'start' }, svg, hasL && hasC ? 'X_L & X_C vs f' : hasL ? 'X_L vs f' : 'X_C vs f');
        el('text', { x: rL + rW - 8, y: rT + rH - 10, class: 'fk-lab fk-lab--s', fill: COL.dim, style: 'text-anchor:end' }, svg, 'f →');
      }
      // ---- the circuit strip
      const SY = 236, parts = [hasR && ['R', COL.mint], hasL && ['L', COL.sky], hasC && ['C', COL.org]].filter(Boolean);
      el('path', { d: `M40 ${SY}L400 ${SY}L400 ${SY + 26}L40 ${SY + 26}Z`, fill: 'none', stroke: COL.cur, 'stroke-width': 2 }, svg);
      el('circle', { cx: 40, cy: SY + 13, r: 13, fill: '#022C52', stroke: COL.yel, 'stroke-width': 2 }, svg);
      el('path', { d: `M32 ${SY + 13}c3 -7 6 -7 8 0s5 7 8 0`, fill: 'none', stroke: COL.yel, 'stroke-width': 2 }, svg);
      const slots = parts.length, x0 = 110, span = 270 / slots;
      parts.forEach(([k, col], i) => { const cx = x0 + span * i + span / 2 - 20;
        el('rect', { x: cx - 26, y: SY - 9, width: 52, height: 18, rx: 4, fill: COL.navy, stroke: col, 'stroke-width': 2 }, svg);
        if (k === 'L') { let d = `M${cx - 22} ${SY}`; for (let j = 0; j < 4; j++) d += `a5.5 6 0 0 1 11 0`; el('path', { d, fill: 'none', stroke: col, 'stroke-width': 2 }, svg); }
        else if (k === 'C') { el('line', { x1: cx - 4, y1: SY - 8, x2: cx - 4, y2: SY + 8, stroke: col, 'stroke-width': 3 }, svg); el('line', { x1: cx + 4, y1: SY - 8, x2: cx + 4, y2: SY + 8, stroke: col, 'stroke-width': 3 }, svg); }
        else el('text', { x: cx, y: SY + 4, class: 'fk-lab fk-lab--s', fill: col, style: 'stroke:none' }, svg, 'R');
        const v = k === 'R' ? c.VR : k === 'L' ? c.VL : c.VC;
        el('text', { x: cx, y: SY - 15, class: 'fk-lab fk-lab--s', fill: col }, svg, `V_${k} = ${f3(v)} V`); });
      el('text', { x: 40, y: SY - 18, class: 'fk-lab fk-lab--s', fill: COL.yel }, svg, `${st.V} V`);
      // ---- readout
      const bits = [];
      if (hasL) bits.push(`X<sub>L</sub> = 2πfL = <b>${f3(c.XL)} Ω</b>`);
      if (hasC) bits.push(`X<sub>C</sub> = 1/(2πfC) = <b>${f3(c.XC)} Ω</b>`);
      if (nParts > 1 || !hasR) bits.push(`Z = <b>${f3(c.Z)} Ω</b>`);
      bits.push(`I<sub>eff</sub> = <b>${isFinite(Ief) ? f3(Ief, 2) : '∞'} A</b>`);
      let msg;
      if (mode === 'R') msg = 'المقاومة الأومية: الجهد والتيار <b>في نفس الطور</b>، بيكبروا مع بعض ويصفّروا مع بعض. والتردد مش بيأثر على المقاومة.';
      else if (mode === 'L') msg = 'الملف: التيار <b>متأخر</b> عن الجهد بزاوية 90° (ربع دورة). زوّد التردد وشوف <bdi>X<sub>L</sub></bdi> تكبر خطيًا والتيار يقل.';
      else if (mode === 'C') msg = 'المكثف: التيار <b>متقدم</b> عن الجهد بزاوية 90°. زوّد التردد وشوف <bdi>X<sub>C</sub></bdi> تقل والتيار يزيد.';
      else if (c.kind === 'ohmic') msg = '<bdi>X<sub>L</sub> = X<sub>C</sub></bdi>: الدايرة <b>أومية</b> (رنين)، التيار أكبر ما يكون وفي نفس طور الجهد.';
      else msg = `الدايرة <b>${c.kind === 'inductive' ? 'حثية' : 'سعوية'}</b>: الجهد الكلي مش مجموع الجهود جبريًا، هو مجموعهم <b>اتجاهيًا</b>: <bdi>V = √(V<sub>R</sub>² + (V<sub>L</sub> − V<sub>C</sub>)²)</bdi>.`;
      read.innerHTML = bits.join(' · ') + `<br><span class="ar">${msg}</span>`;
      sl.forEach(l => { const k = l.querySelector('input').dataset.k, b = l.querySelector('b');
        b.textContent = k === 'f' ? st.f + ' Hz' : k === 'R' ? st.R + ' Ω' : k === 'L' ? st.L.toFixed(2) + ' H' : Math.round(st.C * 1e6) + ' μF'; });
      bar.querySelector('[data-k=run]').textContent = st.run ? 'Pause' : 'Play';
    }
    const go = loop(n, dt => { if (st.run) st.ph += 2 * Math.PI * 0.25 * dt; draw(); return st.run; });
    bar.addEventListener('click', e => { if (!e.target.closest('[data-k=run]')) return; st.run = !st.run; draw(); go(); });
    sl.forEach(l => l.querySelector('input').addEventListener('input', e => { const k = e.target.dataset.k; st[k] = k === 'C' ? +e.target.value * 1e-6 : +e.target.value; draw(); }));
    draw(); go();
  }

  const MOUNT = { hotwire: mountHotwire, phasor: mountPhasor };
  function mountIn(root) { root.querySelectorAll('[data-ac]').forEach(n => { if (n._ac) return; const f = MOUNT[n.dataset.ac]; if (f) { n._ac = true; f(n); } }); }
  document.addEventListener('comnt:step', e => { const s = e.detail && e.detail.step && document.getElementById(e.detail.step); if (s) requestAnimationFrame(() => mountIn(s)); });
  window.addEventListener('load', () => document.querySelectorAll('section[data-step]').forEach(s => { if (s.offsetParent) mountIn(s); }));
  window.ACKit = { mountIn };
})();
