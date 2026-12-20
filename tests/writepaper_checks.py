"""Browser checks for write-a-paper.html. Run: python tests/writepaper_checks.py [--shots DIR]"""
import sys
from pathlib import Path
from urllib.parse import unquote
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
FAILS = []
check = lambda c, m: None if c else FAILS.append(m)
shots = Path(sys.argv[sys.argv.index("--shots") + 1]) if "--shots" in sys.argv else None
url = (ROOT / "write-a-paper.html").as_uri()

with sync_playwright() as p:
    br = p.chromium.launch()
    for width in (320, 390, 768, 1024, 1440):
        ctx = br.new_context(viewport={"width": width, "height": 900})
        pg = ctx.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.route("http*://**/*", lambda r: r.abort())
        pg.goto(url)
        def open_group(n):
            first = 1 if n < 4 else 4 if n < 9 else 9 if n < 11 else 11
            pg.click(f".wp-rail a.wp-gh[href='#stage-{first}']")
        over = lambda what: check(pg.evaluate("document.documentElement.scrollWidth - innerWidth") <= 0, f"@{width}: overflow on {what}")
        for n in range(1, 13):
            open_group(n); pg.click(f".wp-rail a[data-n='{n}']"); pg.wait_for_timeout(250)
            check(pg.locator(".wo-step:visible").count() == 1 and pg.locator(f"#stage-{n}").is_visible(), f"@{width}: step {n}")
            over(f"step {n}")
        check(pg.locator(".wo-chk input").count() == 24, "24 checks")
        check(pg.locator(".wp-skills li:visible").count() == 4 and pg.locator(".wp-copy").count() == 8 and pg.locator("#steps a[href$='academic-research-skills/']").count() == 8, "four cards, copy buttons and site links")
        open_group(3); pg.click(".wp-rail a[data-n='3']"); pg.wait_for_timeout(250)
        pg.click(".wp-skills li .wp-copy >> nth=0"); pg.wait_for_timeout(300); check(pg.inner_text(".wp-skills li .wp-said >> nth=0") != "", "card copy"); pg.click("#stage-3 .wp-copy"); pg.wait_for_timeout(300)
        check(pg.inner_text("#stage-3 .wp-said") != "", "copy message")
        check(pg.locator(".wp-skill .wp-copy").count() == 4 and pg.locator(".wp-skill a[href$='academic-research-skills/']").count() == 4, "copy buttons and site links")
        pg.click(".wp-rail a[data-n='3']"); pg.wait_for_timeout(250)
        pg.click("#stage-3 .wp-copy"); pg.wait_for_timeout(300)
        check(pg.inner_text("#stage-3 .wp-said") != "", "copy message")
        check(pg.locator(".wp-copy").count() == 4 and pg.locator(".wp-skill a[href$='academic-research-skills/']").count() == 4, "copy buttons and site links")
        pg.click(".wp-rail a[data-n='3']"); pg.wait_for_timeout(250)
        pg.click("#stage-3 .wp-copy"); pg.wait_for_timeout(300)
        check(pg.inner_text("#stage-3 .wp-said") != "", "copy message")
        check(pg.locator(".wp-copy").count() == 4 and pg.locator(".wp-skill a[href$='academic-research-skills/']").count() == 4, "copy buttons and site links")
        pg.click(".wp-rail a[data-n='3']"); pg.wait_for_timeout(250)
        pg.click("#stage-3 .wp-copy"); pg.wait_for_timeout(300)
        check(pg.inner_text("#stage-3 .wp-said") != "", "copy message")
        check(pg.locator(".wp-skill").count() == 4 and pg.locator(".wp-group").count() == 4, "skills in steps")
        check(pg.locator(".wp-group.open").count() == 1 and "Continue: step" in pg.inner_text(".wp-go"), "one stage open")
        open_group(3); pg.click(".wp-rail a[data-n='3']"); pg.wait_for_timeout(250)
        pg.check("#wo3_0")
        pg.check("#wo3_1")
        check("2 of 24" in pg.inner_text("#woTxt"), f"@{width}: counter")
        check("done" in pg.get_attribute(".wp-rail a[data-n='3']", "class"), "rail done mark")
        pg.click("#stage-3 .wp-next"); pg.wait_for_timeout(250)
        check(pg.locator("#stage-4").is_visible(), "next")
        pg.click("#stage-4 .wp-prev"); pg.wait_for_timeout(250)
        check(pg.locator("#stage-3").is_visible(), "previous")
        pg.reload()
        check(pg.locator("#stage-3").is_visible() and pg.is_checked("#wo3_0"), f"@{width}: progress kept")
        pg.click(".wp-tabs a[data-tab=samples]"); pg.wait_for_timeout(250)
        check(pg.locator("#samples").is_visible() and not pg.locator("#steps").is_visible(), "samples tab")
        over("samples")
        pg.click(".wp-tabs a[data-tab=progress]"); pg.wait_for_timeout(250)
        check(pg.locator("#wp-summary li").count() == 12 and "2 of 2" in pg.inner_text("#wp-summary"), "progress tab")
        pg.click("#wp-summary a >> nth=9"); pg.wait_for_timeout(250)
        check(pg.locator("#stage-10").is_visible(), "summary link")
        check(not errs, f"@{width}: {errs[:2]}")
        if shots and width in (390, 1440):
            shots.mkdir(parents=True, exist_ok=True)
            pg.goto("about:blank")
            pg.goto(url + "#stage-3")
            pg.evaluate("scrollTo(0,0)")
            pg.wait_for_timeout(700)
            pg.screenshot(path=str(shots / f"paper_{width}.png"), full_page=True)
        ctx.close()
    ctx = br.new_context(java_script_enabled=False)
    pg = ctx.new_page()
    pg.goto(url)
    check(pg.locator(".wo-step:visible").count() == 12, "no-JS: all steps shown")
    for href in pg.eval_on_selector_all(".wp-res a, .wp-hero img", "els => els.map(e => e.getAttribute('href') || e.getAttribute('src'))"):
        if not href.startswith("http"):
            check((ROOT / unquote(href)).is_file(), f"missing file {href}")
    br.close()
print({"failures": FAILS})
sys.exit(1 if FAILS else 0)
