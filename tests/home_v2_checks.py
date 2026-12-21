"""Static regressions for the revised V3 homepage, navigation and learning resources.
Run from repo root: python tests/home_v2_checks.py. Requires lxml.
PDF directories were omitted from the supplied archive; original PDF URLs are checked
for preservation, not existence. Browser interaction tests are separate.
"""
from pathlib import Path
from urllib.parse import unquote, urlsplit
from lxml import html
ROOT = Path(__file__).resolve().parents[1]

def doc(path): return html.parse(str(ROOT/path))
def target_exists(source, href):
    u = urlsplit(href)
    if u.scheme or u.netloc: return
    path = ROOT / source
    target = path.parent / unquote(u.path) if u.path else path
    if target.is_dir(): target /= 'index.html'
    if not target.exists() and unquote(u.path).startswith(('Books/', 'Published Papers/')): return
    assert target.is_file(), (source,href)
    if u.fragment and target.suffix == '.html':
        assert unquote(u.fragment) in html.parse(str(target)).xpath('//@id|//a/@name'), (source,href)

home = doc('index.html')
assert home.xpath('//main/section/@id') == ['credentials','helps','research','v2-start','library','wellbeing','about']
assert ' '.join(home.xpath('string(//main//h1)').split()) == 'Learn AI through real research and projects.'
assert len(home.xpath('//*[@id="credentials"]//a[contains(@class,"stat")]'))==5
assert home.xpath('//*[@id="helps"]//a[contains(concat(" ",@class," ")," v3-task ")]/@href') == ['student-hub/learn.html','student-hub/research.html','student-hub/build.html','student-hub/check.html']
assert len(home.xpath('//*[@id="research"]//article[contains(@class,"v3-project")]'))==3
assert set(home.xpath('//*[@id="research"]//a[contains(concat(" ",@class," ")," v3-demo ")]/@href'))=={'fedstream.html','multichain.html'}
assert not home.xpath('//canvas|//script[contains(@src,"maze.js")]')
assert home.xpath('//script[contains(@src,"books-ring.js")]')
assert len(home.xpath('//*[@id="hbk-ring"]/a'))==19
assert len(home.xpath('//*[@id="wellbeing"]//*[contains(@class,"v3-life-books")]/a'))==3
for filename in ['index.html','research.html','about.html','student-hub/index.html','resource-library.html','research-writing-materials.html']:
    d=doc(filename)
    for menu,labels in {'mega-research':['Funded Projects','FedStream in 3D','Multi-Chain in 3D'],'mega-about':['Experience & Education'],'mega-teaching':['Paper Writing with AI · Academic Research Skills','Research Writing Materials']}.items():
        titles=d.xpath(f'//*[@id="{menu}"]//a/b/text()|//*[@id="{menu}"]//a/span/b/text()')
        assert set(labels)<=set(titles), (filename,menu,titles)
    wellbeing=d.xpath('//footer//*[contains(@class,"foot-wellbeing")]//a/@href')
    assert len(wellbeing)==5, (filename,wellbeing)
    assert set(wellbeing)=={f'https://raja21068.github.io/{i}/' for i in ['workout','yoga','music','skin','health']}
for source in ['index.html','resource-library.html','research-writing-materials.html']:
    d=doc(source)
    for href in d.xpath('//main//a/@href|//main//img/@src|//link[@rel="stylesheet"]/@href|//script[@src]/@src'): target_exists(source,href)
    ids=d.xpath('//@id')
    assert len(ids)==len(set(ids)),source
library=doc('resource-library.html')
assert len(library.xpath('//main//article[contains(@class,"v2-resource-card")]'))==6
for dest in ['free-resources.html','lecture-books.html#downloads','course-slides.html','brand-studio.html','student-hub/career.html#finder','multichain.html','be-the-ai.html','team-challenge.html','news.html#publications','research-writing-materials.html']:
    assert dest in library.xpath('//main//a/@href'),dest
materials=doc('research-writing-materials.html')
assert len(materials.xpath('//*[contains(@class,"v3-lecture-topics")]/li'))==10
assert len(materials.xpath('//*[contains(@class,"v3-writing-files")]//a'))==20
assert 'resource-library.html' in (ROOT/'assets/site-nav.js').read_text()
assert len(doc('lecture-books.html').xpath('//*[@id="downloads"]//a/@href'))==19
print('V3: homepage, 3 projects, 2 interactive explainers, navigation, individual writing materials, 19 book covers and wellbeing links: PASS')
