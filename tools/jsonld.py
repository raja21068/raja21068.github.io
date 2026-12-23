#!/usr/bin/env python3
"""Structured data (schema.org JSON-LD) shared by the page builders. Only facts already shown on the site."""
import json

SITE = "https://raja21068.github.io/"
PERSON = {"@type": "Person", "@id": SITE + "#person", "name": "Rajesh Kumar", "honorificPrefix": "Dr.", "url": SITE + "about.html",
          "sameAs": ["https://orcid.org/0000-0003-0813-7485", "https://scholar.google.com/citations?user=2_F5e_YAAAAJ",
                     "https://github.com/raja21068"]}
WEBSITE = {"@type": "WebSite", "@id": SITE + "#website", "url": SITE, "name": "From Research to Practice — Dr. Rajesh Kumar"}


def script(url, title, desc, kind="WebPage", trail=(), **extra):
    """One JSON-LD block: the page itself plus its breadcrumb. trail = ((name, url), ...) between Home and this page."""
    page = {"@type": kind, "@id": url + "#webpage", "url": url, "name": title, "description": desc, "inLanguage": "en",
            "isPartOf": WEBSITE, "author": PERSON, **extra}
    steps = [("Home", SITE), *trail, (title, url)]
    crumbs = {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i, "name": n, "item": u} for i, (n, u) in enumerate(steps, 1)]}
    data = json.dumps({"@context": "https://schema.org", "@graph": [page, crumbs]}, ensure_ascii=False).replace("<", "\\u003c")
    return f'<script type="application/ld+json" data-ld="page">{data}</script>'
