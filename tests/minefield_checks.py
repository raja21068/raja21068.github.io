"""Plays Reference Minefield: win, lose, clues, level 2, keyboard, download, no-JS, 5 widths. Run: python tests/minefield_checks.py"""
import functools, http.server, json, os, sys, threading
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}/reference-minefield.html'
bad = []
def check(ok, m):
    if not ok: bad.append(m)
STATE = "()=>{const s=MF_TEST();return {risk:s.risk,found:s.found,blind:s.blind,over:s.over,checks:s.checks,cells:s.cells.map(c=>({f:c.fake,s:c.state,n:c.n,k:c.k,t:c.t,bad:['doi','jr','au'].filter(k=>!c.res[k][0]).length}))}}"
def page(b, w=1280, h=900, js=True, q='?test=1'):
    c = b.new_context(viewport={'width': w, 'height': h}, java_script_enabled=js, accept_downloads=True); p = c.new_page(); p.set_default_timeout(6000); p.errs = []
    p.on('pageerror', lambda e: p.errs.append(str(e)))
    p.goto(URL + q, wait_until='load')
    if js: p.evaluate("()=>document.querySelectorAll('[class*=consent],[id*=consent]').forEach(x=>x.remove())")
    return p
def st(p): return p.evaluate(STATE)
def pick(p, i): p.locator('.mf-t').nth(i).click()
def play(p, clean):
    for i in range(20):
        s = st(p)
        if s['over']: break
        if s['cells'][i]['s'] != 'closed': continue
        pick(p, i)
        if clean:
            p.is_enabled('#mf-doi') and p.click('#mf-doi'); p.click('#mf-mark' if s['cells'][i]['f'] else '#mf-trust')
        else: p.click('#mf-trust')
def rules():
    with sync_playwright() as pw:
        b = pw.chromium.launch(); p = page(b)
        for lv in (1, 2):
            p.click(f'#mf-l{lv}')
            for r in range(12):
                p.click('#mf-new'); s = st(p); f = [c for c in s['cells'] if c['f']]
                check(len(s['cells']) == 20 and len(f) == 4, 'board needs 4 fakes in 20')
                check(all(c['bad'] >= 2 if lv == 1 else c['bad'] == 1 for c in f), f'level {lv} failed checks {[c["bad"] for c in f]}')
                check(all(c['bad'] == 0 for c in s['cells'] if not c['f']), 'a real card fails a check')
                check(len({c['t'] for c in s['cells']}) == 20, 'repeated card')
                for i, c in enumerate(s['cells']):
                    y, x = divmod(i, 5); n = sum(s['cells'][a*5+d]['f'] for a in range(max(0,y-1), min(4,y+2)) for d in range(max(0,x-1), min(5,x+2)) if (a, d) != (y, x))
                    check(n == c['n'], 'wrong clue number')
        p.click('#mf-l1'); play(p, True); s = st(p)
        check(s['over'] and s['found'] == 4 and s['risk'] == 0, f'clean win {s["found"]} {s["risk"]}')
        check('Perfect' in p.inner_text('#mf-end-t') and p.locator('#mf-list li.ok').count() == 4, 'win screen')
        with p.expect_download() as d: p.click('#mf-save')
        t = open(d.value.path(), encoding='utf-8-sig').read(); check('Open the DOI' in t and 'fooled' not in t, 'checklist')
        p.click('#mf-up'); check(p.get_attribute('#mf-l2', 'aria-pressed') == 'true' and p.is_visible('#mf-grid'), 'level 2 button')
        # lose by trusting everything; the missed kind comes back in the next round
        for _ in range(8):
            p.click('#mf-l1'); play(p, False); s = st(p)
            if any(c['s'] == 'slip' for c in s['cells']): break
        check(s['over'] and s['risk'] > 0, 'blind play must raise risk')
        if s['risk'] >= 100: check('not safe' in p.inner_text('#mf-end-t') and p.is_hidden('#mf-up'), 'lose screen')
        with p.expect_download() as d: p.click('#mf-save')
        check('fooled you' in open(d.value.path(), encoding='utf-8-sig').read(), 'checklist lists weak points')
        miss = {c['k'] for c in s['cells'] if c['s'] == 'slip'}; p.click('#mf-again')
        check(miss & {c['k'] for c in st(p)['cells'] if c['f']}, 'missed kind returns')
        # single rules
        p.click('#mf-l1'); s = st(p); i = next(k for k, c in enumerate(s['cells']) if not c['f']); pick(p, i); p.click('#mf-mark')
        check(st(p)['risk'] == 15, 'false alarm +15')
        p.click('#mf-new'); s = st(p); i = next(k for k, c in enumerate(s['cells']) if c['f']); pick(p, i); p.click('#mf-trust')
        check(st(p)['risk'] == 30, 'fake let in +30')
        p.click('#mf-new'); s = st(p); i = next(k for k, c in enumerate(s['cells']) if not c['f']); pick(p, i); p.click('#mf-trust'); check(st(p)['risk'] == 10, 'blind trust +10')
        # clue: once every fake is caught near an open card, its other neighbours are free to trust
        done = False
        for _ in range(30):
            p.click('#mf-new'); s = st(p)
            for i, c in enumerate(s['cells']):
                if c['f'] or c['n'] != 1: continue
                y, x = divmod(i, 5); N = [a*5+d for a in range(max(0,y-1), min(4,y+2)) for d in range(max(0,x-1), min(5,x+2)) if (a, d) != (y, x)]
                f = next(k for k in N if s['cells'][k]['f']); r = next(k for k in N if not s['cells'][k]['f'])
                pick(p, i); p.click('#mf-doi'); p.click('#mf-trust'); pick(p, f); p.click('#mf-mark')
                if st(p)['cells'][r]['s'] == 'closed': pick(p, r); p.click('#mf-trust'); check(st(p)['risk'] == 0, 'clue should be free'); done = True
                break
            if done: break
        check(done, 'clue case not reached')
        # keyboard only
        p.click('#mf-new'); p.focus('.mf-t'); p.keyboard.press('ArrowRight'); p.keyboard.press('ArrowDown'); p.keyboard.press('Enter')
        check(p.evaluate("document.querySelectorAll('.mf-t')[6].classList.contains('is-sel')"), 'arrow keys')
        p.focus('#mf-doi'); p.keyboard.press('Enter'); check(p.evaluate("document.activeElement.id") == 'mf-jr', 'focus moves on')
        check(not p.errs, f'errors {p.errs}')
        p = page(b, js=False, q=''); check(p.is_visible('#real') and p.is_hidden('#mf'), 'no-JS page'); b.close()
def width(w):
    with sync_playwright() as pw:
        b = pw.chromium.launch(); p = page(b, w, 844)
        def fit(n):
            check(p.evaluate('document.documentElement.scrollWidth-innerWidth') <= 0, f'{w} {n}: sideways scroll')
            s = p.evaluate("[...document.querySelectorAll('#mf button')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<43.5).map(e=>e.id||e.className)")
            check(not s, f'{w} {n}: small buttons {s[:3]}')
        fit('start'); pick(p, 7)
        for k in ('doi', 'jr', 'au'): p.click('#mf-' + k)
        fit('card'); p.wait_for_timeout(500)
        if len(sys.argv) > 1: p.screenshot(path=f'{sys.argv[1]}/mf_{w}_card.png')
        play(p, True); fit('end'); p.wait_for_timeout(300)
        if len(sys.argv) > 1: p.screenshot(path=f'{sys.argv[1]}/mf_{w}_end.png')
        check(not p.errs, f'{w} errors {p.errs}'); b.close()
with ThreadPoolExecutor(3) as ex:
    for f in [ex.submit(rules)] + [ex.submit(width, w) for w in (320, 390, 768, 1024, 1280)]: f.result()
print(json.dumps({'failures': bad}, ensure_ascii=False)); sys.exit(bool(bad))
