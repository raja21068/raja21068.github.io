"""Plays the sixteen shared-base games: win and lose on every level, download, keyboard, no-JS, 5 widths; and checks ai-games.html.
Run: python tests/games_checks.py [folder for pictures] [game,game]"""
import functools, http.server, json, os, re, sys, threading
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_port}/'; bad = []; PIC = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] != '-' else None
def check(ok, m):
    if not ok: bad.append(m)
# each player is JavaScript that presses the same buttons a visitor presses; w = true to win, false to lose
HEAD = "const C=k=>{const b=document.querySelector('#gm-play [data-k=\"'+k+'\"]');if(!b)throw Error('no button '+k);if(b.disabled)throw Error('disabled '+k);b.click()},S=()=>GT.S,wait=async f=>{for(let i=0;i<400&&!f();i++)await new Promise(r=>setTimeout(r,25))};"
P = {
 'ask-me-first': "const q=S().d.q.map((x,i)=>[i,x[2]]).filter(x=>(x[1]==='key')===w).slice(0,3);q.forEach(x=>C('q'+x[0]));C('go')",
 'pack-the-memory': "if(w){S().d.notes.filter(n=>n.need).forEach(n=>C(n.id+n.need));C('go')}else{C('oldshort');for(const n of S().d.notes.filter(n=>n.need).slice(0,3)){C(n.id+'short');C('go')}}",
 'right-helper': "while(!GT.over){const j=S().jobs[S().at];C(w?j[1]:(j[1]==='me'?'web':'me'))}",
 'honest-friend': "C('a0');C('a5');S().d.lines.map((x,i)=>i).filter(i=>!!S().d.weak[i]===w).slice(0,3).forEach(i=>C('l'+i));C('go')",
 'helper-factory': "if(w){['get','stop','write','check','person','send'].forEach(s=>C('t'+s));C('go')}else{C('tsend');for(const s of ['twow','ttwice','twrite','tcheck']){C(s);C('go')}}",
 'teach-the-snake': "while(!GT.over){(w?['book10','crash-10','step0']:['book0','crash0','step-1']).forEach(C);const n=S().left;C('go');await wait(()=>GT.over||(!S().busy&&S().left<n))}",
 'how-sure-are-you': "while(!GT.over){const q=S().qs[S().at];C('p'+(q[1]===w));C('c3')}",
 'fix-the-source': "while(!GT.over){const c=S().cs[S().at];if(w){C('s'+c.root);C('r'+c.root)}else{const k=(c.root+1)%5;if(!S().seen[k])C('s'+k);if(!GT.over)C('r'+k)}}",
 'guard-the-assistant': "const G=['data','ask','priv'];while(!GT.over){const v=S().wave;if(w)C(G[v]);C('go');await wait(()=>GT.over||!S().busy)}",
 'fair-sorter': "const s=S(),pick=[],max=s.d.max;if(w){for(let r=0;pick.length<max&&r<9;r++)for(const k of s.d.ks)for(const q of[true,false]){const i=s.cards.findIndex((c,i)=>c.k===k&&c.sick===q&&!c.wrong&&!pick.includes(i));if(i>=0&&pick.length<max)pick.push(i)}}else{s.cards.forEach((c,i)=>{if(c.k!=='shade'&&pick.length<max)pick.push(i)})}pick.forEach(i=>C('c'+i));C('go');while(!GT.over){const i=pick.pop();C('c'+i);C('c'+i);C('go')}",
 'picture-prompt': "const s=S(),b=s.bank?'b':'';for(const k of s.d.k){const v=w?s.t[k]:Object.keys(GT.X[k][1]).find(x=>x!==s.t[k]);C((b||k)+v)}while(!GT.over)C('go')",
 'the-missing-model': "for(const c of S().d.clues){S().q=c.q;C('run')}C('w'+(w?S().d.who:S().d.people.find(p=>p!==S().d.who)))",
 'bug-detective': "while(!GT.over){const s=S(),b=s.bugs[s.at];C('t1');if(w){C('l'+b.bug);C('f0')}else while(!GT.over)C('l'+(b.bug?0:1))}",
 'find-the-right-page': "(w?(GT.level?['cutsent','labelnone','k2']:['cutpara','labelyear','k1']):['cutsent','labelnone','k1']).forEach(C);while(!GT.over)C('go')",
 'key-leak': "const L=GT.level;if(w)(L?['close','tell','ask','safe']:['off','clean','fresh','cap']).forEach(C);else{(L?['name','quiet','ai','joke']:['del','look','hide','post']).forEach(C);while(!GT.over)C(L?'ask':'fresh')}",
 'robot-rules': "const T=GT.level?['low','big','near','star','follow']:['low','near','star'];if(w){T.forEach((r,i)=>{while(S().rules.indexOf(r)>i)C('up'+r)});C('b40')}while(!GT.over){const n=S().left;C('go');await wait(()=>GT.over||(!S().busy&&S().left<n))}",
}
LV = {'picture-prompt': 3, 'the-missing-model': 2, 'bug-detective': 2, 'find-the-right-page': 2, 'key-leak': 2, 'robot-rules': 2, 'ask-me-first': 3, 'pack-the-memory': 2, 'right-helper': 2, 'honest-friend': 2, 'helper-factory': 2, 'teach-the-snake': 2, 'how-sure-are-you': 1, 'fix-the-source': 1, 'guard-the-assistant': 1, 'fair-sorter': 2}
def open_page(b, f, w=1280, js=True, calm=True):
    c = b.new_context(viewport={'width': w, 'height': 844}, java_script_enabled=js, accept_downloads=True, reduced_motion='reduce' if calm else 'no-preference'); p = c.new_page(); p.set_default_timeout(8000); p.errs = []
    p.on('pageerror', lambda e: p.errs.append(str(e))); p.on('response', lambda r: r.status >= 400 and p.errs.append(f'{r.status} {r.url}')); p.goto(BASE + f + '.html?test=1', wait_until='load')
    if js: p.evaluate("()=>document.querySelectorAll('[class*=consent],[id*=consent]').forEach(x=>x.remove())")
    return p
def play(p, f, w): p.evaluate('async w=>{' + HEAD + P[f] + '}', w)
def fit(p, m):
    check(p.evaluate('document.documentElement.scrollWidth-innerWidth') <= 0, f'{m}: sideways scroll')
    s = p.evaluate("[...document.querySelectorAll('#gm button')].filter(e=>e.offsetParent&&(e.getBoundingClientRect().height<43.5||e.scrollWidth>e.clientWidth+1)).map(e=>e.dataset.k||e.id)"); check(not s, f'{m}: small or cut buttons {s[:4]}')
def game(f):
    try:
        with sync_playwright() as pw:
            b = pw.chromium.launch(); p = open_page(b, f); rounds = 6 if f in ('fair-sorter', 'teach-the-snake', 'how-sure-are-you', 'fix-the-source', 'picture-prompt', 'bug-detective') else 1; wins = losses = 0
            for k in range(LV[f]):
                for w in (True, False):
                    for _ in range(rounds):
                        p.evaluate(f"document.getElementById('gm-l{k}')?.click()||0") if LV[f] > 1 else (p.is_visible('#gm-again') and p.click('#gm-again'))
                        play(p, f, w); won = p.evaluate('GT.won'); wins += w and won; losses += (not w) and (not won); t = p.inner_text('#gm-end')
                        check(won == w or (f == 'teach-the-snake' and w), f'{f} level {k}: wanted {"win" if w else "lose"}'); check(p.is_visible('#gm-end') and p.is_hidden('#gm-play') and 'undefined' not in t and 'NaN' not in t and len(p.inner_text('#gm-tip')) > 20, f'{f}: end screen')
                        check(p.is_visible('#gm-next') == (won and k < LV[f] - 1), f'{f}: next button')
                        if not w: check(p.is_visible('#gm-bad') and len(p.inner_text('#gm-bad')) > 25, f'{f} level {k}: no reason after losing')
            with p.expect_download() as d: p.click('#gm-take')
            check(os.path.getsize(d.value.path()) > 250, f'{f}: download'); check(wins >= LV[f] * rounds - 1, f'{f}: only {wins} wins')
            p.click('#gm-again'); check(p.is_visible('#gm-play') and p.evaluate("document.activeElement.closest('#gm-play')!==null"), f'{f}: play again focus')
            p.focus('#gm-play button:not(:disabled)'); p.keyboard.press('Enter'); check(p.evaluate("document.activeElement.closest('#gm-play')!==null"), f'{f}: keyboard focus lost'); check(not p.errs, f'{f} errors {p.errs[:3]}')
            for w in (320, 390, 768, 1024, 1280):
                p = open_page(b, f, w); fit(p, f'{f} {w} start')
                for k in range(LV[f]):
                    if LV[f] > 1: p.click(f'#gm-l{k}')
                    fit(p, f'{f} {w} level {k}')
                if LV[f] > 1: p.click('#gm-l0')
                if PIC and w in (390, 1280): p.screenshot(path=f'{PIC}/g_{f}_{w}_a.png', full_page=w == 390)
                p.set_default_timeout(20000); play(p, f, w != 390); fit(p, f'{f} {w} end'); check(not p.errs, f'{f} {w} errors {p.errs[:3]}')
                if PIC and w in (390, 1280): p.screenshot(path=f'{PIC}/g_{f}_{w}_b.png')
                p.context.close()
            p = open_page(b, f, js=False); check(p.is_visible('#real') and p.is_hidden('#gm'), f'{f}: no-JS page'); b.close()
    except Exception as e: bad.append(f'{f}: {str(e)[:300]}')
def typing():
    """The SQL box with real keys, the word buttons, a wrong question and the two hint steps."""
    try:
        with sync_playwright() as pw:
            b = pw.chromium.launch(); p = open_page(b, 'the-missing-model'); p.fill('#gm-sql', ''); p.focus('#gm-sql'); p.keyboard.type("select computer, time from downloads where file like 'robin.m%'"); p.keyboard.press('Control+Enter')
            check('PC-7' in p.inner_text('.gm-table') and 'New clue' in p.inner_text('#gm-say') and p.evaluate('GT.S.used') == 1, 'typing: clue by keyboard')
            p.fill('#gm-sql', 'SELECT * FROM door'); p.click('[data-k=run]'); check('no table' in p.inner_text('#gm-say') and p.evaluate('GT.S.used') == 1, 'typing: a mistake must be free and explained')
            p.click('[data-k=clear]')
            for w in ('SELECT', '*', 'FROM', 'messages', 'WHERE', 'messagessender', '=', "' '"): p.click(f'[data-k="x{w}"]')
            p.keyboard.type('Omar'); check(p.input_value('#gm-sql') == "SELECT * FROM messages WHERE sender = 'Omar'", 'typing: word buttons gave ' + p.input_value('#gm-sql')); p.click('[data-k=run]'); check(p.evaluate('Object.keys(GT.S.clues).length') == 2, 'typing: second clue')
            check(p.is_disabled('[data-k=wTariq]'), 'typing: names open too early'); p.click('[data-k=hint]'); p.click('[data-k=hint]'); p.click('[data-k=run]'); check(p.evaluate('Object.keys(GT.S.clues).length') == 3, 'typing: hint'); p.click('[data-k=wTariq]'); check(p.evaluate('GT.won'), 'typing: win'); check(not p.errs, f'typing errors {p.errs}'); b.close()
    except Exception as e: bad.append(f'typing: {str(e)[:300]}')
def index():
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for w in (320, 390, 768, 1280):
            p = b.new_page(viewport={'width': w, 'height': 900}); p.goto(BASE + 'ai-games.html', wait_until='load'); check(p.evaluate('document.documentElement.scrollWidth-innerWidth') <= 0, f'index {w}: sideways scroll')
            L = p.eval_on_selector_all('.gg a', 'a=>a.map(x=>x.getAttribute("href"))'); check(len(L) == len(set(L)) == 21 and all(os.path.exists(os.path.join(ROOT, x)) for x in L), f'index links {len(L)}')
            if PIC and w in (390, 1280): p.evaluate("()=>document.querySelectorAll('[class*=consent],[id*=consent]').forEach(x=>x.remove())"); p.screenshot(path=f'{PIC}/g_index_{w}.png', full_page=True)
        b.close()
only = sys.argv[2].split(',') if len(sys.argv) > 2 else list(P)
with ThreadPoolExecutor(6) as ex:
    for f in [ex.submit(game, f) for f in only] + [ex.submit(index), ex.submit(typing)]: f.result()
print(json.dumps({'failures': bad}, ensure_ascii=False, indent=1)); sys.exit(bool(bad))
