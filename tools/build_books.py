#!/usr/bin/env python3
"""Generate books.html (from contact.html's shell) and the homepage Books strip. Facts come from the PDFs' own
front matter (title, page count, ISBN/licence, series line); nothing else is claimed. Idempotent."""
import re, html
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
FEATURED = [
 dict(img="mind", title="What Is Your Mind Doing to You?", sub="Understanding pressure, attention, emotion and rest",
      chip="Free PDF · Book", pdf="Books/What_Is_Your_Mind_Doing_to_You.pdf", size="7 MB",
      text="A 528-page book in six parts, from the pressures of modern life to living with awareness. Written for reflection: it is not medical advice or psychological treatment.",
      parts=["The Pressures of Modern Life","The Body and Recovery","Understanding the Inner World","Facing Difficult Experiences","Meditation and the Practice of Awareness","Living with Awareness"],
      meta="528 pages · © 2026 Rajesh Kumar · CC BY-NC 4.0 · ISBN 978-0-557-43431-2", btn="Read / download PDF"),
 dict(img="eat-well", title="Eat Well, Live Well", sub="The science of food, health and longevity",
      chip="Free PDF · Illustrated book", pdf="Books/Eat_Well_Live_Well_V35.pdf", size="17 MB", btn="Read the book",
      text="A 240-page illustrated guide that moves from nutrition basics to a food-by-food atlas, the gut, the body's defences, common diseases, vitamins and minerals, dietary patterns around the world, and the kitchen, with twenty-four recipes and a week of meals.",
      parts=["Nutrition Foundations","The Illustrated Food Encyclopedia","Digestion and the Microbiome","Food as Medicine","Nutrition and Disease Prevention","The Vitamin and Mineral Encyclopedia","The Art of Living Well","From Knowledge to the Kitchen"],
      meta="240 pages · 56 chapters · © Rajesh Kumar"),
 dict(img="meditation", title="Meditation: Relax Your Body and Mind", sub="A gentle illustrated guide to practice",
      chip="Translated and visually enhanced edition", pdf="Books/Meditation_READING_small.pdf", size="18 MB", btn="Read the book",
      text="A 322-page illustrated reading edition with 37 chapters, practice cards and a simple weekly plan. It is a translated and adapted edition of existing meditation teaching; the teachings are not claimed as original work.",
      parts=["About Meditation","The Science of Meditation","The Meditations","Obstacles to Meditation","Responses to Questions About Meditation"],
      meta="322 pages · 37 chapters · Translated and visually enhanced edition · Additions © 2026 Rajesh Kumar"),
]
TECH = [
 ("learn-python", "Learn Python", "Easy examples with coloured code", "188 pages · Dec 2024", "Books/Learn_Python_Rajesh_Kumar.pdf", "1.7 MB"),
 ("ml-python", "Machine Learning with Real-World Applications using Python", "", "294 pages", "Books/Machine_Learning_with_Python_Rajesh_Kumar.pdf", "10.6 MB"),
 ("intelligent-systems", "Intelligent Systems and Computer Vision with Real-World Applications", "", "145 pages", "Books/Intelligent_Systems_Rajesh_Kumar.pdf", "5.0 MB"),
 ("nlp", "Natural Language Processing", "", "43 pages", "Books/Natural_Language_Processing_Rajesh_Kumar.pdf", "2.8 MB"),
 ("oop", "Object-Oriented Programming Lab Manual (Using Python)", "", "57 pages · Feb 2025", "Books/Object_Oriented_Programming_Rajesh_Kumar.pdf", "2.2 MB"),
]
SHOW_MEDITATION = True  # owner decided 2026-12-16 to share it, labelled as a translated and visually enhanced edition (rights risk explained to owner)
SHOW_TECH = True  # owner confirmed 2026-12-16 that the five lecture books are his to publish
e = html.escape
def feat(b):
    if b["pdf"]:
        acts = (f'<a class="btn-pill" href="{b["pdf"]}" target="_blank" rel="noopener">Get it free <span class="ar" aria-hidden="true">&#8599;</span><span class="sr-only"> (free PDF, {b["size"]}, no sign-up)</span></a>')
    else:
        acts = '<span class="btn-pill soon" aria-disabled="true">Coming soon</span>'
    parts = "".join(f"<li>{e(x)}</li>" for x in b["parts"])
    det = (f'<details class="bk-det"><summary>Details</summary><p class="det-h">{ {5:"Five",6:"Six",8:"Eight"}[len(b["parts"])] } parts</p><ol>{parts}</ol>'
           + {"mind": '<p class="det-n">Free to read and share for non-commercial use (CC BY-NC 4.0), with credit.</p>',
              "eat-well": '<p class="det-n">General information about food and health; not a substitute for medical advice.</p>',
              "meditation": '<p class="det-n">Translated and adapted from existing teaching; not authorised or endorsed by the original authors or publishers. The translation, illustrations and layout are &copy; 2026 Rajesh Kumar and free to share with this notice kept. Not a substitute for medical or psychological care. Some practices are physically demanding.</p>'}[b["img"]] + '</details>')
    badge = '<span class="free-badge">FREE</span>'
    return (f'<article class="bk reveal"><div class="bk-cover">{badge}<img src="images/books/{b["img"]}.webp" width="640" height="910" loading="lazy" alt="Cover of {e(b["title"])}"></div>'
            f'<div><span class="chip{" soon" if b.get("soon") else ""}">{e(b["chip"])}</span><h3>{e(b["title"])}</h3><p class="sub">{e(b["sub"])}</p>'
            f'<p>{e(b["text"])}</p><p class="meta">{e(b["meta"])}</p><div class="acts">{acts}{det}</div></div></article>')
import json
MF = json.loads((ROOT / "data/book_pages.json").read_text())
VIEW = [("mind", "What Is Your Mind Doing to You?", "Books/What_Is_Your_Mind_Doing_to_You.pdf", "7 MB"),
        ("eat-well", "Eat Well, Live Well", "Books/Eat_Well_Live_Well_V35.pdf", "17 MB"),
        ("meditation", "Meditation: Relax Your Body and Mind", "Books/Meditation_READING_small.pdf", "18 MB")]
def flip():
    tabs = "".join(f'<button type="button" role="tab" id="bvt-{s}" aria-selected="{"true" if i==0 else "false"}" data-book="{s}" data-title="{e(ti)}" data-pages="{MF[s]["pages"]}" data-w="{MF[s]["w"]}" data-h="{MF[s]["h"]}" data-pdf="{pdf}" data-size="{sz}">{e(ti)}</button>' for i, (s, ti, pdf, sz) in enumerate(VIEW))
    img = lambda c: f'<div class="pg {c}"><img alt="" decoding="async" width="520" height="739"></div>'
    face = lambda c: f'<div class="face {c}"><img alt="" decoding="async"></div>'
    return (f'<section class="section books-s flip-s" id="book-viewer"><div class="wrap"><div class="bv"><h2 class="flip-h">Read the <em>full book</em>, page by page</h2>'
            f'<p class="flip-p">Turn the pages like a real book. Click a page, press the arrow keys, or swipe. Every page of all three books is here.</p>'
            f'<div class="bv-tabs" role="tablist" aria-label="Choose a book">{tabs}</div>'
            f'<div class="bv-book" tabindex="0" role="group" aria-roledescription="book" aria-label="Book page viewer"><div class="bv-pages">{img("pl")}{img("pr")}<div class="leaf" aria-hidden="true">{face("f")}{face("b")}</div></div></div>'
            f'<div class="bv-ctl"><button type="button" class="bv-prev" aria-label="Previous pages">&#8592;</button><span class="bv-count" aria-hidden="true"></span><button type="button" class="bv-next" aria-label="Next pages">&#8594;</button>'
            f'<form class="bv-go"><label>Go to page <input type="number" inputmode="numeric" min="1" aria-label="Go to page number"></label><button type="submit">Go</button></form>'
            f'<button type="button" class="bv-fs" aria-pressed="false">Full screen</button><a class="bv-dl" href="#" target="_blank" rel="noopener">Download PDF <span></span></a></div>'
            f'<p class="bv-live" aria-live="polite"></p><noscript><p class="bv-hint">This viewer needs JavaScript. You can <a href="Books/What_Is_Your_Mind_Doing_to_You.pdf">open the PDF</a> instead.</p></noscript></div></div></section>')
def lib_shelf(h="h1"):
    m, eat, med = FEATURED[0], FEATURED[1], None  # homepage shelf shows the first two only (owner's choice)
    return (f'<section class="lib" id="library"><div class="wrap"><{h}>Free books</{h}><p class="by">Free to read · click a cover to open its PDF</p>'
            f'<ul class="shelf"><li><a class="cover" href="{m["pdf"]}" target="_blank" rel="noopener" aria-label="Open PDF: {e(m["title"])} (7 MB)"><img src="images/books/{m["img"]}.webp" width="640" height="910" alt="Cover of {e(m["title"])}"></a><span class="lbl">Free PDF · 7 MB</span></li>'
            f'<li><a class="cover" href="{eat["pdf"]}" target="_blank" rel="noopener" aria-label="Open PDF: {e(eat["title"])} (17 MB)"><img src="images/books/{eat["img"]}.webp" width="640" height="910" alt="Cover of {e(eat["title"])}"></a><span class="lbl">Free PDF · 17 MB</span></li>'
            + (f'<li><a class="cover" href="{med["pdf"]}" target="_blank" rel="noopener" aria-label="Open PDF: {e(med["title"])} (18 MB)"><img src="images/books/{med["img"]}.webp" width="640" height="910" alt="Cover of {e(med["title"])}"></a><span class="lbl">Free PDF · 18 MB</span></li>' if med else '') + '</ul>'
            f'<div class="plank" aria-hidden="true"></div><div class="spacer"></div></div></section>')
def tech():
    shelf, caps = [], []
    for img, t, s, m, pdf, size in TECH:
        shelf.append(f'<li><a class="cover" href="{pdf}" target="_blank" rel="noopener" aria-label="Open PDF: {e(t)} ({size})"><img src="images/books/{img}.webp" width="640" height="910" loading="lazy" alt="Cover of {e(t)}"></a></li>')
        caps.append(f'<li><b>{e(t)}</b>{e(s + " · " if s else "")}{e(m)}<br><a href="{pdf}" target="_blank" rel="noopener">Free PDF · {size}</a></li>')
    return '<div class="shelf-wrap"><ul class="shelf">' + "".join(shelf) + '</ul></div><ul class="shelf-caption">' + "".join(caps) + '</ul>'
src = (ROOT / "contact.html").read_text(encoding="utf-8")
SHELL_HEAD = src[: src.index('<section class="page-hero">')]
SHELL_TAIL = src[src.index('<a class="to-top"'):]
book_ld = '{"@context":"https://schema.org","@type":"Book","name":"What Is Your Mind Doing to You?","author":{"@type":"Person","name":"Rajesh Kumar"},"isbn":"978-0-557-43431-2","inLanguage":"en","numberOfPages":528,"copyrightYear":2026,"license":"https://creativecommons.org/licenses/by-nc/4.0/","url":"https://raja21068.github.io/Books/What_Is_Your_Mind_Doing_to_You.pdf"}'
def switcher(cur):
    a = lambda href, label, n, k: f'<a href="{href}"' + (' aria-current="page"' if cur == k else '') + f'>{label} <b>{n}</b></a>'
    return ('<nav class="cat-jump" aria-label="Book categories">' + a("books.html", "Books for life", 3 if SHOW_MEDITATION else 2, "life")
            + a("lecture-books.html", "Lecture books &amp; lab manuals", 5, "lecture") + '</nav>')
def page(fname, title, eyebrow, h1, lede, cur, body, viewer):
    head = re.sub(r"<title>.*?</title>", f"<title>{title} | Dr. Rajesh Kumar</title>", SHELL_HEAD, flags=re.S)
    head = head.replace("</head>", '<link rel="stylesheet" href="assets/books.css">\n' + ('<script defer src="assets/bookviewer.js"></script>\n' if viewer else '') + "</head>", 1)
    if viewer: head = head.replace("</head>", f'<script type="application/ld+json">{book_ld}</script>\n</head>', 1)
    hero = (f'<section class="page-hero"><div class="wrap"><div class="reveal"><span class="eyebrow">{eyebrow}</span><h1>{h1}</h1>'
            f'<p class="lede">{lede}</p>{switcher(cur)}</div></div></section>\n')
    (ROOT / fname).write_text(head + hero + body + "</main>\n\n" + SHELL_TAIL, encoding="utf-8", newline="")
life_body = f'''<section class="section alt books-s" id="life">
  <div class="wrap">
    <div class="book-feature">{feat(FEATURED[0])}{feat(FEATURED[1])}{feat(FEATURED[2]) if SHOW_MEDITATION else ""}</div>
    <p class="book-note">Written for general readers. These are separate from my academic publications and are not peer-reviewed.</p>
  </div>
</section>
{flip()}
'''
page("books.html", "Books for life", "Books", "Books for life", ("Three free books, on the mind, on food and on meditation." if SHOW_MEDITATION else "Two free books, on the mind and on food.") + " No sign-up, just open the PDF.", "life", life_body, True)
lecture_body = f'''<section class="section alt books-s" id="lecture">
  <div class="wrap">
    {tech()}
    <p class="book-note">Free teaching material for courses on Python, machine learning and intelligent systems. Several share the series line "Artificial Intelligence: Theory, Applications, and Python Programming" printed on their second page.</p>
  </div>
</section>
'''
page("lecture-books.html", "Lecture books &amp; lab manuals", "Books", "Lecture books &amp; lab manuals", "Five free books for students of Python, machine learning, NLP and intelligent systems.", "lecture", lecture_body, False)
# homepage strip
strip = f'''<!-- books:begin -->
{lib_shelf("h2")}
<div class="wrap" style="text-align:right;padding:14px 0"><a class="link-arrow" href="books.html">All free books <i class="fas fa-arrow-right" aria-hidden="true"></i></a></div>
<!-- books:end -->
'''
for f, link in (("index.html", None),):
    p = ROOT / f; t = p.read_text(encoding="utf-8")
    t = re.sub(r"<!-- books:begin -->.*?<!-- books:end -->\s*", "", t, flags=re.S)
    t = re.sub(r'\s*<link rel="stylesheet" href="assets/books\.css">', "", t)
    t = t.replace("</head>", '<link rel="stylesheet" href="assets/books.css">\n</head>', 1)
    t = t.replace("</main>", strip + "</main>", 1)
    p.write_text(t, encoding="utf-8", newline="")
print("ok")
