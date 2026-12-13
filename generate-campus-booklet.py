"""Generate the printable Campus learning book and separate solutions (optional)."""
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.utils import ImageReader
from xml.sax.saxutils import escape
import json
R=Path(__file__).parent
D=json.loads((R/'campus-data.json').read_text())
W,H=A4
green=HexColor('#285e57');ink=HexColor('#23382f');muted=HexColor('#52665e');pale=HexColor('#edf4f0')
def para(c,txt,x,y,width=505,size=12,leading=17,bold=False,color=ink):
 s=ParagraphStyle('x',fontName='Helvetica-Bold' if bold else 'Helvetica',fontSize=size,leading=leading,textColor=color)
 p=Paragraph(escape(txt),s);_,h=p.wrap(width,1000);p.drawOn(c,x,y-h);return y-h
def frame(c,num,kind):
 c.setFillColor(green);c.rect(0,H-15,W,15,fill=1,stroke=0)
 c.setFont('Helvetica-Bold',11);c.setFillColor(green);c.drawString(45,H-43,'WEIDENHERZ  |  PFLEGECAMPUS')
 c.setFont('Helvetica',10);c.setFillColor(muted);c.drawRightString(W-45,H-43,kind)
 c.setStrokeColor(HexColor('#d2dfd7'));c.line(45,48,W-45,48)
 c.setFont('Helvetica',9);c.drawString(45,31,'Fiktive Lernfälle · Ergänzung zur Ausbildung · 13.12.2026');c.drawRightString(W-45,31,str(num))
def lines(c,y,count=4):
 c.setStrokeColor(HexColor('#cbdad1'))
 for i in range(count):c.line(45,y-i*22,W-45,y-i*22)
 return y-count*22-14
def box(c,y,label,txt):
 c.setFillColor(pale);c.roundRect(45,y-86,W-90,86,9,stroke=0,fill=1)
 para(c,label,57,y-11,W-114,12,16,True,green)
 return para(c,txt,57,y-34,W-114,12,17)-22
for solutions in [False,True]:
 name='Weidenherz_Pflegecampus_Loesungen.pdf' if solutions else 'Weidenherz_Pflegecampus_Arbeitsheft.pdf';c=canvas.Canvas(str(R/'formulare'/name),pagesize=A4,pageCompression=1,invariant=1);c.setTitle(name)
 title='Lösungsheft' if solutions else 'Arbeitsheft';frame(c,1,title)
 y=para(c,'Pflege verstehen. Gemeinsam handeln.',45,H-90,505,30,36,True,green)
 y=para(c,title+' · Elf Lernfelder in drei Lernjahren',45,y-20,505,17,23,True)
 hero=R/'assets/campus-lernen.webp';c.drawImage(ImageReader(str(hero)),45,y-18-235,width=505,height=235,mask='auto',preserveAspectRatio=True,anchor='c')
 y-=280
 y=para(c,'Elf realitätsnahe Aufgaben mit drei Lernstufen: Verstehen, Begründen und Vernetzen. Alle Fälle sind fiktiv. Das Heft ist ergänzendes Lernmaterial, kein staatlicher Ausbildungs- oder Prüfungsnachweis.',45,y,505,13,19)
 y=para(c,'Quelle: Rahmenpläne der Fachkommission nach § 53 PflBG, BIBB (2020). https://www.bibb.de/dienst/publikationen/de/16560',45,y-25,505,10,14,color=muted)
 c.showPage()
 for i,r in enumerate(D['lessons'],2):
  frame(c,i,title);y=para(c,'CE '+r[0]+' · Lernjahr '+r[2],45,H-75,505,12,16,True,green)
  y=para(c,r[1],45,y-10,505,24,29,True)
  y=box(c,y-18,'Fiktive Lernsituation',r[4])
  if solutions:
   y=para(c,'Musterbegründung',45,y-15,505,15,20,True,green);y=para(c,r[5],45,y-9)
   y=para(c,'Erwartungshorizont',45,y-25,505,15,20,True,green)
   for txt in ['1. Beschreibt die Situation sachlich und benennt die vorhandenen Ressourcen.','2. Bezieht die betroffene Person mit ihren Wünschen ein und begründet die Unterstützung.','3. Formuliert ein überprüfbares Ziel und benennt Zuständigkeit sowie Grenzen der eigenen Kompetenz.','4. Beschreibt, wie die vereinbarte Maßnahme beobachtet und gemeinsam ausgewertet wird.']:
    y=para(c,txt,45,y-13)
   y=para(c,'Auswahlfrage: angemessenes Vorgehen',45,y-25,505,15,20,True,green);y=para(c,r[7],45,y-9)
   y=para(c,'Die Lösung ist ein Diskussionsvorschlag. Weitere fachlich begründete Antworten sind möglich.',45,y-20,505,10,14,color=muted)
  else:
   for label,txt in [('Stufe 1 – Verstehen','Erklären Sie das zentrale Prinzip: '+r[3]+'.'),('Stufe 2 – Begründen','Nennen und begründen Sie zwei Handlungsschritte; berücksichtigen Sie die Wünsche der Person.'),('Stufe 3 – Vernetzen','Formulieren Sie Ziel, Zuständigkeit, Evaluation und eine Grenze Ihrer eigenen Kompetenz.')]:
    y=para(c,label,45,y-13,505,14,18,True,green);y=para(c,txt,45,y-6,505,11,15);y=lines(c,y-20,4)
  assert y>60,(r[0],y)
  c.showPage()
 c.save()
 print(name)
