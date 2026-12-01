"""Generate an anonymised model application letter with personal statement. No personal data."""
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
TOTAL=8

def text(c,x,y,t,size=9,bold=False,color=INK):
    c.setFillColor(color); c.setFont('BodyBold' if bold else 'Body',size); c.drawString(x,y,t)

def para(c,t,y,size=9,bold=False,color=INK,width=WIDTH,x=MARGIN,leading=13):
    for ln in simpleSplit(t,'BodyBold' if bold else 'Body',size,width):
        text(c,x,y,ln,size,bold,color); y-=leading
    return y

def heading(c,t,y):
    c.setFillColor(LIGHT); c.rect(MARGIN,y-22,WIDTH,28,stroke=0,fill=1)
    text(c,MARGIN+8,y-11,t,10.5,True,PURPLE)
    return y-36

def field(c,name,label,y,w=WIDTH,h=20,x=MARGIN,label_size=8):
    text(c,x,y,label,label_size)
    c.acroForm.textfield(name=name,tooltip=label,x=x,y=y-h-4,width=w,height=h,
        fontName='Helvetica',fontSize=9,borderColor=LINE,fillColor=white,textColor=INK,
        borderWidth=.6,forceBorder=True,maxlen=240)
    return y-h-18

def area(c,name,label,y,h=46,w=WIDTH,x=MARGIN):
    text(c,x,y,label,8)
    c.acroForm.textfield(name=name,tooltip=label,x=x,y=y-h-4,width=w,height=h,
        fontName='Helvetica',fontSize=8,borderColor=LINE,fillColor=white,textColor=INK,
        borderWidth=.6,forceBorder=True,fieldFlags='multiline',maxlen=800)
    return y-h-18

def head(c,page,subtitle):
    c.setFillColor(PURPLE); c.rect(0,H-80,W,80,fill=1,stroke=0)
    c.setFont('BodyBold',16); c.setFillColor(white); c.drawString(MARGIN,H-36,'Muster: Pflegegradantrag mit persönlicher Darstellung')
    c.setFont('Body',9); c.drawString(MARGIN,H-56,subtitle)
    text(c,MARGIN,30,'Pflegegrad-Fragen | Andreas und Ricarda | Anonymisiertes Muster, kein Kassenformular | Stand 01.12.2026',7,color=MUTED)
    text(c,W-MARGIN-30,30,f'{page} / {TOTAL}',8,color=MUTED)
    return H-108

def build():
    c=canvas.Canvas(str(OUT/'Muster_Pflegegradantrag.pdf'),pagesize=(W,H))
    c.setTitle('Muster: Pflegegradantrag mit persönlicher Darstellung'); c.setAuthor('Andreas und Ricarda')

    # Seite 1 – Antragsschreiben
    y=head(c,1,'Seite 1: Antragsschreiben an die Pflegekasse · alle Platzhalter an die eigene Situation anpassen')
    y=field(c,'kasse','An die Pflegekasse (Name und Anschrift der eigenen Kasse)',y,w=330)
    y=field(c,'nummer','Versichertennummer',y,w=220)
    y=field(c,'absender','Eigener Name und Anschrift',y,w=330)
    y-=2
    y=para(c,'Sehr geehrte Damen und Herren,',y)-3
    y=para(c,'hiermit beantrage ich die Feststellung meiner Pflegebedürftigkeit und Leistungen der Pflegeversicherung. Falls mein Antrag bereits vorliegt, bitte ich, diese Angaben ergänzend zu berücksichtigen.',y)-3
    y=para(c,'Wegen meiner gesundheitlichen Beschwerden benötige ich regelmäßig Unterstützung durch [unterstützende Person]. Betroffen sind insbesondere die Strukturierung meines Tages, das Beginnen und Durchhalten alltäglicher Aufgaben, der Umgang mit Ängsten sowie die Organisation von Terminen und persönlichen Angelegenheiten. Der gesamte Unterstützungsumfang beträgt nach meiner Einschätzung etwa [Stunden] täglich, abhängig von der Tagesform.',y)-3
    y=para(c,'Bitte erfassen Sie neben körperlichen Hilfen auch notwendige Erinnerungen, Anleitung und Unterstützung beim Beginnen und Durchhalten von Tätigkeiten. Ich kann einzelne Handlungen körperlich ausführen, ohne sie im Alltag immer zuverlässig selbstständig zu bewältigen. Meine Belastbarkeit schwankt; kurzfristiges Funktionieren wird häufig von starker Erschöpfung gefolgt. Ich bitte um eine Begutachtung unter Berücksichtigung dieser Schwankungen.',y)-3
    y=para(c,'Ich bin damit einverstanden, dass [unterstützende Person] am Begutachtungsgespräch teilnimmt und die tatsächlich geleisteten Hilfen erläutert. Bitte übersenden Sie mir mit dem Bescheid auch das Pflegegutachten.',y)-3
    y=para(c,'Mit freundlichen Grüßen',y)-14
    text(c,MARGIN,y,'Ort, Datum: ____________________________',9); text(c,320,y,'Unterschrift: ____________________________',9); y-=24
    para(c,'Hinweis: Eine Stundenangabe allein führt nicht zu einem bestimmten Pflegegrad. Eine begründete Bitte um Prüfung eines bestimmten Pflegegrades ist möglich; maßgeblich bleibt der festgestellte Hilfebedarf (Pflegegrad 2 ab 27, Pflegegrad 3 ab 47,5 Gesamtpunkten).',y,8,color=MUTED,leading=11)

    # Seite 2 – Persönliche Darstellung
    c.showPage(); y=head(c,2,'Seite 2: Persönliche Darstellung · Beispieltext an die eigenen Verhältnisse anpassen')
    y=heading(c,'Gesundheitlicher Hintergrund',y)
    y=para(c,'[Diagnosen laut aktuellen Behandlungsunterlagen eintragen, zum Beispiel depressive Störung, Angststörung, soziale Phobie, Schlafstörung.] Hinzu kommen Konzentrations- und Gedächtnisprobleme, Erschöpfung und Schwierigkeiten, den Alltag zu organisieren. Verlauf und Bezeichnung durch aktuelle Befunde belegen.',y)-6
    y=heading(c,'Anfangen, planen und durchhalten',y)
    y=para(c,'Ich fühle mich häufig niedergeschlagen, innerlich leer und antriebslos. Schon das Aufstehen oder der Beginn einer Aufgabe erfordert große Überwindung. Ich verliere bei Tätigkeiten den Faden und kann mehrere Handlungsschritte nur schwer planen. [Unterstützende Person] hilft bei der Organisation, erinnert mich, begleitet einzelne Schritte und übernimmt Aufgaben, wenn ich sie nicht bewältige. Körperpflege und Anziehen kann ich grundsätzlich körperlich selbst ausführen; meine Schwierigkeiten betreffen Beginn, Strukturierung, Durchhalten und regelmäßige Erledigung.',y)-6
    y=heading(c,'Ängste, Termine und Kontakte',y)
    y=para(c,'Ich habe häufig Sorge, Fehler zu machen, etwas zu vergessen oder negativ beurteilt zu werden. Termine und soziale Situationen belasten mich stark. [Konkrete datierte Beispiele ergänzen, etwa eine Panikattacke oder eine abgesagte Verabredung.] Bei belastenden Terminen oder Wegen benötige ich regelmäßig Unterstützung oder Begleitung. Art und Häufigkeit der aktiven Hilfe bei Angstzuständen konkret beschreiben.',y)-6
    y=heading(c,'Kurzfristiges Funktionieren und anschließende Erschöpfung',y)
    y=para(c,'Manchmal kann ich mich für einen Termin oder eine einzelne Aufgabe zusammennehmen. In diesem „Funktionsmodus“ ist meine Belastung nach außen nicht vollständig erkennbar. Danach ist meine Energie häufig aufgebraucht; ich brauche Ruhe und kann weitere Aufgaben oft nicht mehr erledigen. Einzelne gelungene Handlungen beschreiben meine Belastbarkeit über den gesamten Tag nur unvollständig.',y)-6
    y=heading(c,'Unterstützung im Alltag',y)
    para(c,'[Unterstützende Person] hilft insgesamt etwa [Stunden] täglich: Organisation, Erinnerungen, Unterstützung bei einzelnen Schritten, Begleitung, emotionale Unterstützung und gegebenenfalls Übernahme von Aufgaben. Bei Post, Briefen, Rechnungen, Anträgen und Geldangelegenheiten benötige ich meistens Hilfe. Auch für Einkäufe, Haushalt, Wege und Kontakte brauche ich regelmäßig Unterstützung. Gleichzeitig geleistete Hilfen nicht doppelt zählen.',y)

    # Seite 3 – Module 1 bis 3
    c.showPage(); y=head(c,3,'Seite 3: Zuordnung zu den Begutachtungsbereichen · Module 1 bis 3, keine Punktefestsetzung')
    y=heading(c,'Modul 1 · Mobilität',y)
    y=para(c,'Antriebsschwierigkeiten beim morgendlichen Aufstehen von einer körperlichen Einschränkung des Aufrichtens und Aufstehens unterscheiden. Aus Erschöpfung oder Angst vor außerhäuslichen Wegen allein folgt kein Hilfebedarf in diesem Modul. Nur tatsächlich notwendige körperliche Hilfen bei Lagewechsel, Sitzen, Umsetzen, Gehen und Treppensteigen angeben – sonst „keine Hilfe“.',y)-6
    y=heading(c,'Modul 2 · Kognitive und kommunikative Fähigkeiten',y)
    y=para(c,'Unzuverlässiges Gedächtnis und Konzentration an konkreten, datierten Beispielen zeigen: [zum Beispiel eine vergessene Alltagshandlung, ein nicht erinnerter Weg – eigene Beispiele mit Datum eintragen]. Beschreiben, welche Erinnerungen, Erläuterungen und Organisationshilfen wie häufig nötig sind. Einzelbeispiele belegen keine allgemeine Desorientierung; erhaltene Fähigkeiten mitbenennen.',y)-6
    y=heading(c,'Modul 3 · Verhaltensweisen und psychische Problemlagen',y)
    y=para(c,'Bei Ängsten kommt es auf notwendige aktive Hilfe an, etwa tatsächlich erforderliches Beruhigen oder Anleiten; bloße Anwesenheit reicht nicht. Bei Antriebslosigkeit klären, ob aufwendige Motivierung nötig ist. Solche konkreten Handlungen und ihre Häufigkeit aufschlüsseln: selten – mehrmals wöchentlich – täglich.',y)-6
    y=para(c,'Nicht erholsamer Schlaf allein weist noch keine pflegerelevante nächtliche Unruhe nach. Nur Nächte zählen, in denen eine andere Person tatsächlich helfen muss; Art und Dauer der Hilfe beschreiben.',y)-8
    y=area(c,'m23_beispiele','Eigene datierte Beispiele zu Modul 2 und 3 (Situation, notwendige Hilfe, Häufigkeit):',y,h=84)
    para(c,'Belastende Gedanken ohne Selbstgefährdung ausdrücklich so benennen, damit nichts Falsches abgeleitet wird. Im Zweifel mit der behandelnden Praxis formulieren.',y,8,color=MUTED,leading=11)

    # Seite 4 – Module 4 bis 6
    c.showPage(); y=head(c,4,'Seite 4: Zuordnung zu den Begutachtungsbereichen · Module 4 bis 6')
    y=heading(c,'Modul 4 · Selbstversorgung',y)
    y=para(c,'Waschen und Anziehen sind körperlich grundsätzlich möglich; Schwierigkeiten betreffen Beginnen und regelmäßige Erledigung. Sammelangaben wie „Aufstehen/Körperpflege nicht geschafft“ erlauben keine getrennte Beurteilung – deshalb auf Seite 7 jede Verrichtung einzeln erfassen. Verminderter Appetit und Überwindung zum Essen gehören hierher; die Aufforderung zum Essen zählt als Hilfe.',y)-6
    y=heading(c,'Modul 5 · Umgang mit krankheits- und therapiebedingten Anforderungen',y)
    y=para(c,'Je Maßnahme angeben: Was muss eine andere Person tun (bereitstellen, erinnern, reichen, kontrollieren, begleiten) und wie oft? Den aktuellen Medikamentenstand ärztlich oder mit der Apotheke abgleichen; abgesetzte und neu verordnete Mittel kennzeichnen. Begleitung zu Arzt- und Therapieterminen mit Häufigkeit nennen.',y)-6
    y=heading(c,'Modul 6 · Gestaltung des Alltagslebens und sozialer Kontakte',y)
    y=para(c,'Tagesstruktur, Beschäftigung, Planungen und Kontakte beschreiben: Was gelingt allein, was nur mit Anleitung oder Begleitung, was fällt ohne Hilfe aus? Zwischen ausgefallenen und nur mit Unterstützung möglichen Kontakten unterscheiden.',y)-6
    y=heading(c,'Ergänzend erfasst: Haushalt und außerhäusliche Aktivitäten',y)
    y=para(c,'Einkäufe, Haushalt, Wege und Fahrten werden als Teil der Versorgungssituation beschrieben, liefern aber keine eigenen Punktwerte. Maßgeblich bleibt die Zuordnung zu den Kriterien der sechs Module. Aus Modul 2 und 3 zählt nur der höhere gewichtete Wert.',y)-8
    area(c,'m46_beispiele','Eigene Beispiele zu Modul 4 bis 6 (Verrichtung, notwendige Hilfe, Häufigkeit):',y,h=90)

    # Seite 5 – Konkrete Situationen und Medikamente
    c.showPage(); y=head(c,5,'Seite 5: Konkrete Situationen und Medikamentenstand · eigene Angaben eintragen')
    y=para(c,'Dokumentationszeitraum: von ______________ bis ______________ (eine typische Woche wählen; das Wochentagebuch zusätzlich vorlegen).',y)-6
    headers=['Datum','Situation / Tätigkeit','Konkrete notwendige Hilfe','Was geschah ohne Hilfe?']
    widths=[60,150,150,145]
    x=MARGIN; c.setFillColor(LIGHT); c.rect(MARGIN,y-22,sum(widths),22,stroke=0,fill=1)
    for label,w in zip(headers,widths): text(c,x+3,y-14,label,7,True); x+=w
    y-=22
    for row in range(6):
        x=MARGIN
        for col,w in enumerate(widths):
            c.acroForm.textfield(name=f'sit_{row}_{col}',tooltip=f'Zeile {row+1}: {headers[col]}',
             x=x+1,y=y-37,width=w-2,height=36,fontName='Helvetica',fontSize=7,
             borderColor=LINE,fillColor=white,textColor=INK,borderWidth=.5,fieldFlags='multiline',maxlen=240)
            x+=w
        y-=38
    y-=14
    y=para(c,'Medikamente: aktueller Stand',y,10.5,True,PURPLE)-4
    mh=['Medikament und Stärke','Dosierung','Notwendige Hilfe (stellen, erinnern, kontrollieren)']
    mw=[170,90,245]
    x=MARGIN; c.setFillColor(LIGHT); c.rect(MARGIN,y-22,sum(mw),22,stroke=0,fill=1)
    for label,w in zip(mh,mw): text(c,x+3,y-14,label,7,True); x+=w
    y-=22
    for row in range(4):
        x=MARGIN
        for col,w in enumerate(mw):
            c.acroForm.textfield(name=f'med_{row}_{col}',tooltip=f'Medikament {row+1}: {mh[col]}',
             x=x+1,y=y-25,width=w-2,height=24,fontName='Helvetica',fontSize=8,
             borderColor=LINE,fillColor=white,textColor=INK,borderWidth=.5,maxlen=160)
            x+=w
        y-=26
    y-=12
    para(c,'Abgesetzte Mittel mit Grund nennen; bei Neuverordnungen Name, Stärke, Dosierung und tatsächlichen Einnahmebeginn ergänzen. Keine Angaben erfinden – offene Punkte offen lassen und ärztlich klären.',y,8,color=MUTED,leading=11)

    # Seite 6 – Ergänzungsblatt
    c.showPage(); y=head(c,6,'Seite 6: Noch zu ergänzende Angaben · offene Punkte bis zur Klärung offen lassen')
    y=heading(c,'Dauer des Hilfebedarfs',y)
    y=para(c,'Für die Pflegebegutachtung muss der Bedarf voraussichtlich mindestens sechs Monate bestehen; die sechs Monate müssen bei Antragstellung nicht bereits vergangen sein.',y,8,color=MUTED,leading=11)-2
    y=field(c,'dauer_seit','Hilfebedarf besteht seit ungefähr',y,w=300)
    y=field(c,'dauer_prognose','Voraussichtliche Dauer / ärztliche Einschätzung',y,w=400)
    y=field(c,'dauer_befund','Behandelnde Praxis / beigefügter Befund',y,w=400)
    y-=4
    y=heading(c,'Konkrete Einzelhilfen (die Stundenangabe ersetzt diese Beschreibung nicht)',y)
    y=area(c,'hilfe_koerper','Körperpflege / Anziehen / Essen / Trinken – Verrichtung, konkrete Hilfe, Häufigkeit:',y,h=56)
    y=area(c,'hilfe_psyche','Ängste / Antrieb / Tagesplan – was tut die unterstützende Person aktiv, wie oft, mit welchem Ergebnis:',y,h=56)
    y=area(c,'hilfe_behandlung','Medikamente / Behandlung – notwendige Hilfe und Häufigkeit:',y,h=56)
    y-=2
    para(c,'Quellen, geprüft am 24.10.2026: § 14 SGB XI (gesetze-im-internet.de/sgb_11/__14.html) · § 15 SGB XI und Anlage 1 (gesetze-im-internet.de/sgb_11/__15.html) · MD Bund, Begutachtungs-Richtlinien ab 01.10.2026, Kapitel 5.9.3 (md-bund.de). Dieses Muster ist kein ärztlicher Befund und kein Pflegegutachten; es nimmt keine Punktzahl und keinen Pflegegrad vorweg.',y,7.5,color=MUTED,leading=10)

    # Seite 7 – Verrichtungstabelle
    c.showPage(); y=head(c,7,'Seite 7: Welche Hilfe ist bei welcher Verrichtung notwendig? · persönliche Vorbereitung')
    y=para(c,'Für jede Verrichtung eintragen: keine Hilfe, Erinnerung, wiederholte Aufforderung, Anleitung, aktive Begleitung oder teilweise Übernahme – mit Tagen pro Woche. Auch „keine Hilfe“ ist eine wichtige Angabe. Diese Tabelle setzt keine Punkte fest.',y,8,color=MUTED,leading=11)-4
    rows=['Vorderen Oberkörper waschen','Zähne, Gesicht, Haare pflegen','Intimbereich waschen','Duschen / Baden, Haare waschen',
     'Oberkörper an- und auskleiden','Unterkörper an- und auskleiden','Nahrung vorbereiten / Getränke eingießen','Essen','Trinken']
    vh=['Verrichtung','Konkrete notwendige Hilfe / keine Hilfe','Tage pro Woche']
    vw=[150,280,75]
    x=MARGIN; c.setFillColor(LIGHT); c.rect(MARGIN,y-22,sum(vw),22,stroke=0,fill=1)
    for label,w in zip(vh,vw): text(c,x+3,y-14,label,7,True); x+=w
    y-=22
    for row,label in enumerate(rows):
        rh=36
        c.setStrokeColor(LINE); c.rect(MARGIN,y-rh,vw[0],rh,stroke=1,fill=0)
        for j,ln in enumerate(simpleSplit(label,'Body',8,vw[0]-6)): text(c,MARGIN+3,y-13-j*10,ln,8)
        c.acroForm.textfield(name=f'verr_{row}_hilfe',tooltip=f'{label}: Hilfe',x=MARGIN+vw[0]+1,y=y-rh+1,width=vw[1]-2,height=rh-2,
         fontName='Helvetica',fontSize=7,borderColor=LINE,fillColor=white,textColor=INK,borderWidth=.5,fieldFlags='multiline',maxlen=240)
        c.acroForm.textfield(name=f'verr_{row}_tage',tooltip=f'{label}: Tage pro Woche',x=MARGIN+vw[0]+vw[1]+1,y=y-rh+1,width=vw[2]-2,height=rh-2,
         fontName='Helvetica',fontSize=8,borderColor=LINE,fillColor=white,textColor=INK,borderWidth=.5,maxlen=30)
        y-=rh
    y-=14
    y=area(c,'beispiel_woche','Ein konkretes Beispiel aus einer typischen Woche (Datum, Tätigkeit, Hilfe, was gelang danach, was geschieht ohne Hilfe):',y,h=58)
    para(c,'Toilettenbenutzung oder weitere Hilfen nur ergänzen, wenn tatsächlich Bedarf besteht. Für Essen und Trinken die Aufnahme selbst beschreiben; Kochen gesondert erfassen.',y,8,color=MUTED,leading=11)

    # Seite 8 – Fragen fürs Gespräch
    c.showPage(); y=head(c,8,'Seite 8: Fragen und Antworten für das Begutachtungsgespräch · persönliche Vorbereitung')
    qa=[('„Wie gestalten Sie Ihren Tag?“','[Unterstützende Person] hilft beim Organisieren, erinnert mich und unterstützt einzelne Schritte. Ich verliere den Faden und schaffe weitere Aufgaben nach Anstrengung oft nicht mehr.','Welche Anleitung ist wie oft nötig, und was gelingt allein?'),
     ('„Was muss Ihre unterstützende Person bei Ängsten tun?“','Termine und soziale Situationen belasten mich stark. [Konkretes datiertes Beispiel ergänzen.]','Welche aktive Hilfe war erforderlich, wie häufig in einer typischen Woche? Anwesenheit und aktives Unterstützen getrennt beschreiben.'),
     ('„Welche Hilfe brauchen Sie bei der Behandlung?“','[Medikamente: selbstständig oder stellen/erinnern/reichen/kontrollieren? Zu welchen Terminen ist Begleitung nötig?]','Je Maßnahme die Häufigkeit angeben; aktuellen Medikamentenplan beilegen.'),
     ('„Sie können doch noch einzelne Dinge selbst?“','Einzelne Tätigkeiten gelingen zeitweise. Danach bin ich häufig stark erschöpft und kann weitere Aufgaben nicht erledigen. [Eigenes Beispiel mit Datum.]','Was gelingt regelmäßig allein, welche Folgeaufgaben fallen aus?'),
     ('„Wie entsteht der angegebene Stundenumfang?“','Der Umfang schwankt. [Unterstützende Person] hilft bei Organisation, Erinnerungen, Post und Rechnungen, einzelnen Schritten und belastenden Terminen oder Wegen.','Tätigkeiten, Häufigkeit und ungefähre aktive Zeit getrennt aufschreiben; gleichzeitig geleistete Hilfen nicht doppelt zählen.')]
    for idx,(q,a,todo) in enumerate(qa):
        y=para(c,f'{idx+1} | {q}',y,9.5,True)-1
        y=para(c,'Mögliche Antwort: '+a,y,8.5,leading=12)-1
        y=para(c,'Ergänzen: '+todo,y,8,color=MUTED,leading=11)-2
        y=field(c,f'frage_{idx}','Eigene Ergänzung',y,h=18,label_size=7)
        y-=2
    para(c,'Bestätigte Ergänzungen in die Seiten 2 bis 6 übernehmen und möglichst mit Beispielen oder Behandlungsunterlagen belegen. Seiten 7 und 8 dienen der persönlichen Vorbereitung und werden nicht unverändert eingereicht.',y,8,color=MUTED,leading=11)

    c.showPage(); c.save()
    print('Muster_Pflegegradantrag.pdf erstellt: 8 Seiten.')

build()
