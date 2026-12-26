"""Build assets/search-topics.json: the two linked dropdowns in the site search.

Every resource is chosen by hand below. The build stops if one is missing from
assets/search-index.json, so a filter can never point to nothing.
Item forms: 'page.html', 'page.html#id', '=Title' (looked up by exact title among
links and files), or (item, 'Clearer title').  Run: python tools/build_search_topics.py
"""
import json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
index = json.loads((ROOT / "assets/search-index.json").read_text(encoding="utf-8"))
by_url = {e["u"]: e for e in index}

W = lambda *names: [f"student-hub/w/{n}.html" for n in names]
T = lambda *ids: [f"toolkit.html#v8-{n}" for n in ids]
C = lambda *ids: [f"student-hub/career.html#v8-{n}" for n in ids]
B = lambda *names: [f"Books/{n}.pdf" for n in names]
SITE = "https://raja21068.github.io/"
SLIDES = [("course-slides.html#v8-" + n, t + " (slides)") for n, t in [
    ("071", "Java Basics"), ("073", "PHP Basics"), ("075", "Database Course"), ("077", "Android Basics"),
    ("079", "Software Engineering"), ("081", "Network Security"), ("083", "Machine Learning for Beginners"),
    ("085", "Big Data Analytics and Mining")]]
ML_SLIDES, CS_SLIDES = [SLIDES[6], SLIDES[7]], SLIDES[:6]
CS_BOOKS = B("ICT_Lab_Manual", "Learn_Python", "Python_Lab_Manual", "Programming_for_AI_Lab_Manual",
             "Object_Oriented_Programming_Lab_Manual", "Data_Structures_Lab_Manual", "Machine_Learning_with_Python",
             "Natural_Language_Processing", "Intelligent_Systems", "Computer_Organization_and_Assembly_Language_Lab_Manual",
             "Computer_Networks_Lab_Manual", "Information_Security_Lab_Manual")
COURSE_BOOKS = B("Course1_Working_with_AI", "Course2_Building_AI_Systems", "Course3_AI_Foundations_and_Safety",
                 "Course4_Scientific_Writing_Studio", "Course5_Doing_Research", "Course6_How_Knowledge_Grows",
                 "Course7_Creative_and_Design_Practice")
LIFE_BOOKS = ["books.html#bvt-mind", "books.html#bvt-eat-well", "books.html#bvt-meditation"]
GUIDES = [f"{n}.html" for n in (
    "fast-ai use-ai-well which-ai prompt-ways ai-check ai-study ai-research ai-write ai-slides ai-figures ai-pictures "
    "ai-sheets ai-build-app ai-agents ai-automate ai-tasks ai-features ai-video ai-video-make ai-job auto-apply "
    "ai-outreach ai-language ai-letters ai-health ai-money ai-parents ai-shop ai-trip ai-safe brand-studio aside-browser "
    "write-a-paper write-paper-with-ai-without-plagiarism research-workbench stats-clinic study-abroad").split()]
SKILLS = T(105, 110, 115, 120, 126, 131, 135, 141, 146, 151, 156, 162, 167, 172, 177, 183, 189, 193,
           199, 204, 209, 214, 219, 225, 230, 235, 240, 247, 252, 258, 263)
TEACHER = T(199, 204, 209, 214, 219, 225, 230, 235, 240)
papers = lambda *cats: [e["u"] for e in index if e.get("h") in cats and not e["u"].startswith(
    ("journal-papers", "conference-papers", "preprints", "publications", "other-articles", "book-chapter"))]

TOPICS = [
 ("Everything", [
  ("Guides", GUIDES),
  ("Courses", [SITE + "learn.ai/", "course-slides.html", *SLIDES, *COURSE_BOOKS]),
  ("AI skills", SKILLS),
  ("Downloads", ["student-hub/career.html#v8-089", "=How to write a research paper", "=English writing tips",
                 "=Guide to writing a great research paper", "=Writing a review article in seven steps",
                 "=Research paper samples", "=Getting started with LaTeX", "=Cover letter samples",
                 "=Response to reviewers samples", "=PhD thesis templates", "=Presentation design templates",
                 "=PhD defense presentation", "=Weekly work plan", "=CV templates archive"]),
  ("Books", ["lecture-books.html", *CS_BOOKS, *COURSE_BOOKS, *LIFE_BOOKS]),
  ("Papers", papers("Journal articles", "Conference papers", "Preprints", "Other peer-reviewed articles", "Book chapters")),
 ]),
 ("Scholarships", [
  ("Find a scholarship", ["student-hub/career.html#scholarships", "study-abroad.html", "student-hub/career.html#finder",
                          *C(141, 143, 145, 147, 149, 151, 153, 157, 159, 161, 163, 165, 167, 169)]),
  ("Travel grants", ["student-hub/career.html#grants", *C(139)]),
  ("Applications", [*W("scholarship-advisor", "professor-email-coach", "cv-reviewer"),
                    ("toolkit.html#v8-162", "PhD application (AI skill)"),
                    ("student-hub/career.html#v8-130", "Before you pay an agent"),
                    ("student-hub/career.html#v8-089", "Scholarship Research Agent (ZIP)")]),
 ]),
 ("Jobs", [
  ("Job search", ["ai-job.html", "student-hub/w/career-planner.html", *[f"ai-job.html#v8-{n}" for n in
                  ("094", "095", "096", "098", "101", "102", "103", "104", "105", "106")], "ai-outreach.html"]),
  ("CV and cover letter", [*W("cv-reviewer", "portfolio-advisor"), ("toolkit.html#v8-177", "CV and career (AI skill)"),
                           "=CV templates archive"]),
  ("Interviews", [*W("interview-simulator"), ("ai-job.html#v8-117", "Practise an interview by voice"), "ai-job.html#v8-118"]),
  ("Auto-apply", ["auto-apply.html", ("ai-job.html#v8-108", "Claude Code skills for the job hunt")]),
 ]),
 ("Use AI for a task", [
  ("Slides", ["ai-slides.html", *T(126, 131, 135), "=Presentation design templates"]),
  ("Documents", ["ai-write.html", "ai-letters.html", "ai-sheets.html", *T(156)]),
  ("Images, figures and video", ["ai-figures.html", "ai-pictures.html", "ai-video.html", "ai-video-make.html",
                                 "brand-studio.html", "student-hub/w/figure-design-mentor.html", *T(146)]),
  ("Coding", ["ai-build-app.html", *W("coding-error-clinic", "code-reviewer", "testing-coach", "git-mentor",
              "implementation-mentor"), "bug-detective.html", "the-missing-model.html", "key-leak.html", *T(110)]),
  ("Agents and automation", ["ai-agents.html", "ai-automate.html", "ai-tasks.html", "aside-browser.html", "agentic-lab.html",
                             *W("multi-agent-design-mentor", "skill-builder"), "helper-factory.html", "guard-the-assistant.html", "robot-rules.html", "find-the-right-page.html", *T(183)]),
  ("Everyday life", ["ai-health.html", "ai-money.html", "ai-parents.html", "ai-shop.html", "ai-trip.html", "ai-language.html",
                     "ai-safe.html"]),
 ]),
 ("Learn AI and computing", [
  ("AI basics", ["fast-ai.html", "use-ai-well.html", "which-ai.html", "ai-check.html", "ai-features.html", "find-path.html",
                 "ai-games.html", "be-the-ai.html", "teach-the-snake.html", "right-helper.html", "how-sure-are-you.html", "reference-minefield.html", *COURSE_BOOKS[:3]]),
  ("Prompting", ["prompt-ways.html", "prompt-sim.html", "prompt-lock.html", "ask-me-first.html", "pack-the-memory.html", "honest-friend.html", "picture-prompt.html", "find-the-way.html"]),
  ("Python", B("Learn_Python", "Python_Lab_Manual", "Programming_for_AI_Lab_Manual", "Machine_Learning_with_Python")),
  ("Machine learning", [SITE + "learn.ai/", *B("Machine_Learning_with_Python", "Natural_Language_Processing", "Intelligent_Systems"),
                        *ML_SLIDES, "fedstream.html"]),
  ("Computer science", [*CS_SLIDES, *B("Data_Structures_Lab_Manual", "Object_Oriented_Programming_Lab_Manual",
                        "Computer_Networks_Lab_Manual", "Computer_Organization_and_Assembly_Language_Lab_Manual",
                        "Information_Security_Lab_Manual", "ICT_Lab_Manual"), "student-hub/w/algorithm-tutor.html", "systems.html"]),
 ]),
 ("Research and publishing", [
  ("Find an idea", ["research-workbench.html", *W("research-gap-evaluator", "idea-explorer", "feasibility-checker",
                    "zero-budget-research-planner"), *T(105), "solve.html", "research.html#research-gate"]),
  ("Literature review", [*W("literature-review-mentor", "paper-reading-mentor", "citation-audit"), "reference-minefield.html", "ai-research.html",
                         *T(141, 258, 189), "=Writing a review article in seven steps", "research-writing-materials.html#mendeley-guide"]),
  ("Methods and experiments", [*W("methodology-advisor", "experimental-design-planner", "dataset-selector"), "stats-clinic.html",
                               *T(110, 151)]),
  ("Writing", ["write-a-paper.html", "write-paper-with-ai-without-plagiarism.html", "research-writing-materials.html",
               *W("outline-mentor", "writing-reviewer", "equation-explainer"), *T(115, 263),
               SITE + "claude-chatgpt-academic-research-skills/", "=How to write a research paper", "=English writing tips",
               "=Getting started with LaTeX"]),
  ("Peer review", [*W("reviewer-response-mentor", "submission-readiness-checker", "claim-verifier"), *T(120),
                   "=Response to reviewers samples", "=Cover letter samples", "=How to get published in academic journals"]),
 ]),
 ("Study and teaching", [
  ("Lectures", [*W("lecture-reader", "concept-tutor", "teach-back-coach"), "course-slides.html", "lecture-books.html",
                "ai-study.html", *T(247)]),
  ("Exams", [*W("exam-planner", "mock-examiner", "knowledge-gap-finder"), *T(252, 204)]),
  ("Final-year project", [*W("fyp-planner", "project-planning-mentor", "milestone-planner", "group-project-planner",
                          "project-evaluator"), "=Project presentations"]),
  ("Thesis", [*W("viva-examiner"), "=PhD thesis templates", "=PhD defense presentation"]),
  ("Plan your time", W("weekly-planner", "accountability-coach", "meeting-preparation", "decision-assistant", "progress-evaluator")),
  ("Teaching tools", ["teaching.html", *TEACHER]),
 ]),
 ("Books and wellbeing", [
  ("Computer science books", CS_BOOKS),
  ("Healthy living", ["books.html#bvt-eat-well", "books.html#bvt-mind", SITE + "health/", SITE + "workout/", SITE + "skin/"]),
  ("Meditation", ["books.html#bvt-meditation", SITE + "yoga/", SITE + "music/"]),
 ]),
 ("My publications and projects", [
  ("Journal papers", papers("Journal articles", "Other peer-reviewed articles")),
  ("Conference papers", papers("Conference papers")),
  ("Projects and code", ["research.html", "code.html", "Research_Lab/index.html",
                         *[f"Research_Lab/case-studies/{n}.html" for n in ("autoresearch", "blockchain-federated-ct", "researchledger")],
                         "fedstream.html", "multichain.html", "systems.html", "patents.html",
                         ("research.html#v8-123", "Funded research projects")]),
 ]),
]


def resolve(item):
    title = None
    if isinstance(item, tuple):
        item, title = item
    if item.startswith("="):
        hits = [e["u"] for e in index if e["t"] == item[1:] and e["u"].startswith("http")]
        if len(hits) != 1:
            sys.exit(f"{item}: {len(hits)} matches")
        item = hits[0]
    if item not in by_url:
        sys.exit(f"Not in the search index: {item}")
    return [item, title] if title else item


out = []
for topic, kinds in TOPICS:
    rows = []
    for name, items in kinds:
        items = [resolve(i) for i in items]
        urls = [i if isinstance(i, str) else i[0] for i in items]
        if not urls or len(urls) != len(set(urls)):
            sys.exit(f"{topic} / {name}: empty or repeated items")
        rows.append({"n": name, "i": items})
    out.append({"n": topic, "k": rows})
data = json.dumps(out, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
(ROOT / "assets/search-topics.json").write_bytes(data)
print(len(data), "bytes")
for t in out:
    print(t["n"], "|", ", ".join(f"{k['n']} {len(k['i'])}" for k in t["k"]))
