"""Phase 0 audit (read-only): inventory, links, per-page metrics, console errors. Writes docs/audit_phase0.json."""
import functools, http.server, socketserver, threading, json, re, sys, pathlib
from html.parser import HTMLParser
from urllib.parse import urlparse, urldefrag, unquote
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
pages = sorted(p.name for p in ROOT.glob("*.html"))
class P(HTMLParser):
    def __init__(s): super().__init__(); s.l=[]; s.imgs=[]; s.h1=0; s.title=""; s.meta={}; s.canon=None; s._t=False; s.ids=set(); s.lang=None; s.ld=0
    def handle_starttag(s,t,a):
        a=dict(a)
        if "id" in a: s.ids.add(a["id"])
        if t=="html": s.lang=a.get("lang")
        if t=="a" and a.get("href"): s.l.append(a["href"])
        if t in("link","script","img","source") :
            for k in("href","src"):
                if a.get(k) and t!="a": s.l.append(a[k])
        if t=="img": s.imgs.append(a)
        if t=="h1": s.h1+=1
        if t=="title": s._t=True
        if t=="meta" and a.get("name"): s.meta[a["name"]]=a.get("content","")
        if t=="meta" and a.get("property"): s.meta[a["property"]]=a.get("content","")
        if t=="link" and a.get("rel")=="canonical": s.canon=a.get("href")
        if t=="script" and a.get("type")=="application/ld+json": s.ld+=1
    def handle_endtag(s,t):
        if t=="title": s._t=False
    def handle_data(s,d):
        if s._t: s.title+=d
rep={"pages":{}, "broken_internal":[], "external":set(), "inbound":{p:0 for p in pages}}
for pg in pages:
    p=P(); p.feed((ROOT/pg).read_text(encoding="utf-8",errors="replace"))
    r={"title":p.title.strip(),"desc_len":len(p.meta.get("description","")),"canonical":p.canon,"og":bool(p.meta.get("og:title")),"h1":p.h1,"lang":p.lang,
       "imgs":len(p.imgs),"imgs_no_alt":sum(1 for i in p.imgs if "alt" not in i),"jsonld":p.ld,"links":len(p.l)}
    rep["pages"][pg]=r
    for h in p.l:
        if h.startswith(("mailto:","tel:","javascript:","data:","#")): continue
        u=urlparse(h)
        if u.scheme in("http","https"):
            if "raja21068.github.io" in u.netloc and u.path.strip("/") and not u.path.startswith(("/learn.ai","/claude-chatgpt","/raja","/lawn","/Research_Lab")): pass
            rep["external"].add(urldefrag(h)[0]); continue
        path=unquote(u.path)
        if not path: continue
        tgt=(ROOT/path)
        if not tgt.exists(): rep["broken_internal"].append((pg,h))
        elif path in rep["inbound"]: rep["inbound"][path]+=1
rep["external"]=sorted(rep["external"])
rep["orphans"]=[p for p,c in rep["inbound"].items() if c==0]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
s=socketserver.TCPServer(("127.0.0.1",0),functools.partial(Q,directory=str(ROOT))); port=s.server_address[1]
threading.Thread(target=s.serve_forever,daemon=True).start()
con={}
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for pg in pages:
        errs=[]; c=b.new_context(viewport={"width":390,"height":800}); g=c.new_page()
        g.on("console",lambda m,e=errs:e.append(m.text) if m.type=="error" else None); g.on("pageerror",lambda x,e=errs:e.append(str(x)))
        g.on("requestfailed",lambda r,e=errs:e.append("REQFAIL "+r.url))
        g.goto(f"http://127.0.0.1:{port}/{pg}",wait_until="load"); g.wait_for_timeout(300)
        rep["pages"][pg]["overflow_390"]=g.evaluate("document.documentElement.scrollWidth")>392
        rep["pages"][pg]["console_errors"]=errs; c.close()
    b.close()
json.dump(rep,open(ROOT/"docs/audit_phase0.json","w",encoding="utf-8"),indent=1,default=list)
print("pages",len(pages),"broken_internal",len(rep["broken_internal"]),"external",len(rep["external"]),"orphans",rep["orphans"])
