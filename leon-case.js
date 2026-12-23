(function(){
'use strict';
const dataEl=document.getElementById('leon-data');if(!dataEl)return;
const model=JSON.parse(dataEl.textContent);const E=window.CareCalculator;
const modules=model.modules;const caseData=model.caseData;
const q=id=>document.getElementById(id);
let answers={},controls={};
const copy=o=>JSON.parse(JSON.stringify(o));
const el=(tag,txt,cls)=>{const a=document.createElement(tag);if(txt!==undefined)a.textContent=txt;if(cls)a.className=cls;return a;};
const choices={independence:[['0','Selbstständig'],['1','Überwiegend selbstständig'],['2','Überwiegend unselbstständig'],['3','Unselbstständig']],cognition:[['0','Vorhanden'],['1','Größtenteils vorhanden'],['2','In geringem Maß vorhanden'],['3','Nicht vorhanden']],behavior:[['0','Nie / sehr selten'],['1','Selten'],['3','Häufig'],['5','Täglich']],frequency:[['0','Keine personelle Hilfe'],['help','Personelle Hilfe erforderlich']],continence:[['na','Nicht zutreffend'],['0','Selbstständig'],['1','Überwiegend selbstständig'],['2','Überwiegend unselbstständig'],['3','Unselbstständig']],tube:[['0','Keine / selbstständige Versorgung'],['6','Ausschließlich oder nahezu ausschließlich'],['3','Täglich zusätzlich']]};
const fmt=n=>n.toLocaleString('de-DE',{maximumFractionDigits:2});
let rule={};
Wechsel.picker(rule,v=>{rule=v;update();});
function update(){
 const age=Number(q('leon-age').value), supported=age>=11&&age<18;
 const year=E.ruleYear(rule)||2026;const res=E.calculate({modules},answers,year);
 const duration=q('leon-duration').value,special=q('leon-special').value;
 q('leon-score').textContent=!supported?'Für dieses Alter keine Berechnung. Für unter 11 gelten gesonderte Altersregeln; ab 18 den Erwachsenenrechner nutzen.':!res.complete?res.answered+' von '+res.count+' Kriterien beantwortet. Noch keine Einstufung.':res.uncertain?res.uncertain+' Kriterien als unsicher markiert. Keine Zuordnung.':duration!=='yes'?'Dauer des Bedarfs nicht bestätigt. Keine Pflegegradzuordnung.':special!=='no'?'Besondere Bedarfskonstellation unklar oder möglich – fachlich prüfen lassen. Keine automatische Zuordnung.':'Orientierungswert '+year+(E.ruleYear(rule)?'':' (Beispiel)')+': '+fmt(res.total)+' Punkte · '+(res.grade?'Pflegegrad '+res.grade:'Kein Pflegegrad nach Punkteschwelle')+' (keine amtliche Entscheidung).';
 q('rw-output').innerHTML=supported&&res.complete?Wechsel.comparison(res.modules.map(m=>m.raw),rule,res.confirmed&&duration==='yes'&&special==='no'):'';
 const scores=q('leon-module-scores');scores.replaceChildren();
 if(supported)for(const m of res.modules){const div=el('div',undefined,'leon-module-result');div.append(el('span','Modul '+m.id),el('strong',m.complete?fmt(m.weighted)+' gewichtet':'offen ('+m.answered+'/'+m.count+')'));scores.append(div);}
 for(const c of Object.values(controls)){c.select.disabled=!supported;c.uncertain.disabled=!supported;if(c.count)c.count.disabled=!supported;if(c.unit)c.unit.disabled=!supported;}
}
function selectOptions(items){const s=el('select');s.append(new Option('Bitte auswählen',''));for(const [v,t] of items)s.append(new Option(t,v));return s;}
function showChoice(item,c){const a=answers[item.id]||{};c.select.value=a.choice??'';c.uncertain.checked=a.uncertain===true;if(c.count){c.count.value=a.count??'';c.unit.value=a.unit??(Number(item.id.split('.')[1])>=12?'week':'day');c.freq.hidden=a.choice!=='help';}}
const ctr=q('leon-criteria');
for(const m of modules){const detail=el('details',undefined,'leon-module');detail.append(el('summary','Modul '+m.id+' · '+m.title));for(const item of m.items){
 const box=el('div',undefined,'leon-criterion');const id='leon-c-'+item.id.replace('.','-');const label=el('label',item.id+' '+item.label);label.htmlFor=id;const sel=selectOptions(choices[item.kind]);sel.id=id;box.append(label,sel);
 const unsure=el('input');unsure.type='checkbox';const unsureLabel=el('label',undefined,'leon-uncertain');unsureLabel.append(unsure,document.createTextNode(' Unsicher – fachlich klären'));box.append(unsureLabel);const c={select:sel,uncertain:unsure};controls[item.id]=c;
 const chosen=caseData.criteria.find(x=>x.id===item.id);box.append(el('p','Leon-Begründung: '+chosen.reason));
 function read(){if(!sel.value){delete answers[item.id];}else{const a={choice:sel.value,uncertain:unsure.checked};if(sel.value==='help'){a.count=c.count.value;a.unit=c.unit.value;}answers[item.id]=a;}if(c.freq)c.freq.hidden=sel.value!=='help';update();}
 sel.addEventListener('change',read);unsure.addEventListener('change',read);
 if(item.kind==='frequency'){const f=el('div',undefined,'leon-frequency'),n=el('input');n.type='number';n.min='1';n.max='10000';n.step='1';n.setAttribute('aria-label',item.label+' Anzahl');const idx=Number(item.id.split('.')[1]);const u=el('select');u.setAttribute('aria-label',item.label+' Frequenz');for(const [v,t] of (idx>=13?[['week','pro Woche'],['month','pro Monat']]:[['day','pro Tag'],['week','pro Woche'],['month','pro Monat']]))u.append(new Option(t,v));f.append(n,u);box.append(f);Object.assign(c,{count:n,unit:u,freq:f});n.addEventListener('input',read);u.addEventListener('change',read);}
 detail.append(box);}ctr.append(detail);}
function load(a){answers=copy(a);for(const m of modules)for(const i of m.items)showChoice(i,controls[i.id]);update();}
for(const id of ['leon-age','leon-duration','leon-special'])q(id).addEventListener('change',update);q('leon-reset').addEventListener('click',()=>{q('leon-age').value='11';q('leon-duration').value='yes';q('leon-special').value='no';load(caseData.answers);});q('leon-clear').addEventListener('click',()=>{q('leon-duration').value='';q('leon-special').value='';load({});});load(caseData.answers);
const timeline=[['06:45','Morgenroutine','szene-1','Leon zieht sich an und putzt selbst Zähne.','Bildplan und gezielte Einzelimpulse.'],['07:40','Schulübergang','szene-3','Leon bewegt sich allein.','Vertraute Übergabe und aktive Beruhigung bei Angst.'],['14:20','Nach Schulschluss','szene-2','In ruhiger Umgebung wählt er Modellbau.','Geräusche reduzieren, kurze Hinweise.'],['19:15','Abendpflege','szene-1','Körperliche Wasch- und Ankleideschritte selbst.','Impuls zum Duschen und frischer Kleidung.'],['20:30','Einschlafen','szene-4','Nach Unterstützung kann er schlafen.','Beruhigung, danach ruhige Anwesenheit.'],['02:20','Nächtliches Erwachen','szene-4','Nach Hilfe schläft er in der Modellnacht wieder ein.','Aktive Beruhigung; nicht jede Nacht braucht Hilfe.']];
function showTime(i){const t=timeline[i],out=q('leon-time-output');out.replaceChildren();out.append(el('h3',t[0]+' · '+t[1]));const img=el('img');img.src='./assets/kind-'+t[2]+'.svg';img.alt=t[1]+' – fiktive Illustration';out.append(img,el('p','Selbstständigkeit: '+t[3]),el('p','Personelle Unterstützung: '+t[4]));[...q('leon-timeline').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));}
timeline.forEach((t,i)=>{const b=el('button',t[0]+' · '+t[1],'secondary');b.type='button';b.addEventListener('click',()=>showTime(i));q('leon-timeline').append(b);});showTime(0);
function reiz(noisy){q('leon-reiz').dataset.mode=noisy?'noisy':'quiet';q('leon-noisy').setAttribute('aria-pressed',String(noisy));q('leon-quiet').setAttribute('aria-pressed',String(!noisy));q('leon-reiz-text').textContent=noisy?'Viele Stimmen und Hintergrundgeräusche: Im Modell geht ein Teil der Anweisung verloren.':'Einzelhinweis in ruhiger Umgebung – Leon führt den Schritt selbst aus.';}
q('leon-noisy').addEventListener('click',()=>reiz(true));q('leon-quiet').addEventListener('click',()=>reiz(false));reiz(false);
})();
