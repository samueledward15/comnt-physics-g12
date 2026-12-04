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
  const STORE = course.dataset.store || 'comnt:' + location.pathname;

  // ---------- Step names (Arabic / English) ----------
  const STEP = {
    hook:      ['❓', 'سؤال الدرس', 'Lesson question'],
    goals:     ['🎯', 'الأهداف', 'Objectives'],
    predict:   ['🤔', 'توقّع الأول', 'Predict first'],
    explore:   ['🧪', 'استكشف بإيدك', 'Explore'],
    concept:   ['💡', 'المفهوم', 'Concept'],
    example:   ['✍️', 'مثال محلول', 'Worked example'],
    try:       ['✋', 'جرّب!', 'Try this!'],
    irl:       ['🌍', 'في حياتك', 'In real life'],
    khamseena: ['🍵', 'في الخمسينة', 'Tea break'],
    trap:      ['⚠️', 'فخ امتحان!', 'Exam trap!'],
    summary:   ['📌', 'الملخص', 'Summary'],
    challenge: ['🏆', 'تحدّي!', 'Challenge!'],
    quiz:      ['✅', 'الكويز', 'Quiz'],
    video:     ['▶️', 'فيديوهات', 'Videos'],
    comment:   ['💬', 'سيب كومنت', 'Leave a comment'],
  };
  const stepName = k => (STEP[k] || ['', k, k])[AR ? 1 : 2];
  const T = AR
    ? { next: 'الخطوة الجاية', hint: 'محتاج تلميح؟', score: 'نتيجتك', retry: 'حل تاني', copy: 'انسخ الكومنت', copied: 'اتنسخ ✓', saved: 'متحفظ على جهازك', commentQ: 'إيه أكتر حاجة فهمتها؟ وإيه اللي لسه مش واضح؟ اكتب سؤالك هنا.', best: 'أحسن نتيجة', right: 'صح!', wrong: 'مش دي' }
    : { next: 'Next step', hint: 'Need a hint?', score: 'Your score', retry: 'Try again', copy: 'Copy comment', copied: 'Copied ✓', saved: 'Saved on this device', commentQ: 'What clicked? What is still unclear? Write your question here.', best: 'Best', right: 'Right!', wrong: 'Not this one' };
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
        tag.className = 'cl-tag'; tag.textContent = `${(STEP[k] || [''])[0]} ${sec.dataset.tag || stepName(k)}`.trim();
        sec.prepend(tag);
      }
    });
  });

  // ---------- Components ----------
  // Dr. Mint: <div class="cl-mint" data-pose="explain">نص</div>
  $$('.cl-mint').forEach(m => {
    if ($('img', m)) return;
    const pose = m.dataset.pose || 'explain';
    const txt = m.innerHTML; m.innerHTML = '';
    const img = new Image(); img.src = `${BASE}mint/${pose}.svg`; img.alt = AR ? 'دكتور نعناع' : 'Dr. Mint'; img.width = 86; img.height = 172; img.loading = 'lazy';
    const b = document.createElement('div'); b.className = 'cl-bubble'; b.innerHTML = txt;
    m.append(img, b);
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
    const score = document.createElement('div'); score.className = 'cl-score'; score.hidden = true; quiz.appendChild(score);
    const update = () => {
      const done = qs.filter(q => q.classList.contains('is-done'));
      if (done.length < qs.length) return;
      const right = qs.filter(q => q.dataset.ok === '1').length;
      S[key] = Math.max(S[key] || 0, right); save();
      score.hidden = false;
      score.innerHTML = `<span>${T.score}</span><b>${right} / ${qs.length}</b><span>· ${T.best}: ${S[key]}</span><button type="button" class="cl-btn cl-btn--ghost" data-retry>${T.retry}</button>`;
    };
    quiz.addEventListener('click', e => {
      const h = e.target.closest('.cl-hint'); if (h) { h.nextElementSibling.classList.toggle('is-open'); return; }
      if (e.target.closest('[data-retry]')) {
        qs.forEach(q => { q.classList.remove('is-done'); delete q.dataset.ok; $$('.cl-opt', q).forEach(x => { x.disabled = false; x.classList.remove('is-right', 'is-wrong', 'is-picked'); }); });
        score.hidden = true; qs[0].scrollIntoView({ block: 'start', behavior: 'smooth' }); return;
      }
      const b = e.target.closest('.cl-opt'); if (!b) return;
      const q = b.closest('.cl-q'); if (!q || q.classList.contains('is-done')) return;
      q.classList.add('is-done'); q.dataset.ok = b.hasAttribute('data-right') ? '1' : '0';
      $$('.cl-opt', q).forEach(x => { x.disabled = true; if (x.hasAttribute('data-right')) x.classList.add('is-right'); });
      b.classList.add('is-picked'); if (!b.hasAttribute('data-right')) b.classList.add('is-wrong');
      update();
    });
  });

  // Light YouTube: <div class="cl-video" data-yt="VIDEO_ID" data-title="…"></div>
  $$('.cl-video[data-yt]').forEach(v => {
    const id = v.dataset.yt;
    v.setAttribute('role', 'button'); v.tabIndex = 0;
    v.style.backgroundImage = `url(https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg)`;
    if (v.dataset.title && !$('span', v)) v.insertAdjacentHTML('beforeend', `<span>${v.dataset.title}</span>`);
    const play = () => { if (v.classList.contains('is-playing')) return; v.classList.add('is-playing'); v.insertAdjacentHTML('beforeend', `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0" title="${v.dataset.title || 'YouTube'}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`); };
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
    const m = $('.cl-mint', sec), img = new Image(); img.src = `${BASE}mint/tea.svg`; img.alt = ''; img.width = 86; img.height = 172; img.loading = 'lazy';
    const b = document.createElement('div'); b.className = 'cl-bubble'; b.textContent = AR ? 'كل سؤال بتسأله بيقرّبك خطوة. مفيش سؤال تافه!' : 'Every question moves you forward. No silly questions!'; m.append(img, b);
    const ta = $('textarea', sec); ta.value = S[key] || '';
    ta.addEventListener('input', () => { S[key] = ta.value; save(); });
    $('.cl-btn', sec).addEventListener('click', async e => {
      const text = `${title}\n${ta.value}`;
      try { await navigator.clipboard.writeText(text); e.target.textContent = T.copied; } catch (x) { ta.select(); }
      setTimeout(() => { e.target.textContent = T.copy; }, 1800);
    });
  });

  // Fullscreen button (optional): <button data-cl-fullscreen>
  $$('[data-cl-fullscreen]').forEach(b => b.addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
  }));

  // Reference pages (components.html) skip the navigation layer
  if (course.hasAttribute('data-nonav')) return;

  // ---------- Build the Comnt Nav config from the page ----------
  const art = document.createElement('div');
  art.className = 'cn-off'; art.innerHTML = `<img id="cl-home-art" src="${BASE}mint/${course.dataset.mint || 'wave'}.svg" alt="" width="120" height="240">`;
  document.body.appendChild(art);
  const titles = {};
  units.forEach(u => $$(':scope > section[data-step]', u).forEach(s => { titles[s.id] = s.dataset.title || s.dataset.tag || stepName(s.dataset.step); }));
  const folders = $$('.cl-folder', course).map((f, i) => {
    if (!f.dataset.id) f.dataset.id = 'f' + (i + 1);
    const parent = f.parentElement.closest('.cl-folder');
    return {
      id: f.dataset.id, title: f.dataset.title || '', sub: f.dataset.sub || '', lead: f.dataset.lead || '', icon: f.dataset.icon || '📂',
      big: f.hasAttribute('data-big'), soon: f.hasAttribute('data-soon'), parent: parent ? parent.dataset.id : undefined,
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
    hubUrl: course.dataset.hub || 'https://comnt-academy.vercel.app/',
    fabIcon: 'icons/icon-192.png',
    mountAfter: '.cl-top',
    home: { eyebrow: course.dataset.eyebrow || '', title: course.dataset.title || '', lead: course.dataset.lead || '', foldersTitle: course.dataset.foldersTitle || (AR ? 'اختار هتذاكر إيه' : 'Pick what to study'), art: '#cl-home-art' },
    folders,
    units: units.map(u => ({ id: u.dataset.id || u.id, container: '#' + u.id, steps: ':scope > section[data-step]', title: u.dataset.title || '', num: u.dataset.num || '', teaser: u.dataset.teaser || '' })),
    titles,
    text: AR ? {} : { home: 'Home', resume: 'Continue where you stopped', index: 'Contents', prev: 'Back', next: 'Next', nextUnit: 'Next lesson', backTo: 'Back to', done: 'Done', soon: 'Soon', close: 'Close', of: 'of', hub: 'All Comnt apps', steps: 'Step' },
    // Labs can listen for this to start/redraw only when their step is on screen
    onShow: (u, s) => document.dispatchEvent(new CustomEvent('comnt:step', { detail: { unit: u.id, step: s && s.id } })),
  };

  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
})();
