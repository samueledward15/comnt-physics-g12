/* Comnt Field Kit — live magnetic-field boards for Chapter 2. Every number and every line comes from field-engine.js.
 * Needs field-engine.js first and a registry (ch2-data.js) that fills window.FK = { maps: {name: def} }.
 *
 *   <div data-fk="map" data-m="twoSame"></div>   field map (top view: wires ⟂ page; or plane view: wires in the page)
 *   <div data-fk="flux" data-b="0.05" data-a="0.3"></div>     a coil turning in a uniform field: φ = BA cos θ
 *   <div data-fk="fluxmove"></div>                          a coil crossing a field region + live φ–t graph
 *   <div data-fk="oersted"></div>                           Oersted: compass under a wire
 *   <ol class="cl-steps" data-reveal><li data-hl="w1,a">     rings wires / points on the step's map as each line appears
 *
 * Map def (lengths in cm, currents in A):
 *   { view:[x0,y0,x1,y1], sources:[{id,type:'wire',at,I} | {id,type:'line',a,b,I} | {type:'uniform',B:[..]}],
 *     points:{a:[x,y]}, probe:[x,y]|null, graph:true, neutral:'show'|'button'|false, flip:true, drag:'x'|'xy',
 *     sliders:[{id:'w1', min, max, step}], read:(st,F)=>html, tasks:[{t:'…', ok:st=>bool}], hint:'…' }
 * st (passed to read/ok) = { src (in cm), probe, B(p)→[Bx,By,Bz] in T, neutral:[[x,y]..] in cm }. */
(function () {
  'use strict';
  const F = window.ComntField, FK = window.FK || (window.FK = { maps: {} });
  const NS = 'http://www.w3.org/2000/svg', AR = (document.documentElement.lang || 'ar').slice(0, 2) !== 'en';
  // text with "R_g"-style subscripts → real subscripts (tspans); everything else as plain text
  const SUB = /_([A-Za-z0-9]+|\{[^}]+\})/g;
  const el = (tag, attrs, parent, text) => { const e = document.createElementNS(NS, tag); for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (text != null) { text = String(text); if (tag === 'text' && SUB.test(text)) { SUB.lastIndex = 0; let i = 0, m; while ((m = SUB.exec(text))) { if (m.index > i) e.appendChild(document.createTextNode(text.slice(i, m.index))); const t = document.createElementNS(NS, 'tspan'); t.setAttribute('font-size', '72%'); t.setAttribute('dy', '.28em'); t.textContent = m[1].replace(/[{}]/g, ''); e.appendChild(t); const back = document.createElementNS(NS, 'tspan'); back.setAttribute('dy', '-.28em'); back.textContent = '\u200b'; e.appendChild(back); i = m.index + m[0].length; } if (i < text.length) e.appendChild(document.createTextNode(text.slice(i))); } else e.textContent = text; }
    if (parent) parent.appendChild(e); return e; };
  const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const COL = { sky: '#C9E6FF', yel: '#EFD349', cur: '#FF8A7A', mint: '#7FE0A8', org: '#FFA94D', navy: '#013869', dim: 'rgba(201,230,255,.22)', line: 'rgba(201,230,255,.62)' };
  const fmt = F.fmt, W = 420;
  const toM = s => Object.assign({}, s, s.type === 'loop' ? { r: s.r / 100 } : {}, s.at ? { at: [s.at[0] / 100, s.at[1] / 100] } : {}, s.a ? { a: [s.a[0] / 100, s.a[1] / 100], b: [s.b[0] / 100, s.b[1] / 100] } : {});
  const arrowHead = (g, x, y, ang, col, size) => { const s = size || 7, a1 = ang + 2.55, a2 = ang - 2.55; el('path', { d: `M${x + s * Math.cos(a1)} ${y + s * Math.sin(a1)} L${x} ${y} L${x + s * Math.cos(a2)} ${y + s * Math.sin(a2)}`, fill: 'none', stroke: col, 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g); };
  // a small filled arrowhead centred on (x, y) — used on field lines
  const lineArrow = (g, x, y, ang, col, size) => { const s = size || 6.5, c = Math.cos(ang), sn = Math.sin(ang), tx = x + c * s * .6, ty = y + sn * s * .6, bx = x - c * s * .5, by = y - sn * s * .5;
    el('path', { d: `M${tx.toFixed(1)} ${ty.toFixed(1)}L${(bx - sn * s * .62).toFixed(1)} ${(by + c * s * .62).toFixed(1)}L${(x - c * s * .18).toFixed(1)} ${(y - sn * s * .18).toFixed(1)}L${(bx + sn * s * .62).toFixed(1)} ${(by - c * s * .62).toFixed(1)}Z`, fill: col, stroke: 'none' }, g); };

  // ---- field-line geometry: marching-squares segments → joined polylines → smooth paths with evenly spaced arrows ----
  function chain(segs) {   // segs: flat [p, q, p, q, …]; returns [{pts, closed}]
    const key = p => Math.round(p[0] * 4) + ',' + Math.round(p[1] * 4), ends = new Map(), used = new Uint8Array(segs.length / 2), out = [];
    for (let i = 0; i < segs.length; i += 2) [key(segs[i]), key(segs[i + 1])].forEach(k => (ends.get(k) || ends.set(k, []).get(k)).push(i / 2));
    const other = (si, k) => { const a = segs[si * 2], b = segs[si * 2 + 1]; return key(a) === k ? b : a; };
    for (let s0 = 0; s0 < used.length; s0++) {
      if (used[s0]) continue; used[s0] = 1; const pts = [segs[s0 * 2], segs[s0 * 2 + 1]];
      for (const dir of [1, -1]) {   // grow from the tail, then from the head
        for (;;) { const end = dir > 0 ? pts[pts.length - 1] : pts[0], k = key(end), nxt = (ends.get(k) || []).find(j => !used[j]); if (nxt == null) break;
          used[nxt] = 1; const p = other(nxt, k); dir > 0 ? pts.push(p) : pts.unshift(p); }
      }
      const closed = pts.length > 3 && key(pts[0]) === key(pts[pts.length - 1]);
      out.push({ pts: simplify(pts, .6), closed });
    }
    return out;
  }
  function simplify(pts, tol) { if (pts.length < 3) return pts; const o = [pts[0]]; for (let i = 1; i < pts.length - 1; i++) { const a = o[o.length - 1], b = pts[i]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) >= tol * 4) o.push(b); } o.push(pts[pts.length - 1]); return o; }
  function smooth(pts, closed) {   // quadratic curves through the midpoints → no jagged corners
    const f = v => v.toFixed(1); if (pts.length < 3) return pts.length === 2 ? `M${f(pts[0][0])} ${f(pts[0][1])}L${f(pts[1][0])} ${f(pts[1][1])}` : '';
    const P = closed ? pts.slice(0, -1) : pts, n = P.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let d = closed ? `M${f(mid(P[n - 1], P[0])[0])} ${f(mid(P[n - 1], P[0])[1])}` : `M${f(P[0][0])} ${f(P[0][1])}`;
    for (let i = closed ? 0 : 1; i < (closed ? n : n - 1); i++) { const m = mid(P[i], P[(i + 1) % n]); d += `Q${f(P[i][0])} ${f(P[i][1])} ${f(m[0])} ${f(m[1])}`; }
    if (!closed) d += `L${f(P[n - 1][0])} ${f(P[n - 1][1])}`; else d += 'Z';
    return d;
  }
  // arrows along each line: about one per `gap` px, never two closer than gap/2, the direction taken from the field itself
  function lineArrows(g, polys, dirAt, opt) {
    const gap = (opt && opt.gap) || 150, col = (opt && opt.col) || COL.sky, avoid = (opt && opt.avoid) || (() => false), placed = [];
    polys.forEach((pl, idx) => {
      const p = pl.pts, len = []; let L = 0; len.push(0); for (let i = 1; i < p.length; i++) { L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); len.push(L); }
      if (L < 46) return; const n = Math.max(1, Math.round(L / gap));
      for (let k = 0; k < n; k++) {
        let t = (k + .5 + (pl.closed ? (idx % 3) * .17 : 0)) / n % 1 * L, i = len.findIndex(v => v >= t); if (i < 1) i = 1;
        const a = p[i - 1], b = p[i], u = (t - len[i - 1]) / ((len[i] - len[i - 1]) || 1), x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
        if (avoid(x, y) || placed.some(q => Math.hypot(q[0] - x, q[1] - y) < gap * .42)) continue;
        let ang = Math.atan2(b[1] - a[1], b[0] - a[0]); const dv = dirAt(x, y); if (dv && dv[0] * Math.cos(ang) + dv[1] * Math.sin(ang) < 0) ang += Math.PI;
        placed.push([x, y]); lineArrow(g, x, y, ang, col);
      }
    });
  }

  // ---- labels as badges that never sit on each other, on a wire or off the board ----
  const MEAS = document.createElement('canvas').getContext('2d');
  const textW = (t, size) => { MEAS.font = `700 ${size}px "DM Sans", system-ui, sans-serif`; return MEAS.measureText(String(t).replace(/_\{?([A-Za-z0-9]+)\}?/g, (m, a) => a.slice(0, Math.ceil(a.length * .75)))).width; };
  function Labels(W_, H_) {
    const boxes = [];   // {x0,y0,x1,y1}
    const hit = b => b.x0 < 2 || b.y0 < 2 || b.x1 > W_ - 2 || b.y1 > H_ - 2 || boxes.some(o => b.x0 < o.x1 && b.x1 > o.x0 && b.y0 < o.y1 && b.y1 > o.y0);
    return {
      block(x, y, r) { boxes.push({ x0: x - r, y0: y - r, x1: x + r, y1: y + r }); },
      blockBox(x0, y0, x1, y1) { boxes.push({ x0, y0, x1, y1 }); },
      // cands: [[cx, cy], …] centres to try in order; returns the centre used
      put(g, text, col, cands, o) {
        o = o || {}; const size = o.size || 14, w = textW(text, size) + (o.pill === false ? 2 : 12), hh = size + (o.pill === false ? 2 : 8);
        const bx = ([x, y]) => ({ x0: x - w / 2, y0: y - hh / 2, x1: x + w / 2, y1: y + hh / 2 });
        let c = cands.find(q => !hit(bx(q)));
        if (!c) {   // nowhere free: take the spot that covers the least of what is already there
          const cost = q => { const b = bx(q); let a = 0; boxes.forEach(o => { a += Math.max(0, Math.min(b.x1, o.x1) - Math.max(b.x0, o.x0)) * Math.max(0, Math.min(b.y1, o.y1) - Math.max(b.y0, o.y0)); }); if (b.x0 < 2 || b.x1 > W_ - 2 || b.y0 < 2 || b.y1 > H_ - 2) a += 1e5; return a; };
          const more = []; cands.forEach(([x, y]) => [[0, 0], [0, -hh], [0, hh], [-w / 2, 0], [w / 2, 0], [0, -2 * hh], [0, 2 * hh]].forEach(([dx, dy]) => more.push([x + dx, y + dy])));
          c = more.reduce((best, q) => cost(q) < cost(best) ? q : best, more[0]).slice();
        } c = [Math.max(w / 2 + 3, Math.min(W_ - w / 2 - 3, c[0])), Math.max(hh / 2 + 3, Math.min(H_ - hh / 2 - 3, c[1]))];
        boxes.push({ x0: c[0] - w / 2 - 2, y0: c[1] - hh / 2 - 2, x1: c[0] + w / 2 + 2, y1: c[1] + hh / 2 + 2 });
        const gg = el('g', { class: 'fk-badge' }, g);
        if (o.pill !== false) el('rect', { x: (c[0] - w / 2).toFixed(1), y: (c[1] - hh / 2).toFixed(1), width: w.toFixed(1), height: hh, rx: hh / 2, fill: 'rgba(1,40,78,.92)', stroke: col, 'stroke-opacity': .55, 'stroke-width': 1.2 }, gg);
        el('text', { x: c[0].toFixed(1), y: (c[1] + size * .36).toFixed(1), class: 'fk-lab', fill: col, style: `font-size:${size}px` }, gg, text);
        return c;
      },
    };
  }
  const around = (X, Y, r, first) => { const out = [], a0 = first == null ? -Math.PI / 2 : first; for (let k = 0; k < 12; k++) { const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 6; out.push([X + r * Math.cos(a), Y + r * Math.sin(a)]); } for (let k = 0; k < 8; k++) { const a = a0 + k * Math.PI / 4; out.push([X + r * 1.7 * Math.cos(a), Y + r * 1.7 * Math.sin(a)]); } return out; };

  // ============ mounting (when the step is shown, so sizes are real) ============
  const MOUNT = { map: mountMap, flux: mountFlux, fluxmove: mountFluxMove, oersted: mountOersted, coil: mountCoil, ring: mountRing, force: mountForce, torque: mountTorque, meter: mountMeter };
  function mountIn(root) {
    let added = 0;
    root.querySelectorAll('[data-fk]').forEach(n => { if (n._fk) return; const f = MOUNT[n.dataset.fk]; if (f) { n._fk = true; f(n); added++; } });
    if (window.ElecKit) window.ElecKit.mountIn(root);   // full-screen buttons on labs
    if (added) requestAnimationFrame(() => requestAnimationFrame(() => dispatchEvent(new Event('resize'))));
  }
  document.addEventListener('comnt:step', e => { const s = e.detail && e.detail.step && document.getElementById(e.detail.step); if (s) requestAnimationFrame(() => mountIn(s)); });
  window.addEventListener('load', () => document.querySelectorAll('section[data-step]').forEach(s => { if (s.offsetParent) mountIn(s); }));
  new MutationObserver(ms => ms.forEach(m => {
    const li = m.target; if (!li.matches || !li.matches('.cl-steps > li') || li.classList.contains('is-hidden')) return;
    const b = li.closest('section') && li.closest('section').querySelector('[data-fk]');
    if (b && b._view && li.dataset.hl != null) b._view.highlight(li.dataset.hl.split(',').filter(Boolean));
  })).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['class'] });

  // ============ field map ============
  function mountMap(n) {
    const def = FK.maps[n.dataset.m]; if (!def) { n.textContent = 'missing map ' + n.dataset.m; return; }
    n.classList.add('ek-board', 'fk-map');
    const [x0, y0, x1, y1] = def.view, s = W / (x1 - x0), H = Math.round((y1 - y0) * s);
    const sx = x => (x - x0) * s, sy = y => (y1 - y) * s, ux = X => X / s + x0, uy = Y => y1 - Y / s;
    const src = def.sources.map(o => JSON.parse(JSON.stringify(o)));
    const plane = src.some(o => o.type === 'line' || o.type === 'loop');
    let probe = def.probe ? def.probe.slice() : null, hl = [], showN = def.neutral === 'show', done = new Set();
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': def.aria || 'Magnetic field map' }, n);
    const gLines = el('g', {}, svg), gSep = el('g', {}, svg), gObj = el('g', {}, svg), gTop = el('g', {}, svg);
    let gsvg = null; if (def.graph) gsvg = el('svg', { viewBox: `0 0 ${W} 120`, class: 'fk-graph', 'aria-label': 'B along the line through the wires' }, n);
    const bar = h('<div class="ek-bar"></div>'), read = h('<div class="ek-read" hidden></div>');
    const st = () => { const m = src.map(toM); return { src, probe, B: p => F.B(m, [p[0] / 100, p[1] / 100]), neutral: neutralPts(), forces: F.wireForces(m) } };
    let nCache = null;
    const neutralPts = () => nCache || (nCache = F.neutral(src.filter(o => o.type !== 'line' && o.type !== 'loop').map(toM), [x0 / 100, y0 / 100, x1 / 100, y1 / 100]).map(p => [p[0] * 100, p[1] * 100]));

    function draw() {
      nCache = null; [gLines, gSep, gObj, gTop].forEach(g => g.innerHTML = '');
      const m = src.map(toM), Bt = p => F.B(m, [p[0] / 100, p[1] / 100]);
      if (plane) drawSymbols(m); if (!plane || src.some(o => o.type === 'wire')) drawLines(m);
      // objects first (drawn), labels after (placed so none sits on another, on a wire or on an arrow)
      const LB = Labels(W, H), labs = [], wiresP = src.filter(z => z.type === 'wire');
      wiresP.forEach(o => LB.block(sx(o.at[0]), sy(o.at[1]), 15));
      Object.values(def.points || {}).forEach(p => LB.block(sx(p[0]), sy(p[1]), 7));
      if (probe) LB.block(sx(probe[0]), sy(probe[1]), 19);
      src.forEach(o => {
        if (o.type === 'wire') {
          const X = sx(o.at[0]), Y = sy(o.at[1]), g = el('g', { class: 'fk-wire' + (def.flip ? ' is-tap' : '') + (def.drag ? ' is-drag' : '') }, gObj); g._o = o;
          if (hl.includes(o.id)) el('circle', { cx: X, cy: Y, r: 19, fill: 'none', stroke: COL.yel, 'stroke-width': 3 }, g);
          el('circle', { cx: X, cy: Y, r: 15, fill: 'rgba(255,138,122,.16)' }, g);
          el('circle', { cx: X, cy: Y, r: 12, fill: COL.navy, stroke: COL.cur, 'stroke-width': 3 }, g);
          if (o.I > 0) el('circle', { cx: X, cy: Y, r: 3.8, fill: COL.cur }, g);
          else if (o.I < 0) el('path', { d: `M${X - 5.5} ${Y - 5.5}L${X + 5.5} ${Y + 5.5}M${X + 5.5} ${Y - 5.5}L${X - 5.5} ${Y + 5.5}`, stroke: COL.cur, 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
          labs.push({ pr: 2, t: (o.label ? o.label + ' · ' : '') + fmt(Math.abs(o.I)) + ' A', col: COL.yel, c: around(X, Y, 27) });
        } else if (o.type === 'loop') {
          const X = sx(o.at[0]), Y = sy(o.at[1]), R = o.r * s, g = el('g', { class: def.flip ? 'fk-wire is-tap' : '' }, gObj); g._o = o;
          if (hl.includes(o.id)) el('circle', { cx: X, cy: Y, r: R, fill: 'none', stroke: COL.yel, 'stroke-width': 10, 'stroke-opacity': .45 }, g);
          el('circle', { cx: X, cy: Y, r: R, fill: 'none', stroke: COL.cur, 'stroke-width': 4 }, g);
          for (const t of [0, 1, 2, 3].map(k => k * Math.PI / 2 + Math.PI / 4)) { const px = X + R * Math.cos(t), py = Y - R * Math.sin(t), dir = o.I > 0 ? 1 : -1; arrowHead(g, px, py, Math.atan2(-Math.cos(t) * dir, -Math.sin(t) * dir), COL.cur, 9); }
          const lt = (o.N && o.N !== 1 ? o.N + ' × ' : '') + fmt(Math.abs(o.I)) + ' A';
          labs.push({ pr: 2, t: (o.label ? o.label + ' · ' : '') + lt, col: COL.yel, c: [[X + R * .72 + 30, Y + R * .72 + 14], [X - R * .72 - 30, Y + R * .72 + 14], [X, Y + R + 16], [X, Y - R - 16]] });
        } else if (o.type === 'line') {
          const ax = sx(o.a[0]), ay = sy(o.a[1]), bx = sx(o.b[0]), by = sy(o.b[1]);
          if (hl.includes(o.id)) el('line', { x1: ax, y1: ay, x2: bx, y2: by, stroke: COL.yel, 'stroke-width': 10, 'stroke-opacity': .45 }, gObj);
          el('line', { x1: ax, y1: ay, x2: bx, y2: by, stroke: COL.cur, 'stroke-width': 4, 'stroke-linecap': 'round' }, gObj);
          const ang = Math.atan2(by - ay, bx - ax), L = Math.hypot(bx - ax, by - ay), t = o.arrowAt || .5, mx = ax + (bx - ax) * t, my = ay + (by - ay) * t;
          for (const k of [-.32, .32]) { const px = mx + Math.cos(ang) * L * k * .5, py = my + Math.sin(ang) * L * k * .5; el('path', { d: `M${px - 9 * Math.cos(ang - .5)} ${py - 9 * Math.sin(ang - .5)}L${px} ${py}L${px - 9 * Math.cos(ang + .5)} ${py - 9 * Math.sin(ang + .5)}`, fill: 'none', stroke: COL.cur, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gObj); }
          for (let q = 0; q <= 1.0001; q += 1 / 12) LB.block(ax + (bx - ax) * q, ay + (by - ay) * q, 5);
          const nx_ = -Math.sin(ang), ny_ = Math.cos(ang), c0 = o.labelAt ? [[sx(o.labelAt[0]) + 24, sy(o.labelAt[1]) - 4]] : [];
          labs.push({ pr: 2, t: (o.label ? o.label + ' · ' : '') + fmt(Math.abs(o.I)) + ' A', col: COL.yel, c: c0.concat([[mx + nx_ * 24, my + ny_ * 24], [mx - nx_ * 24, my - ny_ * 24], [mx + nx_ * 24 + Math.cos(ang) * 50, my + ny_ * 24 + Math.sin(ang) * 50], [mx - nx_ * 24 - Math.cos(ang) * 50, my - ny_ * 24 - Math.sin(ang) * 50]]) });
        }
      });
      if (def.forces) {   // force per metre on each wire ⟂ page from everything else (mint arrows, length ∝ |F|)
        const fs = F.wireForces(m), mx = Math.max(...fs.map(q => Math.hypot(q.f[0], q.f[1]))) || 1;
        fs.forEach((q, i) => { const o = wiresP[i], f = Math.hypot(q.f[0], q.f[1]); if (f < mx * 1e-6) return;
          const X = sx(o.at[0]), Y = sy(o.at[1]), ux_ = q.f[0] / f, uy_ = -q.f[1] / f, L = 20 + 34 * f / mx, x2 = X + ux_ * (14 + L), y2 = Y + uy_ * (14 + L);
          el('line', { x1: X + ux_ * 15, y1: Y + uy_ * 15, x2: x2 - ux_ * 4, y2: y2 - uy_ * 4, stroke: COL.mint, 'stroke-width': 4, 'stroke-linecap': 'round' }, gTop); lineArrow(gTop, x2, y2, Math.atan2(uy_, ux_), COL.mint, 13);
          for (let k = 15; k <= 14 + L + 4; k += 6) LB.block(X + ux_ * k, Y + uy_ * k, 5);
          if (def.forces === 'label') { const px = -uy_, py = ux_, tip = [x2 + ux_ * 6, y2 + uy_ * 6];
            const ln = o.label || '', sub = /^I[₀-₉]+$/.test(ln) ? ln.slice(1) : ''; labs.push({ pr: 1, t: (sub ? 'F' + sub + ' = ' : ln ? 'F_{' + ln + '} = ' : '') + fmt(f) + ' N/m', col: COL.mint, size: 13, c: [[(X + x2) / 2 + px * 20, (Y + y2) / 2 + py * 20], [(X + x2) / 2 - px * 20, (Y + y2) / 2 - py * 20], [tip[0] + ux_ * 34, tip[1] + uy_ * 12], [X + px * 30, Y + py * 30], [X - px * 30, Y - py * 30]].concat(around(X, Y, 44, Math.atan2(py, px))) }); } });
      }
      const ext = src.find(o => o.type === 'uniform' && o.show !== false);
      if (ext) { const t = (ext.name || 'B ext') + ' = ' + fmt(F.mag(ext.B)) + ' T ' + (ext.B[2] > 0 ? '⊙' : ext.B[2] < 0 ? '⊗' : ''); const w = textW(t, 13) + 12; LB.put(gTop, t, COL.sky, [[w / 2 + 5, H - 14], [W - w / 2 - 5, H - 14], [w / 2 + 5, 14]], { size: 13 }); }
      // named points
      Object.entries(def.points || {}).forEach(([k, p]) => {
        const X = sx(p[0]), Y = sy(p[1]), on = hl.includes(k);
        if (on) el('circle', { cx: X, cy: Y, r: 11, fill: 'none', stroke: COL.yel, 'stroke-width': 2.5 }, gTop);
        el('circle', { cx: X, cy: Y, r: 5, fill: on ? COL.yel : COL.mint, stroke: COL.navy, 'stroke-width': 1.5 }, gTop);
        labs.push({ pr: 3, t: k, col: on ? COL.yel : COL.mint, pill: false, size: 14, c: around(X, Y, 14, -Math.PI / 4) });
      });
      // neutral points
      if (showN && !plane) neutralPts().forEach(p => { const X = sx(p[0]), Y = sy(p[1]); el('circle', { cx: X, cy: Y, r: 9, fill: 'none', stroke: COL.mint, 'stroke-width': 3, 'stroke-dasharray': '3 3' }, gTop); LB.block(X, Y, 10); labs.push({ pr: 3, t: 'B = 0', col: COL.mint, size: 13, c: around(X, Y, 26, Math.PI / 2) }); });
      labs.sort((a, b) => a.pr - b.pr).forEach(q => LB.put(gTop, q.t, q.col, q.c, { size: q.size, pill: q.pill }));
      // probe (a compass you can drag)
      if (probe) {
        const X = sx(probe[0]), Y = sy(probe[1]), b = Bt(probe), g = el('g', { class: 'fk-probe' }, gTop);
        el('circle', { cx: X, cy: Y, r: 17, fill: 'rgba(1,56,105,.85)', stroke: COL.sky, 'stroke-width': 2 }, g);
        const bxy = Math.hypot(b[0], b[1]);
        if (bxy > 1e-12 && (!plane || src.some(o => o.type === 'wire'))) { const a = Math.atan2(-b[1], b[0]); el('path', { d: `M${X - 12 * Math.cos(a)} ${Y - 12 * Math.sin(a)}L${X + 3 * Math.sin(a)} ${Y - 3 * Math.cos(a)}L${X + 12 * Math.cos(a)} ${Y + 12 * Math.sin(a)}L${X - 3 * Math.sin(a)} ${Y + 3 * Math.cos(a)}Z`, fill: COL.sky }, g); el('path', { d: `M${X + 3 * Math.sin(a)} ${Y - 3 * Math.cos(a)}L${X + 12 * Math.cos(a)} ${Y + 12 * Math.sin(a)}L${X - 3 * Math.sin(a)} ${Y + 3 * Math.cos(a)}Z`, fill: '#D82B35' }, g); }
        if (plane && Math.abs(b[2]) > 1e-12) sym(g, X + (bxy > 1e-12 ? 24 : 0), Y, b[2] > 0, 8, COL.yel);
        if (F.mag(b) < 1e-12) el('circle', { cx: X, cy: Y, r: 4, fill: COL.mint }, g);
      }
      if (gsvg) drawGraph(Bt);
      const S = st();
      if (def.read) { read.hidden = false; read.innerHTML = def.read(S, F); }
      if (def.tasks) def.tasks.forEach((t, i) => { if (!done.has(i) && t.ok(S)) done.add(i); });
      if (taskList) taskList.querySelectorAll('li').forEach((li, i) => li.classList.toggle('is-done', done.has(i)));
      if (def.ok) read.classList.toggle('is-ok', !!def.ok(S));
    }
    // field lines = level lines of Az (marching squares). Equal steps of Az → line density ∝ B.
    function drawLines(m) {
      const cell = 4, nx = Math.ceil(W / cell), ny = Math.ceil(H / cell), A = [], wires = m.filter(o => o.type === 'wire');
      for (let j = 0; j <= ny; j++) { const r = []; for (let i = 0; i <= nx; i++) r.push(F.Az(m, [ux(i * cell) / 100, uy(j * cell) / 100])); A.push(r); }
      const Imax = Math.max(0, ...wires.map(o => Math.abs(o.I))), uni = m.find(o => o.type === 'uniform');
      let dA = Imax ? F.MU0 * Imax / (2 * Math.PI) * (def.density || .3) : uni ? F.mag(uni.B) * (y1 - y0) / 100 / 9 : 0; if (!dA) return;
      const near = (X, Y) => wires.some(o => Math.hypot(X - sx(o.at[0] * 100), Y - sy(o.at[1] * 100)) < 16);
      const levels = new Map(), Bt = (X, Y) => F.B(m, [ux(X) / 100, uy(Y) / 100]);
      const seg = (lv, p, q) => { (levels.get(lv) || levels.set(lv, []).get(lv)).push(p, q); };
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const X = i * cell, Y = j * cell; if (near(X + cell / 2, Y + cell / 2)) continue;
        const v = [A[j][i], A[j][i + 1], A[j + 1][i + 1], A[j + 1][i]], lo = Math.min(...v), hi = Math.max(...v);
        for (let k = Math.ceil(lo / dA - .5); k + .5 <= hi / dA; k++) {
          const L = (k + .5) * dA, P = [], C = [[X, Y], [X + cell, Y], [X + cell, Y + cell], [X, Y + cell]];
          for (let e = 0; e < 4; e++) { const a = v[e], b = v[(e + 1) % 4]; if ((a - L) * (b - L) < 0) { const t = (L - a) / (b - a); P.push([C[e][0] + (C[(e + 1) % 4][0] - C[e][0]) * t, C[e][1] + (C[(e + 1) % 4][1] - C[e][1]) * t]); } }
          if (P.length >= 2) { seg(k, P[0], P[1]); if (P.length === 4) seg(k, P[2], P[3]); }
        }
      }
      const polys = []; levels.forEach(pts => polys.push(...chain(pts)));
      let d = ''; polys.forEach(pl => { d += smooth(pl.pts, pl.closed); });
      el('path', { d, fill: 'none', stroke: COL.line, 'stroke-width': 1.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gLines);
      lineArrows(gLines, polys, (X, Y) => { const b = Bt(X, Y); return [b[0], -b[1]]; }, { gap: 140, avoid: (X, Y) => wires.some(o => Math.hypot(X - sx(o.at[0] * 100), Y - sy(o.at[1] * 100)) < 30) });
      // separatrix through each neutral point (the "×" shape where the fields cancel)
      if (showN) neutralPts().forEach(p => {
        const L = F.Az(m, [p[0] / 100, p[1] / 100]); let d = '';
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
          const X = i * cell, Y = j * cell; if (near(X + 2, Y + 2)) continue;
          const v = [A[j][i], A[j][i + 1], A[j + 1][i + 1], A[j + 1][i]], C = [[X, Y], [X + cell, Y], [X + cell, Y + cell], [X, Y + cell]], P = [];
          for (let e = 0; e < 4; e++) { const a = v[e], b = v[(e + 1) % 4]; if ((a - L) * (b - L) < 0) { const t = (L - a) / (b - a); P.push([C[e][0] + (C[(e + 1) % 4][0] - C[e][0]) * t, C[e][1] + (C[(e + 1) % 4][1] - C[e][1]) * t]); } }
          if (P.length >= 2) d += `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}L${P[1][0].toFixed(1)} ${P[1][1].toFixed(1)}`;
        }
        el('path', { d, fill: 'none', stroke: COL.mint, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, gSep);
      });
    }
    // plane view: the field is ⊙ / ⊗ everywhere; symbol size grows with |B|
    function drawSymbols(m) {
      const step = 30, vals = [];
      for (let Y = step / 2; Y < H; Y += step) for (let X = step / 2; X < W; X += step) vals.push([X, Y, F.B(m, [ux(X) / 100, uy(Y) / 100])[2]]);
      const ref = vals.map(v => Math.abs(v[2])).sort((a, b) => a - b)[Math.floor(vals.length * .5)] || 1;
      vals.forEach(([X, Y, bz]) => { if (src.some(o => o.type === 'line' && segDist(X, Y, o) < 9) || src.some(o => o.type === 'wire' && Math.hypot(X - sx(o.at[0]), Y - sy(o.at[1])) < 20) || src.some(o => o.type === 'loop' && Math.abs(Math.hypot(X - sx(o.at[0]), Y - sy(o.at[1])) - o.r * s) < 9)) return; const r = Math.max(2.2, Math.min(9, 5 * Math.sqrt(Math.abs(bz) / ref))); if (Math.abs(bz) < ref * 1e-3) el('circle', { cx: X, cy: Y, r: 2, fill: COL.mint }, gLines); else sym(gLines, X, Y, bz > 0, r, COL.line); });
      // B = 0 line
      const cell = 5, nx = Math.ceil(W / cell), ny = Math.ceil(H / cell), V = []; let d = '';
      for (let j = 0; j <= ny; j++) { const r = []; for (let i = 0; i <= nx; i++) r.push(F.B(m, [ux(i * cell) / 100, uy(j * cell) / 100])[2]); V.push(r); }
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const v = [V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i]], X = i * cell, Y = j * cell, C = [[X, Y], [X + cell, Y], [X + cell, Y + cell], [X, Y + cell]], P = [];
        if (v.some(x => Math.abs(x) > ref * 40)) continue;   // the sign flip across a wire is not a neutral line
        for (let e = 0; e < 4; e++) { const a = v[e], b = v[(e + 1) % 4]; if (a * b < 0) { const t = a / (a - b); P.push([C[e][0] + (C[(e + 1) % 4][0] - C[e][0]) * t, C[e][1] + (C[(e + 1) % 4][1] - C[e][1]) * t]); } }
        if (P.length >= 2 && src.every(o => o.type !== 'line' || segDist(P[0][0], P[0][1], o) > 6)) d += `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}L${P[1][0].toFixed(1)} ${P[1][1].toFixed(1)}`;
      }
      if (d && showN) el('path', { d, fill: 'none', stroke: COL.mint, 'stroke-width': 3, 'stroke-dasharray': '6 5' }, gSep);
    }
    const segDist = (X, Y, o) => { const ax = sx(o.a[0]), ay = sy(o.a[1]), bx = sx(o.b[0]), by = sy(o.b[1]), L = Math.hypot(bx - ax, by - ay); return Math.abs((bx - ax) * (Y - ay) - (by - ay) * (X - ax)) / L; };
    function sym(g, X, Y, out, r, col) { el('circle', { cx: X, cy: Y, r, fill: 'none', stroke: col, 'stroke-width': 1.6 }, g); if (out) el('circle', { cx: X, cy: Y, r: Math.max(1.4, r * .28), fill: col }, g); else { const k = r * .62; el('path', { d: `M${X - k} ${Y - k}L${X + k} ${Y + k}M${X + k} ${Y - k}L${X - k} ${Y + k}`, stroke: col, 'stroke-width': 1.6 }, g); } }
    // B along the line y = 0 (the line through the wires): + up / out, − down / in
    function drawGraph(Bt) {
      gsvg.innerHTML = ''; const comp = plane ? 2 : 1, xs = [], ys = [];
      for (let X = 0; X <= W; X += 2) { xs.push(X); ys.push(Bt([ux(X), 0])[comp]); }
      const sorted = ys.map(Math.abs).sort((a, b) => a - b), cap = (sorted[Math.floor(sorted.length * .55)] || 1) * 3, mid = 62, k = 50 / cap;
      el('rect', { x: 0, y: 4, width: W, height: 112, rx: 8, fill: 'rgba(201,230,255,.035)' }, gsvg); el('line', { x1: 0, y1: mid, x2: W, y2: mid, stroke: COL.sky, 'stroke-width': 2, opacity: .7 }, gsvg); el('text', { x: W - 6, y: mid - 6, class: 'fk-lab fk-lab--s', fill: COL.sky, 'text-anchor': 'end' }, gsvg, 'x');
      el('text', { x: 6, y: 14, class: 'fk-lab fk-lab--s', fill: COL.sky, 'text-anchor': 'start' }, gsvg, plane ? 'B on the dashed line   + ⊙ / − ⊗' : 'B on the line through the wires   + ↑ / − ↓');
      let d = '', pen = false;
      xs.forEach((X, i) => { const v = ys[i]; if (!isFinite(v) || Math.abs(v) > cap * 1.15) { pen = false; return; } d += (pen ? 'L' : 'M') + X + ' ' + (mid - v * k).toFixed(1); pen = true; });
      el('path', { d, fill: 'none', stroke: COL.yel, 'stroke-width': 3.2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, gsvg);
      for (let i = 1; i < ys.length; i++) if (ys[i - 1] * ys[i] < 0 && Math.abs(ys[i - 1]) < cap && Math.abs(ys[i]) < cap) el('circle', { cx: xs[i], cy: mid, r: 6.5, fill: COL.mint, stroke: COL.navy, 'stroke-width': 2.5 }, gsvg);
      src.forEach(o => { const X = o.type === 'wire' ? (Math.abs(o.at[1]) < 1e-9 ? sx(o.at[0]) : null) : (o.type === 'line' && o.a[0] === o.b[0] ? sx(o.a[0]) : null); if (X != null) el('line', { x1: X, y1: 8, x2: X, y2: 116, stroke: COL.cur, 'stroke-width': 1.5, 'stroke-dasharray': '3 4' }, gsvg); });
      if (probe && Math.abs(probe[1]) < 1e-9) el('line', { x1: sx(probe[0]), y1: 8, x2: sx(probe[0]), y2: 116, stroke: COL.sky, 'stroke-width': 1.5 }, gsvg);
    }

    // ---- interaction: drag the probe / wires, tap a wire to flip its current ----
    let drag = null, moved = false;
    const pt = e => { const r = svg.getBoundingClientRect(); return [ (e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height ]; };
    svg.addEventListener('pointerdown', e => {
      const [X, Y] = pt(e); moved = false;
      if (probe && Math.hypot(X - sx(probe[0]), Y - sy(probe[1])) < 26) drag = { probe: true };
      else { const o = src.find(o => o.type === 'wire' && Math.hypot(X - sx(o.at[0]), Y - sy(o.at[1])) < 22); if (o) drag = { o }; }
      if (drag) { svg.setPointerCapture(e.pointerId); e.preventDefault(); }
    });
    svg.addEventListener('pointermove', e => {
      if (!drag) return; const [X, Y] = pt(e); moved = true; const snap = v => Math.round(v * 2) / 2;
      let x = Math.max(x0, Math.min(x1, snap(ux(X)))), y = Math.max(y0, Math.min(y1, snap(uy(Y))));
      if (drag.probe) { if (def.probeAxis) y = probe[1]; probe = [x, y]; draw(); }
      else if (def.drag) { if (def.drag === 'x') y = drag.o.at[1]; drag.o.at = [x, y]; draw(); }
    });
    svg.addEventListener('pointerup', e => {
      if (drag && drag.o && !moved && def.flip) { drag.o.I = -drag.o.I; draw(); }
      else if (!drag && def.flip) { const [X, Y] = pt(e); const o = src.find(o => (o.type === 'line' && segDist(X, Y, o) < 14) || (o.type === 'loop' && Math.abs(Math.hypot(X - sx(o.at[0]), Y - sy(o.at[1])) - o.r * s) < 14)); if (o) { o.I = -o.I; draw(); } }
      drag = null; });

    // ---- controls ----
    (def.sliders || []).forEach(c => {
      const o = src.find(x => x.id === c.id), lab = h(`<label class="ek-slider"><span>${c.label || 'I'}</span><input type="range" min="${c.min}" max="${c.max}" step="${c.step || 1}" value="${Math.abs(o.I)}"><b></b></label>`);
      const inp = lab.querySelector('input'), out = lab.querySelector('b'), set = () => { o.I = Math.sign(o.I || 1) * +inp.value; out.textContent = inp.value + ' A'; draw(); };
      inp.addEventListener('input', set); out.textContent = inp.value + ' A'; n.appendChild(lab);
    });
    if (def.neutral === 'button') { const b = h(`<button class="ek-pill ek-pill--y" aria-pressed="false">Show B = 0</button>`); b.onclick = () => { showN = !showN; b.setAttribute('aria-pressed', showN); draw(); }; bar.appendChild(b); }
    if (bar.children.length) n.appendChild(bar);
    let taskList = null;
    if (def.tasks) { taskList = h(`<ol class="fk-tasks">${def.tasks.map(t => `<li>${t.t}</li>`).join('')}</ol>`); n.appendChild(taskList); }
    n.appendChild(read);
    if (def.hint) n.appendChild(h(`<p class="ek-hint">${def.hint}</p>`));
    n._view = { highlight: ids => { hl = ids; draw(); }, state: st };
    draw();
  }

  // ============ flux through a turning coil (top view) ============
  function mountFlux(n) {
    n.classList.add('ek-board');
    const Bv = +(n.dataset.b || 0.05), A = +(n.dataset.a || 0.3), H = 230, cx = 210, cy = 115, L = 170, NL = 13;
    let th = +(n.dataset.theta || 0), plane = false;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'A coil turning in a uniform magnetic field' }, n);
    const lab = h(`<label class="ek-slider"><span>θ</span><input type="range" min="0" max="90" step="5" value="${th}"><b></b></label>`), inp = lab.querySelector('input'), out = lab.querySelector('b');
    const bar = h(`<div class="ek-bar"><button class="ek-pill ek-pill--y" aria-pressed="false">Show the angle with the coil's plane</button></div>`);
    const read = h('<div class="ek-read"></div>');
    n.append(lab, bar, read, h(`<p class="ek-hint">حرّك θ: الخطوط اللي بتعدّي جوه الملف <b>بالأصفر</b>. كل ما تقلّ، يقلّ الفيض.</p>`));
    function draw() {
      svg.innerHTML = ''; const t = th * Math.PI / 180, half = L / 2 * Math.cos(t);
      for (let i = 0; i < NL; i++) { const y = 14 + i * (H - 28) / (NL - 1), inC = Math.abs(y - cy) <= half + .5;
        el('line', { x1: 8, y1: y, x2: W - 12, y2: y, stroke: inC ? COL.yel : COL.dim, 'stroke-width': inC ? 2.4 : 1.6 }, svg); arrowHead(svg, W - 12, y, 0, inC ? COL.yel : COL.dim, 6); }
      const dx = -Math.sin(t) * L / 2, dy = -Math.cos(t) * L / 2;   // coil seen edge-on
      el('line', { x1: cx + dx, y1: cy + dy, x2: cx - dx, y2: cy - dy, stroke: COL.cur, 'stroke-width': 7, 'stroke-linecap': 'round' }, svg);
      const nx = Math.cos(t) * 70, ny = -Math.sin(t) * 70;
      el('line', { x1: cx, y1: cy, x2: cx + nx, y2: cy + ny, stroke: COL.mint, 'stroke-width': 3 }, svg); arrowHead(svg, cx + nx, cy + ny, Math.atan2(ny, nx), COL.mint, 8);
      el('text', { x: cx + nx + 8, y: cy + ny - 6, class: 'fk-lab', fill: COL.mint, 'text-anchor': 'start' }, svg, 'normal');
      if (th > 0 && !plane) { const r = 34; el('path', { d: `M${cx + r} ${cy}A${r} ${r} 0 0 0 ${cx + r * Math.cos(t)} ${cy - r * Math.sin(t)}`, fill: 'none', stroke: COL.yel, 'stroke-width': 2 }, svg); el('text', { x: cx + 44 * Math.cos(t / 2), y: cy - 44 * Math.sin(t / 2) + 5, class: 'fk-lab', fill: COL.yel }, svg, 'θ'); }
      if (plane && th < 90) { const r = 30, a0 = Math.PI / 2 + t; el('path', { d: `M${cx + r} ${cy}A${r} ${r} 0 0 1 ${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)}`, fill: 'none', stroke: COL.org, 'stroke-width': 2.4 }, svg); el('text', { x: cx + 46 * Math.cos(a0 / 2), y: cy + 46 * Math.sin(a0 / 2) + 5, class: 'fk-lab', fill: COL.org }, svg, (90 - th) + '°'); }
      el('rect', { x: 6, y: H - 26, width: 150, height: 21, rx: 6, fill: COL.navy, stroke: COL.dim }, svg); el('text', { x: 14, y: H - 11, class: 'fk-lab fk-lab--s', fill: COL.sky, 'text-anchor': 'start' }, svg, `B = ${Bv} T · A = ${A} m²`);
      out.textContent = th + '°';
      const phi = F.flux(Bv, A, th);
      read.innerHTML = `φ = BA cos θ = ${Bv} × ${A} × cos ${th}° = <b>${fmt(Math.abs(phi) < 1e-12 ? 0 : phi)} Wb</b>` + (plane ? `<br><span style="color:${COL.org}">angle with the plane = ${90 - th}° → φ = BA sin ${90 - th}°</span>` : '');
      read.classList.toggle('is-ok', th === 0);
    }
    inp.addEventListener('input', () => { th = +inp.value; draw(); });
    bar.querySelector('button').onclick = e => { plane = !plane; e.target.setAttribute('aria-pressed', plane); draw(); };
    draw();
  }

  // ============ a coil crossing a field region + φ–t graph ============
  function mountFluxMove(n) {
    n.classList.add('ek-board');
    const H = 170, GH = 110, a = 150, b = 290, R = 34, cy = 85;   // field region a..b (4R wide), coil radius / half side R
    let shape = n.dataset.shape || 'circle', x = 40, timer = null;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'A coil moving through a magnetic field region' }, n);
    const gsv = el('svg', { viewBox: `0 0 ${W} ${GH}`, class: 'fk-graph', 'aria-label': 'flux against time' }, n);
    const bar = h(`<div class="ek-bar"><button class="ek-pill" data-s="circle">Circle</button><button class="ek-pill" data-s="square">Square</button><button class="ek-pill ek-pill--y" data-play>▶ Move</button></div>`);
    n.append(bar, h(`<p class="ek-hint">دوس <bdi>Move</bdi> وبص على رسمة الفيض: داخل، جوّه خالص، خارج.</p>`));
    const area = cx => { if (shape === 'square') return Math.max(0, Math.min(cx + R, b) - Math.max(cx - R, a)) * 2 * R;
      const left = u => { const hh = Math.max(-R, Math.min(R, u - cx)); return R * R * (Math.PI - Math.acos(hh / R)) + hh * Math.sqrt(R * R - hh * hh); }; return left(b) - left(a); };
    const maxA = () => shape === 'square' ? 4 * R * R : Math.PI * R * R;
    function draw() {
      svg.innerHTML = ''; gsv.innerHTML = '';
      el('rect', { x: a, y: 10, width: b - a, height: H - 20, fill: 'rgba(201,230,255,.07)', stroke: COL.sky, 'stroke-dasharray': '5 4', 'stroke-width': 1.5 }, svg);
      for (let X = a + 14; X < b; X += 28) for (let Y = 24; Y < H - 10; Y += 28) el('path', { d: `M${X - 4} ${Y - 4}L${X + 4} ${Y + 4}M${X + 4} ${Y - 4}L${X - 4} ${Y + 4}`, stroke: COL.line, 'stroke-width': 1.6 }, svg);
      el('text', { x: (a + b) / 2, y: H - 2, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, 'B ⊗ (uniform)');
      if (shape === 'circle') el('circle', { cx: x, cy, r: R, fill: 'rgba(239,211,73,.18)', stroke: COL.cur, 'stroke-width': 4 }, svg);
      else el('rect', { x: x - R, y: cy - R, width: 2 * R, height: 2 * R, fill: 'rgba(239,211,73,.18)', stroke: COL.cur, 'stroke-width': 4 }, svg);
      arrowHead(svg, x + R + 18, cy, 0, COL.sky, 7); el('line', { x1: x + R + 4, y1: cy, x2: x + R + 18, y2: cy, stroke: COL.sky, 'stroke-width': 2.4 }, svg);
      // graph: whole path dim, travelled part yellow
      const X0 = 20, X1 = 400, gx = cx => X0 + (cx - 40) / (380 - 40) * (X1 - X0), gy = A => GH - 16 - A / maxA() * (GH - 34);
      el('rect', { x: X0, y: 8, width: X1 - X0, height: GH - 24, fill: 'rgba(201,230,255,.035)' }, gsv); el('line', { x1: X0, y1: GH - 16, x2: X1 + 8, y2: GH - 16, stroke: COL.sky, 'stroke-width': 2.4 }, gsv); el('line', { x1: X0, y1: GH - 16, x2: X0, y2: 6, stroke: COL.sky, 'stroke-width': 2.4 }, gsv);
      el('text', { x: X0 + 6, y: 16, class: 'fk-lab fk-lab--s', fill: COL.sky, 'text-anchor': 'start' }, gsv, 'φ_m'); el('text', { x: X1 + 4, y: GH - 2, class: 'fk-lab fk-lab--s', fill: COL.sky }, gsv, 't');
      let dAll = '', dNow = ''; for (let c = 40; c <= 380; c += 2) { const s = `${c === 40 ? 'M' : 'L'}${gx(c).toFixed(1)} ${gy(area(c)).toFixed(1)}`; dAll += s; if (c <= x) dNow += s; }
      el('path', { d: dAll, fill: 'none', stroke: 'rgba(201,230,255,.35)', 'stroke-width': 2.4, 'stroke-dasharray': '5 5' }, gsv); el('path', { d: dNow, fill: 'none', stroke: COL.yel, 'stroke-width': 3.4, 'stroke-linecap': 'round' }, gsv);
      el('circle', { cx: gx(x), cy: gy(area(x)), r: 6.5, fill: COL.yel, stroke: COL.navy, 'stroke-width': 2.5 }, gsv);
      bar.querySelectorAll('[data-s]').forEach(z => z.setAttribute('aria-pressed', z.dataset.s === shape));
    }
    bar.addEventListener('click', e => { const z = e.target.closest('button'); if (!z) return;
      if (z.dataset.s) { shape = z.dataset.s; x = 40; draw(); return; }
      clearInterval(timer); x = 40; timer = setInterval(() => { x += 3; if (x >= 380) { x = 380; clearInterval(timer); } draw(); }, 30); });
    draw();
  }

  // ============ Oersted: compass under a wire (top view, north = up) ============
  function mountOersted(n) {
    n.classList.add('ek-board');
    const H = 230, cx = 210, cy = 120, BE = 3e-5, d = 0.03;   // Earth's horizontal field ≈ 3 × 10⁻⁵ T, wire 3 cm above the needle
    let on = false, I = 5, north = true, below = true;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'A compass under a current-carrying wire' }, n);
    const bar = h(`<div class="ek-bar"><button class="ek-pill ek-pill--y" data-k="on" aria-pressed="false">Switch ON</button><button class="ek-pill" data-k="dir">Reverse I</button><button class="ek-pill" data-k="pos">Compass ${'above'} the wire</button></div>`);
    const lab = h(`<label class="ek-slider"><span>I</span><input type="range" min="1" max="20" value="${I}"><b></b></label>`), inp = lab.querySelector('input'), out = lab.querySelector('b');
    const read = h('<div class="ek-read"></div>');
    n.append(bar, lab, read);
    function draw() {
      svg.innerHTML = '';
      el('circle', { cx, cy, r: 70, fill: '#022C52', stroke: COL.sky, 'stroke-width': 3 }, svg);
      [['N', 0, -84], ['S', 0, 94], ['E', 90, 5], ['W', -90, 5]].forEach(([t, X, Y]) => el('text', { x: cx + X, y: cy + Y, class: 'fk-lab', fill: COL.sky }, svg, t));
      const Bw = on ? F.wireB(I, d) : 0, sgn = (north ? 1 : -1) * (below ? -1 : 1);   // current north, needle below → wire field points west
      const ang = Math.atan2(sgn * Bw, BE), s = Math.sin(ang), c = Math.cos(ang);
      el('path', { d: `M${cx} ${cy}L${cx + 6 * c} ${cy + 6 * s}L${cx + 58 * s} ${cy - 58 * c}L${cx - 6 * c} ${cy - 6 * s}Z`, fill: '#D82B35' }, svg);
      el('path', { d: `M${cx} ${cy}L${cx + 6 * c} ${cy + 6 * s}L${cx - 58 * s} ${cy + 58 * c}L${cx - 6 * c} ${cy - 6 * s}Z`, fill: COL.sky }, svg);
      el('circle', { cx, cy, r: 5, fill: COL.navy, stroke: COL.sky, 'stroke-width': 2 }, svg);
      const wireCol = on ? COL.cur : 'rgba(255,138,122,.35)';
      el('line', { x1: cx, y1: 6, x2: cx, y2: H - 6, stroke: wireCol, 'stroke-width': below ? 6 : 4, 'stroke-dasharray': below ? null : '8 6', opacity: below ? 1 : .8 }, svg);
      if (on) for (const Y of [40, 196]) arrowHead(svg, cx, Y + (north ? -6 : 6), north ? -Math.PI / 2 : Math.PI / 2, COL.cur, 9);
      el('text', { x: cx + 14, y: 26, class: 'fk-lab fk-lab--s', fill: COL.cur, 'text-anchor': 'start' }, svg, below ? 'wire (above the compass)' : 'wire (under the compass)');
      out.textContent = I + ' A';
      const dev = Math.round(Math.abs(ang) * 180 / Math.PI);
      read.dir = on ? 'ltr' : 'rtl'; read.innerHTML = on ? `B<sub>wire</sub> = ${fmt(Bw)} T · B<sub>Earth</sub> ≈ 3 × 10⁻⁵ T → needle turns <b>${dev}° ${sgn * Bw > 0 ? 'east' : 'west'}</b>` : `<span class="ar">مفيش تيار ← الإبرة على الشمال المغناطيسي بس</span>`;
      bar.querySelector('[data-k=on]').textContent = on ? 'Switch OFF' : 'Switch ON';
      bar.querySelector('[data-k=on]').setAttribute('aria-pressed', on);
      bar.querySelector('[data-k=pos]').textContent = below ? 'Put the compass above the wire' : 'Put the compass under the wire';
    }
    bar.addEventListener('click', e => { const z = e.target.closest('button'); if (!z) return; const k = z.dataset.k; if (k === 'on') on = !on; if (k === 'dir') north = !north; if (k === 'pos') below = !below; draw(); });
    inp.addEventListener('input', () => { I = +inp.value; draw(); });
    draw();
  }

  // level lines of a sampled function (marching squares). f(i, j) on a (nx+1)×(ny+1) grid of `cell` px → path string per level
  function contours(G, nx, ny, cell, levels, skip) {   // → one flat segment list [p, q, …] per level
    const out = levels.map(() => []);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const X = i * cell, Y = j * cell; if (skip && skip(X + cell / 2, Y + cell / 2)) continue;
      const v = [G[j][i], G[j][i + 1], G[j + 1][i + 1], G[j + 1][i]]; if (v.some(x => !isFinite(x))) continue;
      const C = [[X, Y], [X + cell, Y], [X + cell, Y + cell], [X, Y + cell]], lo = Math.min(...v), hi = Math.max(...v);
      levels.forEach((L, k) => { if (L < lo || L > hi) return; const P = [];
        for (let e = 0; e < 4; e++) { const a = v[e], b = v[(e + 1) % 4]; if ((a - L) * (b - L) < 0) { const t = (L - a) / (b - a); P.push([C[e][0] + (C[(e + 1) % 4][0] - C[e][0]) * t, C[e][1] + (C[(e + 1) % 4][1] - C[e][1]) * t]); } }
        for (let q = 0; q + 1 < P.length; q += 2) out[k].push(P[q], P[q + 1]); });
    }
    return out;
  }

  // a "quantity against angle" graph (F–θ, τ–θ): sin θ from 0° to 180°, a dot at the current angle with guides
  function angleGraph(gsv, th, q) {
    gsv.innerHTML = ''; gsv.setAttribute('viewBox', `0 0 ${W} 112`);
    const X0 = 34, X1 = 392, B0 = 84, TOP = 18, gx = a => X0 + a / 180 * (X1 - X0), gy = v => B0 - v * (B0 - TOP), t = th * Math.PI / 180;
    el('rect', { x: X0, y: TOP, width: X1 - X0, height: B0 - TOP, fill: 'rgba(201,230,255,.035)' }, gsv);
    [45, 90, 135, 180].forEach(a => el('line', { x1: gx(a), y1: TOP, x2: gx(a), y2: B0, stroke: 'rgba(201,230,255,.14)' }, gsv));
    el('line', { x1: X0, y1: TOP, x2: X1, y2: TOP, stroke: 'rgba(201,230,255,.14)' }, gsv);
    el('line', { x1: X0, y1: B0, x2: X1 + 10, y2: B0, stroke: COL.sky, 'stroke-width': 2.4 }, gsv); el('line', { x1: X0, y1: B0, x2: X0, y2: 8, stroke: COL.sky, 'stroke-width': 2.4 }, gsv);
    el('path', { d: `M${X1 + 17} ${B0} l-9 -5 v10 Z M${X0} 2 l-5 9 h10 Z`, fill: COL.sky }, gsv);
    el('text', { x: X0 - 8, y: 18, class: 'fk-lab', fill: COL.sky, 'text-anchor': 'end' }, gsv, q);
    el('text', { x: X0 - 8, y: TOP + 5, class: 'fk-lab fk-lab--s', fill: COL.sky, 'text-anchor': 'end', style: 'opacity:0' }, gsv, '');
    el('text', { x: X1 + 14, y: B0 - 9, class: 'fk-lab', fill: COL.sky, 'text-anchor': 'end' }, gsv, 'θ');
    [0, 90, 180].forEach(a => el('text', { x: gx(a), y: 104, class: 'fk-lab fk-lab--s', fill: COL.sky }, gsv, a + '°'));
    el('text', { x: gx(90), y: TOP - 5, class: 'fk-lab fk-lab--s', fill: COL.yel }, gsv, 'max');
    let d = ''; for (let a = 0; a <= 180; a += 3) d += (a ? 'L' : 'M') + gx(a).toFixed(1) + ' ' + gy(Math.sin(a * Math.PI / 180)).toFixed(1);
    el('path', { d, fill: 'none', stroke: COL.yel, 'stroke-width': 3.2, 'stroke-linecap': 'round' }, gsv);
    const px = gx(th), py = gy(Math.sin(t));
    el('path', { d: `M${px} ${B0}L${px} ${py}L${X0} ${py}`, fill: 'none', stroke: COL.yel, 'stroke-width': 1.6, 'stroke-dasharray': '4 4', opacity: .8 }, gsv);
    el('circle', { cx: px, cy: py, r: 6.5, fill: COL.yel, stroke: COL.navy, 'stroke-width': 2.5 }, gsv);
  }

  // ============ a coil or a solenoid seen from the side (exact field lines from field-engine.loopPsi) ============
  function mountCoil(n) {
    n.classList.add('ek-board', 'fk-coil');
    const mag = n.dataset.mode === 'magnet', sol = n.dataset.mode === 'solenoid' || mag, H = 230, s = 80, Z0 = -2.625, R0 = H / 2 / s;   // view: z ∈ [−2.6, 2.6], ρ ∈ [−1.7, 1.7] (display units)
    const sx = z => (z - Z0) * s, sy = r => (R0 - r) * s, uz = X => X / s + Z0, ur = Y => R0 - Y / s;
    const st = sol ? { N: +(n.dataset.n || 400), I: +(n.dataset.i || 2), L: +(n.dataset.l || 20), core: false } : { N: +(n.dataset.n || 20), I: +(n.dataset.i || 2), r: +(n.dataset.r || 10) };
    let dir = 1;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': mag ? 'Field lines of a bar magnet' : sol ? 'Field lines of a solenoid, seen from the side' : 'Field lines of a circular coil, seen from the side' }, n);
    const face = el('svg', { viewBox: `0 0 ${W} 92`, class: 'fk-faces', 'aria-label': 'The two faces of the coil' }, n);
    const ctl = sol ? [['N', 'N', 50, 1000, 50, ''], ['I', 'I', 1, 10, 1, ' A'], ['L', 'ℓ', 10, 50, 5, ' cm']] : [['N', 'N', 1, 50, 1, ''], ['I', 'I', 1, 10, 1, ' A'], ['r', 'r', 2, 20, 1, ' cm']];
    if (!n.hasAttribute('data-lite') && !mag) ctl.forEach(([k, lab, mn, mx, stp, u]) => { const L = h(`<label class="ek-slider"><span>${lab}</span><input type="range" min="${mn}" max="${mx}" step="${stp}" value="${st[k]}"><b></b></label>`), i = L.querySelector('input'), o = L.querySelector('b');
      const set = () => { st[k] = +i.value; o.textContent = i.value + u; draw(); }; i.addEventListener('input', set); o.textContent = i.value + u; n.appendChild(L); });
    const bar = h(`<div class="ek-bar"><button class="ek-pill ek-pill--y" data-k="dir">Reverse I</button>${sol ? '<button class="ek-pill" data-k="core" aria-pressed="false">Iron core</button>' : ''}</div>`);
    const read = h('<div class="ek-read"></div>'); n.append(bar, read);
    if (n.hasAttribute('data-bare') || mag) { bar.style.display = 'none'; face.style.display = 'none'; }
    if (mag) read.hidden = true;
    bar.addEventListener('click', e => { const z = e.target.closest('button'); if (!z) return; if (z.dataset.k === 'dir') dir = -dir; else { st.core = !st.core; z.setAttribute('aria-pressed', st.core); } draw(); });
    // display geometry: one loop of radius 1, or 11 turns of radius 0.62 spread over a length that follows ℓ
    const loops = () => { if (!sol) return [{ z: 0, a: 1 }]; const len = mag ? 1.5 : 0.9 + (st.L - 10) / 40 * 1.9, k = mag ? 15 : 11; return Array.from({ length: k }, (_, i) => ({ z: -len / 2 + len * i / (k - 1), a: .62 })); };
    function draw() {
      svg.innerHTML = ''; face.innerHTML = '';
      const Ls = loops(), cell = 5, nx = Math.ceil(W / cell), ny = Math.ceil(H / cell), G = [];
      const psi = (z, r) => Ls.reduce((t, l) => t + F.loopPsi(l.a, 1, r, z - l.z), 0);
      for (let j = 0; j <= ny; j++) { const row = []; for (let i = 0; i <= nx; i++) row.push(psi(uz(i * cell), ur(j * cell))); G.push(row); }
      const NI = st.N * st.I * (sol ? 1 : 20), cnt = Math.max(3, Math.min(12, Math.round(3 + 9 * Math.sqrt(NI / (sol ? 10000 : 1000))))), pm = psi(Ls[(Ls.length - 1) >> 1].z, Ls[0].a * .88);
      const levels = Array.from({ length: cnt }, (_, k) => pm * ((k + 1) / (cnt + 1)) ** 2);   // ψ ∝ ρ² near the axis → evenly spaced lines through the centre
      const wires = Ls.flatMap(l => [[sx(l.z), sy(l.a)], [sx(l.z), sy(-l.a)]]);
      const skip = (X, Y) => wires.some(w => Math.hypot(X - w[0], Y - w[1]) < 9);
      const polys = []; contours(G, nx, ny, cell, levels, skip).forEach(sg => polys.push(...chain(sg)));
      const Bat = (z, r) => Ls.reduce((t, l) => { const b = F.loopRZ(l.a, 1, r, z - l.z); const sg = r < 0 ? -1 : 1; return [t[0] + b[0] * sg, t[1] + b[1]]; }, [0, 0]);
      const inMag = (X, Y) => mag && X > sx(Ls[0].z) - 14 && X < sx(Ls[Ls.length - 1].z) + 14 && Math.abs(Y - sy(0)) < (sy(-.62) - sy(.62)) / 2 + 10;
      let dd = ''; polys.forEach(pl => { dd += smooth(pl.pts, pl.closed); });
      el('path', { d: dd, fill: 'none', stroke: COL.line, 'stroke-width': 1.6, 'stroke-linecap': 'round' }, svg);
      lineArrows(svg, polys, (X, Y) => { const b = Bat(uz(X), ur(Y)); return [b[1] * dir, -b[0] * dir]; }, { gap: 150, avoid: (X, Y) => skip(X, Y) || inMag(X, Y) || Math.abs(Y - sy(0)) < 6 });
      el('line', { x1: 0, y1: sy(0), x2: W, y2: sy(0), stroke: COL.line, 'stroke-width': 1.6 }, svg);
      for (const z of [-2.2, 1.9]) lineArrow(svg, sx(z), sy(0), dir > 0 ? 0 : Math.PI, COL.sky);
      if (mag) {   // a bar magnet = the same field as a short solenoid; the body hides the inside lines
        const xa = sx(Ls[0].z) - 12, xb = sx(Ls[Ls.length - 1].z) + 12, yt = sy(.62) - 4, yb = sy(-.62) + 4, xm = (xa + xb) / 2, Nr = dir > 0;
        el('rect', { x: xa, y: yt, width: xm - xa, height: yb - yt, rx: 7, fill: Nr ? '#C9E6FF' : '#D82B35' }, svg);
        el('rect', { x: xm, y: yt, width: xb - xm, height: yb - yt, rx: 7, fill: Nr ? '#D82B35' : '#C9E6FF' }, svg);
        el('rect', { x: xm - 7, y: yt, width: 14, height: yb - yt, fill: Nr ? '#C9E6FF' : '#D82B35' }, svg);
        el('rect', { x: xm, y: yt, width: 7, height: yb - yt, fill: Nr ? '#D82B35' : '#C9E6FF' }, svg);
        el('text', { x: (xa + xm) / 2, y: sy(0) + 7, class: 'fk-lab fk-pole', fill: Nr ? COL.navy : '#fff', style: 'stroke:none' }, svg, Nr ? 'S' : 'N');
        el('text', { x: (xm + xb) / 2, y: sy(0) + 7, class: 'fk-lab fk-pole', fill: Nr ? '#fff' : COL.navy, style: 'stroke:none' }, svg, Nr ? 'N' : 'S');
        return;
      }
      // the turns (cross-sections): top ⊙ / bottom ⊗ when dir > 0 (field → right)
      if (!sol) el('line', { x1: sx(0), y1: sy(1), x2: sx(0), y2: sy(-1), stroke: 'rgba(255,138,122,.45)', 'stroke-width': 3, 'stroke-dasharray': '6 5' }, svg);
      else el('rect', { x: sx(Ls[0].z) - 8, y: sy(.62) - 8, width: sx(Ls[Ls.length - 1].z) - sx(Ls[0].z) + 16, height: sy(-.62) - sy(.62) + 16, rx: 8, fill: st.core ? 'rgba(160,160,170,.35)' : 'none', stroke: 'rgba(255,138,122,.35)', 'stroke-width': 1.5 }, svg);
      Ls.forEach(l => [[l.a, dir > 0], [-l.a, dir < 0]].forEach(([r, out]) => { const X = sx(l.z), Y = sy(r);
        el('circle', { cx: X, cy: Y, r: sol ? 6.5 : 9, fill: COL.navy, stroke: COL.cur, 'stroke-width': 2.5 }, svg);
        if (out) el('circle', { cx: X, cy: Y, r: 2.4, fill: COL.cur }, svg); else { const q = sol ? 3.4 : 4.6; el('path', { d: `M${X - q} ${Y - q}L${X + q} ${Y + q}M${X + q} ${Y - q}L${X - q} ${Y + q}`, stroke: COL.cur, 'stroke-width': 2 }, svg); } }));
      const zr = sol ? Ls[Ls.length - 1].z + .45 : .45, zl = sol ? Ls[0].z - .45 : -.45;
      el('text', { x: sx(zr), y: sy(0) + 6, class: 'fk-lab fk-pole', fill: COL.yel }, svg, dir > 0 ? 'N' : 'S');
      el('text', { x: sx(zl), y: sy(0) + 6, class: 'fk-lab fk-pole', fill: COL.yel }, svg, dir > 0 ? 'S' : 'N');
      // the two faces, as seen from the left and from the right
      [['from the left', 105, false], ['from the right', 315, true]].forEach(([t, X, right]) => {
        const ccw = (dir > 0) === right, Y = 40, R = 26;   // field points at the viewer → anticlockwise → N
        el('circle', { cx: X, cy: Y, r: R, fill: 'none', stroke: COL.cur, 'stroke-width': 3.5 }, face);
        for (const t2 of [Math.PI / 4, 5 * Math.PI / 4]) { const px = X + R * Math.cos(t2), py = Y - R * Math.sin(t2), d2 = ccw ? 1 : -1; arrowHead(face, px, py, Math.atan2(-Math.cos(t2) * d2, -Math.sin(t2) * d2), COL.cur, 8); }
        if (ccw) el('circle', { cx: X, cy: Y, r: 3.5, fill: COL.sky }, face); else el('path', { d: `M${X - 6} ${Y - 6}L${X + 6} ${Y + 6}M${X + 6} ${Y - 6}L${X - 6} ${Y + 6}`, stroke: COL.sky, 'stroke-width': 2.5 }, face);
        el('text', { x: X + R + 18, y: Y + 7, class: 'fk-lab fk-pole', fill: COL.yel }, face, ccw ? 'N' : 'S');
        el('text', { x: X, y: Y + R + 18, class: 'fk-lab fk-lab--s', fill: COL.sky }, face, t + (ccw ? ' · anticlockwise' : ' · clockwise'));
      });
      if (sol) { const mu = st.core ? 2e-3 : F.MU0, B = F.solenoidB(st.N, st.I, st.L / 100, mu);
        read.innerHTML = `n = N / ℓ = ${fmt(st.N / (st.L / 100))} turn/m · B = μnI = <b>${fmt(B)} T</b>` + (st.core ? ' <span style="opacity:.8">(iron μ = 2 × 10⁻³)</span>' : ''); }
      else read.innerHTML = `B = μNI / 2r = 4π × 10⁻⁷ × ${st.N} × ${st.I} / (2 × ${fmt(st.r / 100)}) = <b>${fmt(F.loopB(st.N, st.I, st.r / 100))} T</b>`;
    }
    draw();
  }

  // ============ a ring fed at two points: the current splits, the two arcs' fields oppose ============
  function mountRing(n) {
    n.classList.add('ek-board');
    const I = +(n.dataset.i || 8), r = +(n.dataset.r || 4), H = 270, cx = 210, cy = 138, R = 100;
    let th = +(n.dataset.theta || 270), thick = n.dataset.thick === '1';
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'A ring fed at two points' }, n);
    const lab = h(`<label class="ek-slider"><span>θ₁</span><input type="range" min="30" max="330" step="15" value="${th}"><b></b></label>`), inp = lab.querySelector('input'), out = lab.querySelector('b');
    const bar = h(`<div class="ek-bar"><button class="ek-pill" data-t="0">Uniform wire</button><button class="ek-pill" data-t="1">Arc 1 is 3× thicker</button></div>`);
    const read = h('<div class="ek-read"></div>'); n.append(lab, bar, read);
    function draw() {
      svg.innerHTML = '';
      const res = F.ring(I, r / 100, th, thick ? 3 : 1, 1), a0 = Math.PI, a1 = Math.PI - th * Math.PI / 180;   // a on the left; arc 1 runs clockwise over the top
      const P = t => [cx + R * Math.cos(t), cy - R * Math.sin(t)];
      const arc = (t0, t1, cw, span) => { const [x0, y0] = P(t0), [x1, y1] = P(t1), big = span > Math.PI ? 1 : 0; return `M${x0} ${y0}A${R} ${R} 0 ${big} ${cw ? 1 : 0} ${x1} ${y1}`; };
      const w1 = thick ? 11 : 5;
      el('path', { d: arc(a0, a1, true, th * Math.PI / 180), fill: 'none', stroke: COL.cur, 'stroke-width': w1 }, svg);
      el('path', { d: arc(a0, a1, false, 2 * Math.PI - th * Math.PI / 180), fill: 'none', stroke: '#FFB3A8', 'stroke-width': 5 }, svg);
      const m1 = (a0 + a1) / 2, m2 = (a0 + a1) / 2 - Math.PI;
      const [p1x, p1y] = P(m1), [p2x, p2y] = P(m2);
      arrowHead(svg, p1x, p1y, Math.atan2(Math.cos(m1), Math.sin(m1)), COL.yel, 10); arrowHead(svg, p2x, p2y, Math.atan2(-Math.cos(m2), -Math.sin(m2)), COL.yel, 10);
      el('text', { x: cx + (R + 24) * Math.cos(m1), y: cy - (R + 24) * Math.sin(m1) + 5, class: 'fk-lab', fill: COL.yel }, svg, 'I₁');
      el('text', { x: cx + (R + 24) * Math.cos(m2), y: cy - (R + 24) * Math.sin(m2) + 5, class: 'fk-lab', fill: COL.yel }, svg, 'I₂');
      // radial leads at a and b (their lines pass through the centre → no field there)
      [[a0, true], [a1, false]].forEach(([t, inn]) => { const [x0, y0] = P(t), x1 = cx + (R + 70) * Math.cos(t), y1 = cy - (R + 70) * Math.sin(t);
        el('line', { x1: x0, y1: y0, x2: x1, y2: y1, stroke: COL.cur, 'stroke-width': 4 }, svg);
        el('line', { x1: cx, y1: cy, x2: x0, y2: y0, stroke: COL.dim, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, svg);
        const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, ang = Math.atan2(y1 - y0, x1 - x0) + (inn ? Math.PI : 0); arrowHead(svg, mx, my, ang, COL.cur, 9);
        el('text', { x: x0 + 14 * Math.cos(t + .5), y: y0 - 14 * Math.sin(t + .5) + 4, class: 'fk-lab', fill: COL.mint }, svg, inn ? 'a' : 'b'); });
      el('circle', { cx, cy, r: 4, fill: COL.mint }, svg); el('text', { x: cx, y: cy + 20, class: 'fk-lab fk-lab--s', fill: COL.mint }, svg, 'c');
      out.textContent = th + '°';
      bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.t === '1') === thick));
      read.innerHTML = `I₁ = ${fmt(res.I1)} A · I₂ = ${fmt(res.I2)} A<br>B₁ = ${fmt(res.B1)} T ⊗ · B₂ = ${fmt(res.B2)} T ⊙ → B<sub>c</sub> = <b>${res.Bt < 1e-12 ? '0' : fmt(res.Bt) + ' T'}</b>`;
      read.classList.toggle('is-ok', res.Bt < 1e-12);
    }
    inp.addEventListener('input', () => { th = +inp.value; draw(); });
    bar.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; thick = b.dataset.t === '1'; draw(); });
    draw();
  }

  // ============ force on a straight wire (lesson 2-3a) ============
  //   data-mode="angle": wire in the page at θ to a field in the page → F ⊙ / ⊗ (Fleming's left hand rule), F–θ graph
  //   data-mode="hang":  a horizontal wire in a field ⊗ / ⊙ — magnetic force against its weight
  function mountForce(n) {
    n.classList.add('ek-board');
    const mode = n.dataset.mode || 'angle';
    let I = +(n.dataset.i || 3), Bv = +(n.dataset.b || 0.02), L = +(n.dataset.l || 20) / 100, th = +(n.dataset.theta != null ? n.dataset.theta : 90), sI = 1, sB = 1, y = 0, timer = null;
    const H = mode === 'hang' ? 250 : 230, svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': mode === 'hang' ? 'A horizontal wire in a magnetic field: magnetic force against weight' : 'A straight wire at an angle to a uniform magnetic field' }, n);
    let gsv = null; if (mode === 'angle' && n.dataset.graph != null) gsv = el('svg', { viewBox: `0 0 ${W} 96`, class: 'fk-graph', 'aria-label': 'F against the angle' }, n);
    const sl = (k, lab, min, max, step, v) => { const e = h(`<label class="ek-slider"><span>${lab}</span><input type="range" min="${min}" max="${max}" step="${step}" value="${v}"><b></b></label>`); e._k = k; n.appendChild(e); return e; };
    const sliders = mode === 'hang'
      ? [sl('I', 'I', 0, 25, 1, I), sl('B', 'B', 0, 60, 2, Bv * 1000)]
      : [sl('t', 'θ', 0, 180, 15, th), sl('I', 'I', 1, 10, 1, I)];
    if (n.dataset.lite != null) sliders.slice(1).forEach(e => e.remove());
    const bar = h(`<div class="ek-bar"><button class="ek-pill" data-k="I">Reverse I</button><button class="ek-pill" data-k="B">Reverse B</button></div>`);
    const read = h('<div class="ek-read"></div>'); n.append(bar, read);
    if (n.dataset.hint !== '0') n.appendChild(h(`<p class="ek-hint">${mode === 'hang' ? 'غيّر <bdi>I</bdi> و<bdi>B</bdi> لحد ما السلك يفضل معلّق في الهوا · اعكس التيار أو المجال وشوف هيحصل إيه' : 'لف السلك بـ <bdi>θ</bdi>: القوة بتطلع من الصفحة ⊙ أو بتدخل فيها ⊗ · اعكس التيار أو المجال'}</p>`));
    const mass = mode === 'hang' ? (+(n.dataset.a || 0.2) * 1e-4) * L * (+(n.dataset.rho || 2700)) : 0, g = 10, Fg = mass * g;

    function drawAngle() {
      svg.innerHTML = ''; const cx = 210, cy = 112, len = 150, t = th * Math.PI / 180;
      for (let i = 0; i < 6; i++) { const Y = 18 + i * 40; el('line', { x1: 10, y1: Y, x2: W - 12, y2: Y, stroke: COL.line, 'stroke-width': 1.6 }, svg); arrowHead(svg, sB > 0 ? W - 12 : 10, Y, sB > 0 ? 0 : Math.PI, COL.line, 7); }
      el('text', { x: sB > 0 ? W - 22 : 22, y: 17, class: 'fk-lab', fill: COL.sky, 'text-anchor': sB > 0 ? 'end' : 'start' }, svg, sB > 0 ? 'B →' : '← B');
      const ux = Math.cos(t) * sI, uy = -Math.sin(t) * sI, x1 = cx - len / 2 * Math.cos(t), y1 = cy + len / 2 * Math.sin(t), x2 = cx + len / 2 * Math.cos(t), y2 = cy - len / 2 * Math.sin(t);
      el('line', { x1, y1, x2, y2, stroke: COL.cur, 'stroke-width': 6, 'stroke-linecap': 'round' }, svg);
      for (const k of [-.3, .3]) { const px = cx + ux * len * k, py = cy + uy * len * k; arrowHead(svg, px + ux * 6, py + uy * 6, Math.atan2(uy, ux), COL.yel, 10); }
      el('text', { x: (sI > 0 ? x2 : x1) + 10, y: (sI > 0 ? y2 : y1) - 6, class: 'fk-lab', fill: COL.cur, 'text-anchor': 'start' }, svg, 'I');
      if (th > 0 && th < 180) { const r = 34; el('path', { d: `M${cx + r} ${cy}A${r} ${r} 0 0 0 ${cx + r * Math.cos(t)} ${cy - r * Math.sin(t)}`, fill: 'none', stroke: COL.yel, 'stroke-width': 2 }, svg); el('text', { x: cx + 48 * Math.cos(t / 2), y: cy - 48 * Math.sin(t / 2) + 5, class: 'fk-lab', fill: COL.yel }, svg, 'θ'); }
      // F = I ℓ × B → z-component = −sin θ · sI · sB (B along ±x, wire at θ)
      const Fv = F.force(Bv, I, L, th), fz = -Math.sin(t) * sI * sB, X = 70, Y = cy + 58;
      el('circle', { cx: X, cy: Y, r: 20, fill: COL.navy, stroke: Fv > 1e-12 ? COL.mint : COL.dim, 'stroke-width': 3 }, svg);
      if (Fv > 1e-12) { if (fz > 0) el('circle', { cx: X, cy: Y, r: 6, fill: COL.mint }, svg); else el('path', { d: `M${X - 9} ${Y - 9}L${X + 9} ${Y + 9}M${X + 9} ${Y - 9}L${X - 9} ${Y + 9}`, stroke: COL.mint, 'stroke-width': 3.4, 'stroke-linecap': 'round' }, svg); }
      el('text', { x: X + 28, y: Y + 5, class: 'fk-lab', fill: Fv > 1e-12 ? COL.mint : COL.sky, 'text-anchor': 'start' }, svg, Fv > 1e-12 ? 'F ' + (fz > 0 ? 'out of the page' : 'into the page') : 'F = 0');
      read.innerHTML = `F = BIℓ sin θ = ${Bv} × ${I} × ${L} × sin ${th}° = <b>${Fv < 1e-12 ? '0' : fmt(Fv) + ' N'}</b>` + (th === 90 ? ' <span class="ar">(أكبر قيمة)</span>' : th % 180 === 0 ? ' <span class="ar">(السلك موازي للمجال)</span>' : '');
      read.classList.toggle('is-ok', th === 90);
      if (gsv) angleGraph(gsv, th, 'F');
    }
    function drawHang() {
      svg.innerHTML = ''; const cx = 210, mid = 130, wy = mid + y, half = 120;
      for (let X = 40; X < W - 20; X += 36) for (let Y = 26; Y < H - 16; Y += 36) { if (sB > 0) { const k = 4.5; el('path', { d: `M${X - k} ${Y - k}L${X + k} ${Y + k}M${X + k} ${Y - k}L${X - k} ${Y + k}`, stroke: COL.line, 'stroke-width': 1.6 }, svg); } else { el('circle', { cx: X, cy: Y, r: 5, fill: 'none', stroke: COL.line, 'stroke-width': 1.4 }, svg); el('circle', { cx: X, cy: Y, r: 1.6, fill: COL.line }, svg); } }
      el('text', { x: 12, y: 16, class: 'fk-lab fk-lab--s', fill: COL.sky, 'text-anchor': 'start' }, svg, 'B ' + (sB > 0 ? '⊗ into the page' : '⊙ out of the page') + ' = ' + fmt(Bv) + ' T');
      // the two contacts the wire rests on
      [cx - half, cx + half].forEach(X => el('line', { x1: X, y1: 30, x2: X, y2: H - 10, stroke: COL.dim, 'stroke-width': 3, 'stroke-dasharray': '6 5' }, svg));
      el('line', { x1: cx - half, y1: wy, x2: cx + half, y2: wy, stroke: COL.cur, 'stroke-width': 7, 'stroke-linecap': 'round' }, svg);
      arrowHead(svg, cx + 40 * sI + 6 * sI, wy, sI > 0 ? 0 : Math.PI, COL.yel, 11);
      el('text', { x: cx - half - 8, y: wy + 5, class: 'fk-lab', fill: COL.mint, 'text-anchor': 'end' }, svg, 'X'); el('text', { x: cx + half + 8, y: wy + 5, class: 'fk-lab', fill: COL.mint, 'text-anchor': 'start' }, svg, 'Y');
      const Fm = Bv * I * L, up = sI * sB > 0, sc = 60 / Math.max(Fg * 2, 1e-9);   // current → (+x), B ⊗ (−z): x̂ × (−ẑ) = +ŷ → up
      const fl = Math.min(80, Fm * sc), gl = Math.min(80, Fg * sc);
      if (fl > 1) { const y2 = wy + (up ? -1 : 1) * (8 + fl); el('line', { x1: cx - 50, y1: wy + (up ? -8 : 8), x2: cx - 50, y2, stroke: COL.mint, 'stroke-width': 4 }, svg); arrowHead(svg, cx - 50, y2, up ? -Math.PI / 2 : Math.PI / 2, COL.mint, 9); el('text', { x: cx - 60, y: y2 + (up ? 4 : 10), class: 'fk-lab', fill: COL.mint, 'text-anchor': 'end' }, svg, 'F'); }
      { const y2 = wy + 8 + gl; el('line', { x1: cx + 50, y1: wy + 8, x2: cx + 50, y2, stroke: COL.sky, 'stroke-width': 4 }, svg); arrowHead(svg, cx + 50, y2, Math.PI / 2, COL.sky, 9); el('text', { x: cx + 60, y: y2 + 4, class: 'fk-lab', fill: COL.sky, 'text-anchor': 'start' }, svg, 'F_g'); }
      const net = (up ? Fm : -Fm) - Fg, ok = Math.abs(net) <= Fg * .04;
      read.innerHTML = `F = BIℓ = ${fmt(Bv)} × ${I} × ${L} = <b>${fmt(Fm)} N</b> ${up ? '↑' : '↓'} · F<sub>g</sub> = mg = <b>${fmt(Fg)} N</b> ↓<br>` + (ok ? '<span class="ar">القوتين متساويين ← السلك <b>معلّق في الهوا</b> ✓</span>' : net > 0 ? '<span class="ar">F أكبر من الوزن ← السلك <b>بيطلع لفوق</b></span>' : '<span class="ar">المحصلة لتحت ← السلك <b>بيقع</b></span>');
      read.classList.toggle('is-ok', ok);
      const target = ok ? 0 : net > 0 ? -80 : 80;
      if (Math.abs(target - y) > .5 && !timer) timer = setInterval(() => { y += Math.sign(target - y) * Math.min(4, Math.abs(target - y)); drawHang(); if (Math.abs(target - y) < .5) { clearInterval(timer); timer = null; } }, 16);
    }
    const draw = () => { sliders.forEach(e => { const v = +e.querySelector('input').value, b = e.querySelector('b'); if (e._k === 't') { th = v; b.textContent = v + '°'; } else if (e._k === 'I') { I = v; b.textContent = v + ' A'; } else { Bv = v / 1000; b.textContent = fmt(Bv) + ' T'; } }); mode === 'hang' ? drawHang() : drawAngle(); };
    n.addEventListener('input', e => { if (e.target.type === 'range') { clearInterval(timer); timer = null; draw(); } });
    bar.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k === 'I') sI = -sI; else sB = -sB; clearInterval(timer); timer = null; draw(); });
    draw();
  }

  // ============ torque on a rectangular coil (lesson 2-3b) — seen from above, looking down the axis of rotation ============
  function mountTorque(n) {
    n.classList.add('ek-board');
    const Bv = +(n.dataset.b || 0.5), A = +(n.dataset.a || 50) * 1e-4, N = +(n.dataset.n || 100);
    let I = +(n.dataset.i || 1.2), th = +(n.dataset.theta != null ? n.dataset.theta : 90), w = 0, timer = null;
    const H = 230, svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'A coil seen from above in a uniform field, with the forces on its two sides' }, n);
    const gsv = n.dataset.graph != null ? el('svg', { viewBox: `0 0 ${W} 96`, class: 'fk-graph', 'aria-label': 'Torque against the angle' }, n) : null;
    const lab = h(`<label class="ek-slider"><span>θ</span><input type="range" min="0" max="180" step="5" value="${th}"><b></b></label>`), inp = lab.querySelector('input'), out = lab.querySelector('b');
    const bar = h(`<div class="ek-bar"><button class="ek-pill ek-pill--y" data-k="go">▶ Release the coil</button></div>`);
    const read = h('<div class="ek-read"></div>'); n.append(lab, bar, read);
    if (n.dataset.hint !== '0') n.appendChild(h(`<p class="ek-hint">θ = الزاوية بين <b>العمودي على الملف</b> (m<sub>d</sub>) والمجال · القوتين ثابتين، اللي بيتغيّر هو <b>البُعد العمودي بينهم</b> (الخط المتقطع)</p>`));
    function draw() {
      svg.innerHTML = ''; const cx = 210, cy = 118, hw = 78, t = th * Math.PI / 180;
      for (let i = 0; i < 6; i++) { const Y = 16 + i * 41; el('line', { x1: 10, y1: Y, x2: W - 12, y2: Y, stroke: COL.line, 'stroke-width': 1.5 }, svg); arrowHead(svg, W - 12, Y, 0, COL.line, 7); }
      el('text', { x: W - 24, y: 17, class: 'fk-lab', fill: COL.sky, 'text-anchor': 'end' }, svg, 'B →');
      const nx = Math.cos(t), ny = Math.sin(t), px = -ny, py = nx;                      // normal and the coil's edge-on direction (math axes)
      const A_ = [cx + hw * px, cy - hw * py], B_ = [cx - hw * px, cy + hw * py];
      el('line', { x1: A_[0], y1: A_[1], x2: B_[0], y2: B_[1], stroke: COL.cur, 'stroke-width': 7, 'stroke-linecap': 'round' }, svg);
      el('circle', { cx, cy, r: 4, fill: COL.sky }, svg);
      // lines of action (vertical through each side) and the perpendicular distance between them
      const Fpx = 46; [A_, B_].forEach(([X]) => el('line', { x1: X, y1: 18, x2: X, y2: H - 14, stroke: COL.dim, 'stroke-width': 1.4, 'stroke-dasharray': '4 5' }, svg));
      if (Math.abs(A_[0] - B_[0]) > 4) { const yy = H - 18; el('line', { x1: A_[0], y1: yy, x2: B_[0], y2: yy, stroke: COL.yel, 'stroke-width': 2.4, 'stroke-dasharray': '6 4' }, svg); el('text', { x: (A_[0] + B_[0]) / 2, y: yy - 6, class: 'fk-lab fk-lab--s', fill: COL.yel }, svg, 'ℓ sin θ'); }
      // side A: current out of the page ⊙ → force up; side B: into ⊗ → force down (F = I ℓ × B)
      [[A_, true], [B_, false]].forEach(([[X, Y], outp]) => {
        el('circle', { cx: X, cy: Y, r: 11, fill: COL.navy, stroke: COL.cur, 'stroke-width': 3 }, svg);
        if (outp) el('circle', { cx: X, cy: Y, r: 3.6, fill: COL.cur }, svg); else el('path', { d: `M${X - 5} ${Y - 5}L${X + 5} ${Y + 5}M${X + 5} ${Y - 5}L${X - 5} ${Y + 5}`, stroke: COL.cur, 'stroke-width': 2.6 }, svg);
        const d = outp ? -1 : 1, y2 = Y + d * (12 + Fpx); el('line', { x1: X, y1: Y + d * 12, x2: X, y2, stroke: COL.mint, 'stroke-width': 4 }, svg); arrowHead(svg, X, y2, d * Math.PI / 2, COL.mint, 9);
        el('text', { x: X + 9, y: y2 + (outp ? 10 : -2), class: 'fk-lab', fill: COL.mint, 'text-anchor': 'start' }, svg, 'F'); });
      const mx = cx + nx * 58, my = cy - ny * 58; el('line', { x1: cx, y1: cy, x2: mx, y2: my, stroke: COL.yel, 'stroke-width': 3 }, svg); arrowHead(svg, mx, my, Math.atan2(-ny, nx), COL.yel, 9);
      el('text', { x: mx + nx * 14, y: my - ny * 14 + 5, class: 'fk-lab', fill: COL.yel }, svg, 'm_d');
      if (th > 0 && th < 180) { const r = 26; el('path', { d: `M${cx + r} ${cy}A${r} ${r} 0 0 0 ${cx + r * nx} ${cy - r * ny}`, fill: 'none', stroke: COL.yel, 'stroke-width': 2 }, svg); }
      const tau = F.torque(Bv, I, A, N, th); out.textContent = Math.round(th) + '°';
      read.innerHTML = `τ = BIAN sin θ = ${Bv} × ${I} × ${fmt(A)} × ${N} × sin ${Math.round(th)}° = <b>${Math.abs(tau) < 1e-9 ? '0' : fmt(Math.abs(tau)) + ' N·m'}</b> · |m<sub>d</sub>| = IAN = ${fmt(F.dipole(I, A, N))} A·m²` + (Math.abs(Math.sin(t)) < .02 ? '<br><span class="ar">مستوى الملف ⟂ المجال ← القوتين على <b>خط واحد</b> ← مفيش عزم</span>' : Math.abs(th - 90) < 1 ? '<br><span class="ar">مستوى الملف ∥ المجال ← <b>أكبر عزم</b></span>' : '');
      read.classList.toggle('is-ok', Math.abs(th - 90) < 1);
      if (gsv) angleGraph(gsv, th, 'τ');
    }
    const stop = () => { if (timer) { cancelAnimationFrame(timer); timer = null; } bar.querySelector('button').textContent = '▶ Release the coil'; };
    inp.addEventListener('input', () => { stop(); th = +inp.value; draw(); });
    bar.querySelector('button').onclick = () => {
      if (timer) return stop(); w = 0; bar.querySelector('button').textContent = '■ Stop';
      const step = () => { w += -0.9 * Math.sin(th * Math.PI / 180); w *= 0.93; th = Math.max(0, Math.min(180, th + w)); inp.value = Math.round(th / 5) * 5; draw();
        if (Math.abs(w) < .05 && Math.abs(Math.sin(th * Math.PI / 180)) < .02) { th = Math.round(th); draw(); return stop(); } timer = requestAnimationFrame(step); };
      timer = requestAnimationFrame(step); };
    draw();
  }

  // ============ moving-coil galvanometer and the meters built from it (lesson 2-4) ============
  //   data-mode = galvo | ammeter | voltmeter | ohmmeter · data-modes="ammeter,voltmeter,ohmmeter" adds tabs (lab)
  //   data-rg (Ω) · data-ig (A, full scale) · data-lite → the dial only
  function mountMeter(n) {
    n.classList.add('ek-board', 'fk-meter');
    const modes = (n.dataset.modes || '').split(',').filter(Boolean), lite = n.dataset.lite != null;
    let mode = n.dataset.mode || modes[0] || 'galvo';
    const P = {   // per-mode state (book values)
      galvo: { Rg: 50, Ig: 50e-6, I: 20e-6 },
      ammeter: { Rg: +(n.dataset.rg || 40), Ig: +(n.dataset.ig || 0.1), Rs: Infinity, I: Math.min(0.05, +(n.dataset.ig || 0.1) / 2) },
      voltmeter: { Rg: +(n.dataset.rg || 50), Ig: +(n.dataset.ig || 1e-3), Rm: 0, V: 0.02 },
      ohmmeter: { Rg: 250, Ig: 400e-6, VB: 1.5, Rc: 3000, Rv: 6565, Rx: 0, probes: 'short' },
    };
    if (mode === 'ammeter' && n.dataset.rs) P.ammeter.Rs = +n.dataset.rs;
    if (mode === 'voltmeter' && n.dataset.rm) P.voltmeter.Rm = +n.dataset.rm;
    if (mode === 'ohmmeter' && n.dataset.rv) P.ohmmeter.Rv = +n.dataset.rv;
    const H = lite ? 186 : 312, svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'A moving-coil meter: dial and circuit' }, n);
    const tabs = modes.length > 1 ? h(`<div class="ek-bar">${modes.map(m => `<button class="ek-pill" data-m="${m}">${{ galvo: 'Galvanometer', ammeter: 'Ammeter', voltmeter: 'Voltmeter', ohmmeter: 'Ohmmeter' }[m]}</button>`).join('')}</div>`) : null;
    if (tabs) n.insertBefore(tabs, svg);
    const ctr = h('<div></div>'), read = h('<div class="ek-read"></div>'), hint = h('<p class="ek-hint"></p>');
    let taskList = null; const done = new Set();
    n.append(ctr, read); if (n.dataset.tasks != null) { taskList = h('<ol class="fk-tasks"></ol>'); n.appendChild(taskList); } n.appendChild(hint);
    // log slider helpers: position 0..100 ↔ value
    const logS = (lo, hi, k) => ({ to: v => Math.round(k * Math.log(v / lo) / Math.log(hi / lo)), from: p => lo * Math.pow(hi / lo, p / k) });
    const nice = v => +(v < 10 ? v.toPrecision(3) : v < 1000 ? v.toPrecision(3) : v.toPrecision(4));
    const ohm = v => v === Infinity ? '∞' : v >= 1000 ? nice(v / 1000) + ' kΩ' : nice(v) + ' Ω', amp = v => Math.abs(v) >= 1 ? nice(v) + ' A' : Math.abs(v) >= 1e-3 ? nice(v * 1e3) + ' mA' : nice(v * 1e6) + ' μA';
    const TASKS = {
      ammeter: [{ t: 'حوّل الجلفانومتر لأميتر يقيس لحد <b>10 A</b>', ok: s => Math.abs(F.ammeterRange(s.Ig, s.Rg, s.Rs) - 10) / 10 < .03 }, { t: 'قيس تيار <b>7 A</b> من غير ما الإبرة تخبط', ok: s => Math.abs(s.I - 7) < .15 && s.I * s.Rs / (s.Rg + s.Rs) <= s.Ig * 1.001 }],
      voltmeter: [{ t: 'حوّله لفولتميتر يقيس لحد <b>50 V</b>', ok: s => Math.abs(F.voltmeterRange(s.Ig, s.Rg, s.Rm) - 50) / 50 < .03 }, { t: 'قيس فرق جهد <b>30 V</b> بأمان', ok: s => Math.abs(s.V - 30) < .6 && s.V / (s.Rg + s.Rm) <= s.Ig * 1.001 }],
      ohmmeter: [{ t: 'اعمل <b>تصفير</b>: وصّل الطرفين واظبط R<sub>v</sub> لحد ما الإبرة توصل لآخر التدريج', ok: s => s.probes === 'short' && Math.abs(s.Rv - 500) <= 15 }, { t: 'بعد التصفير، قيس مقاومة تخلّي الإبرة عند <b>نص</b> التدريج', ok: s => s.probes === 'rx' && Math.abs(s.Rv - 500) <= 15 && Math.abs(s.Rx - 3750) / 3750 < .04 }],
    };
    function controls() {
      ctr.innerHTML = ''; const s = P[mode];
      const add = (lab, min, max, val, on) => { const e = h(`<label class="ek-slider"><span>${lab}</span><input type="range" min="${min}" max="${max}" step="1" value="${val}"><b></b></label>`); e.querySelector('input').addEventListener('input', ev => { on(+ev.target.value); draw(); }); ctr.appendChild(e); return e.querySelector('b'); };
      if (mode === 'galvo') { const o = add('I', -70, 70, s.I * 1e6, v => s.I = v * 1e-6); s._o = [o]; }
      if (mode === 'ammeter') { const L = logS(1e-3, 1e3, 1200); s._o = [add('R<sub>s</sub>', 0, 1201, s.Rs === Infinity ? 1201 : L.to(s.Rs), v => s.Rs = v > 1200 ? Infinity : L.from(v)), add('I', 0, 240, Math.round(s.I * 20), v => s.I = v / 20)]; }
      if (mode === 'voltmeter') { const L = logS(10, 1e5, 1200); s._o = [add('R<sub>m</sub>', 0, 1200, s.Rm ? L.to(s.Rm) : 0, v => s.Rm = v === 0 ? 0 : L.from(v)), add('V', 0, 120, Math.round(s.V * 2), v => s.V = v / 2)]; }
      if (mode === 'ohmmeter') {
        s._o = [add('R<sub>v</sub>', 0, 6565, s.Rv, v => s.Rv = v), add('R<sub>x</sub>', 0, 400, Math.round(400 * Math.log10(1 + s.Rx / 100) / 3), v => s.Rx = Math.round(100 * (Math.pow(10, v * 3 / 400) - 1)))];
        const b = h(`<div class="ek-bar"><button class="ek-pill" data-p="short">Short the probes</button><button class="ek-pill" data-p="rx">Connect R<sub>x</sub></button><button class="ek-pill" data-p="open">Open</button></div>`);
        b.addEventListener('click', e => { const z = e.target.closest('button'); if (z) { s.probes = z.dataset.p; draw(); } }); ctr.appendChild(b); s._b = b; }
      hint.innerHTML = { galvo: 'حرّك التيار يمين وشمال: الصفر في <b>النص</b>، والإبرة بتلف ناحية اتجاه التيار · زوّد التيار عن آخر التدريج وشوف', ammeter: 'صغّر مقاومة المجزّئ <bdi>R<sub>s</sub></bdi>: التيار الأكبر بيعدّي فيها، والجلفانومتر بياخد جزء صغير بس', voltmeter: 'كبّر مقاومة المضاعف <bdi>R<sub>m</sub></bdi>: المدى بيكبر، والتيار اللي بيسحبه الجهاز بيقل', ohmmeter: 'الأول وصّل الطرفين ببعض واظبط <bdi>R<sub>v</sub></bdi> (تصفير)، وبعدين حط <bdi>R<sub>x</sub></bdi>' }[mode];
      if (taskList) { taskList.innerHTML = (TASKS[mode] || []).map(t => `<li>${t.t}</li>`).join(''); done.clear(); }
      if (tabs) tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode));
    }
    // ---- drawing helpers ----
    const PX = 210, PY = 158, R = 112, A0 = 150, A1 = 30;   // dial arc from 150° (left) to 30° (right)
    const ang = f => (A0 + (A1 - A0) * f) * Math.PI / 180, at = (f, r) => [PX + r * Math.cos(ang(f)), PY - r * Math.sin(ang(f))];
    function dial(ticks, frac, over, ohmTicks, unit) {   // a real meter face: case, scale band, fine ticks, needle with a tail, pivot cap
      const top = PY - R - 30, bw = 2 * R + 64;
      el('rect', { x: PX - bw / 2, y: top, width: bw, height: PY - top + 14, rx: 18, fill: '#022C52', stroke: 'rgba(201,230,255,.35)', 'stroke-width': 2 }, svg);
      el('path', { d: `M${at(0, R)[0]} ${at(0, R)[1]}A${R} ${R} 0 0 1 ${at(1, R)[0]} ${at(1, R)[1]}`, fill: 'none', stroke: 'rgba(201,230,255,.14)', 'stroke-width': 16 }, svg);
      el('path', { d: `M${at(.9, R)[0]} ${at(.9, R)[1]}A${R} ${R} 0 0 1 ${at(1, R)[0]} ${at(1, R)[1]}`, fill: 'none', stroke: 'rgba(255,138,122,.45)', 'stroke-width': 16 }, svg);
      el('path', { d: `M${at(0, R - 8)[0]} ${at(0, R - 8)[1]}A${R - 8} ${R - 8} 0 0 1 ${at(1, R - 8)[0]} ${at(1, R - 8)[1]}`, fill: 'none', stroke: COL.sky, 'stroke-width': 2 }, svg);
      for (let i = 0; i <= 40; i++) { const f = i / 40, big = i % 10 === 0, mid = i % 5 === 0, [x1, y1] = at(f, R - 8), [x2, y2] = at(f, R + (big ? 8 : mid ? 4 : 1)); el('line', { x1, y1, x2, y2, stroke: COL.sky, 'stroke-width': big ? 2.6 : mid ? 1.8 : 1.1, 'stroke-linecap': 'round' }, svg); }
      ticks.forEach(([f, t]) => { const [x, y] = at(f, R + 21); el('text', { x, y: y + 4, class: 'fk-lab', fill: COL.sky, style: 'font-size:12.5px' }, svg, t); });
      if (unit) el('text', { x: PX - R + 2, y: PY + 2, class: 'fk-lab', fill: COL.sky, 'text-anchor': 'start', style: 'font-size:18px;opacity:.9' }, svg, unit);
      if (ohmTicks) { const r2 = R - 25; el('path', { d: `M${at(0, r2)[0]} ${at(0, r2)[1]}A${r2} ${r2} 0 0 1 ${at(1, r2)[0]} ${at(1, r2)[1]}`, fill: 'none', stroke: COL.yel, 'stroke-width': 2 }, svg);
        ohmTicks.forEach(([f, t]) => { const [x1, y1] = at(f, r2), [x2, y2] = at(f, r2 - 8), [x, y] = at(f, r2 - 18); el('line', { x1, y1, x2, y2, stroke: COL.yel, 'stroke-width': 2 }, svg); el('text', { x, y: y + 4, class: 'fk-lab fk-lab--s', fill: COL.yel, style: 'font-size:10.5px' }, svg, t); }); }
      const f = Math.max(-0.03, Math.min(1.03, frac)), [x, y] = at(f, R - 2), [tx, ty] = at(f, -20), nc = over ? COL.cur : COL.yel;
      el('line', { x1: tx, y1: ty, x2: x, y2: y, stroke: nc, 'stroke-width': 3.2, 'stroke-linecap': 'round' }, svg);
      el('circle', { cx: tx, cy: ty, r: 4.5, fill: nc }, svg);
      el('circle', { cx: PX, cy: PY, r: 9, fill: COL.navy, stroke: nc, 'stroke-width': 3 }, svg); el('circle', { cx: PX, cy: PY, r: 2.6, fill: nc }, svg);
      if (over) { const t = 'over the full scale!', w = textW(t, 12.5) + 14; el('rect', { x: PX - w / 2, y: PY - 84, width: w, height: 21, rx: 10.5, fill: COL.cur }, svg); el('text', { x: PX, y: PY - 69, class: 'fk-lab', fill: COL.navy, style: 'stroke:none;font-size:12.5px' }, svg, t); }
    }
    const wire = (pts, col, wd) => el('path', { d: 'M' + pts.map(p => p.join(' ')).join('L'), fill: 'none', stroke: col || COL.sky, 'stroke-width': wd || 2.6, 'stroke-linejoin': 'round' }, svg);
    const res = (x, y, len, lab, col, variable) => { let d = `M${x} ${y}`; const k = len / 8; for (let i = 1; i <= 7; i++) d += `L${x + i * k} ${y + (i % 2 ? -7 : 7)}`; d += `L${x + len} ${y}`; el('path', { d, fill: 'none', stroke: col || COL.sky, 'stroke-width': 2.6, 'stroke-linejoin': 'round' }, svg);
      if (variable) { el('line', { x1: x + 4, y1: y + 14, x2: x + len - 4, y2: y - 14, stroke: COL.yel, 'stroke-width': 2 }, svg); arrowHead(svg, x + len - 4, y - 14, Math.atan2(-28, len - 8), COL.yel, 7); }
      if (lab) el('text', { x: x + len / 2, y: y + 24, class: 'fk-lab fk-lab--s', fill: col || COL.sky }, svg, lab); };
    const gal = (x, y, lab) => { el('circle', { cx: x, cy: y, r: 17, fill: COL.navy, stroke: COL.sky, 'stroke-width': 2.6 }, svg); el('text', { x, y: y + 5, class: 'fk-lab', fill: COL.sky }, svg, 'G'); if (lab) el('text', { x, y: y - 24, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, lab); };
    const cur = (x, y, dir, txt, col) => { arrowHead(svg, x, y, dir, col || COL.cur, 8); if (txt) el('text', { x, y: y - 10, class: 'fk-lab fk-lab--s', fill: col || COL.cur }, svg, txt); };
    const term = (x, y, t) => { el('circle', { cx: x, cy: y, r: 5, fill: COL.navy, stroke: COL.mint, 'stroke-width': 2.4 }, svg); if (t) el('text', { x, y: y + 20, class: 'fk-lab fk-lab--s', fill: COL.mint }, svg, t); };

    function draw() {
      svg.innerHTML = ''; const s = P[mode]; let msg = '', ok = false;
      if (mode === 'galvo') {
        const frac = .5 + s.I / (2 * s.Ig), over = Math.abs(s.I) > s.Ig;
        dial([[0, '−50'], [.25, '−25'], [.5, '0'], [.75, '25'], [1, '50']], frac, over, null, 'μA');
        if (!lite) { wire([[60, 240], [193, 240]]); wire([[227, 240], [360, 240]]); gal(210, 240, 'R_g = 50 Ω'); term(60, 240, '+'); term(360, 240, '−');
          if (Math.abs(s.I) > 1e-9) cur(s.I > 0 ? 130 : 290, 240, s.I > 0 ? 0 : Math.PI, amp(Math.abs(s.I))); }
        const th = Math.max(-1, Math.min(1, s.I / s.Ig)) * 60;
        msg = `I = ${amp(s.I)} → θ = <b>${Math.round(th)}°</b> ${s.I > 0 ? '(right)' : s.I < 0 ? '(left)' : ''} · sensitivity = θ / I = <b>${nice(60 / (s.Ig * 1e6))} deg/μA</b>` + (over ? '<br><span class="ar" style="color:#FF8A7A">التيار أكبر من أقصى تيار ← الإبرة بتخبط والسوستة ممكن تبوظ والملف يسخن</span>' : '');
        s._o[0].textContent = amp(s.I);
      }
      if (mode === 'ammeter') {
        const Ig = s.Rs === Infinity ? s.I : s.I * s.Rs / (s.Rg + s.Rs), Is = s.I - Ig, rng = s.Rs === Infinity ? s.Ig : F.ammeterRange(s.Ig, s.Rg, s.Rs), over = Ig > s.Ig * 1.001;
        dial([[0, '0'], [.5, nice(rng / 2)], [1, nice(rng)]], Ig / s.Ig, over, null, 'A');
        if (!lite) { term(40, 240, ''); wire([[40, 240], [92, 240]], COL.cur); wire([[92, 240], [92, 205], [193, 205]], COL.cur, 1.6 + 5 * Ig / Math.max(s.I, 1e-9)); wire([[227, 205], [330, 205], [330, 240]], COL.cur, 1.6 + 5 * Ig / Math.max(s.I, 1e-9)); gal(210, 205, '');
          el('text', { x: 210, y: 236, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, 'R_g = ' + ohm(s.Rg));
          if (s.Rs !== Infinity) { wire([[92, 240], [92, 272], [170, 272]], COL.cur, 1.6 + 5 * Is / Math.max(s.I, 1e-9)); res(170, 272, 80, '', COL.mint); wire([[250, 272], [330, 272], [330, 240]], COL.cur, 1.6 + 5 * Is / Math.max(s.I, 1e-9)); el('text', { x: 210, y: 298, class: 'fk-lab fk-lab--s', fill: COL.mint }, svg, 'R_s = ' + ohm(s.Rs) + ' · I_s = ' + amp(Is)); }
          wire([[330, 240], [380, 240]], COL.cur); term(380, 240, ''); cur(66, 240, 0, 'I = ' + amp(s.I)); cur(150, 205, 0, 'I_g = ' + amp(Ig)); }
        msg = s.Rs === Infinity ? `<span class="ar">من غير مجزّئ الجهاز يستحمل لحد</span> <b>${amp(s.Ig)}</b> <span class="ar">بس</span>` : `Rs = IgRg / (I − Ig) → range = Ig(Rg + Rs) / Rs = <b>${amp(rng)}</b> · R<sub>ammeter</sub> = ${ohm(F.parallel(s.Rg, s.Rs))}`;
        if (over) msg += '<br><span class="ar" style="color:#FF8A7A">التيار اللي في الملف أكبر من I<sub>g</sub> ← الإبرة بتخبط في الآخر، صغّر R<sub>s</sub></span>';
        s._o[0].textContent = ohm(s.Rs); s._o[1].textContent = amp(s.I); ok = !over && s.I > 0;
      }
      if (mode === 'voltmeter') {
        const Rt = s.Rg + s.Rm, Ig = s.V / Rt, rng = F.voltmeterRange(s.Ig, s.Rg, s.Rm), over = Ig > s.Ig * 1.001;
        dial([[0, '0'], [.5, nice(rng / 2)], [1, nice(rng)]], Ig / s.Ig, over, null, 'V');
        if (!lite) { term(40, 222, 'a'); wire([[40, 222], [133, 222]], COL.cur); gal(150, 222, 'R_g = ' + ohm(s.Rg)); wire([[167, 222], [215, 222]], COL.cur);
          if (s.Rm > 0) res(215, 222, 90, 'R_m = ' + ohm(s.Rm), COL.mint); else wire([[215, 222], [305, 222]], COL.cur); wire([[305, 222], [380, 222]], COL.cur); term(380, 222, 'b'); cur(95, 222, 0, 'I_g = ' + amp(Ig));
          el('path', { d: `M40 262L40 278L380 278L380 262`, fill: 'none', stroke: COL.dim, 'stroke-width': 1.6 }, svg); el('text', { x: 210, y: 296, class: 'fk-lab fk-lab--s', fill: COL.yel }, svg, `V = ${nice(s.V)} V = V_g (${nice(Ig * s.Rg)} V) + V_m (${nice(Ig * s.Rm)} V)`); }
        msg = s.Rm === 0 ? `<span class="ar">من غير مضاعف الجهاز يقيس لحد</span> V = IgRg = <b>${nice(s.Ig * s.Rg)} V</b> <span class="ar">بس</span>` : `range = Ig(Rg + Rm) = <b>${nice(rng)} V</b> · R<sub>voltmeter</sub> = ${ohm(Rt)}`;
        if (over) msg += '<br><span class="ar" style="color:#FF8A7A">الجهد أكبر من مدى الجهاز ← كبّر R<sub>m</sub></span>';
        s._o[0].textContent = ohm(s.Rm); s._o[1].textContent = nice(s.V) + ' V'; ok = !over && s.V > 0;
      }
      if (mode === 'ohmmeter') {
        const R0 = s.Rg + s.Rc + s.Rv, Rx = s.probes === 'short' ? 0 : s.probes === 'open' ? Infinity : s.Rx, I = Rx === Infinity ? 0 : s.VB / (R0 + Rx), over = I > s.Ig * 1.001;
        dial([[0, '0'], [.5, '200'], [1, '400']], I / s.Ig, over, [[0, '∞'], [.25, '11.25k'], [.5, '3750'], [.75, '1250'], [1, '0']], 'μA');
        if (!lite) { const y = 208; el('line', { x1: 60, y1: y - 12, x2: 60, y2: y + 12, stroke: COL.sky, 'stroke-width': 3 }, svg); el('line', { x1: 68, y1: y - 6, x2: 68, y2: y + 6, stroke: COL.sky, 'stroke-width': 5 }, svg);
          el('text', { x: 64, y: y - 18, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, '1.5 V'); wire([[40, y], [60, y]]); wire([[68, y], [92, y]]); res(92, y, 64, 'R_c 3000'); wire([[156, y], [172, y]]); res(172, y, 64, 'R_v ' + Math.round(s.Rv), COL.yel, true); wire([[236, y], [262, y]]); gal(279, y, ''); el('text', { x: 279, y: y + 34, class: 'fk-lab fk-lab--s', fill: COL.sky }, svg, 'R_g 250');
          wire([[296, y], [380, y], [380, 262]]); wire([[40, y], [40, 262]]); term(40, 262, ''); term(380, 262, '');
          if (s.probes === 'short') wire([[40, 262], [40, 284], [380, 284], [380, 262]], COL.mint, 3);
          if (s.probes === 'rx') { wire([[40, 262], [40, 284], [170, 284]], COL.mint); res(170, 284, 80, '', COL.mint); wire([[250, 284], [380, 284], [380, 262]], COL.mint); el('text', { x: 210, y: 270, class: 'fk-lab fk-lab--s', fill: COL.mint }, svg, 'R_x = ' + ohm(s.Rx)); }
          if (I > 0) cur(330, y, 0, amp(I)); }
        const zeroed = Math.abs(s.Rv - 500) <= 15;
        msg = `R' = Rg + Rc + Rv = ${ohm(R0)} · I = V<sub>B</sub> / (R' + Rx) = <b>${amp(I)}</b> → ${(I / s.Ig).toFixed(2)} of the scale` + (s.probes === 'rx' ? (zeroed ? ` → reads <b>${ohm(s.Rx)}</b>` : '<br><span class="ar" style="color:#FFA94D">الجهاز مش متصفّر ← القراية على تدريج الأوم غلط. صفّره الأول</span>') : s.probes === 'short' ? (zeroed ? ' <span class="ar">← اتصفّر ✓</span>' : '') : ' <span class="ar">(دايرة مفتوحة ← ∞)</span>');
        s._o[0].textContent = Math.round(s.Rv) + ' Ω'; s._o[1].textContent = ohm(s.Rx); ok = s.probes === 'short' ? zeroed : s.probes === 'rx' && zeroed;
        s._b.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === s.probes));
      }
      read.innerHTML = msg; read.classList.toggle('is-ok', ok);
      if (taskList) { (TASKS[mode] || []).forEach((t, i) => { if (t.ok(s)) done.add(i); }); taskList.querySelectorAll('li').forEach((li, i) => li.classList.toggle('is-done', done.has(i))); }
    }
    if (tabs) tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; mode = b.dataset.m; controls(); draw(); });
    controls(); draw();
  }

  window.FieldKit = { mountIn };
})();
