'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const filters=$('mz-filters'),query=$('mz-query'),cat=$('mz-category'),target=$('mz-target'),age=$('mz-age'),mode=$('mz-mode');
 const cards=[...document.querySelectorAll('.mz-contact')];
 const normalize=s=>s.toLocaleLowerCase('de-DE').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss');
 const index=cards.map(el=>({el,text:normalize(el.textContent)}));
 function apply(){
  const words=normalize(query.value.trim()).split(/\s+/).filter(Boolean);let n=0;
  for(const {el,text} of index){
   const d=el.dataset;
   const good=words.every(w=>text.includes(w))&&(!cat.value||cat.value===d.category)&&(!target.value||target.value===d.target)&&(!age.value||age.value===d.age||(age.value==='ab18'&&d.age==='jung'&&el.textContent.includes('18–25')))&&(!mode.value||mode.value===d.mode||(d.mode==='beides'&&['online','praesenz'].includes(mode.value)));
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
  if(el.classList.contains('mz-contact')&&el.hidden){filters.reset();apply()}
  let node=el;while(node){if(node.tagName==='DETAILS')node.open=true;node=node.parentElement}
  requestAnimationFrame(()=>el.scrollIntoView({block:'start'}));
 }
 window.addEventListener('hashchange',reveal);window.addEventListener('pflege:future-reveal',reveal);apply();reveal();
 const routes={
  alltag:['Zuerst Alltag und Gesundheit sichern. Holen Sie Hilfe bei einer behandelnden Praxis, EUTB und bei Bedarf Eingliederungshilfe.','kapitel-04','Hilfen für den Alltag'],
  orientierung:['Freiwillig Interessen erkunden und Reha-Beratung zur Eignungsabklärung anfragen. Noch keine verbindliche Ausbildung festlegen.','kapitel-10','Talente entdecken'],
  ausbildung:['Direkte Ausbildung, BBW, Berufsvorbereitung oder eine individuell passende virtuelle Option vergleichen. Finanzierung vor Beginn klären.','kapitel-07','Bildungsorte vergleichen'],
  arbeit:['Betriebliche Ausbildung, assistierte Ausbildung, Teilzeit, unterstützte Beschäftigung und IFD prüfen.','kapitel-11','Wege zum Arbeitsplatz']
 };
 $('mz-route').addEventListener('change',()=>{const r=routes[$('mz-route').value],out=$('mz-route-result');out.replaceChildren();if(!r){out.textContent='Die Auswahl zeigt mögliche nächste Fragen, keine persönliche Eignungsprüfung.';return}const p=document.createElement('p');p.textContent=r[0];const a=document.createElement('a');a.href='#'+r[1];a.textContent=r[2];out.append(p,a)});
 const tasks=[...document.querySelectorAll('[data-task]')],notes=$('mz-notes'),remember=$('mz-remember'),key='pflegegrad-melanie-zukunft-plan-v1',status=$('mz-storage-status');
 function progress(){const n=tasks.filter(x=>x.checked).length;$('mz-progress').value=n;$('mz-progress-text').textContent=n+' von '+tasks.length+' optionalen Aufgaben markiert'}
 function state(){return {checks:tasks.map(x=>x.checked),notes:notes.value}}
 function fill(s){if(!s||!Array.isArray(s.checks)||s.checks.length!==tasks.length||!s.checks.every(v=>typeof v==='boolean')||typeof s.notes!=='string')throw Error('Ungültiger Plan');tasks.forEach((t,i)=>t.checked=s.checks[i]);notes.value=s.notes.slice(0,4000);progress()}
 try{const saved=localStorage.getItem(key);if(saved){fill(JSON.parse(saved));remember.checked=true;status.textContent='Gespeicherte Angaben auf diesem Gerät geladen. Sie können sie jederzeit löschen.'}}catch{status.textContent='Lokale Speicherung ist nicht verfügbar oder konnte nicht geladen werden. Die Seite bleibt nutzbar.'}
 function save(){
  progress();
  if(!remember.checked)return;
  try{localStorage.setItem(key,JSON.stringify(state()));status.textContent='Nur auf diesem Gerät gespeichert. Keine Übertragung.'}catch{remember.checked=false;status.textContent='Speicherung fehlgeschlagen. Angaben bleiben in der geöffneten Seite. Bitte bei Bedarf als Text speichern.'}
 }
 tasks.forEach(t=>t.addEventListener('change',save));notes.addEventListener('input',save);
 remember.addEventListener('change',()=>{if(remember.checked){save();return}try{localStorage.removeItem(key);status.textContent='Lokale Speicherung beendet und gespeicherter Plan entfernt. Angaben bleiben auf dieser geöffneten Seite.'}catch{status.textContent='Die lokale Kopie konnte nicht entfernt werden. Bitte Browser-Einstellungen prüfen.'}});
 $('mz-clear').addEventListener('click',()=>{if(!confirm('Alle eigenen Häkchen und Notizen in diesem Hilfeplan löschen?'))return;remember.checked=false;tasks.forEach(t=>t.checked=false);notes.value='';progress();try{localStorage.removeItem(key);status.textContent='Eigene Angaben in diesem Hilfeplan gelöscht. Andere Bereiche der Pflegeapp bleiben unverändert.'}catch{status.textContent='Angaben auf dieser Seite gelöscht; lokale Kopie konnte nicht entfernt werden. Bitte Browser-Einstellungen prüfen.'}});
 function textPlan(){return ['MEIN FREIWILLIGER HILFEPLAN','Melanie – Zukunft und Teilhabe','Orientierung, keine Leistungsprüfung.','','Meine Auswahl:',...tasks.map(t=>(t.checked?'[x] ':'[ ] ')+t.closest('label').textContent.trim()),'','Meine Stichpunkte:',notes.value||'Keine eigenen Notizen.'].join('\n')}
 $('mz-export').addEventListener('click',()=>{const blob=new Blob([textPlan()],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Mein_Hilfeplan.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)});
 $('mz-print').addEventListener('click',()=>{$('mz-print-plan').textContent=textPlan();document.body.classList.add('mz-plan-print');window.print()});
 window.addEventListener('afterprint',()=>{document.body.classList.remove('mz-plan-print');$('mz-print-plan').textContent=''});
 progress();
})();
