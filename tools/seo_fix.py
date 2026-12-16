#!/usr/bin/env python3
"""Idempotent SEO/head fixer for the static site.

Run from the repo root:  python tools/seo_fix.py
- rewrites every self-reference https://raja21068.github.io/raja/ -> https://raja21068.github.io/
- (re)generates one managed <!-- seo:begin --> ... <!-- seo:end --> block per page:
  unique description, self-referencing canonical, absolute Open Graph/Twitter tags,
  reciprocal EN/zh-CN hreflang (+ x-default), BreadcrumbList JSON-LD
- regenerates sitemap.xml and robots.txt
Only files tracked by git are touched; local backups (index-classic etc.) are ignored.
"""
import json, re, subprocess, sys, datetime, html
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE = "https://raja21068.github.io/"
OLD = "https://raja21068.github.io/raja/"
IMG = BASE + "brand-banner.jpg"           # 1400x350 banner (summary_large_image is a wide crop)
TODAY = datetime.date.today().isoformat()

# page -> (description, zh page or None, breadcrumb name, priority)
EN = {
 "index.html": ("Dr. Rajesh Kumar, Postdoctoral Researcher at Beihang University (Hangzhou). Research in federated learning, privacy-preserving and healthcare AI, blockchain, medical imaging, cybersecurity and agentic AI.", "cn.html", "Home", "1.0"),
 "about.html": ("Biography, positions, education, patents, awards and academic service of Dr. Rajesh Kumar, Postdoctoral Researcher at Beihang University (Hangzhou) and UESTC alumnus.", "cn-about.html", "About", "0.8"),
 "research.html": ("Research areas, funded projects and prototypes of Dr. Rajesh Kumar: federated learning, medical imaging AI, blockchain security and agentic research automation.", "cn-research.html", "Research", "0.9"),
 "teaching.html": ("Teaching experience and open educational resources by Dr. Rajesh Kumar, including courses, tutorials and interactive learning material.", "cn-teaching.html", "Teaching", "0.6"),
 "collaborate.html": ("Research collaboration, joint projects and student opportunities with Dr. Rajesh Kumar in trustworthy and privacy-preserving AI for healthcare and science.", "cn-collaborate.html", "Collaborate", "0.6"),
 "contact.html": ("Contact details and academic profile links for Dr. Rajesh Kumar, Postdoctoral Researcher at Beihang University (Hangzhou).", "cn-contact.html", "Contact", "0.6"),
 "news.html": ("News and selected publications from Dr. Rajesh Kumar: recent papers, preprints, grants and announcements.", "cn-news.html", "News & selected publications", "0.7"),
 "books.html": ("Free books by Dr. Rajesh Kumar: What Is Your Mind Doing to You?, Eat Well, Live Well and a Meditation reading edition, with an online page-by-page reader for the first two.", None, "Books for life", "0.7"),
 "agentic-lab.html": ("The Agentic AI Research Lab: autonomous agents, multi-agent systems, research agents and an open challenge on agent memory, linked to the work that exists.", None, "Agentic AI Research Lab", "0.7"),
 "learning-paths.html": ("Learning pathways: AI foundations, machine learning and deep learning, LLMs and agents, and AI research methodology, mapped to free Learn.AI courses.", None, "Learning pathways", "0.7"),
 "lecture-books.html": ("Free lecture books and lab manuals on Python, machine learning, natural language processing and intelligent systems.", None, "Lecture books & lab manuals", "0.7"),
 "talks.html": ("Keynotes, invited talks, awards and academic service of Dr. Rajesh Kumar.", "cn-talks.html", "Talks & awards", "0.5"),
 "Research_Lab/index.html": ("Research Lab of Dr. Rajesh Kumar: interactive demonstrations, software and case studies in federated learning, medical imaging AI and agentic research automation.", None, "Research Lab", "0.9"),
 "Research_Lab/case-studies/researchledger.html": ("Case study: ResearchLedger, an open-source tool by Dr. Rajesh Kumar for tracing research claims to their evidence.", None, "ResearchLedger", "0.6"),
 "Research_Lab/case-studies/autoresearch.html": ("Case study: AutoResearch, an execution-grounded multi-agent framework for reliable research automation (arXiv preprint).", None, "AutoResearch", "0.6"),
 "Research_Lab/case-studies/blockchain-federated-ct.html": ("Case study: blockchain-federated learning and deep learning models for CT image analysis with privacy protection.", None, "Blockchain-federated CT", "0.6"),
 "publications.html": ("Complete publication list of Dr. Rajesh Kumar: journal articles, conference papers, book chapters, other articles and preprints, with search and links to publishers.", None, "Publications", "0.9"),
 "journal-papers.html": ("Journal articles by Dr. Rajesh Kumar with authors, venues, years and DOI or publisher links.", None, "Journal articles", "0.7"),
 "conference-papers.html": ("Conference papers by Dr. Rajesh Kumar with authors, venues, years and publisher links.", None, "Conference papers", "0.7"),
 "book-chapter.html": ("Book chapter by Dr. Rajesh Kumar with publisher details and links.", None, "Book chapters", "0.5"),
 "other-articles.html": ("Other peer-reviewed articles by Dr. Rajesh Kumar with venues, years and links.", None, "Other articles", "0.5"),
 "preprints.html": ("Preprints by Dr. Rajesh Kumar, including arXiv papers, with links to the full text.", None, "Preprints", "0.7"),
 "patents.html": ("Patents and intellectual property of Dr. Rajesh Kumar.", None, "Patents", "0.5"),
}
ZH = {
 "cn.html": ("Rajesh Kumar 博士，北京航空航天大学杭州国际创新研究院博士后研究员。研究方向：联邦学习、隐私保护与医疗人工智能、区块链、医学影像、网络安全与智能体人工智能。", "index.html", "首页"),
 "cn-about.html": ("Rajesh Kumar 博士的个人简介：任职经历、教育背景、专利、奖项与学术服务。", "about.html", "关于"),
 "cn-research.html": ("Rajesh Kumar 博士的研究方向、科研项目与原型系统：联邦学习、医学影像人工智能、区块链安全与智能体科研自动化。", "research.html", "研究"),
 "cn-teaching.html": ("Rajesh Kumar 博士的教学经历与开放教育资源。", "teaching.html", "教学"),
 "cn-collaborate.html": ("与 Rajesh Kumar 博士开展科研合作、联合项目与学生培养。", "collaborate.html", "合作"),
 "cn-contact.html": ("Rajesh Kumar 博士的联系方式与学术主页链接。", "contact.html", "联系"),
 "cn-news.html": ("Rajesh Kumar 博士的最新动态与代表性论文。", "news.html", "动态与论文"),
 "cn-talks.html": ("Rajesh Kumar 博士的主旨报告、邀请报告、奖项与学术服务。", "talks.html", "报告与奖项"),
}

def tracked_html():
    out = subprocess.check_output(["git", "ls-files", "*.html"], cwd=ROOT, text=True)
    return [l.strip() for l in out.splitlines() if l.strip()]

def url_for(rel):
    if rel == "index.html":
        return BASE
    if rel.endswith("/index.html"):
        return BASE + rel[: -len("index.html")]
    return BASE + rel

STRIP = [
    r'<link[^>]+rel="canonical"[^>]*>\s*',
    r'<link[^>]+rel="alternate"[^>]+hreflang[^>]*>\s*',
    r'<meta[^>]+name="description"[^>]*/?>\s*',
    r'<meta[^>]+name="description"\s*/?>\s*',
    r'<meta[^>]+property="og:[a-z:_]+"[^>]*>\s*',
    r'<meta[^>]+name="twitter:[a-z:_]+"[^>]*>\s*',
    r'<!-- seo:begin -->.*?<!-- seo:end -->\s*',
]

def build_block(rel, text):
    zh = rel in ZH
    if zh:
        desc, other, crumb = ZH[rel]
        en_rel, zh_rel = other, rel
    else:
        desc, zh_rel, crumb, _ = EN[rel]
        en_rel = rel
    title = re.search(r"<title>(.*?)</title>", text, re.S).group(1).strip()
    canon = url_for(rel)
    a = html.escape(desc, quote=True)
    L = [
        f'<meta name="description" content="{a}">',
        f'<link rel="canonical" href="{canon}">',
    ]
    if zh_rel:
        L += [
            f'<link rel="alternate" hreflang="en" href="{url_for(en_rel)}">',
            f'<link rel="alternate" hreflang="zh-CN" href="{url_for(zh_rel)}">',
            f'<link rel="alternate" hreflang="x-default" href="{url_for(en_rel)}">',
        ]
    og_type = "profile" if rel in ("index.html", "cn.html") else "website"
    L += [
        f'<meta property="og:type" content="{og_type}">',
        f'<meta property="og:site_name" content="Dr. Rajesh Kumar">',
        f'<meta property="og:title" content="{title}">',
        f'<meta property="og:description" content="{a}">',
        f'<meta property="og:url" content="{canon}">',
        f'<meta property="og:image" content="{IMG}">',
        '<meta property="og:image:width" content="1400">',
        '<meta property="og:image:height" content="350">',
        '<meta property="og:image:alt" content="Dr. Rajesh Kumar, Research, done better">',
        f'<meta property="og:locale" content="{"zh_CN" if zh else "en_US"}">',
        '<meta name="twitter:card" content="summary_large_image">',
        f'<meta name="twitter:title" content="{title}">',
        f'<meta name="twitter:description" content="{a}">',
        f'<meta name="twitter:image" content="{IMG}">',
    ]
    if rel not in ("index.html", "cn.html"):
        home = BASE if not zh else BASE + "cn.html"
        crumbs = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home" if not zh else "首页", "item": home},
            {"@type": "ListItem", "position": 2, "name": crumb, "item": canon}]}
        L.append('<script type="application/ld+json">' + json.dumps(crumbs, ensure_ascii=False) + "</script>")
    return "<!-- seo:begin -->\n" + "\n".join(L) + "\n<!-- seo:end -->\n"

def person_jsonld(rel, text):
    """Add @id/url/image and a ProfilePage + WebSite node to the home pages' Person block."""
    m = re.search(r'<script type="application/ld\+json">(\{"@context": "https://schema.org", "@type": "Person".*?)</script>', text, re.S)
    if not m:
        return text
    try:
        person = json.loads(m.group(1))
    except Exception:
        return text
    zh = rel == "cn.html"
    page = url_for(rel)
    person["@id"] = BASE + "#person"
    person["url"] = BASE
    person["image"] = BASE + "person.webp"
    graph = {"@context": "https://schema.org", "@graph": [
        {k: v for k, v in person.items() if k != "@context"},
        {"@type": "ProfilePage", "@id": page + "#profile", "url": page, "inLanguage": "zh-CN" if zh else "en",
         "mainEntity": {"@id": BASE + "#person"}, "isPartOf": {"@id": BASE + "#website"}},
        {"@type": "WebSite", "@id": BASE + "#website", "url": BASE, "name": "Dr. Rajesh Kumar",
         "inLanguage": ["en", "zh-CN"], "publisher": {"@id": BASE + "#person"}},
    ]}
    return text.replace(m.group(0), '<script type="application/ld+json">' + json.dumps(graph, ensure_ascii=False) + "</script>")

def process(rel):
    p = ROOT / rel
    text = p.read_text(encoding="utf-8")
    orig = text
    text = text.replace(OLD, BASE)
    if rel not in EN and rel not in ZH:
        if text != orig:
            p.write_text(text, encoding="utf-8", newline="")
        return text != orig
    text = person_jsonld(rel, text) if rel in ("index.html", "cn.html") else text
    for pat in STRIP:
        text = re.sub(pat, "", text, flags=re.S)
    block = build_block(rel, text)
    if 'rel="icon"' not in text:  # publication pages had no favicon link
        pre = "../" * rel.count("/")
        block = block.replace("<!-- seo:end -->", f'<link rel="icon" href="{pre}brand/favicon.svg" type="image/svg+xml">\n<link rel="alternate icon" href="{pre}favicon.ico">\n<!-- seo:end -->')
    # insert right after <title>…</title> so SEO tags sit at the top of <head>
    text = re.sub(r"(</title>\s*)", lambda m: m.group(1) + block, text, count=1, flags=re.S)
    if text != orig:
        p.write_text(text, encoding="utf-8", newline="")
    return text != orig

def sitemap():
    rows = []
    for rel, v in {**EN, **{k: (v[0], v[1], v[2], "0.4") for k, v in ZH.items()}}.items():
        pri = v[3]
        loc = url_for(rel)
        links = ""
        zh_rel = v[1] if rel in EN else None
        if rel in ZH:
            en_rel, zh_rel2 = ZH[rel][1], rel
        else:
            en_rel, zh_rel2 = rel, zh_rel
        if zh_rel2:
            links = (f'\n    <xhtml:link rel="alternate" hreflang="en" href="{url_for(en_rel)}"/>'
                     f'\n    <xhtml:link rel="alternate" hreflang="zh-CN" href="{url_for(zh_rel2)}"/>'
                     f'\n    <xhtml:link rel="alternate" hreflang="x-default" href="{url_for(en_rel)}"/>')
        mt = subprocess.check_output(["git", "log", "-1", "--format=%cs", "--", rel], cwd=ROOT, text=True).strip() or TODAY
        rows.append((loc, f"  <url>\n    <loc>{loc}</loc>{links}\n    <lastmod>{mt}</lastmod>\n  </url>"))
    rows.sort(key=lambda r: (r[0] != BASE, r[0]))
    (ROOT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n'
        '        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + "\n".join(r[1] for r in rows) + "\n</urlset>\n",
        encoding="utf-8", newline="\n")
    (ROOT / "robots.txt").write_text(
        "User-agent: *\nAllow: /\n\nSitemap: " + BASE + "sitemap.xml\n", encoding="utf-8", newline="\n")

if __name__ == "__main__":
    changed = [r for r in tracked_html() if process(r)]
    sitemap()
    print("changed:", len(changed))
    for c in changed: print("  ", c)
