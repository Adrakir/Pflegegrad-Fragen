(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else{root.CareCover=api;if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',api.mount);else api.mount();}
})(globalThis,function(){
'use strict';
const KEY='pflegegrad-vertretungsplan-v1';
const fields={first:400,backup:400,help:1800,routine:1800,documents:1000,preferences:1000,review:10};
const labels={first:'Erste Ansprechperson / Kontaktweg',backup:'Weitere Ansprechperson / Kontaktweg',help:'Welche Unterstützung muss weiterlaufen?',routine:'Wichtige Zeiten und vereinbarte Abläufe',documents:'Wo sind aktuelle Unterlagen und Hilfsmittel?',preferences:'Wünsche und geeignete Kommunikation',review:'Zuletzt abgestimmt am'};
const agreements={open:'Noch nicht abgestimmt',asked:'Anfrage gestellt',agreed:'Übernahme im genannten Zeitraum vereinbart'};
const checks={availability:'Erreichbarkeit und Zeitraum geklärt',tasks:'Aufgaben und Grenzen gemeinsam besprochen',handover:'Aktuelle Unterlagen und Übergabe geklärt',fallback:'Weiteres Vorgehen bei fehlender Vertretung abgestimmt'};
function empty(){return{kind:'pflegegrad-vertretungsplan',schema:1,fields:Object.fromEntries(Object.keys(fields).map(k=>[k,''])),firstStatus:'open',backupStatus:'open',checks:Object.fromEntries(Object.keys(checks).map(k=>[k,false]))};}
function sameKeys(record,keys){return !!record&&typeof record==='object'&&!Array.isArray(record)&&Object.keys(record).length===keys.length&&keys.every(k=>Object.hasOwn(record,k));}
function validDate(v){if(v==='')return true;if(!/^\d{4}-\d{2}-\d{2}$/.test(v)||v<'1900-01-01'||v>'2200-12-31')return false;const n=Date.parse(v+'T00:00:00Z');return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===v;}
function validate(p){
 if(!sameKeys(p,['kind','schema','fields','firstStatus','backupStatus','checks'])||p.kind!=='pflegegrad-vertretungsplan'||p.schema!==1||!sameKeys(p.fields,Object.keys(fields))||!sameKeys(p.checks,Object.keys(checks))||typeof p.firstStatus!=='string'||typeof p.backupStatus!=='string'||!Object.hasOwn(agreements,p.firstStatus)||!Object.hasOwn(agreements,p.backupStatus))throw Error('Unbekannter oder unvollständiger Vertretungsplan.');
 for(const [k,max] of Object.entries(fields))if(typeof p.fields[k]!=='string'||p.fields[k].length>max||(k==='review'&&!validDate(p.fields[k])))throw Error('Ungültige Eingabe im Vertretungsplan.');
 if(Object.values(p.checks).some(v=>typeof v!=='boolean'))throw Error('Ungültige Abstimmungsmarkierung.');
 return JSON.parse(JSON.stringify(p));
}
function summary(p){validate(p);const count=Object.values(p.checks).filter(Boolean).length;return {count,total:Object.keys(checks).length,hasAgreedContact:(p.firstStatus==='agreed'&&!!p.fields.first.trim())||(p.backupStatus==='agreed'&&!!p.fields.backup.trim())};}
function textPlan(p){
 validate(p);
 const out=['MEIN VERTRETUNGSPLAN','Persönliche Organisationshilfe · keine medizinische Anweisung oder Zusage einer Versorgung.','Bei einem medizinischen Notfall: 112. Dringend, aber nicht lebensbedrohlich und Praxis geschlossen: 116 117.','','1 · Kontaktwege',labels.first+': '+(p.fields.first||'Offen'),agreements[p.firstStatus],labels.backup+': '+(p.fields.backup||'Offen'),agreements[p.backupStatus],'','2 · Übergabe'];
 for(const key of ['help','routine','documents','preferences','review'])out.push(labels[key]+':',p.fields[key]||'Noch nicht notiert','');
 out.push('3 · Absprachen',...Object.entries(checks).map(([k,label])=>(p.checks[k]?'[x] ':'[ ] ')+label),'','Plan bei Veränderungen prüfen. Nur mit Einverständnis teilen. Bei fehlender Vertretung rechtzeitig Pflegeberatung oder zuständige Dienste kontaktieren.');
 return out.join('\n');
}
function store(storage){
 return {load(){try{const raw=storage.getItem(KEY);return raw===null?{state:empty(),remember:false}:{state:validate(JSON.parse(raw)),remember:true};}catch{return{state:empty(),remember:false,error:'Gespeicherter Vertretungsplan konnte nicht gelesen werden. Er wurde nicht verändert.'};}},
 save(p){try{storage.setItem(KEY,JSON.stringify(validate(p)));return true;}catch{return false;}},
 remove(){try{storage.removeItem(KEY);return true;}catch{return false;}}};
}
function mount(){
 const $=id=>document.getElementById(id),root=$('cover-plan');if(!root)return;
 let driver;try{driver=store(window.localStorage);}catch{driver=store({getItem(){throw Error()},setItem(){throw Error()},removeItem(){throw Error()}});}
 const initial=driver.load();let state=initial.state,remember=initial.remember,blocked=!!initial.error,externalChange=false;
 const rememberBox=$('cover-remember'),status=$('cover-status');
 const say=t=>status.textContent=t;
 function read(){const next=empty();for(const key of Object.keys(fields))next.fields[key]=$('cover-'+key).value;next.firstStatus=$('cover-first-status').value;next.backupStatus=$('cover-backup-status').value;for(const key of Object.keys(checks))next.checks[key]=$('cover-check-'+key).checked;return validate(next);}
 function fill(){for(const key of Object.keys(fields))$('cover-'+key).value=state.fields[key];$('cover-first-status').value=state.firstStatus;$('cover-backup-status').value=state.backupStatus;for(const key of Object.keys(checks))$('cover-check-'+key).checked=state.checks[key];rememberBox.checked=remember;}
 function show(){const v=summary(state);$('cover-progress').value=v.count;$('cover-count').textContent=v.count+' von '+v.total+' Absprachen markiert. '+(v.hasAgreedContact?'Eine vereinbarte Ansprechperson ist eingetragen. Verfügbarkeit im konkreten Zeitraum nochmals bestätigen.':'Noch keine vereinbarte Ansprechperson mit Kontaktweg eingetragen.');}
 function persist(){if(!remember)return;if(driver.save(state))say('Vertretungsplan auf diesem Gerät gespeichert.');else{remember=false;rememberBox.checked=false;say('Speichern fehlgeschlagen. Aktueller Entwurf bleibt auf dieser Seite; bei Bedarf drucken oder Textdatei speichern. Eine ältere lokale Kopie kann noch vorhanden sein.');}}
 function update(){try{state=read();show();persist();}catch(e){say(e.message+' Bitte Eingaben prüfen.');}}
 fill();show();say(initial.error||(remember?'Gespeicherter Vertretungsplan geladen.':'Ohne Gerätespeicherung: Entwurf bleibt auf dieser Seite.'));
 $('cover-form').addEventListener('submit',e=>e.preventDefault());
 $('cover-form').addEventListener('input',update);$('cover-form').addEventListener('change',update);
 rememberBox.onchange=()=>{
  if(rememberBox.checked){
   if(externalChange){rememberBox.checked=false;say('Stand in einem anderen Fenster geändert. Bitte diesen Entwurf zuerst separat sichern und die Seite neu laden.');return;}
   if(blocked&&!window.confirm('Die nicht lesbare lokale Kopie dieses Vertretungsplans ersetzen? Andere Bereiche bleiben erhalten.')){rememberBox.checked=false;return;}
   try{state=read();blocked=false;remember=true;persist();}catch(e){rememberBox.checked=false;say(e.message);}
  }else if(remember){remember=false;say(driver.remove()?'Lokale Kopie entfernt. Entwurf bleibt auf dieser Seite.':'Lokale Kopie konnte nicht entfernt werden. Browser-Einstellungen prüfen.');}
 };
 $('cover-clear').onclick=()=>{
  if(!window.confirm('Nur diesen Vertretungsplan und seine lokale Kopie löschen? Aufgaben, Unterlagen, Tagebuch und andere App-Bereiche bleiben unverändert.'))return;
  if(externalChange){say('Lokaler Stand wurde in einem anderen Fenster geändert. Bitte vor dem Löschen neu laden.');return;}
  const removed=driver.remove();
  state=empty();remember=false;blocked=!removed;fill();show();say(removed?'Nur der Vertretungsplan wurde zurückgesetzt.':'Entwurf auf dieser Seite zurückgesetzt. Lokale Kopie konnte nicht entfernt werden; Browser-Einstellungen prüfen.');$('cover-first').focus();
 };
 function exportText(){try{return textPlan(read());}catch(e){say(e.message);return null;}}
 $('cover-download').onclick=()=>{const text=exportText();if(text===null)return;const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='Mein_Vertretungsplan.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);say('Textdatei zum Speichern bereitgestellt. Sie ist nicht verschlüsselt und kann persönliche Angaben enthalten.');};
 $('cover-print').onclick=()=>{const text=exportText();if(text===null)return;const area=$('coverPrintArea');area.textContent=text;document.body.classList.add('printing-cover');try{window.print();}finally{document.body.classList.remove('printing-cover');area.textContent='';}};
 window.addEventListener('storage',e=>{if(e.key===KEY){externalChange=true;remember=false;rememberBox.checked=false;say('Vertretungsplan in einem anderen Fenster geändert. Der offene Entwurf bleibt erhalten, automatische Speicherung wurde gestoppt.');}});
}
return{KEY,fields,checks,agreements,empty,validate,summary,textPlan,store,mount};
});
