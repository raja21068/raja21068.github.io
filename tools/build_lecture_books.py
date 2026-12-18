#!/usr/bin/env python3
"""Rebuild lecture-books.html from tools/lecture_catalog.py: categories, each in suggested reading order. Idempotent."""
import html, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from lecture_catalog import CATS, BOOKS
ROOT = Path(__file__).resolve().parent.parent
e = html.escape
N = len(BOOKS)
import json
MF = json.loads((ROOT / 'data/book_pages.json').read_text())
src = (ROOT / "lecture-books.html").read_text(encoding="utf-8")
head = src[: src.index('<section class="page-hero">')]
tail = src[src.index('<a class="to-top"'):]
DESC = "Free lecture books and lab manuals on Python, machine learning, NLP, AI courses, research writing, networks and security, in the order students should read them."
head = re.sub(r'(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*', lambda m: m.group(1) + DESC, head)
head = re.sub(r'<script defer src="assets/bookviewer\.js"></script>\n?', "", head)
tail_js = True

def cell(b, n):
    return (f'<li><button type="button" class="sh-cover" data-open="{b["slug"]}" aria-label="Read {e(b["title"])} online, page by page">'
            f'<img src="images/books/{b["slug"]}.webp" width="640" height="910" loading="lazy" alt="Cover of {e(b["title"])}"><span class="sh-n" aria-hidden="true">{n}</span><span class="bk-read">Read online</span></button></li>')
def info(b, n):
    return f'<li class="sh-info"><b><span class="sr-only">Book {n}: </span>{e(b["title"])}</b><span class="sh-kind k-{b["kind"].split()[0].lower()}">{b["kind"]}</span><span class="sh-meta">{b["pages"]} pages</span></li>'
def rows(books, start):
    k = len(books)
    sizes = [k] if k <= 4 else [k // 2, k - k // 2] if k <= 6 else [4] * (k // 4) + ([k % 4] if k % 4 else [])
    out, i = [], 0
    for s in sizes:
        chunk = books[i:i + s]
        cls = {4: " c4", 2: " two"}.get(s, "")
        out.append(f'<div class="sh-row{cls}"><ul class="sh-books">' + "".join(cell(b, start + i + j) for j, b in enumerate(chunk))
                   + '</ul><div class="sh-board" aria-hidden="true"><i class="br l"></i><i class="br r"></i></div><ul class="sh-infos">'
                   + "".join(info(b, start + i + j) for j, b in enumerate(chunk)) + '</ul></div>')
        i += s
    return "".join(out)
STAGE = (ROOT / "tools/bv_stage.html").read_text(encoding="utf-8")
def viewer():
    tabs = "".join(f'<button type="button" role="tab" id="bvt-{b["slug"]}" aria-selected="{"true" if i == 0 else "false"}" data-book="{b["slug"]}" data-title="{e(b["title"])}" data-pages="{MF[b["slug"]]["pages"]}" data-w="{MF[b["slug"]]["w"]}" data-h="{MF[b["slug"]]["h"]}" data-pdf="{b["pdf"]}" data-size="{b["size"]}">{e(b["title"])}</button>' for i, b in enumerate(BOOKS))
    return f'<div class="bv" data-idle="1" hidden><div class="bv-tabs" role="tablist" aria-label="Choose a book">{tabs}</div>{STAGE}'
jump = "".join(f'<a href="#{k}">{e(t)} <b>{len(bs)}</b></a>' for k, t, _, bs in CATS)
secs, n = [], 1
for k, t, d, bs in CATS:
    secs.append(f'<div class="lb-cat" id="{k}"><h2>{e(t)}</h2><p class="lb-d">{e(d)}</p></div><div class="sh-wrap">{rows(bs, n)}</div>')
    n += len(bs)
body = (f'<section class="section alt books-s" id="lecture"><div class="wrap">'
        f'<p class="lb-how"><b>How to use this page.</b> The numbers on the covers are the suggested reading order, from 1 to {N}. Start at 1 and move down. The tag under each title tells you what it is: <b>Textbook</b> (explains the subject), <b>Lab manual</b> (weekly practical exercises) or <b>Course</b> (concept book and lab manual in one). Click a cover to read it page by page; the reader has the download button.</p>'
        f'<nav class="cat-jump lb-jump" aria-label="Jump to a category">{jump}</nav>' + "".join(secs) +
        '<p class="book-note">Free teaching material, Edition 2026 unless a book says otherwise. Large PDFs (Machine Learning, Intelligent Systems, NLP) may take a moment to open.</p>' + viewer() + '</div></section>\n')
sw = ('<nav class="cat-jump" aria-label="Book categories"><a href="books.html">Books for life <b>3</b></a>'
      f'<a href="lecture-books.html" aria-current="page">Lecture books &amp; lab manuals <b>{N}</b></a></nav>')
hero = ('<section class="page-hero"><div class="wrap"><div class="reveal"><span class="eyebrow">Books</span><h1>Lecture books &amp; lab manuals</h1>'
        f'<p class="lede">{N} free books for students, grouped by subject and numbered in the order to read them: Python first, then machine learning, then the AI and research courses.</p>{sw}</div></div></section>\n')
tail = re.sub(r'<script defer src="assets/bookviewer\.js"></script>\n?', "", tail)
tail = re.sub(r'(<script defer src="assets/page-flip\.browser\.js"></script>\n?)', r'\1<script defer src="assets/bookviewer.js"></script>\n', tail, count=1)
(ROOT / "lecture-books.html").write_text(head + hero + body + "</main>\n\n" + tail, encoding="utf-8", newline="")
b = (ROOT / "books.html").read_text(encoding="utf-8")
b = re.sub(r'(Lecture books &amp; lab manuals <b>)\d+(</b>)', lambda m: m.group(1) + str(N) + m.group(2), b)
(ROOT / "books.html").write_text(b, encoding="utf-8", newline="")
print("ok", N)
