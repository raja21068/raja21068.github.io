#!/usr/bin/env python3
"""Render page 1 of each lecture book/lab manual to images/books/<slug>.webp (640x910). Usage: python tools/render_covers.py"""
import sys
from pathlib import Path
import pypdfium2 as pdfium
sys.path.insert(0, str(Path(__file__).parent))
from lecture_catalog import BOOKS
ROOT = Path(__file__).resolve().parent.parent
for b in BOOKS:
    pdf = pdfium.PdfDocument(str(ROOT / b["pdf"]))
    w, h = pdf[0].get_size()
    im = pdf[0].render(scale=640 / w).to_pil().convert("RGB").resize((640, 910))
    im.save(ROOT / "images/books" / f"{b['slug']}.webp", "WEBP", quality=80, method=4)
    print(b["slug"], len(pdf), flush=True)
