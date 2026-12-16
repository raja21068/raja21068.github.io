"""Generate agentic-lab.html: Agentic AI Research Lab (only links to work that exists) + the first open challenge."""
import re
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
CARDS = [
 ("Autonomous agents", "Planning, reasoning and tool use.", "Built and studied", [
   ("AutoResearch case study", "Research_Lab/case-studies/autoresearch.html"),
   ("AgentForge (2026 paper)", "publications.html?q=agentforge")]),
 ("Multi-agent systems", "Collaborative agent architectures.", "Built and studied", [
   ("AutoResearch: execution-grounded multi-agent framework", "preprints.html"),
   ("Code on GitHub", "https://github.com/raja21068/AutoResearch")]),
 ("Research agents", "Scientific discovery and automation.", "Built and studied", [
   ("Beihang Referee workbench", "Research_Lab/index.html#/project/referee"),
   ("ResearchLedger case study", "Research_Lab/case-studies/researchledger.html"),
   ("Academic research skills guide", "https://raja21068.github.io/claude-chatgpt-academic-research-skills/")]),
 ("Agent memory", "Persistent memory and retrieval.", "Open question I am exploring", [
   ("Join the first challenge", "#challenge")]),
]
TASKS = ["Read a collection of research papers.","Extract important information.","Store relevant knowledge in persistent memory.","Recall information in a later session.","Identify conflicting or outdated information.","Provide answers with supporting sources.","Update its memory when new evidence becomes available."]
EVAL = [("Memory recall","Can it remember relevant information?"),("Retrieval accuracy","Does it retrieve the correct information?"),("Long-term consistency","Does it remain consistent across sessions?"),("Memory updating","Can it correct outdated knowledge?"),("Source attribution","Can it identify where information came from?"),("Efficiency","What are its latency and computational costs?")]
AREAS = ["Agent memory architectures","Persistent memory","Memory retrieval and consolidation","Knowledge graphs and vector databases","Multi-agent memory sharing","Memory evaluation and reliability"]

def box(x,y,w,h,t1,t2="",fill="#fff",stroke="#1D1F1E",bold=True):
    dark = fill == "#1D1F1E"; c1 = "#fff" if dark else "#1D1F1E"; c2 = "#E8E2D0" if dark else "#555"
    lines=(f'<text x="{x+w/2}" y="{y+h/2-(6 if t2 else -4)}" text-anchor="middle" font-size="13" font-weight="700" fill="{c1}">{t1}</text>'
           + (f'<text x="{x+w/2}" y="{y+h/2+11}" text-anchor="middle" font-size="10.5" fill="{c2}">{t2}</text>' if t2 else ""))
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="{fill}" stroke="{stroke}" stroke-width="1.6"/>{lines}'
AR = '<defs><marker id="ah" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill="#1D1F1E"/></marker></defs>'
def line(x1,y1,x2,y2,dash=False): return f'<path d="M{x1} {y1}L{x2} {y2}" stroke="#1D1F1E" stroke-width="1.6" fill="none" marker-end="url(#ah)"' + (' stroke-dasharray="4 4"' if dash else "") + '/>'
MULTI = ('<svg viewBox="0 0 640 330" role="img" aria-label="Simplified AutoResearch architecture: an orchestrator and planner hands work to a code agent with a sandbox repair loop, an experiment agent, a research agent with a verification engine, and review agents; a decision engine chooses the next action; MetaClaw reuses repair skills." font-family="DM Sans,sans-serif">' + AR
  + box(200,12,240,48,"Orchestrator and planner","splits the task, controls stages","#F2D985")
  + box(10,120,140,64,"CodeAgent","writes code, repairs failures","#fff")
  + box(170,120,140,64,"Experiment agent","runs experiments, baselines","#fff")
  + box(330,120,140,64,"Research agent","finds and checks sources","#fff")
  + box(490,120,140,64,"Review agents","critique the outputs","#fff")
  + "".join(line(320,60,x,120) for x in (80,240,400,560))
  + box(10,214,140,44,"Sandbox","runs the code","#EFE8D5") + line(80,184,80,214) + '<path d="M120 214C150 200 150 196 124 186" stroke="#C8372B" stroke-width="1.6" fill="none" stroke-dasharray="4 4" marker-end="url(#ah)"/>'
  + box(200,270,240,48,"Decision engine","chooses the next action","#1D1F1E","#1D1F1E")
  + "".join(line(x,184,x if x>200 and x<440 else (260 if x<200 else 380),270) for x in (80,240,400,560))
  + box(470,270,160,48,"MetaClaw","reuses learned repair skills","#EFE8D5") + line(470,294,440,294,True)
  + '</svg>')
MEM = ('<svg viewBox="0 0 640 300" role="img" aria-label="Concept diagram of agent memory: working memory for the current task, long-term memory for facts and preferences, episodic memory for past attempts and outcomes, and a step that decides what to keep, update or forget." font-family="DM Sans,sans-serif">' + AR
  + box(250,10,140,44,"Agent","plans and answers","#F2D985")
  + box(20,110,170,64,"Working memory","the current task and notes","#fff")
  + box(235,110,170,64,"Long-term memory","facts, sources, preferences","#fff")
  + box(450,110,170,64,"Episodic memory","past attempts and outcomes","#fff")
  + line(300,54,105,110) + line(320,54,320,110) + line(340,54,535,110)
  + box(190,226,260,50,"Keep, update or forget","remove what is outdated or conflicting","#1D1F1E","#1D1F1E")
  + line(105,174,230,226) + line(320,174,320,226) + line(535,174,410,226)
  + '</svg>')

src = (ROOT / "contact.html").read_text(encoding="utf-8")
head = src[: src.index('<section class="page-hero">')]; tail = src[src.index('<a class="to-top"'):]
head = re.sub(r"<title>.*?</title>", "<title>Agentic AI Research Lab | Dr. Rajesh Kumar</title>", head, flags=re.S)
head = head.replace("</head>", '<link rel="stylesheet" href="assets/agentic.css">\n</head>', 1)
def ext(h): return ' target="_blank" rel="noopener"' if h.startswith("http") else ""
cards = ""
for t, s, status, links in CARDS:
    li = "".join(f'<a href="{h}"{ext(h)}>{n} &rarr;</a>' for n, h in links)
    cls = "ag-open" if status.startswith("Open") else ""
    cards += f'<article class="ag {cls}"><span class="ag-st">{status}</span><h2>{t}</h2><p>{s}</p><div class="ag-l">{li}</div></article>\n'
tasks = "".join(f"<li>{x}</li>" for x in TASKS)
ev = "".join(f"<tr><th scope='row'>{a}</th><td>{b}</td></tr>" for a, b in EVAL)
areas = "".join(f"<li>{x}</li>" for x in AREAS)
body = f'''<section class="page-hero"><div class="wrap"><div class="reveal"><span class="eyebrow">Research lab</span><h1>The Agentic AI Research Lab</h1>
<p class="lede">Explore the next generation of intelligent research systems: agents that plan, use tools and work together, and the open question of how they should remember.</p></div></div></section>
<section class="section alt"><div class="wrap"><div class="ag-grid">
{cards}</div>
<p class="ag-note">Agent memory has no published result from me yet, so it is marked as an open question. There are no memory demonstrations on this site.</p></div></section>
<section class="section" id="how"><div class="wrap"><span class="eyebrow">How it fits together</span>
<h2>Two diagrams</h2><div class="ag-two ag-figs">
<figure><div class="ag-svg">{MULTI}</div><figcaption>Multi-agent: simplified from the <a href="Research_Lab/case-studies/autoresearch.html">AutoResearch case study</a> (arXiv:2607.02520).</figcaption></figure>
<figure><div class="ag-svg">{MEM}</div><figcaption>Agent memory: a concept diagram of the kinds of memory an agent can have. It is not a system I have built.</figcaption></figure>
</div></div></section>
<section class="section alt" id="notebook"><div class="wrap ag-ch"><span class="eyebrow">Newsletter</span>
<h2>The Agentic AI &amp; Research Notebook</h2><p class="lede">Exploring intelligent agents, memory, and the future of scientific discovery.</p>
<h3>Planned, once a month</h3><ul><li>One important agentic AI research paper.</li><li>One memory architecture explained.</li><li>One practical agent experiment.</li><li>One open research challenge.</li><li>One emerging research opportunity.</li></ul>
<p>Not launched yet. If you would like to hear when the first issue is out, tell me through the <a href="contact.html">contact page</a>.</p></div></section>
<section class="section" id="challenge"><div class="wrap ag-ch">
<span class="eyebrow">First open challenge</span>
<h2>Can AI agents remember, learn and reason across multiple sessions?</h2>
<p class="lede">Explore how an AI agent can keep useful knowledge across interactions, retrieve the right information, update outdated knowledge and answer with evidence. Build and evaluate one with a reproducible experiment, not another chatbot.</p>
<div class="ag-two"><div><h3>Research areas</h3><ul>{areas}</ul></div>
<div><h3>Build an AI research assistant that can</h3><ol>{tasks}</ol></div></div>
<h3>How to evaluate it</h3>
<table class="ag-tab"><thead><tr><th scope="col">Evaluation</th><th scope="col">What to measure</th></tr></thead><tbody>{ev}</tbody></table>
<p>Share your write-up and code through the <a href="contact.html">contact page</a>. Please state your data, your metrics and what did not work. Results are only shown here with the author's permission.</p>
</div></section>
</main>

'''
(ROOT / "agentic-lab.html").write_text(head + body + tail, encoding="utf-8", newline="")
print("ok")
