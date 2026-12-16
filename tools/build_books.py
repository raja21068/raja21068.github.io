#!/usr/bin/env python3
"""Generate books.html (from contact.html's shell) and the homepage Books strip. Facts come from the PDFs' own
front matter (title, page count, ISBN/licence, series line); nothing else is claimed. Idempotent."""
import re, html
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
FEATURED = [
 dict(img="mind", title="What Is Your Mind Doing to You?", sub="Understanding pressure, attention, emotion and rest",
      chip="Free PDF · Book", pdf="Books/What_Is_Your_Mind_Doing_to_You.pdf", size="7 MB",
      text="A 528-page book in five parts: the pressures of modern life, the body and recovery, the inner world, facing difficult experiences, and meditation as practice. It is for reflection and is not medical advice or psychological treatment.",
      meta="528 pages · © 2026 Rajesh Kumar · CC BY-NC 4.0 · ISBN 978-0-557-43431-2", btn="Read / download PDF"),
 dict(img="eat-well", title="Eat Well, Live Well", sub="The science of food, health and longevity",
      chip="In preparation", soon=True, pdf=None,
      text="A 239-page illustrated guide that moves from nutrition basics to a food-by-food atlas, the gut, the body's defences, common diseases, vitamins and minerals, dietary patterns around the world, and the kitchen, with twenty-four recipes and a week of meals.",
      meta="Edition V35 · review edition, not yet released", btn=None),
]
TECH = [
 ("learn-python", "Learn Python", "Easy examples with coloured code", "188 pages · Dec 2024", "Books/Learn_Python_Rajesh_Kumar.pdf", "1.7 MB"),
 ("ml-python", "Machine Learning with Real-World Applications using Python", "", "294 pages", "Books/Machine_Learning_with_Python_Rajesh_Kumar.pdf", "10.6 MB"),
 ("intelligent-systems", "Intelligent Systems and Computer Vision with Real-World Applications", "", "145 pages", "Books/Intelligent_Systems_Rajesh_Kumar.pdf", "5.0 MB"),
 ("nlp", "Natural Language Processing", "", "43 pages", "Books/Natural_Language_Processing_Rajesh_Kumar.pdf", "2.8 MB"),
 ("oop", "Object-Oriented Programming Lab Manual (Using Python)", "", "57 pages · Feb 2025", "Books/Object_Oriented_Programming_Rajesh_Kumar.pdf", "2.2 MB"),
]
SHOW_TECH = False  # lecture-book shelf stays off until authorship/credit of those five PDFs is confirmed
e = html.escape
def feat(b):
    acts = (f'<a class="btn btn-orange" href="{b["pdf"]}" target="_blank" rel="noopener">{b["btn"]} <span class="sr-only">({b["size"]})</span></a>' if b["pdf"]
            else '<span class="tag">Not yet available for download</span>')
    return (f'<article class="bk reveal"><img src="images/books/{b["img"]}.webp" width="640" height="910" loading="lazy" alt="Cover of {e(b["title"])}">'
            f'<div><span class="chip{" soon" if b.get("soon") else ""}">{e(b["chip"])}</span><h3>{e(b["title"])}</h3><p class="sub">{e(b["sub"])}</p>'
            f'<p>{e(b["text"])}</p><p class="meta">{e(b["meta"])}</p><div class="acts">{acts}</div></div></article>')
def tech():
    shelf, caps = [], []
    for img, t, s, m, pdf, size in TECH:
        shelf.append(f'<li><a class="cover" href="{pdf}" target="_blank" rel="noopener" aria-label="Open PDF: {e(t)} ({size})"><img src="images/books/{img}.webp" width="640" height="910" loading="lazy" alt="Cover of {e(t)}"></a></li>')
        caps.append(f'<li><b>{e(t)}</b>{e(s + " · " if s else "")}{e(m)}<br><a href="{pdf}" target="_blank" rel="noopener">PDF · {size}</a></li>')
    return '<div class="shelf-wrap"><ul class="shelf">' + "".join(shelf) + '</ul></div><ul class="shelf-caption">' + "".join(caps) + '</ul>'
src = (ROOT / "contact.html").read_text(encoding="utf-8")
head = src[: src.index('<section class="page-hero">')]
tail = src[src.index('<a class="to-top"'):]
head = re.sub(r"<title>.*?</title>", "<title>Books | Dr. Rajesh Kumar</title>", head, flags=re.S)
head = re.sub(r'\s*<link rel="stylesheet" href="assets/books\.css">', "", head)
head = head.replace("</head>", '<link rel="stylesheet" href="assets/books.css">\n</head>', 1)
book_ld = '{"@context":"https://schema.org","@type":"Book","name":"What Is Your Mind Doing to You?","author":{"@type":"Person","name":"Rajesh Kumar"},"isbn":"978-0-557-43431-2","inLanguage":"en","numberOfPages":528,"copyrightYear":2026,"license":"https://creativecommons.org/licenses/by-nc/4.0/","url":"https://raja21068.github.io/Books/What_Is_Your_Mind_Doing_to_You.pdf"}'
head = head.replace("</head>", f'<script type="application/ld+json">{book_ld}</script>\n</head>', 1)
TECH_BLOCK = f'''<section class="section books-s" id="technical">
  <div class="wrap">
    <div class="section-head reveal"><div><span class="eyebrow">Lecture books &amp; lab manuals</span></div></div>
    {tech()}
    <p class="book-note">Teaching material for courses on Python, machine learning and intelligent systems. Several share the series line "Artificial Intelligence: Theory, Applications, and Python Programming" printed on their second page.</p>
  </div>
</section>
''' if SHOW_TECH else ''
body = f'''<section class="page-hero">
  <div class="wrap">
    <div class="reveal">
      <span class="eyebrow">Books</span>
      <h1>Books</h1>
      <p class="lede">Two books beyond the lab: one on the mind, one on food.</p>
    </div>
  </div>
</section>
<section class="section alt books-s" id="featured">
  <div class="wrap">
    <div class="section-head reveal"><div><span class="eyebrow">Two books for life</span></div></div>
    <div class="book-feature">{feat(FEATURED[0])}{feat(FEATURED[1])}</div>
    <p class="book-note">These books are written for general readers. They are separate from my academic publications and are not peer-reviewed.</p>
  </div>
</section>
{TECH_BLOCK}</main>

'''
(ROOT / "books.html").write_text(head + body + tail, encoding="utf-8", newline="")
# homepage strip
strip = f'''<!-- books:begin -->
<section class="section alt books-s" id="books">
  <div class="wrap">
    <div class="section-head reveal"><div><span class="eyebrow">Books</span></div><a class="link-arrow" href="books.html">All books <i class="fas fa-arrow-right" aria-hidden="true"></i></a></div>
    <div class="book-feature">{feat(FEATURED[0])}{feat(FEATURED[1])}</div>
  </div>
</section>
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
