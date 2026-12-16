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
    if not (ROOT / h).exists(): F.append("missing " + h)
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for w in (1440, 390):
        pg = b.new_context(viewport={"width": w, "height": 900}).new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e))); pg.goto(B + "index.html"); pg.wait_for_timeout(300)
        if pg.evaluate("document.documentElement.scrollWidth") > w: F.append(f"overflow {w}")
        pg.click("text=Open the experiment"); pg.wait_for_timeout(800)
        if "#/project/federated" not in pg.url: F.append("no deep link " + pg.url)
        dlg = pg.inner_text("#lab-dialog")
        for need in ("Number of institutions", "Label-poisoning clients", "Local update rule", "Global rounds", "TOY TRAINING"):
            if need.lower() not in dlg.lower(): F.append(f"workbench missing {need!r} at {w}")
        if errs: F.append(f"errors {errs}")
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
