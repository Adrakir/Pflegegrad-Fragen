from pathlib import Path
import json,shutil,hashlib
from html import escape as e
R=Path(__file__).parent
data=json.loads((R/'werkstatt-data.json').read_text())
calc=json.loads((R/'calculator-data.json').read_text())
base=(R/'template.html').read_text().split('<style>',1)[1].split('</style>',1)[0]
modules=['Mobilität','Kognition und Kommunikation','Verhalten und psychische Problemlagen','Selbstversorgung','Krankheits- und Therapieanforderungen','Alltag und soziale Kontakte']
def listof(items):return '<ul>'+''.join('<li>'+e(x)+'</li>' for x in items)+'</ul>'
cases=''
for c in data['cases']:
 cases+=f'<article class="wk-case" id="akte-{c["id"]}"><div class="wk-case-head"><img src="./assets/{c["image"]}" alt="Symbolfoto einer Pflegesituation, nicht die fiktive Person" loading="lazy"><div><h3>{e(c["name"])}</h3><p>{e(c["story"])}</p><blockquote>{e(c["voice"])}</blockquote></div></div><details><summary>Sechs Module – Beobachtungen</summary><dl>'+''.join(f'<dt>{i+1}. {e(m)}</dt><dd>{e(t)}</dd>' for i,(m,t) in enumerate(zip(modules,c['modules'])))+'</dl></details><details><summary>Pflegeziele und Maßnahmen</summary>'+listof(c['goals'])+'</details><details><summary>Ausgefülltes 7-Tage-Pflegetagebuch</summary><ol>'+''.join(f'<li><strong>Tag {i}:</strong> {e(t)}</li>' for i,t in enumerate(c['days'],1))+'</ol><p>Unterstützung, Ressourcen und Schwankungen sind dokumentiert; die Häufigkeit über einen längeren repräsentativen Zeitraum gesondert klären.</p></details><button type="button" class="subtle wk-print" data-case="'+c['id']+'">Diese Musterakte drucken / PDF</button></article>'
units=''
for u in data['units']:
 id,title,year,focus,scene,key,practice=u
 units+=f'<article class="wk-unit" data-year="{e(year)}" id="ce-{id}"><p class="wk-meta">CE {id} · Lernjahr {e(year)}</p><h3>{e(title)}</h3><p><strong>Schwerpunkte:</strong> {e(focus)}</p><p>{e(scene)}</p><label for="answer-{id}">Ihre fachliche Antwort</label><textarea id="answer-{id}" rows="3" placeholder="Beobachtung, Begründung und Handeln"></textarea><details><summary>Musterantwort und Praxisauftrag</summary><p>{e(key)}</p><p><strong>Praxis:</strong> {e(practice)}</p></details><label class="wk-check"><input type="checkbox" class="wk-done"> Bearbeitet (nur in dieser Sitzung)</label></article>'
html=(R/'werkstatt-template.html').read_text().replace('__BASE__',base).replace('__CASES__',cases).replace('__UNITS__',units).replace('__DATA__',json.dumps(calc,ensure_ascii=False).replace('</','<\\/'))
for a in ['werkstatt.css','werkstatt.js','werkstatt-engine.js','calculator-engine.js','cover-plan.js']:
 digest=hashlib.sha256((R/a).read_bytes()).hexdigest()[:12]
 html=html.replace('./'+a+'"','./'+a+'?v='+digest+'"')
 shutil.copy2(R/a,R/'dist'/a)
(R/'pflegewerkstatt.html').write_text(html);(R/'dist/pflegewerkstatt.html').write_text(html)
