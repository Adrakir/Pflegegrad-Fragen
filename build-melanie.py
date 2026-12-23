"""Generate the public case and both accessible views of the same observations."""
from pathlib import Path
from html import escape
from hashlib import sha256
import shutil
R=Path(__file__).parent
def read(name): return (R/name).read_text(encoding="utf-8")
def version(name): return sha256((R/name).read_bytes()).hexdigest()[:12]
def image(i,alt):
 return f'<button type="button" class="scene s{i}" aria-label="Bild vergrößern. {alt}"><img width="1536" height="1024" src="./assets/melanie.webp" alt="{alt}"><span aria-hidden="true">＋</span></button>'
groups=[]
for line in read('melanie-gespraech.txt').splitlines():
 if line.startswith('# '): groups.append((escape(line[2:]),[]))
 elif line.strip():
  q,a=map(escape,line.split('|'))
  groups[-1][1].append((q,a))
assert len(groups)==10 and all(len(g)==10 for _,g in groups)
assert len({q for _,g in groups for q,a in g if a})==100
options=''
questions=''
for i,(title,items) in enumerate(groups,1):
 options+=f'<option value="{i}">{title}</option>'
 questions+=f'<div class="qgroup" data-group="{i}"><h3>{title}</h3>'
 for j,(q,a) in enumerate(items,1):
  n=10*(i-1)+j
  questions+=f'<details class="mq" id="melanie-f{n}"><summary><span>{n:02}</span> {q}</summary><p><strong>Melanie</strong> „{a}“</p></details>\n'
 questions+='</div>'
rows=[tuple(map(escape,l.split('|'))) for l in read('melanie-tagebuch.txt').splitlines() if l.strip()]
keys=['Selbst','Erinnert','Begleitet','Pause']
desc=['ohne Ansprache','nach einem Hinweis','mit wiederholter Ansprache oder Beistand','beim ersten Versuch kaum oder nichts getrunken']
assert len(rows)==14 and all(len(row)==4 and row[1] in keys for row in rows)
bars=timeline=diary=''
for i,key in enumerate(keys):
 count=sum(row[1]==key for row in rows)
 bars+=f'<li><div><b>{key} · {count} von 14</b> {desc[i]}</div><div class="track" aria-hidden="true"><i class="c{i}" style="width:{100*count/14:.3f}%"></i></div></li>'
for day,(time,key,drink,detail) in enumerate(rows,1):
 i=keys.index(key)
 timeline+=f'<a href="#melanie-tag{day}" class="c{i}" aria-label="Tag {day}, {key}"><strong>{day}</strong><small>{key[:1]}</small></a>'
 diary+=f'<details class="day" id="melanie-tag{day}"><summary>Tag {day} · {time.replace(".",":")} Uhr · {key}</summary><p>{drink}</p><p><b>Weitere Beobachtung</b> · {detail}</p></details>\n'
weights=[('1 · Mobilität',10),('2 und 3 · Denken oder psychische Belastung',15),('4 · Selbstversorgung',40),('5 · Behandlung',20),('6 · Alltag und Kontakte',15)]
scale=''.join(f'<li><span>{name}</span><b>{n} %</b><div class="track" aria-hidden="true"><i class="c{j%3}" style="width:{n}%"></i></div></li>' for j,(name,n) in enumerate(weights))
html=read('melanie-template.html')
for k,v in dict(QUESTIONS=questions,OPTIONS=options,CHART=bars,DAYS=diary,TIMELINE=timeline,WEIGHT=scale,
 COVER=image(0,'Melanie liegt wach im Bett. Ihre Mutter hört ihr zu.'),
 DRINK=image(1,'Melanie greift nach dem Glas neben ihrem Frühstück und dem geschlossenen Skizzenbuch.'),
 WASH=image(2,'Die Mutter reicht Melanie am Bett einen Waschlappen.'),
 PHONE=image(3,'Melanies Mutter telefoniert mit der Praxis, während Melanie im Bett ruht.')).items():
 html=html.replace('__'+k+'__',v)
for name in ['melanie.js','melanie.css','app-usability.js','app-usability.css','care-visuals.js']:
 html=html.replace(f'"./{name}"',f'"./{name}?v={version(name)}"')
for name in ['melanie.js','melanie.css','assets/melanie.webp']:
 shutil.copy2(R/name,R/'dist'/name)
(R/'melanie.html').write_text(html,encoding='utf-8')
(R/'dist/melanie.html').write_text(html,encoding='utf-8')
