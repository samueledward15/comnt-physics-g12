/* ============================================================
   Comnt Lesson v1 — turns plain lesson HTML into a Comnt app.
   1) Reads the course tree from the page (.cl-folder / .cl-unit / section[data-step])
      and builds the Comnt Nav config — no config to write by hand.
   2) Brings the lesson components to life: Dr. Mint bubbles, predict,
      4-step examples, quizzes, tap-to-hear terms, light YouTube embeds, comments.
   Load order at the end of <body>: comnt-lesson.js, then comnt-nav.js.
   ============================================================ */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const AR = (document.documentElement.lang || 'ar').slice(0, 2) !== 'en';
  const course = $('#course');
  if (!course) return;
  const BASE = course.dataset.assets || 'comnt/';
  // Dr. Mint: animated poses unless the reader asked for less motion (brand kit v1.2, still/ + live/)
  const MINT = pose => `${BASE}mint/${document.documentElement.dataset.motion === 'off' ? 'still' : 'live'}/${pose}.svg`;
  const STORE = course.dataset.store || 'comnt:' + location.pathname;

  // ---------- Step names (Arabic / English) ----------
  const STEP = {
    hook:      ['question', 'سؤال الدرس', 'Lesson question'],
    goals:     ['target', 'الأهداف', 'Objectives'],
    predict:   ['think', 'توقّع الأول', 'Predict first'],
    explore:   ['flask', 'استكشف بإيدك', 'Explore'],
    concept:   ['bulb', 'المفهوم', 'Concept'],
    example:   ['steps', 'مثال محلول', 'Worked example'],
    try:       ['pencil', 'جرّب!', 'Try this!'],
    irl:       ['globe', 'في حياتك', 'In real life'],
    khamseena: ['tea', 'في الخمسينة', 'Tea break'],
    trap:      ['warning', 'فخ امتحان!', 'Exam trap!'],
    summary:   ['bookmark', 'الملخص', 'Summary'],
    challenge: ['trophy', 'تحدّي!', 'Challenge!'],
    quiz:      ['quiz', 'الكويز', 'Quiz'],
    video:     ['video', 'فيديوهات', 'Videos'],
    comment:   ['comment', 'سيب كومنت', 'Leave a comment'],
  };
  const stepName = k => (STEP[k] || ['', k, k])[AR ? 1 : 2];
  const T = AR
    ? { next: 'الخطوة الجاية', hint: 'محتاج تلميح؟', score: 'نتيجتك', retry: 'حل تاني', copy: 'انسخ الكومنت', copied: 'اتنسخ ✓', saved: 'متحفظ على جهازك', commentQ: 'إيه أكتر حاجة فهمتها؟ وإيه اللي لسه مش واضح؟ اكتب سؤالك هنا.', best: 'أحسن نتيجة', right: 'صح!', wrong: 'مش دي', nextQ: 'السؤال الجاي ←', seeScore: 'شوف نتيجتك' }
    : { next: 'Next step', hint: 'Need a hint?', score: 'Your score', retry: 'Try again', copy: 'Copy comment', copied: 'Copied ✓', saved: 'Saved on this device', commentQ: 'What clicked? What is still unclear? Write your question here.', best: 'Best', right: 'Right!', wrong: 'Not this one', nextQ: 'Next question →', seeScore: 'See your score' };
  let S; try { S = JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { S = {}; }
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) {} };

  // ---------- Course tree → ids, tags, comment steps ----------
  // A lesson marked data-soon shows as a greyed row ("Soon") in its folder; it has no steps yet
  const units = $$('.cl-unit', course).filter(u => !u.hasAttribute('data-soon'));
  units.forEach((u, ui) => {
    if (!u.id) u.id = 'u' + (u.dataset.id || ui + 1);
    const uid = u.dataset.id || u.id;
    if (!u.hasAttribute('data-nocomment') && !$(':scope > section[data-step="comment"]', u)) {
      const c = document.createElement('section'); c.dataset.step = 'comment'; u.appendChild(c);
    }
    const seen = {};
    $$(':scope > section[data-step]', u).forEach(sec => {
      const k = sec.dataset.step;
      seen[k] = (seen[k] || 0) + 1;
      if (!sec.id) sec.id = uid + '-' + k + (seen[k] > 1 ? '-' + seen[k] : '');
      if (!sec.hasAttribute('data-notag') && !$(':scope > .cl-tag', sec)) {
        const tag = document.createElement('span');
        tag.className = 'cl-tag'; tag.innerHTML = (window.ComntIcons ? ComntIcons.line((STEP[k] || [''])[0]) : '') + `<span>${sec.dataset.tag || stepName(k)}</span>`;
        sec.prepend(tag);
      }
    });
  });

  // ---------- Mixed Arabic + English/maths: keep each Latin run in reading order ----------
  // Inside Arabic text, "5 × 10⁻⁵ T" or "R<sub>g</sub> = 50 Ω" would otherwise be flipped by the bidi algorithm.
  const ARB = /[؀-ۿ]/;
  const LAT = /[A-Za-z0-9ℓͰ-Ͽ⁰-₟°²³¹½¼¾⅐-⅟∞⊙⊗]/;
  const RUN = /[A-Za-z0-9ℓ′″Ͱ-Ͽ⁰-₟°²³¹¼-¾⅐-⅟←-⇿∀-⋿⟹×·−\-+=\/().,:;%'’"~^*|\[\] ]+/g;
  const INLINE = /^(SUB|SUP|B|STRONG|I|EM|SPAN|CODE|SMALL|A|U)$/;
  // Which brackets belong to a formula? Pair them over the whole block ("(I<sub>1</sub> + I<sub>2</sub>)" spans several nodes):
  // a pair with no Arabic between is part of the formula; any other bracket stays with the Arabic text ("ص 13 (جـ)", "(الكلي 3.6 s)").
  function formulaBrackets(kids) {
    const s = kids.map(n => n.nodeType === 1 || n.nodeType === 3 ? n.textContent : '').join(''), own = new Set(), open = [];
    for (let i = 0; i < s.length; i++) {
      if (s[i] === '(') open.push(i);
      else if (s[i] === ')' && open.length) { const a = open.pop(); if (!ARB.test(s.slice(a, i))) own.add(a).add(i); }
    }
    return own;
  }
  function fixBidi(block) {
    if (block.closest('.cl-formula') && !block.matches('.cl-formula small, .cl-formula small *')) return;
    const nodes = Array.from(block.childNodes), own = formulaBrackets(nodes), out = []; let off = 0;
    nodes.forEach((n, ni) => {
      const base = off; if (n.nodeType === 1 || n.nodeType === 3) off += n.textContent.length;
      if (n.nodeType === 3) {
        const t = n.nodeValue; let last = 0; RUN.lastIndex = 0; let m;
        while ((m = RUN.exec(t))) {
          // cut the run at every bracket that belongs to the Arabic text, then keep the pieces that hold letters, numbers or formula brackets
          const cuts = [m.index - 1]; for (let i = 0; i < m[0].length; i++) if (/[()]/.test(m[0][i]) && !own.has(base + m.index + i)) cuts.push(m.index + i);
          cuts.push(m.index + m[0].length);
          for (let c = 1; c < cuts.length; c++) {
            const p = t.slice(cuts[c - 1] + 1, cuts[c]); if (!LAT.test(p) && !/[()]/.test(p)) continue;
            const lat = x => x && x.nodeType === 1 && LAT.test(x.textContent) && !ARB.test(x.textContent);
            const st = cuts[c - 1] + 1 + p.match(cuts[c - 1] < 0 && lat(nodes[ni - 1]) ? /^[\s.,:;]*/ : /^[\s.,:;·=≈∝]*/)[0].length, en = cuts[c] - p.match(cuts[c] === t.length && lat(nodes[ni + 1]) ? /[\s.,:;]*$/ : /[\s.,:;·=≈∝]*$/)[0].length;
            if (en <= st) continue;
            if (st > last) out.push({ t: t.slice(last, st) });
            out.push({ t: t.slice(st, en), lat: true }); last = en;
          }
        }
        if (last < t.length) out.push({ t: t.slice(last) });
      } else if (n.nodeType === 1) {
        if (n.matches('.cl-math, .en, .cl-term, [dir], bdi, br, img, svg, button, input')) out.push({ el: n, lat: !n.matches('br, img, svg, button, input') && !ARB.test(n.textContent) });
        else if (INLINE.test(n.tagName) && !ARB.test(n.textContent)) out.push({ el: n, lat: LAT.test(n.textContent) });
        else { if (INLINE.test(n.tagName)) fixBidi(n); else fixBidi(n); out.push({ el: n }); }
      } else out.push({ el: n });
    });
    if (!out.some(o => o.lat)) return;
    const frag = document.createDocumentFragment(); let grp = null;
    out.forEach((o, i) => {
      const joinable = o.lat || (grp && o.t != null && !o.t.trim() && out[i + 1] && out[i + 1].lat);
      if (joinable) {
        if (!grp) { grp = document.createElement('span'); grp.className = 'cl-ltr'; grp.dir = 'ltr'; }
        grp.appendChild(o.el || document.createTextNode(o.t));
      } else {
        if (grp) { frag.appendChild(grp); grp = null; }
        frag.appendChild(o.el || document.createTextNode(o.t));
      }
    });
    if (grp) frag.appendChild(grp);
    block.textContent = ''; block.appendChild(frag);
  }
  // (html[lang=ar] is the page itself, not an Arabic block: skip it when looking for an Arabic parent)
  $$('.ar, [lang="ar"]', course).forEach(el => { if (!el.parentElement.closest('.ar, [lang="ar"]:not(html)')) fixBidi(el); });

  // Lab instructions fold away on phones so the lab fits the screen
  $$('section[data-step="explore"]', course).forEach(sec => {
    const ps = $$(':scope > p, :scope > .cl-guide', sec); if (!ps.length) return;
    const d = document.createElement('details'); d.className = 'cl-howto'; if (innerWidth >= 900 && innerHeight >= 1000 && !$('.cl-guide', sec)) d.open = true;
    d.innerHTML = `<summary>${AR ? 'إزاي تستخدم المعمل؟' : 'How to use this lab'}</summary>`;
    const arab = ps.filter(p => p.tagName === 'P').every(p => p.classList.contains('ar')); if (arab) { d.classList.add('ar'); d.querySelector('summary').textContent = 'إزاي تستخدم المعمل؟'; }
    ps[0].before(d); ps.forEach(p => d.appendChild(p));
  });

  // ---------- Components ----------
  // Dr. Mint: <div class="cl-mint" data-pose="explain">نص</div>
  $$('.cl-mint').forEach(m => {
    if ($('img', m)) return;
    const pose = m.dataset.pose || 'explain';
    const txt = m.innerHTML; m.innerHTML = '';
    const img = new Image(); img.src = MINT(pose); img.alt = AR ? 'دكتور نعناع' : 'Dr. Mint'; img.width = 130; img.height = 150; img.loading = 'lazy';
    const b = document.createElement('div'); b.className = 'cl-bubble'; b.innerHTML = txt;
    m.append(img, b);
  });

  // A small Dr. Mint face in the corner of the steps where he reacts (brand: think = question, glare = exam trap, tea = tea break, happy = summary)
  const FACE = { predict: 'think', trap: 'glare', khamseena: 'tea', summary: 'happy' };
  $$('section[data-step]', course).forEach(sec => {
    const f = FACE[sec.dataset.step]; if (!f || $('.cl-mint', sec)) return;
    const i = new Image(); i.src = MINT('face-' + f); i.alt = ''; i.width = i.height = 84; i.loading = 'lazy'; i.className = 'cl-face'; sec.appendChild(i);
  });

  // Motion switch in the header
  $$('[data-cl-motion]').forEach(b => {
    const on = () => document.documentElement.dataset.motion !== 'off';
    const paint = () => { b.innerHTML = on() ? '<svg viewBox="0 0 24 24"><path d="M9 5v14M15 5v14"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>'; b.title = on() ? 'Stop the motion' : 'Start the motion'; b.setAttribute('aria-pressed', on()); };
    paint();
    b.addEventListener('click', () => {
      const v = on() ? 'off' : 'on'; document.documentElement.dataset.motion = v; try { localStorage.setItem('comnt:motion', v); } catch (e) { /* private mode */ }
      $$('img[src*="mint/live/"], img[src*="mint/still/"]').forEach(i => { i.src = i.src.replace(/mint\/(live|still)\//, `mint/${v === 'off' ? 'still' : 'live'}/`); }); paint();
    });
  });

  // Tap to hear: <span class="cl-term" data-say="Electric current">…</span>
  document.addEventListener('click', e => {
    const t = e.target.closest('.cl-term'); if (!t || !('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(t.dataset.say || t.textContent); u.lang = t.dataset.lang || 'en-US'; u.rate = .9;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  });

  // Option letters for predict + quiz
  $$('.cl-opts').forEach(o => $$('.cl-opt', o).forEach((b, i) => {
    if (b.tagName !== 'BUTTON') return;
    b.type = 'button';
    if (!$('.cl-letter', b) && $('sub, sup, b, i, bdi, span', b)) b.innerHTML = `<span>${b.innerHTML}</span>`;   // one text block: V<sub>B</sub> / 2r must not split into flex items
    if (!$('.cl-letter', b)) b.insertAdjacentHTML('afterbegin', `<span class="cl-letter">${(AR ? 'أبجد' : 'ABCD')[i] || i + 1}</span>`);
  }));

  // Predict: one try, then the explanation opens
  $$('.cl-predict').forEach(p => {
    p.addEventListener('click', e => {
      const b = e.target.closest('.cl-opt'); if (!b || p.classList.contains('is-done')) return;
      p.classList.add('is-done');
      $$('.cl-opt', p).forEach(x => { x.disabled = true; if (x.hasAttribute('data-right')) x.classList.add('is-right'); });
      b.classList.add('is-picked'); if (!b.hasAttribute('data-right')) b.classList.add('is-wrong');
    });
  });

  // Worked example: reveal one step at a time
  $$('.cl-steps[data-reveal]').forEach(ol => {
    const items = $$(':scope > li', ol);
    items.forEach((li, i) => { if (i > 0) li.classList.add('is-hidden'); });
    if (items.length < 2) return;
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'cl-btn cl-next-step'; btn.textContent = T.next + ' ↓';
    ol.after(btn);
    btn.addEventListener('click', () => {
      const n = items.find(li => li.classList.contains('is-hidden'));
      if (n) { n.classList.remove('is-hidden'); n.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
      if (!items.some(li => li.classList.contains('is-hidden'))) btn.remove();
    });
  });

  // Quiz: <div class="cl-quiz"><div class="cl-q" data-hint="…"><p>Q</p><div class="cl-opts"><button class="cl-opt" data-right>…</button>…</div><div class="cl-why">…</div></div></div>
  // One question on screen at a time (so the quiz fits one screen); dots show progress.
  $$('.cl-quiz').forEach((quiz, qi) => {
    const key = 'quiz:' + (quiz.closest('.cl-unit') || {}).id + ':' + qi;
    const qs = $$('.cl-q', quiz);
    qs.forEach((q, i) => {
      q.insertAdjacentHTML('afterbegin', `<span class="cl-q__n">${i + 1} / ${qs.length}</span>`);
      if (q.dataset.hint) {
        const opts = $('.cl-opts', q);
        opts.insertAdjacentHTML('beforebegin', `<button type="button" class="cl-hint">${T.hint}</button><div class="cl-hinttext">${q.dataset.hint}</div>`);
      }
    });
    const nav = document.createElement('div'); nav.className = 'cl-qnav';
    nav.innerHTML = `<div class="cl-qdots">${qs.map((_, i) => `<button type="button" aria-label="${i + 1}"></button>`).join('')}</div><button type="button" class="cl-btn cl-qnext" hidden></button>`;
    quiz.appendChild(nav);
    const dots = $$('.cl-qdots button', nav), nextBtn = $('.cl-qnext', nav);
    const score = document.createElement('div'); score.className = 'cl-score'; score.hidden = true; quiz.appendChild(score);
    let cur = 0;
    const show = i => {
      cur = i; score.hidden = true;
      qs.forEach((q, j) => { q.hidden = j !== i; });
      dots.forEach((d, j) => { d.className = (j === i ? 'is-cur ' : '') + (qs[j].dataset.ok === '1' ? 'is-ok' : qs[j].dataset.ok === '0' ? 'is-bad' : ''); });
      const done = qs[i].classList.contains('is-done'), last = i === qs.length - 1, all = qs.every(q => q.classList.contains('is-done'));
      nextBtn.hidden = !done || (last && !all);
      nextBtn.textContent = last ? T.seeScore : T.nextQ;
    };
    const finish = () => {
      const right = qs.filter(q => q.dataset.ok === '1').length;
      S[key] = Math.max(S[key] || 0, right); save();
      qs.forEach(q => { q.hidden = true; }); nextBtn.hidden = true;
      score.hidden = false;
      const face = right === qs.length ? 'starry' : right >= qs.length * .6 ? 'laugh' : 'think';
      score.innerHTML = `<img src="${MINT('face-' + face)}" alt="" width="92" height="92"><span>${T.score}</span><b>${right} / ${qs.length}</b><span>· ${T.best}: ${S[key]}</span><button type="button" class="cl-btn cl-btn--ghost" data-retry>${T.retry}</button>`;
    };
    quiz.addEventListener('click', e => {
      const h = e.target.closest('.cl-hint'); if (h) { h.nextElementSibling.classList.toggle('is-open'); return; }
      const d = e.target.closest('.cl-qdots button'); if (d) { show(dots.indexOf(d)); return; }
      if (e.target.closest('.cl-qnext')) {
        const nx = qs.findIndex((q, j) => j > cur && !q.classList.contains('is-done'));
        if (cur === qs.length - 1 || (nx < 0 && qs.every(q => q.classList.contains('is-done')) && cur === qs.length - 1)) finish(); else show(cur + 1);
        return;
      }
      if (e.target.closest('[data-retry]')) {
        qs.forEach(q => { q.classList.remove('is-done'); delete q.dataset.ok; $$('.cl-opt', q).forEach(x => { x.disabled = false; x.classList.remove('is-right', 'is-wrong', 'is-picked'); }); });
        show(0); return;
      }
      const b = e.target.closest('.cl-opt'); if (!b) return;
      const q = b.closest('.cl-q'); if (!q || q.classList.contains('is-done')) return;
      q.classList.add('is-done'); q.dataset.ok = b.hasAttribute('data-right') ? '1' : '0';
      $$('.cl-opt', q).forEach(x => { x.disabled = true; if (x.hasAttribute('data-right')) x.classList.add('is-right'); });
      b.classList.add('is-picked'); if (!b.hasAttribute('data-right')) b.classList.add('is-wrong');
      show(cur);
    });
    show(0);
  });

  // Light YouTube: <div class="cl-video" data-yt="VIDEO_ID" data-title="…"></div>
  $$('.cl-video[data-yt]').forEach(v => {
    const id = v.dataset.yt;
    v.setAttribute('role', 'button'); v.tabIndex = 0;
    v.style.backgroundImage = `url(https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg)`;
    if (v.dataset.title && !$('span', v)) v.insertAdjacentHTML('beforeend', `<span>${v.dataset.title}</span>`);
    const play = () => { if (v.classList.contains('is-playing')) return; v.classList.add('is-playing'); v.insertAdjacentHTML('beforeend', `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0${v.dataset.start ? '&start=' + parseInt(v.dataset.start, 10) : ''}" title="${v.dataset.title || 'YouTube'}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`); };
    v.addEventListener('click', play); v.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(); } });
  });

  // Tea glass for the khamseena step
  $$('.cl-khamseena').forEach(k => {
    if ($('svg', k)) return;
    k.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 64 80" aria-hidden="true"><path d="M10 14h44l-5 58a6 6 0 0 1-6 5H21a6 6 0 0 1-6-5z" fill="#FFFBF3" stroke="#22375C" stroke-width="3" stroke-linejoin="round"/><path d="M13 32h38l-3.6 39a4 4 0 0 1-4 3.6H20.6a4 4 0 0 1-4-3.6z" fill="#C4472F"/><path d="M19 58l2 16M27 58l1 17M37 58l-1 17M45 58l-2 16" stroke="#FFFBF3" stroke-width="2" opacity=".55"/><path d="M40 14c4-10 12-12 16-8-2 6-8 9-16 8z" fill="#7BB526" stroke="#22375C" stroke-width="2.5" stroke-linejoin="round"/></svg>');
  });

  // Comment step: a note saved on the device + copy to send to the teacher
  $$('section[data-step="comment"]').forEach(sec => {
    if ($('.cl-comment', sec)) return;
    const u = sec.closest('.cl-unit'), key = 'note:' + u.id, title = u.dataset.title || '';
    sec.insertAdjacentHTML('beforeend', `<h2>${stepName('comment')}</h2><div class="cl-mint" data-pose="tea"></div><div class="cl-comment"><label class="sr" for="${u.id}-note">${stepName('comment')}</label><textarea id="${u.id}-note" placeholder="${T.commentQ}"></textarea><div class="cl-row"><button type="button" class="cl-btn">${T.copy}</button><small>${T.saved}</small></div></div>`);
    const m = $('.cl-mint', sec), img = new Image(); img.src = MINT('tea'); img.alt = ''; img.width = 130; img.height = 150; img.loading = 'lazy';
    const b = document.createElement('div'); b.className = 'cl-bubble'; b.textContent = AR ? 'كل سؤال بتسأله بيقرّبك خطوة. مفيش سؤال تافه!' : 'Every question moves you forward. No silly questions!'; m.append(img, b);
    const ta = $('textarea', sec); ta.value = S[key] || '';
    ta.addEventListener('input', () => { S[key] = ta.value; save(); });
    $('.cl-btn', sec).addEventListener('click', async e => {
      const text = `${title}\n${ta.value}`;
      try { await navigator.clipboard.writeText(text); e.target.textContent = T.copied; } catch (x) { ta.select(); }
      setTimeout(() => { e.target.textContent = T.copy; }, 1800);
    });
  });

  // Fullscreen button (optional): <button data-cl-fullscreen>. Uses the webkit API on Safari/iPad; where the browser has no
  // full screen at all (iPhone Safari), it hides the app's top bar instead and tells the student how to get the real thing.
  $$('[data-cl-fullscreen]').forEach(b => b.addEventListener('click', () => {
    const el = document.documentElement, req = el.requestFullscreen || el.webkitRequestFullscreen;
    const cur = document.fullscreenElement || document.webkitFullscreenElement, exit = document.exitFullscreen || document.webkitExitFullscreen;
    const focus = () => {
      const on = !el.classList.contains('cl-focus'); el.classList.toggle('cl-focus', on); dispatchEvent(new Event('resize'));
      if (on && !matchMedia('(display-mode: standalone)').matches) {
        let m = document.querySelector('.cl-toast'); if (!m) { m = document.createElement('div'); m.className = 'cl-toast'; document.body.appendChild(m); }
        m.textContent = AR ? 'خبّينا الشريط اللي فوق. لملء الشاشة بالكامل على الآيفون: Share ← Add to Home Screen. ودوس تاني عشان يرجع.' : 'Top bar hidden. For true full screen on iPhone: Share → Add to Home Screen. Tap again to bring it back.';
        clearTimeout(m._t); m.hidden = false; m._t = setTimeout(() => { m.hidden = true; }, 5000);
      }
    };
    try {
      if (cur) { exit.call(document); return; }
      if (el.classList.contains('cl-focus') || !req) { focus(); return; }
      const r = req.call(el); if (r && r.catch) r.catch(focus);
    } catch (e) { focus(); }
  }));

  // Reference pages (components.html) skip the navigation layer
  if (course.hasAttribute('data-nonav')) return;

  // ---------- Build the Comnt Nav config from the page ----------
  const art = document.createElement('div');
  art.className = 'cn-off'; art.innerHTML = `<img id="cl-home-art" src="${MINT(course.dataset.mint || 'wave')}" alt="" width="150" height="172">`;
  document.body.appendChild(art);
  const titles = {};
  units.forEach(u => $$(':scope > section[data-step]', u).forEach(s => { titles[s.id] = s.dataset.title || s.dataset.tag || stepName(s.dataset.step); }));
  const folders = $$('.cl-folder', course).map((f, i) => {
    if (!f.dataset.id) f.dataset.id = 'f' + (i + 1);
    const parent = f.parentElement.closest('.cl-folder');
    return {
      id: f.dataset.id, title: f.dataset.title || '', sub: f.dataset.sub || '', lead: f.dataset.lead || '', icon: f.dataset.icon || 'folder',
      big: f.hasAttribute('data-big'), href: f.dataset.href, soon: f.hasAttribute('data-soon'), parent: parent ? parent.dataset.id : undefined,
      units: $$(':scope > .cl-unit:not([data-soon])', f).map(u => u.dataset.id || u.id),
      soonRows: $$(':scope > .cl-unit[data-soon]', f).map(u => ({ num: u.dataset.num || '', title: u.dataset.title || '' })),
      children: $$(':scope > .cl-folder', f).map(c => c.dataset.id || ''),
    };
  });
  // fill child ids that were auto-generated after the parent was read
  folders.forEach(f => { f.children = $$(':scope > .cl-folder', $(`.cl-folder[data-id="${f.id}"]`, course)).map(c => c.dataset.id); });
  window.COMNT_NAV = {
    title: course.dataset.title || document.title,
    storeKey: STORE + ':nav',
    hubUrl: course.dataset.hub || 'https://comnt.samueledward.com/',
    fabIcon: 'icons/icon-192.png',
    mountAfter: '.cl-top',
    home: { eyebrow: course.dataset.eyebrow || '', title: course.dataset.title || '', lead: course.dataset.lead || '', foldersTitle: course.dataset.foldersTitle || (AR ? 'اختار هتذاكر إيه' : 'Pick what to study'), art: '#cl-home-art', toolsTitle: course.dataset.toolsTitle || '' },
    folders,
    units: units.map(u => ({ id: u.dataset.id || u.id, container: '#' + u.id, steps: ':scope > section[data-step]', title: u.dataset.title || '', num: u.dataset.num || '', teaser: u.dataset.teaser || '' })),
    titles,
    text: AR ? {} : { home: 'Home', resume: 'Continue where you stopped', index: 'Contents', prev: 'Back', next: 'Next', nextUnit: 'Next lesson', backTo: 'Back to', done: 'Done', soon: 'Soon', close: 'Close', of: 'of', hub: 'All Comnt apps', steps: 'Step' },
    // Labs can listen for this to start/redraw only when their step is on screen
    onShow: (u, s) => { document.dispatchEvent(new CustomEvent('comnt:step', { detail: { unit: u.id, step: s && s.id } })); if (s && s.el) fitStep(s.el); },
  };

  // One step = one screen: on wide screens a tall step flows into two columns; if it is still
  // a little too tall (small phones, short laptops) it is scaled down slightly (never below 79%).
  const roomFor = sec => { const bar = document.getElementById('cn-bar'); return innerHeight - (bar ? bar.offsetHeight : 0) - (sec.getBoundingClientRect().top + scrollY) - 10; };
  function shrink(sec) {
    sec.style.zoom = '';
    const h = sec.getBoundingClientRect().height, room = roomFor(sec);
    if (h > room) sec.style.zoom = Math.max(0.79, room / h).toFixed(3);
  }
  function fitStep(sec) {
    sec.classList.remove('cl-cols'); sec.style.zoom = '';
    requestAnimationFrame(() => {
      if (innerWidth >= 900 && !sec.matches('[data-step="explore"], [data-step="quiz"], [data-step="hook"], [data-step="video"]') && sec.offsetHeight > roomFor(sec)) sec.classList.add('cl-cols');
      requestAnimationFrame(() => shrink(sec));
    });
  }
  const current = () => $('.cl-unit:not(.cn-off) > section[data-step]:not(.cn-off)', course);
  addEventListener('resize', () => { const s = current(); if (s) fitStep(s); });
  // Revealing an answer or a worked step can make the step taller: fit again
  course.addEventListener('click', () => setTimeout(() => { const s = current(); if (s) shrink(s); }, 60));
  course.addEventListener('toggle', () => { const s = current(); if (s) shrink(s); }, true);

  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
})();
