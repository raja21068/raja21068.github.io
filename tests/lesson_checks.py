"""Learn AI lessons: every lesson has the same map, the right position, and Next/Back that visit all lessons in order."""
import functools, http.server, json, re, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
R = Path(__file__).resolve().parent.parent
LESSON = r'href="(?!ai-games)((?:ai-|prompt-|use-ai|which-ai)[\w-]*\.html)"'
start = (R / 'fast-ai.html').read_text(encoding='utf8')
order = list(dict.fromkeys(u for s in re.findall(r'<section class="fl-cat.*?</section>', start, re.S) for u in re.findall(LESSON, s)))
bad = []
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(R)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{srv.server_port}/'
for i, u in enumerate(order):
    t = (R / u).read_text(encoding='utf8')
    if re.findall(LESSON, re.search(r'<div class="ln-tree">.*?</details>', t, re.S)[0]) != order: bad.append(u + ': lesson list differs from fast-ai.html')
    if f'Lesson {i + 1} of {len(order)}<' not in t: bad.append(u + ': wrong position')
with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={'width': 1280, 'height': 800})
    c.route('**/*', lambda r: r.continue_() if r.request.url.startswith(base) else r.abort())
    c.add_init_script("try{localStorage.setItem('site-analytics-consent','no')}catch(e){}")
    g = c.new_page(); g.on('pageerror', lambda e: bad.append(g.url + ' ' + str(e)[:90])); g.goto(base + order[0], wait_until='domcontentloaded')
    for i, u in enumerate(order):  # walk with the Next buttons, top and bottom in turn
        if not g.url.endswith('/' + u): bad.append(f'expected {u}, got {g.url}'); break
        for w in (320, 390, 768, 1280):
            g.set_viewport_size({'width': w, 'height': 800})
            if g.evaluate('document.documentElement.scrollWidth-innerWidth') > 0: bad.append(f'{u} {w}: wider than the screen')
        if g.locator('.site-header [aria-current=page]').first.inner_text().split('\n')[0].strip() not in ('Learn AI', 'Scholarships & Jobs' if u == 'ai-job.html' else 'Learn AI'): bad.append(u + ': wrong menu highlighted')
        g.locator('.ln-back a').click()
        if not g.locator('.ln-all').evaluate('e=>e.open'): bad.append(u + ': list did not open from the end of the page')
        if g.locator('.ln-tree [aria-current]').count() != 1: bad.append(u + ': current lesson not marked')
        if i + 1 < len(order): g.locator('.ln-go' if i % 2 else '.ln-next').click(); g.wait_for_load_state('domcontentloaded')
    for u in reversed(order[:-1]): g.locator('.ln-step [rel=prev]').click(); g.wait_for_load_state('domcontentloaded'); (g.url.endswith('/' + u) or bad.append('Back did not reach ' + u))
    b.close()
srv.shutdown(); print(json.dumps({'lessons': len(order), 'failures': bad}, indent=1)); sys.exit(bool(bad))
