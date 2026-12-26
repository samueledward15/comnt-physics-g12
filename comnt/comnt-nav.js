/* Comnt Nav v1 — "everything opens inside something".
   Each app sets window.COMNT_NAV = {...} (see README) and includes this file.
   The app's content is never rewritten: Comnt Nav only shows/hides the app's
   existing sections and adds home folders, breadcrumbs, a lesson index,
   prev/next buttons and the floating Comnt button. */
(function () {
  'use strict';
  const C = window.COMNT_NAV;
  if (!C) return;
  // Floating button: hide while the reader scrolls down (so it never covers text), show on scroll up
  function autoHideFab(fab) {
    let lastY = window.scrollY, ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY, dy = y - lastY;
        if (Math.abs(dy) > 6) { fab.classList.toggle('cn-fab--away', dy > 0 && y > 120); lastY = y; }
        ticking = false;
      });
    }, { passive: true });
  }

  // Button-only mode: apps that already have good navigation just get the floating Comnt button.
  if (C.fabOnly) {
    if (C.fabBottom) document.documentElement.style.setProperty('--cn-fab-bottom', C.fabBottom);
    const fab = document.createElement('a');
    fab.id = 'cn-fab'; fab.href = C.hubUrl || 'https://comnt.samueledward.com/'; fab.setAttribute('aria-label', (C.text && C.text.hub) || 'كل تطبيقات Comnt');
    fab.innerHTML = `<img src="${C.fabIcon || 'icons/icon-192.png'}" alt="" width="54" height="54"><span class="cn-fab__tip">${(C.text && C.text.hub) || 'كل تطبيقات Comnt'}</span>`;
    document.body.appendChild(fab); autoHideFab(fab);
    return;
  }
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const T = Object.assign({
    home: 'الرئيسية', resume: 'كمّل من مكان ما وقفت', index: 'الفهرس', prev: 'اللي فات', next: 'الجاي',
    nextUnit: 'الدرس الجاي', backTo: 'رجوع لـ', done: 'خلصت', soon: 'قريبًا', close: 'قفل',
    of: 'من', hub: 'كل تطبيقات Comnt', steps: 'خطوة', start: 'ابدأ',
  }, C.text || {});

  // ---------- Progress store ----------
  const KEY = C.storeKey || 'comnt-nav';
  let S; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  S.visited = S.visited || {}; S.lastStep = S.lastStep || {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  // ---------- Model ----------
  // Units: containers whose children are steps (mode "steps") or that the app drives itself (mode "raw").
  const units = (C.units || []).map(u => {
    const el = $(u.container);
    if (!el) return null;
    const stepEls = $$(u.steps, el);
    stepEls.forEach((s, i) => { if (!s.id) s.id = 'cn-' + u.id + '-' + (i + 1); });
    const steps = stepEls.map((s, i) => ({ id: s.id, el: s, i, title: stepTitle(s, u) }));
    return Object.assign({}, u, { el, steps, mode: u.mode || 'steps' });
  }).filter(Boolean);
  const unitById = id => units.find(u => u.id === id);
  const folders = C.folders || [];
  const folderById = id => folders.find(f => f.id === id);
  const folderOf = u => folders.find(f => (f.units || []).includes(u.id) || f.unit === u.id);
  const folderChain = f => { const out = []; while (f) { out.unshift(f); f = f.parent ? folderById(f.parent) : null; } return out; };
  const stepIndex = new Map();
  units.forEach(u => u.steps.forEach(s => stepIndex.set(s.id, { u, s })));

  function stepTitle(el, u) {
    if (C.titles && C.titles[el.id]) return C.titles[el.id];
    const suffix = el.id.replace(/^[^-]+-/, '');
    if (C.titlesBySuffix && C.titlesBySuffix[suffix]) return C.titlesBySuffix[suffix];
    const h = el.querySelector('h1,h2,h3,h4,.h2,.h3,.seg');
    let t = h ? h.textContent.replace(/\s+/g, ' ').trim().replace(/^\d+\s*·\s*/, '') : el.id;
    return t.length > 60 ? t.slice(0, 58) + '…' : t;
  }
  const unitProgress = u => {
    const v = new Set(S.visited[u.id] || []);
    const n = u.steps.filter(s => v.has(s.id)).length;
    const total = u.steps.length || 1;
    const done = u.steps.length > 0 && v.has(u.steps[u.steps.length - 1].id);
    return { n, total, pct: Math.round(100 * n / total), done };
  };
  const folderUnits = f => (f.units || []).map(unitById).filter(Boolean).concat(...(f.children || []).map(id => folderById(id)).filter(Boolean).map(folderUnits));
  const folderProgress = f => {
    const us = folderUnits(f);
    if (us.length) { const d = us.filter(u => unitProgress(u).done).length; return { n: d, total: us.length, pct: Math.round(100 * d / us.length) }; }
    if (f.unit) {
      const u = unitById(f.unit); if (!u) return null;
      const v = new Set(S.visited[u.id] || []), list = u.steps.filter(x => !(f.skip || []).includes(x.id));
      const n = list.filter(x => v.has(x.id)).length;
      return { n, total: list.length, pct: Math.round(100 * n / (list.length || 1)) };
    }
    return null;
  };

  // ---------- Icons ----------
  const pic = n => (window.ComntIcons && (ComntIcons.any(n) || ComntIcons.any('folder'))) || '';   // icon names from comnt-icons.js
  const ICO = {
    arrow: '<svg class="cn-ico cn-flip" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    back: '<svg class="cn-ico cn-flip" viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    list: '<svg class="cn-ico" viewBox="0 0 24 24"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg>',
    check: '<svg class="cn-ico" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    play: '<svg class="cn-ico cn-flip" viewBox="0 0 24 24"><path d="M8 5l10 7-10 7z"/></svg>',
    x: '<svg class="cn-ico" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  };
  const meter = p => p ? `<div class="cn-meter"><div class="cn-meter__bar"><i style="width:${p.pct}%"></i></div><span>${p.n}/${p.total}</span></div>` : '';

  // ---------- Mount ----------
  const theme = C.theme || {};
  Object.entries(theme).forEach(([k, v]) => document.documentElement.style.setProperty('--cn-' + k, v));
  (C.hide || []).forEach(sel => $$(sel).forEach(e => e.classList.add('cn-off')));

  const root = document.createElement('div');
  root.id = 'cn';
  root.innerHTML = '<div class="cn-wrap"><nav class="cn-crumbs" aria-label="أنت فين"></nav><div class="cn-stephead cn-off"></div></div><div class="cn-wrap cn-view"></div>';
  const anchor = $(C.mountAfter || 'header');
  if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(root, anchor.nextSibling); else document.body.prepend(root);
  const crumbsEl = $('.cn-crumbs', root), headEl = $('.cn-stephead', root), viewEl = $('.cn-view', root);

  const bar = document.createElement('div');
  bar.id = 'cn-bar'; bar.className = 'cn-off';
  bar.innerHTML = `<div class="cn-wrap"><button class="cn-btn cn-prev" type="button">${ICO.back}<span>${T.prev}</span></button><button class="cn-count" type="button" aria-label="${T.index}"></button><a class="cn-btn cn-btn--go cn-next" href="#"><span></span>${ICO.arrow}</a></div>`;
  document.body.appendChild(bar);

  const sheet = document.createElement('div');
  sheet.id = 'cn-sheet'; sheet.hidden = true; sheet.className = 'cn-sheet';
  document.body.appendChild(sheet);

  if (C.hubUrl) {
    const fab = document.createElement('a');
    fab.id = 'cn-fab'; fab.href = C.hubUrl; fab.setAttribute('aria-label', T.hub);
    fab.innerHTML = `<img src="${esc(C.fabIcon || 'icons/icon-192.png')}" alt="" width="54" height="54"><span class="cn-fab__tip">${T.hub}</span>`;
    document.body.appendChild(fab); autoHideFab(fab);
  }

  // ---------- Rendering helpers ----------
  // In Arabic pages, "الكميات الأساسية SI Base Quantities" → "الكميات الأساسية" for short crumb labels
  const short = t => (document.documentElement.dir === 'rtl' && /[\u0600-\u06FF]/.test(t)) ? t.replace(/\s+[A-Za-z(][A-Za-z0-9&'’()\-–:]*\s[A-Za-z0-9 &'’()\-–:]*$/, '').trim() || t : t;
  function crumbs(list) {
    list = list.map(c => Object.assign({}, c, { label: short(c.label) }));
    // list: [{label, href}] — last one is current
    const back = list.length > 1 ? `<a class="cn-back" href="${list[list.length - 2].href}" aria-label="رجوع">${ICO.back}</a>` : '';
    // On phones only the nearest parent + current stay visible (.cn-mid hides the rest)
    crumbsEl.innerHTML = back + list.map((c, i) => i === list.length - 1
      ? `<span aria-current="page">${esc(c.label)}</span>`
      : `<a href="${c.href}" class="${i < list.length - 2 ? 'cn-mid' : ''}">${esc(c.label)}</a><i class="${i < list.length - 2 ? 'cn-mid' : ''}">›</i>`).join('');
  }
  const homeCrumb = { label: C.title || T.home, href: '#home' };
  const folderCrumb = f => ({ label: f.title, href: '#f-' + f.id });

  function showOnly(unit) {
    units.forEach(u => u.el.classList.toggle('cn-off', u !== unit));
    if (unit) unit.el.hidden = false;
  }

  // ---------- Views ----------
  function viewHome() {
    showOnly(null); setBar(false); headEl.classList.add('cn-off');
    crumbsEl.innerHTML = ''; toTop();
    const last = S.last && stepIndex.get(S.last);
    const H = C.home || {};
    viewEl.innerHTML = `
      <section class="cn-hero">
        <div class="cn-hero__t"><small>${esc(H.eyebrow || '')}</small><h1>${esc(H.title || C.title || '')}</h1><p>${esc(H.lead || '')}</p></div>
        <div class="cn-hero__art" data-art></div>
      </section>
      ${last ? `<a class="cn-resume" href="#${last.s.id}"><span><small>${T.resume}</small><b>${esc(last.u.title)} · ${esc(last.s.title)}</b></span>${ICO.arrow}</a>` : ''}
      <h2 class="cn-h2">${esc(H.foldersTitle || 'افتح فولدر')}</h2>
      <div class="cn-folders">${folders.filter(f => !f.parent).map(f => {
        const p = f.soon ? null : folderProgress(f);
        return `<a class="cn-folder ${f.big ? 'cn-folder--big' : ''} ${f.soon ? 'cn-folder--soon' : ''} ${f.href ? 'cn-folder--tool' : ''}" href="${f.href || '#f-' + f.id}" ${f.soon ? 'aria-disabled="true" tabindex="-1"' : ''}>
          ${f.soon ? `<span class="cn-tag">${T.soon}</span>` : ''}
          <span class="cn-folder__icon" aria-hidden="true">${pic(f.icon)}</span>
          <b>${esc(f.title)}</b><small>${esc(f.sub || '')}</small>${p ? meter(p) : ''}</a>`;
      }).join('')}${folders.some(f => f.href) && H.toolsTitle ? `<h2 class="cn-h2 cn-h2--tools">${esc(H.toolsTitle)}</h2>` : ''}</div>`;
    if (H.art) { const a = $(H.art); if (a) $('[data-art]', viewEl).appendChild(a.cloneNode(true)); }
  }

  function viewFolder(f) {
    showOnly(null); setBar(false); headEl.classList.add('cn-off');
    const chain = folderChain(f);
    crumbs([homeCrumb].concat(chain.slice(0, -1).map(folderCrumb), [{ label: f.title }])); toTop();
    let rows = '';
    if (f.units || f.children) {
      rows = (f.units || []).map((id, i) => {
        const u = unitById(id);
        if (!u) return '';
        const p = unitProgress(u);
        const st = p.done ? `<span class="cn-state cn-state--done" aria-label="${T.done}">${ICO.check}</span>` : p.n ? `<span class="cn-state cn-state--go">${ICO.play}</span>` : '<span class="cn-state"></span>';
        const target = S.lastStep[u.id] && stepIndex.get(S.lastStep[u.id]) ? S.lastStep[u.id] : (u.steps[0] && u.steps[0].id);
        return `<li><a class="cn-row" href="#${target}"><span class="cn-num">${esc(u.num || i + 1)}</span><span><b>${esc(u.title)}</b>${u.teaser ? `<small>${esc(teaser(u))}</small>` : ''}${p.n ? meter({ n: p.n, total: p.total, pct: p.pct }) : ''}</span>${st}</a></li>`;
      }).join('') + (f.children || []).map((cid, i) => {
        const c = folderById(cid); if (!c) return '';
        const p = folderProgress(c);
        const st = p && p.n === p.total && p.total ? `<span class="cn-state cn-state--done">${ICO.check}</span>` : p && p.n ? `<span class="cn-state cn-state--go">${ICO.play}</span>` : '<span class="cn-state"></span>';
        return `<li><a class="cn-row" href="#f-${c.id}"><span class="cn-num">${pic(c.icon)}</span><span><b>${esc(c.title)}</b>${c.sub ? `<small>${esc(c.sub)}</small>` : ''}${p && p.total ? meter(p) : ''}</span>${st}</a></li>`;
      }).join('') + (f.soonRows || []).map(r => `<li><span class="cn-row cn-row--soon"><span class="cn-num">${esc(r.num || '')}</span><span><b>${esc(r.title)}</b><small>${T.soon}</small></span><span class="cn-state"></span></span></li>`).join('');
    } else if (f.unit) {
      const u = unitById(f.unit);
      const v = new Set(S.visited[u.id] || []);
      const list = u.steps.filter(s => !(f.skip || []).includes(s.id));
      rows = list.map((s, i) => `<li><a class="cn-row" href="#${s.id}"><span class="cn-num">${esc((C.badges && C.badges[s.id]) || i + 1)}</span><span><b>${esc(s.title)}</b></span>${v.has(s.id) ? `<span class="cn-state cn-state--done">${ICO.check}</span>` : '<span class="cn-state"></span>'}</a></li>`).join('');
    }
    viewEl.innerHTML = `<h1 class="cn-h2" style="margin-top:6px;font-size:28px">${esc(f.title)}</h1>${f.lead ? `<p class="cn-sub">${esc(f.lead)}</p>` : ''}<ol class="cn-list">${rows}</ol>`;
  }
  function teaser(u) { if (typeof u.teaser === 'string' && u.teaser.charAt(0) !== '$') return u.teaser; const e = $(u.teaser.slice(1), u.el); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }

  function viewStep(u, s, scrollTarget) {
    viewEl.innerHTML = '';
    showOnly(u);
    const f = folderOf(u);
    if (u.mode === 'raw') {
      // The app drives which section shows (e.g. games); we just frame it.
      headEl.classList.add('cn-off'); setBar(false);
      crumbs([homeCrumb].concat(f ? folderChain(f).map(folderCrumb) : [], [{ label: s ? s.title : u.title }]));
      mark(u, s); if (C.onShow) try { C.onShow(u, s); } catch (e) {}
      toTop();
      return;
    }
    u.steps.forEach(x => x.el.classList.toggle('cn-off', x !== s));
    const i = s.i, n = u.steps.length;
    // In a single-unit folder (basics, games) the folder already names the unit, so show the step instead
    const lastLabel = f && f.unit === u.id ? s.title : (u.num ? u.num + ' ' : '') + u.title;
    crumbs([homeCrumb].concat(f ? folderChain(f).map(folderCrumb) : [], [{ label: lastLabel }]));
    headEl.classList.remove('cn-off');
    headEl.innerHTML = `<div class="cn-stephead__t"><small>${T.steps} ${i + 1} ${T.of} ${n}</small><b>${esc(s.title)}</b><div class="cn-progress"><i style="width:${Math.round(100 * (i + 1) / n)}%"></i></div></div><button class="cn-idxbtn" type="button" data-cn-index>${ICO.list}<span>${T.index}</span></button>`;
    // Bottom bar
    setBar(true);
    $('.cn-prev', bar).disabled = i === 0;
    $('.cn-prev', bar).onclick = () => { if (i > 0) go('#' + u.steps[i - 1].id); };
    $('.cn-count', bar).textContent = `${i + 1} / ${n}`;
    const next = $('.cn-next', bar);
    if (i < n - 1) { next.href = '#' + u.steps[i + 1].id; $('span', next).textContent = T.next; }
    else {
      const sib = f && f.units ? unitById(f.units[f.units.indexOf(u.id) + 1]) : null;
      if (sib && sib.steps[0]) { next.href = '#' + sib.steps[0].id; $('span', next).textContent = T.nextUnit; }
      else {
        next.href = f ? '#f-' + f.id : '#home';
        const back = `${T.backTo} ${f ? f.title : T.home}`;
        $('span', next).textContent = back.length > 16 ? (T.finished || 'خلصت ✓') : back;
      }
    }
    mark(u, s);
    if (C.onShow) try { C.onShow(u, s); } catch (e) {}
    const tgt = scrollTarget && scrollTarget !== s.el ? scrollTarget : null;
    setTimeout(() => { if (tgt) tgt.scrollIntoView({ block: 'start' }); else window.scrollTo(0, 0); }, 90);
  }
  function toTop() { setTimeout(() => window.scrollTo(0, 0), 90); }
  function mark(u, s) {
    if (!s) return;
    const v = new Set(S.visited[u.id] || []); v.add(s.id); S.visited[u.id] = Array.from(v);
    S.lastStep[u.id] = s.id; S.last = s.id; save();
  }
  function setBar(on) { bar.classList.toggle('cn-off', !on); document.documentElement.classList.toggle('cn-has-bar', on); }

  function openIndex() {
    const id = location.hash.slice(1), hit = stepIndex.get(id);
    if (!hit) return;
    const u = hit.u, v = new Set(S.visited[u.id] || []);
    sheet.innerHTML = `<div class="cn-sheet__box" role="dialog" aria-modal="true" aria-label="${T.index}">
      <div class="cn-sheet__head"><b>${esc((u.num ? u.num + ' ' : '') + u.title)}</b><button class="cn-btn" type="button" data-cn-close aria-label="${T.close}">${ICO.x}</button></div>
      <ol>${u.steps.map(s => `<li><a href="#${s.id}" ${s.id === id ? 'aria-current="step"' : ''}><span class="cn-dot ${v.has(s.id) ? 'on' : ''}">${v.has(s.id) ? '✓' : s.i + 1}</span>${esc(s.title)}</a></li>`).join('')}</ol></div>`;
    sheet.hidden = false;
    const cur = $('[aria-current]', sheet); if (cur) cur.scrollIntoView({ block: 'center' });
    $('[data-cn-close]', sheet).focus();
  }

  // ---------- Router ----------
  function go(h) { if (location.hash === h) route(); else location.hash = h; }
  let routed = null;
  function route() {
    routed = location.hash;
    sheet.hidden = true;
    let h = decodeURIComponent(location.hash.slice(1));
    if (C.alias && C.alias[h] !== undefined) h = C.alias[h];
    if (!h || h === 'home') return viewHome();
    if (h.indexOf('f-') === 0) { const f = folders.find(x => x.id === h.slice(2)); if (f && !f.soon) return viewFolder(f); return viewHome(); }
    if (h.indexOf('u-') === 0) { const u = unitById(h.slice(2)); if (u) { const t = S.lastStep[u.id] || (u.steps[0] && u.steps[0].id); if (t) return go('#' + t); } return viewHome(); }
    const hit = stepIndex.get(h);
    if (hit) return viewStep(hit.u, hit.s);
    // A raw unit's own landing (e.g. games intro): show the unit
    const ru = units.find(u => u.mode === 'raw' && u.landing === h);
    if (ru) return viewStep(ru, null);
    // Any other id inside a unit (an in-lesson anchor): open its step, then scroll to it
    const el = document.getElementById(h);
    if (el) {
      const u = units.find(x => x.el.contains(el));
      if (u) { const s = u.steps.find(x => x.el.contains(el)); if (s || u.mode === 'raw') return viewStep(u, s || null, el); }
    }
    viewHome();
  }

  // ---------- Events ----------
  document.addEventListener('click', e => {
    if (e.target.closest('[data-cn-index]') || e.target.closest('.cn-count')) openIndex();
    if (e.target.closest('[data-cn-close]') || e.target === sheet) sheet.hidden = true;
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') sheet.hidden = true;
    if (bar.classList.contains('cn-off') || e.altKey || e.ctrlKey || e.metaKey) return;
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable) return;
    const rtl = (document.documentElement.dir || document.body.dir) === 'rtl';
    if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) { const n = $('.cn-next', bar); if (n) location.hash = n.getAttribute('href'); }
    if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) { const p = $('.cn-prev', bar); if (p && !p.disabled) p.click(); }
  });
  // Run after the app's own hashchange handlers so our view wins
  window.addEventListener('hashchange', () => setTimeout(route, 0));
  // Some apps handle #links themselves and update the address with replaceState (no hashchange).
  // After any click, if the hash moved without us routing, route now.
  document.addEventListener('click', () => setTimeout(() => { if (location.hash !== routed) route(); }, 0));
  window.CN = { route, go, state: S, units, folders };
  route();
})();
