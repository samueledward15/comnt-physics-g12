/* Comnt Induction Kit — the Chapter 3 widgets, all driven by labs/induction-engine.js.
 *   <div data-ik="faraday"></div>    Faraday's experiment: move a bar magnet into / out of a coil, watch the galvanometer (Lenz's rule shown live)
 *   <div data-ik="rail"></div>     a rod sliding on two rails in a field: emf = Bℓv, Fleming's right hand, the Lenz drag F = BIℓ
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
    const H = 222, cx = 118, cy = 96, R = 62, st = { N: 100, B: 0.5, A: 0.02, f: 0.25, dc: n.dataset.mode === 'dc', run: true, th: 0 };
    let raf = 0, last = null;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'A coil spinning between the poles of a magnet, and its emf against time' }, n);
    const bar = h(`<div class="ek-bar"><button class="ek-pill ek-pill--y" data-k="run" aria-pressed="true">Pause</button><button class="ek-pill" data-k="ac" aria-pressed="${!st.dc}">AC · slip rings</button><button class="ek-pill" data-k="dc" aria-pressed="${st.dc}">DC · commutator</button></div>`);
    const sl = (k, lab, min, max, stp, v) => h(`<label class="ek-slider"><span>${lab}</span><input type="range" min="${min}" max="${max}" step="${stp}" value="${v}" data-k="${k}"><b></b></label>`);
    const sN = sl('N', 'Turns N', 50, 300, 50, st.N), sB = sl('B', 'Field B', 0.1, 1, 0.1, st.B);
    const read = h('<div class="ek-read"></div>');
    n.append(svg, bar, sN, sB, read);
    const g = () => IE.generator(st.N, st.B, st.A, 50);   // the real numbers use 50 Hz; the animation is slowed down to f = 0.25 turn/s

    function draw() {
      svg.innerHTML = '';
      const th = st.th, e = Math.sin(th), shown = st.dc ? Math.abs(e) : e, G = g();
      // poles and the field
      el('rect', { x: 6, y: cy - 66, width: 30, height: 132, rx: 6, fill: COL.red }, svg); el('text', { x: 21, y: cy + 6, class: 'fk-lab fk-pole', fill: '#fff', style: 'stroke:none' }, svg, 'N');
      el('rect', { x: 200, y: cy - 66, width: 30, height: 132, rx: 6, fill: COL.sky }, svg); el('text', { x: 215, y: cy + 6, class: 'fk-lab fk-pole', fill: COL.navy, style: 'stroke:none' }, svg, 'S');
      for (let k = -2; k <= 2; k++) { const y = cy + k * 26; el('line', { x1: 40, y1: y, x2: 196, y2: y, stroke: COL.line, 'stroke-width': 1.5, 'stroke-dasharray': '2 6' }, svg); arrow(svg, 186, y, 0, COL.sky, 5); }
      el('text', { x: 118, y: cy - 76, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, 'B →');
      // the coil seen from above: a rod through the axle; θ = 0 → plane ⟂ B (neutral)
      const ux = Math.sin(th), uy = -Math.cos(th), ax = cx + R * ux, ay = cy + R * uy, bx = cx - R * ux, by = cy - R * uy;
      el('line', { x1: ax, y1: ay, x2: bx, y2: by, stroke: COL.yel, 'stroke-width': 5, 'stroke-linecap': 'round' }, svg);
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
      let dAll = ''; for (let d = 0; d <= 360; d += 4) { const v = Math.sin(d * Math.PI / 180); dAll += (d ? 'L' : 'M') + X(d).toFixed(1) + ' ' + Y(st.dc ? Math.abs(v) : v).toFixed(1); }
      el('path', { d: dAll, fill: 'none', stroke: COL.yel, 'stroke-width': 3, 'stroke-linejoin': 'round' }, svg);
      el('line', { x1: L, y1: Y(1 / Math.SQRT2), x2: L + PW, y2: Y(1 / Math.SQRT2), stroke: COL.mint, 'stroke-width': 1.4, 'stroke-dasharray': '4 4' }, svg);
      el('text', { x: L + PW - 2, y: Y(1 / Math.SQRT2) - 5, class: 'fk-lab fk-lab--s', fill: COL.mint, 'text-anchor': 'end' }, svg, 'eff');
      el('circle', { cx: X(deg), cy: Y(shown), r: 7, fill: COL.yel, stroke: COL.navy, 'stroke-width': 2.5 }, svg);
      // readout (real coil at 50 Hz)
      read.innerHTML = `emf<sub>max</sub> = NBAω = ${st.N} × ${st.B} × ${st.A} × 2π × 50 = <b>${IE.fmt(G.peak)} V</b> · emf<sub>eff</sub> = 0.707 × emf<sub>max</sub> = <b>${IE.fmt(G.eff)} V</b><br>at θ = ${Math.round(deg)}°: emf = emf<sub>max</sub> sin θ = <b>${IE.fmt(G.peak * shown)} V</b>` +
        (st.dc ? '<br><span class="ar">الـ commutator بيقلب أطراف الملف كل نص لفة ← التيار برّه في اتجاه واحد، بس بيتغير في الشدة</span>' : '<br><span class="ar">الـ slip rings ← التيار بيعكس اتجاهه مرتين في كل لفة (تيار متردد)</span>');
      sN.querySelector('b').textContent = st.N; sB.querySelector('b').textContent = st.B.toFixed(1) + ' T';
      bar.querySelector('[data-k=run]').textContent = st.run ? 'Pause' : 'Spin'; bar.querySelector('[data-k=run]').setAttribute('aria-pressed', st.run);
      bar.querySelector('[data-k=ac]').setAttribute('aria-pressed', !st.dc); bar.querySelector('[data-k=dc]').setAttribute('aria-pressed', st.dc);
    }
    function step(now) { raf = 0; const dt = last == null ? 0 : Math.min(0.05, (now - last) / 1000); last = now; if (st.run) st.th += 2 * Math.PI * st.f * dt; draw(); if (st.run && n.isConnected && n.offsetParent) raf = requestAnimationFrame(step); else last = null; }
    const go = () => { if (!raf) raf = requestAnimationFrame(step); };
    bar.addEventListener('click', e => { const z = e.target.closest('button'); if (!z) return; const k = z.dataset.k; if (k === 'run') st.run = !st.run; if (k === 'ac') st.dc = false; if (k === 'dc') st.dc = true; draw(); go(); });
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

  // ============ mounting (same events as the other kits) ============
  const MOUNT = { faraday: mountFaraday, generator: mountGenerator, rail: mountRail };
  function mountIn(root) { root.querySelectorAll('[data-ik]').forEach(n => { if (n._ik) return; const f = MOUNT[n.dataset.ik]; if (f) { n._ik = true; f(n); } }); if (window.ElecKit) window.ElecKit.mountIn(root); }
  document.addEventListener('comnt:step', e => { const s = e.detail && e.detail.step && document.getElementById(e.detail.step); if (s) requestAnimationFrame(() => mountIn(s)); });
  window.addEventListener('load', () => document.querySelectorAll('section[data-step]').forEach(s => { if (s.offsetParent) mountIn(s); }));
  window.InductionKit = { mountIn };
})();
