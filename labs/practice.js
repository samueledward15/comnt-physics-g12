/* Comnt Physics G12 · Practice: a question bank whose numbers change every time.
 * Each question is a template: make(R) → { q, fig?, ans, unit, choices?, sol, traps? }.
 *   num  : the student types a number; the answer comes from the formula itself, so new numbers are always right.
 *   mcq  : choices [{ t, ok?, why? }] are shuffled; a wrong choice can carry its own trap note (why).
 *   traps: [{ v, ar }] a typed value that matches a known slip (forgot to convert minutes…) gets that note.
 * Banks register with ComntPractice.add(chapterId, lessonId, lessonTitle, [templates]).
 * Routes: #home · #l11a (a round of one lesson) · #test-ch1 (chapter test) · #review (the ones you got wrong). */
(function () {
  'use strict';
  const BANK = {}, ORDER = [], CHAP = {};
  const KEY = 'comnt:g12:practice';
  const ROUND = 8, TEST = 15;

  // ---------- numbers ----------
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const sup = n => String(n).split('').map(c => SUP[c] || c).join('');
  function fmt(v, sig) {   // 0.005 → 5 × 10⁻³ only when it is really small or large
    sig = sig || 3; if (!isFinite(v)) return '—'; if (v === 0) return '0';
    const a = Math.abs(v), e = Math.floor(Math.log10(a));
    if (e >= -2 && e < 5) return String(+v.toPrecision(sig));
    const m = +(v / Math.pow(10, e)).toPrecision(sig);
    return (m === 1 ? '' : m === -1 ? '−' : String(m).replace('-', '−') + ' × ') + '10' + sup(e);
  }
  function parse(s) {   // "5e-3", "5×10^-3", "5x10-3", "5 * 10⁻³", "2,5", "−4" → number (NaN if not a number)
    if (s == null) return NaN;
    s = String(s).trim().replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, m => '^' + m.split('').map(c => '0123456789-'['⁰¹²³⁴⁵⁶⁷⁸⁹⁻'.indexOf(c)]).join(''))
      .replace(/[−–]/g, '-').replace(/,/g, '.').replace(/\s+/g, '').replace(/[a-zA-Ωμ]+$/u, '');
    let m = s.match(/^([-+]?\d*\.?\d+)(?:[x×*]10\^?([-+]?\d+))?$/i);
    if (m) return parseFloat(m[1]) * (m[2] != null ? Math.pow(10, +m[2]) : 1);
    m = s.match(/^([-+]?\d*\.?\d+)e([-+]?\d+)$/i); if (m) return parseFloat(s);
    m = s.match(/^10\^?([-+]?\d+)$/); if (m) return Math.pow(10, +m[1]);
    m = s.match(/^([-+]?\d+)\/(\d+)$/); if (m) return +m[1] / +m[2];
    return NaN;
  }
  const close = (a, b, tol) => isFinite(a) && (Math.abs(a - b) <= (tol == null ? 0.02 : tol) * Math.abs(b) || Math.abs(a - b) < 1e-12);

  // ---------- randomness (seeded per question so "show again" repeats the same numbers) ----------
  function rng(seed) { let s = seed >>> 0 || 1; const r = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    const R = { r, int: (a, b) => a + Math.floor(r() * (b - a + 1)), pick: arr => arr[Math.floor(r() * arr.length)], step: (a, b, st) => +(a + st * Math.floor(r() * (Math.round((b - a) / st) + 1))).toFixed(6),
      shuffle: arr => { const o = arr.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; } };
    return R; }

  // ---------- progress (on this device only) ----------
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
  const save = st => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } };
  function mark(id, ok) { const st = load(), o = st[id] || { n: 0, ok: 0 }; o.n++; if (ok) o.ok++; o.last = ok ? 1 : 0; o.t = Date.now(); st[id] = o; save(st); }
  const mastery = lid => { const st = load(), qs = BANK[lid].qs; return qs.filter(q => st[q.id] && st[q.id].last === 1).length / qs.length; };
  const wrongIds = () => { const st = load(); return ORDER.flatMap(l => BANK[l].qs).filter(q => st[q.id] && st[q.id].last === 0); };

  // ---------- small drawings used by the questions ----------
  const NS = 'http://www.w3.org/2000/svg';
  /* graph({ x: {max, step, label, sq}, y: {...}, lines: [{pts: [[x,y],…], col, name}], shade?: [[x,y]…], ticks: true }) → svg string.
     Squares-only axes (no numbers) when x.sq / y.sq: the book's "count the squares" questions. */
  function graph(g) {
    const W = 360, H = 250, L = 46, T = 28, PW = 280, PH = 180, X = x => L + x / g.x.max * PW, Y = y => T + PH - y / g.y.max * PH;
    let s = `<svg viewBox="0 0 ${W} ${H}" class="pq-graph" role="img" aria-label="graph">`;
    s += `<rect x="${L}" y="${T}" width="${PW}" height="${PH}" fill="rgba(201,230,255,.04)"/>`;
    for (let x = 0; x <= g.x.max + 1e-9; x += g.x.step) s += `<line x1="${X(x)}" y1="${T}" x2="${X(x)}" y2="${T + PH}" stroke="rgba(201,230,255,.16)"/>` + (g.x.sq ? '' : `<text x="${X(x)}" y="${T + PH + 20}" class="pq-t" text-anchor="middle">${+x.toFixed(3)}</text>`);
    for (let y = 0; y <= g.y.max + 1e-9; y += g.y.step) s += `<line x1="${L}" y1="${Y(y)}" x2="${L + PW}" y2="${Y(y)}" stroke="rgba(201,230,255,.16)"/>` + (g.y.sq || !y ? '' : `<text x="${L - 8}" y="${Y(y) + 5}" class="pq-t" text-anchor="end">${+y.toFixed(3)}</text>`);
    if (g.shade) s += `<path d="M${g.shade.map(p => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('L')}Z" fill="rgba(239,211,73,.22)"/>`;
    s += `<path d="M${L} ${T + PH}H${L + PW + 14}M${L} ${T + PH}V${T - 12}" stroke="#C9E6FF" stroke-width="2.6" stroke-linecap="round"/><path d="M${L + PW + 22} ${T + PH}l-10 -5.5v11zM${L} ${T - 20}l-5.5 10h11z" fill="#C9E6FF"/>`;
    s += `<text x="${L + PW + 22}" y="${T + PH - 10}" class="pq-t pq-t--b" text-anchor="end">${g.x.label}</text><text x="${L + 12}" y="${T - 8}" class="pq-t pq-t--b">${g.y.label}</text>`;
    (g.lines || []).forEach(ln => { s += `<path d="M${ln.pts.map(p => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('L')}" fill="none" stroke="${ln.col || '#EFD349'}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`;
      if (ln.name) { const p = ln.pts[ln.pts.length - 1]; s += `<text x="${Math.min(X(p[0]) + 8, W - 4)}" y="${Y(p[1]) + 5}" class="pq-t pq-t--b" fill="${ln.col || '#EFD349'}" text-anchor="${X(p[0]) + 24 > W ? 'end' : 'start'}">${ln.name}</text>`; } });
    return s + '</svg>';
  }
  // a circuit from ComntCircuit parts, drawn after the card is on the page
  const circuit = (parts, opts) => ({ circuit: parts, opts: opts || {} });

  // ---------- registration ----------
  function add(ch, lid, title, num, qs) {
    if (!BANK[lid]) { BANK[lid] = { ch, title, num, qs: [] }; ORDER.push(lid); (CHAP[ch] = CHAP[ch] || []).push(lid); }
    qs.forEach((q, i) => { q.id = q.id || `${lid}-${i + 1}`; q.lid = lid; BANK[lid].qs.push(q); });
  }

  // ---------- UI ----------
  const $ = (s, r) => (r || document).querySelector(s);
  const main = () => $('#pq');
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const icon = n => (window.ComntIcons ? ComntIcons.line(n) : '');
  const ring = (f, big) => { const r = big ? 26 : 19, c = 2 * Math.PI * r, sz = (r + 6) * 2; return `<svg class="pq-ring" viewBox="0 0 ${sz} ${sz}" width="${sz}" height="${sz}" aria-hidden="true"><circle cx="${sz / 2}" cy="${sz / 2}" r="${r}" fill="none" stroke="#E4EEF7" stroke-width="6"/><circle cx="${sz / 2}" cy="${sz / 2}" r="${r}" fill="none" stroke="${f >= .8 ? '#2C9B5E' : '#EFD349'}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(c * f).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${sz / 2} ${sz / 2})"/><text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" font-size="${big ? 15 : 12}" font-weight="800" fill="#013869">${Math.round(f * 100)}%</text></svg>`; };

  function home() {
    const w = wrongIds().length;
    let h = `<section class="pq-hero"><h2>Practice</h2><p class="ar">كل مرة تفتح سؤال، الأرقام بتتغير. يعني بتتدرب على <strong>الطريقة</strong> مش على الرقم. جاوب، وبعدها شوف الحل خطوة بخطوة.</p>
      ${w ? `<a class="pq-btn pq-btn--org" href="#review">${icon('replay')} <span>Review my mistakes · <b>${w}</b></span></a>` : ''}</section>`;
    Object.entries(CHAP).forEach(([ch, lids]) => {
      const done = lids.reduce((t, l) => t + mastery(l), 0) / lids.length;
      h += `<section class="pq-chap"><div class="pq-chap__h">${ring(done, true)}<div><h3>${CHAPTER_TITLE[ch] || ch}</h3><a class="pq-btn" href="#test-${ch}">${icon('target')} <span>Chapter test · ${TEST} questions</span></a></div></div><div class="pq-list">`;
      lids.forEach(l => { const b = BANK[l]; h += `<a class="pq-row" href="#${l}">${ring(mastery(l))}<span><b>${b.num}</b> ${b.title}<small>${b.qs.length} question types</small></span>${icon('right')}</a>`; });
      h += '</div></section>';
    });
    main().innerHTML = h; document.title = 'Practice · Comnt Physics G12'; scrollTo(0, 0);
  }

  let S = null;   // the current session
  function start(kind, list, title) {
    const R = rng((Date.now() ^ (Math.random() * 1e9)) >>> 0);
    let qs = R.shuffle(list); if (kind === 'test') qs = spread(qs, TEST); else if (kind === 'round') qs = qs.slice(0, ROUND);
    S = { kind, title, qs: qs.map(q => ({ q, seed: R.int(1, 2e9) })), i: 0, score: 0, wrong: [] };
    show();
  }
  function spread(qs, n) {   // a chapter test takes questions from every lesson, not just the first few
    const by = {}; qs.forEach(q => (by[q.lid] = by[q.lid] || []).push(q)); const out = [], keys = Object.keys(by);
    for (let k = 0; out.length < n && k < 99; k++) keys.forEach(l => { if (out.length < n && by[l][k]) out.push(by[l][k]); });
    return out;
  }

  function show() {
    const it = S.qs[S.i], q = it.q, R = rng(it.seed), d = q.make(R), b = BANK[q.lid];
    it.d = d; it.done = false; it.tries = 0;
    let choices = '';
    if (q.type === 'mcq') { it.order = R.shuffle(d.choices.map((c, i) => i)); choices = `<div class="pq-choices">${it.order.map((i, k) => `<button type="button" class="pq-choice" data-i="${i}"><i>${'abcd'[k]}</i><span>${d.choices[i].t}</span></button>`).join('')}</div>`; }
    const input = q.type === 'num' ? `<form class="pq-ans" autocomplete="off"><label class="pq-ans__l">${d.ask || 'Your answer'}</label><div class="pq-ans__row"><input inputmode="decimal" enterkeyhint="done" placeholder="e.g. 2.5 or 2.5×10^-3" aria-label="Your answer"><span class="pq-unit">${d.unit || ''}</span></div><button class="pq-btn pq-btn--yel" type="submit">Check</button></form>` : '';
    main().innerHTML = `
      <div class="pq-top"><a class="pq-x" href="#home" aria-label="Stop and go back">${icon('cross')}</a><div class="pq-bar"><i style="width:${(S.i / S.qs.length * 100).toFixed(1)}%"></i></div><b>${S.i + 1} / ${S.qs.length}</b></div>
      <article class="pq-card">
        <div class="pq-tag">${b.num} · ${S.title}</div>
        <div class="pq-q">${d.q}</div>
        ${d.fig ? `<div class="pq-fig">${typeof d.fig === 'string' ? d.fig : '<svg class="pq-cc"></svg>'}</div>` : ''}
        ${choices}${input}
        <div class="pq-fb" aria-live="polite"></div>
      </article>`;
    if (d.fig && d.fig.circuit && window.ComntCircuit) ComntCircuit.view($('.pq-cc'), d.fig.circuit, Object.assign({ labels: true, flow: 'off' }, d.fig.opts));
    if (q.type === 'mcq') main().querySelectorAll('.pq-choice').forEach(btn => btn.onclick = () => pickChoice(btn));
    else { const f = $('.pq-ans'), inp = $('input', f); f.onsubmit = e => { e.preventDefault(); checkNum(inp); }; setTimeout(() => inp.focus({ preventScroll: true }), 50); }
    if (window.ComntBidi) ComntBidi.scan && ComntBidi.scan(main());
    scrollTo(0, 0);
  }

  function solution(d) {
    return `<details class="pq-sol"${d.open ? ' open' : ''}><summary>${icon('play')} <span>Show the solution</span></summary><ol>${d.sol.map(l => /^ar:/.test(l) ? `<li class="ar">${l.slice(3)}</li>` : `<li>${l}</li>`).join('')}</ol></details>`;
  }
  function finish(ok, note) {
    const it = S.qs[S.i]; if (it.done) return; it.done = true;
    mark(it.q.id, ok); if (ok) S.score++; else S.wrong.push(it.q);
    const fb = $('.pq-fb'), d = it.d;
    fb.className = 'pq-fb ' + (ok ? 'is-ok' : 'is-bad');
    fb.innerHTML = `<div class="pq-verdict">${icon(ok ? 'check' : 'cross')} <b>${ok ? 'Correct!' : 'Not quite'}</b>${ok ? '' : ` <span>· answer: <strong>${d.show || fmt(d.ans) + (d.unit ? ' ' + d.unit : '')}</strong></span>`}</div>
      ${note ? `<p class="ar pq-trap"><b>الفخ:</b> ${note}</p>` : ''}${solution(Object.assign({ open: !ok }, d))}
      <button type="button" class="pq-btn pq-btn--navy pq-next">${S.i + 1 < S.qs.length ? 'Next question' : 'See my score'} ${icon('right')}</button>`;
    $('.pq-next').onclick = () => { if (S.i + 1 < S.qs.length) { S.i++; show(); } else end(); };
    $('.pq-next').focus({ preventScroll: true });
    fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  function checkNum(inp) {
    const it = S.qs[S.i], d = it.d, v = parse(inp.value); if (it.done) return;
    if (!isFinite(v)) { const fb = $('.pq-fb'); fb.className = 'pq-fb is-hint'; fb.innerHTML = '<p class="ar">اكتب رقم بس، زي <span class="en">2.5</span> أو <span class="en">2.5×10^-3</span>.</p>'; return; }
    inp.disabled = true; $('.pq-ans button').disabled = true;
    const ok = close(v, d.ans, d.tol);
    let note = ''; if (!ok && d.traps) { const t = d.traps.find(t => !close(t.v, d.ans, d.tol) && close(v, t.v, d.tol)); if (t) note = t.ar; }
    inp.classList.add(ok ? 'is-ok' : 'is-bad');
    finish(ok, note);
  }
  function pickChoice(btn) {
    const it = S.qs[S.i], d = it.d; if (it.done) return;
    const c = d.choices[+btn.dataset.i];
    main().querySelectorAll('.pq-choice').forEach(b => { b.disabled = true; const cc = d.choices[+b.dataset.i]; if (cc.ok) b.classList.add('is-ok'); });
    if (!c.ok) btn.classList.add('is-bad');
    d.show = d.show || d.choices.find(x => x.ok).t;
    finish(!!c.ok, c.ok ? '' : c.why || '');
  }
  function end() {
    const n = S.qs.length, f = S.score / n;
    const msg = f === 1 ? 'ممتاز! كله صح. جرّب تاني بأرقام جديدة، أو روح للدرس اللي بعده.' : f >= .7 ? 'شغل حلو! بص على الحلول اللي غلطت فيها وجرّب تاني.' : 'ولا يهمك، ده تدريب. ارجع للدرس للجزء اللي وقعت فيه، وبعدين جرّب تاني بأرقام جديدة.';
    main().innerHTML = `<section class="pq-end">${ring(f, true)}<h2>${S.score} / ${n}</h2><p class="ar">${msg}</p>
      <div class="pq-acts">${S.wrong.length ? `<button type="button" class="pq-btn pq-btn--org" id="pq-again-wrong">${icon('replay')} <span>Redo my mistakes (${S.wrong.length})</span></button>` : ''}
      <button type="button" class="pq-btn pq-btn--yel" id="pq-again">${icon('replay')} <span>New numbers, same questions</span></button>
      <a class="pq-btn" href="#home">${icon('left')} <span>All lessons</span></a></div></section>`;
    const prev = S;
    $('#pq-again').onclick = () => start(prev.kind, prev.qs.map(x => x.q), prev.title);
    if ($('#pq-again-wrong')) $('#pq-again-wrong').onclick = () => start('review', prev.wrong, 'Your mistakes');
    scrollTo(0, 0);
  }

  function route() {
    const h = location.hash.slice(1) || 'home';
    if (h === 'home') return home();
    if (h === 'review') { const w = wrongIds(); return w.length ? start('review', w, 'Your mistakes') : home(); }
    if (h.startsWith('test-')) { const ch = h.slice(5); if (CHAP[ch]) return start('test', CHAP[ch].flatMap(l => BANK[l].qs), 'Chapter test'); }
    if (BANK[h]) return start('round', BANK[h].qs, BANK[h].title.replace(/&amp;/g, '&'));
    home();
  }
  const CHAPTER_TITLE = { ch1: "Ch 1 · Electric Current & Ohm's Law", ch2: 'Ch 2 · Magnetic Effects & Measuring Instruments', ch3: 'Ch 3 · Electromagnetic Induction', ch4: 'Ch 4 · Alternating Current Circuits' };

  window.ComntPractice = { add, fmt, parse, close, graph, circuit, rng, sup, BANK };
  addEventListener('hashchange', route);
  addEventListener('DOMContentLoaded', route);
})();
