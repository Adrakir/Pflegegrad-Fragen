from pathlib import Path
import json,shutil,hashlib,runpy
from html import escape as e
R=Path(__file__).parent
d=json.loads((R/'campus-data.json').read_text())
base=(R/'template.html').read_text().split('<style>',1)[1].split('</style>',1)[0]
roles=''.join(f'<a class="cp-role" href="#{e(r[0])}"><img src="./assets/{e(r[3])}" alt="" loading="lazy"><div><strong>{e(r[1])}</strong><small>{e(r[2])}</small></div></a>' for r in d['roles'])
cases=''.join(f'<article class="cp-case"><h3>{e(c[0])}</h3><p>{e(c[1])}</p><details><summary>Sechs Module</summary><ul>'+''.join(f'<li>{e(x.strip())}</li>' for x in c[2].split(';'))+'</ul></details><details><summary>Ausgefüllter Wochenverlauf</summary><ol>'+''.join(f'<li>{e(x.strip())}</li>' for x in c[3].split(';'))+f'</ol></details><details><summary>Pflegeziel und Evaluation</summary><p>{e(c[4])}</p></details><p>Fiktives Lernbeispiel, keine Einstufung.</p></article>' for c in d['newCases'])
therapy=''.join(f'<article class="cp-panel"><h3>{e(r[0])}</h3><p><strong>{e(r[1])}</strong></p><p>{e(r[2])}</p><details><summary>Fallbezogener Beobachtungsauftrag</summary><p>{e(r[3])}</p><p>{e(r[4])}</p></details></article>' for r in d['therapy'])
hero='campus-lernen.webp' if (R/'assets/campus-lernen.webp').is_file() else 'zentrum-praxis.webp'
if hero=='campus-lernen.webp':shutil.copy2(R/'assets'/hero,R/'dist/assets'/hero)
html=(R/'campus-template.html').read_text().replace('__BASE__',base).replace('__ROLES__',roles).replace('__CASES__',cases).replace('__THERAPY__',therapy).replace('__HERO__',hero).replace('__DATA__',json.dumps(d,ensure_ascii=False).replace('</','<\\/'))
paths=runpy.run_path(str(R/'build-decision-paths.py'))
html=paths['add_decision_assets'](html.replace('__DECISION_PATHS__',paths['decision_html']('campus')))
for a in ['campus-engine.js','campus.js','campus.css']:
 digest=hashlib.sha256((R/a).read_bytes()).hexdigest()[:12]
 html=html.replace('./'+a+'"','./'+a+'?v='+digest+'"')
 shutil.copy2(R/a,R/'dist'/a)
(R/'pflegecampus.html').write_text(html);(R/'dist/pflegecampus.html').write_text(html)
