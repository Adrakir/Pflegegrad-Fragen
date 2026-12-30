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
 // Konkrete Organisationsschritte, unabhängig von einer Leistungsbewilligung.
 const actions={
  antrag:['Eigene Pflegekasse und gewünschten Kontaktweg notieren.','Wichtige Alltagsbeispiele und bereits vorhandene Unterlagen sammeln.','Den nächsten Schritt im Verfahren und Unterstützung bis zur Entscheidung erfragen.'],
  alltag:['Zwei oder drei besonders belastende Alltagstätigkeiten benennen.','Passende Anbieter nach konkreten Tätigkeiten und Verfügbarkeit fragen.','Anerkennung, Zahlungsweg und schriftliches Kostenangebot vor Auftrag klären.'],
  struktur:['Situationen mit benötigter Erinnerung, Anleitung oder Begleitung kurz notieren.','Mit der betroffenen Person besprechen, welche Unterstützung erwünscht ist.','Mit einer geeigneten Beratungsstelle besprechen, wie die Hilfe organisiert werden kann.'],
  pflege:['Gewünschte regelmäßige Unterstützung und vorhandene Hilfe gegenüberstellen.','Mit geeigneten Diensten besprechen, welche Aufgaben und Zeiten möglich sind.','Leistungsumfang, Kosten und mögliche Eigenanteile von Kasse und Dienst klären lassen.'],
  tagespflege:['Wünsche an Tagesablauf, Betreuung, Ruhe und Fahrt festhalten.','Geeignete Einrichtungen nach Platz, Zeiten und Besichtigungsmöglichkeit fragen.','Kostenaufstellung, Erstattungsweg und mögliche Eigenanteile vor Vereinbarung klären.'],
  ersatz:['Zeiten und notwendige Hilfe bei Ausfall der Pflegeperson notieren.','Mit der betroffenen Person und Beratung mögliche Ersatzpersonen oder Dienste besprechen.','Verfügbarkeit, Kostenübernahme und eine verlässliche Vertretungsvereinbarung klären.'],
  wohnen:['Konkrete Barrieren in Wohnung und Alltag beschreiben.','Beratungs- oder Besichtigungstermin zur Eignung von Anpassungen und Hilfsmitteln erfragen.','Zuständigkeit, Kosten und erforderliche Klärungen vor Kauf oder Umbau prüfen lassen.'],
  abrechnung:['Vorhandene Bescheide, Rechnungen und bewilligte Leistungen bereitlegen.','Verfügbaren Leistungsstand, Abrechnungsweg und erforderliche Belege bestätigen lassen.','Angebot oder Rechnung mit geklärtem Leistungsumfang und eigenen Kosten vergleichen.'],
  bescheid:['Bescheid, Gutachten (falls vorhanden) und relevante Daten zusammenstellen.','Konkrete Abweichungen zwischen Gutachten und tatsächlicher Hilfe oder Veränderungen notieren.','Zeitnah geeignete Beratung zur Vorgehensweise und zu möglichen Fristen einholen.']
 };
 function actionModel(selected,marked,priority){
  const active=topics.filter(id=>Array.isArray(selected)&&selected.includes(id));
  const order=active.includes(priority)?[priority,...active.filter(id=>id!==priority)]:active;
  const groups=order.map(id=>({id,steps:actions[id].map((text,index)=>({key:id+'-'+index,text,done:Array.isArray(marked)&&marked.includes(id+'-'+index)}))}));
  const tasks=groups.flatMap(g=>g.steps),done=tasks.filter(t=>t.done).length;
  return {groups,total:tasks.length,done,priority:active.includes(priority)?priority:'',first:groups[0]?.steps.find(t=>!t.done)||null};
 }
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
 if(typeof module==='object'&&module.exports){module.exports={model,topics,examples,actions,actionModel};return}
 const $=id=>document.getElementById(id),root=$('beratungsweg');
 if(!root)return;
 const cards=[...root.querySelectorAll('.bn-card')],options=$('bn-options'),checks=[];
 for(const card of cards){
  const label=document.createElement('label'),input=document.createElement('input'),span=document.createElement('span'),strong=document.createElement('strong'),small=document.createElement('small');
  label.className='bn-option';input.type='checkbox';input.value=card.dataset.need;strong.textContent=card.dataset.label;small.textContent=card.dataset.hint;span.append(strong,small);label.append(input,span);options.append(label);checks.push(input);
 }
 const stage=$('bn-stage'),year=$('bn-year'),status=$('bn-result-count'),exportStatus=$('bn-export-status'),fallback=$('bn-copy-fallback');
 let current,exampleId=null;
 const taskPanel=$('bn-action-plan'),prioritySelect=$('bn-priority'),note=$('bn-next-note'),taskGroups=$('bn-task-groups'),actionStatus=$('bn-action-status'),actionFallback=$('bn-action-fallback');
 const marked=new Set(),taskRows=new Map();let priority='',actionRevision=0;
 const cardById=new Map(cards.map(c=>[c.dataset.need,c]));
 const labelFor=id=>cardById.get(id).dataset.label;
 // Every task control is created once. Checking does not rebuild or move the focused item.
 for(const id of topics){
  const group=document.createElement('fieldset'),head=document.createElement('legend'),list=document.createElement('div');
  group.className='bn-task-group';group.hidden=true;head.textContent=labelFor(id);list.className='bn-task-list';group.append(head,list);
  actions[id].forEach((text,index)=>{
   const label=document.createElement('label'),input=document.createElement('input'),span=document.createElement('span');
   input.type='checkbox';input.dataset.bnTask=id+'-'+index;span.textContent=text;label.append(input,span);list.append(label);
  });taskRows.set(id,group);taskGroups.append(group);
 }
 function planDirty(){return marked.size>0||Boolean(priority)||Boolean(note.value.trim())}
 function clearPlan(){marked.clear();priority='';note.value='';taskPanel.open=false}
 function invalidateActionExport(){actionRevision++;actionStatus.textContent='';actionFallback.hidden=true;actionFallback.value=''}
 function updateActions(reorder=false){
  const plan=actionModel(current.selected,[...marked],priority);
  taskPanel.hidden=plan.total===0;
  if(reorder){
   prioritySelect.replaceChildren(new Option('Noch keine Priorität gesetzt',''));
   for(const id of current.selected)prioritySelect.add(new Option(labelFor(id),id));
   prioritySelect.value=plan.priority;
   for(const group of plan.groups)taskGroups.append(taskRows.get(group.id));
   for(const id of topics)if(!current.selected.includes(id))taskGroups.append(taskRows.get(id));
  }
  for(const [id,row] of taskRows){row.hidden=!current.selected.includes(id);for(const input of row.querySelectorAll('input'))input.checked=marked.has(input.dataset.bnTask)}
  $('bn-task-progress').max=plan.total||1;$('bn-task-progress').value=plan.done;
  $('bn-task-summary').textContent=plan.total?'('+plan.done+'/'+plan.total+')':'';
  $('bn-task-status').textContent=plan.done+' von '+plan.total+' ausgewählten Aufgaben abgehakt.';
  const first=$('bn-first-step');first.hidden=!plan.priority;
  first.textContent=plan.priority?(plan.first?'Als Nächstes in „'+labelFor(plan.priority)+'“: '+plan.first.text:'Alle vorgeschlagenen Aufgaben in „'+labelFor(plan.priority)+'“ sind abgehakt. Prüfen Sie, ob noch etwas offen ist.'): '';
  const ex=$('bn-plan-example');ex.hidden=!exampleId;ex.textContent=exampleId?'FIKTIVES LERNBEISPIEL – '+examples[exampleId].name+'. Für Ihre eigene Planung bitte zurücksetzen.':'';
  invalidateActionExport();
 }
 function actionText(){
  const plan=actionModel(current.selected,[...marked],priority);
  const lines=[exampleId?'FIKTIVES LERNBEISPIEL – '+examples[exampleId].name:'MEIN ARBEITSPLAN – PFLEGE UND ALLTAG','Organisationshilfe, keine Leistungsbewilligung.','','Ausgangssituation: '+stage.selectedOptions[0].textContent,'Leistungszeitraum: '+year.selectedOptions[0].textContent,'Priorität: '+(plan.priority?labelFor(plan.priority):'Noch offen'),plan.done+' von '+plan.total+' ausgewählten Aufgaben abgehakt.',''];
  for(const group of plan.groups){lines.push(labelFor(group.id));for(const task of group.steps)lines.push((task.done?'[x] ':'[ ] ')+task.text);lines.push('')}
  if(note.value.trim())lines.push('Eigener nächster Schritt:',note.value.trim(),'');
  lines.push('Nur ausgewählte Themen. Abgehakte Aufgaben dokumentieren Ihren eigenen Bearbeitungsstand.');
  return lines.join('\n');
 }
 function downloadText(text,filename){const blob=new Blob([text],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;a.hidden=true;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}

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
  updateActions(true);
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
 root.addEventListener('change',e=>{
  if(e.target===stage||e.target===year||checks.includes(e.target))update();
  else if(e.target===prioritySelect){priority=prioritySelect.value;updateActions(true)}
  else if(e.target.dataset.bnTask){if(e.target.checked)marked.add(e.target.dataset.bnTask);else marked.delete(e.target.dataset.bnTask);updateActions()}
 });
 note.addEventListener('input',invalidateActionExport);
 $('bn-action-download').addEventListener('click',()=>{downloadText(actionText(),'Meine_Naechsten_Schritte_Pflege.txt');actionStatus.textContent='Arbeitsplan zum Speichern bereitgestellt.'});
 $('bn-action-copy').addEventListener('click',async()=>{const text=actionText(),revision=actionRevision;try{await navigator.clipboard.writeText(text);if(revision===actionRevision)actionStatus.textContent='Arbeitsplan kopiert.'}catch{if(revision!==actionRevision)return;actionFallback.value=text;actionFallback.hidden=false;actionFallback.focus();actionFallback.select();actionStatus.textContent='Text ausgewählt. Bitte mit der Kopierfunktion Ihres Geräts kopieren.'}});
 $('bn-action-print').addEventListener('click',()=>{const panel=$('bn-print-plan'),output=$('bn-print-text');output.textContent=actionText();panel.hidden=false;document.body.classList.add('bn-printing');try{window.print()}finally{document.body.classList.remove('bn-printing');panel.hidden=true;output.textContent=''}});

 $('bn-all').addEventListener('click',()=>{checks.forEach(x=>x.checked=true);update()});
 $('bn-reset').addEventListener('click',()=>{if(planDirty()&&!window.confirm('Auswahl, Aufgabenmarkierungen, Priorität und Notiz wirklich zurücksetzen?'))return;clearPlan();exampleId=null;stage.value='';year.value='';checks.forEach(x=>x.checked=false);update()});
 for(const b of root.querySelectorAll('[data-bn-example]')){b.hidden=false;b.addEventListener('click',()=>{
  const ex=examples[b.dataset.bnExample];if(!ex)return;
  if(planDirty()&&!window.confirm('Lernbeispiel wechseln? Eigene Aufgabenmarkierungen, Priorität und Notiz werden gelöscht.'))return;clearPlan();
  exampleId=b.dataset.bnExample;stage.value=ex.stage;year.value=ex.year;checks.forEach(x=>x.checked=ex.needs.includes(x.value));update();status.textContent='Fiktiver Beispielfall ausgewählt. '+status.textContent;$('bn-result-title').scrollIntoView({block:'start'});
 })}
 $('bn-download').addEventListener('click',()=>{downloadText(textPlan(),'Meine_Gespraechsliste_Pflege.txt');exportStatus.textContent='Gesprächsliste zum Speichern bereitgestellt.'});
 $('bn-copy').addEventListener('click',async()=>{const plan=textPlan(),selection=current;try{await navigator.clipboard.writeText(plan);if(current===selection)exportStatus.textContent='Gesprächsliste kopiert.'}catch{if(current!==selection)return;fallback.value=plan;fallback.hidden=false;fallback.focus();fallback.select();exportStatus.textContent='Text ausgewählt. Bitte mit der Kopierfunktion Ihres Geräts kopieren.'}});
 $('bn-controls').hidden=false;update();
})();
