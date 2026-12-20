"""Browser checks for the scholarship finder and the designed hub pages. Run: python tests/finder_checks.py [--shots DIR]"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HUB = ROOT / "student-hub"
FAILS = []
check = lambda c, m: None if c else FAILS.append(m)
shots = Path(sys.argv[sys.argv.index("--shots") + 1]) if "--shots" in sys.argv else None

with sync_playwright() as pw:
    br = pw.chromium.launch()
    for width in (320, 390, 768, 1440):
        ctx = br.new_context(viewport={"width": width, "height": 900}, accept_downloads=True)
        ctx.set_default_timeout(8000)
        pg = ctx.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.route("http*://**/*", lambda r: r.abort())
        for name in ("write", "challenges", "resources", "career"):
            pg.goto((HUB / f"{name}.html").as_uri())
            check(pg.evaluate("document.documentElement.scrollWidth - innerWidth") <= 0, f"@{width}: overflow {name}")
            for href in pg.eval_on_selector_all("main a[href]", "a => a.map(x => x.getAttribute('href'))"):
                target = href.split("#")[0]
                if target and ":" not in target:
                    check((HUB / target).exists(), f"{name}: missing {href}")
            if shots and width in (390, 1440):
                shots.mkdir(parents=True, exist_ok=True)
                pg.screenshot(path=str(shots / f"{name}_{width}.png"), full_page=True)
        pg.fill("#sh-finder [name=subject]", "Computer science")
        pg.select_option("#sh-finder [name=country]", "China")
        text = pg.input_value("#sh-prompt")
        check("Computer science" in text and "China" in text and "Never invent" in text, "main prompt")
        pg.click("summary:has-text('Search Google')")
        check(".edu.cn" in pg.eval_on_selector("#sh-queries", "u => decodeURIComponent(u.innerHTML)"), "official-site search")
        pg.click(".sh-kind[data-kind='Travel grant']")
        t = pg.input_value("#sh-prompt")
        check("travel grants" in t and "repaid" in t and "Never invent" in t, "travel prompt")
        check(pg.get_attribute(".sh-kind[data-kind='Travel grant']", "aria-pressed") == "true", "card marked")
        check(pg.evaluate("[...document.querySelectorAll('.sh-kind img')].every(i => { i.loading = 'eager'; return true; })"), "cards")
        pg.wait_for_timeout(400)
        check(pg.evaluate("[...document.querySelectorAll('.sh-kind img')].every(i => i.complete && i.naturalWidth)"), "card pictures")
        pg.click(".sh-kind[data-kind='Scholarship']")
        pg.locator("#finder").screenshot(path=str(ROOT / "docs" / "screenshots" / "funding.png"))
        pg.click("summary:has-text('More prompts')")
        for i in range(1, 15):
            pg.select_option("#sh-which", str(i))
            t = pg.input_value("#sh-prompt")
            check("[PASTE PROFILE]" not in t and "[PASTE RELEVANT" not in t and "[COUNTRY]" not in t and len(t) > 200, f"prompt {i} filled")
        pg.click("#sh-ics")
        check("deadline first" in pg.inner_text("#sh-astatus"), "empty calendar message")
        pg.fill("#sh-add [name=name]", '=HYPERLINK("x"), <b>Test</b>')
        pg.fill("#sh-add [name=url]", "javascript:alert(1)")
        pg.click("#sh-add button")
        check(pg.locator("#sh-saved li").count() == 0, "script link refused")
        pg.fill("#sh-add [name=url]", "https://example.org/a")
        pg.fill("#sh-add [name=deadline]", "2027-03-01")
        pg.click("#sh-add button")
        check(pg.locator("#sh-saved li").count() == 1 and pg.locator("#sh-saved b").count() == 0, "saved as plain text")
        pg.reload()
        check(pg.locator("#sh-saved li").count() == 1 and pg.input_value("#sh-finder [name=subject]") == "Computer science", "kept after reload")
        for button, must in (("#sh-csv", "\"'=HYPERLINK"), ("#sh-ics", "DTSTART;VALUE=DATE:20270301")):
            with pg.expect_download() as d:
                pg.click(button)
            check(must in Path(d.value.path()).read_text(encoding="utf-8-sig"), f"{button} content")
        total = pg.locator(".sh-place").count()
        pg.select_option("#sh-filter [name=region]", "Asia")
        check(0 < pg.locator(".sh-place:visible").count() < total, "filter")
        pg.goto((HUB / "workspace.html").as_uri())
        check("Scholarship finder: 1 saved" in pg.inner_text("#sh-progress-list"), "workspace line")
        pg.goto((HUB / "challenges.html").as_uri())
        check(pg.locator(".sh-lab:visible").count() == 1, "one exercise at a time")
        pg.click("#sh-nextq")
        check(pg.locator(".sh-lab").nth(1).is_visible(), "next exercise")
        check(not errs, f"@{width}: {errs[:3]}")
        ctx.close()
    br.close()
print({"failures": FAILS})
sys.exit(1 if FAILS else 0)
