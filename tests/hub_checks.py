#!/usr/bin/env python3
"""Student Hub checks. Run from repo root:  python tests/hub_checks.py [--shots DIR] [--static]"""
import copy, functools, http.server, json, re, socketserver, subprocess, sys, threading
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
sys.dont_write_bytecode = True
import build_hub  # noqa: E402

FAILS = []


FINDS = (("I don't understand a concept", "Concept Tutor"), ("lecture slides make no sense", "Lecture Reader"),
         ("check my understanding", "Teach-Back Coach"), ("exam next week", "Exam Planner"),
         ("choose final year project", "FYP Planner"), ("my code has an error", "Coding Error Clinic"),
         ("is my idea new", "Research Gap Evaluator"), ("no gpu", "Zero-Budget Research Planner"),
         ("which method should I use", "Methodology Advisor"), ("prepare for viva", "Viva Examiner"),
         ("ready to submit", "Submission Readiness Checker"))


def check(cond, msg):
    if not cond:
        FAILS.append(msg)


def read(p):
    return (ROOT / p).read_text(encoding="utf-8")


def raises(cat, word):
    try:
        build_hub.validate(cat, ROOT)
    except ValueError as e:
        check(word in str(e), f"validate: message lacks '{word}': {e}")
    else:
        FAILS.append(f"validate: accepted catalog with bad {word}")


def check_catalog():
    cat = build_hub.load_catalog(ROOT / "student-hub/data/catalog.json")
    wf = cat["workflows"][0]
    check(read("student-hub/" + wf["workflow_path"]).startswith("# Paper Reading Mentor\n"), "workflow header")
    bad = copy.deepcopy(cat); bad["workflows"].append(copy.deepcopy(wf)); raises(bad, "duplicate")
    bad = copy.deepcopy(cat); bad["workflows"][0]["workflow_path"] = "workflows/nope.md"; raises(bad, "workflow_path")
    bad = copy.deepcopy(cat); del bad["workflows"][0]["verification_checks"]; raises(bad, "verification_checks")
    bad = copy.deepcopy(cat); bad["workflows"][0]["resources"][0]["url"] = "javascript:alert(1)"; raises(bad, "url")
    return cat


def pages(cat):
    return (["student-hub/index.html"] + [f"student-hub/{c['id']}.html" for c in cat["categories"] if f"student-hub/{c['id']}.html" not in build_hub.MOVED]
            + [f"student-hub/w/{w['id']}.html" for w in cat["workflows"] if w["status"] == "published"]
            + [f"student-hub/{n}.html" for n in ("challenges", "workspace", "log")])


def check_static(cat):
    before = {p: (ROOT / p).read_bytes() for p in pages(cat) + ["sitemap.xml", "assets/search-index.json"] if (ROOT / p).exists()}
    build_hub.build(ROOT)
    for p, old in before.items():
        same = read(p) == old.decode("utf-8").replace("\r\n", "\n")
        check(same, f"page and builder differ (edited by hand, or builder not run): {p}")
        if (ROOT / p).read_bytes() != old:  # a test must never overwrite the site
            (ROOT / p).write_bytes(old)
    sitemap, index = read("sitemap.xml"), json.loads(read("assets/search-index.json"))
    for p in pages(cat):
        t = read(p)
        check(len(re.findall(r"<h1[ >]", t)) == 1, f"{p}: h1 count")
        for tag in ('rel="canonical"', 'property="og:url"', 'property="og:image"', 'name="twitter:image"', 'name="description"'):
            check(t.count(tag) == 1, f"{p}: {tag}")
        if p != "student-hub/index.html":
            check('aria-label="Breadcrumb"' in t, f"{p}: breadcrumb")
        check(not re.search(r'class="(?:[^"]* )?fa-[^"]*" data-sh', t), f"{p}: fa- page class")
        for url in re.findall(r'(?:href|src)="([^"]+)"', t):
            if re.match(r"(https?:|mailto:|tel:|data:|#)", url):
                continue
            target = (ROOT / p).parent / unquote(url.split("#")[0].split("?")[0])
            check(target.exists(), f"{p}: broken link {url}")
        u = "https://raja21068.github.io/" + p.replace("student-hub/index.html", "student-hub/")
        check(sitemap.count(f"<loc>{u}</loc>") == 1, f"sitemap: {u}")
        check(sum(e["u"] == p for e in index) == 1, f"search index: {p}")
    # navigation
    tracked = subprocess.check_output(["git", "ls-files", "*.html"], cwd=ROOT, text=True).split()
    base_ref = subprocess.check_output(["git", "merge-base", "HEAD", "main"], cwd=ROOT, text=True).strip()
    mega = []
    for p in tracked:
        if p.startswith("student-hub/") or 'http-equiv="refresh"' in read(p):  # hub pages are checked below; forwarding pages have no menu
            continue
        r = subprocess.run(["git", "show", f"{base_ref}:{p}"], cwd=ROOT, capture_output=True, text=True, encoding="utf-8")
        m = re.search(r'id="mega-solve".*?(?=<div class="has-mega")', r.stdout, re.S)
        if m:
            mega.append((p, set(re.findall(r'href="([^"]+)"', m.group(0)))))
    check(len(mega) >= 58, f"nav: only {len(mega)} pages with the header menu")
    for p, old in mega + [(p, set()) for p in pages(cat)]:
        t = read(p)
        check(t.count('id="mega-hub"') == 1, f"{p}: hub menu")
        check('id="mega-solve"' not in t, f"{p}: old Discover & Solve menu left")
        block = t[t.find('id="mega-hub"'):t.find('id="mega-about"')]
        links = set(re.findall(r'href="([^"]+)"', block))
        for want in ("learn", "build", "workspace", "career", "challenges"):
            check(any(x.split("#")[0].endswith(f"student-hub/{want}.html") for x in links), f"{p}: hub menu lacks {want}")
        check(any(x.endswith("student-hub/index.html") or (p.startswith("student-hub/") and x.endswith("index.html"))
                  for x in links), f"{p}: no hub home link")
    nav = read("assets/site-nav.js")
    check("student-hub/index.html" in nav and "student-hub/career.html" in nav, "More sheet links")
    css = read("student-hub/assets/hub.css")
    check(not re.search(r"\.fa[-\s{:,.]", css), "hub.css uses an fa class")


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def check_browser(cat, shots):
    from playwright.sync_api import sync_playwright
    socketserver.ThreadingTCPServer.daemon_threads = True
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{srv.server_address[1]}/student-hub/"
    wf_url = base + "w/paper-reading-mentor.html"
    md = read("student-hub/" + cat["workflows"][0]["workflow_path"])
    with sync_playwright() as p:
        br = p.chromium.launch()

        def open_page(url, errors, **kw):
            ctx = br.new_context(**kw)
            ctx.route(re.compile(r"^https?://(?!127\.0\.0\.1)"), lambda r: r.abort())
            pg = ctx.new_page()
            pg.on("pageerror", lambda e: errors.append(str(e)))
            pg.on("response", lambda r: errors.append(f"{r.status} {r.url}") if r.status >= 400 else None)
            pg.goto(url)
            return ctx, pg

        errs = []
        ctx, pg = open_page(base + "index.html", errs, viewport={"width": 1280, "height": 900},
                            permissions=["clipboard-read", "clipboard-write"])
        box = pg.locator("#sh-q")
        first = pg.locator("#sh-results a").first
        for q, title in FINDS:
            box.fill(q)
            check(title in (first.inner_text() if first.count() else ""), f"search: {q!r} should find {title} first")
        box.fill("cant understand paper")
        first = pg.locator("#sh-results a").first
        check("Paper Reading Mentor" in first.inner_text(), "search: paper mentor not first")
        check("q=cant" in pg.url, "search: query not in URL")
        for q in ("zzzz", "??!", "看不懂"):
            box.fill(q)
            check(pg.locator("#sh-results a").count() == 0 and pg.locator("#sh-none").is_visible(), f"search: no-results {q}")
        box.fill("<img src=x onerror=window.__x=1>")
        check(pg.locator("#sh-results img, #sh-status img").count() == 0 and not pg.evaluate("window.__x"), "search: HTML injected")
        pg.locator("#sh-clear").click()
        check(box.input_value() == "" and pg.locator("#sh-none").is_hidden(), "search: clear")
        pg.goto(base + "index.html?q=understand+paper")
        check(pg.locator("#sh-results a").count() > 0, "search: ?q= not restored")

        # workflow journey
        pg.goto(wf_url)
        pg.locator("#sh-copy").click()
        pg.wait_for_function("document.getElementById('sh-copy-status').textContent !== ''")
        clip = pg.evaluate("navigator.clipboard.readText()").replace("\r\n", "\n")
        check(clip == md, "copy: clipboard differs from file")
        with pg.expect_download() as dl:
            pg.locator("#sh-download").click()
        check(dl.value.suggested_filename == "paper-reading-mentor.md", "download name")
        check(Path(dl.value.path()).read_text(encoding="utf-8") == md, "download content")
        boxes = pg.locator(".sh-checks input")
        check(boxes.count() == 5, "five checks")
        boxes.nth(0).check(); boxes.nth(3).check(); pg.reload()
        check([boxes.nth(i).is_checked() for i in range(5)] == [True, False, False, True, False], "ticks not kept")
        check("2 of 5" in pg.locator("#sh-progress").inner_text(), "progress text")
        pg.evaluate("localStorage.setItem('sh:v1:ticks:paper-reading-mentor','{bad')"); pg.reload()
        check(boxes.nth(0).is_checked() is False, "corrupt data: ticks should be empty")
        check(pg.locator("#sh-storage").is_visible(), "corrupt data: no note")
        boxes.nth(1).check(); pg.reload()
        check(boxes.nth(1).is_checked(), "corrupt data: not recovered after next tick")
        check(not errs, f"page errors: {errs[:4]}")
        # clipboard refused
        pg.evaluate("() => { navigator.clipboard.writeText = () => Promise.reject(new Error('no')); }")
        pg.locator("#sh-copy").click()
        check("Copy failed" in pg.locator("#sh-copy-status").inner_text(), "copy failure message")
        check(pg.locator("#sh-source").get_attribute("open") is not None, "copy failure: text not shown")
        ctx.close()

        # storage throws
        errs = []
        ctx = br.new_context()
        ctx.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}})")
        pg = ctx.new_page(); pg.on("pageerror", lambda e: errors_add(errs, e))
        pg.goto(wf_url)
        pg.locator(".sh-checks input").nth(0).check()
        check(pg.locator("#sh-storage").is_visible() and not [e for e in errs if "sh-" in e or "hub" in e], "blocked storage")
        ctx.close()

        # no JavaScript
        ctx = br.new_context(java_script_enabled=False)
        pg = ctx.new_page(); pg.goto(wf_url)
        check(pg.locator("#sh-download").is_visible() and pg.locator("#sh-source summary").is_visible(), "no-JS workflow")
        pg.goto(base + "index.html")
        check(pg.locator("main a[href='learn.html']").first.is_visible(), "no-JS categories")
        ctx.close()

        # layout and keyboard
        for w in (320, 375, 390, 768, 1024, 1440):
            errs = []
            ctx, pg = open_page(base + "index.html", errs, viewport={"width": w, "height": 850})
            for rel in pages(cat):
                pg.goto(base + rel.replace("student-hub/", ""))
                over = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
                check(over <= 0, f"{rel} @{w}: horizontal overflow {over}px")
                small = pg.evaluate("""[...document.querySelectorAll('main .sh-hit, main button, main input[type=search], main summary')]
                    .filter(e=>e.offsetParent && e.getBoundingClientRect().height < 43.5).map(e=>e.textContent.trim().slice(0,30))""")
                check(not small, f"{rel} @{w}: small targets {small}")
                if shots and w in (390, 1440):
                    pg.screenshot(path=str(shots / f"{Path(rel).stem}_{w}.png"), full_page=True)
            check(not errs, f"@{w}: {errs[:4]}")
            ctx.close()
        ctx, pg = open_page(base + "w/fyp-planner.html", [], viewport={"width": 390, "height": 900})
        pg.select_option("#sh-brief select >> nth=2", "3 months or less")
        brief = pg.input_value("#sh-brief-out")
        check("Time: 3 months or less" in brief and "Area:" in brief, f"brief: {brief!r}")
        ctx.close()
        ctx, pg = open_page(base + "w/viva-examiner.html", [], viewport={"width": 390, "height": 900})
        check(pg.locator(".sh-practice textarea").count() == 4, "practice: four questions")
        first_q = pg.locator(".sh-practice li").first
        check(not first_q.locator("details ul").is_visible(), "practice: answer guide starts closed")
        first_q.locator("summary").click()
        check(first_q.locator("details ul").is_visible(), "practice: answer guide opens")
        ctx.close()
        ctx, pg = open_page(base + "challenges.html", [], viewport={"width": 390, "height": 900})
        lab = pg.locator(".sh-lab").first
        lab.locator(".sh-check").click()
        check("Choose" in lab.locator(".sh-verdict").inner_text(), "lab: empty answer")
        lab.locator("input[value='2']").check(); lab.locator(".sh-check").click()
        check("Not that one" in lab.locator(".sh-verdict").inner_text(), "lab: wrong answer")
        lab.locator("input[value='0']").check(); lab.locator(".sh-check").click(); pg.reload()
        check("1 of 8 solved" in pg.inner_text("#sh-score"), "lab: solved count not kept")
        ctx.close()
        ctx, pg = open_page(base + "workspace.html", [], viewport={"width": 390, "height": 900})
        check("Nothing saved yet" in pg.inner_text("#sh-progress-list"), "workspace: empty state")
        pg.evaluate("localStorage.setItem('sh:v1:ticks:concept-tutor','[0,1]'); localStorage.setItem('other','keep')"); pg.reload()
        check("Concept Tutor: 2 of 5" in pg.inner_text("#sh-progress-list"), "workspace: progress")
        pg.fill("#sh-notes", "ask about baselines")
        with pg.expect_download() as dl:
            pg.click("#sh-export")
        saved = Path(dl.value.path()).read_text(encoding="utf-8")
        check("ask about baselines" in saved and "other" not in json.loads(saved)["data"], "workspace: export")
        pg.on("dialog", lambda d: d.accept())
        pg.click("#sh-reset")
        check("Nothing saved yet" in pg.inner_text("#sh-progress-list") and pg.input_value("#sh-notes") == "", "workspace: reset")
        check(pg.evaluate("localStorage.getItem('other')") == "keep", "workspace: reset touched other data")
        pg.set_input_files("#sh-import", files=[{"name": "w.json", "mimeType": "application/json", "buffer": saved.encode()}])
        pg.wait_for_timeout(300)
        check(pg.input_value("#sh-notes") == "ask about baselines", "workspace: import")
        pg.set_input_files("#sh-import", files=[{"name": "bad.json", "mimeType": "application/json", "buffer": b"{nope"}])
        pg.wait_for_timeout(300)
        check("could not" in pg.inner_text("#sh-work-status"), "workspace: bad import")
        ctx.close()
        ctx, pg = open_page(wf_url, [], viewport={"width": 1280, "height": 900})
        seen = set()
        for _ in range(90):
            pg.keyboard.press("Tab")
            seen.add(pg.evaluate("document.activeElement.id || ''"))
        check({"sh-download", "sh-copy"} <= seen, "keyboard cannot reach download/copy")
        ctx.close()
        br.close()
    srv.shutdown()


def errors_add(errs, e):
    errs.append(str(e))


def check_workflows(cat):
    flows = [w for w in cat["workflows"] if w["status"] == "published"]
    check(len(flows) == 51, f"expected 51 workflows, found {len(flows)}")
    for w in flows:
        md = read("student-hub/" + w["workflow_path"])
        check(md.startswith("# " + w["title"]), f"{w['id']}: title")
        check(all(f"\n## {n}. " in md for n in range(1, 11)), f"{w['id']}: ten parts")
        check(len(w["verification_checks"]) == 5, f"{w['id']}: five checks")
        page = read(f"student-hub/w/{w['id']}.html") if (ROOT / f"student-hub/w/{w['id']}.html").is_file() else ""
        check(w["id"] == "paper-reading-mentor" or "your paper" not in page.split('id="sh-source"')[0], f"{w['id']}: paper wording")


if __name__ == "__main__":
    shots = None
    if "--shots" in sys.argv:
        shots = Path(sys.argv[sys.argv.index("--shots") + 1]); shots.mkdir(parents=True, exist_ok=True)
    catalog = check_catalog()
    check_static(catalog)
    check_workflows(catalog)
    if "--static" not in sys.argv:
        check_browser(catalog, shots)
    print(json.dumps({"pages": len(pages(catalog)), "failures": FAILS}, indent=1, ensure_ascii=False))
    sys.exit(1 if FAILS else 0)
