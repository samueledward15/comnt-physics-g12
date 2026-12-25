/* Comnt Induction Kit — the Chapter 3 widgets, all driven by labs/induction-engine.js.
 *   <div data-ik="faraday"></div>    Faraday's experiment: move a bar magnet into / out of a coil, watch the galvanometer (Lenz's rule shown live)
 *   <div data-ik="rail"></div>     a rod sliding on two rails in a field: emf = Bℓv, Fleming's right hand, the Lenz drag F = BIℓ
 *   <div data-ik="mutual"></div>   mutual induction: switch / rheostat / move / iron core on a primary coil, galvanometer on the secondary (back vs forward emf)
 *   <div data-ik="self"></div>     self induction: switch an inductor (wire / hollow coil / iron core) on and off, I–t growth & decay, neon lamp + spark
 *   <div data-ik="generator" data-mode="dc"?></div>  a coil spinning between two poles (top view) + its emf over one turn; AC slip rings or DC commutator
 * Same look as the field kit: navy board, sky lines, coral current, yellow answers, mint "checked". */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg', IE = window.ComntInduction, W = 420;
  const COL = { navy: '#013869', sky: '#C9E6FF', yel: '#EFD349', cur: '#FF8A7A', mint: '#7FE0A8', red: '#D82B35', dim: 'rgba(201,230,255,.35)', line: 'rgba(201,230,255,.55)' };
  const el = (tag, attrs, parent, text) => { const e = document.createElementNS(NS, tag); for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
  const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
  const arrow = (g, x, y, ang, col, s) => { s = s || 9; const c = Math.cos(ang), sn = Math.sin(ang); el('path', { d: `M${x + c * s} ${y + sn * s}L${x - c * s * .6 - sn * s * .6} ${y - sn * s * .6 + c * s * .6}L${x - c * s * .6 + sn * s * .6} ${y - sn * s * .6 - c * s * .6}Z`, fill: col }, g); };
  const fmtI = v => { const a = Math.abs(v); return a < 1e-7 ? '0' : a < 1e-3 ? (v * 1e6).toFixed(a < 1e-5 ? 1 : 0) + ' μA' : a < 1 ? (v * 1e3).toFixed(2) + ' mA' : v.toFixed(2) + ' A'; };
  const fmtV = v => { const a = Math.abs(v); return a < 1e-4 ? '0' : a < 1 ? (v * 1e3).toFixed(a < 0.01 ? 2 : 1) + ' mV' : v.toFixed(2) + ' V'; };

  // ============ Faraday's experiment ============
  function mountFaraday(n) {
    n.classList.add('ek-board', 'ik-faraday');
    const H = 276, AX = 124, CX = 292, A_PX = 54, PXM = 1000, TURNS = 8, PITCH = 12, MW = 112, MH = 36;
    const phys = { N: 200, a: A_PX / PXM, m: 5, R: 20 };
    let mx = 76, v = 0, northRight = true, auto = null, speed = 1, drag = null, last = null, prevLink = null, emf = 0, hist = [], t = 0, raf = 0, maxSeen = 0;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'A bar magnet and a coil connected to a galvanometer' }, n);
    const bar = h(`<div class="ek-bar"><button class="ek-pill ek-pill--y" data-k="in">Push in →</button><button class="ek-pill ek-pill--y" data-k="out">← Pull out</button><button class="ek-pill" data-k="flip">Flip the magnet</button></div>`);
    const lab = h(`<label class="ek-slider"><span>Speed</span><input type="range" min="1" max="3" step="1" value="1"><b>slow</b></label>`), inp = lab.querySelector('input'), out = lab.querySelector('b');
    const read = h('<div class="ek-read"></div>'), cap = h('<p class="ek-cap">اسحب المغناطيس بإيدك، أو دوس <bdi>Push in</bdi> و<bdi>Pull out</bdi>. الجلفانومتر بيتحرك بس وهو <b>بيتحرك</b>.</p>');
    n.append(cap, svg, bar, lab, read);

    const gx = CX - (TURNS - 1) * PITCH / 2;   // first turn
    const link = () => (northRight ? 1 : -1) * IE.magnetFlux(phys.m, (CX - mx) / PXM, phys.N, phys.a);

    function draw() {
      svg.innerHTML = '';
      // strip chart of the emf (top left)
      const gL = 10, gT = 8, gW = 150, gH = 52, mid = gT + gH / 2;
      el('rect', { x: gL, y: gT, width: gW, height: gH, rx: 8, fill: 'rgba(201,230,255,.05)', stroke: 'rgba(201,230,255,.2)' }, svg);
      el('line', { x1: gL, y1: mid, x2: gL + gW, y2: mid, stroke: COL.dim }, svg);
      el('text', { x: gL + 6, y: gT + 14, class: 'fk-lab fk-lab--s', fill: COL.sky, 'text-anchor': 'start' }, svg, 'emf');
      const sc = Math.max(maxSeen, 1e-3);
      if (hist.length > 1) el('path', { d: 'M' + hist.map((e, i) => `${(gL + gW - (hist.length - 1 - i) * gW / 120).toFixed(1)} ${(mid - e / sc * (gH / 2 - 5)).toFixed(1)}`).join('L'), fill: 'none', stroke: COL.yel, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }, svg);

      // coil: back halves first (dim), then the magnet, then the front halves (so the magnet goes INSIDE the coil)
      const ry = A_PX, rx = 9;
      const gBack = el('g', {}, svg);
      for (let k = 0; k < TURNS; k++) { const X = gx + k * PITCH; el('path', { d: `M${X} ${AX - ry}A${rx} ${ry} 0 0 0 ${X} ${AX + ry}`, fill: 'none', stroke: 'rgba(201,230,255,.4)', 'stroke-width': 3 }, gBack); }
      // magnet
      const left = mx - MW / 2, Nside = northRight ? 'R' : 'L';
      el('rect', { x: left, y: AX - MH / 2, width: MW / 2, height: MH, rx: 5, fill: Nside === 'L' ? COL.red : COL.sky }, svg);
      el('rect', { x: mx, y: AX - MH / 2, width: MW / 2, height: MH, rx: 5, fill: Nside === 'R' ? COL.red : COL.sky }, svg);
      el('rect', { x: mx - 6, y: AX - MH / 2, width: 12, height: MH, fill: Nside === 'L' ? COL.red : COL.sky }, svg); el('rect', { x: mx, y: AX - MH / 2, width: 6, height: MH, fill: Nside === 'R' ? COL.red : COL.sky }, svg);
      el('text', { x: left + MW / 4, y: AX + 6, class: 'fk-lab fk-pole', fill: Nside === 'L' ? '#fff' : COL.navy, style: 'stroke:none' }, svg, Nside === 'L' ? 'N' : 'S');
      el('text', { x: left + 3 * MW / 4, y: AX + 6, class: 'fk-lab fk-pole', fill: Nside === 'R' ? '#fff' : COL.navy, style: 'stroke:none' }, svg, Nside === 'R' ? 'N' : 'S');
      const hit = el('rect', { x: left - 6, y: AX - MH / 2 - 10, width: MW + 12, height: MH + 20, fill: 'transparent', class: 'ik-grab' }, svg);
      hit.addEventListener('pointerdown', down);
      // front halves (bright), with the induced current
      const I = emf / phys.R, on = Math.abs(emf) > sc * 0.04 && Math.abs(emf) > 2e-5, wireCol = on ? COL.cur : COL.sky;
      for (let k = 0; k < TURNS; k++) { const X = gx + k * PITCH; el('path', { d: `M${X} ${AX - ry}A${rx} ${ry} 0 0 1 ${X} ${AX + ry}`, fill: 'none', stroke: wireCol, 'stroke-width': 3.4, 'stroke-linecap': 'round' }, svg); }
      // induced B along the axis has the sign of the emf (+ = to the right): + → front strands carry current DOWN, right face is N
      if (on) { const down = emf > 0; for (const k of [1, 3, 5, 7].filter(k => k < TURNS)) arrow(svg, gx + k * PITCH + rx, AX + (down ? 6 : -6), down ? Math.PI / 2 : -Math.PI / 2, COL.cur, 7);
        const nearLeft = mx < CX, faceN = (emf > 0) !== nearLeft;   // the face toward the magnet: N if the induced field points out of that face
        const fx = nearLeft ? gx - 20 : gx + (TURNS - 1) * PITCH + 20;
        el('circle', { cx: fx, cy: AX - ry - 14, r: 13, fill: faceN ? COL.red : COL.sky }, svg);
        el('text', { x: fx, y: AX - ry - 9, class: 'fk-lab', fill: faceN ? '#fff' : COL.navy, style: 'stroke:none;font-size:14px' }, svg, faceN ? 'N' : 'S'); }
      // leads down to a centre-zero galvanometer
      const GX = CX, GY = 250, GR = 36, x0 = gx + rx, x1 = gx + (TURNS - 1) * PITCH + rx;
      el('path', { d: `M${gx} ${AX + ry}L${gx} ${GY - 4}L${GX - GR} ${GY - 4}M${x1 - rx} ${AX + ry}L${x1 - rx} ${GY - 4}L${GX + GR} ${GY - 4}`, fill: 'none', stroke: wireCol, 'stroke-width': 2.6, opacity: on ? 1 : .7 }, svg);
      el('path', { d: `M${GX - GR} ${GY}A${GR} ${GR} 0 0 1 ${GX + GR} ${GY}Z`, fill: '#022C52', stroke: COL.sky, 'stroke-width': 2.4 }, svg);
      for (let k = -4; k <= 4; k++) { const a = -Math.PI / 2 + k * Math.PI / 10, r1 = GR - 6, r2 = GR - (k % 2 ? 10 : 13); el('line', { x1: GX + r1 * Math.cos(a), y1: GY + r1 * Math.sin(a), x2: GX + r2 * Math.cos(a), y2: GY + r2 * Math.sin(a), stroke: COL.sky, 'stroke-width': k ? 1.4 : 2.2 }, svg); }
      const defl = Math.max(-1, Math.min(1, I / (Math.max(maxSeen, 1e-3) / phys.R))), na = -Math.PI / 2 + defl * Math.PI * .4;
      el('line', { x1: GX, y1: GY, x2: GX + (GR - 8) * Math.cos(na), y2: GY + (GR - 8) * Math.sin(na), stroke: on ? COL.yel : COL.sky, 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
      el('circle', { cx: GX, cy: GY, r: 4, fill: on ? COL.yel : COL.sky }, svg);
      el('text', { x: GX + GR + 8, y: GY - 6, class: 'fk-lab fk-lab--s', fill: COL.sky, 'text-anchor': 'start' }, svg, 'G');
      // readout
      const moving = Math.abs(v) > 1, toward = moving && ((v > 0) === (mx < CX)), facing = (mx < CX) === northRight ? 'N' : 'S';
      if (!on) { read.classList.remove('is-ok'); read.innerHTML = moving ? '<span class="ar">بيتحرك ببطء شديد ← تيار صغير جدًا</span>' : '<span class="ar">المغناطيس <b>واقف</b> ← الفيض ثابت ← مفيش تيار مستحث، حتى لو المغناطيس جوّه الملف</span>'; }
      else { read.classList.add('is-ok'); const fN = (emf > 0) !== (mx < CX);
        read.innerHTML = `emf ≈ <b>${fmtV(Math.abs(emf))}</b> · I ≈ <b>${fmtI(Math.abs(I))}</b><br><span class="ar">القطب <bdi>${facing}</bdi> ${toward ? 'بيقرّب' : 'بيبعد'} ← الفيض ${toward ? 'بيزيد' : 'بيقل'} ← وش الملف ناحية المغناطيس بقى <b><bdi>${fN ? 'N' : 'S'}</bdi></b> ← ${toward ? 'بيصدّ' : 'بيشدّ'} المغناطيس (قاعدة لنز)</span>`; }
      bar.querySelector('[data-k=in]').setAttribute('aria-pressed', auto === 'in'); bar.querySelector('[data-k=out]').setAttribute('aria-pressed', auto === 'out');
    }

    function step(now) {
      raf = 0; const dt = last == null ? 1 / 60 : Math.min(0.05, (now - last) / 1000); last = now; t += dt;
      if (auto) { const target = auto === 'in' ? CX : 76, sp = 90 * speed; const d = target - mx; v = Math.sign(d) * sp; if (Math.abs(d) <= sp * dt) { mx = target; v = 0; auto = null; } else mx += v * dt; }
      else if (!drag) v = 0;
      const L = link(); if (prevLink != null) { const e = -(L - prevLink) / dt; emf = emf * 0.55 + e * 0.45; } prevLink = L;
      if (Math.abs(emf) < 1e-7) emf = 0;
      maxSeen = Math.max(maxSeen * 0.999, Math.abs(emf), 1e-3);
      hist.push(emf); if (hist.length > 121) hist.shift();
      draw();
      if (auto || drag || Math.abs(emf) > 1e-6 || hist.some(e => Math.abs(e) > 1e-6)) schedule();
    }
    const schedule = () => { if (!raf) raf = requestAnimationFrame(step); };
    function toSvg(e) { const r = svg.getBoundingClientRect(); return (e.clientX - r.left) / r.width * W; }
    function down(e) { e.preventDefault(); auto = null; drag = { off: toSvg(e) - mx, x: mx, t: performance.now() }; svg.setPointerCapture && svg.setPointerCapture(e.pointerId); schedule(); }
    svg.addEventListener('pointermove', e => { if (!drag) return; const nx = Math.max(MW / 2 + 4, Math.min(W - MW / 2 - 4, toSvg(e) - drag.off)), now = performance.now(), dts = Math.max(1, now - drag.t) / 1000; v = (nx - mx) / dts; mx = nx; drag.t = now; schedule(); });
    const up = () => { if (drag) { drag = null; v = 0; schedule(); } };
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    bar.addEventListener('click', e => { const z = e.target.closest('button'); if (!z) return; const k = z.dataset.k; if (k === 'flip') { northRight = !northRight; prevLink = link(); } else auto = k; last = null; schedule(); draw(); });
    inp.addEventListener('input', () => { speed = +inp.value; out.textContent = ['', 'slow', 'medium', 'fast'][speed]; });
    prevLink = link(); draw();
  }


  // ============ the generator (dynamo): a coil spinning between two poles, seen from above ============
  function mountGenerator(n) {
    n.classList.add('ek-board', 'ik-gen');
    const H = 222, cx = 118, cy = 96, R = 62, AC = n.dataset.lesson === 'ac', st = { N: 100, B: 0.5, A: 0.02, f: 0.25, dc: n.dataset.mode === 'dc', run: true, th: 0, coils: 1 };
    let raf = 0, last = null;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'A coil spinning between the poles of a magnet, and its emf against time' }, n);
    const bar = h(`<div class="ek-bar"><button class="ek-pill ek-pill--y" data-k="run" aria-pressed="true">Pause</button>${AC ? '<button class="ek-pill" data-k="step">Next 90°</button>' : `<button class="ek-pill" data-k="ac" aria-pressed="${!st.dc}">AC · slip rings</button><button class="ek-pill" data-k="dc" aria-pressed="${st.dc}">DC · commutator</button><button class="ek-pill" data-k="coils" aria-pressed="false">Many coils</button>`}</div>`);
    const sl = (k, lab, min, max, stp, v) => h(`<label class="ek-slider"><span>${lab}</span><input type="range" min="${min}" max="${max}" step="${stp}" value="${v}" data-k="${k}"><b></b></label>`);
    const sN = sl('N', 'Turns N', 50, 300, 50, st.N), sB = sl('B', 'Field B', 0.1, 1, 0.1, st.B);
    const read = h('<div class="ek-read"></div>');
    n.append(svg, bar, sN, sB, read);
    const g = () => IE.generator(st.N, st.B, st.A, 50);   // the real numbers use 50 Hz; the animation is slowed down to f = 0.25 turn/s

    function draw() {
      svg.innerHTML = '';
      const wave = d => { if (!st.dc) return Math.sin(d); let m = 0; for (let k = 0; k < st.coils; k++) m = Math.max(m, Math.abs(Math.sin(d + k * Math.PI / st.coils))); return m; };
      const th = st.th, e = Math.sin(th), shown = wave(th), G = g();
      // poles and the field
      el('rect', { x: 6, y: cy - 66, width: 30, height: 132, rx: 6, fill: COL.red }, svg); el('text', { x: 21, y: cy + 6, class: 'fk-lab fk-pole', fill: '#fff', style: 'stroke:none' }, svg, 'N');
      el('rect', { x: 200, y: cy - 66, width: 30, height: 132, rx: 6, fill: COL.sky }, svg); el('text', { x: 215, y: cy + 6, class: 'fk-lab fk-pole', fill: COL.navy, style: 'stroke:none' }, svg, 'S');
      for (let k = -2; k <= 2; k++) { const y = cy + k * 26; el('line', { x1: 40, y1: y, x2: 196, y2: y, stroke: COL.line, 'stroke-width': 1.5, 'stroke-dasharray': '2 6' }, svg); arrow(svg, 186, y, 0, COL.sky, 5); }
      el('text', { x: 118, y: cy - 76, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, 'B →');
      // the coil seen from above: a rod through the axle; θ = 0 → plane ⟂ B (neutral)
      const ux = Math.sin(th), uy = -Math.cos(th), ax = cx + R * ux, ay = cy + R * uy, bx = cx - R * ux, by = cy - R * uy;
      el('line', { x1: ax, y1: ay, x2: bx, y2: by, stroke: COL.yel, 'stroke-width': 5, 'stroke-linecap': 'round' }, svg);
      if (AC) { const nx = Math.cos(th), ny = Math.sin(th); el('line', { x1: cx, y1: cy, x2: cx + nx * 44, y2: cy + ny * 44, stroke: COL.sky, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, svg); arrow(svg, cx + nx * 48, cy + ny * 48, Math.atan2(ny, nx), COL.sky, 5);
        el('text', { x: cx + nx * 60, y: cy + ny * 60 + 4, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, 'n'); }
      el('circle', { cx, cy, r: 5, fill: COL.navy, stroke: COL.sky, 'stroke-width': 2 }, svg);
      // velocity of each side (anticlockwise spin) and its current: emf ∝ sin θ, the side moving up/down across B
      const on = Math.abs(e) > 0.06;
      [[ax, ay, 1], [bx, by, -1]].forEach(([x, y, s]) => {
        const vx = -uy * s, vy = ux * s;   // tangential, anticlockwise on screen
        arrow(svg, x + vx * 22, y + vy * 22, Math.atan2(vy, vx), COL.mint, 7); el('line', { x1: x, y1: y, x2: x + vx * 18, y2: y + vy * 18, stroke: COL.mint, 'stroke-width': 2.4 }, svg);
        el('circle', { cx: x, cy: y, r: 11, fill: COL.navy, stroke: on ? COL.cur : COL.sky, 'stroke-width': 2.6 }, svg);
        if (on) { const outOf = (e * s) > 0; if (outOf) el('circle', { cx: x, cy: y, r: 3.5, fill: COL.cur }, svg); else el('path', { d: `M${x - 5} ${y - 5}L${x + 5} ${y + 5}M${x + 5} ${y - 5}L${x - 5} ${y + 5}`, stroke: COL.cur, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, svg); }
      });
      const deg = ((th * 180 / Math.PI) % 360 + 360) % 360;
      el('text', { x: cx, y: cy + 92, class: 'fk-lab', fill: COL.yel }, svg, `θ = ${Math.round(deg)}°`);
      el('text', { x: cx, y: cy + 112, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, Math.abs(Math.cos(th)) > .985 ? 'plane ⟂ B · φ max · emf 0' : Math.abs(Math.sin(th)) > .985 ? 'plane ∥ B · φ 0 · emf max' : '');
      // emf graph over one turn, with the dot at θ
      const L = 256, T = 26, PW = 138, PH = 150, mid = T + PH / 2, X = d => L + d / 360 * PW, Y = v => mid - v * (PH / 2 - 8);
      el('rect', { x: L, y: T, width: PW, height: PH, fill: 'rgba(201,230,255,.04)' }, svg);
      [90, 180, 270].forEach(d => el('line', { x1: X(d), y1: T, x2: X(d), y2: T + PH, stroke: 'rgba(201,230,255,.14)' }, svg));
      el('line', { x1: L, y1: mid, x2: L + PW + 8, y2: mid, stroke: COL.sky, 'stroke-width': 2 }, svg); el('line', { x1: L, y1: T + PH, x2: L, y2: T - 8, stroke: COL.sky, 'stroke-width': 2 }, svg);
      el('text', { x: L + 4, y: T - 12, class: 'fk-lab fk-lab--s', fill: COL.sky, 'text-anchor': 'start' }, svg, 'emf');
      [0, 90, 180, 270, 360].forEach(d => el('text', { x: Math.min(X(d), W - 14), y: T + PH + 16, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, d + '°'));
      let dAll = ''; for (let d = 0; d <= 360; d += 2) dAll += (d ? 'L' : 'M') + X(d).toFixed(1) + ' ' + Y(wave(d * Math.PI / 180)).toFixed(1);
      el('path', { d: dAll, fill: 'none', stroke: COL.yel, 'stroke-width': 3, 'stroke-linejoin': 'round' }, svg);
      if (!AC && st.coils < 2) { el('line', { x1: L, y1: Y(1 / Math.SQRT2), x2: L + PW, y2: Y(1 / Math.SQRT2), stroke: COL.mint, 'stroke-width': 1.4, 'stroke-dasharray': '4 4' }, svg);
      el('text', { x: L + PW - 2, y: Y(1 / Math.SQRT2) - 5, class: 'fk-lab fk-lab--s', fill: COL.mint, style: 'text-anchor:end' }, svg, 'eff'); }
      el('circle', { cx: X(deg), cy: Y(shown), r: 7, fill: COL.yel, stroke: COL.navy, 'stroke-width': 2.5 }, svg);
      // readout (real coil at 50 Hz)
      read.innerHTML = `emf<sub>max</sub> = NBAω = ${st.N} × ${st.B} × ${st.A} × 2π × 50 = <b>${IE.fmt(G.peak)} V</b>` + (AC ? '' : ` · emf<sub>eff</sub> = 0.707 × emf<sub>max</sub> = <b>${IE.fmt(G.eff)} V</b>`) + (st.coils > 1 ? `<br>output ≈ <b>${IE.fmt(G.peak * shown)} V</b> (almost constant)` : `<br>at θ = ${Math.round(deg)}°: emf = emf<sub>max</sub> ${st.dc ? '|sin θ|' : 'sin θ'} = <b>${IE.fmt(G.peak * shown)} V</b>`) +
        (st.dc && st.coils > 1 ? '<br><span class="ar">ملفات كتير بزوايا متساوية، والأسطوانة متقسمة لضعف عددهم ← الفرش دايمًا على الملف اللي قرب أقصى قيمة ← تيار شبه ثابت</span>' : st.dc ? '<br><span class="ar">الـ commutator بيقلب أطراف الملف كل نص لفة ← التيار برّه في اتجاه واحد، بس بيتغير في الشدة</span>' : '<br><span class="ar">الـ slip rings ← التيار بيعكس اتجاهه مرتين في كل لفة (تيار متردد)</span>');
      sN.querySelector('b').textContent = st.N; sB.querySelector('b').textContent = st.B.toFixed(1) + ' T';
      bar.querySelector('[data-k=run]').textContent = st.run ? 'Pause' : 'Spin'; bar.querySelector('[data-k=run]').setAttribute('aria-pressed', st.run);
      if (!AC) { bar.querySelector('[data-k=ac]').setAttribute('aria-pressed', !st.dc); bar.querySelector('[data-k=dc]').setAttribute('aria-pressed', st.dc); bar.querySelector('[data-k=coils]').setAttribute('aria-pressed', st.coils > 1); }
    }
    function step(now) { raf = 0; const dt = last == null ? 0 : Math.min(0.05, (now - last) / 1000); last = now; if (st.run) st.th += 2 * Math.PI * st.f * dt; draw(); if (st.run && n.isConnected && n.offsetParent) raf = requestAnimationFrame(step); else last = null; }
    const go = () => { if (!raf) raf = requestAnimationFrame(step); };
    bar.addEventListener('click', e => { const z = e.target.closest('button'); if (!z) return; const k = z.dataset.k; if (k === 'run') st.run = !st.run; if (k === 'step') { st.run = false; st.th = (Math.floor(st.th / (Math.PI / 2) + 1e-6) + 1) * Math.PI / 2; } if (k === 'ac') { st.dc = false; st.coils = 1; } if (k === 'dc') st.dc = true; if (k === 'coils') { st.coils = st.coils > 1 ? 1 : 4; if (st.coils > 1) st.dc = true; } draw(); go(); });
    [sN, sB].forEach(l => l.querySelector('input').addEventListener('input', e => { st[e.target.dataset.k] = +e.target.value; draw(); }));
    // drag the coil to turn it by hand (pauses the spin)
    svg.addEventListener('pointerdown', e => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H; if (Math.hypot(x - cx, y - cy) > R + 20) return; st.run = false; const mv = ev => { const X = (ev.clientX - r.left) / r.width * W - cx, Y = (ev.clientY - r.top) / r.height * H - cy; st.th = Math.atan2(X, -Y); draw(); }; mv(e);
      const upf = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', upf); }; addEventListener('pointermove', mv); addEventListener('pointerup', upf); });
    document.addEventListener('comnt:step', () => { last = null; go(); });
    draw(); go();
  }


  // ============ a rod sliding on two rails in a uniform field (top view) ============
  function mountRail(n) {
    n.classList.add('ek-board', 'ik-rail');
    const H = 236, TOP = 58, BOT = 178, X0 = 46, X1 = 404, RX = 30, st = { B: 0.5, L: 0.5, v: 2, R: 2, into: true, dir: 0, x: 160 };
    let raf = 0, last = null, drag = null, t = 0;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'A metal rod sliding on two rails inside a magnetic field, closed through a resistor' }, n);
    const bar = h(`<div class="ek-bar"><button class="ek-pill" data-k="-1">← Move left</button><button class="ek-pill ek-pill--y" data-k="0">Stop</button><button class="ek-pill" data-k="1">Move right →</button><button class="ek-pill" data-k="flip">Flip B</button></div>`);
    const sl = (k, lab, min, max, stp, v) => h(`<label class="ek-slider"><span>${lab}</span><input type="range" min="${min}" max="${max}" step="${stp}" value="${v}" data-k="${k}"><b></b></label>`);
    const sV = sl('v', 'Speed v', 1, 5, 0.5, st.v), sB = sl('B', 'Field B', 0.1, 1, 0.1, st.B);
    const read = h('<div class="ek-read"></div>');
    n.append(svg, bar, sV, sB, read);

    function draw() {
      svg.innerHTML = '';
      const moving = st.dir !== 0, sgn = st.dir * (st.into ? 1 : -1), up = sgn > 0;   // F on + charges = q v × B; v → and B ⊗ gives current up the rod
      const R = IE.rail({ B: st.B, L: st.L, v: moving ? st.v : 0, R: st.R }), x = st.x;
      // the field
      for (let gx = X0 + 18; gx < X1; gx += 36) for (let gy = TOP + 24; gy < BOT - 8; gy += 32) {
        if (st.into) el('path', { d: `M${gx - 4} ${gy - 4}L${gx + 4} ${gy + 4}M${gx + 4} ${gy - 4}L${gx - 4} ${gy + 4}`, stroke: COL.dim, 'stroke-width': 2, 'stroke-linecap': 'round' }, svg);
        else { el('circle', { cx: gx, cy: gy, r: 5, fill: 'none', stroke: COL.dim, 'stroke-width': 1.6 }, svg); el('circle', { cx: gx, cy: gy, r: 1.6, fill: COL.dim }, svg); }
      }
      el('text', { x: 318, y: BOT + 30, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, st.into ? 'B into the page ⊗' : 'B out of the page ⊙');
      // the circuit: rails + resistor; the closed loop is shaded
      el('rect', { x: RX, y: TOP, width: x - RX, height: BOT - TOP, fill: moving ? 'rgba(239,211,73,.10)' : 'rgba(201,230,255,.04)' }, svg);
      const wire = moving ? COL.cur : COL.sky;
      el('line', { x1: RX, y1: TOP, x2: X1, y2: TOP, stroke: COL.sky, 'stroke-width': 5, 'stroke-linecap': 'round' }, svg);
      el('line', { x1: RX, y1: BOT, x2: X1, y2: BOT, stroke: COL.sky, 'stroke-width': 5, 'stroke-linecap': 'round' }, svg);
      el('line', { x1: RX, y1: TOP, x2: RX, y2: TOP + 34, stroke: COL.sky, 'stroke-width': 3 }, svg); el('line', { x1: RX, y1: BOT - 34, x2: RX, y2: BOT, stroke: COL.sky, 'stroke-width': 3 }, svg);
      let z = `M${RX} ${TOP + 34}`; for (let k = 0; k < 6; k++) z += `L${RX + (k % 2 ? -9 : 9)} ${TOP + 34 + (k + .5) * (BOT - TOP - 68) / 6}`; z += `L${RX} ${BOT - 34}`;
      el('path', { d: z, fill: 'none', stroke: COL.yel, 'stroke-width': 3, 'stroke-linejoin': 'round' }, svg);
      el('text', { x: RX + 16, y: (TOP + BOT) / 2 + 4, class: 'fk-lab fk-lab--s', fill: COL.yel, 'text-anchor': 'start' }, svg, `R = ${st.R} Ω`);
      // current arrows around the loop (anticlockwise when up the rod)
      if (moving) {
        const ph = (t * 60) % 40, pts = [];
        const path = up ? [[x, BOT], [x, TOP], [RX, TOP], [RX, BOT], [x, BOT]] : [[x, TOP], [x, BOT], [RX, BOT], [RX, TOP], [x, TOP]];
        for (let i = 0; i < 4; i++) { const [ax, ay] = path[i], [bx, by] = path[i + 1], len = Math.hypot(bx - ax, by - ay); for (let d = ph + 14; d < len - 10; d += 40) pts.push([ax + (bx - ax) * d / len, ay + (by - ay) * d / len, Math.atan2(by - ay, bx - ax)]); }
        pts.forEach(([px, py, a]) => arrow(svg, px, py, a, COL.cur, 6));
      }
      // the rod
      el('rect', { x: x - 6, y: TOP - 12, width: 12, height: BOT - TOP + 24, rx: 5, fill: COL.yel, stroke: COL.navy, 'stroke-width': 2, style: 'cursor:grab' }, svg);
      el('text', { x: 118, y: BOT + 30, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, `rod ℓ = ${st.L} m`);
      if (moving) {
        const vx = st.dir; el('line', { x1: x + vx * 12, y1: (TOP + BOT) / 2 - 16, x2: x + vx * 48, y2: (TOP + BOT) / 2 - 16, stroke: COL.mint, 'stroke-width': 3 }, svg); arrow(svg, x + vx * 52, (TOP + BOT) / 2 - 16, vx > 0 ? 0 : Math.PI, COL.mint, 8);
        el('text', { x: x + vx * 34, y: (TOP + BOT) / 2 - 26, class: 'fk-lab fk-lab--s', fill: COL.mint }, svg, 'v');
        el('line', { x1: x - vx * 12, y1: (TOP + BOT) / 2 + 18, x2: x - vx * 48, y2: (TOP + BOT) / 2 + 18, stroke: COL.red, 'stroke-width': 3 }, svg); arrow(svg, x - vx * 52, (TOP + BOT) / 2 + 18, vx > 0 ? Math.PI : 0, COL.red, 8);
        el('text', { x: x - vx * 34, y: (TOP + BOT) / 2 + 38, class: 'fk-lab fk-lab--s', fill: '#FF9BA2' }, svg, 'F (Lenz)');
        el('text', { x: x + (up ? 0 : 0), y: up ? TOP - 18 : BOT + 46, class: 'fk-lab fk-lab--s', fill: COL.cur }, svg, up ? 'I ↑ in the rod' : 'I ↓ in the rod');
      }
      read.innerHTML = moving
        ? `emf = Bℓv = ${st.B} × ${st.L} × ${st.v} = <b>${IE.fmt(R.emf)} V</b> · I = emf / R = <b>${IE.fmt(R.I)} A</b> · F = BIℓ = <b>${IE.fmt(R.F)} N</b><br><span class="ar">الإبهام مع الحركة، السبابة مع المجال ← الوسطى = اتجاه التيار (فليمنج لليد اليمنى). والقوة على السلك <b>عكس</b> حركته، فعشان يفضل ماشي بسرعة ثابتة لازم تزقّه بقوة = ${IE.fmt(R.F)} N</span>`
        : '<span class="ar">السلك واقف ← مفيش قطع لخطوط الفيض ← <span class="en">emf = 0</span>. دوس <bdi>Move right</bdi> أو اسحب السلك بإيدك.</span>';
      sV.querySelector('b').textContent = st.v + ' m/s'; sB.querySelector('b').textContent = st.B.toFixed(1) + ' T';
      bar.querySelectorAll('[data-k]').forEach(b => { if (b.dataset.k !== 'flip') b.setAttribute('aria-pressed', +b.dataset.k === st.dir); });
    }
    function step(now) { raf = 0; const dt = last == null ? 0 : Math.min(0.05, (now - last) / 1000); last = now; t += dt;
      if (st.dir && !drag) { st.x += st.dir * st.v * 34 * dt; if (st.x > X1 - 14 || st.x < 70) { st.x = Math.max(70, Math.min(X1 - 14, st.x)); st.dir = 0; } }
      draw(); if (st.dir && n.isConnected && n.offsetParent) raf = requestAnimationFrame(step); else last = null; }
    const go = () => { if (!raf) raf = requestAnimationFrame(step); };
    bar.addEventListener('click', e => { const z = e.target.closest('button'); if (!z) return; if (z.dataset.k === 'flip') st.into = !st.into; else { st.dir = +z.dataset.k; if (st.dir > 0 && st.x > X1 - 30) st.x = 90; if (st.dir < 0 && st.x < 90) st.x = X1 - 30; } draw(); go(); });
    [sV, sB].forEach(l => l.querySelector('input').addEventListener('input', e => { st[e.target.dataset.k] = +e.target.value; draw(); }));
    svg.addEventListener('pointerdown', e => { const r = svg.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * W; if (Math.abs(px - st.x) > 26) return; e.preventDefault();
      drag = { x: px, t: performance.now() }; const mv = ev => { const nx = Math.max(70, Math.min(X1 - 14, (ev.clientX - r.left) / r.width * W)), now = performance.now(), dx = nx - st.x; if (Math.abs(dx) > 0.5) { st.dir = dx > 0 ? 1 : -1; st.v = Math.max(1, Math.min(5, Math.round(Math.abs(dx) / Math.max(1, now - drag.t) * 1000 / 34 * 2) / 2)); sV.querySelector('input').value = st.v; } st.x = nx; drag.t = now; draw(); };
      const upf = () => { drag = null; st.dir = 0; draw(); removeEventListener('pointermove', mv); removeEventListener('pointerup', upf); }; addEventListener('pointermove', mv); addEventListener('pointerup', upf); });
    draw();
  }


  // ============ mutual induction: a primary coil (battery, switch, rheostat) beside a secondary coil + galvanometer ============
  function mountMutual(n) {
    n.classList.add('ek-board', 'ik-mutual');
    const H = 282, AX = 112, RY = 38, RX = 8, TURNS = 6, PITCH = 11, SX = 312, V = 6, Mmax = 0.06;
    const st = { on: false, Rh: 6, xp: 150, core: false, I: 0, L: null, emf: 0, max: 1e-3, t: 0, hist: [] };
    let raf = 0, last = null, drag = null;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'A primary coil with a battery, switch and rheostat beside a secondary coil connected to a galvanometer' }, n);
    const bar = h(`<div class="ek-bar"><button class="ek-pill ek-pill--y" data-k="sw">Switch on</button><button class="ek-pill" data-k="core" aria-pressed="false">Iron core</button></div>`);
    const sl = (k, lab, min, max, stp, v) => h(`<label class="ek-slider"><span>${lab}</span><input type="range" min="${min}" max="${max}" step="${stp}" value="${v}" data-k="${k}"><b></b></label>`);
    const sR = sl('Rh', 'Rheostat', 2, 12, 1, st.Rh), sX = sl('xp', 'Primary position', 70, 200, 1, st.xp);
    const read = h('<div class="ek-read"></div>');
    n.append(svg, bar, sR, sX, read);
    const M = () => Mmax * (st.core ? 1 : 0.3) / (1 + Math.pow((SX - st.xp) / 95, 3));
    const target = () => st.on ? V / (st.Rh + 1) : 0;

    function coil(cx, wire, arrows) {
      const g0 = cx - (TURNS - 1) * PITCH / 2;
      for (let k = 0; k < TURNS; k++) { const X = g0 + k * PITCH; el('path', { d: `M${X} ${AX - RY}A${RX} ${RY} 0 0 0 ${X} ${AX + RY}`, fill: 'none', stroke: 'rgba(201,230,255,.35)', 'stroke-width': 3 }, svg); }
      for (let k = 0; k < TURNS; k++) { const X = g0 + k * PITCH; el('path', { d: `M${X} ${AX - RY}A${RX} ${RY} 0 0 1 ${X} ${AX + RY}`, fill: 'none', stroke: wire, 'stroke-width': 3.4, 'stroke-linecap': 'round' }, svg); }
      if (arrows) [1, 3, 5].forEach(k => arrow(svg, g0 + k * PITCH + RX, AX + (arrows > 0 ? 6 : -6), arrows > 0 ? Math.PI / 2 : -Math.PI / 2, wire, 7));
      return [g0, g0 + (TURNS - 1) * PITCH];
    }
    function draw() {
      svg.innerHTML = '';
      const I = st.I, Mv = M(), sc = Math.max(st.max, 1e-3), on2 = Math.abs(st.emf) > sc * 0.05 && Math.abs(st.emf) > 1e-4;
      // strip chart
      const gL = 10, gT = 6, gW = 150, gH = 46, mid = gT + gH / 2;
      el('rect', { x: gL, y: gT, width: gW, height: gH, rx: 8, fill: 'rgba(201,230,255,.05)', stroke: 'rgba(201,230,255,.2)' }, svg);
      el('line', { x1: gL, y1: mid, x2: gL + gW, y2: mid, stroke: COL.dim }, svg);
      el('text', { x: gL + 6, y: gT + 13, class: 'fk-lab fk-lab--s', fill: COL.sky, 'text-anchor': 'start' }, svg, 'emf₂');
      if (st.hist.length > 1) el('path', { d: 'M' + st.hist.map((e, i) => `${(gL + gW - (st.hist.length - 1 - i) * gW / 120).toFixed(1)} ${(mid - e / sc * (gH / 2 - 5)).toFixed(1)}`).join('L'), fill: 'none', stroke: COL.yel, 'stroke-width': 2.2 }, svg);
      // iron core through both coils
      if (st.core) el('rect', { x: st.xp - 46, y: AX - 12, width: SX + 46 - (st.xp - 46), height: 24, rx: 5, fill: '#8FA3B8', opacity: .55 }, svg);
      // the primary's field along the axis
      const fA = Math.min(1, I / 3);
      if (fA > 0.02) for (let k = 0; k < 4; k++) { const x = st.xp + 44 + k * ((SX - st.xp - 70) / 3); el('line', { x1: x - 10, y1: AX, x2: x + 8, y2: AX, stroke: COL.sky, 'stroke-width': 2, opacity: .25 + .75 * fA }, svg); arrow(svg, x + 10, AX, 0, `rgba(201,230,255,${.25 + .75 * fA})`, 6); }
      // coils
      const pw = I > 0.02 ? COL.cur : COL.sky, [p0, p1] = coil(st.xp, pw, I > 0.02 ? 1 : 0);
      const sw2 = on2 ? COL.cur : COL.sky, [s0, s1] = coil(SX, sw2, on2 ? (st.emf > 0 ? 1 : -1) : 0);
      el('text', { x: st.xp, y: AX - RY - 10, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, 'primary');
      el('text', { x: SX, y: AX - RY - 10, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, 'secondary');
      el('rect', { x: st.xp - 44, y: AX - RY - 4, width: 88, height: 2 * RY + 8, fill: 'transparent', class: 'ik-grab' }, svg).addEventListener('pointerdown', down);
      // primary circuit: battery, switch, rheostat along the bottom (fixed places; the coil's leads reach them)
      const BY = 248, Rx = Math.max(p1, 182);
      el('path', { d: `M${p0} ${AX + RY}L${p0} ${BY - 50}L20 ${BY - 50}L20 ${BY}L${Rx} ${BY}L${Rx} ${BY - 64}L${p1} ${BY - 64}L${p1} ${AX + RY}`, fill: 'none', stroke: pw, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }, svg);
      const bx = 52; el('rect', { x: bx - 8, y: BY - 13, width: 18, height: 26, fill: '#013869' }, svg);
      el('line', { x1: bx - 4, y1: BY - 13, x2: bx - 4, y2: BY + 13, stroke: COL.yel, 'stroke-width': 3 }, svg); el('line', { x1: bx + 5, y1: BY - 7, x2: bx + 5, y2: BY + 7, stroke: COL.yel, 'stroke-width': 3 }, svg);
      el('text', { x: bx, y: BY + 26, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, `${V} V`);
      const kx = 96; el('rect', { x: kx - 4, y: BY - 6, width: 32, height: 12, fill: '#013869' }, svg); el('circle', { cx: kx, cy: BY, r: 3, fill: COL.sky }, svg); el('circle', { cx: kx + 24, cy: BY, r: 3, fill: COL.sky }, svg);
      el('line', { x1: kx, y1: BY, x2: kx + 24, y2: st.on ? BY : BY - 13, stroke: COL.yel, 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
      el('text', { x: kx + 12, y: BY + 26, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, 'K');
      const hx = 150; el('rect', { x: hx - 16, y: BY - 8, width: 32, height: 16, fill: '#013869' }, svg);
      let z = `M${hx - 16} ${BY}`; for (let k = 0; k < 6; k++) z += `L${hx - 13 + k * 5.2} ${BY + (k % 2 ? 6 : -6)}`; z += `L${hx + 16} ${BY}`;
      el('path', { d: z, fill: 'none', stroke: COL.yel, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }, svg);
      el('line', { x1: hx - 12, y1: BY + 12, x2: hx + 12, y2: BY - 12, stroke: COL.sky, 'stroke-width': 1.8 }, svg); arrow(svg, hx + 12, BY - 12, -Math.PI / 4, COL.sky, 5);
      el('text', { x: hx, y: BY + 26, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, `${st.Rh} Ω`);
      // secondary to a centre-zero galvanometer
      const GX = SX, GY = 262, GR = 30;
      el('path', { d: `M${s0} ${AX + RY}L${s0} ${GY - 4}L${GX - GR} ${GY - 4}M${s1} ${AX + RY}L${s1} ${GY - 4}L${GX + GR} ${GY - 4}`, fill: 'none', stroke: sw2, 'stroke-width': 2.4 }, svg);
      el('path', { d: `M${GX - GR} ${GY}A${GR} ${GR} 0 0 1 ${GX + GR} ${GY}Z`, fill: '#022C52', stroke: COL.sky, 'stroke-width': 2.2 }, svg);
      for (let k = -4; k <= 4; k++) { const a = -Math.PI / 2 + k * Math.PI / 10; el('line', { x1: GX + (GR - 5) * Math.cos(a), y1: GY + (GR - 5) * Math.sin(a), x2: GX + (GR - (k % 2 ? 9 : 12)) * Math.cos(a), y2: GY + (GR - (k % 2 ? 9 : 12)) * Math.sin(a), stroke: COL.sky, 'stroke-width': k ? 1.3 : 2 }, svg); }
      const d = Math.max(-1, Math.min(1, st.emf / sc)), na = -Math.PI / 2 + d * Math.PI * .4;
      el('line', { x1: GX, y1: GY, x2: GX + (GR - 7) * Math.cos(na), y2: GY + (GR - 7) * Math.sin(na), stroke: on2 ? COL.yel : COL.sky, 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
      el('circle', { cx: GX, cy: GY, r: 3.5, fill: on2 ? COL.yel : COL.sky }, svg); el('text', { x: GX + GR + 8, y: GY - 6, class: 'fk-lab fk-lab--s', fill: COL.sky, 'text-anchor': 'start' }, svg, 'G');
      if (on2) { const fw = st.emf > 0; el('rect', { x: SX - 52, y: AX + RY + 8, width: 104, height: 22, rx: 11, fill: fw ? COL.mint : COL.cur }, svg);
        el('text', { x: SX, y: AX + RY + 23, class: 'fk-lab fk-lab--s', fill: COL.navy, style: 'stroke:none' }, svg, fw ? 'forward emf' : 'back emf'); }
      // readout
      const steady = Math.abs(I - target()) < 0.01;
      read.innerHTML = `I₁ = <b>${I.toFixed(2)} A</b> · M = <b>${(Mv * 1e3).toFixed(1)} mH</b> · emf₂ ≈ <b>${fmtV(Math.abs(st.emf))}</b><br>` + (on2
        ? (st.emf > 0 ? '<span class="ar">الفيض اللي بيقطع الثانوي <b>بيقل</b> ← <bdi>forward emf</bdi>: التيار المستحث <b>في نفس اتجاه</b> تيار الابتدائي، عشان يعوّض النقص</span>'
                      : '<span class="ar">الفيض اللي بيقطع الثانوي <b>بيزيد</b> ← <bdi>back emf</bdi>: التيار المستحث <b>عكس</b> تيار الابتدائي، عشان يقاوم الزيادة</span>')
        : (st.on && steady ? '<span class="ar">التيار في الابتدائي <b>ثابت</b> ← الفيض ثابت ← مفيش تيار في الثانوي، رغم إن الابتدائي شغال</span>' : '<span class="ar">جرّب: افتح المفتاح واقفله، غيّر الريوستات، قرّب الابتدائي أو بعّده، أو شيل القلب الحديد.</span>'));
      sR.querySelector('b').textContent = st.Rh + ' Ω'; sX.querySelector('b').textContent = (SX - st.xp) < 115 ? 'close' : (SX - st.xp) < 180 ? 'medium' : 'far';
      bar.querySelector('[data-k=sw]').textContent = st.on ? 'Switch off' : 'Switch on'; bar.querySelector('[data-k=sw]').setAttribute('aria-pressed', st.on);
      bar.querySelector('[data-k=core]').setAttribute('aria-pressed', st.core);
    }
    function step(now) {
      raf = 0; const dt = last == null ? 1 / 60 : Math.min(0.05, (now - last) / 1000); last = now;
      st.I += (target() - st.I) * (1 - Math.exp(-dt / 0.12)); if (Math.abs(target() - st.I) < 1e-4) st.I = target();
      const L = M() * st.I; if (st.L != null) { const e = -(L - st.L) / dt * 40; st.emf = st.emf * 0.6 + e * 0.4; } st.L = L;   // ×40 turns ratio of the secondary
      if (Math.abs(st.emf) < 1e-6) st.emf = 0;
      st.max = Math.max(st.max * 0.998, Math.abs(st.emf), 1e-3);
      st.hist.push(st.emf); if (st.hist.length > 121) st.hist.shift();
      draw();
      if (drag || st.I !== target() || Math.abs(st.emf) > 1e-6 || st.hist.some(e => Math.abs(e) > 1e-6)) go();
    }
    const go = () => { if (!raf) raf = requestAnimationFrame(step); };
    function down(e) { e.preventDefault(); const r = svg.getBoundingClientRect(); drag = { off: (e.clientX - r.left) / r.width * W - st.xp };
      const mv = ev => { st.xp = Math.max(70, Math.min(200, (ev.clientX - r.left) / r.width * W - drag.off)); sX.querySelector('input').value = st.xp; go(); };
      const upf = () => { drag = null; removeEventListener('pointermove', mv); removeEventListener('pointerup', upf); go(); }; addEventListener('pointermove', mv); addEventListener('pointerup', upf); go(); }
    bar.addEventListener('click', e => { const z = e.target.closest('button'); if (!z) return; if (z.dataset.k === 'sw') st.on = !st.on; else st.core = !st.core; last = null; go(); });
    [sR, sX].forEach(l => l.querySelector('input').addEventListener('input', e => { st[e.target.dataset.k] = +e.target.value; go(); }));
    st.L = 0; draw();
  }


  // ============ self induction: battery + switch + inductor (wire / hollow coil / iron core) + neon lamp, I–t in slow motion ============
  function mountSelf(n) {
    n.classList.add('ek-board', 'ik-self');
    const H = 292, V = 6, R = 12, Imax = V / R, RNEON = 400;
    const KINDS = { wire: { L: 0, tau: 0.02, lab: 'straight wire' }, coil: { L: 0.02, tau: 0.35, lab: 'hollow coil' }, iron: { L: 0.2, tau: 1.0, lab: 'coil + iron core' } };
    const st = { kind: 'coil', on: false, I: 0, emf: 0, glow: 0, spark: 0, hist: [], seg: [] };
    let raf = 0, last = null;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'A battery, a switch and a coil with a neon lamp across it, and a graph of the current against time' }, n);
    const bar = h(`<div class="ek-bar"><button class="ek-pill ek-pill--y" data-k="sw">Switch on</button></div>`);
    const kinds = h(`<div class="ek-bar"><button class="ek-pill" data-c="wire">Straight wire</button><button class="ek-pill" data-c="coil">Hollow coil</button><button class="ek-pill" data-c="iron">Iron core</button></div>`);
    const read = h('<div class="ek-read"></div>'), cap = h('<p class="ek-cap">الحركة هنا <b>بطيئة</b> عشان تلحق تشوف: في الحقيقة كل ده بيحصل في أجزاء من الثانية.</p>');
    n.append(cap, svg, bar, kinds, read);

    function draw() {
      svg.innerHTML = '';
      const K = KINDS[st.kind], cur = st.I > Imax * 0.01, wire = cur ? COL.cur : COL.sky;
      const L0 = 34, R0 = 300, T0 = 26, B0 = 132, NX = 372;
      // loop wires
      el('path', { d: `M${L0} ${T0 + 30}L${L0} ${T0}L96 ${T0}M140 ${T0}L${NX} ${T0}L${NX} 64M${NX} 96L${NX} ${B0}L${L0} ${B0}L${L0} ${T0 + 60}`, fill: 'none', stroke: wire, 'stroke-width': 2.6, 'stroke-linejoin': 'round' }, svg);
      // battery (vertical, on the left)
      el('rect', { x: L0 - 14, y: T0 + 30, width: 28, height: 30, fill: '#013869' }, svg);
      el('line', { x1: L0 - 13, y1: T0 + 38, x2: L0 + 13, y2: T0 + 38, stroke: COL.yel, 'stroke-width': 3 }, svg); el('line', { x1: L0 - 7, y1: T0 + 50, x2: L0 + 7, y2: T0 + 50, stroke: COL.yel, 'stroke-width': 3 }, svg);
      el('text', { x: L0 + 30, y: T0 + 50, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, `${V} V`);
      // switch K on the top wire
      el('circle', { cx: 96, cy: T0, r: 3.5, fill: COL.sky }, svg); el('circle', { cx: 140, cy: T0, r: 3.5, fill: COL.sky }, svg);
      el('line', { x1: 96, y1: T0, x2: 140, y2: st.on ? T0 : T0 - 18, stroke: COL.yel, 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
      el('text', { x: 118, y: T0 + 20, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, 'K');
      if (st.spark > 0.05) { const a = st.spark; for (let k = 0; k < 6; k++) { const ang = k * Math.PI / 3 + st.spark * 4; el('line', { x1: 134, y1: T0 - 4, x2: 134 + Math.cos(ang) * 14 * a, y2: T0 - 4 + Math.sin(ang) * 14 * a, stroke: COL.yel, 'stroke-width': 2.4, 'stroke-linecap': 'round' }, svg); } }
      // inductor on the right branch (vertical)
      el('line', { x1: R0, y1: T0, x2: R0, y2: 46, stroke: wire, 'stroke-width': 2.6 }, svg); el('line', { x1: R0, y1: 112, x2: R0, y2: B0, stroke: wire, 'stroke-width': 2.6 }, svg);
      if (st.kind === 'wire') el('line', { x1: R0, y1: 46, x2: R0, y2: 112, stroke: wire, 'stroke-width': 2.6 }, svg);
      else {
        if (st.kind === 'iron') el('rect', { x: R0 - 7, y: 40, width: 14, height: 78, rx: 3, fill: '#8FA3B8', opacity: .75 }, svg);
        for (let k = 0; k < 8; k++) { const y = 50 + k * 8.4; el('path', { d: `M${R0 - 16} ${y}A16 5 0 0 0 ${R0 + 16} ${y}`, fill: 'none', stroke: wire, 'stroke-width': 3, 'stroke-linecap': 'round' }, svg); el('path', { d: `M${R0 - 16} ${y}A16 5 0 0 1 ${R0 + 16} ${y}`, fill: 'none', stroke: 'rgba(201,230,255,.3)', 'stroke-width': 2 }, svg); }
      }
      el('text', { x: 214, y: 102, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, K.lab);
      el('text', { x: 214, y: 118, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, `R = ${R} Ω`);
      // neon lamp across the inductor
      el('line', { x1: R0, y1: T0, x2: NX, y2: T0, stroke: wire, 'stroke-width': 2.6 }, svg);
      if (st.glow > 0.03) el('circle', { cx: NX, cy: 80, r: 22 + 8 * st.glow, fill: COL.yel, opacity: 0.18 + 0.35 * st.glow }, svg);
      el('circle', { cx: NX, cy: 80, r: 16, fill: st.glow > 0.03 ? `rgba(255,169,77,${0.5 + 0.5 * st.glow})` : '#022C52', stroke: COL.sky, 'stroke-width': 2.2 }, svg);
      el('line', { x1: NX - 6, y1: 72, x2: NX - 6, y2: 88, stroke: COL.sky, 'stroke-width': 2 }, svg); el('line', { x1: NX + 6, y1: 72, x2: NX + 6, y2: 88, stroke: COL.sky, 'stroke-width': 2 }, svg);
      el('text', { x: NX, y: 118, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, 'neon 180 V');
      // emf badge
      if (Math.abs(st.emf) > 0.05 && st.kind !== 'wire') { const back = st.emf < 0; el('rect', { x: 166, y: 58, width: 100, height: 22, rx: 11, fill: back ? COL.cur : COL.mint }, svg);
        el('text', { x: 216, y: 73, class: 'fk-lab fk-lab--s', fill: COL.navy, style: 'stroke:none' }, svg, back ? 'back emf' : 'forward emf'); }
      // I–t graph (the last 4 s of slow motion)
      const gL = 34, gT = 160, gW = 370, gH = 104, y0 = gT + gH, sy = v => y0 - v / Imax * (gH - 14);
      el('line', { x1: gL, y1: y0, x2: gL + gW, y2: y0, stroke: COL.sky, 'stroke-width': 2 }, svg); el('line', { x1: gL, y1: y0, x2: gL, y2: gT - 4, stroke: COL.sky, 'stroke-width': 2 }, svg);
      el('line', { x1: gL, y1: sy(Imax), x2: gL + gW, y2: sy(Imax), stroke: COL.mint, 'stroke-width': 1.4, 'stroke-dasharray': '4 4' }, svg);
      el('text', { x: gL + gW - 2, y: sy(Imax) - 5, class: 'fk-lab fk-lab--s', fill: COL.mint, style: 'text-anchor:end' }, svg, `I max = V/R = ${Imax} A`);
      el('text', { x: gL + 6, y: gT + 2, class: 'fk-lab fk-lab--s', fill: COL.sky, style: 'text-anchor:start' }, svg, 'I');
      el('text', { x: gL + gW, y: y0 + 16, class: 'fk-lab fk-lab--s', fill: COL.sky, style: 'text-anchor:end' }, svg, 't (slow motion)');
      if (st.hist.length > 1) el('path', { d: 'M' + st.hist.map((v, i) => `${(gL + gW - (st.hist.length - 1 - i) * gW / 240).toFixed(1)} ${sy(v).toFixed(1)}`).join('L'), fill: 'none', stroke: COL.yel, 'stroke-width': 3, 'stroke-linejoin': 'round' }, svg);
      // readout
      const rate = K.L ? Math.abs(st.emf) / K.L : 0;
      read.innerHTML = `I = <b>${st.I.toFixed(3)} A</b>` + (K.L ? ` · L = <b>${K.L} H</b> · emf<sub>L</sub> = <b>${Math.abs(st.emf).toFixed(1)} V</b> · ΔI/Δt = <b>${rate.toFixed(0)} A/s</b>` : ' · L ≈ 0') + '<br>' +
        (st.kind === 'wire' ? '<span class="ar">السلك المستقيم مش بيقطع فيضه هو ← مفيش <bdi>emf</bdi> حث ذاتي ← التيار بيوصل لأقصى قيمة على طول.</span>'
          : Math.abs(st.emf) < 0.05 ? (st.on ? '<span class="ar">التيار وصل لأقصى قيمة وثابت ← مفيش حث ذاتي دلوقتي. اللمبة النيون مطفية لأن البطارية 6 V بس.</span>' : '<span class="ar">دوس <bdi>Switch on</bdi> وراقب التيار، وبعدين افتح المفتاح وبُص على اللمبة النيون.</span>')
          : st.emf < 0 ? '<span class="ar"><bdi>back emf</bdi>: التيار بيزيد ← الملف بيولّد emf <b>عكس</b> البطارية بتأخّر وصول التيار لأقصى قيمة.</span>'
          : `<span class="ar"><bdi>forward emf</bdi>: التيار بيختفي بسرعة ← emf <b>طردية</b> كبيرة (${Math.abs(st.emf).toFixed(0)} V)${Math.abs(st.emf) > 180 ? ' أكبر من 180 V ← النيون نوّر وفيه شرارة عند المفتاح' : ''}.</span>`);
      bar.querySelector('[data-k=sw]').textContent = st.on ? 'Switch off' : 'Switch on';
      kinds.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === st.kind));
    }
    function step(now) {
      raf = 0; const dt = last == null ? 1 / 60 : Math.min(0.05, (now - last) / 1000); last = now;
      const K = KINDS[st.kind], prev = st.I;
      if (st.on) st.I = Imax - (Imax - st.I) * Math.exp(-dt / K.tau);
      else st.I = st.I * Math.exp(-dt / (K.tau / 3));             // through the neon lamp: a much bigger resistance → it dies faster
      if (st.I < 1e-4) st.I = 0; if (Math.abs(Imax - st.I) < 1e-4 && st.on) st.I = Imax;
      // the inductor's emf (real values): rising → back emf = V − IR; falling → forward emf = I (R + R_neon)
      st.emf = !K.L ? 0 : st.I > prev + 1e-6 ? -(V - st.I * R) : st.I < prev - 1e-6 ? st.I * (R + RNEON) : 0;
      st.glow = (!st.on && st.emf > 180) ? 1 : Math.max(0, st.glow - dt * 3);
      st.spark = (!st.on && st.emf > 180) ? 1 : Math.max(0, st.spark - dt * 5);
      st.hist.push(st.I); if (st.hist.length > 241) st.hist.shift();
      draw();
      if (n.isConnected && n.offsetParent && (st.on ? st.I < Imax : st.I > 0) || st.glow > 0 || st.spark > 0 || st.hist.some(v => v !== st.I)) go(); else last = null;
    }
    const go = () => { if (!raf) raf = requestAnimationFrame(step); };
    bar.addEventListener('click', e => { if (!e.target.closest('button')) return; st.on = !st.on; go(); });
    kinds.addEventListener('click', e => { const z = e.target.closest('button'); if (!z) return; st.kind = z.dataset.c; st.on = false; st.I = 0; st.emf = 0; st.hist = []; draw(); });
    draw();
  }

  // ============ mounting (same events as the other kits) ============

  // ============ the transformer: laminated core, primary & secondary turns, AC or DC source, lamp load, efficiency ============
  function mountTransformer(n) {
    n.classList.add('ek-board', 'ik-trans');
    const H = 274, CL = 123, CR = 297, CT = 40, CB = 176, TH = 26;
    const st = { dc: false, Np: 1000, Ns: 100, eta: 100, Rl: 20, ph: 0, run: true };
    let raf = 0, last = null;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'A transformer: a laminated iron core with a primary coil on the left limb and a secondary coil on the right limb feeding a lamp' }, n);
    const bar = h(`<div class="ek-bar"><button class="ek-pill" data-k="ac" aria-pressed="true">AC 220 V</button><button class="ek-pill" data-k="dc" aria-pressed="false">DC 220 V</button></div>`);
    const sl = (k, lab, min, max, stp, v) => h(`<label class="ek-slider"><span>${lab}</span><input type="range" min="${min}" max="${max}" step="${stp}" value="${v}" data-k="${k}"><b></b></label>`);
    const sP = sl('Np', 'Primary turns N<sub>p</sub>', 100, 2000, 50, st.Np), sS = sl('Ns', 'Secondary turns N<sub>s</sub>', 50, 2000, 50, st.Ns),
      sR = sl('Rl', 'Lamp resistance', 5, 500, 5, st.Rl), sE = sl('eta', 'Efficiency η', 60, 100, 5, st.eta);
    const read = h('<div class="ek-read"></div>');
    n.append(svg, bar, sP, sS, sR, sE, read);
    const VP = 220;
    const calc = () => { const Vs = st.dc ? 0 : VP * st.Ns / st.Np, Is = Vs / st.Rl, Ps = Vs * Is, Pp = st.dc ? 0 : Ps / (st.eta / 100), Ip = Pp / VP; return { Vs, Is, Ps, Pp, Ip }; };
    function coil(x, N, col, lab) {
      const k = Math.max(2, Math.min(14, Math.round(N / 140))), y0 = 66, y1 = 150, gap = (y1 - y0) / (k - 1 || 1);
      for (let i = 0; i < k; i++) el('path', { d: `M${x - 21} ${y0 + i * gap}A21 6 0 0 1 ${x + 21} ${y0 + i * gap}`, fill: 'none', stroke: 'rgba(201,230,255,.3)', 'stroke-width': 2.6 }, svg);
      for (let i = 0; i < k; i++) el('path', { d: `M${x - 21} ${y0 + i * gap}A21 6 0 0 0 ${x + 21} ${y0 + i * gap}`, fill: 'none', stroke: col, 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
      el('text', { x, y: y1 + 54, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, lab);
      return [y0, y1];
    }
    function draw() {
      svg.innerHTML = '';
      const c = calc(), wave = st.dc ? 1 : Math.sin(st.ph), flux = st.dc ? 1 : -Math.cos(st.ph);
      // laminated iron core
      el('rect', { x: CL - TH / 2, y: CT - TH / 2, width: CR - CL + TH, height: CB - CT + TH, rx: 4, fill: '#8FA3B8', opacity: .5 }, svg);
      el('rect', { x: CL + TH / 2, y: CT + TH / 2, width: CR - CL - TH, height: CB - CT - TH, fill: COL.navy }, svg);
      for (let k = 1; k < 5; k++) { const o = -TH / 2 + k * TH / 5; el('rect', { x: CL + o, y: CT + o, width: CR - CL - 2 * o, height: CB - CT - 2 * o, rx: 2, fill: 'none', stroke: 'rgba(1,56,105,.45)', 'stroke-width': 1 }, svg); }
      el('text', { x: (CL + CR) / 2, y: CT - TH / 2 - 7, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, 'laminated soft-iron core');
      // flux loop (clockwise when flux > 0)
      const fa = Math.abs(flux), dir = flux >= 0 ? 1 : -1;
      if (fa > 0.08) {
        el('rect', { x: CL, y: CT, width: CR - CL, height: CB - CT, rx: 3, fill: 'none', stroke: COL.yel, 'stroke-width': 2, 'stroke-dasharray': '7 9', 'stroke-dashoffset': st.dc ? 0 : -dir * st.ph * 14, opacity: .25 + .75 * fa }, svg);
        const pts = [[(CL + CR) / 2, CT, 0], [CR, (CT + CB) / 2, Math.PI / 2], [(CL + CR) / 2, CB, Math.PI], [CL, (CT + CB) / 2, -Math.PI / 2]];
        pts.forEach(([x, y, a]) => arrow(svg, x, y, dir > 0 ? a : a + Math.PI, `rgba(239,211,73,${.3 + .7 * fa})`, 7));
        el('text', { x: (CL + CR) / 2, y: (CT + CB) / 2 + 4, class: 'fk-lab fk-lab--s', fill: COL.yel }, svg, st.dc ? 'Φ constant' : 'Φ changing');
      }
      // coils
      const pOn = !st.dc || true, sOn = c.Vs > 0.01;
      const pc = Math.abs(wave) > 0.15 ? COL.cur : COL.sky, sc = sOn && Math.abs(wave) > 0.15 ? COL.cur : COL.sky;
      const [y0, y1] = coil(CL, st.Np, pOn ? pc : COL.sky, `Np = ${st.Np}`);
      coil(CR, st.Ns, sc, `Ns = ${st.Ns}`);
      // source
      const SX = 40, SY = (y0 + y1) / 2;
      el('path', { d: `M${CL - 21} ${y0}L${SX} ${y0}L${SX} ${SY - 20}M${SX} ${SY + 20}L${SX} ${y1}L${CL - 21} ${y1}`, fill: 'none', stroke: pc, 'stroke-width': 2.4 }, svg);
      if (st.dc) { el('rect', { x: SX - 14, y: SY - 10, width: 28, height: 20, fill: COL.navy }, svg); el('line', { x1: SX - 13, y1: SY - 4, x2: SX + 13, y2: SY - 4, stroke: COL.yel, 'stroke-width': 3 }, svg); el('line', { x1: SX - 7, y1: SY + 4, x2: SX + 7, y2: SY + 4, stroke: COL.yel, 'stroke-width': 3 }, svg); }
      else { el('circle', { cx: SX, cy: SY, r: 19, fill: '#022C52', stroke: COL.yel, 'stroke-width': 2.2 }, svg); el('path', { d: `M${SX - 11} ${SY}C${SX - 6} ${SY - 11} ${SX - 1} ${SY - 11} ${SX} ${SY}S${SX + 6} ${SY + 11} ${SX + 11} ${SY}`, fill: 'none', stroke: COL.yel, 'stroke-width': 2.4 }, svg); }
      el('text', { x: SX, y: y1 + 54, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, st.dc ? 'DC 220 V' : 'AC 220 V');
      // lamp load
      const LX = 384, LY = (y0 + y1) / 2, glow = Math.min(1, c.Ps / 60);
      el('path', { d: `M${CR + 21} ${y0}L${LX} ${y0}L${LX} ${LY - 22}M${LX} ${LY + 16}L${LX} ${y1}L${CR + 21} ${y1}`, fill: 'none', stroke: sc, 'stroke-width': 2.4 }, svg);
      if (glow > 0.02) el('circle', { cx: LX, cy: LY - 4, r: 16 + 14 * glow, fill: COL.yel, opacity: .12 + .3 * glow }, svg);
      el('circle', { cx: LX, cy: LY - 4, r: 15, fill: glow > 0.02 ? `rgba(239,211,73,${.25 + .75 * glow})` : '#022C52', stroke: COL.sky, 'stroke-width': 2 }, svg);
      el('path', { d: `M${LX - 6} ${LY + 4}L${LX - 3} ${LY - 8}L${LX + 3} ${LY - 8}L${LX + 6} ${LY + 4}`, fill: 'none', stroke: COL.navy, 'stroke-width': 1.6 }, svg);
      el('rect', { x: LX - 7, y: LY + 10, width: 14, height: 7, fill: COL.sky }, svg);
      el('text', { x: LX, y: y1 + 54, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, `${st.Rl} Ω`);
      // waveforms
      const gL = 14, gW = 392, gT = 216, gH = 52, mid = gT + gH / 2, A = Math.max(VP, c.Vs, 1);
      el('rect', { x: gL, y: gT, width: gW, height: gH, rx: 8, fill: 'rgba(201,230,255,.05)', stroke: 'rgba(201,230,255,.2)' }, svg);
      el('line', { x1: gL, y1: mid, x2: gL + gW, y2: mid, stroke: COL.dim }, svg);
      const curve = (amp, col) => { let d = ''; for (let i = 0; i <= 120; i++) { const u = i / 120, v = st.dc ? amp : amp * Math.sin(st.ph - 4 * Math.PI * (1 - u)); d += (i ? 'L' : 'M') + (gL + u * gW).toFixed(1) + ' ' + (mid - v / A * (gH / 2 - 5)).toFixed(1); } el('path', { d, fill: 'none', stroke: col, 'stroke-width': 2.2 }, svg); };
      curve(VP, COL.sky); curve(c.Vs, COL.yel);
      el('text', { x: gL + 8, y: gT + 14, class: 'fk-lab fk-lab--s', fill: COL.sky, 'text-anchor': 'start' }, svg, 'Vp');
      el('text', { x: gL + 36, y: gT + 14, class: 'fk-lab fk-lab--s', fill: COL.yel, 'text-anchor': 'start' }, svg, 'Vs');
      const kind = st.dc ? '' : st.Ns > st.Np ? 'step-up' : st.Ns < st.Np ? 'step-down' : '1 : 1';
      if (kind) { el('rect', { x: 330, y: 4, width: 84, height: 22, rx: 11, fill: st.Ns > st.Np ? COL.mint : st.Ns < st.Np ? COL.sky : COL.yel }, svg); el('text', { x: 372, y: 19, class: 'fk-lab fk-lab--s', fill: COL.navy, style: 'stroke:none' }, svg, kind); }
      // readout
      read.innerHTML = st.dc
        ? `V<sub>s</sub> = <b>0</b> · I<sub>s</sub> = <b>0</b><br><span class="ar">التيار المستمر فيضه <b>ثابت</b> ← مفيش emf مستحثة في الثانوي، إلا لحظة التوصيل أو الفصل بس. عشان كده المحوّل مبيشتغلش على DC.</span>`
        : `V<sub>s</sub> = <b>${c.Vs.toFixed(1)} V</b> · I<sub>s</sub> = <b>${fmtI(c.Is)}</b> · P<sub>s</sub> = <b>${c.Ps.toFixed(1)} W</b><br>P<sub>p</sub> = P<sub>s</sub>/η = <b>${c.Pp.toFixed(1)} W</b> · I<sub>p</sub> = <b>${fmtI(c.Ip)}</b>` +
          (st.eta === 100 ? ` · <span class="ar">مثالي: <bdi>I<sub>s</sub>/I<sub>p</sub> = N<sub>p</sub>/N<sub>s</sub> = ${(st.Np / st.Ns).toFixed(2)}</bdi></span>` : ` · <span class="ar">ضايع <b>${(c.Pp - c.Ps).toFixed(1)} W</b> حرارة واهتزاز</span>`);
      sP.querySelector('b').textContent = st.Np; sS.querySelector('b').textContent = st.Ns; sR.querySelector('b').textContent = st.Rl + ' Ω'; sE.querySelector('b').textContent = st.eta + '%';
      bar.querySelector('[data-k=ac]').setAttribute('aria-pressed', !st.dc); bar.querySelector('[data-k=dc]').setAttribute('aria-pressed', st.dc);
    }
    function step(now) { raf = 0; const dt = last == null ? 0 : Math.min(0.05, (now - last) / 1000); last = now; if (!st.dc) st.ph += 2 * Math.PI * 0.6 * dt; draw(); if (!st.dc && n.isConnected && n.offsetParent) raf = requestAnimationFrame(step); else last = null; }
    const go = () => { if (!raf) raf = requestAnimationFrame(step); };
    bar.addEventListener('click', e => { const z = e.target.closest('button'); if (!z) return; st.dc = z.dataset.k === 'dc'; draw(); go(); });
    [sP, sS, sR, sE].forEach(l => l.querySelector('input').addEventListener('input', e => { st[e.target.dataset.k] = +e.target.value; draw(); }));
    document.addEventListener('comnt:step', () => { last = null; go(); });
    st.ph = 1.2; draw(); go();
  }


  // ============ sending power far away: station → step-up → line (R) → step-down → town ============
  function mountGrid(n) {
    n.classList.add('ek-board', 'ik-grid');
    const H = 214, P = 5e6, RKM = 0.04, VS = [11e3, 66e3, 220e3, 500e3];
    const st = { v: 0, km: 100 };
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'A power station sends 5 MW along a long line to a town; the line voltage can be raised by a step-up transformer' }, n);
    const bar = h(`<div class="ek-bar">${VS.map((v, i) => `<button class="ek-pill" data-v="${i}" aria-pressed="${i === st.v}">${v / 1e3} kV</button>`).join('')}</div>`);
    const sK = h(`<label class="ek-slider"><span>Line length</span><input type="range" min="20" max="200" step="10" value="${st.km}"><b></b></label>`);
    const read = h('<div class="ek-read"></div>');
    n.append(svg, bar, sK, read);
    function tx(x, y, lab) { el('circle', { cx: x - 6, cy: y, r: 10, fill: 'none', stroke: COL.sky, 'stroke-width': 2 }, svg); el('circle', { cx: x + 6, cy: y, r: 10, fill: 'none', stroke: COL.sky, 'stroke-width': 2 }, svg); el('text', { x, y: y + 26, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, lab); }
    function draw() {
      svg.innerHTML = '';
      const V = VS[st.v], R = RKM * st.km, I = P / V, loss = Math.min(P, I * I * R), drop = I * R, frac = 1 - loss / P, hot = Math.min(1, loss / P / 0.15);
      // station
      el('rect', { x: 10, y: 66, width: 52, height: 48, rx: 3, fill: '#022C52', stroke: COL.sky, 'stroke-width': 2 }, svg);
      el('rect', { x: 20, y: 40, width: 10, height: 26, fill: COL.sky, opacity: .6 }, svg); el('rect', { x: 38, y: 48, width: 10, height: 18, fill: COL.sky, opacity: .6 }, svg);
      el('text', { x: 36, y: 94, class: 'fk-lab fk-lab--s', fill: COL.yel }, svg, '5 MW'); el('text', { x: 36, y: 132, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, '11 kV');
      tx(88, 90, st.v ? 'step-up' : 'none');
      // line on pylons
      const wire = hot > 0.05 ? `rgb(${Math.round(201 + 54 * hot)},${Math.round(230 - 120 * hot)},${Math.round(255 - 160 * hot)})` : COL.sky;
      el('path', { d: 'M104 90 Q150 112 196 82 Q242 112 288 82 Q310 100 316 90', fill: 'none', stroke: wire, 'stroke-width': 2 + 3 * hot }, svg);
      [196, 288].forEach(x => { el('path', { d: `M${x - 12} 160L${x} 72L${x + 12} 160M${x - 14} 82L${x + 14} 82M${x - 8} 118L${x + 8} 118`, fill: 'none', stroke: 'rgba(201,230,255,.6)', 'stroke-width': 2 }, svg); });
      el('text', { x: 242, y: 38, class: 'fk-lab fk-lab--s', fill: hot > 0.3 ? COL.cur : COL.sky }, svg, `${V / 1e3} kV · I = ${I < 100 ? I.toFixed(1) : Math.round(I)} A`);
      if (hot > 0.25) for (let k = 0; k < 3; k++) el('path', { d: `M${150 + k * 46} 96q-5 -8 0 -16q5 -8 0 -16`, fill: 'none', stroke: COL.cur, 'stroke-width': 2, opacity: hot }, svg);
      tx(330, 90, st.v ? 'step-down' : '');
      // town: 12 windows lit by the delivered share
      const lit = Math.round(12 * frac * frac * frac);
      for (let k = 0; k < 4; k++) { const hx = 368 + (k % 2) * 26, hy = k < 2 ? 118 : 156; el('path', { d: `M${hx} ${hy}L${hx + 11} ${hy - 12}L${hx + 22} ${hy}V${hy + 22}H${hx}Z`, fill: '#022C52', stroke: COL.sky, 'stroke-width': 1.6 }, svg);
        for (let j = 0; j < 3; j++) { const on = k * 3 + j < lit; el('rect', { x: hx + 3 + j * 6, y: hy + 5, width: 4, height: 6, fill: on ? COL.yel : 'rgba(201,230,255,.15)' }, svg); } }
      el('text', { x: 391, y: 196, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, 'town');
      // power bar
      el('rect', { x: 14, y: 176, width: 330, height: 14, rx: 7, fill: 'rgba(201,230,255,.12)' }, svg);
      el('rect', { x: 14, y: 176, width: Math.max(4, 330 * frac), height: 14, rx: 7, fill: COL.mint }, svg);
      if (loss / P > 0.004) el('rect', { x: 14 + 330 * frac, y: 176, width: 330 * (1 - frac), height: 14, fill: COL.cur }, svg);
      el('text', { x: 18, y: 206, class: 'fk-lab fk-lab--s', fill: COL.mint, 'text-anchor': 'start' }, svg, `delivered ${(frac * 100).toFixed(frac > 0.999 ? 3 : 1)}%`);
      el('text', { x: 340, y: 206, class: 'fk-lab fk-lab--s', fill: COL.cur, style: 'text-anchor:end' }, svg, `lost as heat ${(loss / P * 100).toFixed(loss / P < 0.001 ? 3 : 1)}%`);
      read.innerHTML = `R<sub>line</sub> = <b>${R.toFixed(1)} Ω</b> · I = P/V = <b>${I < 100 ? I.toFixed(1) : Math.round(I)} A</b> · loss = I²R = <b>${loss >= 1e5 ? (loss / 1e3).toFixed(0) + ' kW' : loss >= 1e3 ? (loss / 1e3).toFixed(1) + ' kW' : loss.toFixed(0) + ' W'}</b> · drop = IR = <b>${drop >= 1e3 ? (drop / 1e3).toFixed(2) + ' kV' : drop.toFixed(0) + ' V'}</b><br>` +
        (st.v ? `<span class="ar">الجهد اتضرب في <b>${V / 11e3}</b> ← التيار اتقسم على <b>${V / 11e3}</b> ← الفقد اتقسم على <b>${Math.round((V / 11e3) ** 2)}</b> (لأنه ∝ <bdi>I²</bdi>).</span>`
               : '<span class="ar">من غير محوّل رافع: تيار ضخم في السلك، والفقد كبير والبيوت البعيدة ضلمة. جرّب ترفع الجهد.</span>');
      bar.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === st.v)); sK.querySelector('b').textContent = st.km + ' km';
    }
    bar.addEventListener('click', e => { const z = e.target.closest('[data-v]'); if (!z) return; st.v = +z.dataset.v; draw(); });
    sK.querySelector('input').addEventListener('input', e => { st.km = +e.target.value; draw(); });
    draw();
  }


  // ============ the DC motor: coil between the poles, split-ring commutator (or slip rings), back emf, stall, many coils ============
  function mountMotor(n) {
    n.classList.add('ek-board', 'ik-motor');
    const H = 250, cx = 118, cy = 96, R = 62, RES = 2, K = 0.8, A = 3, FR = 0.6;
    const st = { on: false, rings: false, coils: 1, hold: false, V: 6, ph: Math.PI / 3, w: 0, I: 0, emf: 0, tq: 0 };
    let raf = 0, last = null;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'A DC motor seen from above: a coil between two magnet poles, joined to a battery through a split-ring commutator and brushes' }, n);
    const bar = h(`<div class="ek-bar"><button class="ek-pill ek-pill--y" data-k="on">Switch on</button><button class="ek-pill" data-k="ring" aria-pressed="false">Slip rings</button><button class="ek-pill" data-k="coils" aria-pressed="false">Many coils</button><button class="ek-pill" data-k="hold" aria-pressed="false">Hold the coil</button></div>`);
    const sV = h(`<label class="ek-slider"><span>Battery</span><input type="range" min="2" max="12" step="1" value="${st.V}"><b></b></label>`);
    const read = h('<div class="ek-read"></div>');
    n.append(svg, bar, sV, read);
    const shape = p => { if (st.rings) return Math.sin(p); let m = 0; for (let k = 0; k < st.coils; k++) m = Math.max(m, Math.abs(Math.sin(p + k * Math.PI / st.coils))); return m; };
    const gap = p => !st.rings && st.coils === 1 && Math.abs(Math.sin(p)) < 0.07;   // the brushes touch the insulator
    function physics(dt) {
      const c = shape(st.ph);
      if (!st.on || gap(st.ph)) { st.I = 0; st.emf = st.on ? 0 : 0; }
      else { st.emf = st.hold ? 0 : K * st.w * c; st.I = (st.V - st.emf) / RES; }
      st.tq = st.I * c;
      if (st.hold) st.w = 0; else { st.w += (A * st.tq - FR * st.w) * dt; st.ph += st.w * dt; }
    }
    function draw() {
      svg.innerHTML = '';
      const ph = st.ph, c = shape(ph), on = st.on && Math.abs(st.I) > 0.02;
      el('rect', { x: 6, y: cy - 66, width: 30, height: 132, rx: 6, fill: COL.red }, svg); el('text', { x: 21, y: cy + 6, class: 'fk-lab fk-pole', fill: '#fff', style: 'stroke:none' }, svg, 'N');
      el('rect', { x: 200, y: cy - 66, width: 30, height: 132, rx: 6, fill: COL.sky }, svg); el('text', { x: 215, y: cy + 6, class: 'fk-lab fk-pole', fill: COL.navy, style: 'stroke:none' }, svg, 'S');
      for (let k = -2; k <= 2; k++) { const y = cy + k * 26; el('line', { x1: 40, y1: y, x2: 196, y2: y, stroke: COL.line, 'stroke-width': 1.5, 'stroke-dasharray': '2 6' }, svg); arrow(svg, 186, y, 0, COL.sky, 5); }
      el('text', { x: 118, y: cy - 76, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, 'B →');
      // the coil seen from above (θ = 0: plane ⟂ B)
      const ux = Math.sin(ph), uy = -Math.cos(ph), ax = cx + R * ux, ay = cy + R * uy, bx = cx - R * ux, by = cy - R * uy;
      for (let k = 1; k < st.coils; k++) { const q = ph + k * Math.PI / st.coils, qx = Math.sin(q) * R, qy = -Math.cos(q) * R; el('line', { x1: cx + qx, y1: cy + qy, x2: cx - qx, y2: cy - qy, stroke: COL.yel, 'stroke-width': 3, opacity: .35, 'stroke-linecap': 'round' }, svg); }
      el('line', { x1: ax, y1: ay, x2: bx, y2: by, stroke: st.hold && on ? COL.cur : COL.yel, 'stroke-width': 5, 'stroke-linecap': 'round' }, svg);
      el('circle', { cx, cy, r: 5, fill: COL.navy, stroke: COL.sky, 'stroke-width': 2 }, svg);
      // current in each side and the force on it (F ⟂ B: up or down on screen)
      const into = st.I * (st.rings ? 1 : (Math.sin(ph) >= 0 ? 1 : -1)) > 0;   // side A current goes into the page
      [[ax, ay, 1], [bx, by, -1]].forEach(([x, y, s]) => {
        el('circle', { cx: x, cy: y, r: 11, fill: COL.navy, stroke: on ? COL.cur : COL.sky, 'stroke-width': 2.6 }, svg);
        if (!on) return;
        const inS = s > 0 ? into : !into;
        if (!inS) el('circle', { cx: x, cy: y, r: 3.5, fill: COL.cur }, svg); else el('path', { d: `M${x - 5} ${y - 5}L${x + 5} ${y + 5}M${x + 5} ${y - 5}L${x - 5} ${y + 5}`, stroke: COL.cur, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, svg);
        const dn = inS ? 1 : -1, L = 14 + 16 * Math.min(1, Math.abs(st.I) / 3);
        el('line', { x1: x, y1: y + dn * 13, x2: x, y2: y + dn * (13 + L), stroke: COL.mint, 'stroke-width': 2.6 }, svg); arrow(svg, x, y + dn * (17 + L), dn > 0 ? Math.PI / 2 : -Math.PI / 2, COL.mint, 7);
        el('text', { x: x + 12, y: y + dn * (12 + L), class: 'fk-lab fk-lab--s', fill: COL.mint, 'text-anchor': 'start' }, svg, 'F');
      });
      // commutator (or slip rings) + brushes + battery
      const KX = cx, KY = 198, kr = 14;
      if (st.rings) { el('circle', { cx: KX, cy: KY, r: kr, fill: 'none', stroke: COL.yel, 'stroke-width': 4 }, svg); el('circle', { cx: KX, cy: KY, r: kr - 7, fill: 'none', stroke: COL.sky, 'stroke-width': 4 }, svg); }
      else {
        const half = (a0, col) => { let d = ''; for (let i = 0; i <= 12; i++) { const a = a0 - Math.PI / 2 + 0.18 + i * (Math.PI - 0.36) / 12; d += (i ? 'L' : 'M') + (KX + kr * Math.cos(a)).toFixed(1) + ' ' + (KY + kr * Math.sin(a)).toFixed(1); } el('path', { d, fill: 'none', stroke: col, 'stroke-width': 5, 'stroke-linecap': 'butt' }, svg); };
        const au = Math.atan2(uy, ux); half(au, COL.yel); half(au + Math.PI, COL.sky);
      }
      el('rect', { x: KX - kr - 12, y: KY - 5, width: 10, height: 10, rx: 2, fill: '#5B6B7C' }, svg); el('rect', { x: KX + kr + 2, y: KY - 5, width: 10, height: 10, rx: 2, fill: '#5B6B7C' }, svg);
      const wc = st.on ? COL.cur : COL.sky;
      el('path', { d: `M${KX - kr - 12} ${KY}L${KX - 50} ${KY}L${KX - 50} ${KY + 34}L${KX - 8} ${KY + 34}M${KX + 8} ${KY + 34}L${KX + 50} ${KY + 34}L${KX + 50} ${KY}L${KX + kr + 12} ${KY}`, fill: 'none', stroke: wc, 'stroke-width': 2.2 }, svg);
      el('line', { x1: KX - 6, y1: KY + 24, x2: KX - 6, y2: KY + 44, stroke: COL.yel, 'stroke-width': 3 }, svg); el('line', { x1: KX + 4, y1: KY + 28, x2: KX + 4, y2: KY + 40, stroke: COL.yel, 'stroke-width': 3 }, svg);
      el('text', { x: KX + 72, y: KY + 38, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, `${st.V} V`);
      el('text', { x: KX - 50, y: KY - 10, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, 'brush');
      el('text', { x: KX + 56, y: KY + 4, class: 'fk-lab fk-lab--s', fill: COL.sky, 'text-anchor': 'start' }, svg, st.rings ? 'slip rings' : 'commutator');
      if (gap(ph) && st.on) el('text', { x: KX, y: KY - 22, class: 'fk-lab fk-lab--s', fill: COL.yel }, svg, 'insulator');
      // torque against angle
      const gL = 262, gT = 14, gW = 148, gH = 96, mid = gT + gH / 2;
      el('rect', { x: gL, y: gT, width: gW, height: gH, rx: 8, fill: 'rgba(201,230,255,.05)', stroke: 'rgba(201,230,255,.2)' }, svg);
      el('line', { x1: gL, y1: mid, x2: gL + gW, y2: mid, stroke: COL.dim }, svg);
      let d = ''; for (let i = 0; i <= 90; i++) { const a = i / 90 * 2 * Math.PI; d += (i ? 'L' : 'M') + (gL + i / 90 * gW).toFixed(1) + ' ' + (mid - shape(a) * (gH / 2 - 8)).toFixed(1); }
      el('path', { d, fill: 'none', stroke: COL.yel, 'stroke-width': 2.2 }, svg);
      const fa = ((ph % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      el('circle', { cx: gL + fa / (2 * Math.PI) * gW, cy: mid - c * (gH / 2 - 8), r: 4.5, fill: COL.cur }, svg);
      el('text', { x: gL + 6, y: gT + 14, class: 'fk-lab fk-lab--s', fill: COL.sky, 'text-anchor': 'start' }, svg, 'torque');
      el('text', { x: gL + gW / 2, y: gT + gH + 14, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, '0° → 360° (one turn)');
      // readout
      const rps = st.w / (2 * Math.PI);
      let msg;
      if (!st.on) msg = 'دوس <bdi>Switch on</bdi>: التيار في الجانبين عكس بعض ← قوتين عكس بعض ← ازدواج يلفّ الملف.';
      else if (st.hold) msg = 'الملف واقف ← مفيش emf عكسية ← التيار <b>أكبر بكتير</b> من وهو بيلف. لو فضل كده الملف يسخن ويتحرق.';
      else if (st.rings) msg = 'بالحلقتين: التيار في الملف مبيعكسش ← العزم بيعكس بعد نص لفة ← الملف يتأرجح ويقف عموديًا على المجال.';
      else if (st.coils > 1) msg = 'ملفات كتير بزوايا صغيرة متساوية ← دايمًا فيه ملف موازي للمجال ← العزم شبه ثابت عند أقصى قيمة، والسرعة أعلى.';
      else if (gap(ph)) msg = 'الملف عمودي على المجال: الفرش على العازل ← التيار صفر والعزم صفر، بس <b>القصور الذاتي</b> بيعدّيه.';
      else msg = 'الـ commutator بيعكس التيار <b>في الملف</b> كل نص لفة ← العزم دايمًا في نفس الاتجاه ← لف مستمر. لاحظ الـ <bdi>emf</bdi> العكسية بتقلّل التيار مع زيادة السرعة.';
      read.innerHTML = `I = <b>${Math.abs(st.I).toFixed(2)} A</b> · back emf = <b>${st.emf.toFixed(2)} V</b> · torque = <b>${Math.round(Math.abs(st.tq) / (st.V / RES) * 100)}%</b> of max · speed = <b>${Math.abs(rps).toFixed(2)}</b> turn/s (slowed)<br><span class="ar">${msg}</span>`;
      sV.querySelector('b').textContent = st.V + ' V';
      bar.querySelector('[data-k=on]').textContent = st.on ? 'Switch off' : 'Switch on';
      bar.querySelector('[data-k=ring]').setAttribute('aria-pressed', st.rings); bar.querySelector('[data-k=coils]').setAttribute('aria-pressed', st.coils > 1); bar.querySelector('[data-k=hold]').setAttribute('aria-pressed', st.hold);
    }
    function step(now) { raf = 0; const dt = last == null ? 0 : Math.min(0.04, (now - last) / 1000); last = now; for (let k = 0; k < 4; k++) physics(dt / 4); draw();
      const moving = st.on || Math.abs(st.w) > 0.01; if (moving && n.isConnected && n.offsetParent) raf = requestAnimationFrame(step); else { last = null; if (!moving) st.w = 0; } }
    const go = () => { if (!raf) raf = requestAnimationFrame(step); };
    bar.addEventListener('click', e => { const z = e.target.closest('button'); if (!z) return; const k = z.dataset.k;
      if (k === 'on') st.on = !st.on; if (k === 'ring') { st.rings = !st.rings; if (st.rings) st.coils = 1; } if (k === 'coils') { st.coils = st.coils > 1 ? 1 : 4; if (st.coils > 1) st.rings = false; } if (k === 'hold') st.hold = !st.hold;
      physics(0); draw(); go(); });
    sV.querySelector('input').addEventListener('input', e => { st.V = +e.target.value; physics(0); draw(); go(); });
    document.addEventListener('comnt:step', () => { last = null; go(); });
    draw();
  }

  const MOUNT = { faraday: mountFaraday, generator: mountGenerator, rail: mountRail, mutual: mountMutual, self: mountSelf, transformer: mountTransformer, grid: mountGrid, motor: mountMotor };
  function mountIn(root) { root.querySelectorAll('[data-ik]').forEach(n => { if (n._ik) return; const f = MOUNT[n.dataset.ik]; if (f) { n._ik = true; f(n); } }); if (window.ElecKit) window.ElecKit.mountIn(root); }
  document.addEventListener('comnt:step', e => { const s = e.detail && e.detail.step && document.getElementById(e.detail.step); if (s) requestAnimationFrame(() => mountIn(s)); });
  window.addEventListener('load', () => document.querySelectorAll('section[data-step]').forEach(s => { if (s.offsetParent) mountIn(s); }));
  window.InductionKit = { mountIn };
})();
