#!/usr/bin/env python3
"""Page-turn viewer checks (desktop two-page, phone one-page). Run from repo root."""
import functools, http.server, json, socketserver, sys, threading
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
fails = []; fail = fails.append
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.TCPServer(("127.0.0.1", 0), functools.partial(Q, directory=str(ROOT))); P = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
from playwright.sync_api import sync_playwright
U = f"http://127.0.0.1:{P}/books.html"
with sync_playwright() as pw:
    b = pw.chromium.launch()
    pg = b.new_context(viewport={"width": 1440, "height": 900}).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("requestfailed", lambda r: errs.append("req " + r.url))
    pg.on("response", lambda r: errs.append(f"{r.status} {r.url}") if r.status >= 400 else None)
    pg.goto(U, wait_until="load"); pg.locator("#book-viewer").scroll_into_view_if_needed(); pg.wait_for_timeout(600)
    txt = lambda: pg.inner_text(".bv-count")
    if txt() != "Cover of 528": fail("initial: " + txt())
    nat = lambda sel: pg.evaluate(f"document.querySelector('{sel}').naturalWidth")
    if nat(".pr img") < 100: fail("cover image not loaded")
    pg.click(".bv-next"); pg.wait_for_timeout(350)
    if not pg.evaluate("document.querySelector('.bv').classList.contains('turning')"): fail("no turning state mid-animation")
    tr = pg.evaluate("getComputedStyle(document.querySelector('.leaf')).transform")
    if tr in ("none", ""): fail("leaf not transformed mid-turn")
    pg.screenshot(path=str(ROOT / "docs/screenshots/after_bookviewer_turning.png"), clip={"x": 200, "y": 0, "width": 1040, "height": 900})
    pg.wait_for_timeout(1100)
    if txt() != "Pages 2–3 of 528": fail("after next: " + txt())
    if nat(".pl img") < 100 or nat(".pr img") < 100: fail("spread images not loaded")
    pg.click(".bv-prev"); pg.wait_for_timeout(1300)
    if txt() != "Cover of 528": fail("after prev: " + txt())
    pg.focus(".bv-book"); pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(1300); pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(1300)
    if txt() != "Pages 4–5 of 528": fail("keyboard: " + txt())
    pg.fill(".bv-go input", "300"); pg.press(".bv-go input", "Enter"); pg.wait_for_timeout(500)
    if txt() != "Pages 300–301 of 528": fail("goto 300: " + txt())
    pg.keyboard.press("End") if False else pg.evaluate("document.querySelector('.bv-book').focus()"); pg.keyboard.press("End"); pg.wait_for_timeout(500)
    if txt() != "Pages 528 of 528": fail("end: " + txt())
    if not pg.is_disabled(".bv-next"): fail("next not disabled at end")
    pg.screenshot(path=str(ROOT / "docs/screenshots/after_bookviewer_1440.png"), clip={"x": 200, "y": 0, "width": 1040, "height": 900})
    pg.click("#bvt-eat-well"); pg.wait_for_timeout(500)
    if txt() != "Cover of 240": fail("eat tab: " + txt())
    pg.click(".bv-next"); pg.wait_for_timeout(1300)
    if txt() != "Pages 2–3 of 240" or nat(".pl img") < 100: fail("eat next: " + txt())
    if "Eat_Well" not in pg.get_attribute(".bv-dl", "href"): fail("download link not switched")
    pg.fill(".bv-go input", "999"); pg.press(".bv-go input", "Enter"); pg.wait_for_timeout(200)
    if txt() != "Pages 2–3 of 240": fail("invalid page changed view")
    pg.click("#bvt-meditation"); pg.wait_for_timeout(500)
    if txt() != "Cover of 322": fail("meditation tab: " + txt())
    pg.click(".bv-next"); pg.wait_for_timeout(1300)
    if txt() != "Pages 2–3 of 322" or nat(".pl img") < 100: fail("meditation next: " + txt())
    if "Meditation_READING" not in pg.get_attribute(".bv-dl", "href"): fail("meditation download link not switched")
    # reduced motion: instant
    r = b.new_context(viewport={"width": 1440, "height": 900}, reduced_motion="reduce").new_page(); r.goto(U); r.wait_for_timeout(400)
    r.click(".bv-next"); r.wait_for_timeout(120)
    if r.inner_text(".bv-count") != "Pages 2–3 of 528": fail("reduced motion not instant")
    # phone: one page, swipe
    m = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True).new_page(); m.goto(U); m.wait_for_timeout(500)
    if m.evaluate("getComputedStyle(document.querySelector('.pl')).display") != "none": fail("left page visible on phone")
    mt = lambda: m.inner_text(".bv-count")
    if mt() != "Cover of 528": fail("phone initial " + mt())
    m.click(".bv-next"); m.wait_for_timeout(1100)
    if mt() != "Page 2 of 528": fail("phone next " + mt())
    m.click(".bv-prev"); m.wait_for_timeout(1100)
    if mt() != "Cover of 528": fail("phone prev " + mt())
    if m.evaluate("document.documentElement.scrollWidth") > 391: fail("phone overflow")
    bb = m.locator(".bv-next").bounding_box()
    if bb["width"] < 44 or bb["height"] < 44: fail(f"next target {bb}")
    m.locator("#book-viewer").scroll_into_view_if_needed(); m.wait_for_timeout(300)
    m.screenshot(path=str(ROOT / "docs/screenshots/after_bookviewer_390.png"))
    bad = [e for e in errs if "fonts.g" not in e]
    if bad: fail(f"errors: {bad[:4]}")
    b.close()
print(json.dumps({"failures": fails}, indent=1, ensure_ascii=False)); sys.exit(1 if fails else 0)
