"""Generate learning-paths.html: four pathways mapped to existing Learn.AI courses and site resources."""
import re
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
LA = "https://raja21068.github.io/learn.ai/#/"
PATHS = [
 ("AI foundations", "Start here if you are new to AI or programming.", [
   ("Python", "Programming basics, in the browser", LA + "course/python"),
   ("AI Foundations", "Search, reasoning and learning", LA + "course/ai-foundations"),
   ("Algorithm Design", "Proof labs and interactive algorithms", LA + "course/algorithm-design")]),
 ("Machine learning and deep learning", "From data to neural networks.", [
   ("Machine Learning", "Data to deep learning", LA + "course/machine-learning"),
   ("Deep Learning", "Tensors to transformers", LA + "course/deep-learning"),
   ("Practice: quizzes and coding labs", "Test what you learned", LA + "practice")]),
 ("LLMs and AI agents", "Build with language models.", [
   ("Prompt Engineering", "First prompt to production", LA + "course/prompt-engineering"),
   ("LLM Engineering", "Prompt to production", LA + "course/llm-engineering"),
   ("AI Agents", "Tools to autonomous teammates", LA + "course/ai-agents")]),
 ("AI research methodology", "How research is planned, checked and written.", [
   ("Academic Research Skills", "A step-by-step guide with prompts", "https://raja21068.github.io/claude-chatgpt-academic-research-skills/"),
   ("Beihang Referee workbench", "Review a synthetic research excerpt", "Research_Lab/index.html#/project/referee"),
   ("Case study: ResearchLedger", "Linking claims to evidence", "Research_Lab/case-studies/researchledger.html")]),
]
src = (ROOT / "contact.html").read_text(encoding="utf-8")
head = src[: src.index('<section class="page-hero">')]; tail = src[src.index('<a class="to-top"'):]
head = re.sub(r"<title>.*?</title>", "<title>Learning pathways | Dr. Rajesh Kumar</title>", head, flags=re.S)
head = head.replace("</head>", '<link rel="stylesheet" href="assets/paths.css">\n</head>', 1)
def ext(h): return ' target="_blank" rel="noopener"' if h.startswith("http") else ""
cards = ""
for i, (t, s, items) in enumerate(PATHS, 1):
    li = "".join(f'<li><a href="{h}"{ext(h)}><b>{n}</b><small>{d}</small></a></li>' for n, d, h in items)
    cards += f'<article class="lp"><span class="lp-n">{i}</span><h2>{t}</h2><p>{s}</p><ol>{li}</ol></article>\n'
body = f'''<section class="page-hero"><div class="wrap"><div class="reveal"><span class="eyebrow">Learn.AI</span><h1>Learning pathways</h1>
<p class="lede">Four ways through the free courses and labs. Each step opens an existing course; your progress is saved in your browser by Learn.AI.</p>
<p><a class="btn btn-orange" href="{LA}my-learning" target="_blank" rel="noopener">See my learning</a> <a class="btn btn-outline" href="https://raja21068.github.io/learn.ai/" target="_blank" rel="noopener">All courses</a></p></div></div></section>
<section class="section alt"><div class="wrap lp-grid">
{cards}</div></section>
</main>

'''
(ROOT / "learning-paths.html").write_text(head + body + tail, encoding="utf-8", newline="")
print("ok")
