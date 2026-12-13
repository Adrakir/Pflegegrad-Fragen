from pathlib import Path
import json,shutil,hashlib,runpy
from html import escape as e
R=Path(__file__).parent
d=json.loads((R/'akademie-data.json').read_text())
th=runpy.run_path(str(R/'build-therapie.py'))
vt=runpy.run_path(str(R/'build-vertiefung.py'))
yw=runpy.run_path(str(R/'build-wegweiser.py'))
sm=runpy.run_path(str(R/'build-simulation.py'))
vl=runpy.run_path(str(R/'build-verlauf.py'))
dk=runpy.run_path(str(R/'build-doku.py'))
pl=runpy.run_path(str(R/'build-plan.py'))
questions=[line.split('\t') for line in (R/'akademie-quiz.tsv').read_text().splitlines() if line.strip()]
assert len(questions)==33 and all(len(q)==6 for q in questions)
d['quiz']=questions
an=[]
for a in d['anatomy']:
 id,title,desc,steps,case,help,*rest=a
 shutil.copy2(R/f'assets/ak-{id}.webp',R/f'dist/assets/ak-{id}.webp')
 an.append(f'<article class="ak-panel ak-organ" data-organ="{e(id)}"><h3>{e(title)}</h3><img src="./assets/ak-{e(id)}.webp" alt="Vereinfachte Illustration: {e(title)}" loading="lazy">{th["structures"](id)}<p>{e(desc)}</p><h4>Funktionsablauf</h4><ol class="ak-flow">'+''.join(f'<li>{e(s)}</li>' for s in steps.split('|'))+f'</ol><div class="ak-actions"><button type="button" class="ak-prev secondary">Zurück</button><button type="button" class="ak-next">Nächster Schritt</button><button type="button" class="ak-play secondary">Abspielen</button></div><p class="ak-step-status" role="status"></p><h4>Aus dem Pflegealltag</h4><p>{e(case)}</p><details><summary>Worauf kommt es an?</summary><p>{e(help)}</p></details><div class="ak-knowledge"><strong>{e(rest[0])}</strong><div class="ak-answers"></div><p class="ak-feedback" role="status"></p></div><p><a href="{e(rest[-1])}">Medizinisches Hintergrundwissen · IQWiG</a></p></article>')
less=[]
for ce,title,*units in d['lessons']:
 for i in range(3):
  case,task,answer=units[i*3:i*3+3]
  less.append(f'<article data-year="{i+1}" class="ak-panel ak-lesson"><h3>CE {ce} · {e(title)}</h3><p class="ak-meta">{i+1}. Ausbildungsjahr · 45 Minuten</p><p><strong>Fall:</strong> {e(case)}</p><p><strong>Arbeitsauftrag:</strong> {e(task)}</p><details><summary>Musterlösung und Reflexion</summary><p>{e(answer)}</p><p>Welche Beobachtung stützt Ihre Entscheidung? Was würden Sie bei veränderter Situation anpassen?</p></details></article>')
rubric=''.join(f'<label>{e(label)}<select class="ak-score"><option value="0">0 · nicht gezeigt</option><option value="1">1 · teilweise</option><option value="2">2 · sicher</option></select></label>' for label in ['I · Pflegeprozess','II · Kommunikation und Beratung','III · Interprofessionelles Handeln','IV · Recht und Ethik','V · Wissenschaft und professionelles Selbstverständnis'])
html=(R/'akademie-template.html').read_text().replace('__BASE__',(R/'template.html').read_text().split('<style>',1)[1].split('</style>',1)[0]).replace('__ANATOMY__',''.join(an)).replace('__LESSONS__',''.join(less)).replace('__RUBRIC__',rubric).replace('__DATA__',json.dumps(d,ensure_ascii=False).replace('</','<\\/'))
html=html.replace('__THERAPIE__',th['sections']).replace('__THERAPIE_DATA__',th['data']).replace('./therapie.css"',th['asset']('therapie.css')+'"').replace('./therapie.js"',th['asset']('therapie.js')+'"')
html=html.replace('__VERTIEFUNG__',vt['sections']).replace('__VERTIEFUNG_DATA__',vt['data']).replace('./vertiefung.css"',vt['asset']('vertiefung.css')+'"').replace('./vertiefung.js"',vt['asset']('vertiefung.js')+'"')
html=html.replace('__WEGWEISER__',yw['section']).replace('./wegweiser.css"',yw['asset']('wegweiser.css')+'"').replace('./wegweiser.js"',yw['asset']('wegweiser.js')+'"')
html=html.replace('__SIMULATION__',sm['section']).replace('__SIM_DATA__',sm['data']).replace('./simulation.css"',sm['asset']('simulation.css')+'"').replace('./simulation.js"',sm['asset']('simulation.js')+'"')
html=html.replace('__VERLAUF__',vl['section']).replace('__VL_DATA__',vl['data']).replace('./verlauf.css"',vl['asset']('verlauf.css')+'"').replace('./verlauf.js"',vl['asset']('verlauf.js')+'"')
html=html.replace('__DOKU__',dk['section']).replace('__DK_DATA__',dk['data']).replace('./doku.css"',dk['asset']('doku.css')+'"').replace('./doku.js"',dk['asset']('doku.js')+'"')
html=html.replace('__PLAN__',pl['section']).replace('__PL_DATA__',pl['data']).replace('./plan.css"',pl['asset']('plan.css')+'"').replace('./plan.js"',pl['asset']('plan.js')+'"')
for a in ['akademie.css','akademie.js']:
 html=html.replace('./'+a+'"','./'+a+'?v='+hashlib.sha256((R/a).read_bytes()).hexdigest()[:12]+'"')
 shutil.copy2(R/a,R/'dist'/a)
for p in [R/'pflegeakademie.html',R/'dist/pflegeakademie.html']:p.write_text(html)
