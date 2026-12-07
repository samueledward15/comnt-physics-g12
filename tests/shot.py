"""Comnt screenshot helper: serves the brand fonts locally (the sandbox blocks Google Fonts).
Usage: python3 shot.py <url-hash-or-path> [<more> ...]  -> /tmp/shots/<name>_<m|d>.png
Each target is "path#hash" relative to http://localhost:8811/. Prints console errors."""
import sys, os, glob, re
from playwright.sync_api import sync_playwright

FONT_DIR = '/tmp/fonts/node_modules'
def build_css():
    css = []
    for pkg, fam in [('@fontsource/ibm-plex-sans-arabic', 'IBM Plex Sans Arabic'), ('@fontsource/baloo-bhaijaan-2', 'Baloo Bhaijaan 2'), ('@fontsource/lalezar', 'Lalezar')]:
        for f in glob.glob(f'{FONT_DIR}/{pkg}/files/*-arabic-*-normal.woff2') + glob.glob(f'{FONT_DIR}/{pkg}/files/*-latin-*-normal.woff2'):
            w = re.search(r'-(\d{3})-normal', f)
            if not w: continue
            css.append(f"@font-face{{font-family:'{fam}';font-weight:{w.group(1)};src:url(https://fonts.local{f})}}")
    for f in glob.glob(f'{FONT_DIR}/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2'):
        css.append(f"@font-face{{font-family:'DM Sans';font-weight:100 1000;src:url(https://fonts.local{f})}}")
    return '\n'.join(css)
CSS = build_css()

def ctx(b, mobile):
    c = b.new_context(viewport={'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 860},
                      device_scale_factor=2 if mobile else 1, is_mobile=mobile, has_touch=mobile)
    c.route('**/fonts.googleapis.com/**', lambda r: r.fulfill(status=200, content_type='text/css', body=CSS))
    c.route('https://fonts.local/**', lambda r: r.fulfill(status=200, content_type='font/woff2', body=open(r.request.url.replace('https://fonts.local', ''), 'rb').read()))
    return c

def shoot(targets, modes=('m', 'd'), wait=900, full=False, actions=None):
    os.makedirs('/tmp/shots', exist_ok=True)
    out = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for m in modes:
            c = ctx(b, m == 'm'); pg = c.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('console', lambda x: errs.append(x.text) if x.type == 'error' and '404' not in x.text and 'TUNNEL' not in x.text else None)
            for t in targets:
                pg.goto('http://localhost:8811/' + t); pg.wait_for_timeout(wait)
                if actions and t in actions: actions[t](pg); pg.wait_for_timeout(400)
                name = re.sub(r'[^A-Za-z0-9-]+', '_', t)[-40:]
                path = f'/tmp/shots/{name}_{m}.png'; pg.screenshot(path=path, full_page=full); out.append(path)
                # layout checks: sideways scroll
                sw = pg.evaluate('document.documentElement.scrollWidth - innerWidth')
                if sw > 1: errs.append(f'SIDEWAYS SCROLL {sw}px on {t}')
                ov = pg.evaluate('''() => { const s = [...document.querySelectorAll('section[data-step]')].find(x => x.offsetParent); if (!s) return 0; const bar = document.getElementById('cn-bar'); const lim = bar ? bar.getBoundingClientRect().top : innerHeight; return Math.round(s.getBoundingClientRect().bottom - lim); }''')
                if ov > 4: errs.append(f'OVERFLOW {ov}px on {t.split("#")[-1]}')
            print(m, 'errors:', errs[:8])
            c.close()
        b.close()
    return out

if __name__ == '__main__':
    print('\n'.join(shoot(sys.argv[1:])))
