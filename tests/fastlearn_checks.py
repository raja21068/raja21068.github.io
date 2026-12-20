"""Browser checks for fast-ai.html and prompt-sim.html. Run: python tests/fastlearn_checks.py [--shots DIR]"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
FAILS = []
check = lambda c, m: None if c else FAILS.append(m)
shots = Path(sys.argv[sys.argv.index("--shots") + 1]) if "--shots" in sys.argv else None
home, sim = (ROOT / "fast-ai.html").as_uri(), (ROOT / "prompt-sim.html").as_uri()

with sync_playwright() as p:
    br = p.chromium.launch()
    for width in (320, 390, 768, 1024, 1440):
        ctx = br.new_context(viewport={"width": width, "height": 900})
        pg = ctx.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.route("http*://**/*", lambda r: r.abort())
        over = lambda what: check(pg.evaluate("document.documentElement.scrollWidth - innerWidth") <= 0, f"@{width}: overflow {what}")
        pg.goto(home)
        over("home")
        hrefs = pg.eval_on_selector_all(".fl-g", "els => els.map(e => e.getAttribute('href'))")
        check(len(set(hrefs)) == 29 and all((ROOT / h).is_file() for h in hrefs), f"29 guide links: {len(set(hrefs))}")
        check(not pg.locator("#fl-cont").is_visible(), "continue box starts hidden")
        pg.fill("#fl-q", "slides")
        check(pg.locator(".fl-g:visible").count() >= 1 and pg.locator(".fl-cat:visible").count() < 6, f"@{width}: search")
        pg.fill("#fl-q", "zzzz")
        check(pg.locator(".fl-g:visible").count() == 0 and "No guide" in pg.inner_text("#fl-count"), "no match")
        pg.fill("#fl-q", "")
        check(pg.locator(".fl-cat:visible").count() == 6, "reset")
        hot = pg.eval_on_selector_all(".fl-hot a", "els => els.map(e => e.getAttribute('href'))")
        check(len(hot) == 3 and all((ROOT / h).is_file() for h in hot), f"hot links {hot}")
        pg.click(".fl-tabs button[data-cat=work]")
        check(pg.locator(".fl-g:visible").count() == 4, f"@{width}: category tab")
        pg.click(".fl-tabs button[data-cat='']")
        check(pg.locator(".fl-g:visible").count() == 29, "all tab")
        check(pg.locator(".page-hero .sim").is_visible() and pg.locator("a[href='fast-ai.html'][aria-current]").count() >= 1, "demo and menu link")
        pg.click(".fl-g[href='use-ai-well.html']")
        pg.wait_for_url("**/use-ai-well.html")
        pg.goto(home)
        check(pg.locator("#fl-cont").is_visible() and "1 of 29" in pg.inner_text("#fl-done"), f"@{width}: continue box")
        if shots and width in (390, 1440):
            shots.mkdir(parents=True, exist_ok=True)
            pg.wait_for_timeout(600)
            pg.screenshot(path=str(shots / f"home_{width}.png"), full_page=True)
        pg.goto(sim)
        pg.wait_for_timeout(400)
        over("sim")
        check(pg.locator("#pl").is_visible(), "lab shown")
        full = pg.input_value("#pl-prompt")
        check("PhD student" in full and "attached the 3 papers" not in full, "default prompt")
        a = pg.inner_text("#pl-out")
        pg.uncheck(".pl-sw input[data-k=role]"); pg.uncheck(".pl-sw input[data-k=ctx]"); pg.uncheck(".pl-sw input[data-k=fmt]")
        check("PhD student" not in pg.input_value("#pl-prompt") and pg.inner_text("#pl-out") != a, f"@{width}: switches")
        pg.check(".pl-sw input[data-k=role]")
        pg.fill("input[type=text][data-k=role]", "You are my tutor.")
        check(pg.input_value("#pl-prompt").startswith("You are my tutor."), "edited part used")
        for i in range(6):
            pg.click("#pl-next")
            check(pg.inner_text("#pl-out").strip() != "" or pg.locator("#pl-out div").count() > 0, f"empty output {i}")
            over(f"task {i}")
        check("6 tried" in pg.inner_text("#pl-tried"), "tried count")
        pg.click("#pl-copy")
        pg.wait_for_timeout(200)
        check(pg.inner_text("#pl-status") != "", "copy message")
        check(not errs, f"@{width}: {errs[:2]}")
        if shots and width in (390, 1440):
            pg.reload()
            pg.wait_for_timeout(600)
            pg.screenshot(path=str(shots / f"sim_{width}.png"), full_page=True)
        ctx.close()
    br.close()
print({"failures": FAILS})
sys.exit(1 if FAILS else 0)
