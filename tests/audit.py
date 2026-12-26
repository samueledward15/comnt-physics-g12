"""Look at every step of every lesson, phone and desktop, and list what a reader would notice:
text drawn over text in a lab, text cut by the edge of a drawing, weak contrast, broken pictures, steps that do not fit.
Usage: python3 audit.py [ch1 ch2 ...]   (needs the server on 8811)"""
import sys, glob, os, re, json
from playwright.sync_api import sync_playwright
from shot import ctx
from steps import steps
JS = r'''() => {
  const s = [...document.querySelectorAll('section[data-step]')].find(x => x.offsetParent); if (!s) return ['NO STEP'];
  const out = [], vis = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > .05; };
  const bar = document.getElementById('cn-bar'), over = Math.round(s.getBoundingClientRect().bottom - bar.getBoundingClientRect().top); if (over > 4) out.push('TALL ' + over);
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push('SIDEWAYS');
  s.querySelectorAll('img').forEach(i => { if (vis(i) && i.complete && !i.naturalWidth) out.push('IMG ' + i.getAttribute('src')); });
  s.querySelectorAll('svg').forEach(v => {
    if (!vis(v) || v.closest('button') || v.matches('.ci,.ci-spot')) return; const V = v.getBoundingClientRect();
    const T = [...v.querySelectorAll('text')].filter(t => vis(t) && t.textContent.trim()).map(t => ({ t: t.textContent.trim().slice(0, 26), r: t.getBoundingClientRect() }));
    T.forEach((a, i) => {
      if (a.r.left < V.left - 2 || a.r.right > V.right + 2 || a.r.top < V.top - 3 || a.r.bottom > V.bottom + 3) out.push('CUT "' + a.t + '"');
      if (a.r.height < 9) out.push('TINY ' + a.r.height.toFixed(0) + 'px "' + a.t + '"');
      for (let k = i + 1; k < T.length; k++) { const b = T[k], w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top); if (w > 3 && h > Math.min(a.r.height, b.r.height) * .35) out.push('OVER "' + a.t + '" / "' + b.t + '"'); }
    });
  });
  const lum = c => { const f = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; }, rgb = c => (c.match(/[\d.]+/g) || []).map(Number);
  const w = document.createTreeWalker(s, 4); let n; const seen = new Set();
  while ((n = w.nextNode())) { const e = n.parentElement; if (!n.nodeValue.trim() || e.closest('svg') || seen.has(e) || !vis(e)) continue; seen.add(e);
    const st = []; let p = e, bg = null; while (p) { const b = rgb(getComputedStyle(p).backgroundColor); if (b.length === 3 || b[3] === 1) { bg = b; break; } if (b[3] > 0) st.push(b); p = p.parentElement; } bg = (bg || [255, 251, 243]).slice(0, 3);
    st.reverse().forEach(b => { bg = bg.map((x, i) => x * (1 - b[3]) + b[i] * b[3]); });
    let c = rgb(getComputedStyle(e).color); if (c.length === 4) c = bg.map((x, i) => x * (1 - c[3]) + c[i] * c[3]);
    const a = lum(c), d = lum(bg), k = (Math.max(a, d) + .05) / (Math.min(a, d) + .05); if (k < 4 && !e.closest('[disabled]')) out.push('CONTRAST ' + k.toFixed(1) + ' "' + n.nodeValue.trim().slice(0, 24) + '"');
    if (e.scrollWidth > e.clientWidth + 3 && getComputedStyle(e).overflow !== 'visible' && e.clientWidth) out.push('CLIP "' + n.nodeValue.trim().slice(0, 24) + '"'); }
  return [...new Set(out)];
}'''
if __name__ == '__main__':
    want = sys.argv[1:] or ['ch1', 'ch2', 'ch3', 'ch4']; res = {}; root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for m in ('m', 'd'):
            c = ctx(b, m == 'm'); pg = c.new_page(); pg.on('pageerror', lambda e: res.setdefault('JS', []).append(str(e))); pg.goto('http://localhost:8811/index.html'); pg.wait_for_timeout(1200)
            for ch in want:
                for f in sorted(glob.glob(f'{root}/src/{ch}-*.html')):
                    uid = re.search(r'ch\d-(\w+)\.html', f).group(1)
                    for h in steps(f, uid):
                        pg.evaluate('h => { location.hash = h }', h); pg.wait_for_timeout(170); r = pg.evaluate(JS)
                        if any(x.startswith('TALL') for x in r): pg.wait_for_timeout(500); r = pg.evaluate(JS)  # a slow lab may still be drawing
                        if r: res[f'{h} {m}'] = r
            c.close()
        b.close()
    for k, v in res.items(): print(k, '|', ' ; '.join(v))
