"""Checks the facts inside the games: Bug Detective against real Python, the SQL reader against sqlite3. Run: python tests/game_facts_checks.py"""
import json, os, re, sqlite3, subprocess, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); bad = []
Q = r"""
SELECT * FROM votes|SELECT card, COUNT(*) FROM votes GROUP BY card ORDER BY card|SELECT robot, count(*) AS n FROM votes GROUP BY robot ORDER BY n DESC, robot|SELECT DISTINCT day FROM votes ORDER BY day DESC|SELECT v.id, c.name FROM votes v JOIN cards c ON v.card = c.card WHERE c.name LIKE 'n%' ORDER BY v.id|SELECT name, COUNT(*) FROM votes JOIN cards ON votes.card = cards.card WHERE NOT robot = 'Bolt' AND (day = 'Monday' OR day IN ('Thursday','Tuesday')) GROUP BY name ORDER BY name|SELECT MIN(id), MAX(id), SUM(id), AVG(id), COUNT(DISTINCT card) FROM votes WHERE id >= 4 AND id <> 7|SELECT id FROM votes WHERE id NOT IN (1, 2, 3) AND robot NOT LIKE '%u%' ORDER BY id DESC LIMIT 4|SELECT COUNT(*) FROM votes WHERE robot = 'Nobody'|SELECT maker, day, COUNT(*) FROM votes JOIN robots ON robots.robot = votes.robot JOIN cards ON cards.card = votes.card WHERE id < 14 GROUP BY maker, day ORDER BY maker, day|SELECT robot FROM votes WHERE day = 'Monday' AND id > 1 OR id = 15 ORDER BY id""".strip().split('|')
js = r"""global.window=global;const fs=require('fs'),R=process.argv[1]+'/assets/games/';let D;global.GAME=c=>D=c.data;global.document={getElementById:()=>null};
eval(fs.readFileSync(R+'sql-mini.js','utf8'));(0,eval)(fs.readFileSync(R+'bug-detective.js','utf8'));const bugs=D;(0,eval)(fs.readFileSync(R+'the-missing-model.js','utf8'));const cases=D,Q=JSON.parse(process.argv[2]);
const run=(t,q)=>{try{return SQLMINI(t,q).rows}catch(e){return 'ERR '+e.message}};
console.log(JSON.stringify({bugs,cases:cases.map(c=>({t:c.t,q:[c.first,...c.clues.map(x=>x.q)],a:[c.first,...c.clues.map(x=>x.q)].map(q=>run(c.t,q))})),q:Q.map(q=>run(cases[1].t,q)),
err:["SELEC * FROM votes","SELECT * votes","SELECT * FROM vote","SELECT * FROM votes WHERE day = Friday","SELECT * FROM votes WHERE day = 'Friday","DELETE FROM votes","","SELECT day, COUNT(*) FROM votes GROUP BY card","SELECT * FROM votes WHERE day = 'Monday' robot = 'Zip'","SELECT card FROM votes JOIN cards ON votes.card = cards.card","SELECT * FROM votes WHERE"].map(q=>run(cases[1].t,q))}))"""
o = json.loads(subprocess.run(['node', '-e', js, R, json.dumps(Q)], capture_output=True, encoding='utf-8', check=True).stdout)
def lite(t, q):
    d = sqlite3.connect(':memory:')
    for n, x in t.items(): d.execute(f"CREATE TABLE {n} ({', '.join(x['cols'])})"); d.executemany(f"INSERT INTO {n} VALUES ({', '.join('?' * len(x['cols']))})", x['rows'])
    return [list(r) for r in d.execute(q)]
n = 0
for c in o['cases']:
    for q, a in zip(c['q'], c['a']):
        n += 1; b = lite(c['t'], q)
        if sorted(map(str, a)) != sorted(map(str, b)): bad.append(f'SQL {q}: {a} / {b}')
for q, a in zip(Q, o['q']):
    n += 1; b = lite(o['cases'][1]['t'], q)
    if json.dumps(a) != json.dumps(b) and [[round(float(x), 6) if isinstance(x, (int, float)) else x for x in r] for r in a] != [[round(float(x), 6) if isinstance(x, (int, float)) else x for x in r] for r in b]: bad.append(f'SQL {q}: {a} / {b}')
for e in o['err']:
    if not isinstance(e, str) or not re.match(r'ERR [A-Z].{12,}', e): bad.append(f'error text: {e}')
def val(code, call):
    env = {'ten_rows': list(range(10)), 'rows_in_both': lambda p: len(set(p[0]) & set(p[1]))}
    try: exec('\n'.join(code), env); v = eval(call, env)
    except Exception as x: return 'error ' + type(x).__name__
    return round(v, 2) if isinstance(v, float) else v
m = 0
for b in o['bugs'][0] + o['bugs'][1]:
    for call, should, says in b['t']:
        m += 1
        if val(b['c'], call) != eval(says): bad.append(f"{b['name']} {call}: says {val(b['c'], call)}, game {says}")
    for i, f in enumerate(b['fix']):
        c = list(b['c']); c[b['bug']] = f; m += 1; ok = all(val(c, k) == eval(s) for k, s, _ in b['t'])
        if ok != (i == 0): bad.append(f"{b['name']} fix {i}: {ok}")
print(json.dumps({'sql': n, 'python': m, 'errors shown': o['err'], 'failures': bad}, ensure_ascii=False, indent=1)); sys.exit(bool(bad))
