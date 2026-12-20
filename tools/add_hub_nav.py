#!/usr/bin/env python3
"""Replace the "Discover & Solve" header menu with "Student Hub" on every page. Idempotent.
The Discover & Solve pages and links stay; they move inside the new menu."""
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CATS = (("learn", "Learn and understand"), ("build", "Build a project"), ("research", "Do research"),
        ("write", "Write and defend"), ("career", "Find opportunities"), ("check", "Check AI work"))


def convert(block, up):
    hub = up + "student-hub/"
    block = block.replace('aria-controls="mega-solve">Discover &amp; Solve', 'aria-controls="mega-hub">Student Hub')
    block = block.replace('id="mega-solve"', 'id="mega-hub"')
    block = re.sub(r'<a class="fxm-start" href="[^"]*">.*?(<i class="fas fa-arrow-right")',
                   f'<a class="fxm-start" href="{hub}index.html"><span class="fxm-badge">Not sure? Start here</span>'
                   r'<b>Find help for your problem</b><small>Say it in your own words. For study, projects and research.</small>\1',
                   block, count=1, flags=re.S)
    solve = (f'<p class="hub-solve">Discover &amp; Solve: <a href="{up}solve.html">all 10 problems</a> '
             f'<a href="{up}solve.html#all">at a glance</a> <a href="{up}solve.html#p-work">AI at work</a> '
             f'<a href="{up}solve.html#p-business">small business</a> <a href="{up}solve.html#ask">tell me yours</a></p>')
    block = re.sub(r'<a class="fxm-all" href="[^"]*">.*?</a>', solve, block, count=1, flags=re.S)
    side = '<div class="mega-side"><span class="mega-label">Student Hub</span>' + "".join(
        f'<a href="{hub}{i}.html">{n}</a>' for i, n in CATS) + "</div>"
    return re.sub(r'<div class="mega-side">.*?</div>', lambda m: side, block, count=1, flags=re.S)


def main():
    files = subprocess.check_output(["git", "ls-files", "*.html"], cwd=ROOT, text=True).split()
    n = 0
    for rel in files:
        p = ROOT / rel
        t = p.read_bytes().decode("utf-8")
        m = re.search(r'<div class="has-mega" data-pages="solve\.html.*?(?=<div class="has-mega" data-pages="about\.html)', t, re.S)
        if rel.startswith("student-hub/") or not m or 'id="mega-solve"' not in m.group(0):
            continue
        up = "../" * rel.count("/")
        p.write_bytes((t[:m.start()] + convert(m.group(0), up) + t[m.end():]).encode("utf-8"))
        n += 1
    print("updated", n)


if __name__ == "__main__":
    main()
