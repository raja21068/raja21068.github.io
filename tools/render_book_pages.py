#!/usr/bin/env python3
"""Render every page of the free books to WebP for the page-turn viewer (images/books/<slug>/pNNN.webp).
Usage: python tools/render_book_pages.py [slug ...]   Resumable: skips existing files. Writes data/book_pages.json."""
import json, os, sys
from pathlib import Path
import pypdfium2 as pdfium
ROOT = Path(__file__).resolve().parent.parent
BOOKS = {"mind": "Books/What_Is_Your_Mind_Doing_to_You.pdf", "eat-well": "Books/Eat_Well_Live_Well_V35.pdf", "meditation": "Books/Meditation_READING_small.pdf"}
sys.path.insert(0, str(Path(__file__).parent))
from lecture_catalog import BOOKS as LB
BOOKS.update({b["slug"]: b["pdf"] for b in LB})
FORCE = "--force" in sys.argv; sys.argv = [a for a in sys.argv if a != "--force"]
W, Q = 520, 66
mf = ROOT / "data/book_pages.json"
manifest = json.loads(mf.read_text()) if mf.exists() else {}
for slug in (sys.argv[1:] or [b["slug"] for b in LB]):
    pdf = pdfium.PdfDocument(str(ROOT / BOOKS[slug])); n = len(pdf)
    out = ROOT / "images/books" / slug; out.mkdir(parents=True, exist_ok=True)
    w0, h0 = pdf[0].get_size()
    for i in range(n):
        f = out / f"p{i+1:03d}.webp"
        if f.exists() and not FORCE: continue
        pg = pdf[i]; w, h = pg.get_size()
        pg.render(scale=W / w).to_pil().convert("RGB").save(f, "WEBP", quality=Q, method=4)
    manifest[slug] = {"pages": n, "w": W, "h": round(W * h0 / w0), "bytes": sum(p.stat().st_size for p in out.glob("p*.webp"))}
    print(slug, manifest[slug], flush=True)
(ROOT / "data").mkdir(exist_ok=True); mf.write_text(json.dumps(manifest, indent=1))
