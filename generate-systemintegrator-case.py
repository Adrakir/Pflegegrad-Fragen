"""Create the extended care assessment case and care diary."""
import json
from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    Flowable, KeepTogether, PageBreak, Paragraph, SimpleDocTemplate, Spacer,
)

ROOT = Path(__file__).parent
OUTPUT = ROOT / "formulare" / "Pflegebegutachtung_Systemintegrator_mit_Pflegetagebuch.pdf"
FONT_PAIRS = [
    (Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"),
     Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")),
    (Path("C:/Windows/Fonts/arial.ttf"), Path("C:/Windows/Fonts/arialbd.ttf")),
]
for regular, bold in FONT_PAIRS:
    if regular.is_file() and bold.is_file():
        pdfmetrics.registerFont(TTFont("CaseBody", str(regular)))
        pdfmetrics.registerFont(TTFont("CaseBold", str(bold)))
        break
else:
    raise SystemExit("Keine geeigneten TTF-Schriften gefunden.")

INK = colors.HexColor("#28222d")
PURPLE = colors.HexColor("#504260")
MUTED = colors.HexColor("#646862")
LINE = colors.HexColor("#c6bfce")
LIGHT = colors.HexColor("#eeeaf2")
WIDTH, HEIGHT = A4
MARGIN = 18 * mm
CONTENT_WIDTH = WIDTH - 2 * MARGIN

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(
    "CaseTitle", fontName="CaseBold", fontSize=19, leading=27,
    textColor=PURPLE, spaceAfter=12,
))
styles.add(ParagraphStyle(
    "CaseHeading", fontName="CaseBold", fontSize=13, leading=18,
    textColor=PURPLE, spaceBefore=8, spaceAfter=8,
))
styles.add(ParagraphStyle(
    "CaseQuestion", fontName="CaseBold", fontSize=10, leading=15,
    textColor=INK, spaceBefore=8, spaceAfter=4,
))
styles.add(ParagraphStyle(
    "CaseText", fontName="CaseBody", fontSize=9.5, leading=15,
    textColor=INK, spaceAfter=7,
))
styles.add(ParagraphStyle(
    "CaseNote", fontName="CaseBody", fontSize=8.5, leading=13,
    textColor=MUTED, spaceAfter=8,
))
styles.add(ParagraphStyle(
    "CaseCenter", parent=styles["CaseNote"], alignment=TA_CENTER,
))


def paragraph(text, style="CaseText"):
    return Paragraph(escape(text), styles[style])


def page_header(canvas, document):
    canvas.saveState()
    canvas.setFillColor(PURPLE)
    canvas.rect(0, HEIGHT - 23 * mm, WIDTH, 23 * mm, fill=1, stroke=0)
    canvas.setFillColor(colors.white)
    canvas.setFont("CaseBold", 12)
    canvas.drawString(MARGIN, HEIGHT - 11 * mm, "Pflegebegutachtung: Fallbeispiel Systemintegration")
    canvas.setFont("CaseBody", 8)
    canvas.drawString(MARGIN, HEIGHT - 17 * mm, "Gesprächssimulation und Pflegetagebuch")
    canvas.setFillColor(MUTED)
    canvas.setFont("CaseBody", 7)
    canvas.drawString(MARGIN, 11 * mm, "Pflegegrad-Fragen · Fiktiver Übungsfall · Keine Begutachtungsvorgabe")
    canvas.drawRightString(WIDTH - MARGIN, 11 * mm, f"Seite {document.page}")
    canvas.restoreState()


class DiaryFields(Flowable):
    """A full day's blank, individually labelled PDF form fields."""

    fields = [
        ("datum", "Datum und Wochentag", 23),
        ("nacht", "Nacht: Was geschah? Welche Hilfe war nötig?", 60),
        ("morgen", "Morgen: Was gelang allein? Welche Hilfe war nötig?", 75),
        ("mittag", "Mittag / Nachmittag: Tätigkeit, Unterstützung und Folge", 75),
        ("abend", "Abend: Tätigkeit, Unterstützung und Folge", 75),
        ("haeufigkeit", "Wie oft und wie lange? Wer hat geholfen?", 60),
        ("ohne_hilfe", "Was blieb ohne Hilfe aus? Was gelang selbstständig?", 75),
    ]

    def __init__(self, day):
        super().__init__()
        self.day = day
        self.width = CONTENT_WIDTH
        self.height = sum(height + 19 for _, _, height in self.fields)

    def draw(self):
        y = self.height
        for key, label, height in self.fields:
            y -= 10
            self.canv.setFont("CaseBold", 8)
            self.canv.setFillColor(INK)
            self.canv.drawString(0, y, label)
            y -= height + 5
            options = {}
            if key != "datum":
                options["fieldFlags"] = "multiline"
            self.canv.acroForm.textfieldRelative(
                name=f"tag_{self.day}_{key}",
                tooltip=f"Tag {self.day}: {label}",
                x=0, y=y, width=self.width, height=height,
                fontName="Helvetica", fontSize=9, borderColor=LINE,
                fillColor=colors.white, textColor=INK, borderWidth=0.6,
                forceBorder=True, maxlen=1000, **options,
            )
            y -= 4


WEEK = [
    ("Montag · mittlere Tagesform", [
        ("Morgen", "Mr. X ist wach, bleibt aber zunächst liegen. Seine Partnerin spricht ihn an und erinnert nach einiger Zeit erneut an das Aufstehen. Er steht selbst auf, wäscht sich und zieht sich selbst an."),
        ("Mittag", "Die Partnerin erinnert an das Essen und stellt eine Mahlzeit bereit. Mr. X isst und trinkt selbst. Ohne Erinnerung hätte er das Essen nach eigener Einschätzung wahrscheinlich aufgeschoben."),
        ("Nachmittag", "Ein Brief macht ihm Angst. Seine Partnerin setzt sich zu ihm, beruhigt ihn und liest den ersten Abschnitt mit ihm. Sie ordnen die nächsten Schritte gemeinsam; danach braucht er Ruhe."),
        ("Abend", "Die Partnerin stellt das verordnete Medikament nach dem bestehenden Plan bereit und erinnert an die Einnahme. Mr. X nimmt es selbst."),
    ]),
    ("Dienstag · schwerer Tag", [
        ("Nacht", "Mr. X wird unruhig und findet allein nicht zur Ruhe. Seine Partnerin spricht etwa zehn Minuten beruhigend mit ihm. Das ist eine Nacht mit persönlicher Hilfe, nicht nur schlechter Schlaf."),
        ("Morgen", "Mehrere Ansprachen sind nötig, bevor Mr. X selbst aufsteht. Seine Partnerin erinnert an das Duschen und legt Kleidung bereit. Waschen, Abtrocknen und Anziehen führt er körperlich selbst aus."),
        ("Mittag", "Die Partnerin erinnert an die Mahlzeit und das Medikament nach Plan. Mr. X isst und nimmt das bereitgestellte Medikament selbst."),
        ("Nachmittag und Abend", "Vor einem Telefonat ist er angespannt. Seine Partnerin hilft, die wichtigsten Punkte zu ordnen, und beruhigt ihn. Das Gespräch führt er selbst; anschließend legt er sich hin."),
    ]),
    ("Mittwoch · besserer Tag", [
        ("Morgen", "Nach einer Erinnerung steht Mr. X selbst auf und erledigt die Körperpflege. Die Partnerin unterstützt beim Sortieren der Tagesaufgaben."),
        ("Mittag", "Sie erinnert an das Essen und an das Medikament nach Plan. Mr. X isst und nimmt es selbst."),
        ("Nachmittag", "Er räumt ungefähr zehn Minuten lang selbst einige Dinge weg. Danach macht er eine Pause. Größere Haushaltsaufgaben übernimmt seine Partnerin."),
        ("Abend", "Mr. X kann einen kurzen Kontakt selbst beantworten. Ein längeres Formular bleibt liegen und wird für einen anderen Tag eingeplant."),
    ]),
    ("Donnerstag · mittlere Tagesform", [
        ("Morgen", "Die Partnerin spricht Mr. X an und teilt den Tagesbeginn mit ihm in kleine Schritte. Er steht selbst auf und zieht sich selbst an."),
        ("Mittag", "Vor dem Therapietermin erinnert sie an die Mahlzeit und das Medikament nach Plan. Sie hilft, Unterlagen und Anliegen zu ordnen."),
        ("Nachmittag", "Vor dem Termin ist Mr. X ängstlich. Seine Partnerin beruhigt und begleitet ihn. Im Termin spricht er selbst. Auf dem Heimweg ist er erschöpft; zu Hause ruht er mehrere Stunden."),
        ("Abend", "Die Partnerin übernimmt eine liegen gebliebene Haushaltsaufgabe und erinnert ihn an eine Mahlzeit. Er isst selbst."),
    ]),
    ("Freitag · schwerer Tag", [
        ("Nacht", "Mr. X ist stark angespannt und kann allein nicht zur Ruhe kommen. Seine Partnerin spricht ungefähr zehn bis fünfzehn Minuten mit ihm."),
        ("Morgen", "Er sitzt lange auf der Bettkante. Die Partnerin spricht ihn wiederholt an und bleibt bei ihm, bis er den ersten Schritt beginnt. Aufstehen und Waschen gelingen dann körperlich allein."),
        ("Mittag", "Sie erinnert an Essen und an das Medikament nach Plan. Mr. X nimmt beides selbst zu sich."),
        ("Nachmittag und Abend", "Ein Schreiben löst erneut Angst aus. Seine Partnerin beruhigt ihn und verschiebt die Bearbeitung mit ihm. Ohne diese Hilfe hätte er den Brief nicht geöffnet."),
    ]),
    ("Samstag · besserer Tag", [
        ("Morgen", "Nach einem Anstoß steht Mr. X selbst auf. Seine Partnerin erinnert an das Duschen und legt frische Kleidung bereit. Er duscht und zieht sich selbst an."),
        ("Mittag", "Sie erinnert an die Mahlzeit und an das Medikament nach Plan. Er isst und nimmt es selbst."),
        ("Nachmittag", "Mr. X erledigt mit einer Pause eine kleine Aufgabe. Seine Partnerin übernimmt den größeren Einkauf; er hilft beim Auspacken."),
        ("Abend", "Eine kurze Unterhaltung zu Hause gelingt. Für den nächsten Tag besprechen beide zwei einfache Vorhaben."),
    ]),
    ("Sonntag · mittlere Tagesform", [
        ("Morgen", "Die Partnerin erinnert an den Tagesbeginn und fragt später nach. Mr. X steht selbst auf, wäscht sich und zieht sich an."),
        ("Mittag", "Sie erinnert an die Mahlzeit und das Medikament nach Plan. Mr. X isst und nimmt es selbst."),
        ("Nachmittag", "Eine Nachricht bleibt zunächst liegen. Mit einem Anstoß seiner Partnerin formuliert Mr. X eine kurze Antwort selbst."),
        ("Abend", "Beide ordnen die nächste Woche. Seine Partnerin behält Termine und Fristen im Blick; Mr. X benennt selbst, welche Anliegen ihm wichtig sind."),
    ]),
]


def build():
    questions = json.loads((ROOT / "questions.json").read_text(encoding="utf-8"))
    if len(questions) != 100:
        raise ValueError("Für dieses Fallbeispiel werden die 100 vorhandenen Fragen erwartet.")

    story = [
        paragraph("Der Hausbesuch bei Mr. X", "CaseTitle"),
        paragraph("Ausführliche Fragesimulation zur Pflegebegutachtung mit Pflegetagebuch", "CaseHeading"),
        paragraph(
            "Mr. X ist im Übungsfall 34 Jahre alt und arbeitete zuletzt als Fachinformatiker "
            "für Systemintegration. Er lebt mit seiner Partnerin zusammen und berichtet von "
            "Depression, Ängsten, Schlafproblemen, Erschöpfung sowie Konzentrations- und "
            "Gedächtnisproblemen. Seine Partnerin unterstützt ihn bei der Tagesstruktur, "
            "Mahlzeiten, Terminen und belastenden Situationen."
        ),
        paragraph(
            "Er kann selbst gehen, Treppen steigen, sprechen und viele Handgriffe körperlich "
            "ausführen. Das Beginnen, Planen und regelmäßige Durchhalten gelingen ihm häufig "
            "nur mit Unterstützung. Im Begutachtungsgespräch kann er sich zeitweise "
            "zusammennehmen; Vorbereitung und Erschöpfung danach gehören ebenfalls zum Bild."
        ),
        paragraph(
            "Wichtig: Dies ist derselbe fiktiv ergänzte Übungsfall wie in der Fragesimulation "
            "und in der Pflege-App, kein Bericht über tatsächlich nachgewiesene Ereignisse. "
            "Häufigkeiten, Abläufe, Antworten und die Tagebuchwoche sind Übungsangaben. "
            "Für eine echte Begutachtung ausschließlich die eigene Situation wahrheitsgemäß "
            "beschreiben; nichts ungeprüft übernehmen."
        ),
        paragraph("So ist das Dokument aufgebaut", "CaseHeading"),
        paragraph(
            "Zuerst erklärt eine kurze Übersicht die sechs Begutachtungsbereiche. Es folgen "
            "die 100 vorhandenen Fragen und Beispielantworten, nach Themen geordnet. "
            "Am Ende stehen eine ausgefüllte fiktive Tagebuchwoche und sieben leere "
            "Tagesseiten für eigene Beobachtungen."
        ),
        paragraph(
            "Fragen, Antworttexte und Tagebuch ersetzen weder eine Begutachtung noch eine "
            "individuelle Beratung. Eine Diagnose oder dieses Beispiel ergibt keinen bestimmten "
            "Pflegegrad. Die Pflegekasse entscheidet nach der Begutachtung."
        ),
        PageBreak(),
        paragraph("Worauf bei der Pflegebegutachtung geachtet wird", "CaseHeading"),
        paragraph(
            "Modul 1 – Mobilität: körperliche Bewegungen wie Aufstehen, Gehen und Treppensteigen "
            "betrachten. Schwierigkeiten beim Anfangen wegen fehlenden Antriebs sind davon zu unterscheiden."
        ),
        paragraph(
            "Modul 2 – Kognitive und kommunikative Fähigkeiten: etwa Orientierung, Erinnern, "
            "Entscheidungen und mehrschrittige Alltagshandlungen betrachten. Einzelne vergessene "
            "Schritte bedeuten nicht automatisch eine allgemeine Desorientierung."
        ),
        paragraph(
            "Modul 3 – Verhaltensweisen und psychische Problemlagen: konkrete notwendige aktive "
            "Hilfe bei psychischen Belastungen und deren Häufigkeit beschreiben. Schlechter Schlaf "
            "allein ist nicht gleich nächtlicher Hilfebedarf."
        ),
        paragraph(
            "Modul 4 – Selbstversorgung: Waschen, Anziehen, Essen und Trinken einzeln betrachten. "
            "Auch notwendige Aufforderung oder Anleitung beschreiben, nicht nur körperliche Hilfe."
        ),
        paragraph(
            "Modul 5 – Krankheits- und therapiebedingte Anforderungen: für Medikamente und Termine "
            "festhalten, welche Hilfe bei welcher Maßnahme wie häufig notwendig ist."
        ),
        paragraph(
            "Modul 6 – Alltagsleben und soziale Kontakte: Tagesablauf, Beschäftigung, Planung und "
            "Kontakte beschreiben, einschließlich der Hilfe beim Beginnen und Umsetzen."
        ),
        paragraph(
            "Für die Gesamtbewertung zählt aus Modul 2 und 3 nur der höhere gewichtete Wert. "
            "Haushalt und außerhäusliche Aktivitäten werden ergänzend erfasst, haben aber keinen "
            "eigenen gewichteten Modulblock. Der Hilfebedarf muss voraussichtlich mindestens "
            "sechs Monate bestehen. Entscheidend sind die tatsächlichen Verhältnisse."
        ),
        paragraph(
            "Hilfreiche Antwortstruktur: Was ist passiert? Was gelang allein? Was musste eine "
            "andere Person konkret tun? Wie oft und wie lange? Was wäre ohne Hilfe ausgefallen? "
            "Gute und schlechte Tage sowie notwendige, aber nicht verfügbare Hilfe festhalten."
        ),
        PageBreak(),
    ]

    previous_category = None
    for number, item in enumerate(questions, 1):
        if item["c"] != previous_category:
            if previous_category is not None:
                story.append(PageBreak())
            story.append(paragraph(item["c"], "CaseHeading"))
            previous_category = item["c"]
        story.append(KeepTogether([
            paragraph(f"{number:02d}. {item['q']}", "CaseQuestion"),
            paragraph(f"Mr. X: „{item['a']}“"),
        ]))

    story.extend([
        PageBreak(),
        paragraph("Pflegetagebuch: eine fiktive Beispielwoche", "CaseTitle"),
        paragraph(
            "Die folgenden Einträge veranschaulichen denselben Übungsfall. Die Woche ist "
            "frei gestaltet und kein echtes oder datiertes Tagebuch. Sie zeigt zwei bessere, "
            "zwei schwere und drei mittlere Tage. Alle geschilderten Hilfen und Uhrzeiten "
            "sind Beispiele, keine Vorgaben für die eigene Dokumentation."
        ),
        paragraph(
            "Die Partnerin hilft täglich beim Tagesbeginn, bei Mahlzeiten und beim Umgang "
            "mit dem Medikament nach bestehendem Plan. In dieser Beispielwoche ist aktive "
            "Hilfe wegen Ängsten an vier Tagen und nachts an zwei Tagen beschrieben; Duschen "
            "findet an zwei Tagen statt. Es handelt sich nicht um eine Punkteberechnung."
        ),
    ])
    for day, entries in WEEK:
        story.append(PageBreak())
        story.append(paragraph(day, "CaseHeading"))
        story.append(paragraph("Fiktiver Tagebucheintrag – nicht als tatsächliche Beobachtung übernehmen.", "CaseNote"))
        for when, entry in entries:
            story.append(KeepTogether([
                paragraph(when, "CaseQuestion"),
                paragraph(entry),
            ]))

    for day in range(1, 8):
        story.extend([
            PageBreak(),
            paragraph(f"Mein Pflegetagebuch · Tag {day}", "CaseHeading"),
            paragraph(
                "Eigene Beobachtungen eintragen: selbstständige Schritte, konkrete notwendige "
                "Hilfe, Häufigkeit und Folgen ohne Hilfe. Nicht jede Zeile muss ausgefüllt werden.",
                "CaseNote",
            ),
            DiaryFields(day),
        ])

    document = SimpleDocTemplate(
        str(OUTPUT), pagesize=A4, leftMargin=MARGIN, rightMargin=MARGIN,
        topMargin=30 * mm, bottomMargin=18 * mm,
        title="Pflegebegutachtung Systemintegrator mit Pflegetagebuch",
        author="Andreas und Ricarda",
    )
    document.build(story, onFirstPage=page_header, onLaterPages=page_header)
    print(f"Erstellt: {OUTPUT}")


if __name__ == "__main__":
    build()
