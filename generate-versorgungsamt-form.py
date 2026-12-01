"""Extend the Versorgungsamt questionnaire: cover sheet, course/frequency, participation, closing notes. No personal data."""
import io
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, white
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import simpleSplit
from pypdf import PdfReader, PdfWriter

ROOT=Path(__file__).parent
OUT=ROOT/'formulare'; OUT.mkdir(exist_ok=True)
SOURCE=ROOT/'versorgungsamt-fragebogen-original.pdf'
for regular,bold in [('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'),
 ('C:/Windows/Fonts/arial.ttf','C:/Windows/Fonts/arialbd.ttf')]:
    if Path(regular).exists():
        pdfmetrics.registerFont(TTFont('Body',regular)); pdfmetrics.registerFont(TTFont('BodyBold',bold)); break
else: raise SystemExit('Keine geeignete TTF-Schrift gefunden.')
INK=HexColor('#28222d'); PURPLE=HexColor('#504260'); MUTED=HexColor('#646862'); LINE=HexColor('#c6bfce'); LIGHT=HexColor('#eeeaf2'); SAGE=HexColor('#eaf2ec')
W,H=595.276,841.89; MARGIN=45; WIDTH=W-2*MARGIN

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

def field(c,name,label,y,w=WIDTH,h=20,x=MARGIN):
    text(c,x,y,label,8)
    c.acroForm.textfield(name=name,tooltip=label,x=x,y=y-h-4,width=w,height=h,
        fontName='Helvetica',fontSize=9,borderColor=LINE,fillColor=white,textColor=INK,
        borderWidth=.6,forceBorder=True,maxlen=200)
    return y-h-18

def area(c,name,label,y,h=46,w=WIDTH,x=MARGIN):
    text(c,x,y,label,8)
    c.acroForm.textfield(name=name,tooltip=label,x=x,y=y-h-4,width=w,height=h,
        fontName='Helvetica',fontSize=8,borderColor=LINE,fillColor=white,textColor=INK,
        borderWidth=.6,forceBorder=True,fieldFlags='multiline',maxlen=700)
    return y-h-18

def choices(c,prefix,y,labels=('Ja','Nein','Weiß ich nicht','Nicht zutreffend')):
    x=MARGIN
    for i,label in enumerate(labels):
        c.acroForm.checkbox(name=f'{prefix}_{i}',tooltip=label,x=x,y=y-4,size=11,borderWidth=.7,
            borderColor=PURPLE,fillColor=white,textColor=INK,buttonStyle='check')
        text(c,x+16,y,label,8.5); x+=16+pdfmetrics.stringWidth(label,'Body',8.5)+22
    return y-20

def head(c,subtitle,page,total):
    c.setFillColor(PURPLE); c.rect(0,H-80,W,80,fill=1,stroke=0)
    c.setFont('BodyBold',16); c.setFillColor(white); c.drawString(MARGIN,H-36,'Fragebogen Versorgungsamt · erweiterte Fassung')
    c.setFont('Body',9); c.drawString(MARGIN,H-56,subtitle)
    text(c,MARGIN,30,'Pflegegrad-Fragen | Andreas und Ricarda | Vorbereitungshilfe, kein amtliches Formular | Stand 01.12.2026',7,color=MUTED)
    text(c,W-MARGIN-60,30,f'Ergänzung {page} / {total}',8,color=MUTED)
    return H-108

def question(c,num,t,y,example=None):
    y=para(c,f'{num}. {t}',y,9.5,True)-1
    if example: y=para(c,'Beispiel: „'+example+'“',y,8,color=MUTED,leading=11)-1
    return y

def make_cover():
    buf=io.BytesIO(); c=canvas.Canvas(buf,pagesize=(W,H))
    y=head(c,'Deckblatt: Anleitung und Rahmenangaben · vor den 62 Fragen ausfüllen',1,4)
    y=field(c,'cover_name','Name / Fall (freiwillig, bleibt auf diesem Blatt)',y,w=300)
    text(c,MARGIN,y,'Betrachtungszeitraum (empfohlen: typische 14 Tage):',8); y-=4
    c.acroForm.textfield(name='cover_von',tooltip='Zeitraum von',x=MARGIN,y=y-24,width=130,height=20,fontName='Helvetica',fontSize=9,borderColor=LINE,fillColor=white,textColor=INK,borderWidth=.6,forceBorder=True,maxlen=40)
    text(c,MARGIN+140,y-18,'bis',9)
    c.acroForm.textfield(name='cover_bis',tooltip='Zeitraum bis',x=MARGIN+165,y=y-24,width=130,height=20,fontName='Helvetica',fontSize=9,borderColor=LINE,fillColor=white,textColor=INK,borderWidth=.6,forceBorder=True,maxlen=40)
    y-=48
    y=heading(c,'So füllen Sie den Bogen aus',y)
    y=para(c,'Beantworten Sie die 62 Fragen für Ihre typischen Verhältnisse im gewählten Zeitraum – mit guten und schlechten Tagen. Die Beispiele unter den Fragen sind Anregungen; Ihre eigene Situation zählt. „Weiß ich nicht“ ist eine erlaubte Antwort. Nichts übertreiben und nichts herunterspielen: Auch erhaltene Fähigkeiten sind wichtige Angaben.',y)-4
    y=para(c,'Der Bogen stellt keine Diagnose, berechnet keinen Grad der Behinderung und keinen Pflegegrad. Er hilft, Beschwerden und Hilfebedarf vollständig zu beschreiben.',y)-6
    y=heading(c,'Wofür Sie die Antworten verwenden können',y)
    y=para(c,'1. Arztgespräch: Antworten mit der behandelnden Praxis durchgehen; sie helfen bei Befundberichten. 2. GdB-Antrag beim Versorgungsamt: Aus den Ja-Antworten eine eigene Schilderung mit konkreten, datierten Beispielen ableiten; maßgeblich bleibt das amtliche Formular. 3. Pflegebegutachtung: Antworten mit Pflegetagebuch und Selbsteinschätzungsbogen abgleichen.',y)-6
    c.setFillColor(SAGE); c.rect(MARGIN,y-78,WIDTH,84,stroke=0,fill=1)
    yy=y-16
    yy=para(c,'Wichtig zu Frage 8 (Gedanken, nicht mehr leben zu wollen):',yy,9.5,True,x=MARGIN+10,width=WIDTH-20)
    yy=para(c,'Wenn Sie solche Gedanken haben, sprechen Sie zeitnah mit Ihrer behandelnden Praxis. Die Telefonseelsorge ist rund um die Uhr kostenfrei erreichbar: 0800 111 0 111 oder 0800 111 0 222, Chat unter online.telefonseelsorge.de. Bei akuter Gefahr den Notruf 112 wählen. Dieses Blatt ersetzt keine Behandlung.',yy,8.5,x=MARGIN+10,width=WIDTH-20,leading=12)
    y-=92
    para(c,'Im Anschluss folgen die 62 Fragen des Fragebogens, danach die Ergänzungsseiten zu Verlauf, Häufigkeit und Teilhabe (Fragen 63 bis 71) sowie ein Abschlussblatt.',y,8,color=MUTED,leading=11)
    c.showPage(); c.save(); buf.seek(0); return buf

def make_supplement():
    buf=io.BytesIO(); c=canvas.Canvas(buf,pagesize=(W,H))
    # Verlauf und Häufigkeit
    y=head(c,'Verlauf und Häufigkeit · Fragen 63 bis 67',2,4)
    y=para(c,'Ja/Nein-Antworten reichen für Versorgungsamt und Pflegebegutachtung oft nicht aus. Ergänzen Sie hier, seit wann die Beschwerden bestehen und wie häufig Hilfe nötig ist.',y,8,color=MUTED,leading=11)-4
    y=question(c,63,'Seit wann bestehen die Beschwerden ungefähr?',y,'Seit dem Frühjahr; deutlich stärker seit etwa neun Monaten.')
    y=field(c,'v63','Antwort',y,w=430)
    y=question(c,64,'Bestehen die Einschränkungen seit mehr als sechs Monaten oder voraussichtlich länger als sechs Monate?',y)
    y=choices(c,'v64',y)
    y=para(c,'Hinweis: Ein GdB setzt in der Regel eine Beeinträchtigung von mehr als sechs Monaten voraus (§ 2 SGB IX). Für die Pflegebegutachtung muss der Hilfebedarf voraussichtlich mindestens sechs Monate bestehen; die sechs Monate müssen bei Antragstellung nicht vergangen sein.',y,8,color=MUTED,leading=11)-4
    y=question(c,65,'An wie vielen Tagen in einer typischen Woche brauche ich persönliche Hilfe?',y,'An fünf von sieben Tagen; an zwei Tagen komme ich weitgehend allein zurecht.')
    y=field(c,'v65','Antwort (Tage pro Woche und wobei)',y,w=430)
    y=question(c,66,'Wie viele gute und wie viele schlechte Tage hatte ich in den letzten 14 Tagen?',y,'Vier bessere Tage, zehn Tage mit deutlichen Beschwerden.')
    text(c,MARGIN,y,'Gute Tage:',8)
    c.acroForm.textfield(name='v66_gut',tooltip='Gute Tage von 14',x=MARGIN+60,y=y-8,width=60,height=18,fontName='Helvetica',fontSize=9,borderColor=LINE,fillColor=white,textColor=INK,borderWidth=.6,forceBorder=True,maxlen=20)
    text(c,MARGIN+140,y,'Schlechte Tage:',8)
    c.acroForm.textfield(name='v66_schlecht',tooltip='Schlechte Tage von 14',x=MARGIN+220,y=y-8,width=60,height=18,fontName='Helvetica',fontSize=9,borderColor=LINE,fillColor=white,textColor=INK,borderWidth=.6,forceBorder=True,maxlen=20)
    y-=34
    y=question(c,67,'Wo bin ich in Behandlung, seit wann und wie häufig?',y,'Hausarztpraxis seit Jahren, etwa alle vier bis sechs Wochen; Psychotherapie seit dem Sommer, ungefähr alle zwei Wochen.')
    y=area(c,'v67','Behandlungen (Praxis/Therapie, seit wann, Abstand der Termine)',y,h=52)
    para(c,'Konkrete, datierte Beispiele sind aussagekräftiger als allgemeine Angaben. Gleichzeitig geleistete Hilfen nicht doppelt zählen.',y,8,color=MUTED,leading=11)
    c.showPage()
    # Teilhabe
    y=head(c,'Teilhabe am Leben · Fragen 68 bis 71 (wichtig für den GdB-Antrag)',3,4)
    y=para(c,'Beim Grad der Behinderung geht es um die Teilhabe am Leben in der Gesellschaft. Beschreiben Sie, was durch die Beschwerden erschwert ist – auch außerhalb von Haushalt und Pflege.',y,8,color=MUTED,leading=11)-4
    y=question(c,68,'Wirken sich die Beschwerden auf Arbeit, Ausbildung oder vergleichbare Aufgaben aus?',y,'Ich bin seit mehreren Monaten krankgeschrieben; davor schaffte ich weniger Aufgaben und brauchte häufig Pausen.')
    y=choices(c,'v68',y)
    y=field(c,'v68_text','Eigene Beschreibung (was genau ist erschwert, seit wann)',y,w=460)
    y=question(c,69,'Kann ich Wege außerhalb der Wohnung und öffentliche Verkehrsmittel allein bewältigen?',y,'Vertraute kurze Wege gehen allein; neue Wege, Behörden und volle Geschäfte nur mit Begleitung.')
    y=choices(c,'v69',y)
    y=field(c,'v69_text','Eigene Beschreibung (welche Wege, welche Begleitung)',y,w=460)
    y=question(c,70,'Nehme ich an Freizeit, Verein, Ehrenamt oder Treffen teil wie früher?',y,'Früher wöchentlich beim Sport; seit Monaten sage ich meistens ab.')
    y=choices(c,'v70',y)
    y=field(c,'v70_text','Eigene Beschreibung (was ist weggefallen, was gelingt mit Unterstützung)',y,w=460)
    y=question(c,71,'Was ist mir für meine Teilhabe am wichtigsten, und welche Unterstützung würde helfen?',y)
    y=area(c,'v71','Antwort',y,h=56)
    para(c,'Diese Angaben helfen bei der eigenen Schilderung im GdB-Antrag. Ein bestimmter GdB oder ein Merkzeichen lässt sich daraus nicht ableiten.',y,8,color=MUTED,leading=11)
    c.showPage()
    # Abschlussblatt
    y=head(c,'Abschlussblatt: So nutzen Sie Ihre Antworten',4,4)
    y=heading(c,'1 · Mit der behandelnden Praxis durchgehen',y)
    y=para(c,'Nehmen Sie den ausgefüllten Bogen zum nächsten Termin mit. Besprechen Sie auffällige Antworten, besonders Frage 8 sowie neue oder stärker gewordene Beschwerden (Fragen 55 und 56). Aktuelle Befundberichte sind für Versorgungsamt und Begutachtung wichtiger als der Bogen selbst.',y)-6
    y=heading(c,'2 · Für den GdB-Antrag beim Versorgungsamt',y)
    y=para(c,'Leiten Sie aus den Ja-Antworten eine eigene Schilderung ab: je Bereich ein bis zwei konkrete, datierte Beispiele mit der tatsächlich nötigen Hilfe. Die Teilhabefragen 68 bis 71 gehören dazu. Eingereicht wird über die amtlichen Wege in Niedersachsen (LS-Online mit BundID oder Papierformular); dieser Bogen ist eine persönliche Vorbereitung und kein amtliches Formular.',y)-6
    y=heading(c,'3 · Für die Pflegebegutachtung',y)
    y=para(c,'Gleichen Sie die Antworten mit dem Pflegetagebuch ab und übertragen Sie passende Beispiele in den Selbsteinschätzungsbogen und das Muster „Pflegegradantrag mit persönlicher Darstellung“. Für die Punkteorientierung den Pflegegradrechner der App nutzen.',y)-6
    y=heading(c,'Eigene Notizen und nächste Schritte',y)
    y=area(c,'abschluss_notizen','Was nehme ich mir vor, bis wann, mit wem?',y,h=84)
    para(c,'Weitere Hilfen in der App: Bereich „GdB & Ausweis“ mit Antragsweg und Unterlagenmappe, Bereich „Antrag & Bescheid“ für die Pflegekasse, FAQ und Vorbereitungsbereich. Dieser Bogen vergibt keine Punkte und nimmt keine Entscheidung vorweg.',y,8,color=MUTED,leading=11)
    c.showPage(); c.save(); buf.seek(0); return buf

def build():
    if not SOURCE.exists(): raise SystemExit('Quelldatei fehlt: '+str(SOURCE))
    from pypdf.generic import ArrayObject, NameObject, BooleanObject
    # clone_from erhält die 245 Originalfelder; append() würde sie verwerfen.
    writer=PdfWriter(clone_from=str(SOURCE))
    writer.merge(0,PdfReader(make_cover()))
    writer.append(PdfReader(make_supplement()))
    # AcroForm-Katalog aus den Widget-Annotationen aller Seiten neu aufbauen.
    refs=[]; seen=set()
    for page in writer.pages:
        for ref in (page.get('/Annots') or []):
            obj=ref.get_object()
            if obj.get('/Subtype')!='/Widget': continue
            while '/Parent' in obj and obj['/Parent'].get_object().get('/FT'):
                ref=obj.raw_get('/Parent'); obj=ref.get_object()
            key=(ref.idnum if hasattr(ref,'idnum') else id(obj))
            if key in seen: continue
            seen.add(key); refs.append(ref)
    acro=writer._root_object['/AcroForm']
    acro[NameObject('/Fields')]=ArrayObject(refs)
    acro[NameObject('/NeedAppearances')]=BooleanObject(True)
    writer.add_metadata({'/Title':'Fragebogen Versorgungsamt – erweiterte Fassung','/Author':'Andreas und Ricarda'})
    with open(OUT/'Fragebogen_Versorgungsamt_erweitert.pdf','wb') as f: writer.write(f)
    check=PdfReader(str(OUT/'Fragebogen_Versorgungsamt_erweitert.pdf'))
    print(f'Fragebogen_Versorgungsamt_erweitert.pdf erstellt: {len(check.pages)} Seiten, {len(check.get_fields() or {})} Formularfelder.')

build()
