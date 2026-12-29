'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const filters=$('mz-filters'),query=$('mz-query'),cat=$('mz-category'),target=$('mz-target'),age=$('mz-age'),mode=$('mz-mode');
 const cards=[...document.querySelectorAll('.mz-contact')];
 const normalize=s=>s.toLocaleLowerCase('de-DE').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss');
 const fold=s=>normalize(s).replace(/ae/g,'a').replace(/oe/g,'o').replace(/ue/g,'u').replace(/[–—−]/g,'-');
 const index=cards.map(el=>({el,text:fold(el.textContent)}));
 const chapters=[...document.querySelectorAll('.mz-chapter')].map(el=>({el,text:fold(el.textContent)}));
 const selected=new Set(),onlySaved=$('mz-only-saved'),contactStages=new Map();
 const stages=[['','Offen / nicht angegeben'],['vorbereitet','Anfrage vorbereitet'],['angefragt','Selbst angefragt'],['antwort','Antwort erhalten'],['termin','Termin selbst vereinbart'],['pause','Derzeit nicht passend']];
 const stageLabel=id=>stages.find(([key])=>key===contactStages.get(id))?.[1]||stages[0][1];
 function prepareDraft(id){const el=$(id),question=el.querySelector('details p').textContent.replace(/\s*\[\d+(?:[–,\s]+\d+)*\]/g,'').trim().replace(/^[„“]|[“”]$/g,'');$('mz-draft-text').value=['Guten Tag,','ich möchte mich unverbindlich über Ihr Angebot informieren.','',question,'','Könnten Sie mir bitte schriftlich mitteilen, welche Voraussetzungen, Kosten und gegebenenfalls Wartezeiten bestehen?','','Vielen Dank und freundliche Grüße','[Name]'].join('\n');draftBox.showModal();$('mz-draft-text').focus()}
 function chapterFilter(){const words=fold($('mz-chapter-query').value.trim()).split(/\s+/).filter(Boolean);let n=0;for(const {el,text} of chapters){el.hidden=!words.every(w=>text.includes(w));if(!el.hidden)n++}$('mz-chapter-count').textContent=n+' von '+chapters.length+' Kapiteln'+(n?'':' – anderes Stichwort versuchen.')}
 $('mz-chapter-filter').hidden=false;$('mz-chapter-query').addEventListener('input',chapterFilter);$('mz-chapter-reset').addEventListener('click',()=>{$('mz-chapter-query').value='';chapterFilter();$('mz-chapter-query').focus()});
 for(const el of cards){const controls=document.createElement('div');controls.className='mz-actions mz-contact-controls';controls.setAttribute('data-private','');const mark=document.createElement('button');mark.type='button';mark.className='mz-secondary';mark.dataset.mark=el.id;mark.setAttribute('aria-pressed','false');mark.textContent='Kontakt merken';const draft=document.createElement('button');draft.type='button';draft.className='mz-secondary';draft.dataset.draft=el.id;draft.textContent='Anfrage vorbereiten';controls.append(mark,draft);el.append(controls)}
 function refreshSelection(){for(const el of cards){const btn=el.querySelector('[data-mark]');const yes=selected.has(el.id);btn.setAttribute('aria-pressed',String(yes));btn.textContent=yes?'Gemerkt – entfernen':'Kontakt merken';btn.setAttribute('aria-label',(yes?'Kontakt entfernen: ':'Kontakt merken: ')+el.querySelector('h3').textContent)}
  $('mz-saved-count').textContent=selected.size;$('mz-shortlist').hidden=!selected.size;const list=$('mz-saved-list');list.replaceChildren();for(const el of cards.filter(c=>selected.has(c.id))){const li=document.createElement('li'),a=document.createElement('a'),area=document.createElement('p'),label=document.createElement('label'),select=document.createElement('select'),actions=document.createElement('div'),draft=document.createElement('button');const name=el.querySelector('h3').textContent;a.href='#'+el.id;a.textContent=name;area.textContent=el.querySelector('.mz-contact-area').textContent;label.textContent='Mein Kontaktstand';label.htmlFor='mz-stage-'+el.id;select.id=label.htmlFor;select.dataset.contactStage=el.id;select.setAttribute('aria-label','Mein Kontaktstand: '+name);for(const [key,text] of stages){const option=document.createElement('option');option.value=key;option.textContent=text;select.append(option)}select.value=contactStages.get(el.id)||'';label.append(select);actions.className='mz-actions';draft.type='button';draft.className='mz-secondary';draft.dataset.savedDraft=el.id;draft.textContent='Anfrage vorbereiten';draft.setAttribute('aria-label','Anfrage vorbereiten: '+name);actions.append(draft);li.append(a,area,label,actions);list.append(li)}apply()
 }
 const draftBox=document.createElement('dialog');draftBox.className='mz-draft';draftBox.setAttribute('aria-labelledby','mz-draft-title');draftBox.setAttribute('data-private','');draftBox.innerHTML='<h2 id="mz-draft-title">Unverbindliche Anfrage</h2><p>Vor dem Versenden prüfen und bei Bedarf ändern. Es wird nichts automatisch gesendet oder gespeichert.</p><label for="mz-draft-text">Text zum Kopieren<textarea rows="9" id="mz-draft-text"></textarea></label><p id="mz-draft-status" role="status"></p><div class="mz-actions"><button type="button" class="mz-primary" id="mz-copy-draft">Text kopieren</button><button type="button" class="mz-secondary" id="mz-close-draft">Schließen</button></div>';document.body.append(draftBox);
 $('mz-close-draft').addEventListener('click',()=>draftBox.close());draftBox.addEventListener('close',()=>{$('mz-draft-text').value='';$('mz-draft-status').textContent=''});
 $('mz-copy-draft').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('mz-draft-text').value);$('mz-draft-status').textContent='Text kopiert.'}catch{$('mz-draft-text').focus();$('mz-draft-text').select();$('mz-draft-status').textContent='Text ausgewählt. Bitte mit der Kopierfunktion Ihres Geräts kopieren.'}});
 $('mz-contacts').addEventListener('click',e=>{const mark=e.target.closest('[data-mark]'),draft=e.target.closest('[data-draft]');if(mark){const id=mark.dataset.mark;if(selected.has(id)){selected.delete(id);contactStages.delete(id)}else selected.add(id);refreshSelection();save();if(!selected.has(id)&&onlySaved.checked)$('mz-only-saved').focus()}if(draft)prepareDraft(draft.dataset.draft)});
 $('mz-saved-list').addEventListener('change',e=>{const select=e.target.closest('[data-contact-stage]');if(!select)return;const id=select.dataset.contactStage;if(!selected.has(id)||!stages.some(([key])=>key===select.value))return;if(select.value)contactStages.set(id,select.value);else contactStages.delete(id);$('mz-contact-status').textContent='Kontaktstand geändert: '+stageLabel(id)+'.';save()});
 $('mz-saved-list').addEventListener('click',e=>{const btn=e.target.closest('[data-saved-draft]');if(btn)prepareDraft(btn.dataset.savedDraft)});
 $('mz-saved-clear').addEventListener('click',()=>{if(!selected.size||!confirm('Alle gemerkten Kontakte und Kontaktstände entfernen? Ihre übrigen Aufgaben und Notizen bleiben erhalten.'))return;selected.clear();contactStages.clear();$('mz-contact-status').textContent='';onlySaved.checked=false;refreshSelection();save();$('mz-only-saved').focus()});
 function apply(){
  const words=fold(query.value.trim()).split(/\s+/).filter(Boolean);let n=0;
  for(const {el,text} of index){
   const d=el.dataset;
   const good=words.every(w=>text.includes(w))&&(!cat.value||cat.value===d.category)&&(!target.value||target.value===d.target)&&(!age.value||age.value===d.age||(age.value==='ab18'&&d.age==='jung'&&el.querySelector('.mz-contact-area').textContent.includes('18–25'))||(age.value==='passend20'&&d.age!=='beruf'))&&(!onlySaved.checked||selected.has(el.id))&&(!mode.value||mode.value===d.mode||(d.mode==='beides'&&['online','praesenz'].includes(mode.value)));
   el.hidden=!good;if(good)n++;
  }
  $('mz-count').textContent=n+' von '+cards.length+' Kontaktprofilen';$('mz-empty').hidden=!!n;
 }
 filters.addEventListener('input',apply);filters.addEventListener('submit',e=>{e.preventDefault();apply()});
 filters.addEventListener('reset',()=>requestAnimationFrame(apply));
 document.querySelectorAll('[data-preset="online"]').forEach(b=>b.addEventListener('click',()=>{filters.reset();cat.value='Selbsthilfe';target.value='frauen';mode.value='online';apply();$('kontakte').scrollIntoView();query.focus({preventScroll:true})}));
 function reveal(){
  if(!location.hash)return;
  let id;try{id=decodeURIComponent(location.hash.slice(1))}catch{return}
  const el=$(id);if(!el)return;
  if(el.classList.contains('mz-contact')&&el.hidden){filters.reset();apply()}if(el.classList.contains('mz-chapter')&&el.hidden){$('mz-chapter-query').value='';chapterFilter()}
  let node=el;while(node){if(node.tagName==='DETAILS')node.open=true;node=node.parentElement}
  requestAnimationFrame(()=>el.scrollIntoView({block:'start'}));
 }
 document.querySelector('main').addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&a.hash===location.hash)requestAnimationFrame(reveal)});window.addEventListener('hashchange',reveal);window.addEventListener('pflege:future-reveal',reveal);apply();reveal();
 const routes={
  alltag:['Zuerst Alltag und Gesundheit sichern. Holen Sie Hilfe bei einer behandelnden Praxis, EUTB und bei Bedarf Eingliederungshilfe.','kapitel-04','Hilfen für den Alltag'],
  orientierung:['Freiwillig Interessen erkunden und Reha-Beratung zur Eignungsabklärung anfragen. Noch keine verbindliche Ausbildung festlegen.','kapitel-10','Talente entdecken'],
  ausbildung:['Direkte Ausbildung, BBW, Berufsvorbereitung oder eine individuell passende virtuelle Option vergleichen. Finanzierung vor Beginn klären.','kapitel-07','Bildungsorte vergleichen'],
  arbeit:['Betriebliche Ausbildung, assistierte Ausbildung, Teilzeit, unterstützte Beschäftigung und IFD prüfen.','kapitel-11','Wege zum Arbeitsplatz']
 };
 $('mz-route').addEventListener('change',()=>{const r=routes[$('mz-route').value],out=$('mz-route-result');out.replaceChildren();if(!r){out.textContent='Die Auswahl zeigt mögliche nächste Fragen, keine persönliche Eignungsprüfung.';return}const p=document.createElement('p');p.textContent=r[0];const a=document.createElement('a');a.href='#'+r[1];a.textContent=r[2];out.append(p,a)});
 const tasks=[...document.querySelectorAll('[data-task]')],notes=$('mz-notes'),remember=$('mz-remember'),key='pflegegrad-melanie-zukunft-plan-v1',status=$('mz-storage-status');
 function progress(){const n=tasks.filter(x=>x.checked).length;$('mz-progress').value=n;$('mz-progress-text').textContent=n+' von '+tasks.length+' optionalen Aufgaben markiert'}
 function state(){return {checks:tasks.map(x=>x.checked),notes:notes.value,contacts:[...selected],contactStages:Object.fromEntries(contactStages)}}
 function fill(s){if(!s||!Array.isArray(s.checks)||s.checks.length!==tasks.length||!s.checks.every(v=>typeof v==='boolean')||typeof s.notes!=='string')throw Error('Ungültiger Plan');tasks.forEach((t,i)=>t.checked=s.checks[i]);notes.value=s.notes.slice(0,4000);selected.clear();if(Array.isArray(s.contacts))for(const id of s.contacts)if(cards.some(c=>c.id===id))selected.add(id);contactStages.clear();if(s.contactStages&&typeof s.contactStages==='object'&&!Array.isArray(s.contactStages))for(const id of selected){const value=s.contactStages[id];if(stages.some(([key])=>key&&key===value))contactStages.set(id,value)}progress();refreshSelection()}
 try{const saved=localStorage.getItem(key);if(saved){fill(JSON.parse(saved));remember.checked=true;status.textContent='Gespeicherte Angaben auf diesem Gerät geladen. Sie können sie jederzeit löschen.'}}catch{status.textContent='Lokale Speicherung ist nicht verfügbar oder konnte nicht geladen werden. Die Seite bleibt nutzbar.'}
 function save(){
  progress();
  if(!remember.checked)return;
  try{localStorage.setItem(key,JSON.stringify(state()));status.textContent='Nur auf diesem Gerät gespeichert. Keine Übertragung.'}catch{remember.checked=false;status.textContent='Speicherung fehlgeschlagen. Angaben bleiben in der geöffneten Seite. Bitte bei Bedarf als Text oder Sicherungsdatei speichern.'}
 }
 tasks.forEach(t=>t.addEventListener('change',save));notes.addEventListener('input',save);
 remember.addEventListener('change',()=>{if(remember.checked){save();return}try{localStorage.removeItem(key);status.textContent='Lokale Speicherung beendet und gespeicherter Plan entfernt. Angaben bleiben auf dieser geöffneten Seite.'}catch{status.textContent='Die lokale Kopie konnte nicht entfernt werden. Bitte Browser-Einstellungen prüfen.'}});
 $('mz-clear').addEventListener('click',()=>{if(!confirm('Alle eigenen Häkchen, gemerkten Kontakte und Notizen in diesem Hilfeplan löschen?'))return;remember.checked=false;tasks.forEach(t=>t.checked=false);notes.value='';$('mz-backup-status').textContent='';selected.clear();contactStages.clear();$('mz-contact-status').textContent='';onlySaved.checked=false;refreshSelection();progress();try{localStorage.removeItem(key);status.textContent='Eigene Angaben in diesem Hilfeplan gelöscht. Andere Bereiche der Pflegeapp bleiben unverändert.'}catch{status.textContent='Angaben auf dieser Seite gelöscht; lokale Kopie konnte nicht entfernt werden. Bitte Browser-Einstellungen prüfen.'}});
 function textPlan(){return ['MEIN FREIWILLIGER HILFEPLAN','Melanie – Zukunft und Teilhabe','Orientierung, keine Leistungsprüfung.','','Meine Auswahl:',...tasks.map(t=>(t.checked?'[x] ':'[ ] ')+t.closest('label').textContent.trim()),'','Gemerkte Kontakte:',...(selected.size?cards.filter(c=>selected.has(c.id)).map(c=>c.querySelector('h3').textContent+' – '+c.querySelector('.mz-address').textContent+' – '+c.querySelector('.mz-source-links a').href+' | Mein Kontaktstand: '+stageLabel(c.id)):['Keine Kontakte gemerkt.']),'','Meine Stichpunkte:',notes.value||'Keine eigenen Notizen.'].join('\n')}
 function download(content,type,filename){
  const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=filename;a.hidden=true;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
 }
 $('mz-export').addEventListener('click',()=>download(textPlan(),'text/plain;charset=utf-8','Mein_Hilfeplan.txt'));
 // Separate, opt-in file transfer. No external requests and no automatic change to storage consent.
 const backupFormat='pflegegrad-melanie-hilfeplan',backupStatus=$('mz-backup-status'),backupFile=$('mz-backup-file'),backupOpen=$('mz-backup-open');
 const contactIds=new Set(cards.map(c=>c.id)),validStages=new Set(stages.map(([k])=>k).filter(Boolean));
 const isRecord=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 function validateBackup(source){
  const b=JSON.parse(source.replace(/^\uFEFF/,''));
  if(!isRecord(b)||b.format!==backupFormat||b.version!==1||!isRecord(b.plan))throw Error('Diese Datei ist keine unterstützte Hilfeplan-Sicherung.');
  const p=b.plan;
  if(!Array.isArray(p.checks)||p.checks.length!==tasks.length||!p.checks.every(v=>typeof v==='boolean')||typeof p.notes!=='string'||p.notes.length>4000)throw Error('Aufgaben oder Notizen sind nicht gültig.');
  if(!Array.isArray(p.contacts)||p.contacts.some(id=>!contactIds.has(id))||new Set(p.contacts).size!==p.contacts.length)throw Error('Die Kontakt-Auswahl ist nicht gültig oder enthält hier unbekannte Kontakte.');
  if(!isRecord(p.contactStages)||Object.entries(p.contactStages).some(([id,stage])=>!p.contacts.includes(id)||!validStages.has(stage)))throw Error('Mindestens ein Kontaktstand ist nicht gültig.');
  // Rebuild only the documented fields from validated data.
  return {checks:[...p.checks],notes:p.notes,contacts:[...p.contacts],contactStages:Object.fromEntries(Object.entries(p.contactStages))};
 }
 $('mz-backup-export').addEventListener('click',()=>{
  download(JSON.stringify({format:backupFormat,version:1,plan:state()},null,2)+'\n','application/json;charset=utf-8','Mein_Hilfeplan_Sicherung.json');
  backupStatus.textContent='Sicherungsdatei zum Speichern bereitgestellt. Bitte geschützt ablegen.';
 });
 const importBox=document.createElement('dialog');importBox.className='mz-draft';importBox.setAttribute('aria-labelledby','mz-import-title');importBox.setAttribute('data-private','');
 importBox.innerHTML='<h2 id="mz-import-title">Sicherung prüfen</h2><p id="mz-import-summary"></p><ul id="mz-import-contacts"></ul><div class="mz-note" id="mz-import-warning"></div><div class="mz-actions"><button type="button" class="mz-secondary" id="mz-import-cancel" autofocus>Abbrechen</button><button type="button" class="mz-primary" id="mz-import-apply">Hilfeplan wiederherstellen</button></div>';
 document.body.append(importBox);
 let pendingImport=null,readAttempt=0;
 backupOpen.addEventListener('click',()=>{backupFile.value='';backupFile.click()});
 backupFile.addEventListener('change',async()=>{
  const attempt=++readAttempt,file=backupFile.files?.[0];backupFile.value='';if(!file)return;
  pendingImport=null;backupStatus.textContent='Sicherungsdatei wird geprüft …';
  if(file.size>100000){backupStatus.textContent='Die Datei ist größer als 100 KB. Es wurden keine Angaben verändert.';return}
  try{
   const source=await file.text();if(attempt!==readAttempt)return;
   pendingImport=validateBackup(source);
   const p=pendingImport;
   $('mz-import-summary').textContent='In der Datei: '+p.checks.filter(Boolean).length+' von '+tasks.length+' Aufgaben markiert, '+p.contacts.length+' Kontakte ('+Object.keys(p.contactStages).length+' mit Kontaktstand), '+p.notes.length+' Zeichen eigene Notizen.';
   const list=$('mz-import-contacts');list.replaceChildren();
   for(const id of p.contacts){const li=document.createElement('li');li.textContent=$(id).querySelector('h3').textContent+(p.contactStages[id]?' · '+stages.find(([k])=>k===p.contactStages[id])[1]:'');list.append(li)}
   list.hidden=!p.contacts.length;
   $('mz-import-warning').textContent='Nur mit Ihrer Bestätigung wird der aktuelle Hilfeplan ersetzt. Andere App-Bereiche bleiben unverändert. '+(remember.checked?'Da die Gerätespeicherung aktiviert ist, wird auch die lokale Kopie aktualisiert.':'Die Gerätespeicherung bleibt ausgeschaltet.');
   backupStatus.textContent='Sicherung geprüft. Bitte Vorschau bestätigen oder abbrechen.';importBox.showModal();
  }catch(error){if(attempt!==readAttempt)return;pendingImport=null;backupStatus.textContent=(error instanceof SyntaxError?'Die Sicherung ist keine gültige JSON-Datei.':error.message||'Die Sicherung konnte nicht gelesen werden.')+' Es wurden keine Angaben verändert.'}
 });
 $('mz-import-cancel').addEventListener('click',()=>importBox.close());
 importBox.addEventListener('close',()=>{if(pendingImport){backupStatus.textContent='Wiederherstellung abgebrochen. Keine Angaben wurden verändert.';pendingImport=null}backupOpen.focus()});
 $('mz-import-apply').addEventListener('click',()=>{
  if(!pendingImport)return;
  const plan=pendingImport;pendingImport=null;fill(plan);$('mz-contact-status').textContent='';save();
  backupStatus.textContent='Hilfeplan wiederhergestellt. Bitte bei Bedarf die Gerätespeicherung oder eine neue Sicherungsdatei nutzen.';
  importBox.close();
 });
 $('mz-print').addEventListener('click',()=>{$('mz-print-plan').textContent=textPlan();document.body.classList.add('mz-plan-print');window.print()});
 window.addEventListener('afterprint',()=>{document.body.classList.remove('mz-plan-print');$('mz-print-plan').textContent=''});
 refreshSelection();progress();
})();
