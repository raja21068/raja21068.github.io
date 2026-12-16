"""Vision map: three direction cards, targets exist, no overflow."""
import functools, http.server, json, os, re, socketserver, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parent.parent; os.chdir(ROOT)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.TCPServer(("127.0.0.1", 0), functools.partial(Q, directory=str(ROOT))); P = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
F = []; html = (ROOT / "index.html").read_text(encoding="utf-8"); sec = html[html.index('id="vmap"'):html.index('id="about"')]
for h in re.findall(r'href="([^"#:?]+)(?:[?#][^"]*)?"', sec):
    if not (ROOT / h).exists(): F.append("missing " + h)
if "4,101" not in html: F.append("citations missing")
for k in ("Agent memory is an emerging direction", "Topics I keep returning to"):
    if k not in html: F.append("missing text: " + k)
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for w in (1440, 390):
        pg = b.new_context(viewport={"width": w, "height": 900}).new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e))); pg.goto(f"http://127.0.0.1:{P}/index.html"); pg.wait_for_timeout(300)
        if pg.locator("#vmap .vmc").count() != 3: F.append("expected 3 direction cards")
        if pg.locator("#vmap .vm-topics li").count() != 8: F.append("expected 8 topics")
        if pg.evaluate("document.documentElement.scrollWidth") > w: F.append(f"overflow {w}")
        if errs: F.append(f"errors {errs}")
        pg.evaluate("document.querySelectorAll('.reveal').forEach(e=>e.classList.add('in'));document.getElementById('vmap').scrollIntoView()"); pg.wait_for_timeout(300)
        pg.screenshot(path=f"docs/screenshots/after_vmap_{w}.png")
    b.close()
print(json.dumps({"failures": F}, indent=1)); sys.exit(1 if F else 0)
