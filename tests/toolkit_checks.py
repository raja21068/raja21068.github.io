"""Browser checks for toolkit.html: filters, links, preview, layout. Run: python tests/toolkit_checks.py [--shots DIR]"""
import json, re, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
FAILS = []
check = lambda c, m: None if c else FAILS.append(m)
shots = Path(sys.argv[sys.argv.index("--shots") + 1]) if "--shots" in sys.argv else None
url = (ROOT / "toolkit.html").as_uri()

with sync_playwright() as p:
    br = p.chromium.launch()
    for width in (320, 390, 768, 1024, 1440):
        pg = br.new_page(viewport={"width": width, "height": 900})
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.route("**/*", lambda r: r.continue_() if r.request.url.startswith("file:") else
                 (r.fulfill(body="# Sample README", headers={"access-control-allow-origin": "*"}) if r.request.url.endswith("README.md") else r.abort()))
        pg.goto(url)
        pg.wait_for_timeout(500)
        over = pg.evaluate("document.documentElement.scrollWidth - innerWidth")
        check(over <= 0, f"@{width}: overflow {over}px")
        vis = lambda: pg.locator(".sk-card:visible").count()
        check(vis() == 31, f"@{width}: {vis()} cards at start")
        check(pg.locator(".sk-dl").count() == 28 and pg.locator(".tk-look").count() == 31, "buttons")
        pg.click(".tk-roles button[data-role=tea]")
        check(vis() == 9 and not pg.locator("#research-skills").is_visible(), f"@{width}: teacher filter {vis()}")
        pg.click(".tk-roles button[data-role='']")
        pg.check("input[value=career]")
        check(vis() == 2, f"@{width}: career filter {vis()}")
        pg.uncheck("input[value=career]")
        pg.check("input[value=github]")
        check(vis() == 3, f"@{width}: github-only {vis()}")
        pg.uncheck("input[value=github]")
        pg.fill("#tk-q", "zzzz")
        check(vis() == 0 and pg.locator("#sk-none").is_visible(), f"@{width}: no-match")
        pg.fill("#tk-q", "rubric")
        check(vis() >= 1, f"@{width}: search")
        pg.fill("#tk-q", "")
        pg.locator(".tk-look").first.click()
        pg.wait_for_timeout(300)
        check(pg.locator("#tk-pv-text").is_visible() and "Sample README" in pg.inner_text("#tk-pv-text"), f"@{width}: preview")
        pg.click("#tk-pv-close")
        check(not pg.locator("#tk-preview").is_visible(), "preview close")
        check(not pg.locator("#how-it-works").is_visible(), "how-to starts closed")
        pg.evaluate("location.hash='how-it-works'")
        pg.wait_for_timeout(200)
        check(pg.locator("#how-it-works").is_visible(), "how-to opens from its link")
        check(not errs, f"@{width}: {errs[:3]}")
        if shots and width in (390, 1440):
            shots.mkdir(parents=True, exist_ok=True)
            pg.goto("about:blank")
            pg.goto(url)
            pg.wait_for_timeout(800)
            pg.screenshot(path=str(shots / f"toolkit_{width}.png"), full_page=True)
        pg.close()
    br.close()
print(json.dumps({"failures": FAILS}, indent=1))
if FAILS: sys.exit(1)

with sync_playwright() as p:
    br = p.chromium.launch()
    for width in (390, 1440):
        pg = br.new_page(viewport={"width": width, "height": 900})
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(url)
        pg.locator("#aside-tool").scroll_into_view_if_needed()
        pg.wait_for_timeout(5000)
        bad = []
        if pg.locator("#aside-tool a[href='https://aside.com/download']").count() != 1: bad.append("no download link")
        if not pg.inner_text("#ad .ad-chat").strip(): bad.append("demo did not run")
        if pg.evaluate("document.documentElement.scrollWidth - innerWidth") > 0: bad.append("overflow")
        if errs: bad.append(errs[0])
        print(width, "aside:", bad or "ok")
        if shots:
            shots.mkdir(parents=True, exist_ok=True)
            pg.locator("#aside-tool").screenshot(path=str(shots / f"aside_{width}.png"))
        if bad: sys.exit(1)
        pg.close()
    br.close()
