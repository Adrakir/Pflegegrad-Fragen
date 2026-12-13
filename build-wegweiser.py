from pathlib import Path
from html import escape as e
import json,shutil,hashlib
R=Path(__file__).parent
d=json.loads((R/'wegweiser-data.json').read_text())
assert len(d)==8 and all(len(x['steps'])==4 for x in d)
buttons=''.join(f'<button type="button" class="yw-role" data-role="{e(r["id"])}" aria-pressed="false"><strong>{e(r["title"])}</strong><span>{e(r["subtitle"])}</span></button>' for r in d)
paths=[]
for r in d:
    steps=''.join(f'<li><div class="yw-check"><label><input type="checkbox" class="yw-done"><span>Erledigt</span></label></div><div><h4>{e(step[0])}</h4><p>{e(step[1])}</p><a class="yw-link" href="{e(step[2])}">Bereich öffnen</a></div></li>' for step in r['steps'])
    paths.append(f'<article class="ak-panel yw-path" data-path="{e(r["id"])}"><h3>{e(r["title"])} · Ihr Weg</h3><p>{e(r["intro"])}</p><ol class="yw-steps">{steps}</ol><p class="yw-status" role="status">0 von 4 Schritten markiert</p><progress value="0" max="4" aria-label="Markierte Schritte"></progress><button type="button" class="yw-reset">Markierungen zurücksetzen</button></article>')
section=f'''<section id="rollenwegweiser"><h2>Mein Weg durch Weidenherz</h2><p>Wählen Sie Ihre Perspektive. Vier vorgeschlagene Schritte führen direkt zu bestehenden Funktionen und Lernmaterialien. Die Auswahl ist freiwillig; alle anderen Bereiche bleiben erreichbar. Markierungen werden nur in dieser Ansicht gesetzt und nicht dauerhaft gespeichert.</p><div class="yw-roles" aria-label="Perspektive auswählen">{buttons}</div><div class="yw-paths">{''.join(paths)}</div></section>'''
for f in ['wegweiser.css','wegweiser.js']:
    shutil.copy2(R/f,R/'dist'/f)
def asset(f):return './'+f+'?v='+hashlib.sha256((R/f).read_bytes()).hexdigest()[:12]
