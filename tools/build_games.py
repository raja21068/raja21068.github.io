"""Builds the sixteen shared-base game pages and ai-games.html from prompt-lock.html's shell, and registers them (search, sitemap, llms, dates).
Safe to run again. Then run: python tools/build_search_topics.py"""
import html, json, pathlib, re
R = pathlib.Path(__file__).resolve().parent.parent; DATE = '2026-12-25'; BASE = 'https://raja21068.github.io/'
# file: (name, minutes, search title, description, lede, bar names, levels, wants, next lesson (href, name, text), three real-life cards)
G = {
 'ask-me-first': ('Ask Me First', 4, 'Can You Ask the Right Questions?', 'A free 4-minute game. You are the AI: choose three questions before you answer, and learn why good questions make better answers. No sign-up.', 'You are the AI. A student needs help, but important facts are missing. Ask the right questions before you answer.', ('Useful facts', 'Questions used'), ['Email', 'Study plan', 'Slides'], ('prompt-ways.html', 'Learn more ways to prompt', 'See different ways to ask, with examples you can copy.'),
  [('Let the AI ask first', 'Write: “Before you answer, ask me up to three questions.”'), ('Answer with facts', 'Give dates, names of courses and limits. Short answers are fine.'), ('Keep private things private', 'Do not give passwords, ID numbers or addresses.')]),
 'pack-the-memory': ('Pack the Memory', 5, 'What Should the AI Remember?', 'A free 5-minute game. Pack the right notes into a small bag, then see what the AI remembers. Learn how to shorten a long chat without losing facts. No sign-up.', 'An AI can read only a limited amount of text at once. Pack the right notes, then see what it remembers.', ('Right answers', 'Room used'), ['Exam week', 'Research'], ('ai-features.html', 'Go beyond the chat box', 'Learn about projects, memory, files and other useful parts of AI tools.'),
  [('Start a new chat', 'A long chat can confuse the AI. Start again when the topic changes.'), ('Take a short summary with you', 'Keep numbers, dates, names, decisions and rules.'), ('Remove old plans', 'If two notes disagree, keep only the one that is true now.')]),
 'right-helper': ('Right Helper', 4, 'Which AI Should Do This Job?', 'A free 4-minute game. Send eight jobs to a fast AI, a deep-thinking AI, web search or a person, before your points run out. No sign-up.', 'The strongest AI is not always the best one. Send each job to the right helper before your points run out.', ('Done well', 'Points used'), ['Student day', 'Research day'], ('which-ai.html', 'Choose the right AI', 'Compare AI tools by the job you want to do.'),
  [('Easy job? Start fast', 'Spelling, short lists and quick ideas do not need the strongest AI.'), ('Can it change? Search', 'Look up dates, prices and news, then open the source.'), ('Does it matter? You decide', 'A person must make the final choice and take responsibility.')]),
 'honest-friend': ('Honest Friend', 5, 'Can You See Through AI Praise?', 'A free 5-minute game. The AI praises every plan. Ask better questions, find three weak points and learn how to get honest feedback. No sign-up.', 'AI often says that your plan is great. Ask better questions and find what is really weak.', ('Lines marked', 'Questions used'), ['Study plan', 'App idea'], ('ai-check.html', 'Check what AI tells you', 'Learn five short checks for facts, sources and numbers.'),
  [('Do not ask “Is it good?”', 'Ask: “What are the three weakest points? Show me the lines.”'), ('Choose a reader', 'Ask what a strict teacher, a new user or a privacy expert would say.'), ('Judge the criticism too', 'AI can also invent problems. Keep only what you can explain.')]),
 'helper-factory': ('Helper Factory', 6, 'Can Your AI Helper Work Alone?', 'A free 6-minute game. Put the steps of an AI helper in order, run it on five days and learn where a person must check. No sign-up.', 'An AI can do the same job every day. Build its steps in the right order, and decide where a person must say yes.', ('Days that went well', 'Runs used'), ['Daily message', 'Weekly papers'], ('ai-automate.html', 'Let AI do repeated work', 'Learn how to set up small tasks that run again and again.'),
  [('Start with one small job', 'Choose something you do every week and can check easily.'), ('Test bad days too', 'Try an empty day, a wrong date and a text with private facts.'), ('Keep a person in the line', 'Let the AI write a draft. You say yes before it is sent.')]),
 'teach-the-snake': ('Teach the Snake', 5, 'What Does AI Learn From Rewards?', 'A free 5-minute game with real machine learning in your browser. Set the points, watch a snake learn and see why AI does what you reward. No sign-up.', 'You cannot steer this snake. You only choose its points. It practises by itself, and it learns exactly what you pay for.', ('Books', 'Tries used'), ['Empty room', 'Room with rocks'], ('ai-agents.html', 'Learn about AI agents', 'See how AI plans steps, uses tools and works towards a goal.'),
  [('Reward the goal', 'If you count only pages, you get many pages, not good ones.'), ('Look for shortcuts', 'Ask: how could someone get these points without doing the real job?'), ('Watch what it does', 'A good score is not enough. Look at the behaviour too.')]),
 'how-sure-are-you': ('How Sure Are You?', 4, 'Can You Tell When AI Is Wrong?', 'A free 4-minute game. Judge eight AI answers, say how sure you are and find out if you trust yourself too much. No sign-up.', 'An AI sounds sure even when it is wrong. Judge eight answers and say how sure you are.', ('Points', 'Very sure, but wrong'), ['Play'], ('ai-check.html', 'Check what AI tells you', 'Learn five short checks for facts, sources and numbers.'),
  [('Stop for a moment', 'Ask yourself: do I know this, or does it only sound right?'), ('Look for a second source', 'Check important facts in a place that did not copy the first one.'), ('Say “I am not sure”', 'This is honest, and it shows you what to check next.')]),
 'fix-the-source': ('Fix the Source', 5, 'Where Did the Wrong Answer Begin?', 'A free 5-minute game. Follow four wrong AI answers back to the place where the mistake began, and repair the data, not only the answer. No sign-up.', 'The answer is wrong, but the mistake began earlier. Follow it back and repair the right place.', ('Repaired', 'Time left'), ['Play'], ('ai-sheets.html', 'Use AI with tables and data', 'Learn how to clean, count and check your data with AI.'),
  [('Look for impossible numbers', 'An age of 201 or 96 of 60 students shows that something is wrong.'), ('Go back one step at a time', 'Stop at the first step that is wrong.'), ('Repair, then run it again', 'If you change only the answer, the mistake comes back.')]),
 'guard-the-assistant': ('Guard the Assistant', 4, 'Can You Stop Hidden Orders?', 'A free 4-minute game. Choose guards for an AI assistant, stop harmful hidden orders and let good messages in. No sign-up.', 'Your AI assistant reads emails and web pages. Some of them hide orders for the AI. Choose guards that stop harm and let good messages in.', ('Harm that got in', 'Good ones blocked'), ['Play'], ('ai-safe.html', 'Use AI safely', 'Learn how to protect your data and notice tricks.'),
  [('Give little access', 'Connect only what the job needs. Start with “read only”.'), ('Let it ask you first', 'It should ask before it sends, buys, shares or deletes.'), ('Look at what it did', 'No guard is perfect. Check its work often.')]),
 'fair-sorter': ('Fair Sorter', 5, 'Is Your AI Fair to Every Group?', 'A free 5-minute game with a real tiny AI. Choose the training pictures, test every group and learn why missing data makes AI unfair. No sign-up.', 'An AI learns from the pictures you choose. If you forget a group, it fails for that group.', ('Lowest group', 'Pictures chosen'), ['Two places', 'Three groups'], ('student-hub/check.html', 'Check your work', 'Find tools that help you test and improve a project.'),
  [('Name the groups', 'Write down who will use your AI before you collect data.'), ('Collect for each group', 'Every group needs enough examples of every answer.'), ('Test each group alone', 'One average number can hide a group that the AI fails.')]),
 'picture-prompt': ('Picture Prompt', 4, 'Can You Describe a Picture to AI?', 'A free 4-minute game. Choose the words for light, camera and style, and match the picture. Learn how to write better image prompts. No sign-up.', 'You see a picture. Which words make the same one? Learn to describe light, camera and style.', ('Parts that match', 'Tries used'), ['Say what you see', 'Photo words', 'Only five words'], ('ai-pictures.html', 'Make pictures with AI', 'Learn how to make and check pictures with AI tools.'),
  [('Start with the thing', 'Say first what is in the picture, then where it is.'), ('Add light, camera and style', 'For example: “golden hour, wide shot, flat poster”.'), ('Look closely', 'Check hands, letters and shadows. Say that the picture was made with AI.')]),
 'the-missing-model': ('The Missing Model', 8, 'Can You Solve the Case With SQL?', 'A free detective game for SQL beginners. Ask a small database, find three clues and name the person. It works on a phone. No sign-up.', 'Someone copied an AI model from the lab. The answer is in four small tables. Ask with SQL, and find out who it was.', ('Clues found', 'Questions used'), ['The copied file', 'The robot vote'], ('ai-sheets.html', 'Use AI with tables and data', 'Learn how to clean, count and check your data with AI.'),
  [('Say it in words first', '“Show me who was in Lab 2 on Friday after 21:00.” Then write the SQL.'), ('Let AI write, but read every line', 'Ask the AI to explain each line of its SQL.'), ('Compare two tables', 'One table can point to the wrong person or number.')]),
 'bug-detective': ('Bug Detective', 6, 'Can You Find the Bug in AI Code?', 'A free 6-minute game with real Python. AI code looks clean, but one line is wrong. Run a test, find the line and repair it. No sign-up.', 'An AI wrote this Python code. It looks clean, but one line is wrong. Can you find it?', ('Bugs repaired', 'Points used'), ['First bugs', 'Hidden bugs'], ('ai-build-app.html', 'Build a small app with AI', 'Learn how to plan, build and test a small app with AI.'),
  [('Know the right answer first', 'Work out one small example by hand before you run the code.'), ('Test the border', 'Try zero, numbers below zero, an empty list and the exact limit.'), ('Ask for tests, not only for code', '“Write five small tests that could break this.”')]),
 'find-the-right-page': ('Find the Right Page', 5, 'How Does AI Search Your Files?', 'A free 5-minute game with a real small search. Cut files into pieces, add labels and help the AI read the right page. No sign-up.', 'When you ask an AI about your files, it often reads only a few pieces. If it gets the wrong piece, the answer is wrong.', ('Right answers', 'Words read'), ['School rules', 'Research notes'], ('ai-research.html', 'Use AI for research', 'Learn how to read, compare and check sources with AI.'),
  [('Give files clear names', 'Write the topic and the year: “Library rules 2026”.'), ('Take old files out', 'The AI does not always know which file is the new one.'), ('Ask for the exact sentence', 'Then open the file and check it yourself.')]),
 'key-leak': ('Key Leak', 4, 'What Do You Do When a Secret Is Public?', 'A free 4-minute safety game. A secret key or a private file is public. Choose the right steps in the right order and stop the damage. No sign-up.', 'A secret is on a public page, and every minute costs you something. What do you do first?', ('Problems fixed', 'Damage'), ['The secret key', 'The wrong file'], ('ai-safe.html', 'Use AI safely', 'Learn how to protect your data and notice tricks.'),
  [('Keep keys out of your code', 'Put them in a private setting. Never paste them into a chat.'), ('Set a limit today', 'Many paid AI services let you set a spending limit.'), ('Test your own link', 'Open it without being signed in. What can a stranger see?')]),
 'robot-rules': ('Robot Rules', 5, 'Can You Win Without Driving?', 'A free 5-minute game. Put the rules of a robot in order, watch the match and see your rules as Python. No sign-up.', 'You cannot drive this robot. You put its rules in order, and then it plays alone.', ('Your stars', 'Red robot'), ['Three rules', 'Five rules'], ('ai-agents.html', 'Learn about AI agents', 'See how AI plans steps, uses tools and works towards a goal.'),
  [('Write “if this, then that”', 'Clear rules help people, robots and AI helpers.'), ('Put safety first', 'The first rule should stop the worst thing that can happen.'), ('Change one thing, then test', 'If you change three things, you do not know what helped.')]),
}
old = lambda p: p.read_bytes().decode()
shell = old(R / 'prompt-lock.html').replace('\r\n', '\n')
T0 = 'Prompt Lock: Can You Write a Prompt That Always Works?'; D0 = re.search(r'name="description" content="([^"]*)', shell)[1]; J0 = 'Build a prompt that passes five hidden tests and open the lock.'
nl = '\r\n' if b'\r\n' in (R / 'prompt-lock.html').read_bytes() else '\n'
def page(f, title, desc, main, css, nxt):
    s = shell
    for a, b in ((T0, title), (D0, desc), (J0, desc.split('. ')[1] + '.'), ('prompt-lock.html"', f + '.html"')):
        assert a in s, a; s = s.replace(a, b)
    a = '<link rel="stylesheet" href="assets/promptlock.css">'; assert a in s; s = s.replace(a, a + '\n<link rel="stylesheet" href="assets/games/games.css">')
    s = s[:s.index('<main id="main">')] + main + s[s.index('</main>'):]
    i = s.index('<aside class="v8-next"'); j = s.index('</aside>', i); a = s[i:j]
    a = re.sub(r'<h2>.*?</h2><p>.*?</p>', f'<h2>{nxt[1]}</h2><p>{nxt[2]}</p>', a, flags=re.S)
    a = re.sub(r'(class="v8-action-primary" href=")[^"]*(">)[^<]*', rf'\g<1>{nxt[0]}\g<2>{nxt[1]}', a); a = re.sub(r'(class="v8-action-secondary" href=")[^"]*(">)[^<]*', rf'\g<1>{nxt[3]}\g<2>{nxt[4]}', a)
    (R / (f + '.html')).write_bytes((s[:i] + a + s[j:]).replace('\n', nl).encode())
q = html.escape
keys = list(G)
for n, (f, (name, mins, ti, desc, lede, bars, levels, nxt, tips)) in enumerate(G.items()):
    tabs = '' if len(levels) < 2 else '<div class="mf-bar"><div class="mf-lv" role="group" aria-label="Choose a level">' + ''.join(f'<button type="button" id="gm-l{i}" aria-pressed="{"true" if not i else "false"}">{q(l)}</button>' for i, l in enumerate(levels)) + '</div></div>\n'
    meters = ''.join(f'<div><p><span>{b}</span><span id="gm-m{i}"></span></p><i><b id="gm-b{i}"></b></i></div>' for i, b in enumerate(bars))
    honest = {'teach-the-snake': 'The snake really learns in your browser. It is a small program, not ChatGPT.', 'fair-sorter': 'The AI here is real but very small. It runs in your browser, and the leaves are drawings.', 'picture-prompt': 'A small drawing program makes these pictures, not a live AI.', 'the-missing-model': 'The people and the data are invented. The game reads the most common SQL words, not all of SQL.', 'find-the-right-page': 'The search is real but small, and the files are invented. Large AI tools also compare meaning, not only words.', 'robot-rules': 'The same rules always give the same match. There is no live AI in this game.'}.get(f, 'This game uses fixed rules and invented examples, not a live AI.' if f != 'how-sure-are-you' else 'The answers were written for this game. It uses fixed rules, not a live AI.')
    sc = {'teach-the-snake': ['snake-brain'], 'the-missing-model': ['sql-mini'], 'find-the-right-page': ['find-brain', 'find-data'], 'robot-rules': ['robot-brain']}.get(f, []) + ['base', f]; g2 = keys[(n + 1) % len(keys)]
    main = f'''<main id="main">
<span id="top"></span>
<section class="page-hero mf-hero"><div class="wrap"><span class="eyebrow">Play &middot; {mins} minutes &middot; free</span><h1>{q(name)}</h1><p class="lede">{q(lede)}</p></div></section>
<section class="section mf-sec" id="play"><div class="wrap">
<noscript><p>The game needs JavaScript. You can still use the three tips below.</p></noscript>
<div id="gm" hidden><div id="gm-top"></div>
{tabs}<p class="pl-goal"><b>Your goal:</b> <span id="gm-goal"></span></p>
<div id="gm-play"><div class="mf-cols"><div class="mf-box"><div class="mf-meters">{meters}</div><div id="gm-stage"></div><p class="mf-say" id="gm-say" role="status"></p></div>
<div class="mf-box" id="gm-side-box"><div id="gm-side"></div></div></div>
<p class="mf-note">{honest} Nothing you choose is sent anywhere.</p></div>
<div class="mf-box mf-end" id="gm-end" hidden><h2 id="gm-end-t" tabindex="-1"></h2><p id="gm-end-p"></p><div id="gm-extra"></div><div class="pl-cmp"><div id="gm-good"></div><div id="gm-bad"></div></div><p class="mf-tip" id="gm-tip"></p><div class="mf-acts"><button type="button" class="mf-b" id="gm-take">{'Download my picture' if f in ('teach-the-snake', 'picture-prompt') else 'Download my page'}</button><button type="button" class="mf-b two" id="gm-next">Next level</button><button type="button" class="mf-b two" id="gm-again">Play again</button></div></div>
</div>
</div></section>
<section class="section mf-sec mf-real" id="real"><div class="wrap"><h2>Use it in real life</h2>
<ol>{''.join(f'<li><b>{i + 1}. {q(a)}</b>{q(b)}</li>' for i, (a, b) in enumerate(tips))}</ol>
<p>Next game: <a href="{g2}.html">{q(G[g2][0])}</a> &middot; <a href="ai-games.html">See all games</a></p></div></section>
{chr(10).join(f'<script defer src="assets/games/{x}.js"></script>' for x in sc)}
'''
    page(f, f'{name}: {ti}' if not name.endswith('?') else f'{name} {ti}', desc, main, 0, nxt + ('ai-games.html', 'See all games'))
# all games
def pic(inner, bg='#e6efe6'): return f'<svg viewBox="0 0 240 104" aria-hidden="true" style="background:{bg}">{inner}</svg>'
g, r, y, t, w = '#28564D', '#C8372B', '#d9a916', '#1e6f6b', '#fff'
box = lambda x, yy, a, b, c, rx=8: f'<rect x="{x}" y="{yy}" width="{a}" height="{b}" rx="{rx}" fill="{c}"/>'
line = lambda x, yy, a, c='#cfc6b2': f'<rect x="{x}" y="{yy}" width="{a}" height="5" rx="2.5" fill="{c}"/>'
txt = lambda x, yy, s, c=w, z=24: f'<text x="{x}" y="{yy}" text-anchor="middle" font-family="Georgia,serif" font-weight="800" font-size="{z}" fill="{c}">{s}</text>'
A = {
 'prompt-lock': pic('<path d="M98 50V36a22 22 0 0 1 44 0v14" fill="none" stroke="#8c8471" stroke-width="9"/>' + box(84, 48, 72, 46, g, 11) + txt(120, 79, '5/5', '#F5DF85', 20)),
 'ask-me-first': pic(box(30, 18, 96, 32, w, 12) + line(42, 31, 66) + box(112, 56, 98, 32, g, 12) + txt(161, 80, '?', '#F5DF85', 25), '#f6ead0'),
 'pack-the-memory': pic('<path d="M100 32V22h40v10" fill="none" stroke="#28564D" stroke-width="7"/>' + box(66, 30, 108, 60, g, 12) + box(76, 42, 26, 16, y, 4) + box(107, 42, 26, 16, r, 4) + box(138, 42, 26, 16, '#7a9e87', 4) + box(76, 64, 57, 16, '#cfe3da', 4)),
 'right-helper': pic(box(20, 36, 60, 32, w, 8) + line(30, 49, 38) + ''.join(f'<path d="M84 52L142 {v}" stroke="#8c8471" stroke-width="3"/><circle cx="160" cy="{v}" r="13" fill="{c}"/>' for v, c in ((20, y), (52, g), (84, r))), '#f6ead0'),
 'honest-friend': pic(box(48, 16, 82, 74, w, 8) + line(60, 32, 56) + line(60, 47, 56, r) + line(60, 62, 44) + '<circle cx="164" cy="50" r="24" fill="none" stroke="#28564D" stroke-width="8"/><path d="M181 68l18 18" stroke="#28564D" stroke-width="10" stroke-linecap="round"/>'),
 'helper-factory': pic(box(14, 66, 212, 12, '#8c8471', 6) + ''.join(box(24 + i * 50, 30, 40, 34, c, 7) + txt(44 + i * 50, 54, str(i + 1), w, 20) for i, c in enumerate((g, g, r, g))), '#f6ead0'),
 'be-the-ai': pic(box(26, 34, 58, 36, w) + box(92, 34, 58, 36, w) + box(158, 34, 58, 36, y) + line(38, 49, 34) + line(104, 49, 34) + txt(187, 61, '?', '#1D1F1E')),
 'teach-the-snake': pic('<path d="M36 74h52V34h54v36h28" fill="none" stroke="#28766a" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><circle cx="171" cy="66" r="3.5" fill="#fff"/>' + box(194, 56, 22, 28, r, 4)),
 'find-the-way': pic('<path d="M30 82V26h50v36h48V26h50v52h32" fill="none" stroke="#cdbf9f" stroke-width="13"/><path d="M30 82V26h50v36h48" fill="none" stroke="#C8372B" stroke-width="5"/><circle cx="210" cy="78" r="10" fill="#28564D"/>', '#f6ead0'),
 'team-challenge': pic(''.join(f'<circle cx="{x}" cy="36" r="13" fill="{c}"/><path d="M{x - 21} 78a21 21 0 0 1 42 0z" fill="{c}"/>' for x, c in ((66, g), (120, r), (174, y)))),
 'reference-minefield': pic(''.join(box(50 + i * 36, 12 + j * 28, 31, 24, r if (i, j) == (2, 1) else w if (i, j) in ((1, 1), (3, 0)) else g, 5) for i in range(4) for j in range(3))),
 'how-sure-are-you': pic('<path d="M54 84a66 66 0 0 1 132 0" fill="none" stroke="#e6dfcf" stroke-width="16"/><path d="M54 84a66 66 0 0 1 99-57" fill="none" stroke="#28564D" stroke-width="16"/><path d="M120 84l30-40" stroke="#C8372B" stroke-width="6" stroke-linecap="round"/><circle cx="120" cy="84" r="8" fill="#1D1F1E"/>', '#f6ead0'),
 'fix-the-source': pic(''.join(box(28 + i * 40, 70 - i * 14, 32, 20, r if i == 1 else g, 5) for i in range(5)) + '<path d="M196 58c-34 34-76 38-108 34" fill="none" stroke="#d9a916" stroke-width="4" stroke-dasharray="7 6"/>'),
 'guard-the-assistant': pic('<path d="M120 12l42 14v24c0 22-18 36-42 44-24-8-42-22-42-44V26z" fill="#28564D"/><path d="M102 50l13 14 25-28" fill="none" stroke="#F5DF85" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>' + box(18, 40, 38, 26, r, 5)),
 'fair-sorter': pic(''.join(f'<path d="M{x} 76c-6-32 16-48 46-46 2 32-16 52-46 46z" fill="{c}"/>' for x, c in ((28, '#46a85a'), (98, '#2f7a45'), (168, '#c0504d'))), '#f6ead0'),
 'picture-prompt': pic(box(28, 20, 80, 62, '#f3b27a') + '<circle cx="82" cy="46" r="10" fill="#C8372B"/><path d="M28 70q30-24 80 0v12H28z" fill="#28564D"/>' + box(132, 20, 80, 62, '#bfe0ee') + '<circle cx="190" cy="38" r="9" fill="#d9a916"/><path d="M132 70q30-24 80 0v12h-80z" fill="#6fa26f"/>' + txt(120, 59, '=', '#1D1F1E', 22)),
 'the-missing-model': pic(''.join(box(52, 18 + i * 18, 104, 14, '#F5DF85' if i == 2 else w, 3) + line(60, 22 + i * 18, 34) + line(106, 22 + i * 18, 40) for i in range(4)) + '<circle cx="166" cy="54" r="22" fill="none" stroke="#28564D" stroke-width="7"/><path d="M182 70l18 18" stroke="#28564D" stroke-width="9" stroke-linecap="round"/>', '#f6ead0'),
 'bug-detective': pic(box(48, 14, 144, 76, '#1D1F1E', 10) + ''.join(line(62 + a, 25 + i * 14, b, c) for i, (a, b, c) in enumerate(((0, 66, '#F5DF85'), (14, 50, '#cfe3da'), (14, 84, r), (28, 56, '#cfe3da'), (14, 44, '#F5DF85'))))),
 'find-the-right-page': pic(''.join(box(38 + i * 44, 24 + (0 if i == 2 else 8), 36, 48, y if i == 2 else w, 5) + line(44 + i * 44, 38, 24) + line(44 + i * 44, 49, 18) for i in range(4)) + '<path d="M144 78v12M138 84l6-7 6 7" stroke="#C8372B" stroke-width="4" fill="none" stroke-linecap="round"/>', '#f6ead0'),
 'key-leak': pic('<circle cx="86" cy="52" r="20" fill="none" stroke="#d9a916" stroke-width="10"/><path d="M106 52h62M150 52v16M166 52v12" stroke="#d9a916" stroke-width="10" stroke-linecap="round"/><path d="M196 34c8 11 12 17 12 23a12 12 0 0 1-24 0c0-6 4-12 12-23z" fill="#C8372B"/>'),
 'robot-rules': pic(''.join(box(x, 34, 48, 42, c, 11) + f'<circle cx="{x + 15}" cy="54" r="6" fill="#fff"/><circle cx="{x + 33}" cy="54" r="6" fill="#fff"/><path d="M{x + 24} 34V22" stroke="{c}" stroke-width="4"/><circle cx="{x + 24}" cy="20" r="5" fill="{c}"/>' for x, c in ((48, g), (144, r))) + '<path transform="translate(97 30) scale(.92)" d="M25 10l4.500 9.500 10.500 1.300-7.700 7.200 2 10.400L25 33.300l-9.300 5.100 2-10.400L10 20.800l10.500-1.300z" fill="#d9a916"/>', '#f6ead0'),
}
O = {'prompt-lock': ('Prompt Lock', 'Build a prompt that passes five hidden tests.', 5), 'be-the-ai': ('Be the AI', 'Guess the next word, like ChatGPT does.', 1), 'find-the-way': ('Find the Route', 'Plan the one right way through a maze.', 1), 'team-challenge': ('Team Challenge', 'Lead three AI agents with one budget.', 3), 'reference-minefield': ('Reference Minefield', 'Find four fake references among twenty.', 3)}
S = {'ask-me-first': 'Ask the right questions before you answer.', 'pack-the-memory': 'Choose what the AI should remember.', 'right-helper': 'Send each job to the right kind of AI.', 'honest-friend': 'Find the weak points behind the praise.', 'helper-factory': 'Build a helper that works on bad days too.', 'teach-the-snake': 'Set the points and watch it learn.', 'how-sure-are-you': 'Judge AI answers. Do you trust yourself too much?', 'fix-the-source': 'Follow a wrong answer to where it began.', 'guard-the-assistant': 'Stop hidden orders. Let good messages in.', 'fair-sorter': 'Teach an AI that works for every group.', 'picture-prompt': 'Choose words and match the picture.', 'the-missing-model': 'Find the person with a few lines of SQL.', 'bug-detective': 'Find the wrong line in clean Python code.', 'find-the-right-page': 'Help the AI read the right piece of your files.', 'key-leak': 'A secret is public. Do the right step first.', 'robot-rules': 'Put the rules in order and watch the match.'}
def cards(L, num=False):
    o = ''
    for i, f in enumerate(L):
        n, tx, m = O.get(f) or (G[f][0], S[f], G[f][1])
        o += f'<li><a href="{f}.html">{A[f]}<b>{str(i + 1) + ". " if num else ""}{q(n)}</b><span>{q(tx)}</span><em>Play, {m} minute{"" if m == 1 else "s"} &rarr;</em></a></li>'
    return f'<ul class="gg{" four" if len(L) == 4 else ""}">{o}</ul>'
AT, AD = 'Play and Learn AI: 21 Free Games for Students', 'Learn AI by playing. Choose from 21 free games about prompts, pictures, fake references, SQL, Python and safety. They work on a phone. No sign-up.'
main = f'''<main id="main">
<span id="top"></span>
<section class="page-hero mf-hero"><div class="wrap"><span class="eyebrow">21 games &middot; free &middot; no sign-up</span><h1>Play and learn AI</h1><p class="lede">Short games that teach one real AI skill each. Play on a computer or a phone. You do not need to know AI before you start.</p></div></section>
<section class="section mf-sec mf-real" id="path"><div class="wrap"><h2>Start here: from first prompt to AI helper</h2><p>Play these six in order. Each one takes about five minutes.</p>{cards(['prompt-lock', 'ask-me-first', 'pack-the-memory', 'right-helper', 'honest-friend', 'helper-factory'], True)}
<h2 id="inside">See how AI works</h2><p>Look inside: how AI writes, learns and plans.</p>{cards(['be-the-ai', 'teach-the-snake', 'find-the-way', 'team-challenge'])}
<h2 id="trust">Check, protect and be fair</h2><p>Learn when to trust AI, and when to stop it.</p>{cards(['reference-minefield', 'how-sure-are-you', 'fix-the-source', 'guard-the-assistant', 'fair-sorter', 'key-leak'])}
<h2 id="make">Make things: pictures, data and code</h2><p>For when you want to build something. You do not need to know how to code.</p>{cards(['picture-prompt', 'the-missing-model', 'bug-detective', 'find-the-right-page', 'robot-rules'])}</div></section>
'''
page('ai-games', AT, AD, main, 0, ('fast-ai.html', 'Learn AI step by step', 'Short lessons that go with these games.', 'resource-library.html', 'See all free resources'))
# register
al = [(f, (f'{v[0]}: {v[2]}' if not v[0].endswith('?') else f'{v[0]} {v[2]}'), v[3], v[0]) for f, v in G.items()] + [('ai-games', AT, AD, 'Play and learn AI')]
p = R / 'assets/search-index.json'; raw = old(p); d = json.loads(raw); c = (',', ':') if '","' in raw[:400] else (', ', ': '); d = [e for e in d if e['u'] not in {a[0] + '.html' for a in al}]
k = next(i for i, e in enumerate(d) if e['u'] == 'prompt-lock.html') + 1
for f, ti, de, h in al:
    m = re.search(r'<main.*?</main>', (R / (f + '.html')).read_text(encoding='utf-8'), re.S)[0]; x = re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]+>', ' ', re.sub(r'<(script|noscript).*?</\1>', '', m, flags=re.S)))).strip(); d.insert(k, {'u': f + '.html', 't': ti, 'd': html.unescape(de), 'h': h, 'x': x}); k += 1
p.write_bytes((json.dumps(d, ensure_ascii=False, separators=c) + raw[len(raw.rstrip()):]).encode())
p = R / 'assets/updated.json'; raw = old(p); d = json.loads(raw)
for a in al: d[a[0] + '.html'] = DATE
p.write_bytes((json.dumps(dict(sorted(d.items())), ensure_ascii=False, separators=(',', ':')) + raw[len(raw.rstrip()):]).encode())
p = R / 'sitemap.xml'; s = old(p); e = '\r\n' if '\r\n' in s else '\n'
for a in al:
    if f'{BASE}{a[0]}.html<' not in s: s = s.replace('</urlset>', f'  <url>{e}    <loc>{BASE}{a[0]}.html</loc>{e}    <lastmod>{DATE}</lastmod>{e}  </url>{e}</urlset>')
p.write_bytes(s.encode())
for n in ('llms.txt', 'llms-full.txt'):
    p = R / n; s = old(p); e = '\r\n' if '\r\n' in s else '\n'
    for f, ti, de, h in al:
        if f'{BASE}{f}.html' in s: s = re.sub(rf'(\({re.escape(BASE + f)}\.html\): )[^\r\n]*', lambda m: m[1] + de, s)
        else: i = s.index('- [Prompt Lock]'); s = s[:i] + f'- [{h}]({BASE}{f}.html): {de}{e}' + s[i:]
    p.write_bytes(s.encode())
print(len(al), 'pages')
