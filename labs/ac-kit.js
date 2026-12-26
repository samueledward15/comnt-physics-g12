/* Comnt AC Kit — the Chapter 4 widgets, driven by labs/ac-engine.js.
 *   <div data-ac="hotwire"></div>              the hot-wire ammeter: heat → expansion → pulley → pointer on a non-uniform scale (+ a moving-coil meter beside it)
 *   <div data-ac="phasor" data-mode="R|L|C|RL|RC|RLC"></div>   an AC source with R / L / C in series: rotating phasors, v and i waves, reactances, impedance
 *   <div data-ac="resonance"></div>   the tuning circuit: current against frequency, resonance peak, lamp
 *   <div data-ac="lc"></div>          the oscillating circuit: capacitor ↔ coil energy exchange, damping
 * Same look as the induction kit: navy board, sky lines, coral current, yellow answers, mint "checked". */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg', AC = window.ComntAC, W = 420;
  const COL = { navy: '#013869', sky: '#C9E6FF', yel: '#EFD349', cur: '#FF8A7A', mint: '#7FE0A8', red: '#D82B35', org: '#F5A35C', dim: 'rgba(201,230,255,.35)', line: 'rgba(201,230,255,.55)' };
  // text with "R_g"-style subscripts → real subscripts (tspans); everything else as plain text
  const SUB = /_([A-Za-z0-9]+|\{[^}]+\})/g;
  const el = (tag, attrs, parent, text) => { const e = document.createElementNS(NS, tag); for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (text != null) { text = String(text); if (tag === 'text' && SUB.test(text)) { SUB.lastIndex = 0; let i = 0, m; while ((m = SUB.exec(text))) { if (m.index > i) e.appendChild(document.createTextNode(text.slice(i, m.index))); const t = document.createElementNS(NS, 'tspan'); t.setAttribute('font-size', '72%'); t.setAttribute('dy', '.28em'); t.textContent = m[1].replace(/[{}]/g, ''); e.appendChild(t); const back = document.createElementNS(NS, 'tspan'); back.setAttribute('dy', '-.28em'); back.textContent = '\u200b'; e.appendChild(back); i = m.index + m[0].length; } if (i < text.length) e.appendChild(document.createTextNode(text.slice(i))); } else e.textContent = text; }
    if (parent) parent.appendChild(e); return e; };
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
      el('text', { x: 20, y: 27, class: 'fk-lab fk-lab--s', fill: COL.yel, style: 'text-anchor:start' }, svg, 'A (effective)');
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
      const iL = 40; vec(svg, OX, OY, OX + ix * iL, OY + iy * iL, COL.cur, 3, 'I', OX + ix * iL * 0.55 + iy * 13, OY + iy * iL * 0.55 - ix * 13 + 4);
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
      if (nParts > 1 || !hasR) bits.push(`Z = <b>${f3(c.Z)} Ω</b>`); if (nParts > 1) bits.push(`θ = <b>${Math.abs(c.phi).toFixed(1)}°</b>`);
      bits.push(`I<sub>eff</sub> = <b>${isFinite(Ief) ? f3(Ief, 2) : '∞'} A</b>`);
      let msg;
      if (mode === 'R') msg = 'المقاومة الأومية: الجهد والتيار <b>في نفس الطور</b>، بيكبروا مع بعض ويصفّروا مع بعض. والتردد مش بيأثر على المقاومة.';
      else if (mode === 'L') msg = 'الملف: التيار <b>متأخر</b> عن الجهد بزاوية 90° (ربع دورة). زوّد التردد وشوف <bdi>X<sub>L</sub></bdi> تكبر خطيًا والتيار يقل.';
      else if (mode === 'C') msg = 'المكثف: التيار <b>متقدم</b> عن الجهد بزاوية 90°. زوّد التردد وشوف <bdi>X<sub>C</sub></bdi> تقل والتيار يزيد.';
      else if (c.kind === 'ohmic') msg = '<bdi>X<sub>L</sub> = X<sub>C</sub></bdi>: الدايرة <b>أومية</b> (رنين)، التيار أكبر ما يكون وفي نفس طور الجهد.';
      else msg = `الدايرة <b>${c.kind === 'inductive' ? 'حثية' : 'سعوية'}</b>: الجهد الكلي مش مجموع الجهود جبريًا، هو مجموعهم <b>اتجاهيًا</b>: <bdi>${mode === 'RL' ? 'V = √(V<sub>R</sub>² + V<sub>L</sub>²)' : mode === 'RC' ? 'V = √(V<sub>R</sub>² + V<sub>C</sub>²)' : 'V = √(V<sub>R</sub>² + (V<sub>L</sub> − V<sub>C</sub>)²)'}</bdi> · <bdi>tan θ = ${mode === 'RL' ? 'X<sub>L</sub>/R' : mode === 'RC' ? 'X<sub>C</sub>/R' : '(X<sub>L</sub> − X<sub>C</sub>)/R'}</bdi>.`;
      read.innerHTML = bits.join(' · ') + `<br><span class="ar">${msg}</span>`;
      sl.forEach(l => { const k = l.querySelector('input').dataset.k, b = l.querySelector('b');
        b.textContent = k === 'f' ? st.f + ' Hz' : k === 'R' ? st.R + ' Ω' : k === 'L' ? st.L.toFixed(2) + ' H' : Math.round(st.C * 1e6) + ' μF'; });
      bar.querySelector('[data-k=run]').textContent = st.run ? 'Pause' : 'Play';
    }
    const go = loop(n, dt => { if (st.run) st.ph += 2 * Math.PI * 0.25 * dt; draw(); return st.run; });
    bar.addEventListener('click', e => { if (!e.target.closest('[data-k=run]')) return; st.run = !st.run; if (!st.run) st.ph = 0; draw(); go(); });
    sl.forEach(l => l.querySelector('input').addEventListener('input', e => { const k = e.target.dataset.k; st[k] = k === 'C' ? +e.target.value * 1e-6 : +e.target.value; draw(); }));
    draw(); go();
  }


  // ============ the capacitor on DC: plates, gap, insulator, battery; charging and discharging through a lamp ============
  function mountCapacitor(n) {
    n.classList.add('ek-board', 'ac-cap');
    const H = 250, E0 = 8.85e-12, K = 4, TAU = 0.9;
    const st = { A: 40, d: 2, diel: false, V: 9, mode: 'idle', q: 0, hist: [], t: 0 };   // A in cm², d in mm, q as a fraction of Qmax-of-the-lab
    const capOf = () => (st.diel ? K : 1) * E0 * st.A * 1e-4 / (st.d * 1e-3);
    const QMAX = K * E0 * 60e-4 / 1e-3 * 12;   // the largest charge the lab can reach
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'A parallel-plate capacitor joined by a switch to a battery or to a lamp; the charge on the plates and the current over time' }, n);
    const bar = h(`<div class="ek-bar"><button class="ek-pill ek-pill--y" data-k="charge">Charge (to battery)</button><button class="ek-pill" data-k="discharge">Discharge (through lamp)</button><button class="ek-pill" data-k="diel" aria-pressed="false">Insulator between plates</button></div>`);
    const sA = slider('A', 'Plate area A', 10, 60, 5, st.A), sD = slider('d', 'Gap d', 1, 5, 0.5, st.d), sV = slider('V', 'Battery', 2, 12, 1, st.V);
    const read = h('<div class="ek-read"></div>');
    n.append(svg, bar, sA, sD, sV, read);
    let Q = 0, I = 0;   // coulombs, amps (visual time)
    function draw() {
      svg.innerHTML = '';
      const C = capOf(), Vc = Q / C, frac = Q / QMAX, ph = 40 + st.A * 2.2, gap = 14 + st.d * 14, cx = 130, x1 = cx - gap / 2, x2 = cx + gap / 2, cy = 112;
      // plates + insulator
      if (st.diel) el('rect', { x: x1 + 4, y: cy - ph / 2, width: gap - 8, height: ph, fill: COL.org, opacity: .6 }, svg);
      el('rect', { x: x1 - 5, y: cy - ph / 2, width: 6, height: ph, fill: COL.sky }, svg); el('rect', { x: x2 - 1, y: cy - ph / 2, width: 6, height: ph, fill: COL.sky }, svg);
      // charges on the plates and the field between them
      const fv = Math.sqrt(Math.min(1, frac)), nq = Math.round(fv * 18), rows = Math.max(1, nq);
      for (let k = 0; k < nq; k++) { const y = cy - ph / 2 + 6 + (k + 0.5) * (ph - 12) / rows;
        el('text', { x: x1 - 14, y: y + 4, class: 'fk-lab fk-lab--s', fill: COL.cur }, svg, '+'); el('text', { x: x2 + 14, y: y + 4, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, '−'); }
      const nf = Math.round(fv * 8);
      for (let k = 0; k < nf; k++) { const y = cy - ph / 2 + (k + 0.5) * ph / nf; el('line', { x1: x1 + 3, y1: y, x2: x2 - 6, y2: y, stroke: COL.yel, 'stroke-width': 1.2, opacity: .7 }, svg); arrow(svg, x2 - 5, y, 0, COL.yel, 4); }
            // circuit: left plate up to a switch; battery on the left branch, lamp on the right branch
      const top = 20, bot = 214, SWX = cx, SWY = top;
      el('path', { d: `M${x1 - 2} ${cy - ph / 2}L${x1 - 2} ${top + 10}`, fill: 'none', stroke: COL.line, 'stroke-width': 2 }, svg);
      el('path', { d: `M${x2 + 2} ${cy + ph / 2}L${x2 + 2} ${bot}L30 ${bot}L30 ${top}L${x1 - 26} ${top}`, fill: 'none', stroke: st.mode === 'charge' && Math.abs(I) > 1e-15 ? COL.cur : COL.line, 'stroke-width': 2 }, svg);
      el('path', { d: `M${x2 + 2} ${bot}L240 ${bot}L240 ${top}L${x1 + 22} ${top}`, fill: 'none', stroke: st.mode === 'discharge' && Math.abs(I) > 1e-15 ? COL.cur : COL.line, 'stroke-width': 2 }, svg);
      // switch blade
      const toL = st.mode === 'charge', toR = st.mode === 'discharge';
      el('circle', { cx: x1 - 2, cy: top + 10, r: 3.5, fill: COL.sky }, svg); el('circle', { cx: x1 - 26, cy: top, r: 3.5, fill: COL.sky }, svg); el('circle', { cx: x1 + 22, cy: top, r: 3.5, fill: COL.sky }, svg);
      el('line', { x1: x1 - 2, y1: top + 10, x2: toL ? x1 - 26 : toR ? x1 + 22 : x1 - 2, y2: toL || toR ? top : top - 4, stroke: COL.yel, 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
      el('text', { x: x1 + 12, y: top + 24, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, 'K');
      // battery on the left side
      el('rect', { x: 18, y: 100, width: 24, height: 26, fill: COL.navy }, svg);
      el('line', { x1: 16, y1: 104, x2: 44, y2: 104, stroke: COL.yel, 'stroke-width': 3 }, svg); el('line', { x1: 22, y1: 114, x2: 38, y2: 114, stroke: COL.yel, 'stroke-width': 3 }, svg);
      el('text', { x: 56, y: 116, class: 'fk-lab fk-lab--s', fill: COL.yel, 'text-anchor': 'start' }, svg, `${st.V} V`);
      // lamp on the right side
      const glow = st.mode === 'discharge' ? Math.min(1, Math.abs(I) / (capOf() * st.V / TAU) * 1.6) : 0, LX = 240, LY = 112;
      if (glow > 0.03) el('circle', { cx: LX, cy: LY, r: 14 + 12 * glow, fill: COL.yel, opacity: .15 + .3 * glow }, svg);
      el('circle', { cx: LX, cy: LY, r: 12, fill: glow > 0.03 ? `rgba(239,211,73,${.3 + .7 * glow})` : COL.navy, stroke: COL.sky, 'stroke-width': 2 }, svg);
      el('path', { d: `M${LX - 6} ${LY - 6}L${LX + 6} ${LY + 6}M${LX + 6} ${LY - 6}L${LX - 6} ${LY + 6}`, stroke: COL.sky, 'stroke-width': 1.6 }, svg);
      el('text', { x: LX, y: LY + 30, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, 'lamp');
      // current–time trace
      const gL = 266, gT = 12, gW = 146, gH = 92, mid = gT + gH / 2;
      el('rect', { x: gL, y: gT, width: gW, height: gH, rx: 8, fill: 'rgba(201,230,255,.05)', stroke: 'rgba(201,230,255,.2)' }, svg);
      el('line', { x1: gL, y1: mid, x2: gL + gW, y2: mid, stroke: COL.dim }, svg);
      const sc = Math.max(1e-30, ...st.hist.map(Math.abs)); let d = '';
      st.hist.forEach((v, i) => { d += (i ? 'L' : 'M') + (gL + 4 + i / 119 * (gW - 8)).toFixed(1) + ' ' + (mid - v / sc * (gH / 2 - 8)).toFixed(1); });
      if (d) el('path', { d, fill: 'none', stroke: COL.cur, 'stroke-width': 2 }, svg);
      el('text', { x: gL + 6, y: gT + 14, class: 'fk-lab fk-lab--s', fill: COL.cur, 'text-anchor': 'start' }, svg, 'current I');
      // charge bar
      el('rect', { x: gL, y: 116, width: gW, height: 98, rx: 8, fill: 'rgba(201,230,255,.05)', stroke: 'rgba(201,230,255,.2)' }, svg);
      el('text', { x: gL + gW / 2, y: 134, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, 'charge Q on a plate');
      el('rect', { x: gL + 12, y: 146, width: gW - 24, height: 14, rx: 7, fill: 'rgba(201,230,255,.12)' }, svg);
      el('rect', { x: gL + 12, y: 146, width: Math.max(2, (gW - 24) * fv), height: 14, rx: 7, fill: COL.yel }, svg);
      el('text', { x: gL + gW / 2, y: 182, class: 'fk-lab fk-lab--s', fill: COL.yel }, svg, `V_C = ${Vc.toFixed(2)} V`);
      el('text', { x: gL + gW / 2, y: 202, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, `C = ${(C * 1e12).toFixed(1)} pF`);
      // readout
      let msg;
      if (st.mode === 'charge' && Vc < st.V * 0.98) msg = 'الإلكترونات بتتسحب من اللوح الموجب وبتتكوم على السالب، والتيار <b>أكبر حاجة لحظة التوصيل</b> وبيقل لحد ما يصفّر لما <bdi>V<sub>C</sub></bdi> = جهد البطارية.';
      else if (st.mode === 'charge') msg = 'المكثف <b>اتشحن خلاص</b>: التيار وقف، والشحنة <bdi>Q = CV</bdi>. غيّر المساحة أو المسافة أو حط عازل وشوف C والشحنة بيتغيروا.';
      else if (st.mode === 'discharge' && Q > QMAX * 0.002) msg = 'المكثف بيفرّغ في اللمبة: التيار <b>عكس</b> اتجاه الشحن، والطاقة المخزّنة في المجال الكهربي بتطلع نور.';
      else msg = 'دوس <bdi>Charge</bdi> عشان توصّل المكثف بالبطارية. المكثف بيخزّن الطاقة في صورة <b>مجال كهربي</b> بين اللوحين.';
      read.innerHTML = `C = εA/d = <b>${(C * 1e12).toFixed(1)} pF</b> · Q = CV = <b>${(Q * 1e12).toFixed(0)} pC</b> · energy ½CV<sub>C</sub>² = <b>${(0.5 * C * Vc * Vc * 1e12).toFixed(0)} pJ</b><br><span class="ar">${msg}</span>`;
      sA.querySelector('b').textContent = st.A + ' cm²'; sD.querySelector('b').textContent = st.d + ' mm'; sV.querySelector('b').textContent = st.V + ' V';
      bar.querySelector('[data-k=diel]').setAttribute('aria-pressed', st.diel);
      bar.querySelector('[data-k=charge]').setAttribute('aria-pressed', st.mode === 'charge'); bar.querySelector('[data-k=discharge]').setAttribute('aria-pressed', st.mode === 'discharge');
    }
    let acc = 0;
    const go = loop(n, dt => {
      const C = capOf();
      if (st.mode === 'charge') { const target = C * st.V; I = (target - Q) / TAU; Q += I * dt; }
      else if (st.mode === 'discharge') { I = -Q / TAU; Q += I * dt; }
      else I = 0;
      acc += dt; while (acc > 1 / 30) { acc -= 1 / 30; st.hist.push(I); if (st.hist.length > 120) st.hist.shift(); }
      draw();
      return st.mode !== 'idle' && (Math.abs(I) > 1e-16 || st.hist.some(v => Math.abs(v) > 1e-16));
    });
    bar.addEventListener('click', e => { const z = e.target.closest('button'); if (!z) return; const k = z.dataset.k;
      if (k === 'diel') st.diel = !st.diel; else st.mode = k; draw(); go(); });
    [sA, sD, sV].forEach(l => l.querySelector('input').addEventListener('input', e => { st[e.target.dataset.k] = +e.target.value; draw(); go(); }));
    draw();
  }


  // ============ the tuning (resonant) circuit: I against f, the resonance peak, a lamp ============
  function mountResonance(n) {
    n.classList.add('ek-board', 'ac-res');
    const H = 232, V = 12;
    const st = { f: 250, R: 20, L: 0.1, C: 2e-6 };
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'A tuning circuit: a variable-frequency AC source, a resistor, a coil, a variable capacitor and a lamp; the graph of current against frequency with the resonance peak' }, n);
    const bar = h(`<div class="ek-bar"><button class="ek-pill ek-pill--y" data-k="tune">Tune to resonance</button></div>`);
    const sl = [slider('f', 'Source frequency f', 20, 1000, 5, st.f), slider('C', 'Capacitance C', 1, 40, 0.5, st.C * 1e6), slider('L', 'Inductance L', 10, 300, 5, st.L * 1000), slider('R', 'Resistance R', 10, 100, 5, st.R)];
    const read = h('<div class="ek-read"></div>');
    n.append(svg, bar, ...sl, read);
    const FMAX = 1000, ITOP = 1.3;
    function draw() {
      svg.innerHTML = '';
      const c = AC.circuit({ V, ...st }), f0 = AC.resonance(st.L, st.C), Imax = V / st.R;
      // ---- graph: I against f
      const gL = 34, gT = 14, gW = 372, gH = 130, px = f => gL + f / FMAX * gW, py = I => gT + gH - Math.min(1, I / ITOP) * (gH - 12);
      el('rect', { x: gL, y: gT, width: gW, height: gH, rx: 8, fill: 'rgba(201,230,255,.05)', stroke: 'rgba(201,230,255,.2)' }, svg);
      let d = ''; for (let i = 1; i <= 300; i++) { const f = i / 300 * FMAX, I = AC.circuit({ V, ...st, f }).I; d += (i > 1 ? 'L' : 'M') + px(f).toFixed(1) + ' ' + py(I).toFixed(1); }
      el('path', { d, fill: 'none', stroke: COL.cur, 'stroke-width': 2.4 }, svg);
      if (f0 <= FMAX) { el('line', { x1: px(f0), y1: gT + 4, x2: px(f0), y2: gT + gH, stroke: COL.yel, 'stroke-width': 1.4, 'stroke-dasharray': '4 4' }, svg);
        el('text', { x: Math.min(px(f0), gL + gW - 40), y: gT + gH + 14, class: 'fk-lab fk-lab--s', fill: COL.yel }, svg, `f₀ = ${f3(f0)} Hz`); }
      if (f0 <= FMAX) { if (px(f0) > gL + 80) el('text', { x: (gL + px(f0)) / 2, y: gT + 34, class: 'fk-lab fk-lab--s', fill: COL.org }, svg, 'capacitive');
        if (px(f0) < gL + gW - 80) el('text', { x: (px(f0) + gL + gW) / 2, y: gT + 34, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, 'inductive'); }
      el('circle', { cx: px(st.f), cy: py(c.I), r: 6, fill: COL.yel, stroke: COL.navy, 'stroke-width': 2 }, svg);
      el('text', { x: gL + 8, y: gT + 16, class: 'fk-lab fk-lab--s', fill: COL.cur, 'text-anchor': 'start' }, svg, 'I (A)');
      el('text', { x: gL + gW - 6, y: gT + gH - 6, class: 'fk-lab fk-lab--s', fill: COL.dim, style: 'text-anchor:end' }, svg, 'f (Hz) →');
      if (f0 <= FMAX) el('text', { x: Math.min(px(f0) + 8, gL + gW - 70), y: py(Imax) + 4, class: 'fk-lab fk-lab--s', fill: COL.cur, 'text-anchor': 'start' }, svg, `I max = V/R = ${f3(Imax, 2)} A`);
      // ---- circuit strip with a lamp that glows with I²
      const SY = 186, glow = Math.min(1, (c.I / 0.6) ** 2);
      el('path', { d: `M40 ${SY}L400 ${SY}L400 ${SY + 34}L40 ${SY + 34}Z`, fill: 'none', stroke: COL.cur, 'stroke-width': 2 }, svg);
      el('circle', { cx: 40, cy: SY + 17, r: 13, fill: '#022C52', stroke: COL.yel, 'stroke-width': 2 }, svg);
      el('path', { d: `M32 ${SY + 17}c3 -7 6 -7 8 0s5 7 8 0`, fill: 'none', stroke: COL.yel, 'stroke-width': 2 }, svg);
      el('text', { x: 40, y: SY - 14, class: 'fk-lab fk-lab--s', fill: COL.yel }, svg, `${st.f} Hz`);
      const box = (cx, col, lab) => { el('rect', { x: cx - 24, y: SY - 9, width: 48, height: 18, rx: 4, fill: COL.navy, stroke: col, 'stroke-width': 2 }, svg); el('text', { x: cx, y: SY - 14, class: 'fk-lab fk-lab--s', fill: col }, svg, lab); };
      box(118, COL.mint, `R ${st.R} Ω`); el('text', { x: 118, y: SY + 4, class: 'fk-lab fk-lab--s', fill: COL.mint, style: 'stroke:none' }, svg, 'R');
      box(200, COL.sky, `X_L ${f3(c.XL)}`); { let dd = `M178 ${SY}`; for (let j = 0; j < 4; j++) dd += 'a5.5 6 0 0 1 11 0'; el('path', { d: dd, fill: 'none', stroke: COL.sky, 'stroke-width': 2 }, svg); }
      box(282, COL.org, `X_C ${f3(c.XC)}`); el('line', { x1: 278, y1: SY - 8, x2: 278, y2: SY + 8, stroke: COL.org, 'stroke-width': 3 }, svg); el('line', { x1: 286, y1: SY - 8, x2: 286, y2: SY + 8, stroke: COL.org, 'stroke-width': 3 }, svg);
      el('line', { x1: 270, y1: SY + 10, x2: 294, y2: SY - 12, stroke: COL.org, 'stroke-width': 1.6 }, svg); arrow(svg, 294, SY - 12, -0.74, COL.org, 6);
      // lamp
      if (glow > 0.02) el('circle', { cx: 360, cy: SY, r: 12 + 16 * glow, fill: COL.yel, opacity: 0.12 + 0.35 * glow }, svg);
      el('circle', { cx: 360, cy: SY, r: 11, fill: glow > 0.05 ? COL.yel : '#022C52', 'fill-opacity': 0.25 + 0.75 * glow, stroke: COL.yel, 'stroke-width': 2 }, svg);
      el('path', { d: `M353 ${SY + 4}l4 -8l3 6l3 -6l4 8`, fill: 'none', stroke: COL.navy, 'stroke-width': 1.6 }, svg);
      el('text', { x: 360, y: SY - 18, class: 'fk-lab fk-lab--s', fill: COL.yel }, svg, 'lamp');
      // ---- readout
      const near = Math.abs(st.f - f0) / f0 < 0.02;
      read.innerHTML = `f₀ = 1/(2π√(LC)) = <b>${f3(f0)} Hz</b> · X<sub>L</sub> = <b>${f3(c.XL)} Ω</b> · X<sub>C</sub> = <b>${f3(c.XC)} Ω</b> · Z = <b>${f3(c.Z)} Ω</b> · I = <b>${f3(c.I, 2)} A</b><br><span class="ar">${near ? 'رنين! <bdi>X<sub>L</sub> = X<sub>C</sub></bdi> فـ <bdi>Z = R</bdi> والتيار أكبر ما يكون <bdi>(I = V/R)</bdi> واللمبة منوّرة على الآخر.' : st.f < f0 ? 'التردد أقل من تردد الرنين: <bdi>X<sub>C</sub> &gt; X<sub>L</sub></bdi> والدايرة <b>سعوية</b>. قرّب f من <bdi>f₀</bdi>، أو غيّر C لحد ما الرنين ييجي عند ترددك.' : 'التردد أكبر من تردد الرنين: <bdi>X<sub>L</sub> &gt; X<sub>C</sub></bdi> والدايرة <b>حثية</b>. قرّب f من <bdi>f₀</bdi>، أو غيّر C لحد ما الرنين ييجي عند ترددك.'}</span>`;
      sl.forEach(l => { const k = l.querySelector('input').dataset.k, b = l.querySelector('b');
        b.textContent = k === 'f' ? st.f + ' Hz' : k === 'R' ? st.R + ' Ω' : k === 'L' ? Math.round(st.L * 1000) + ' mH' : (st.C * 1e6).toFixed(1) + ' μF'; });
    }
    bar.addEventListener('click', e => { if (!e.target.closest('[data-k=tune]')) return; const f0 = AC.resonance(st.L, st.C); st.f = Math.max(20, Math.min(1000, Math.round(f0 / 5) * 5)); sl[0].querySelector('input').value = st.f; draw(); });
    sl.forEach(l => l.querySelector('input').addEventListener('input', e => { const k = e.target.dataset.k, v = +e.target.value; st[k] = k === 'C' ? v * 1e-6 : k === 'L' ? v / 1000 : v; draw(); }));
    draw();
  }

  // ============ the oscillating (LC) circuit: battery → capacitor → coil, energy swapping, damping ============
  function mountLC(n) {
    n.classList.add('ek-board', 'ac-lc');
    const H = 262;
    const st = { sw: 'a', q: 1, t: 0, A: 1, damp: true, run: true, hist: [], L: 0.25e-3, C: 1e-6 };
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'An oscillating circuit: a battery, a capacitor and a coil joined by two switches a and b; charge and current graphs and the energy shared between the capacitor and the coil' }, n);
    const bar = h(`<div class="ek-bar"><button class="ek-pill ek-pill--y" data-k="a">Switch a: charge</button><button class="ek-pill" data-k="b">Switch b: to the coil</button><button class="ek-pill" data-k="damp" aria-pressed="true">Coil resistance</button><button class="ek-pill" data-k="run">Pause</button></div>`);
    const read = h('<div class="ek-read"></div>');
    n.append(svg, bar, read);
    const SLOW = 1 / 2.4;   // one oscillation shown every 2.4 s
    function draw() {
      svg.innerHTML = '';
      const w = 2 * Math.PI * SLOW, ph = w * st.t, osc = st.sw === 'b';
      const q = osc ? st.A * Math.cos(ph) : st.q, i = osc ? st.A * Math.sin(ph) : 0;   // i in units of Qω (positive: flowing from the top plate through the coil)
      // ---- circuit: battery (left) · switch a · capacitor (middle) · switch b · coil (right)
      const top = 30, bot = 140, xB = 40, xC = 150, xL = 262;
      el('path', { d: `M${xB} ${top}L${xL} ${top}M${xB} ${bot}L${xL} ${bot}`, fill: 'none', stroke: COL.line, 'stroke-width': 2 }, svg);
      // battery
      el('line', { x1: xB, y1: top, x2: xB, y2: 74, stroke: COL.line, 'stroke-width': 2 }, svg); el('line', { x1: xB, y1: 96, x2: xB, y2: bot, stroke: COL.line, 'stroke-width': 2 }, svg);
      el('line', { x1: xB - 14, y1: 78, x2: xB + 14, y2: 78, stroke: COL.yel, 'stroke-width': 3 }, svg); el('line', { x1: xB - 8, y1: 90, x2: xB + 8, y2: 90, stroke: COL.yel, 'stroke-width': 3 }, svg);
      el('text', { x: xB - 22, y: 82, class: 'fk-lab fk-lab--s', fill: COL.yel }, svg, '+'); el('text', { x: xB, y: bot + 18, class: 'fk-lab fk-lab--s', fill: COL.yel }, svg, 'battery');
      // switches on the top wire
      const swit = (x, on, lab) => { el('rect', { x: x - 16, y: top - 8, width: 32, height: 16, fill: '#022C52' }, svg); el('circle', { cx: x - 12, cy: top, r: 3, fill: COL.sky }, svg); el('circle', { cx: x + 12, cy: top, r: 3, fill: COL.sky }, svg);
        el('line', { x1: x - 12, y1: top, x2: on ? x + 12 : x + 8, y2: on ? top : top - 14, stroke: on ? COL.mint : COL.sky, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, svg); el('text', { x, y: top - 14, class: 'fk-lab fk-lab--s', fill: on ? COL.mint : COL.sky }, svg, lab); };
      swit(95, st.sw === 'a', 'a'); swit(206, osc, 'b');
      // capacitor: plates + charges + field
      el('line', { x1: xC, y1: top, x2: xC, y2: 70, stroke: COL.line, 'stroke-width': 2 }, svg); el('line', { x1: xC, y1: 100, x2: xC, y2: bot, stroke: COL.line, 'stroke-width': 2 }, svg);
      el('line', { x1: xC - 26, y1: 72, x2: xC + 26, y2: 72, stroke: COL.org, 'stroke-width': 4 }, svg); el('line', { x1: xC - 26, y1: 98, x2: xC + 26, y2: 98, stroke: COL.org, 'stroke-width': 4 }, svg);
      const nq = Math.round(Math.abs(q) * 5);
      for (let k = 0; k < nq; k++) { const x = xC - 20 + k * 10; el('text', { x, y: 66, class: 'fk-lab fk-lab--s', fill: q > 0 ? COL.yel : COL.sky }, svg, q > 0 ? '+' : '−'); el('text', { x, y: 112, class: 'fk-lab fk-lab--s', fill: q > 0 ? COL.sky : COL.yel }, svg, q > 0 ? '−' : '+'); }
      if (Math.abs(q) > 0.08) for (let k = 0; k < 3; k++) { const x = xC - 14 + k * 14; el('line', { x1: x, y1: q > 0 ? 77 : 93, x2: x, y2: q > 0 ? 91 : 79, stroke: COL.sky, 'stroke-width': 1.2, opacity: Math.abs(q) }, svg); arrow(svg, x, q > 0 ? 92 : 78, q > 0 ? Math.PI / 2 : -Math.PI / 2, COL.sky, 4); }
      el('text', { x: xC + 44, y: 89, class: 'fk-lab fk-lab--s', fill: COL.org }, svg, 'C');
      // coil + magnetic field rings
      el('line', { x1: xL, y1: top, x2: xL, y2: 56, stroke: COL.line, 'stroke-width': 2 }, svg); el('line', { x1: xL, y1: 116, x2: xL, y2: bot, stroke: COL.line, 'stroke-width': 2 }, svg);
      { let dd = `M${xL} 56`; for (let j = 0; j < 5; j++) dd += 'a10 6 0 0 1 0 12'; el('path', { d: dd, fill: 'none', stroke: COL.sky, 'stroke-width': 2.4 }, svg); }
      if (Math.abs(i) > 0.08) for (let k = 1; k <= 2; k++) el('ellipse', { cx: xL + 5, cy: 86, rx: 16 + k * 10, ry: 36 + k * 8, fill: 'none', stroke: COL.cur, 'stroke-width': 1.4, opacity: Math.abs(i) * (1.1 - k * 0.3), 'stroke-dasharray': '5 4' }, svg);
      el('text', { x: xL + 34, y: 60, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, 'L');
      // current arrows on the loop (capacitor ↔ coil)
      if (osc && Math.abs(i) > 0.06) { const dir = i > 0 ? 1 : -1, op = Math.min(1, Math.abs(i) + 0.2);
        [[(xC + xL) / 2 + 14, top, dir > 0 ? 0 : Math.PI], [(xC + xL) / 2, bot, dir > 0 ? Math.PI : 0]].forEach(([x, y, a]) => { const g = el('g', { opacity: op }, svg); arrow(g, x, y, a, COL.cur, 8); });
        el('text', { x: (xC + xL) / 2, y: bot - 8, class: 'fk-lab fk-lab--s', fill: COL.cur }, svg, 'I'); }
      // ---- energy bars
      const eC = q * q, eL = i * i, bx = 322, bw = 30, bh = 104, by = 34;
      [[eC, COL.org, 'E (C)', 0], [eL, COL.sky, 'E (L)', 44]].forEach(([e, col, lab, dx]) => { el('rect', { x: bx + dx, y: by, width: bw, height: bh, rx: 4, fill: 'rgba(201,230,255,.06)', stroke: 'rgba(201,230,255,.25)' }, svg);
        el('rect', { x: bx + dx, y: by + bh * (1 - Math.min(1, e)), width: bw, height: bh * Math.min(1, e), rx: 4, fill: col }, svg); el('text', { x: bx + dx + bw / 2, y: by + bh + 15, class: 'fk-lab fk-lab--s', fill: col }, svg, lab); });
      el('text', { x: bx + 37, y: by - 10, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, 'energy');
      // ---- q and i against time
      const gL = 20, gT = 172, gW = 386, gH = 78, mid = gT + gH / 2;
      el('rect', { x: gL, y: gT, width: gW, height: gH, rx: 8, fill: 'rgba(201,230,255,.05)', stroke: 'rgba(201,230,255,.2)' }, svg);
      el('line', { x1: gL, y1: mid, x2: gL + gW, y2: mid, stroke: COL.dim }, svg);
      const path = (k, col) => { if (st.hist.length < 2) return; let d = ''; st.hist.forEach((p, j) => { d += (j ? 'L' : 'M') + (gL + gW - (st.hist.length - 1 - j) * 1.6).toFixed(1) + ' ' + (mid - p[k] * (gH / 2 - 6)).toFixed(1); }); el('path', { d, fill: 'none', stroke: col, 'stroke-width': 2 }, svg); };
      path(0, COL.org); path(1, COL.cur);
      el('text', { x: gL + 8, y: gT + 14, class: 'fk-lab fk-lab--s', fill: COL.org, 'text-anchor': 'start' }, svg, 'Q'); el('text', { x: gL + 24, y: gT + 14, class: 'fk-lab fk-lab--s', fill: COL.cur, 'text-anchor': 'start' }, svg, 'I');
      el('text', { x: gL + gW - 6, y: gT + gH - 6, class: 'fk-lab fk-lab--s', fill: COL.dim, style: 'text-anchor:end' }, svg, 't →');
      // ---- readout
      const T = 2 * Math.PI * Math.sqrt(st.L * st.C), fr = 1 / T;
      let msg;
      if (!osc) msg = st.q > 0.99 ? 'المكثف اتشحن: الطاقة متخزنة فيه في صورة <b>مجال كهربي</b>. دلوقتي افصل a ووصّل b.' : 'المفتاح a مقفول: البطارية بتشحن المكثف.';
      else if (st.A < 0.04) msg = 'الذبذبة <b>اضمحلت</b>: مقاومة الملف والأسلاك حوّلت الطاقة لحرارة. اشحن تاني بالمفتاح a.';
      else if (Math.abs(q) > 0.9 * st.A) msg = 'المكثف مشحون على الآخر والتيار صفر: كل الطاقة <b>كهربية</b> في المكثف.';
      else if (Math.abs(i) > 0.9 * st.A) msg = 'المكثف فاضي والتيار أقصى قيمة: كل الطاقة <b>مغناطيسية</b> في الملف. الـ <bdi>emf</bdi> المستحثة هتكمّل دفع الشحنات وتشحن المكثف بالعكس.';
      else msg = 'الطاقة بتتنقل بين <b>المجال الكهربي</b> في المكثف و<b>المجال المغناطيسي</b> في الملف.';
      read.innerHTML = `L = 0.25 mH · C = 1 μF → T = 2π√(LC) = <b>${(T * 1e6).toFixed(1)} μs</b> · f = <b>${(fr / 1000).toFixed(2)} kHz</b> <span class="cl-muted">(shown slowed down)</span><br><span class="ar">${msg}</span>`;
      bar.querySelector('[data-k=damp]').setAttribute('aria-pressed', st.damp); bar.querySelector('[data-k=run]').textContent = st.run ? 'Pause' : 'Play';
      bar.querySelector('[data-k=a]').setAttribute('aria-pressed', st.sw === 'a'); bar.querySelector('[data-k=b]').setAttribute('aria-pressed', osc);
    }
    const go = loop(n, dt => {
      if (!st.run) { draw(); return false; }
      if (st.sw === 'a') { st.q = Math.min(1, st.q + dt * 2.5); }
      else { st.t += dt; if (st.damp) st.A *= Math.exp(-0.22 * dt); }
      const w = 2 * Math.PI * SLOW * st.t, osc = st.sw === 'b';
      st.hist.push([osc ? st.A * Math.cos(w) : st.q, osc ? st.A * Math.sin(w) : 0]); if (st.hist.length > 240) st.hist.shift();
      draw(); return true;
    });
    bar.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k;
      if (k === 'a') { if (st.sw !== 'a') { st.sw = 'a'; st.q = Math.max(0, st.A * Math.cos(2 * Math.PI * SLOW * st.t)); } }
      else if (k === 'b') { if (st.sw !== 'b') { st.sw = 'b'; st.A = st.q; st.t = 0; } }
      else if (k === 'damp') st.damp = !st.damp;
      else if (k === 'run') st.run = !st.run;
      draw(); go(); });
    st.q = 1; draw(); go();
  }

  const MOUNT = { hotwire: mountHotwire, phasor: mountPhasor, capacitor: mountCapacitor, resonance: mountResonance, lc: mountLC };
  function mountIn(root) { root.querySelectorAll('[data-ac]').forEach(n => { if (n._ac) return; const f = MOUNT[n.dataset.ac]; if (f) { n._ac = true; f(n); } }); }
  document.addEventListener('comnt:step', e => { const s = e.detail && e.detail.step && document.getElementById(e.detail.step); if (s) requestAnimationFrame(() => mountIn(s)); });
  window.addEventListener('load', () => document.querySelectorAll('section[data-step]').forEach(s => { if (s.offsetParent) mountIn(s); }));
  window.ACKit = { mountIn };
})();
