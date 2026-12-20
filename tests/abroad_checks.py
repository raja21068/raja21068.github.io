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
    for width in (1280, 390):
        ctx = b.new_context(viewport={"width": width, "height": 900}, permissions=["clipboard-read", "clipboard-write"])
        pg = ctx.new_page()
        errors = []
        pg.on("pageerror", lambda x: errors.append(str(x)))
        pg.goto(base + "student-hub/build.html", wait_until="load")
        pg.fill("#sh-nav [name=interest]", "AI for farming")
        pg.check("#sh-nav input[value=PhD]")
        pg.click("#sh-nav-copy"); pg.wait_for_timeout(300)
        clip = pg.evaluate("navigator.clipboard.readText()")
        check("Level: PhD" in clip and "AI for farming" in clip and "Do not invent" in clip, "navigator prompt")
        pg.reload(wait_until="load")
        check(pg.input_value("#sh-nav [name=interest]") == "AI for farming" and pg.is_checked("#sh-nav input[value=PhD]"), "navigator answers kept")
        pg.evaluate("document.querySelectorAll('img').forEach(i => i.loading = 'eager')")
        pg.wait_for_timeout(500)
        check(pg.evaluate("[...document.querySelectorAll('#sh-nav img')].every(i => i.complete && i.naturalWidth)"), "navigator pictures")
        check(pg.evaluate("document.documentElement.scrollWidth <= innerWidth"), f"navigator sideways scroll {width}")
        check(not errors, f"navigator errors {errors}")
        pg.locator("#sh-nav").screenshot(path=str(ROOT / "docs" / "screenshots" / f"navigator-{width}.png"))
        ctx.close()
    for width in (1280, 390):
        ctx = b.new_context(viewport={"width": width, "height": 900}, permissions=["clipboard-read", "clipboard-write"])
        pg = ctx.new_page()
        errors = []
        pg.on("pageerror", lambda x: errors.append(str(x)))
        pg.goto(base + "student-hub/learn.html", wait_until="load")
        pg.fill("#sh-theory [name=topic]", "Linear algebra")
        pg.click("#sh-theory-copy"); pg.wait_for_timeout(300)
        clip = pg.evaluate("navigator.clipboard.readText()")
        check("Linear algebra" in clip and "Undergraduate" in clip and "Do not show the answer" in clip, "theory prompt")
        pg.evaluate("document.querySelectorAll('img').forEach(i => i.loading = 'eager')")
        pg.wait_for_timeout(500)
        check(pg.evaluate("[...document.querySelectorAll('#sh-theory img')].every(i => i.complete && i.naturalWidth)"), "theory pictures")
        check(pg.evaluate("document.documentElement.scrollWidth <= innerWidth"), f"theory sideways scroll {width}")
        check(not errors, f"theory errors {errors}")
        pg.locator("#sh-theory").screenshot(path=str(ROOT / "docs" / "screenshots" / f"theory-{width}.png"))
        ctx.close()
    b.close()
srv.shutdown()
print({"failures": fails})
raise SystemExit(1 if fails else 0)
