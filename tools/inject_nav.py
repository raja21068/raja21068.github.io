#!/usr/bin/env python3
"""Idempotently add the mobile bottom-nav assets (and viewport-fit=cover) to every tracked page."""
import re, subprocess
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
files = subprocess.check_output(["git", "ls-files", "*.html"], cwd=ROOT, text=True).split()
files = sorted(set(files) - {"404.html"})  # 404 is served at any depth: no relative assets
n = 0
for rel in files:
    p = ROOT / rel
    if not p.exists():
        continue
    t = o = p.read_text(encoding="utf-8")
    pre = "../" * rel.count("/")
    t = re.sub(r'\s*<link rel="stylesheet" href="[^"]*assets/site-nav\.css">', "", t)
    t = re.sub(r'\s*<script defer src="[^"]*assets/site-nav\.js"></script>', "", t)
    t = t.replace("</head>", f'<link rel="stylesheet" href="{pre}assets/site-nav.css>\n</head>'.replace('css>', 'css">'), 1)
    t = t.replace("</body>", f'<script defer src="{pre}assets/site-nav.js"></script>\n</body>', 1)
    t = re.sub(r'(<meta name="viewport" content="[^"]*?)(?:, ?viewport-fit=cover)?(")', r'\1, viewport-fit=cover\2', t, count=1)
    if t != o:
        p.write_text(t, encoding="utf-8", newline=""); n += 1
print("updated", n)
