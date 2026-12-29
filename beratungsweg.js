/* Bedarfsorientierter Wegweiser; keine Leistungsberechnung, Speicherung oder Übertragung. */
'use strict';
(function(){
 const topics=['antrag','alltag','struktur','pflege','tagespflege','ersatz','wohnen','abrechnung','bescheid'];
 const stages=['','none','pending','1','2','3','4','5','unknown'];
 const years=['','2026','2027'];
 const examples={
  anna:{name:'Anna',stage:'2',year:'',needs:['alltag','struktur','abrechnung']},
  erik:{name:'Erik',stage:'pending',year:'',needs:['antrag','alltag','struktur']},
  samira:{name:'Samira',stage:'3',year:'',needs:['ersatz','pflege','abrechnung']},
  jonas:{name:'Jonas',stage:'1',year:'',needs:['alltag','wohnen','abrechnung']}
 };
 function model(stage,year,needs){
  stage=stages.includes(stage)?stage:'';year=years.includes(year)?year:'';
  const selected=topics.filter(id=>Array.isArray(needs)&&needs.includes(id));
  let guidance='Wenn der Pflegegrad noch nicht bekannt ist, können Sie den Hilfebedarf und mögliche Beratungsangebote unabhängig davon besprechen.';
  if(stage==='none')guidance='Besprechen Sie zunächst einen möglichen Antrag und den aktuell benötigten Hilfebedarf. Die Themen unten sind Fragen, keine Zusage einer Leistung.';
  else if(stage==='pending')guidance='Der Antrag läuft. Halten Sie benötigte Unterstützung, offene Fragen und gegebenenfalls vorhandene Belege fest. Kosten nicht in Erwartung einer unbestätigten Erstattung eingehen.';
  else if(stage==='1')guidance='Bei Pflegegrad 1 gelten andere Leistungswege als bei den Pflegegraden 2 bis 5. Prüfen Sie die zum Leistungsjahr passende Übersicht und einen möglichen Übergangsanspruch; die Themen unten sind keine Leistungszusage.';
  else if(['2','3','4','5'].includes(stage))guidance='Ein Pflegegrad ist angegeben. Lassen Sie den tatsächlichen Leistungsstand, die geeignete Versorgung und verfügbare Beträge bestätigen; die Themen unten stellen keine weitere Bewilligung fest.';
  else if(stage==='unknown')guidance='Bescheid und Gutachten bereitlegen, falls vorhanden. Die Pflegekasse kann den aktuellen Stand erläutern.';
  const yearNote=year==='2026'?'Leistungszeitraum 2026: Die Jahresübersicht und die tatsächlichen Ansprüche prüfen.':year==='2027'?'Leistungszeitraum 2027: Die gesonderte Jahresübersicht und mögliche Übergangsregeln prüfen.':'Leistungsjahr noch offen: Bei jahresabhängigen Leistungen zunächst den Zeitraum und mögliche Übergangsregeln klären.';
  return {stage,year,selected,guidance:guidance+' '+yearNote};
 }
 if(typeof module==='object'&&module.exports){module.exports={model,topics,examples};return}
 const $=id=>document.getElementById(id),root=$('beratungsweg');
 if(!root)return;
 const cards=[...root.querySelectorAll('.bn-card')],options=$('bn-options'),checks=[];
 for(const card of cards){
  const label=document.createElement('label'),input=document.createElement('input'),span=document.createElement('span'),strong=document.createElement('strong'),small=document.createElement('small');
  label.className='bn-option';input.type='checkbox';input.value=card.dataset.need;strong.textContent=card.dataset.label;small.textContent=card.dataset.hint;span.append(strong,small);label.append(input,span);options.append(label);checks.push(input);
 }
 const stage=$('bn-stage'),year=$('bn-year'),status=$('bn-result-count'),exportStatus=$('bn-export-status'),fallback=$('bn-copy-fallback');
 let current,exampleId=null;
 function addLink(parent,label,href){const a=document.createElement('a');a.textContent=label;a.href=href;parent.append(a)}
 function update(){
  current=model(stage.value,year.value,checks.filter(x=>x.checked).map(x=>x.value));
  $('bn-stage-message').textContent=current.guidance;
  const exampleNote=$('bn-example-note');exampleNote.hidden=!exampleId;exampleNote.textContent=exampleId?'Fiktives Lernbeispiel: '+examples[exampleId].name+'. Für einen eigenen Fall zuerst „Auswahl zurücksetzen“ nutzen.':'';
  const links=$('bn-year-links');links.replaceChildren();if(current.year!=='2027')addLink(links,'Leistungsübersicht und Jahresauswahl','#pflegegrade');if(current.year!=='2026')addLink(links,'Leistungen 2027','#leistungen2027');addLink(links,'Antragsjahr und Übergang','#jahreswechsel');
  for(const card of cards)card.hidden=!current.selected.includes(card.dataset.need);
  status.textContent=current.selected.length?current.selected.length+' von '+topics.length+' Themen ausgewählt.':'Keine Themen ausgewählt.';
  $('bn-empty').hidden=current.selected.length>0;
  $('bn-export-box').hidden=!current.selected.length;
  exportStatus.textContent='';fallback.hidden=true;fallback.value='';
 }
 function textPlan(){
  const lines=[exampleId?'FIKTIVES LERNBEISPIEL – '+examples[exampleId].name:'MEINE GESPRÄCHSLISTE – PFLEGE UND ALLTAG','Unverbindliche Vorbereitung, keine Leistungszusage.','','Ausgangssituation: '+stage.selectedOptions[0].textContent,'Leistungszeitraum: '+year.selectedOptions[0].textContent,current.guidance,''];
  for(const card of cards.filter(c=>current.selected.includes(c.dataset.need))){
   lines.push(card.querySelector('h3').textContent,card.querySelector('.bn-contact').textContent);
   for(const li of card.querySelectorAll('.bn-questions li'))lines.push('• '+li.textContent);
   for(const a of card.querySelectorAll('.bn-links a'))lines.push(a.textContent+': '+a.href);
   lines.push('');
  }
  return lines.join('\n');
 }
 root.addEventListener('change',e=>{if(e.target===stage||e.target===year||checks.includes(e.target))update()});
 $('bn-all').addEventListener('click',()=>{checks.forEach(x=>x.checked=true);update()});
 $('bn-reset').addEventListener('click',()=>{exampleId=null;stage.value='';year.value='';checks.forEach(x=>x.checked=false);update()});
 for(const b of root.querySelectorAll('[data-bn-example]')){b.hidden=false;b.addEventListener('click',()=>{
  const ex=examples[b.dataset.bnExample];if(!ex)return;
  exampleId=b.dataset.bnExample;stage.value=ex.stage;year.value=ex.year;checks.forEach(x=>x.checked=ex.needs.includes(x.value));update();status.textContent='Fiktiver Beispielfall ausgewählt. '+status.textContent;$('bn-result-title').scrollIntoView({block:'start'});
 })}
 $('bn-download').addEventListener('click',()=>{const blob=new Blob([textPlan()],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Meine_Gespraechsliste_Pflege.txt';a.hidden=true;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);exportStatus.textContent='Gesprächsliste zum Speichern bereitgestellt.'});
 $('bn-copy').addEventListener('click',async()=>{const plan=textPlan(),selection=current;try{await navigator.clipboard.writeText(plan);if(current===selection)exportStatus.textContent='Gesprächsliste kopiert.'}catch{if(current!==selection)return;fallback.value=plan;fallback.hidden=false;fallback.focus();fallback.select();exportStatus.textContent='Text ausgewählt. Bitte mit der Kopierfunktion Ihres Geräts kopieren.'}});
 $('bn-controls').hidden=false;update();
})();
