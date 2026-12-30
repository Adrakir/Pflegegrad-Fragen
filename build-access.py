"""Build a public-only content index and a versioned offline shell."""
import json,re,subprocess,hashlib,shutil
from pathlib import Path
from html.parser import HTMLParser
from html import unescape
from PIL import Image
ROOT=Path(__file__).parent
class Node:
 def __init__(self,tag='',attrs=()): self.tag=tag;self.attrs=dict(attrs);self.children=[]
 def all(self,tag=None):
  for n in self.children:
   if isinstance(n,Node):
    if tag is None or n.tag==tag: yield n
    yield from n.all(tag)
 def text(self):
  if 'data-private' in self.attrs:return ''
  if self.tag in {'svg','script','style','form','input','textarea','select','button','nav','footer','noscript'}: return ''
  return ' '.join(n.text() if isinstance(n,Node) else n for n in self.children)
class Parse(HTMLParser):
 def __init__(self,text):
  super().__init__(convert_charrefs=True);self.root=Node('root');self.stack=[self.root];self.feed(text)
 def handle_starttag(self,t,a):
  n=Node(t,a);self.stack[-1].children.append(n)
  if t not in {'area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'}:self.stack.append(n)
 def handle_startendtag(self,t,a):self.stack[-1].children.append(Node(t,a))
 def handle_endtag(self,t):
  for i in range(len(self.stack)-1,0,-1):
   if self.stack[i].tag==t:self.stack=self.stack[:i];break
 def handle_data(self,d):self.stack[-1].children.append(d)
def clean(s):return re.sub(r'\s+',' ',s).strip()
def plaintext(html):return clean(Parse(html).root.text())
def node_json(code):return json.loads(subprocess.check_output(['node','-e',code],cwd=ROOT,text=True))
records=[]
def add(id,title,text,url,group,tags=''):
 records.append(dict(id=id,title=title,text=clean(text),url=url,group=group,tags=tags))
for page,group in [('index.html','Pflegewissen'),('abrechnung.html','Abrechnung'),('gdb.html','GdB'),('kinderfall.html','Fallbeispiel Kinder'),('pflegezentrum.html','Pflegezentrum'),('pflegewerkstatt.html','Pflegewerkstatt'),('pflegecampus.html','Pflegecampus'),('pflegeakademie.html','Pflegeakademie')]:
 tree=Parse((ROOT/page).read_text()).root
 for n in tree.all('section'):
  id=n.attrs.get('id');heads=list(n.all('h2'))
  if not id or not heads or id in {'faq','quellen'}:continue
  add(page+'-'+id,clean(heads[0].text()),n.text(),('./' if page=='index.html' else './'+page)+'#'+id,group,'')
for c in json.loads((ROOT/'plan-data.json').read_text()):
 add('plan-'+c['id'],'Pflegeplanung: '+c['title'],' '.join([c['scene'],c['voice'],c['goal'],c['followup'],c['revised']]),'./pflegeakademie.html#pflegeplanungssimulator','Pflegeakademie','Pflegeprozess Ressourcen Pflegebedarf Pflegeziel Maßnahmen Evaluation '+c['tag'])
gdb=json.loads((ROOT/'gdb-data.json').read_text())
for row in gdb['comparisons']:add('gdb-compare-'+row['id'],'GdB und Pflegegrad: '+row['title'],' '.join([row['scene'],row['gdb'],row['care']]),'./gdb.html#gdb-vergleich-'+row['id'],'GdB')
for row in gdb['overlaps']:add('gdb-overlap-'+row['id'],'Gesamt-GdB: '+row['title'],row['explanation'],'./gdb.html#gdb-zusammenspiel-'+row['id'],'GdB')
for row in gdb['cases']:add('gdb-case-'+row['id'],'GdB-Beispiel: '+row['title'],' '.join([row['person'],row['situation'],'Zu allgemein: '+row['vague'],'Konkretes erfundenes Beispiel: '+row['concrete'],*row['evidence'],row['lesson']]),'./gdb.html#gdb-fall-'+row['id'],'GdB')
for row in gdb['marks']:add('gdb-mark-'+row['id'],'Merkzeichen '+row['id']+': '+row['title'],row['text']+' '+row['next'],'./gdb.html#gdb-merkzeichen-'+row['id'],'GdB')
for i,row in enumerate(gdb['faqs'],1):add('gdb-faq-'+str(i),row[0],row[1],'./gdb.html#gdb-faq-'+str(i),'GdB')
workspace=Parse((ROOT/'meine-vorbereitung.html').read_text()).root
public_guide=next(n for n in workspace.all('section') if n.attrs.get('id')=='workspace-guide')
add('workspace-guide','Meine Vorbereitung: Aufgaben und Unterlagen',public_guide.text(),'./meine-vorbereitung.html#workspace-guide','Vorbereitung')
for section_id,title,tags in [
 ('workspace-today','Mein Pflegebegleiter: Aufgaben und Unterlagen','Aufgaben Termine Fristen Tagesübersicht Pflegebegleiter'),
 ('cover-plan','Vertretungs- und Notfallplan bei Ausfall der Pflegeperson','Vertretung Notfall Ausfall Angehörige Übergabe Ersatzpflege')]:
 node=next(n for n in workspace.all('section') if n.attrs.get('id')==section_id)
 add(section_id,title,node.text(),'./meine-vorbereitung.html#'+section_id,'Vorbereitung',tags)

for i,n in enumerate((n for n in Parse((ROOT/'faq.html.inc').read_text()).root.all('details')),1):
 title=next(n.all('summary')).text();add('faq-'+str(i),title,n.text(),'./#faq-q-'+str(i),'FAQ')
# The simulation is entirely authored public content. Session choices never enter the index.
training=json.loads((ROOT/'interview-training-data.json').read_text())
add('interview-training','Begutachtungsgespräch mit Rückfragen üben','Drei fiktive Fälle: '+', '.join(c['name'] for c in training)+'. Vier Situationen pro Fall, unterschiedliche Rückfragen und Einordnungen je nach ausgewählter Antwort. Keine Pflegegradberechnung und keine tatsächlichen Angaben.','./fallbeispiel.html#gespraechstraining','Vorbereitung','Gutachten Gespräch Rückfragen Autismus Depression Mobilität')
for c in training:
 add('interview-'+c['id'],'Gesprächsübung · '+c['name'],c['intro']+' '+ ' '.join(s['topic']+' '+s['fact']+' '+s['question'] for s in c['steps']),'./fallbeispiel.html#gespraechstraining','Vorbereitung','Fiktive Begutachtung Rückfragen')
questions=json.loads((ROOT/'questions.json').read_text())
for i,q in enumerate(questions,1): add('question-'+str(i),q['q'],'Fiktive Beispielantwort. '+q['a'],'./fallbeispiel.html?frage='+str(i)+'#q-'+str(i),'Fallbeispiel',q['c'])
# Reuse the five published service descriptions verbatim; no eligibility calculation.
services=node_json("const fs=require('fs'),vm=require('vm');const s=fs.readFileSync('abrechnung.js','utf8');const a=s.indexOf('const SERVICES=')+15,b=s.indexOf('\\n};\\nfunction renderService',a)+2;process.stdout.write(JSON.stringify(vm.runInNewContext('('+s.slice(a,b)+')',{}, {timeout:1000}))); ")
for id,s in services.items():
 add('service-'+id,s['title']+' abrechnen',' '.join([s['budget'],s['body'],*s['steps'],s['special'],s['extra'],s['deadline'],s['caseTitle'],s['example'],s['equation'],s['rest']]),'./abrechnung.html?leistung='+id+'#leistungen','Leistung',s['title']+' Belege Formular Rechnung Kosten')
for c in json.loads((ROOT/'online-applications.json').read_text())['insurers']:
 add('online-'+c['id'],c['name']+': Online-Anträge',c['info']+' '+' '.join(l['label']+' '+l['note'] for l in c['links']),'./abrechnung.html#online-'+c['id'],'Pflegekasse','Antrag Pflegekasse Versicherung Abrechnung Formular')
extras=node_json("const X=require('./care-explain.js'),L=require('./care-learning.js');process.stdout.write(JSON.stringify([['calendar',X.reliefCalendar()],['timeline',X.vpTimeline()],['week',X.weekExample()],['compare',X.answerComparison()],['roles',X.rolePicture()],['diary',L.diaryExample()],['invoice',L.invoiceExample()],['notice',L.noticeExample()],['neighbour',L.neighbourCheck()]]));")
extra_info={'calendar':('Entlastungsbetrag im Guthabenkalender','./abrechnung.html#guthabenkalender'),'timeline':('Verhinderungsdauer und Hilfseinsatz','./abrechnung.html#zeitstrahlen'),'week':('Schwankende Tagesform dokumentieren','./pflegegradrechner.html#vorbereitung'),'compare':('Antworten konkret beschreiben','./fallbeispiel.html#antwortbeispiele'),'roles':('Antrag selbst stellen oder vertreten','./#antragsrollen'),'diary':('Pflegetagebuch mit ausgefülltem Beispiel','./pflegegradrechner.html#vorbereitung'),'invoice':('Musterrechnung verstehen','./abrechnung.html#weg'),'notice':('Pflegebescheid verstehen','./#hoeherstufung'),'neighbour':('Nachbarschaftshilfe in Niedersachsen','./abrechnung.html#nachbarschaft')}
for id,html in extras:
 title,url=extra_info[id];add('example-'+id,title,plaintext(html),url,'Beispiel','Nachbar hilft Nachbarschaftshilfe' if id=='neighbour' else '')
for module in json.loads((ROOT/'calculator-data.json').read_text())['modules']:
 for item in module['items']:
  add('criterion-'+item['id'],'Rechner: '+item['label'],item['hint']+' Fiktive Beispiele: '+' '.join(x['text'] for x in item.get('examples',[])),'./pflegegradrechner.html?kriterium='+item['id']+'#rechner','Rechner',module['title'])
add('calculator','Pflegegradrechner','Unverbindliche Selbsteinschätzung für Erwachsene mit 64 Kriterien in sechs Modulen. Offene Einzelkriterien direkt prüfen, einzelne Antworten zurücksetzen, Unsicherheiten markieren. Bewertungsjahr, erneute Prüfung der Dauer und Bestandsschutz sichtbar. Persönliche Angaben nur auf Wunsch im Browser speichern. Es wird kein Pflegegrad festgestellt.','./pflegegradrechner.html','Rechner','Punkte berechnen Pflegegrad Test')
add('planner','Abrechnung vorbereiten','Leistungsjahr 2026 oder 2027, Leistung, Pflegegrad, Übergangsanspruch, Pflegekasse und Zahlungsweg wählen. Individuelle Checkliste mit Belegen, Budget, passendem PDF-Muster oder aktuellem Kassenbogen und offiziellen Einreichungswegen. Auch ambulante pflegerische Akuthilfe 2027. Häkchen bleiben in der geöffneten Seite erhalten. Keine Erstattungszusage.','./abrechnung.html#abrechnung-plan','Abrechnung','Checkliste Antrag Belege Formulare')
# Deep links open the original public examples and provider cards.
for n in Parse((ROOT/'abrechnung.html').read_text()).root.all():
 id=n.attrs.get('id','')
 if not (id.startswith('haus-fall-') or id.startswith('firma-') or id.startswith('bildfall-')):continue
 head=next(n.all('summary' if id.startswith('haus-fall-') else 'h3'))
 add('local-'+id,clean(head.text()),n.text(),'./abrechnung.html#'+id,'Firmen vor Ort' if id.startswith('firma-') else 'Beispiel',{'waesche':'Wäscherei Textilreinigung Wäsche Abholservice','essen':'Essen auf Rädern Menüservice Mahlzeiten Lieferung','fahrt':'Fahrdienst Taxi Krankenfahrt','fenster':'Fenster Reinigung','garten':'Gartenpflege'}.get(n.attrs.get('data-provider-type'),''))
# Only the authored, public examples enter the search and speech index.
melanie=Parse((ROOT/'melanie.html').read_text()).root
for n in melanie.all('section'):
 id=n.attrs['id']
 title=clean(next(n.all('h2')).text())
 body=next(n.all('p')).text() if id in ('melanie-fragen','melanie-woche') else n.text()
 add(id,'Melanie · '+title,body,'./melanie.html#'+id,'Melanie','Depression Fatigue')
for n in melanie.all('details'):
 if n.attrs.get('id')=='melanie-kurz':
  add('melanie-kurz','Melanie · 14 Tage in Stichpunkten',n.text(),'./melanie.html#melanie-kurz','Melanie','Pflegetagebuch Kurzfassung Stichpunkte')
 if n.attrs.get('class')=='day':
  add(n.attrs['id'],'Melanie · '+clean(next(n.all('summary')).text()),n.text(),'./melanie.html#'+n.attrs['id'],'Melanie','Pflegetagebuch Beispiel')
 if n.attrs.get('class')!='mq':continue
 id=n.attrs['id']
 add(id,'Melanie · '+clean(next(n.all('summary')).text()),'Fiktive Antwort. '+next(n.all('p')).text(),'./melanie.html#'+id,'Melanie')
add('system-jahre','Systemintegrator · Jahresvergleich','Übung zur Selbstversorgung mit den Regeln für 2026 und 2027.','./fallbeispiel.html#system-jahre','Jahresvergleich')
# Public future plan: no entries or state from the personal checklist.
future=Parse((ROOT/'melanie-zukunft.html').read_text()).root
for n in future.all('section'):
 id=n.attrs.get('id')
 if id not in {'erste-schritte','frauen','arbeit','zukunftskompass'}:continue
 title=clean(next(n.all('h2')).text())
 add('future-'+id,'Melanie · '+title,n.text(),'./melanie-zukunft.html#'+id,'Melanie · Zukunft','Autismus Frauen Teilhabe Beruf')
for n in future.all('article'):
 id=n.attrs.get('id','')
 if not id.startswith('kontakt-'):continue
 add('future-'+id,clean(next(n.all('h3')).text()),n.text(),'./melanie-zukunft.html#'+id,'Melanie · Zukunft','Autismus '+n.attrs.get('data-category','')+' '+n.attrs.get('data-target',''))
for n in future.all('details'):
 id=n.attrs.get('id','')
 if not id.startswith('kapitel-'):continue
 add('future-'+id,'Melanie · '+clean(next(n.all('summary')).text()),n.text(),'./melanie-zukunft.html#'+id,'Melanie · Zukunft','Autismus Frauen Teilhabe Beruf')
# Fictional public practice: individual search/reader records, not interactive state.
for key,page,group in [('future','melanie-zukunft.html','Melanie · Zukunft'),('campus','pflegecampus.html','Pflegecampus')]:
 d=json.loads((ROOT/'decision-paths-data.json').read_text())[key]
 for c in d['cases']:
  text=' '.join([c['scene'],c['voice'],c['prompt'],*(' '.join([x['title'],x['feedback'],x['support'],x['next']]) for x in c['choices'])])
  add(key+'-decision-'+c['id'],('Melanie · ' if key=='future' else 'Pflegepraxis · ')+c['title'],text,'./'+page+'#'+d['id']+'-'+c['id'],group,'Fiktive Lernübung Entscheidungen Alltag Beruf Selbstbestimmung Kommunikation')
release={'version':'2026.12.30.7','date':'30.12.2026','changes':[
{'title':'Melanies Möglichkeiten und Praxisentscheidungen','items':['Fünf fiktive Alltagssituationen im Zukunftskompass mit 15 frei vergleichbaren Wegen, Möglichkeiten zur Entlastung und selbstgewählten nächsten Schritten. Kein Leistungsdruck, keine Einstufung, kein vorgegebener Zeitplan.','Fünf fiktive Lernfälle im Pflegecampus für Beobachtung, Übergabe, Selbstbestimmung, Kommunikation und Reflexion. 15 Rückmeldungen mit fachlicher Einordnung, Gesprächsbeispiel und Beobachtungsauftrag.','Bebilderte Lernfälle, responsive Wirkungsdiagramme, Bearbeitungsübersicht, Wechsel und Rücksetzen ohne Speicherung; individuelle Such-, Vorlese- und Offline-Ziele.']},

{'title':'Freiwillige Lesehilfen und öffentlicher Textdruck','items':['Weniger Bewegung und großzügigerer Zeilenabstand lassen sich unabhängig voneinander für die aktuelle Seite aktivieren. Nur auf Wunsch werden die beiden Darstellungsoptionen gemerkt; vorhandene Schrift-, Kontrast- und Dunkelmoduseinstellungen bleiben unabhängig.','Aus der Vorleseansicht kann der gewählte öffentliche Lesetext mit Überschrift, Fundstelle und lesbarer Schwarz-Weiß-Druckgestaltung einzeln gedruckt oder als PDF gespeichert werden. Persönliche Einträge werden nicht übernommen.']},
{'title':'Smartphone-Navigation und Gesprächstraining','items':['Auf kleinen Bildschirmen wird die vorhandene Bereichsliste auf Wunsch geöffnet; die feste Hauptnavigation und alle bisherigen Links bleiben erhalten. Ohne JavaScript bleibt die ursprüngliche Navigation sichtbar.','Drei fiktive Gesprächsfälle mit 12 Situationen und 36 unterschiedlichen Rückfragen samt Einordnung. Bearbeitungsstände pro Fall bleiben in der Sitzung erhalten, persönliche Antworten und Rechner werden nicht verändert.']},
{'title':'Mein Pflegebegleiter und Vertretungsplan','items':['Tagesübersicht mit offenen Aufgaben nach eingetragenem Datum, fehlenden Unterlagen und den nächsten drei datierten Aufgaben. Direkte Filter ohne doppelte Einträge oder Änderung gespeicherter Aufgaben.','Eigenständiger Vertretungsplan mit Kontaktwegen, Aufgaben, Übergabe, Wünschen und vier Abstimmungen. Separater Ausdruck und Textdatei, freiwillige Gerätespeicherung und verschlüsselte Sicherung. Keine Anfragen oder Übertragung.','Die beiden neuen öffentlichen Bereiche sind in der appweiten Suche und optional offline verfügbar.']},
{'title':'Direkteinstieg, Suchwege und Datensicherung','items':['Die sieben Startaufgaben stehen jetzt unmittelbar nach der Einführung. Alle bisherigen Hinweise, Bilder und Sprungziele bleiben erhalten.','Typische Suchanfragen führen zuerst zu passenden bestehenden Kapiteln; bisherige Treffer und Bereichsfilter bleiben verfügbar.','Ein verkleinertes transparentes Logo spart Übertragungsdaten. Der freiwillig gespeicherte Melanie-Hilfeplan kann zusätzlich in die verschlüsselte bereichsübergreifende Sicherung aufgenommen werden.']},
{'title':'Vom Beratungsgespräch zum Arbeitsplan','items':['27 konkrete Organisationsaufgaben in neun Themen, frei wählbare Priorität, Fortschrittsanzeige und freiwilliger eigener nächster Schritt. Nur ausgewählte Themen erscheinen im Arbeitsplan; vor dem Wechsel eines Lernbeispiels oder Zurücksetzen wird bei eigenen Eingaben nachgefragt.','Arbeitsplan separat kopieren, als Textdatei speichern oder drucken; kein automatisches Speichern und keine Übertragung. Die bestehende Gesprächsliste bleibt unverändert.']},
{'title':'Bedarfsorientierter Beratungswegweiser','items':['Neun Themen nach Alltag und Hilfebedarf statt Diagnose auswählen; Antragssituation und Leistungszeitraum werden bei den Rückfragen berücksichtigt. Vier fiktive Beispiele, direkte Sprungziele und eine freiwillige Gesprächsliste zum Speichern oder Kopieren.','Melanies Zukunftsseite in die allgemeine Prüfung von lokalen Sprungzielen und öffentlichen Quellen aufgenommen.']},
{'title': 'Kontakt-Übersicht und schneller Einstieg', 'items': ['Freiwilliger Kontaktstand pro ausgewähltem Angebot: selbst vorbereitet, angefragt, Antwort erhalten, Termin vereinbart oder derzeit nicht passend. Angaben erscheinen im persönlichen Text- und Druckplan, nie in öffentlicher Suche oder Vorlesen.', 'Vier unverbindliche Einstiege in den Zukunftsweg, mit direkten Links zu bereits recherchierten Kontaktprofilen.', 'Suche in allen App-Bereichen: Seitenwechsel oben und unten, auch mit Tastatur und bei kleinen Bildschirmen.']},
{'title':'Hilfeplan sicher übertragen','items':['Melanies persönlicher Hilfeplan kann als JSON gesichert und mit einer prüfbaren Vorschau wiederhergestellt werden. Häkchen, Kontakt-Auswahl, Kontaktstand und Notizen bleiben erhalten; die Gerätespeicherung ist weiterhin freiwillig.','Das Leeren der Kontakt-Auswahl verlangt eine Bestätigung und lässt übrige Aufgaben und Notizen unberührt.']},
{'title': 'Kontaktplanung und Suche ohne abgeschnittene Treffer', 'items': ['Persönliche Kontakt-Auswahl, vorbereitete Textanfragen und Kapitelsuche für Melanies Zukunftsweg; keine Kontaktaufnahme oder Speicherung ohne Nutzerentscheidung.', 'Appweite Suche nach Bereichen mit vollständiger Trefferliste in Seiten zu 35 Ergebnissen; bessere Fokusführung beim Öffnen eines Treffers und Rückkehr zum Rechner.', 'Offizielle EUTB-Information und § 49 Abs. 2 SGB IX für die berufliche Orientierung ergänzt.']},
{'title': 'Melanie: Zukunft, Frauenangebote und erster Arbeitsmarkt', 'items': ['Eigenständiger bebilderter Zukunftsbereich ab 18: 42 recherchierte Kontakte mit Such- und Kombifiltern, 31 Kapitel und 89 Quellen.', 'Freiwilliger persönlicher Hilfeplan: lokale Speicherung nur auf Wunsch, Text-Export, Druck und gezieltes Löschen. Keine persönlichen Angaben in Suche oder Vorlesen.', '40-seitige PDF und vier Symbolbilder auch im optionalen öffentlichen Offline-Paket. Bisheriges Pflegegrad-Fallbeispiel bleibt erhalten.']},
{'title': 'Pflegegradrechner: Rückfragen, offene Antworten und Bestandsschutz', 'items': ['Offene Einzelkriterien direkt aus der Auswertung öffnen. Einzelantworten ohne Verlust anderer Angaben zurücksetzen und unsichere Angaben weiterhin markieren.', 'Bei einem Wechsel der Bewertungsregeln zur Dauer erneut bestätigen; bisherige Angabe bleibt erhalten, auch in Sicherungen.', 'Niedrigere rechnerische Zuordnung bei zuvor anerkanntem Grad wird im Erwachsenenrechner und Fall Leon unmittelbar erklärt. Keine Empfehlung zur Herabstufung.', 'Bewertungsjahr und Leistungsjahr klar trennen; Links für 2026 und 2027.']},
{'title': 'Abrechnungsassistent und Nachbarschaftshilfe', 'items': ['Leistungsjahr 2026 oder 2027 ausdrücklich auswählen; Belegliste berücksichtigt Pflegegrad, Übergangsanspruch, Leistungsart und Zahlungsweg.', 'Ambulante pflegerische Akuthilfe als eigener Weg für 2027; bisherige PDF-Bögen sind als Muster gekennzeichnet. Bei ungeklärtem Anspruch zuerst beraten lassen.', 'Checklisten und Häkchen bleiben je Auswahl auf der geöffneten Seite erhalten, veraltete Ergebnisse werden ausgeblendet. Fortschrittsanzeige und geschütztes Zurücksetzen.', 'Nachbarschaftshilfe: Mindestlohn 2027, Übergang der Anerkennung, Umwandlungsanspruch und Anzeige einer Abtretung präzisiert.']},
{'title': 'Leistungsbudgets und Abrechnung 2027', 'items': ['Quartalswechsel behält die vier getrennten Entlastungsbeträge auf der Seite. Kein Übertrag in ein neues Quartal.', 'Neue Rechnungsvorschau trennt Teilgrenze, Jahresbetrag und Quartalsbetrag, ohne die bereits genutzten Beträge zu verändern.', 'Pflegegrad 1: ungeklärter Übergangsanspruch sichtbar; Abrechnungsrechner weisen ungedeckte Kosten aus und lehnen leere oder ungenaue Eingaben ab.', 'Altguthaben und bisherige Übertragsregel klar von den neuen Quartalsansprüchen getrennt. PDF-Abrechnungsbögen als Muster mit Stand 2026 gekennzeichnet.']},
{"title":"Pflegetagebuch und Datensicherheit","items":["Melanie: korrigiertes 17-seitiges PDF mit 97 Beobachtungen und neue Kurzfassung auf zwei Seiten, mit automatischem Abgleich.","Eigene Einträge: kompakter, chronologischer Ausdruck mit allen Angaben und aktiven Filtern.","Entwürfe und nicht lesbare alte Gerätesicherungen bleiben bis zur bewussten Entscheidung erhalten. Eingabeprüfung und Pflichtfeld-Hinweise verbessert."]},
{"title":"Pflegebedarf verständlich bewerten","items":["Leon-Rechner: Sondenernährung richtig beschriftet, Häufigkeiten erklärt, unsichere Angaben und eigene Änderungen geschützt.","Essen, Trinken, Toilette und depressive Antriebslosigkeit: präzisere Kriterien und Beispiele in allen drei Rechnern.","Melanie: Beobachtungen zu Trinken und Angst mit Kriterien verknüpft, fünf Gesprächsübungen, widerspruchsfreier Tagesverlauf und klare Trennung von Rechenübung und tatsächlichem Bedarf.","Allgemeiner Einstieg: Pflegebedürftigkeit auch bei erhaltener körperlicher Selbstständigkeit verständlich erläutert."]},
{"title":"Pflegeakademie: Verständlichkeit und Bedienung","items":["33 Prüfungsfragen mit gemischter Reihenfolge, Antwortbestätigung, Zurück-Funktion und ausführlicher Auswertung; 18 Fragen überarbeitet.","Anatomieatlas: drei Markierungen korrigiert, Zufallsreihenfolge und eindeutige Rückmeldung; Quellen präzisiert.","Entscheidungs- und Dokumentationslabor erhalten den Bearbeitungsstand beim Fallwechsel. Abfragen schützen Lernentwürfe vor versehentlichem Verlust.","Therapiefalldruck mit begründeten Musterentscheidungen, besser lesbare Lernkontrollen und kontrollierte Animationen."]},
{'title':'Qualitätsprüfung und Fehlerkorrekturen','items':['Kinderrechner: Punktwerte der Sondenernährung korrigiert, Schutz vor versehentlichem Löschen und Wechsel der Sicherungsdatei.','Pflegewissen: Jahr im Link, vollständige Punkteskala, verständliche Startwege, Betragsprüfung und bessere Lesbarkeit im Dunkelmodus.','Melanie: korrigierte Nachtbeobachtungen und 14 Tage in kurzen druckbaren Stichpunkten.']},
{'title':'Pflegegrade 2026 und 2027','items':['Stichtag und Besitzstand prüfen, Module in den Rechnern vergleichen und Restbudgets für 2027 berechnen.']},
{'title':'Melanie, 19 Jahre','items':['Ausgefülltes Pflegetagebuch mit 97 Beobachtungen, 14 Tagesverläufen und PDF. Die 100 Fragen und die Rechenübung greifen die Musterwochen auf.']},
{'title':'Pflegeplanungssimulator','items':['Vier bebilderte fiktive Fälle mit 20 Entscheidungen, Ziel-Ist-Vergleich, Musterplanung, Reflexion und Druck.']},
{'title':'Dokumentations- und Übergabelabor','items':['Vier fiktive Dokumentationsfälle, 20 Zuordnungen mit Begründungen, vier SBAR-Muster und druckbare Übungen.']},
{'title':'Therapeutisches Verlaufsstudio','items':['Drei fiktive vierwöchige Verläufe, 60 Beobachtungsgelegenheiten, interaktive Wochenvergleiche und druckbare Fallakten.']},
{'title':'Entscheidungslabor','items':['Vier fiktive Lernfälle mit tatsächlich unterschiedlichen Folgebegegnungen, Entscheidungsprotokoll und Reflexion.']},
{'title':'Rollenwegweiser','items':['Acht Perspektiven mit je vier direkt verlinkten Schritten, freiwillige lokale Lernmarkierungen ohne dauerhafte Speicherung.']},
{'title':'Anatomieatlas und Prüfungslabor','items':['21 positionsbezogene Lernmarkierungen mit Zuordnungsspiel; sechs offene Übungsprüfungen mit Musterantworten, 60 Lernpunkten und Druckbögen.']},
{'title':'Therapiewerkstatt','items':['Drei bebilderte Therapiebereiche; fünf komplexe Fallverläufe mit 15 Entscheidungen, Musterpflegeplänen und Kommunikationstafel.','Interaktive Anatomie-Lernbegriffe für sechs Organsysteme.']},
{'title':'Pflegeakademie','items':['Sechs bebilderte Anatomie-Lernmodule, 33 Unterrichtseinheiten, 33 Prüfungsfragen mit Lösungen, drei offene Prüfungsfälle und Kompetenzraster.','Gemeinsamer Dunkelmodus mit gespeicherter Darstellungsvorliebe.']},
{'title':'Pflegecampus','items':['Acht rollenbezogene Bereiche mit Beratungsbegleiter, Pflegeplanung, Therapie-Zielbogen, Lernpfad mit 33 Aufgaben und 11 Prüfungsfragen, Unterrichtsplanung, Pflegekalender und persönlicher Wunschansicht.','Drei neue fiktive Fallverläufe, zehn Praxisstationen, Campusstand optional lokal speichern und verschlüsselt sichern.']},
{'title':'Pflegewerkstatt','items':['Altersbezogener Kinderrechner einschließlich Säuglingsregel, fünf weitere fiktive Fallakten mit 35 Tagebucheinträgen, elf Lernfelder und fünf Kompetenzstationen.','Verschlüsselte, ausdrücklich gewählte Sicherung vier lokal gespeicherter Bereiche.']},
{'title':'Weidenherz-Pflegezentrum','items':['Zehn rollenbezogene Lern- und Arbeitsbereiche, zehn fiktive Fälle, 40 Ablaufschritte und 20 Übungen mit Musterbegründungen.','Neun ausfüllbare Lernarbeitsblätter, Budgetrest-Rechner, zentrale PDF-Dokumentenbibliothek, lokale Druck-Checkliste und reizarmer Modus. Bestehende Werkzeuge bleiben erreichbar.','Leon: 14-Tage-Tagebuch, Gesamtakte mit 58 Seiten, 64 Kriterien und Kinderrechner 11–17. Für jüngere Kinder die separate Pflegewerkstatt verwenden.']},
{'title':'Pflegegrad bei Kindern','items':['Neues ausführliches fiktives Fallbeispiel mit Tagesablauf, sechs Modulen, Tagebuch, Antrag und Checkliste.','Separates fiktives Pflegegrad-3-Rechenmodell mit Einzelpunkten und Gewichtung. In Suche, Vorlesen und Offline-Lesen eingebunden. Der Erwachsenen-Rechner bleibt unverändert.']},
{'title':'Alltagshilfe mit Bildern','items':['Sechs bebilderte erfundene Fälle zu Haushalt, Wäsche, Pflanzenpflege, Betreuung, Spaziergang und Einkauf.','Bilder vergrößern; konkrete Hilfe, Rechenweg und Leistungsgrenzen aufklappen.','Alle Fälle auch in der öffentlichen Suche und Vorlesefunktion sowie mit ihren Bildern offline verfügbar.']},
{'title':'Wäsche, Essen und Firmenanfrage','items':['14 konkrete Firmen in fünf Dienstleistungsbereichen; zusätzliche Wäschereien und Mahlzeitenlieferanten für beide Städte.','Zwei weitere erfundene Beispiele: Wäschehilfe und Mahlzeitenlieferung verständlich unterscheiden.','Bildanleitung vor dem Auftrag, Fragen für das erste Gespräch und zurücksetzbare Firmenfilter.']},
{'title':'Fenster, Garten und Fahrdienste','items':['Eigener Bereich mit niedersächsischen Leistungsgrenzen und acht erfundenen Beispielen.','Fahrdienst, Begleitung und verordnete Krankenfahrt getrennt erklärt.','Zehn konkrete Firmen in Hannover und Osnabrück mit Kontakt, Quellen und getrennten Abrechnungshinweisen.']},
{'title':'GdB und eigene Vorbereitung','items':['Neuer GdB-Leitfaden für Niedersachsen mit Bildern, startbaren Abläufen, vier erfundenen Fallbeispielen und acht Merkzeichen.','Eigene Aufgaben, selbst eingetragene Termine und Unterlagenübersicht; Speicherung nur auf Wunsch.','Übersicht drucken sowie Sicherungen prüfen und wieder laden.','Stimme und Lesetempo auf Wunsch über Seitenwechsel hinweg merken.','Öffentliches Quellenverzeichnis und automatisierte Qualitäts- und Linkprüfungen.']},
{'title':'Vorlesen verbessert','items':['Zusammenhängende Sätze statt Trennung mitten im Satz.','Deutsche Gerätestimmen bevorzugt, Stimmenprobe mit erhaltener Lesestelle.','Pause und Fortsetzen, sichtbare Lesepassage und Vor-/Zurückspringen.','Stimme und Tempo ändern, ohne den ganzen Abschnitt neu beginnen zu müssen.']},
{'title':'Schneller zum passenden Inhalt','items':['Appweite Suche in Erklärungen, FAQ, 100 fiktiven Fragen und Kassenanträgen.','Feste Navigation für die vier Hauptbereiche auf schmalen Bildschirmen.','Abrechnungsvorbereitung mit Belegliste, PDF-Bogen und Einreichungsweg.']},
{'title':'Lesen und Hören','items':['Vorlesen öffentlicher Abschnitte mit Stimmenprobe, Geschwindigkeit, Pause und Stopp.','Eigene Antworten und Tagebucheinträge werden nicht für Suche oder Vorlesen verwendet.']},
{'title':'Offline und Zugänglichkeit','items':['Optionales Offline-Lesen öffentlicher Inhalte und PDF-Bögen.','Installationshilfe für den Startbildschirm.','Verbesserte Fokusführung, Formularbeschriftungen und Tastaturbedienung.']},
{'title':'Bereits ergänzt','items':['Interaktive Zeitstrahlen, Guthabenkalender, Bildbeispiele und Antwortvergleiche.','Korrigierte Besuchs- und Postanschriften sowie offizielle Online-Anträge von acht Pflegekassen.']}]}
public={'release':release,'records':records,'services':{k:{'title':s['title'],'form':s['form'],'steps':s['steps']} for k,s in services.items()},'insurers':[{'id':c['onlineId'],'name':c['name']} for c in json.loads((ROOT/'billing-data.json').read_text())['contacts']]}
(ROOT/'app-public.json').write_text(json.dumps(public,ensure_ascii=False,separators=(',',':'))+'\n')
# Use the reviewed, checked-in 304px transparent PNG verbatim.
# Pillow/zlib versions may encode the same pixels differently; do not rewrite it in builds.
# If the original is changed, deliberately regenerate and review the small logo.
logo_small=ROOT/'assets/weidenherz-logo-small.png'
with Image.open(logo_small) as logo:
 assert logo.size==(304,304) and logo.mode=='RGBA', 'Expected 304px RGBA brand logo'
assert logo_small.stat().st_size<(ROOT/'assets/weidenherz-logo.png').stat().st_size/8
shutil.copy2(logo_small,ROOT/'dist/assets/weidenherz-logo-small.png')
for size in [192,512]:
 im=Image.open(ROOT/'assets/weidenherz-logo.png').convert('RGB');im.thumbnail((size-24,size-24));canvas=Image.new('RGB',(size,size),'#f7f6f1');canvas.paste(im,((size-im.width)//2,(size-im.height)//2));canvas.save(ROOT/f'assets/app-icon-{size}.png')
manifest={'id':'./','name':'Pflegegrad-Fragen · Andreas und Ricarda','short_name':'Pflegegrad','lang':'de','start_url':'./','scope':'./','display':'standalone','background_color':'#f7f6f1','theme_color':'#504260','icons':[{'src':f'./assets/app-icon-{s}.png','sizes':f'{s}x{s}','type':'image/png','purpose':'any'} for s in [192,512]]}
(ROOT/'manifest.webmanifest').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
for asset in ['care-reader.js','app-access.js','app-access.css','app-public.json','source-registry.json','manifest.webmanifest','assets/app-icon-192.png','assets/app-icon-512.png']:
 shutil.copy2(ROOT/asset,ROOT/'dist'/asset)
reader_js=hashlib.sha256((ROOT/'care-reader.js').read_bytes()).hexdigest()[:12]
js=hashlib.sha256((ROOT/'app-access.js').read_bytes()).hexdigest()[:12];css=hashlib.sha256((ROOT/'app-access.css').read_bytes()).hexdigest()[:12]
for asset in ['app-theme.css','app-theme.js']:
 shutil.copy2(ROOT/asset,ROOT/'dist'/asset)
theme_css=hashlib.sha256((ROOT/'app-theme.css').read_bytes()).hexdigest()[:12]
theme_js=hashlib.sha256((ROOT/'app-theme.js').read_bytes()).hexdigest()[:12]
for page in ['index.html','pflegewissen.html','fallbeispiel.html','pflegegradrechner.html','abrechnung.html','gdb.html','meine-vorbereitung.html','kinderfall.html','pflegezentrum.html','pflegewerkstatt.html','pflegecampus.html','pflegeakademie.html','melanie.html','melanie-zukunft.html']:
 html=(ROOT/page).read_text().replace('</head>',f'<link rel="stylesheet" href="./app-access.css?v={css}"><link rel="stylesheet" href="./app-theme.css?v={theme_css}"><link rel="manifest" href="./manifest.webmanifest"><link rel="apple-touch-icon" href="./assets/app-icon-192.png"></head>').replace('</body>',f'<script src="./care-reader.js?v={reader_js}"></script><script src="./app-access.js?v={js}"></script><script src="./app-theme.js?v={theme_js}"></script></body>')
 # Preserve original PNG as a direct URL and fallback for older browsers.
 html=re.sub(r'(<img\b[^>]*\bsrc=")\./assets/weidenherz-logo\.png(")',r'\1./assets/weidenherz-logo.png\2 srcset="./assets/weidenherz-logo-small.png"',html)
 html=html.replace('rel="icon" type="image/png" href="./assets/weidenherz-logo.png"','rel="icon" type="image/png" href="./assets/app-icon-192.png"').replace('rel="apple-touch-icon" href="./assets/weidenherz-logo.png"','rel="apple-touch-icon" href="./assets/app-icon-192.png"')
 (ROOT/page).write_text(html);(ROOT/'dist'/page).write_text(html)
# Cache only an explicit public allowlist; never cache arbitrary requests or runtime form state.
pages=['./','./index.html','./pflegewissen.html','./fallbeispiel.html','./pflegegradrechner.html','./abrechnung.html','./gdb.html','./meine-vorbereitung.html','./kinderfall.html','./pflegezentrum.html','./pflegewerkstatt.html','./pflegecampus.html','./pflegeakademie.html','./melanie.html','./melanie-zukunft.html']
assets=set(['./app-public.json','./manifest.webmanifest','./assets/app-icon-192.png','./assets/app-icon-512.png','./assets/weidenherz-logo-small.png','./assets/weidenherz-logo.png'])
for page in pages[1:]:
 for url in re.findall(r'(?:src|href)="(\./[^"#]+)"',(ROOT/page[2:]).read_text()):
  file=url.split('?',1)[0][2:]
  if (ROOT/file).is_file() and not file.endswith('.html'):assets.add(url)
for f in (ROOT/'formulare').glob('*.pdf'):assets.add('./formulare/'+f.name)
allowlist=pages+sorted(assets)
version=hashlib.sha256(''.join(url+hashlib.sha256((ROOT/('index.html' if url=='./' else url[2:].split('?')[0])).read_bytes()).hexdigest() for url in allowlist).encode()).hexdigest()[:16]
sw=(ROOT/'sw-template.js').read_text().replace('__CACHE_VERSION__',version).replace('__PRECACHE__',json.dumps(allowlist))
(ROOT/'sw.js').write_text(sw);(ROOT/'dist/sw.js').write_text(sw)
print(f'App-Komfort: {len(records)} öffentliche Such-/Vorleseinträge, Abrechnungsassistent, Navigation, {len(allowlist)} optionale Offline-Dateien.')
