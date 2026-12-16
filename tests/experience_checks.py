"""Homepage 2-minute experience + flagship: deep link opens the workbench, controls respond, links resolve, no overflow."""
import functools, http.server, json, os, re, socketserver, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parent.parent; os.chdir(ROOT)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.TCPServer(("127.0.0.1", 0), functools.partial(Q, directory=str(ROOT))); P = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
F = []; B = f"http://127.0.0.1:{P}/"
html = (ROOT / "index.html").read_text(encoding="utf-8"); sec = html[html.index('id="experience"'):html.index('id="about"')]
for h in re.findall(r'href="([^":]+?)(?:#[^"]*)?"', sec):
    if h != "#" and not h.startswith("#") and not (ROOT / h).exists(): F.append("missing " + h)
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for w in (1440, 390):
        pg = b.new_context(viewport={"width": w, "height": 900}).new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e))); pg.goto(B + "index.html"); pg.wait_for_timeout(300)
        if pg.evaluate("document.documentElement.scrollWidth") > w: F.append(f"overflow {w}")
        pg.goto(B + "Research_Lab/index.html#/project/federated"); pg.wait_for_timeout(800)
        if "#/project/federated" not in pg.url: F.append("no deep link " + pg.url)
        dlg = pg.inner_text("#lab-dialog")
        for need in ("Number of institutions", "Label-poisoning clients", "Local update rule", "Global rounds", "TOY TRAINING"):
            if need.lower() not in dlg.lower(): F.append(f"workbench missing {need!r} at {w}")
        if errs: F.append(f"errors {errs}")
        pg.goto(B + "index.html"); pg.wait_for_timeout(500)
        if pg.is_visible("#fl-net-svg") is False: F.append("live net hidden")
        a0 = pg.inner_text("#fl-acc"); pg.click("#fl-poison"); pg.wait_for_timeout(300)
        if pg.evaluate("document.querySelectorAll('#fl-net-svg g[aria-pressed=true]').length") != 3: F.append("poison preset != 3 nodes")
        pg.wait_for_function("document.getElementById('fl-round').textContent.startsWith('20')", timeout=40000)
        r1 = pg.inner_text("#fl-read"); mean_final = pg.evaluate("Math.round(__fedlive.sim().mean[20]*100)"); med_final = pg.evaluate("Math.round(__fedlive.sim().med[20]*100)")
        if med_final <= mean_final: F.append(f"defence not better: mean {mean_final} median {med_final}")
        pg.check("#fl-robust"); pg.wait_for_timeout(300)
        pg.click("#fl-nodeX") if False else None
        pg.click("#fl-net-svg g[role=button] >> nth=0"); pg.wait_for_timeout(200)
        if pg.evaluate("document.querySelectorAll('#fl-net-svg g[aria-pressed=true]').length") != 4: F.append("click toggle")
        pg.focus("#fl-net-svg g[role=button] >> nth=2"); pg.keyboard.press("Enter"); pg.wait_for_timeout(200)
        if pg.evaluate("document.querySelectorAll('#fl-net-svg g[aria-pressed=true]').length") != 5: F.append("keyboard toggle")
        pg.click("#fl-reset"); pg.wait_for_timeout(200)
        if pg.evaluate("document.querySelectorAll('#fl-net-svg g[aria-pressed=true]').length") != 0: F.append("reset")
        if pg.evaluate("document.documentElement.scrollWidth") > w: F.append(f"overflow after use {w}")
        if errs: F.append(f"errors2 {errs}")
        pg.evaluate("window.scrollTo(0,0)"); pg.wait_for_timeout(200)
        pg.click(".hchip.c2 summary"); pg.wait_for_timeout(150)
        if pg.evaluate("document.querySelectorAll('.hchip[open]').length") != 1: F.append("chip open")
        pg.click(".hchip.c3 summary"); pg.wait_for_timeout(150)
        if pg.evaluate("document.querySelectorAll('.hchip[open]').length") != 1 or not pg.evaluate("document.querySelector('.hchip.c3').open"): F.append("chip exclusive")
        if pg.evaluate("document.documentElement.scrollWidth") > w: F.append(f"overflow with chip {w}")
        pg.keyboard.press("Escape")
        if w == 1440: pg.screenshot(path="docs/screenshots/after_hero_chips_1440.png")
        else: pg.screenshot(path="docs/screenshots/after_hero_chips_390.png")
        if w == 1440:
            pg.screenshot(path="docs/screenshots/after_fed_workbench_1440.png")
            pg.goto(B + "index.html"); pg.wait_for_timeout(300)
            pg.evaluate("document.querySelectorAll('.reveal').forEach(e=>e.classList.add('in'));document.getElementById('experience').scrollIntoView()"); pg.wait_for_timeout(200)
            pg.screenshot(path="docs/screenshots/after_home_experience_1440.png")
        else:
            pg.goto(B + "index.html"); pg.wait_for_timeout(300); pg.evaluate("document.getElementById('flagship').scrollIntoView()"); pg.wait_for_timeout(200)
            pg.screenshot(path="docs/screenshots/after_home_flagship_390.png")
    b.close()
print(json.dumps({"failures": F}, indent=1)); sys.exit(1 if F else 0)
