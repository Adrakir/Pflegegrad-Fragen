from pathlib import Path
from html import escape as e
import json,shutil,hashlib
R=Path(__file__).parent
d=json.loads((R/'simulations-data.json').read_text())
assert len(d)==4
for c in d:
 assert (R/'assets'/c['image']).is_file()
 assert len(c['nodes'])==3
 for k,n in c['nodes'].items():
  assert len(n['choices'])==2
  for x in n['choices']:assert x['next'] in c['nodes'] or x['next']=='end'
cards=''.join(f'<button class="sim-case" type="button" data-sim-case="{e(c["id"])}" aria-pressed="false"><img src="./assets/{e(c["image"])}" alt="" loading="lazy"><span><strong>{e(c["title"])}</strong><small>{e(c["tag"])}</small></span></button>' for c in d)
fallback=''.join(f'<details><summary>{e(c["title"])}</summary><p>{e(c["intro"])}</p><p><strong>Lernziel:</strong> {e(c["goal"])}</p><p>{e(c["debrief"])}</p><p><a href="{e(c["source"])}">{e(c["sourceLabel"])}</a></p></details>' for c in d)
section=f'''<section id="entscheidungslabor"><h2>Entscheidungslabor · Pflegeverläufe erleben</h2><p>Vier fiktive Situationen mit zwei unterschiedlichen Verläufen. Ihre erste Entscheidung verändert die nächste Begegnung. Beim Wechsel des Falls bleiben Entscheidungen in dieser geöffneten Ansicht erhalten. Sie erhalten begründete Rückmeldung und können einen anderen Weg ausprobieren. Keine automatische Bewertung von Pflegegrad oder Behandlung. Für Lernzwecke, nicht für konkrete Versorgungsentscheidungen.</p>
<div class="sim-picker" aria-label="Fall auswählen">{cards}</div><div class="sim-layout"><article class="ak-panel sim-play" aria-label="Aktueller Lernfall"><h3 id="sim-title">Fall auswählen</h3><div id="sim-context"></div><div class="sim-track" aria-label="Entscheidungsweg"><span data-sim-step="0">1 · Einstieg</span><span data-sim-step="1">2 · Verlauf</span><span data-sim-step="2">3 · Reflexion</span></div><div id="sim-scene"></div><div id="sim-options"></div><div id="sim-feedback" role="status" hidden></div><button id="sim-next" type="button" hidden>Weiter zum Verlauf</button><button id="sim-reset" type="button" hidden>Fall erneut beginnen</button><div id="sim-source"></div></article><aside class="ak-panel sim-journal"><h3>Mein Entscheidungsweg</h3><p>Die gewählten Handlungen und ihre möglichen Folgen bleiben während des Falls sichtbar.</p><ol id="sim-log"></ol><p id="sim-progress" role="status">Noch keine Entscheidungen</p><p class="sim-note">Keine Eingabe persönlicher Daten nötig; Auswahl und Verlauf werden nicht dauerhaft gespeichert. Die Folgen sind didaktische Beispiele, keine Vorhersagen.</p></aside></div><details class="sim-reference"><summary>Fallakten, Lernziele und Lösungen nachlesen</summary>{fallback}</details></section>'''
data=json.dumps(d,ensure_ascii=False).replace('</','<\\/')
for f in ['simulation.css','simulation.js']:shutil.copy2(R/f,R/'dist'/f)
def asset(f):return './'+f+'?v='+hashlib.sha256((R/f).read_bytes()).hexdigest()[:12]
