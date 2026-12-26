/* Comnt Circuit View — draws a circuit-engine circuit as an SVG on the navy board and keeps it live.
 *
 *   const v = ComntCircuit.view(svgElement, parts, {
 *     unit: 80,            // px per grid step
 *     flow: 'conv',        // 'conv' (conventional current, coral) | 'electron' (sky, opposite way) | 'off'
 *     labels: true,        // R₁ = 6 Ω, emf, … next to each part
 *     nodeV: false,        // show the potential of every node (V)
 *     arrows: ['R1'],      // parts that get a current arrow + value
 *     onChange: (result, view) => {},   // after every solve
 *     onPick: (part, view) => {},       // tap on a part (switches toggle by themselves)
 *   });
 *   v.set('R1', { R: 12 });  v.toggle('K');  v.setFlow('electron');  v.result  v.destroy()
 *
 * Pen code: wires & parts sky · readings and answers yellow · current coral · electrons sky-blue · warnings orange.
 * Drawn the way the El-Moasser book draws them: zigzag resistor, long(+)/short(−) cell plates, arrow for a rheostat. */
(function (root) {
  'use strict';
  const C = root.ComntCircuit;
  const NS = 'http://www.w3.org/2000/svg';
  const COL = { board: '#013869', wire: '#C9E6FF', part: '#FFFFFF', yel: '#EFD349', cur: '#FF8A7A', ele: '#8FD3FF', mint: '#7FE0A8', org: '#FFA94D', dim: 'rgba(201,230,255,.45)' };
  const SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };
  const sub = s => String(s).replace(/(?<=[A-Za-z])(\d+)$/, d => [...d].map(c => SUB[c]).join(''));

  // R_A / I_B written as "RA", "IB" (or "R_x") → a real subscript (tspan); unicode ₁₂ subscripts stay as they are
  const SUBRX = /\b([RIVP])([A-Z])\b|_([A-Za-z0-9]+)/g;
  function el(tag, attrs, parent, text) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (text != null) {
      text = String(text); SUBRX.lastIndex = 0;
      if (tag === 'text' && SUBRX.test(text)) { SUBRX.lastIndex = 0; let i = 0, m;
        while ((m = SUBRX.exec(text))) { const base = m[1] || '', sb = m[2] || m[3]; e.appendChild(document.createTextNode(text.slice(i, m.index) + base));
          const t = document.createElementNS(NS, 'tspan'); t.setAttribute('font-size', '72%'); t.setAttribute('dy', '.3em'); t.textContent = sb; e.appendChild(t);
          const b = document.createElementNS(NS, 'tspan'); b.setAttribute('dy', '-.3em'); b.textContent = '\u200b'; e.appendChild(b); i = m.index + m[0].length; }
        e.appendChild(document.createTextNode(text.slice(i)));
      } else e.textContent = text;
    }
    if (parent) parent.appendChild(e);
    return e;
  }

  function view(svg, parts, opts) {
    opts = Object.assign({ unit: 80, flow: 'conv', labels: true, nodeV: false, arrows: [] }, opts || {});
    const U = opts.unit;
    let raf = 0, last = 0, flows = [], result = null, destroyed = false;
    let ts = 1, placed = [], labelBoxes = [];                                          // text scale: keeps labels readable when the board is small (phones)
    const FS = n => +(n * ts).toFixed(1);
    const SW = n => +(n * Math.min(1.9, Math.max(1, ts * .92))).toFixed(2);   // strokes thicken with the text on small boards
    const P = pt => [pt[0] * U, pt[1] * U];

    // ---------- geometry helpers ----------
    function frame(p) {
      const [x1, y1] = P(p.a), [x2, y2] = P(p.b), dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
      const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;              // unit along, unit normal
      const at = (t, n) => [x1 + ux * t + nx * (n || 0), y1 + uy * t + ny * (n || 0)];  // t px along, n px sideways
      return { x1, y1, x2, y2, L, ux, uy, nx, ny, at, ang: Math.atan2(dy, dx) * 180 / Math.PI };
    }
    const BODY = { resistor: 42, rheostat: 42, lamp: 34, ammeter: 34, voltmeter: 34, battery: 16, switch: 34, wire: 0 };
    const half = p => Math.min((BODY[p.type] || 0) / 2, frame(p).L / 2 - 4);

    // ---------- symbols ----------
    function symbol(g, p, f) {
      const h = half(p), mid = f.L / 2, line = (a, b, c, w) => el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: c || COL.wire, 'stroke-width': SW(w || 2.6), 'stroke-linecap': 'round' }, g);
      if (p.type === 'wire') { line(f.at(0), f.at(f.L)); return; }
      line(f.at(0), f.at(mid - h)); line(f.at(mid + h), f.at(f.L));      // leads
      const t = p.type;
      if (t === 'resistor' || t === 'rheostat') {
        let d = 'M' + f.at(mid - h).join(' ');
        for (let i = 0; i < 6; i++) d += ' L' + f.at(mid - h + (2 * h) * (i + .5) / 6, i % 2 ? 8 : -8).join(' ');
        d += ' L' + f.at(mid + h).join(' ');
        el('path', { d, fill: 'none', stroke: COL.part, 'stroke-width': SW(2.6), 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, g);
        if (t === 'rheostat') {
          const s = f.at(mid - h - 4, 16), e = f.at(mid + h + 4, -16);
          line(s, e, COL.yel, 2.2);
          const ah = 8, ax = e[0] - s[0], ay = e[1] - s[1], al = Math.hypot(ax, ay), bx = ax / al, by = ay / al;
          el('path', { d: `M${e[0]} ${e[1]} L${e[0] - bx * ah - by * ah * .55} ${e[1] - by * ah + bx * ah * .55} L${e[0] - bx * ah + by * ah * .55} ${e[1] - by * ah - bx * ah * .55} Z`, fill: COL.yel }, g);
        }
      } else if (t === 'lamp') {
        const c = f.at(mid);
        p._rays = el('g', { opacity: 0 }, g);
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; el('line', { x1: c[0] + Math.cos(a) * 21, y1: c[1] + Math.sin(a) * 21, x2: c[0] + Math.cos(a) * 28, y2: c[1] + Math.sin(a) * 28, stroke: COL.yel, 'stroke-width': SW(2.4), 'stroke-linecap': 'round' }, p._rays); }
        p._halo = el('circle', { cx: c[0], cy: c[1], r: 15, fill: COL.yel, opacity: 0 }, g);
        p._bulb = el('circle', { cx: c[0], cy: c[1], r: 15, fill: COL.board, stroke: COL.part, 'stroke-width': SW(2.6) }, g);
        const k = 10.6 * Math.SQRT1_2;
        line([c[0] - k, c[1] - k], [c[0] + k, c[1] + k], COL.part, 2.2); line([c[0] - k, c[1] + k], [c[0] + k, c[1] - k], COL.part, 2.2);
      } else if (t === 'ammeter' || t === 'voltmeter') {
        const c = f.at(mid);
        const mc = t === 'ammeter' ? COL.cur : COL.mint;
        el('circle', { cx: c[0], cy: c[1], r: 16, fill: mix(COL.board, mc, .16), stroke: mc, 'stroke-width': SW(2.6) }, g);
        el('text', { x: c[0], y: c[1] + 6, fill: mc, 'font-size': Math.min(FS(16), 19), 'font-weight': 800, 'text-anchor': 'middle', 'font-family': 'DM Sans' }, g, t === 'ammeter' ? 'A' : 'V');
      } else if (t === 'battery') {
        // a = − (short thick plate), b = + (long thin plate)
        const m = f.at(mid - 4), pl = f.at(mid + 4);
        line(f.at(mid - h), m); line(pl, f.at(mid + h));
        line([m[0] + f.nx * 10, m[1] + f.ny * 10], [m[0] - f.nx * 10, m[1] - f.ny * 10], COL.part, 6);
        line([pl[0] + f.nx * 20, pl[1] + f.ny * 20], [pl[0] - f.nx * 20, pl[1] - f.ny * 20], COL.part, 2.6);
        const s = f.at(mid + 13, p.side === '-' ? -19 : 19);   // on the side the label is not on
        placed.push({ x: s[0] - 7, y: s[1] - 8, w: 14, h: 16 });
        el('text', { x: s[0], y: s[1] + 5, fill: COL.yel, 'font-size': FS(15), 'font-weight': 800, 'text-anchor': 'middle', 'font-family': 'DM Sans' }, g, '+');
      } else if (t === 'switch') {
        const s = f.at(mid - h), e = f.at(mid + h);
        el('circle', { cx: s[0], cy: s[1], r: SW(3.8), fill: COL.part }, g); el('circle', { cx: e[0], cy: e[1], r: SW(3.8), fill: COL.board, stroke: COL.part, 'stroke-width': SW(2) }, g);
        p._lever = el('line', { x1: s[0], y1: s[1], stroke: COL.part, 'stroke-width': SW(3), 'stroke-linecap': 'round' }, g);
        setLever(p, f);
      }
    }
    function setLever(p, f) {
      const h = half(p), s = f.at(f.L / 2 - h);
      const e = p.closed ? f.at(f.L / 2 + h) : f.at(f.L / 2 + h * .75, -h * 1.1);
      p._lever.setAttribute('x2', e[0]); p._lever.setAttribute('y2', e[1]);
    }

    function label(g, p, f) {
      if (!opts.labels || p.label === false || p.type === 'wire') return;
      let s = p.label;
      if (s == null) {
        const n = sub(p.id);
        if (p.type === 'resistor' || p.type === 'rheostat') s = `${n} = ${C.fmt(p.R, 'Ω')}`;
        else if (p.type === 'battery') s = `${C.fmt(p.emf, 'V')}${p.r > 0 ? ' · r = ' + C.fmt(p.r, 'Ω') : ''}`;
        else if (p.type === 'lamp') s = n;
        else if (p.type === 'switch') s = n;
        else return;
      }
      const side = p.side === '-' ? -1 : 1;
      const t = el('text', { class: 'cc-label', fill: COL.wire, 'font-size': FS(14), 'font-weight': 700, 'text-anchor': 'middle', 'font-family': 'DM Sans' }, g, s);
      const gap = p.type === 'battery' ? 22 : p.type === 'lamp' ? 32 : p.type === 'rheostat' ? 24 : 14;
      put(t, f, -side, gap * ts, 16 * ts);
    }
    // centre a text (or chip) beside a part: dir = +1/−1 along the part's normal, clear of it by `gap` px
    function put(t, f, dir, gap, h, along) {
      const w = textW(t), ext = Math.abs(f.nx) * w / 2 + Math.abs(f.ny) * h / 2;
      // try the middle first, then slide along the part (and finally flip sides) until it overlaps nothing placed
      const tries = [0];
      for (let k = 1; k <= 6; k++) tries.push(k * 9 * ts, -k * 9 * ts);
      let q, best = null;
      for (const d of [dir, -dir]) {
        for (const sh of tries) {
          const a = Math.max(-f.L / 2 + 6, Math.min(f.L / 2 - 6, (along || 0) + sh));
          q = f.at(f.L / 2 + a, d * (gap + ext));
          const bx = { x: q[0] - w / 2 - 3, y: q[1] - h / 2 - 2, w: w + 6, h: h + 4 };
          if (!placed.some(o => hit(o, bx)) && !crossesWire(bx)) { best = [q, bx]; break; }
        }
        if (best) break;
      }
      if (!best) {   // no free spot: move further out, and take the spot that covers the least of what is already drawn
        const ov = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
        let bc = Infinity;
        for (const k of [1, 1.7, 2.5]) for (const d of [dir, -dir]) for (const sh of tries) {
          const a = Math.max(-f.L / 2 + 6, Math.min(f.L / 2 - 6, (along || 0) + sh)), qq = f.at(f.L / 2 + a, d * (gap * k + ext)), bx = { x: qq[0] - w / 2 - 3, y: qq[1] - h / 2 - 2, w: w + 6, h: h + 4 };
          const c = placed.reduce((t, o) => t + ov(o, bx), 0) + (crossesWire(bx) ? w * h * .6 : 0) + k * 4;
          if (c < bc) { bc = c; best = [qq, bx]; }
        }
      }
      placed.push(best[1]);
      t.setAttribute('x', best[0][0]); t.setAttribute('y', best[0][1] + 5);
      return [best[0], w];
    }
    const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    // a box sits on a drawn part if any part's centre line passes through it
    function crossesWire(b) {
      return parts.some(p => {
        const f = p._f; if (!f) return false;
        for (let k = 0; k <= 12; k++) { const x = f.x1 + (f.x2 - f.x1) * k / 12, y = f.y1 + (f.y2 - f.y1) * k / 12; if (x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h) return true; }
        return false;
      });
    }
    function textW(t) { try { const w = t.getComputedTextLength(); if (w > 0) return w; } catch (e) {} return t.textContent.length * 8.2 * ts; }

    // ---------- build ----------
    let layer, flowLayer, topLayer, hlLayer, gndLayer, hlIds = [];
    function build() {
      svg.innerHTML = ''; box = null; placed = [];
      const xs = [], ys = [];
      parts.forEach(p => { [p.a, p.b].forEach(q => { xs.push(q[0] * U); ys.push(q[1] * U); }); });
      const pad = opts.pad != null ? opts.pad : 56;
      // opts.box = [x0, y0, w, h] in px: a fixed board (the Circuit Builder) that never resizes
      const [x0, y0, w, hh] = opts.box || [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) - Math.min(...xs) + 2 * pad, Math.max(...ys) - Math.min(...ys) + 2 * pad];
      svg.setAttribute('viewBox', `${x0} ${y0} ${w} ${hh}`);
      const cw = svg.parentNode && svg.parentNode.getBoundingClientRect ? (svg.getBoundingClientRect().width || svg.parentNode.getBoundingClientRect().width || w) : w;
      let mh = parseFloat(getComputedStyle(svg).maxHeight); if (!(mh > 0)) mh = Infinity;
      const scale = Math.min(cw / w, mh / hh);                                            // the board may be capped by height, not width
      ts = Math.max(1, Math.min(2.6, 1.1 / scale));
      svg.classList.add('cc-svg');
      flowLayer = el('g', { class: 'cc-flow' }); layer = el('g', {}); topLayer = el('g', {}); hlLayer = el('g', { class: 'cc-hl' }); gndLayer = el('g', {});
      svg.append(hlLayer, layer, gndLayer, flowLayer, topLayer);
      [hlLayer, gndLayer, flowLayer, topLayer].forEach(g => g.style.pointerEvents = 'none');   // taps always reach the parts (switches)
      flows = [];
      // first pass: every part's body is an obstacle for every label, whichever part comes first
      parts.forEach(p => { p._f = frame(p); if (p.type === 'wire') return; const f = p._f, c = f.at(f.L / 2), r = p.type === 'battery' ? 21 : p.type === 'switch' ? 18 : 17, hl = half(p);
        const ex = Math.abs(f.ux) * hl + Math.abs(f.nx) * r, ey = Math.abs(f.uy) * hl + Math.abs(f.ny) * r; placed.push({ x: c[0] - ex, y: c[1] - ey, w: 2 * ex, h: 2 * ey }); });
      parts.forEach(p => {
        const f = p._f, g = el('g', { class: 'cc-part cc-' + p.type, 'data-id': p.id }, layer);
        p._g = g;
        symbol(g, p, f); label(g, p, f);
        // invisible fat hit area
        const hit = el('line', { x1: f.x1, y1: f.y1, x2: f.x2, y2: f.y2, stroke: 'transparent', 'stroke-width': 26 }, g);
        if (p.type === 'switch' || opts.onPick) {
          g.style.cursor = 'pointer';
          g.addEventListener('click', () => { if (p.type === 'switch' && p.locked !== true) { toggle(p.id); } if (opts.onPick) opts.onPick(p, api); });
        }
        // flow paths: the conducting leads (whole length for wires)
        if (p.type !== 'voltmeter') {
          const h = half(p), segs = p.type === 'wire' ? [[0, f.L]] : [[0, f.L / 2 - h], [f.L / 2 + h, f.L]];
          segs.forEach(([s, e]) => {
            if (e - s < 2) return;
            const A = f.at(s), B = f.at(e);
            const path = el('line', { x1: A[0], y1: A[1], x2: B[0], y2: B[1], stroke: COL.cur, 'stroke-width': SW(5.5), 'stroke-linecap': 'round', 'stroke-dasharray': `0.1 ${SW(17)}`, opacity: 0 }, flowLayer);
            flows.push({ p, path, off: s, I: 0 });
          });
        }
      });
      // junction dots
      const deg = {};
      parts.forEach(p => [p.a, p.b].forEach(q => { const k = C.key(q); deg[k] = (deg[k] || 0) + 1; }));
      Object.entries(deg).forEach(([k, d]) => { if (d >= 3) { const [x, y] = k.split(',').map(Number); el('circle', { cx: x * U, cy: y * U, r: SW(5), fill: COL.wire }, layer); } });
      labelBoxes = placed.slice();
      solve();
      if (!raf && opts.flow !== 'off') raf = requestAnimationFrame(tick);
    }

    // ---------- solve & paint values ----------
    function solve() {
      result = C.solve(parts, opts.ground ? { ground: opts.ground } : undefined);
      topLayer.innerHTML = ''; placed = labelBoxes.slice();
      if (!result.ok) { warn(result.error); return; }
      const Imax = Math.max(1e-9, ...Object.values(result.parts).map(r => Math.abs(r.I)));
      flows.forEach(fl => { fl.I = result.parts[fl.p.id].I; fl.rel = Math.abs(fl.I) / Imax; });
      parts.forEach(p => {
        const r = result.parts[p.id], f = p._f;
        if (p.type === 'lamp') {
          const gl = r.glow;
          p._halo.setAttribute('fill', '#FFF3B0'); p._halo.setAttribute('opacity', (gl * 0.4).toFixed(3)); p._halo.setAttribute('r', (15 + 13 * gl).toFixed(1));
          p._bulb.setAttribute('fill', gl > 0.02 ? mix(COL.board, '#FFF3B0', 0.35 + gl * 0.65) : COL.board); p._rays.setAttribute('opacity', gl > .05 ? Math.min(1, .25 + gl).toFixed(2) : 0);
        }
        if (p.type === 'ammeter' || p.type === 'voltmeter') {
          const v = p.type === 'ammeter' ? C.fmt(r.reading, 'A') : C.fmt(r.reading, 'V');
          chip(f, p.side === '-' ? 1 : -1, 20, v, COL.yel);
        }
        if (p.type === 'battery' && opts.batteryState && r.state === 'charging') chip(f, p.side === '-' ? -1 : 1, 22, 'charging', COL.org);
      });
      (opts.arrows || []).forEach(id => {
        const p = parts.find(q => q.id === id); if (!p) return;
        const r = result.parts[id], f = p._f, I = r.I;
        if (Math.abs(I) < 1e-9) return;
        const dir = I > 0 ? 1 : -1, t = f.L / 2 + (p.type === 'wire' ? 0 : -half(p) - 14) * 1;
        const c = f.at(Math.max(10, Math.min(f.L - 10, t)));
        el('path', { d: 'M-7 -6 L7 0 L-7 6 Z', fill: COL.cur, transform: `translate(${c[0]} ${c[1]}) rotate(${f.ang + (dir < 0 ? 180 : 0)})` }, topLayer);
        // current value sits on the side opposite the part's label
        chip(f, p.side === '-' ? -1 : 1, 16, (p.Iname ? sub(p.Iname) + ' = ' : '') + C.fmt(Math.abs(I), 'A'), COL.cur);
      });
      if (opts.nodeV) {
        // one chip per electrical node: grid points joined by wires (or closed switches / ideal ammeters) share one potential
        const par = {}, find = k => par[k] === k ? k : (par[k] = find(par[k]));
        Object.keys(result.nodes).forEach(k => par[k] = k);
        parts.forEach(p => { if (p.type === 'wire' || (p.type === 'switch' && p.closed) || (p.type === 'ammeter' && !(p.r > 0))) par[find(C.key(p.a))] = find(C.key(p.b)); });
        const named = (opts.points || []).map(q => C.key(q[1]));
        const pick = {};
        Object.keys(result.nodes).forEach(k => { const r = find(k); if (!(r in pick) || named.includes(k)) pick[r] = k; });
        Object.values(pick).forEach(k => {
          const [x, y] = k.split(',').map(Number);
          const off = opts.chipAt && opts.chipAt[k] || [24, -16];
          chip([x * U + off[0], y * U + off[1]], 0, 0, C.fmt(result.nodes[k], 'V'), COL.mint, true);
        });
      }
      if (result.shorted) warn('Short circuit! The battery gives a huge current');
      drawGround(); drawPoints(); drawHL();
      fit();
      if (opts.onChange) opts.onChange(result, api);
    }
    function chip(f, dir, gap, s, col, small, along) {
      const t = el('text', { fill: col, 'font-size': FS(small ? 12 : 14), 'font-weight': 800, 'text-anchor': 'middle', 'font-family': 'DM Sans' }, topLayer, s);
      const hh = (small ? 18 : 22) * ts;
      let q, w;
      if (Array.isArray(f)) { q = f; w = textW(t); t.setAttribute('x', q[0]); t.setAttribute('y', q[1] + 5); }
      else { t.setAttribute('x', 0); [q, w] = put(t, f, dir, gap, hh, along); }
      w += 12 * ts;
      const r = el('rect', { x: q[0] - w / 2, y: q[1] - hh / 2, width: w, height: hh, rx: hh / 2, fill: 'rgba(1,40,78,.94)', stroke: col, 'stroke-opacity': .7, 'stroke-width': 1.5 });
      topLayer.insertBefore(r, t);
    }
    function drawGround() {
      gndLayer.innerHTML = '';
      if (!opts.ground || opts.showGround === false) return;
      const [x, y] = P(opts.ground), L = (a, b, c, d, w) => el('line', { x1: a, y1: b, x2: c, y2: d, stroke: COL.mint, 'stroke-width': w || 3, 'stroke-linecap': 'round' }, gndLayer);
      L(x, y, x, y + 16); L(x - 14, y + 16, x + 14, y + 16); L(x - 9, y + 22, x + 9, y + 22); L(x - 4, y + 28, x + 4, y + 28);
      el('text', { x: x, y: y + 46, fill: COL.mint, 'font-size': FS(12), 'font-weight': 800, 'text-anchor': 'middle', 'font-family': 'DM Sans' }, gndLayer, '0 V');
    }
    function drawPoints() {
      (opts.points || []).forEach(([name, pt, dx, dy]) => {
        const [x, y] = P(pt);
        el('circle', { cx: x, cy: y, r: 6, fill: COL.mint }, gndLayer);
        el('text', { x: x + (dx != null ? dx : -14), y: y + (dy != null ? dy : -12), fill: COL.mint, 'font-size': FS(16), 'font-weight': 800, 'text-anchor': 'middle', 'font-family': 'DM Sans' }, gndLayer, name);
      });
    }
    function drawHL() {
      hlLayer.innerHTML = '';
      hlIds.forEach(id => {
        const p = parts.find(q => q.id === id); if (!p || !p._f) return;
        const f = p._f;
        el('line', { x1: f.x1, y1: f.y1, x2: f.x2, y2: f.y2, stroke: COL.yel, 'stroke-width': 22, 'stroke-linecap': 'round', opacity: .28 }, hlLayer);
      });
    }
    // grow the viewBox so nothing drawn is cut off (never shrink it while the circuit is live, so it doesn't jump)
    let box = null;
    function fit() {
      if (opts.box) return;
      let b; try { b = svg.getBBox(); } catch (e) { return; }
      if (!b || !b.width) return;
      const m = 14, nb = { x: b.x - m, y: b.y - m, r: b.x + b.width + m, btm: b.y + b.height + m };
      box = box ? { x: Math.min(box.x, nb.x), y: Math.min(box.y, nb.y), r: Math.max(box.r, nb.r), btm: Math.max(box.btm, nb.btm) } : nb;
      svg.setAttribute('viewBox', `${box.x} ${box.y} ${box.r - box.x} ${box.btm - box.y}`);
    }
    function warn(s) {
      const vb = svg.viewBox.baseVal;
      el('text', { x: vb.x + vb.width / 2, y: vb.y + 22, fill: COL.org, 'font-size': FS(15), 'font-weight': 800, 'text-anchor': 'middle', 'font-family': 'DM Sans' }, topLayer, s);
    }

    // ---------- current animation ----------
    function tick(t) {
      if (destroyed) return;
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
      const mode = opts.flow;
      if (mode !== 'off' && svg.isConnected) flows.forEach(fl => {
        const on = Math.abs(fl.I) > 1e-7;
        fl.path.setAttribute('opacity', on ? 1 : 0);
        if (!on) return;
        const sign = (fl.I > 0 ? 1 : -1) * (mode === 'electron' ? -1 : 1);
        fl.off -= sign * (14 + 76 * fl.rel) * dt;
        fl.path.setAttribute('stroke-dashoffset', fl.off.toFixed(2));
        fl.path.setAttribute('stroke', mode === 'electron' ? COL.ele : COL.cur);
      });
      raf = requestAnimationFrame(tick);
    }

    // ---------- api ----------
    function set(id, props) { const p = parts.find(q => q.id === id); Object.assign(p, props); if ('R' in props || 'emf' in props || 'r' in props || 'closed' in props) { if (p.type === 'switch') setLever(p, p._f); } rebuildLabel(p); solve(); }
    function rebuildLabel(p) { if (!p._g) return; const old = p._g.querySelector('.cc-label'); if (old) { const bb = old.getBBox(); labelBoxes = labelBoxes.filter(o => !hit(o, { x: bb.x + 2, y: bb.y + 2, w: Math.max(1, bb.width - 4), h: Math.max(1, bb.height - 4) })); old.remove(); } placed = labelBoxes.slice(); label(p._g, p, p._f); labelBoxes = placed.slice(); }
    function toggle(id) { const p = parts.find(q => q.id === id); p.closed = !p.closed; setLever(p, p._f); solve(); }
    function setFlow(m) { opts.flow = m; flows.forEach(fl => fl.path.setAttribute('opacity', 0)); if (m !== 'off' && !raf) raf = requestAnimationFrame(tick); }
    function setOpt(k, v) { opts[k] = v; solve(); }
    function highlight(ids) { hlIds = (ids || []).filter(Boolean); drawHL(); }
    function setGround(pt) { opts.ground = pt; solve(); }
    function destroy() { destroyed = true; cancelAnimationFrame(raf); if (ro) ro.disconnect(); }
    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      let lastW = 0;
      ro = new ResizeObserver(es => { const w = es[0].contentRect.width; if (lastW && Math.abs(w - lastW) / lastW > 0.15) build(); lastW = w; });
      ro.observe(svg);
    }
    const api = { set, toggle, setFlow, setOpt, highlight, setGround, destroy, get result() { return result; }, parts, solve };
    build();
    return api;
  }

  function mix(a, b, t) {
    const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = h(a), B = h(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
  }

  root.ComntCircuit = Object.assign(root.ComntCircuit || {}, { view, COL, sub });
})(window);
