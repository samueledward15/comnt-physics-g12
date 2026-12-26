/* Comnt bidi fix v1 — keeps numbers, units and formulas in reading order inside Arabic text.
 * In right-to-left text the browser flips runs like "4.0 m s⁻¹" → "m s⁻¹ 4.0" or "v = 5" → "5 = v".
 * This wraps every Latin/number run inside right-to-left text in <span class="cl-ltr" dir="ltr">, so it reads
 * left to right as one piece. It runs on load and again on anything added to the page later (views, quizzes, labs).
 * Opt out for a subtree with data-nobidi. Safe to load on any Comnt page (does nothing in left-to-right text). */
(function () {
  'use strict';
  if (window.ComntBidi) return;
  const ARB = /[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]/;
  const LAT = /[A-Za-z0-9ℓͰ-Ͽ⁰-₟°²³¹½¼¾⅐-⅟∞⊙⊗√]/;
  const RUN = /[A-Za-z0-9ℓ′″Ͱ-Ͽ⁰-₟°²³¹¼-¾⅐-⅟←-⇿∀-⋿⟹×·−\-+=\/().,:;%'’"~^*|\[\]√ ]+/g;
  const INLINE = /^(SUB|SUP|B|STRONG|I|EM|SPAN|CODE|SMALL|A|U|MARK|ABBR|BDI|Q|S|VAR|KBD|SAMP|TIME|DATA)$/;
  const SKIP = 'script,style,svg,canvas,textarea,input,select,option,code,pre,math,[contenteditable="true"],[data-nobidi]';
  const done = new WeakSet();
  const isRtl = el => { try { return getComputedStyle(el).direction === 'rtl'; } catch (e) { return false; } };
  const ltrEl = n => n.nodeType === 1 && (n.classList.contains('cl-ltr') || n.getAttribute('dir') === 'ltr' || n.tagName === 'BDI');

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
  function fixBlock(block) {
    if (done.has(block)) return; done.add(block);
    // in a flex/grid box every child is its own item: never merge or split them (it would glue two formulas together or spread
    // the words of a button apart). Treat each piece of text as one item and fix it from the inside.
    if (/flex|grid/.test(getComputedStyle(block).display)) {
      Array.from(block.childNodes).forEach(n => {
        if (n.nodeType === 3 && LAT.test(n.nodeValue) && ARB.test(n.nodeValue)) { const w = document.createElement('span'); n.replaceWith(w); w.appendChild(n); fixBlock(w); }
        else if (n.nodeType === 1 && !n.matches(SKIP) && !ltrEl(n) && LAT.test(n.textContent) && isRtl(n)) fixBlock(n);
      });
      return;
    }
    const kids = Array.from(block.childNodes), own = formulaBrackets(kids), out = []; let off = 0;
    kids.forEach((n, ni) => {
      const base = off; if (n.nodeType === 1 || n.nodeType === 3) off += n.textContent.length;
      if (n.nodeType === 3) {
        const t = n.nodeValue; let last = 0, m; RUN.lastIndex = 0;
        while ((m = RUN.exec(t))) {
          // cut the run at every bracket that belongs to the Arabic text, then keep the pieces that hold letters, numbers or formula brackets
          const cuts = [m.index - 1]; for (let i = 0; i < m[0].length; i++) if (/[()]/.test(m[0][i]) && !own.has(base + m.index + i)) cuts.push(m.index + i);
          cuts.push(m.index + m[0].length);
          for (let c = 1; c < cuts.length; c++) {
            const p = t.slice(cuts[c - 1] + 1, cuts[c]); if (!LAT.test(p) && !/[()]/.test(p)) continue;
            const lat = x => x && x.nodeType === 1 && LAT.test(x.textContent) && !ARB.test(x.textContent);
            const st = cuts[c - 1] + 1 + p.match(cuts[c - 1] < 0 && lat(kids[ni - 1]) ? /^[\s.,:;]*/ : /^[\s.,:;·=≈∝]*/)[0].length, en = cuts[c] - p.match(cuts[c] === t.length && lat(kids[ni + 1]) ? /[\s.,:;]*$/ : /[\s.,:;·=≈∝]*$/)[0].length;
            if (en <= st) continue;
            if (st > last) out.push({ t: t.slice(last, st) });
            out.push({ t: t.slice(st, en), lat: true }); last = en;
          }
        }
        if (last < t.length) out.push({ t: t.slice(last) });
      } else if (n.nodeType === 1) {
        if (n.matches(SKIP) || n.matches('br, img, button, input')) out.push({ el: n });
        else if (ltrEl(n)) out.push({ el: n, lat: !ARB.test(n.textContent) });
        else if (INLINE.test(n.tagName) && !ARB.test(n.textContent) && LAT.test(n.textContent)) out.push({ el: n, lat: true });
        else { if (isRtl(n)) fixBlock(n); out.push({ el: n }); }
      } else out.push({ el: n });
    });
    if (!out.some(o => o.lat)) return;
    // one Latin piece that is already a single left-to-right element: nothing to do
    if (out.filter(o => o.lat).length === 1 && out.find(o => o.lat).el && ltrEl(out.find(o => o.lat).el)) return;
    const frag = document.createDocumentFragment(); let grp = null;
    const close = () => { if (!grp) return; if (grp.childNodes.length === 1 && ltrEl(grp.firstChild)) frag.appendChild(grp.firstChild); else frag.appendChild(grp); grp = null; };
    out.forEach((o, i) => {
      const join = o.lat || (grp && o.t != null && !o.t.trim() && out[i + 1] && out[i + 1].lat);
      if (join) { if (!grp) { grp = document.createElement('span'); grp.className = 'cl-ltr'; grp.dir = 'ltr'; } grp.appendChild(o.el || document.createTextNode(o.t)); }
      else { close(); frag.appendChild(o.el || document.createTextNode(o.t)); }
    });
    close();
    block.textContent = ''; block.appendChild(frag);
  }

  // the outermost right-to-left element that holds this text directly (an inline <b> goes to its block)
  function blockFor(el) {
    while (el && el.parentElement && INLINE.test(el.tagName) && !ltrEl(el) && isRtl(el.parentElement) === isRtl(el)) el = el.parentElement;
    return el;
  }
  function scan(root) {
    if (!root || root.nodeType !== 1 || root.closest(SKIP)) return;
    const blocks = new Set();
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: t => LAT.test(t.nodeValue) && t.parentElement && !t.parentElement.closest(SKIP + ',.cl-ltr,[dir="ltr"],bdi') ? 1 : 3,
    });
    let t; while ((t = w.nextNode())) { const b = blockFor(t.parentElement); if (b && !done.has(b)) blocks.add(b); }
    blocks.forEach(b => { if (b.isConnected && isRtl(b) && !b.closest(SKIP)) { observer.disconnect(); try { fixBlock(b); } finally { watch(); } } });
  }

  // re-run on whatever the page adds later (views, quiz questions, lab read-outs)
  let queue = new Set(), timer = 0;
  const observer = new MutationObserver(ms => {
    ms.forEach(m => {
      if (m.type === 'characterData') { const b = blockFor(m.target.parentElement); if (b) { done.delete(b); queue.add(b); } return; }
      if (m.target.nodeType === 1) { done.delete(blockFor(m.target)); queue.add(m.target); }
    });
    clearTimeout(timer); timer = setTimeout(() => { const q = queue; queue = new Set(); q.forEach(el => { if (el.isConnected) scan(blockFor(el)); }); }, 60);
  });
  const watch = () => observer.observe(document.body, { childList: true, subtree: true, characterData: true });

  function start() { scan(document.body); watch(); }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start); else start();
  window.ComntBidi = { scan, fixBlock };
})();
