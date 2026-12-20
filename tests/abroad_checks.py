"""Browser checks for study-abroad.html. Run: python tests/abroad_checks.py"""
import functools, http.server, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
fails = []


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def check(ok, name):
    if not ok:
        fails.append(name)


srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{srv.server_port}/"
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for width in (1280, 390):
        ctx = b.new_context(viewport={"width": width, "height": 900}, permissions=["clipboard-read", "clipboard-write"], accept_downloads=True)
        pg = ctx.new_page()
        errors = []
        pg.on("pageerror", lambda x: errors.append(str(x)))
        pg.goto(base + "study-abroad.html", wait_until="load")
        visible = lambda s: pg.locator(s).evaluate_all("n => n.filter(e => e.offsetParent !== null).length")
        check(visible(".sa-step") == 1, "one step at a time")
        check(visible(".sa-rail li") == 4, "bachelor sees four steps")
        pg.click(".sa-levels [data-level=research]")
        check(visible(".sa-rail li") == 5, "research sees five steps")
        pg.click(".sa-rail [data-step=professor]")
        check(pg.is_visible("#professor"), "professor step opens")
        pg.click(".sa-levels [data-level=masters]")
        check(visible(".sa-rail li") == 4 and pg.is_visible("#cv") and not pg.is_visible("#professor"), "taught master's skips professor")
        pg.fill(".sa-fields [data-k=marks]", "72 out of 100")
        pg.reload(wait_until="load")
        check(pg.input_value(".sa-fields [data-k=marks]") == "72 out of 100", "sheet is kept")
        pg.click("#cv .sa-copy"); pg.wait_for_timeout(300)
        clip = pg.evaluate("navigator.clipboard.readText()")
        check("72 out of 100" in clip and "Level: Master's" in clip and "Never add skills" in clip, "copied prompt carries the sheet")
        with pg.expect_download() as d:
            pg.click("#sa-save")
        check("72 out of 100" in Path(d.value.path()).read_text(encoding="utf-8"), "sheet download")
        check(pg.evaluate("document.documentElement.scrollWidth <= innerWidth"), f"no sideways scroll {width}")
        pg.evaluate("document.querySelectorAll('img').forEach(i => i.loading = 'eager')")
        pg.wait_for_timeout(500)
        check(pg.evaluate("[...document.querySelectorAll('.sa-wrap img')].every(i => i.complete && i.naturalWidth)"), "pictures load")
        check(pg.locator(".sa-flow li").count() == 15 and visible(".sa-flow li") == 3, "three-part strip")
        for href in pg.locator(".sa-links a, .sa-flow a").evaluate_all("n => n.map(a => a.getAttribute('href'))"):
            if not href.startswith("http"):
                check((ROOT / href).is_file(), "link " + href)
        check(not errors, f"script errors {errors}")
        pg.screenshot(path=str(ROOT / "docs" / "screenshots" / f"abroad-{width}.png"), full_page=True)
        ctx.close()
    b.close()
srv.shutdown()
print({"failures": fails})
raise SystemExit(1 if fails else 0)
