"""Plays Prompt Lock: every lock won and lost, budget, vague parts, keyboard, copy, no-JS, 5 widths. Run: python tests/promptlock_checks.py [folder for pictures]"""
import functools, http.server, json, os, sys, threading
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}/prompt-lock.html'; bad = []
def check(ok, m):
    if not ok: bad.append(m)
def page(b, w=1280, h=900, js=True):
    c = b.new_context(viewport={'width': w, 'height': h}, java_script_enabled=js, permissions=['clipboard-read', 'clipboard-write']); p = c.new_page(); p.set_default_timeout(6000); p.errs = []
    p.on('pageerror', lambda e: p.errs.append(str(e))); p.goto(URL + '?test=1', wait_until='load')
    if js: p.evaluate("()=>document.querySelectorAll('[class*=consent],[id*=consent]').forEach(x=>x.remove())")
    return p
def st(p): return p.evaluate('PL_TEST()')
def add(p, *ids):
    for i in ids: p.click(f'#pl-tray [data-id={i}]')
def kinds(L, *k): return [q[0] for q in L['parts'] if q[4] in k]
def rules():
    with sync_playwright() as pw:
        b = pw.chromium.launch(); p = page(b)
        for k in range(3):
            p.click(f'#pl-l{k}'); L = st(p)['L']; good = kinds(L, 'good'); cost = {q[0]: q[3] for q in L['parts']}
            total = sum(cost[i] for i in good + kinds(L, 'must'))
            check(total <= 60, f'lock {k}: right answer costs {total}'); check(sum(cost.values()) > 60, f'lock {k}: budget never matters')
            check(60 - total < min(cost[i] for i in kinds(L, 'vague', 'empty')), f'lock {k}: right answer plus an empty part fits')
            check({t[1] for t in L['tests']} <= set(good + kinds(L, 'must')), f'lock {k}: test without a part')
            check(all(t[1] for t in L['tests']) and set(good) <= {t[1] for t in L['tests']}, f'lock {k}: good part without a test')
            check('Hidden test 1' in p.inner_text('#pl-tests') and L['tests'][1][0] not in p.inner_text('#pl-tests'), f'lock {k}: tests must start hidden')
            # each missing good part must fail its own test
            for g in good:
                p.click(f'#pl-l{k}'); add(p, *[x for x in good if x != g]); p.click('#pl-test'); r = st(p)['S']['res']
                check([t[1] != g for t in L['tests']] == r, f'lock {k}: without {g} {r}')
            # a vague part explains itself
            for v in [q for q in L['parts'] if q[4] == 'vague']:
                p.click(f'#pl-l{k}'); add(p, v[0]); p.click('#pl-test'); check(v[5][1] in p.inner_text('#pl-tests'), f'lock {k}: {v[0]} has no reason')
            # win
            p.click(f'#pl-l{k}'); add(p, *good); p.click('#pl-test')
            check(p.inner_text('#pl-end-t') == 'The lock is open.' and p.is_hidden('#pl-waste') and p.is_visible('#pl-next') == (k < 2), f'lock {k}: win screen')
            check(p.is_visible('#pl-fixed') == (k == 2), f'lock {k}: finished email'); p.click('#pl-copy'); p.wait_for_function("document.querySelector('#pl-copy').textContent=='Copied'")
            t = p.evaluate('navigator.clipboard.readText()').replace('\r', ''); check(t == st(p)['text'] and len(t.split('\n')) == len(good) + len(kinds(L, 'must')), f'lock {k}: copied text')
            # lose after four different tries, and no test without a change
            p.click('#pl-again'); e = kinds(L, 'empty')[0]; add(p, e); p.click('#pl-test'); p.click('#pl-test'); check(st(p)['S']['left'] == 3 and 'Nothing has changed' in p.inner_text('#pl-say'), f'lock {k}: repeat test used a try')
            for i in range(3): (p.click(f'#pl-slots [data-id={e}]') if i % 2 == 0 and k < 2 else add(p, good[i])) if i == 0 else add(p, good[i]); p.click('#pl-test')
            check('stayed shut' in p.inner_text('#pl-end-t') and p.is_hidden('#pl-copy') and p.is_hidden('#pl-next') and p.is_visible('#pl-waste'), f'lock {k}: lose screen')
        # budget stops a part that does not fit
        p.click('#pl-l0'); ids = st(p)['S']['order']
        for i in ids:
            p.click(f'#pl-tray [data-id={i}]'); check(st(p)['cost'] <= 60, 'over budget')
        check(p.locator('#pl-tray button').count() > 0, 'all parts fitted')
        # keyboard: add, focus stays useful, remove
        p.click('#pl-l0'); p.focus('#pl-tray button'); p.keyboard.press('Enter'); check(p.evaluate("document.activeElement.className") == 'pl-chip', 'focus after add')
        p.focus('#pl-slots button'); p.keyboard.press('Enter'); check(len(st(p)['S']['used']) == 1 and p.evaluate("document.activeElement!==document.body"), 'remove by keyboard')
        p.click('#pl-l2'); p.click('#pl-test'); check('Add at least one' in p.inner_text('#pl-say'), 'empty test')
        check(not p.errs, f'errors {p.errs}'); p = page(b, js=False); check(p.is_visible('#own') and p.is_hidden('#pl'), 'no-JS page'); b.close()
def width(w):
    with sync_playwright() as pw:
        b = pw.chromium.launch(); p = page(b, w, 844)
        def fit(n):
            check(p.evaluate('document.documentElement.scrollWidth-innerWidth') <= 0, f'{w} {n}: sideways scroll')
            s = p.evaluate("[...document.querySelectorAll('#pl button')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<43.5).map(e=>e.id||e.className)"); check(not s, f'{w} {n}: small buttons {s[:3]}')
        def shot(n):
            if len(sys.argv) > 1: p.wait_for_timeout(450); p.screenshot(path=f'{sys.argv[1]}/pl_{w}_{n}.png', full_page=n == 'play')
        for k in (0, 1, 2):
            p.click(f'#pl-l{k}'); fit(f'start {k}'); L = st(p)['L']; g = kinds(L, 'good'); add(p, *g[:2], kinds(L, 'vague')[-1]); p.click('#pl-test'); fit(f'tested {k}')
            if k != 1: shot('play' if k == 0 else 'l3')
            p.click(f"#pl-slots [data-id={kinds(L, 'vague')[-1]}]"); add(p, *g[2:]); p.click('#pl-test'); fit(f'end {k}')
        shot('end'); check(not p.errs, f'{w} errors {p.errs}'); b.close()
with ThreadPoolExecutor(3) as ex:
    for f in [ex.submit(rules)] + [ex.submit(width, w) for w in (320, 390, 768, 1024, 1280)]: f.result()
print(json.dumps({'failures': bad}, ensure_ascii=False)); sys.exit(bool(bad))
