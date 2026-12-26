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
  const LEAF = 'M6.0 60.0 L5.9 58.2 L5.9 57.2 L5.9 56.4 L6.0 55.6 L6.1 55.0 L6.2 54.3 L6.3 53.7 L6.4 53.2 L6.4 52.6 L6.6 52.1 L6.7 51.6 L6.8 51.1 L6.9 50.6 L7.0 50.1 L7.1 49.7 L7.2 49.3 L7.3 48.8 L7.5 48.4 L7.6 48.0 L7.7 47.6 L7.8 47.2 L8.0 46.8 L8.1 46.4 L8.2 46.0 L8.3 45.7 L8.5 45.3 L8.6 44.9 L8.7 44.6 L8.9 44.2 L9.0 43.9 L9.1 43.5 L9.3 43.2 L9.4 42.9 L9.5 42.5 L9.7 42.2 L9.8 41.9 L10.0 41.6 L10.1 41.3 L10.2 41.0 L10.4 40.7 L10.5 40.4 L10.7 40.1 L10.8 39.8 L10.9 39.5 L11.1 39.2 L11.2 38.9 L11.4 38.6 L11.5 38.3 L11.7 38.1 L11.8 37.8 L12.0 37.5 L12.1 37.2 L12.3 37.0 L12.4 36.7 L12.6 36.5 L12.7 36.2 L12.9 35.9 L13.0 35.7 L13.2 35.4 L13.3 35.2 L13.5 34.9 L13.6 34.7 L13.8 34.5 L13.9 34.2 L14.1 34.0 L14.2 33.7 L14.4 33.5 L14.5 33.3 L14.7 33.1 L14.8 32.8 L15.0 32.6 L15.1 32.4 L15.3 32.2 L15.5 31.9 L15.6 31.7 L15.8 31.5 L15.9 31.3 L16.1 31.1 L16.2 30.9 L16.4 30.7 L16.6 30.5 L16.7 30.3 L16.9 30.1 L17.0 29.9 L17.2 29.7 L17.4 29.5 L17.5 29.3 L17.7 29.1 L17.8 28.9 L18.0 28.7 L18.2 28.5 L18.3 28.4 L18.5 28.2 L18.7 28.0 L18.8 27.8 L19.0 27.6 L19.1 27.5 L19.3 27.3 L19.5 27.1 L19.6 26.9 L19.8 26.8 L20.0 26.6 L20.1 26.4 L20.3 26.3 L20.5 26.1 L20.6 26.0 L20.8 25.8 L21.0 25.6 L21.1 25.5 L21.3 25.3 L21.5 25.2 L21.6 25.0 L21.8 24.9 L22.0 24.7 L22.1 24.6 L22.3 24.4 L22.5 24.3 L22.6 24.1 L22.8 24.0 L23.0 23.9 L23.2 23.7 L23.3 23.6 L23.5 23.5 L23.7 23.3 L23.8 23.2 L24.0 23.1 L24.2 22.9 L24.4 22.8 L24.5 22.7 L24.7 22.6 L24.9 22.4 L25.0 22.3 L25.2 22.2 L25.4 22.1 L25.6 22.0 L25.7 21.8 L25.9 21.7 L26.1 21.6 L26.3 21.5 L26.4 21.4 L26.6 21.3 L26.8 21.2 L27.0 21.1 L27.1 21.0 L27.3 20.9 L27.5 20.8 L27.7 20.7 L27.8 20.6 L28.0 20.5 L28.2 20.4 L28.4 20.3 L28.6 20.2 L28.7 20.1 L28.9 20.0 L29.1 19.9 L29.3 19.8 L29.5 19.7 L29.6 19.6 L29.8 19.5 L30.0 19.5 L30.2 19.4 L30.4 19.3 L30.5 19.2 L30.7 19.1 L30.9 19.1 L31.1 19.0 L31.3 18.9 L31.4 18.8 L31.6 18.8 L31.8 18.7 L32.0 18.6 L32.2 18.5 L32.3 18.5 L32.5 18.4 L32.7 18.3 L32.9 18.3 L33.1 18.2 L33.3 18.2 L33.4 18.1 L33.6 18.0 L33.8 18.0 L34.0 17.9 L34.2 17.9 L34.4 17.8 L34.6 17.8 L34.7 17.7 L34.9 17.7 L35.1 17.6 L35.3 17.6 L35.5 17.5 L35.7 17.5 L35.9 17.4 L36.0 17.4 L36.2 17.3 L36.4 17.3 L36.6 17.3 L36.8 17.2 L37.0 17.2 L37.2 17.1 L37.4 17.1 L37.5 17.1 L37.7 17.0 L37.9 17.0 L38.1 17.0 L38.3 16.9 L38.5 16.9 L38.7 16.9 L38.9 16.9 L39.1 16.8 L39.3 16.8 L39.4 16.8 L39.6 16.8 L39.8 16.7 L40.0 16.7 L40.2 16.7 L40.4 16.7 L40.6 16.7 L40.8 16.6 L41.0 16.6 L41.2 16.6 L41.4 16.6 L41.6 16.6 L41.7 16.6 L41.9 16.6 L42.1 16.6 L42.3 16.6 L42.5 16.6 L42.7 16.5 L42.9 16.5 L43.1 16.5 L43.3 16.5 L43.5 16.5 L43.7 16.5 L43.9 16.5 L44.1 16.5 L44.3 16.5 L44.5 16.5 L44.7 16.5 L44.9 16.6 L45.1 16.6 L45.2 16.5 L45.4 16.5 L45.6 16.4 L45.8 16.4 L46.0 16.3 L46.2 16.3 L46.4 16.2 L46.5 16.2 L46.7 16.1 L46.9 16.1 L47.1 16.0 L47.3 15.9 L47.5 15.9 L47.6 15.8 L47.8 15.8 L48.0 15.7 L48.2 15.6 L48.4 15.6 L48.6 15.5 L48.7 15.4 L48.9 15.4 L49.1 15.3 L49.3 15.2 L49.5 15.2 L49.7 15.1 L49.8 15.0 L50.0 15.0 L50.2 14.9 L50.4 14.8 L50.6 14.8 L50.8 14.7 L50.9 14.6 L51.1 14.6 L51.3 14.5 L51.5 14.4 L51.7 14.4 L51.9 14.3 L52.0 14.2 L52.2 14.2 L52.4 14.1 L52.6 14.0 L52.8 14.0 L53.0 14.0 L53.2 14.2 L53.4 14.5 L53.7 14.7 L53.9 14.9 L54.1 15.2 L54.4 15.4 L54.6 15.6 L54.8 15.8 L55.1 16.0 L55.3 16.3 L55.5 16.5 L55.8 16.7 L56.0 16.9 L56.2 17.1 L56.5 17.3 L56.7 17.5 L56.9 17.7 L57.2 17.9 L57.4 18.1 L57.6 18.3 L57.8 18.5 L58.1 18.7 L58.3 18.9 L58.5 19.0 L58.7 19.2 L59.0 19.3 L59.2 19.5 L59.4 19.7 L59.6 19.8 L59.9 20.0 L60.1 20.1 L60.3 20.2 L60.5 20.4 L60.7 20.5 L60.9 20.6 L61.2 20.7 L61.4 20.9 L61.6 21.0 L61.8 21.1 L62.0 21.2 L62.2 21.4 L62.5 21.5 L62.7 21.6 L62.9 21.7 L63.1 21.8 L63.3 21.9 L63.5 22.0 L63.7 22.1 L64.0 22.2 L64.2 22.3 L64.4 22.5 L64.6 22.6 L64.8 22.7 L65.0 22.8 L65.2 22.9 L65.4 23.0 L65.7 23.1 L65.9 23.1 L66.1 23.2 L66.3 23.3 L66.5 23.4 L66.7 23.5 L66.9 23.6 L67.1 23.7 L67.3 23.8 L67.6 23.9 L67.8 24.0 L68.0 24.0 L68.2 24.3 L68.5 24.7 L68.7 25.0 L69.0 25.4 L69.3 25.8 L69.5 26.1 L69.8 26.5 L70.0 26.9 L70.3 27.2 L70.5 27.6 L70.8 27.9 L71.1 28.3 L71.3 28.6 L71.6 29.0 L71.8 29.3 L72.1 29.6 L72.3 30.0 L72.6 30.3 L72.8 30.6 L73.1 30.9 L73.3 31.2 L73.6 31.5 L73.8 31.8 L74.1 32.1 L74.3 32.4 L74.6 32.7 L74.8 32.9 L75.0 33.0 L75.2 33.1 L75.4 33.2 L75.6 33.4 L75.9 33.5 L76.1 33.6 L76.3 33.7 L76.5 33.8 L76.7 33.9 L76.9 34.0 L77.1 34.1 L77.3 34.1 L77.6 34.2 L77.8 34.3 L78.0 34.4 L78.2 34.5 L78.4 34.5 L78.6 34.6 L78.8 34.7 L79.0 34.8 L79.2 34.8 L79.4 34.9 L79.6 35.0 L79.8 35.1 L80.1 35.1 L80.3 35.2 L80.5 35.3 L80.7 35.4 L80.9 35.5 L81.1 35.6 L81.3 35.7 L81.5 35.8 L81.7 35.8 L81.9 35.9 L82.2 36.0 L82.4 36.1 L82.6 36.2 L82.8 36.3 L83.0 36.4 L83.2 36.5 L83.4 36.6 L83.6 36.7 L83.9 36.9 L84.1 37.2 L84.4 37.5 L84.6 37.8 L84.9 38.1 L85.1 38.4 L85.3 38.7 L85.6 38.9 L85.8 39.2 L86.1 39.4 L86.3 39.7 L86.5 39.9 L86.8 40.1 L87.0 40.4 L87.2 40.6 L87.5 40.8 L87.7 41.0 L87.9 41.2 L88.2 41.4 L88.4 41.5 L88.6 41.7 L88.8 41.9 L89.0 42.0 L89.3 42.2 L89.5 42.3 L89.7 42.4 L89.9 42.5 L90.1 42.6 L90.3 42.7 L90.5 42.8 L90.8 42.9 L91.0 42.9 L91.2 43.0 L91.4 43.1 L91.6 43.2 L91.8 43.2 L92.0 43.3 L92.2 43.4 L92.4 43.4 L92.6 43.5 L92.8 43.6 L93.0 43.6 L93.2 43.7 L93.4 43.7 L93.6 43.8 L93.8 43.8 L94.0 43.8 L94.2 43.9 L94.4 43.9 L94.6 44.0 L94.8 44.0 L95.0 44.0 L95.2 44.0 L95.4 44.0 L95.6 44.1 L95.8 44.1 L96.0 44.1 L96.2 44.1 L96.4 44.0 L96.6 44.0 L96.6 44.0 L96.4 44.1 L96.2 44.1 L96.0 44.2 L95.9 44.3 L95.7 44.3 L95.5 44.4 L95.3 44.5 L95.1 44.6 L95.0 44.7 L94.8 44.8 L94.6 44.9 L94.4 45.0 L94.3 45.1 L94.1 45.2 L93.9 45.3 L93.7 45.4 L93.6 45.5 L93.4 45.6 L93.2 45.8 L93.0 45.9 L92.9 46.0 L92.7 46.1 L92.5 46.3 L92.4 46.4 L92.2 46.5 L92.0 46.7 L91.8 46.8 L91.7 47.0 L91.5 47.1 L91.3 47.3 L91.2 47.4 L91.0 47.6 L90.8 47.7 L90.7 47.9 L90.5 48.1 L90.3 48.3 L90.2 48.5 L90.0 48.7 L89.9 48.9 L89.7 49.2 L89.6 49.4 L89.4 49.7 L89.3 49.9 L89.1 50.2 L89.0 50.5 L88.8 50.7 L88.7 51.0 L88.5 51.3 L88.4 51.6 L88.3 51.9 L88.1 52.3 L88.0 52.6 L87.9 52.9 L87.7 53.2 L87.6 53.6 L87.5 53.9 L87.3 54.3 L87.2 54.7 L87.1 55.0 L86.9 55.4 L86.8 55.5 L86.6 55.7 L86.4 55.9 L86.3 56.0 L86.1 56.2 L85.9 56.3 L85.8 56.5 L85.6 56.6 L85.4 56.8 L85.3 57.0 L85.1 57.1 L84.9 57.3 L84.8 57.4 L84.6 57.6 L84.4 57.7 L84.3 57.9 L84.1 58.0 L83.9 58.2 L83.8 58.3 L83.6 58.5 L83.4 58.6 L83.2 58.7 L83.1 58.9 L82.9 59.0 L82.7 59.2 L82.6 59.3 L82.4 59.4 L82.2 59.6 L82.1 59.7 L81.9 59.9 L81.7 60.0 L81.6 60.2 L81.4 60.4 L81.2 60.5 L81.1 60.7 L80.9 60.9 L80.7 61.0 L80.6 61.2 L80.4 61.4 L80.2 61.6 L80.1 61.8 L79.9 62.0 L79.8 62.2 L79.6 62.6 L79.5 62.9 L79.4 63.3 L79.2 63.6 L79.1 64.0 L79.0 64.4 L78.9 64.8 L78.7 65.1 L78.6 65.5 L78.5 65.9 L78.3 66.3 L78.2 66.7 L78.1 67.2 L78.0 67.6 L77.9 68.0 L77.7 68.4 L77.6 68.8 L77.5 69.2 L77.4 69.7 L77.3 70.1 L77.1 70.5 L77.0 71.0 L76.9 71.4 L76.8 71.8 L76.7 72.3 L76.5 72.6 L76.4 72.7 L76.2 72.9 L76.0 73.0 L75.9 73.2 L75.7 73.4 L75.5 73.5 L75.4 73.7 L75.2 73.8 L75.0 74.0 L74.9 74.2 L74.7 74.3 L74.5 74.5 L74.4 74.6 L74.2 74.8 L74.0 75.0 L73.9 75.1 L73.7 75.3 L73.5 75.5 L73.4 75.7 L73.2 75.8 L73.0 76.0 L72.9 76.2 L72.7 76.4 L72.6 76.5 L72.4 76.7 L72.2 76.9 L72.1 77.1 L71.9 77.3 L71.7 77.4 L71.6 77.6 L71.4 77.8 L71.3 78.0 L71.1 78.2 L70.9 78.4 L70.8 78.6 L70.6 78.8 L70.5 79.0 L70.3 79.2 L70.1 79.4 L70.0 79.6 L69.8 79.9 L69.7 80.1 L69.5 80.3 L69.4 80.5 L69.2 80.8 L69.1 81.0 L68.9 81.3 L68.8 81.5 L68.6 81.8 L68.5 82.0 L68.3 82.3 L68.2 82.6 L68.0 82.8 L67.9 83.1 L67.7 83.4 L67.6 83.7 L67.4 84.0 L67.3 84.2 L67.2 84.5 L67.0 84.8 L66.9 85.1 L66.7 85.4 L66.6 85.7 L66.4 86.0 L66.3 86.3 L66.1 86.6 L66.0 86.8 L65.9 87.1 L65.7 87.2 L65.5 87.2 L65.3 87.2 L65.1 87.3 L64.9 87.3 L64.7 87.3 L64.5 87.3 L64.3 87.3 L64.1 87.3 L63.9 87.3 L63.7 87.3 L63.5 87.3 L63.4 87.3 L63.2 87.3 L63.0 87.3 L62.8 87.3 L62.6 87.3 L62.4 87.3 L62.2 87.3 L62.0 87.3 L61.8 87.3 L61.6 87.3 L61.4 87.3 L61.2 87.3 L61.0 87.3 L60.8 87.3 L60.6 87.3 L60.4 87.3 L60.2 87.3 L60.1 87.3 L59.9 87.3 L59.7 87.3 L59.5 87.3 L59.3 87.3 L59.1 87.3 L58.9 87.3 L58.7 87.3 L58.5 87.3 L58.3 87.4 L58.1 87.4 L57.9 87.4 L57.7 87.4 L57.6 87.5 L57.4 87.5 L57.2 87.6 L57.0 87.7 L56.8 87.8 L56.6 87.8 L56.5 87.9 L56.3 88.0 L56.1 88.0 L55.9 88.1 L55.7 88.2 L55.5 88.2 L55.4 88.3 L55.2 88.3 L55.0 88.4 L54.8 88.5 L54.6 88.5 L54.4 88.6 L54.3 88.6 L54.1 88.7 L53.9 88.7 L53.7 88.8 L53.5 88.8 L53.3 88.9 L53.1 88.9 L53.0 89.0 L52.8 89.0 L52.6 89.1 L52.4 89.1 L52.2 89.2 L52.0 89.2 L51.8 89.3 L51.6 89.3 L51.5 89.3 L51.3 89.4 L51.1 89.4 L50.9 89.4 L50.7 89.5 L50.5 89.5 L50.3 89.6 L50.1 89.6 L50.0 89.6 L49.8 89.6 L49.6 89.7 L49.4 89.7 L49.2 89.7 L49.0 89.7 L48.8 89.8 L48.6 89.8 L48.4 89.8 L48.2 89.8 L48.0 89.9 L47.9 89.9 L47.7 89.9 L47.5 89.9 L47.3 89.9 L47.1 89.9 L46.9 89.9 L46.7 90.0 L46.5 90.0 L46.3 90.0 L46.1 90.0 L45.9 90.0 L45.7 90.0 L45.5 90.0 L45.3 90.0 L45.2 90.0 L45.0 90.0 L44.8 90.0 L44.6 90.0 L44.4 90.0 L44.2 90.0 L44.0 90.0 L43.8 90.0 L43.6 90.0 L43.4 90.0 L43.2 89.9 L43.0 89.9 L42.8 89.9 L42.6 89.9 L42.4 89.9 L42.2 89.9 L42.0 89.9 L41.8 89.8 L41.6 89.8 L41.4 89.8 L41.2 89.8 L41.0 89.7 L40.8 89.7 L40.6 89.7 L40.4 89.7 L40.2 89.6 L40.0 89.6 L39.8 89.6 L39.6 89.5 L39.4 89.5 L39.2 89.5 L39.0 89.4 L38.8 89.4 L38.6 89.3 L38.4 89.3 L38.2 89.2 L38.0 89.2 L37.8 89.2 L37.6 89.1 L37.4 89.1 L37.2 89.0 L37.0 89.0 L36.8 88.9 L36.6 88.8 L36.4 88.8 L36.2 88.7 L36.0 88.7 L35.8 88.6 L35.6 88.5 L35.4 88.5 L35.1 88.4 L34.9 88.4 L34.7 88.3 L34.5 88.2 L34.3 88.1 L34.1 88.1 L33.9 88.0 L33.7 87.9 L33.5 87.8 L33.3 87.8 L33.1 87.7 L32.9 87.6 L32.7 87.5 L32.4 87.4 L32.2 87.3 L32.0 87.3 L31.8 87.2 L31.6 87.1 L31.4 87.0 L31.2 86.9 L31.0 86.8 L30.8 86.7 L30.5 86.6 L30.3 86.5 L30.1 86.4 L29.9 86.3 L29.7 86.2 L29.5 86.1 L29.3 86.0 L29.0 85.9 L28.8 85.8 L28.6 85.6 L28.4 85.5 L28.2 85.4 L28.0 85.3 L27.8 85.2 L27.5 85.0 L27.3 84.9 L27.1 84.8 L26.9 84.7 L26.7 84.5 L26.5 84.4 L26.2 84.3 L26.0 84.1 L25.8 84.0 L25.6 83.9 L25.4 83.7 L25.1 83.6 L24.9 83.4 L24.7 83.3 L24.5 83.1 L24.3 83.0 L24.0 82.8 L23.8 82.7 L23.6 82.5 L23.4 82.3 L23.1 82.2 L22.9 82.0 L22.7 81.9 L22.5 81.7 L22.3 81.5 L22.0 81.3 L21.8 81.2 L21.6 81.0 L21.3 80.8 L21.1 80.6 L20.9 80.4 L20.7 80.3 L20.4 80.1 L20.2 79.9 L20.0 79.7 L19.8 79.5 L19.5 79.3 L19.3 79.1 L19.1 78.9 L18.8 78.7 L18.6 78.5 L18.4 78.3 L18.1 78.0 L17.9 77.8 L17.7 77.6 L17.4 77.4 L17.2 77.1 L17.0 76.9 L16.7 76.7 L16.5 76.4 L16.3 76.2 L16.0 75.9 L15.8 75.7 L15.5 75.4 L15.3 75.2 L15.1 74.9 L14.8 74.7 L14.6 74.4 L14.3 74.1 L14.1 73.8 L13.8 73.6 L13.6 73.3 L13.3 73.0 L13.1 72.7 L12.9 72.4 L12.6 72.1 L12.4 71.7 L12.1 71.4 L11.8 71.1 L11.6 70.7 L11.3 70.4 L11.1 70.0 L10.8 69.7 L10.6 69.3 L10.3 68.9 L10.0 68.5 L9.8 68.1 L9.5 67.7 L9.2 67.2 L8.9 66.8 L8.7 66.3 L8.4 65.8 L8.1 65.3 L7.8 64.7 L7.5 64.1 L7.2 63.4 L6.9 62.6 L6.5 61.7 L6.0 60.0 Z', TAIL = 'M20 68 C 19 79, 14 88, 6 96 C 20 95, 33 88, 42 78 Z';
  const leaf = c => `<svg class="cn-leaf cn-leaf--${c}" viewBox="0 7 102 96" aria-hidden="true"><path d="${TAIL}"/><path d="${LEAF}"/></svg>`;
  const leaves = leaf('a') + leaf('b') + leaf('c');
  const motionOff = () => document.documentElement.dataset.motion ? document.documentElement.dataset.motion === 'off' : matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motionBtn = () => `<button class="cn-motion" type="button" data-cn-motion>${motionOff() ? (T.motionOn || 'شغّل الحركة') : (T.motionOff || 'وقّف الحركة')}</button>`;
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-cn-motion]')) return;
    const v = motionOff() ? 'on' : 'off'; document.documentElement.dataset.motion = v; try { localStorage.setItem('comnt-motion', v); } catch (x) { /* this visit only */ }
    document.querySelectorAll('img[src*="/mint/live/"],img[src*="/mint/still/"]').forEach(i => { i.src = i.getAttribute('src').replace(/mint\/(live|still)\//, `mint/${v === 'off' ? 'still' : 'live'}/`); });
    document.querySelectorAll('[data-cn-motion]').forEach(b => { b.outerHTML = motionBtn(); });
  });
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
      <section class="cn-hero">${leaves}
        <div class="cn-hero__t"><small>${esc(H.eyebrow || '')}</small><h1>${esc(H.title || C.title || '')}</h1><p>${esc(H.lead || '')}</p>${motionBtn()}</div>
        <div class="cn-hero__art" data-art></div>
      </section>
      ${last ? `<a class="cn-resume" href="#${last.s.id}"><span><small>${T.resume}</small><b>${esc(last.u.title)} · ${esc(last.s.title)}</b></span>${ICO.arrow}</a>` : ''}
      <h2 class="cn-h2">${esc(H.foldersTitle || 'افتح فولدر')}</h2>
      <div class="cn-folders">${folders.filter(f => !f.parent).map(f => {
        const p = f.soon ? null : folderProgress(f);
        return `<a class="cn-folder ${f.big ? 'cn-folder--big' : ''} ${f.soon ? 'cn-folder--soon' : ''} ${f.big ? 'cn-folder--scene' : ''} ${f.href ? 'cn-folder--tool' : ''}" href="${f.href || '#f-' + f.id}" ${f.soon ? 'aria-disabled="true" tabindex="-1"' : ''}>
          ${f.soon ? `<span class="cn-tag">${T.soon}</span>` : ''}
          ${f.big ? `<span class="cn-folder__art cn-pan" aria-hidden="true">${leaves}<i>${pic(f.icon)}</i></span>` : `<span class="cn-folder__icon" aria-hidden="true">${pic(f.icon)}</span>`}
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
    viewEl.innerHTML = `<header class="cn-band">${leaves}<div><h1>${esc(f.title)}</h1>${f.lead ? `<p>${esc(f.lead)}</p>` : ''}</div><i class="cn-band__i" aria-hidden="true">${pic(f.icon)}</i></header><ol class="cn-list">${rows}</ol>`;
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
