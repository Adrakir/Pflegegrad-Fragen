"""Generate the question simulation adapted to the app's own case example. No personal data."""
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, white
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import simpleSplit

ROOT=Path(__file__).parent
OUT=ROOT/'formulare'; OUT.mkdir(exist_ok=True)
for regular,bold in [('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'),
 ('C:/Windows/Fonts/arial.ttf','C:/Windows/Fonts/arialbd.ttf')]:
    if Path(regular).exists():
        pdfmetrics.registerFont(TTFont('Body',regular)); pdfmetrics.registerFont(TTFont('BodyBold',bold)); break
else: raise SystemExit('Keine geeignete TTF-Schrift gefunden.')
INK=HexColor('#28222d'); PURPLE=HexColor('#504260'); MUTED=HexColor('#646862'); LINE=HexColor('#c6bfce'); LIGHT=HexColor('#eeeaf2')
W,H=595.276,841.89; MARGIN=45; WIDTH=W-2*MARGIN

def text(c,x,y,t,size=9,bold=False,color=INK):
    c.setFillColor(color); c.setFont('BodyBold' if bold else 'Body',size); c.drawString(x,y,t)

def para(c,t,y,size=9,bold=False,color=INK,width=WIDTH,x=MARGIN,leading=13):
    for ln in simpleSplit(t,'BodyBold' if bold else 'Body',size,width):
        text(c,x,y,ln,size,bold,color); y-=leading
    return y

def head(c,page,total):
    c.setFillColor(PURPLE); c.rect(0,H-80,W,80,fill=1,stroke=0)
    c.setFont('BodyBold',16); c.setFillColor(white); c.drawString(MARGIN,H-36,'Fragesimulation zur Pflegebegutachtung')
    c.setFont('Body',9); c.drawString(MARGIN,H-56,'Angepasst an das Fallbeispiel der App · 34 Jahre · Depression, Ängste, Schlaf- und Konzentrationsprobleme')
    text(c,MARGIN,30,'Pflegegrad-Fragen | Andreas und Ricarda | Fiktiver Übungsfall, keine Begutachtungsvorgabe | Stand 01.12.2026',7,color=MUTED)
    text(c,W-MARGIN-30,30,f'{page} / {total}',8,color=MUTED)
    return H-108

def qa_block(c,y,question,answer,note,page_break):
    blocks=[(question,'BodyBold',9.5,INK,13),('„'+answer+'“','Body',9,INK,13),('Worauf es ankommt: '+note,'Body',8,MUTED,11)]
    height=sum(len(simpleSplit(t,f,s,WIDTH-16))*l for t,f,s,_,l in blocks)+30
    if y-height<60: y=page_break()
    c.setFillColor(white); c.setStrokeColor(LINE); c.roundRect(MARGIN,y-height+8,WIDTH,height,6,stroke=1,fill=1)
    yy=y-14
    for t,font,size,color,leading in blocks:
        for ln in simpleSplit(t,font,size,WIDTH-16):
            c.setFillColor(color); c.setFont(font,size); c.drawString(MARGIN+8,yy,ln); yy-=leading
        yy-=4
    return y-height-4

MODULES=[
 ('Modul 1 · Mobilität (10 %)','Körperliche Fortbewegung getrennt von Antrieb und Angst betrachten.',[
  ('Können Sie sich in der Wohnung bewegen, aufstehen und Treppen steigen?',
   'Ja. Ich kann allein gehen, Treppen steigen und mich in der Wohnung frei bewegen. Körperliche Hilfe brauche ich dafür nicht.',
   'Erhaltene Fähigkeiten gehören ebenfalls ins Gesamtbild. Aus einer Diagnose dürfen keine Einschränkungen erfunden werden.')]),
 ('Modul 2 · Kognitive und kommunikative Fähigkeiten (mit Modul 3: 15 %)','Nur der höhere gewichtete Wert aus Modul 2 oder 3 zählt.',[
  ('Wissen Sie, welcher Tag heute ist, und finden Sie sich zurecht?',
   'Ja. Ich weiß, welcher Tag und welche Tageszeit gerade sind, und finde mich in meiner Wohnung und an vertrauten Orten allein zurecht.',
   'Orientierung ist hier erhalten; sie getrennt von Antriebs- und Angstproblemen beschreiben.'),
  ('Können Sie mehrschrittige Aufgaben planen und durchhalten?',
   'Ich verliere bei Aufgaben den Faden. Eine kleine Haushaltsaufgabe gelingt manchmal zehn bis fünfzehn Minuten. Wichtige Briefe und längere Planungen gehen nur, wenn meine Partnerin die Schritte mit mir aufteilt.',
   'Konzentrations- und Gedächtnisprobleme an konkreten Aufgaben zeigen: Welche Aufgabe, welche Hilfe, wie oft?'),
  ('Können Sie Entscheidungen im Alltag treffen?',
   'Bei vertrauten Dingen ja. Bei Behörden- und Geldangelegenheiten schiebe ich Entscheidungen auf, bis meine Partnerin sie mit mir ordnet.',
   'Alltagsentscheidungen und schwierige Angelegenheiten getrennt beschreiben.')]),
 ('Modul 3 · Verhaltensweisen und psychische Problemlagen','Gezählt wird, wie häufig aktive persönliche Hilfe notwendig ist: selten – mehrmals wöchentlich – täglich.',[
  ('Wie wirkt sich die Antriebslosigkeit bei depressiver Stimmung aus?',
   'Ich bin morgens oft lange wach, ohne aufzustehen. Meine Partnerin spricht mich an, erinnert an den ersten Schritt und fragt später nach. An schweren Tagen braucht es mehrere Anläufe. Diese Hilfe ist inzwischen täglich nötig.',
   'Die Häufigkeit der notwendigen aktiven Hilfe zählt – „täglich“ klar benennen, nicht nur die Stimmung beschreiben.'),
  ('Wie häufig brauchen Sie wegen Ängsten aktive Unterstützung?',
   'An ungefähr vier bis fünf Tagen in einer typischen Woche. Besonders vor Behördenkontakten, Arztgesprächen und Treffen mit mehreren Menschen spricht meine Partnerin ruhig mit mir und hilft, die Situation zu ordnen. Manchmal beginnt die Anspannung schon am Vortag.',
   'Mehrmals wöchentlich, aber nicht täglich – diese Abstufung ist für die Bewertung wichtig.'),
  ('Gibt es nächtliche Unruhe, bei der jemand helfen muss?',
   'In ungefähr zwei Nächten pro Woche werde ich so unruhig oder ängstlich, dass ich allein nicht zur Ruhe finde. Meine Partnerin spricht dann zehn bis fünfzehn Minuten mit mir. In anderen Nächten schlafe ich schlecht, brauche aber keine persönliche Hilfe.',
   'Schlechter Schlaf allein ist keine nächtliche Unruhe im Sinne des Moduls; die tatsächlich notwendige Hilfe zählt.')]),
 ('Modul 4 · Selbstversorgung (40 %)','Auch Anstoßen, Erinnern und Nachfragen sind Hilfe – ohne körperliche Übernahme.',[
  ('Können Sie sich waschen und duschen?',
   'Körperlich kann ich Waschen, Haarewaschen und Abtrocknen selbst. Ohne Anstoß beginne ich aber oft nicht. Vor den üblichen zwei Duschtagen pro Woche erinnert mich meine Partnerin, legt frische Kleidung bereit und fragt später nach.',
   'Körperliche Fähigkeit und notwendige Aufforderung getrennt beschreiben.'),
  ('Essen und trinken Sie regelmäßig?',
   'Bereitgestelltes Essen esse und trinke ich selbst. Ohne Aufforderung lasse ich Mahlzeiten aus. Meine Partnerin erinnert mich täglich und isst möglichst mit mir.',
   'Die Aufforderung beim Essen zählt; Kochen und Zubereiten gesondert beschreiben.'),
  ('Können Sie sich allein anziehen?',
   'Ja, An- und Ausziehen sind körperlich möglich. An schweren Tagen bleibe ich lange in derselben Kleidung, bis meine Partnerin mich zum Umziehen anstößt.',
   'Einzelne Schritte und die Häufigkeit des Anstoßens festhalten.')]),
 ('Modul 5 · Umgang mit krankheits- und therapiebedingten Anforderungen (20 %)','Hilfeanlässe pro Tag, Woche oder Monat konkret zählen.',[
  ('Nehmen Sie Ihre Medikamente selbstständig?',
   'Ich nehme ein verordnetes Medikament nach dem ärztlichen Plan. Meine Partnerin stellt es bereit und erinnert mich. Ob eine Erinnerung reicht, hängt vom Tag ab.',
   'Bereitstellen und Erinnern sind zählbare Hilfeanlässe – Anzahl pro Woche angeben.'),
  ('Welche Behandlungen finden statt, und welche Hilfe brauchen Sie dabei?',
   'Hausarzttermine etwa alle vier bis sechs Wochen, Psychotherapie ungefähr alle zwei Wochen. Meine Partnerin hilft vorher beim Sortieren meiner Anliegen und begleitet mich zu belastenden Terminen, weil ich sie sonst häufig nicht wahrnehmen kann.',
   'Notwendige Begleitung sowie Vor- und Nachbereitung je Termin erfassen.')]),
 ('Modul 6 · Gestaltung des Alltagslebens und sozialer Kontakte (15 %)','Tagesstruktur, Beschäftigung und Kontakte – mit Häufigkeit der nötigen Hilfe.',[
  ('Können Sie Ihren Tag planen und umsetzen?',
   'Ich weiß meist, was zu tun wäre, schaffe das Anfangen aber oft nicht. Meine Partnerin strukturiert den Tag mit mir und teilt Aufgaben in kleine Schritte. Ohne diese Hilfe fallen Körperpflege, Mahlzeiten und Aufgaben häufig aus.',
   'Wissen und tatsächliche Umsetzung unterscheiden.'),
  ('Halten Sie Kontakte zu anderen Menschen aufrecht?',
   'Ich wünsche mir Kontakt, sage Treffen aber häufig ab, und Nachrichten bleiben liegen. Mit Vorbereitung und Begleitung war ein wichtiger Termin möglich. Ich unterscheide zwischen Treffen, die ausgefallen sind, und solchen, die nur mit Unterstützung gingen.',
   'Ausgefallene und nur mit Hilfe mögliche Kontakte getrennt benennen.'),
  ('Wie geht es Ihnen nach einem anstrengenden Termin?',
   'Für einen einzelnen Termin kann ich mich kurz zusammennehmen und wirke dann selbstständiger, als ich im Alltag bin. Danach brauche ich mehrere Stunden Ruhe, und meine Partnerin fängt notwendige Aufgaben auf.',
   'Diesen Unterschied zwischen Begutachtungstag und Alltag ausdrücklich ansprechen.')]),
]
EXTRA=('Ergänzend erfasst: Haushalt und außerhäusliche Aktivitäten','Diese Angaben gehören ins Gutachten, bilden aber keinen eigenen gewichteten Modulblock.',[
 ('Gelingen Einkaufen und Haushalt allein?',
  'Das Einkaufen und größere Haushaltsaufgaben übernimmt überwiegend meine Partnerin. Kleine Aufgaben gelingen manchmal für zehn bis fünfzehn Minuten, größere bleiben ohne Hilfe liegen.',
  'Versorgungslücken vollständig beschreiben, auch wenn sie keine eigenen Punkte ergeben.')])

TABLE_ROWS=['Aufstehen und Tagesbeginn','Körperpflege und Duschen','Mahlzeiten und Trinken','Medikamente und Termine',
 'Ängste und innere Anspannung','Nächte und Schlaf','Tagesstruktur und Aufgaben','Kontakte und Treffen']

def build():
    c=canvas.Canvas(str(OUT/'Fragesimulation_Begutachtung_Fallbeispiel.pdf'),pagesize=(W,H))
    c.setTitle('Fragesimulation zur Pflegebegutachtung – angepasst an das Fallbeispiel')
    c.setAuthor('Andreas und Ricarda')
    total=5; page=[1]
    def new_page():
        c.showPage(); page[0]+=1; return head(c,page[0],total)
    y=head(c,1,total)
    y=para(c,'Das Fallbeispiel',y,12,True)-4
    y=para(c,'M. ist 34 Jahre alt und arbeitete zuletzt als Fachinformatiker für Systemintegration. Er lebt mit seiner Partnerin zusammen. Er hat eine depressive Erkrankung, starke Ängste mit Schwierigkeiten in sozialen Situationen, Schlafprobleme, Erschöpfung sowie Konzentrations- und Gedächtnisprobleme. Seit ungefähr neun Monaten braucht er regelmäßige Unterstützung durch seine Partnerin; in den letzten drei Monaten hat der Hilfebedarf zugenommen. Körperlich kann er vieles selbst – schwierig sind das Beginnen, die Regelmäßigkeit und das Durchhalten.',y)-8
    y=para(c,'So nutzen Sie die Simulation',y,12,True)-4
    y=para(c,'Die Beispielantworten sind fiktiv und keine Vorgaben für eine echte Begutachtung. Nur übernehmen, was tatsächlich zutrifft. Für jede Antwort festhalten: Was gelingt nicht allein? Was muss jemand konkret tun? Wie häufig? Was passiert ohne Hilfe? Gute und schlechte Tage sowie notwendige, aber fehlende Hilfe ehrlich beschreiben.',y)-8
    y=para(c,'Was bei der Einschätzung zählt',y,12,True)-4
    y=para(c,'Maßgeblich sind die gesundheitlich bedingten Einschränkungen der Selbstständigkeit und der erforderliche Hilfebedarf in den sechs Modulen. Auch Erinnern, Anleiten und Motivieren sind Hilfe. Der Bedarf muss voraussichtlich mindestens sechs Monate bestehen. Diagnosen allein ergeben keinen bestimmten Pflegegrad. Aus Modul 2 und 3 zählt nur der höhere gewichtete Wert; Haushalt und außerhäusliche Aktivitäten werden erfasst, geben aber keine eigenen Punkte.',y)-8
    y=para(c,'Dieselben Fragen mit 100 vollständigen Antworten stehen im Fallbeispiel der App; der Pflegegradrechner bietet eine unverbindliche Punkteorientierung. Diese Simulation ist eine Vorbereitungshilfe, keine offizielle Punktebewertung.',y,8,color=MUTED,leading=11)
    for title,subtitle,items in MODULES+[EXTRA]:
        needed=46
        if y-needed<120: y=new_page()
        c.setFillColor(LIGHT); c.rect(MARGIN,y-24,WIDTH,30,stroke=0,fill=1)
        text(c,MARGIN+8,y-12,title,10.5,True,PURPLE)
        y-=36
        y=para(c,subtitle,y,8,color=MUTED,leading=11)-4
        for q,a,n in items:
            y=qa_block(c,y,q,a,n,new_page)
        y-=6
    y=new_page()
    y=para(c,'Eigene Selbsteinschätzung',y,12,True)-2
    y=para(c,'Zeitraum: ____________________ bis ____________________ · Die Tabelle ist keine offizielle Punkteberechnung. Tatsächliche Verhältnisse eintragen; Häufigkeit zum Beispiel als „4 von 7 Tagen“, „täglich zweimal“ oder „in 2 Nächten pro Woche“.',y,8,color=MUTED,leading=11)-6
    headers=['Bereich','Was gelingt allein?','Welche Hilfe brauche ich?','Wie oft?','Was bleibt ohne Hilfe aus?']
    widths=[100,95,120,70,120]
    x=MARGIN; c.setFillColor(LIGHT); c.rect(MARGIN,y-24,sum(widths),24,stroke=0,fill=1)
    for label,w in zip(headers,widths):
        for j,ln in enumerate(simpleSplit(label,'BodyBold',7,w-6)): text(c,x+3,y-10-j*9,ln,7,True)
        x+=w
    y-=24
    for row,label in enumerate(TABLE_ROWS):
        rh=56; x=MARGIN
        c.setStrokeColor(LINE); c.rect(MARGIN,y-rh,widths[0],rh,stroke=1,fill=0)
        for j,ln in enumerate(simpleSplit(label,'Body',8,widths[0]-6)): text(c,MARGIN+3,y-13-j*10,ln,8)
        x=MARGIN+widths[0]
        for col in range(1,5):
            c.acroForm.textfield(name=f'selbst_{row}_{col}',tooltip=f'{label}: {headers[col]}',
             x=x+1,y=y-rh+1,width=widths[col]-2,height=rh-2,fontName='Helvetica',fontSize=7,
             borderColor=LINE,fillColor=white,textColor=INK,borderWidth=.5,fieldFlags='multiline',maxlen=400)
            x+=widths[col]
        y-=rh
    y-=14
    para(c,'Keine vorweggenommene Einstufung: Aus Diagnosen und dieser Tabelle lässt sich kein seriöser Pflegegrad berechnen. Hilfreich für das Gespräch: konkrete datierte Beispiele, Arztberichte, aktueller Medikamentenplan und Aufzeichnungen über geleistete oder fehlende Hilfe. Die unterstützende Person kann ergänzen, was sie tatsächlich übernimmt.',y,8,color=MUTED,leading=11)
    c.showPage(); c.save()
    print(f'Fragesimulation_Begutachtung_Fallbeispiel.pdf erstellt: {page[0]} Seiten.')

build()
