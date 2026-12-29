/* Rules shared by the adult, older child and developmental calculators.
   Only the adult calculator's existing opt-in session can carry the selection. */
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./calculator-engine.js'));
 else root.Wechsel=factory(root.CareCalculator);
})(globalThis,function(E){
'use strict';
const by=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString('de-DE',{maximumFractionDigits:2});
const pg=n=>n?'Pflegegrad '+n:'Unterhalb der Schwelle';
const labels={first:'Erstantrag',raise:'Höherstufungsantrag',repeat:'Wiederholungsbegutachtung',appeal:'Widerspruch',new:'Neuantrag'};
const fieldNames={repeat:'Tag der Wiederholungsbegutachtung',appeal:'Datum des ursprünglichen Antrags',raise:'Datum des Höherstufungsantrags',new:'Datum des neuen Antrags',first:'Antragsdatum'};
const dateText=s=>s.split('-').reverse().join('.');
function note(input){
 const c=E.context(input),year=E.ruleYear(c);
 const rows=[];
 if(year)rows.push('<strong>'+labels[c.reason]+' · Bewertungsregeln '+year+'</strong>','Maßgeblich für diese Rechnung ist das '+(c.reason==='repeat'?'Begutachtungsdatum':'Antragsdatum')+' vom '+dateText(c.date)+'.');
 else rows.push('<strong>Vergleich ohne festgelegten Stichtag</strong>','Datum aus 2026 oder 2027 wählen. Bis dahin zeigt die Einzelansicht 2026 als Beispiel. Die Gegenüberstellung zeigt beide Jahre.');
 if(c.reason==='repeat')rows.push('Bei dieser von der Kasse veranlassten Prüfung zählt der Untersuchungstag. Vergleichen Sie die tatsächlichen Fähigkeiten mit dem früheren Gutachten.');
 if(c.reason==='appeal')rows.push('Hier wird die damalige Situation zum ursprünglichen Antrag geprüft. Spätere Änderungen mit Datum gesondert dokumentieren. Eine neue Antragstellung ersetzt keinen fristgerechten Widerspruch.');
 if(c.reason==='raise')rows.push('Für die Höherstufung zählt der neue Antrag. Beschreiben Sie, was seit der letzten Begutachtung zusätzlich nötig ist.');
 if(c.reason==='new')rows.push('Der neue Antrag hat einen eigenen Stichtag. Prüfen Sie unabhängig davon die Frist im alten Bescheid.');
 if(c.visit&&c.date&&c.visit<c.date)rows.push('<strong>Datum prüfen.</strong> Der angegebene Termin liegt vor dem Antrag.');
 else if(c.visit&&c.date&&c.visit.slice(0,4)!==c.date.slice(0,4))rows.push('Auch beim Termin am '+dateText(c.visit)+' gilt für diesen Antrag die Bewertung von 2026.');
 if(c.reason!=='first'&&c.reason!=='new')rows.push('Ein nach altem Recht anerkannter Grad bleibt auch bei weiteren Prüfungen vor einer Herabstufung allein wegen der neuen Grenzen geschützt. Echte Veränderungen sind gesondert zu prüfen.');
 if(c.reason!=='repeat'&&c.reason!=='appeal'&&((c.date>='2026-12-01'&&c.date<'2027-05-01')||(c.visit>='2027-01-01'&&c.visit<'2027-05-01')))rows.push('Vom 01.01. bis 30.04.2027 ist die reguläre 25-Arbeitstage-Frist grundsätzlich ausgesetzt. Für besondere Dringlichkeit und bereits vor 2027 überschrittene Fristen gelten Ausnahmen.');
 return rows.map(t=>'<p>'+t+'</p>').join('');
}
function picker(initial,changed){
 const reason=by('rw-reason'),date=by('rw-date'),visit=by('rw-visit'),prior=by('rw-prior');
 function refresh(){
  const v=E.context({reason:reason.value,date:date.value,visit:visit.value,prior:prior.value});
  by('rw-label').textContent=fieldNames[v.reason];
  by('rw-priorbox').hidden=['first','new'].includes(v.reason);
  by('rw-visitbox').hidden=v.reason==='repeat';
  by('rw-response').innerHTML=note(v);
  return v;
 }
 function set(input){
  const v=E.context(input);
  for(const [k,el] of Object.entries({reason,date,visit,prior}))el.value=v[k];
  refresh();
 }
 set(initial);
 const change=()=>changed(refresh());
 reason.onchange=()=>{date.value='';visit.value='';prior.value='';change();};
 for(const el of [date,visit,prior])el.onchange=change;
 by('rw-clear').onclick=()=>{set({});change();};
 for(const btn of document.querySelectorAll('[data-rw-demo]'))btn.onclick=()=>{
  const r=btn.dataset.rwDemo;
  set({reason:r,date:r==='first'?'2026-12-23':'2027-01-14',visit:r==='repeat'?'':'2027-02-02',prior:r==='first'?'':'2'});change();
 };
 return {set,read:refresh};
}
// A lower point-based band is not an entitlement decision or a new grade.
function lowerThanPrior(raw,input,infant=false){
 const c=E.context(input),pair=E.compare(raw,infant);
 if(!pair||E.ruleYear(c)!==2027||!c.prior)return null;
 const [old,now]=pair,prior=Number(c.prior);
 return now.grade<prior?{prior,old:old.grade,current:now.grade,reformOnly:old.grade>=prior}:null;
}
function protectionText(drop){
 if(!drop)return '';
 return 'Bisher anerkannter Pflegegrad '+drop.prior+'. '+(drop.reformOnly?'Nach den bisherigen Grenzen ist dieser Grad mit denselben Angaben erreicht. Die neue Bewertung allein rechtfertigt keine Herabstufung.':'Auch nach den bisherigen Grenzen liegt der Punktwert unter dem bisherigen Grad. Ob sich die tatsächlichen Fähigkeiten verändert haben, muss anhand des alten Gutachtens geprüft werden; der Rechner kann keine Herabstufung feststellen.');
}
function comparison(raw,input,showGrade,infant=false){
 const pair=E.compare(raw,infant);if(!pair)return '';
 const c=E.context(input),year=E.ruleYear(c),[old,now]=pair;
 const names=['Mobilität','Denken und Kommunikation','Verhalten und Psyche','Selbstversorgung','Behandlung','Alltag und Kontakte'];
 const headings=pair.map(s=>'<div class="'+(year===s.year?'rw-current':'')+'"><b>'+s.year+(year===s.year?' · maßgeblich':'')+'</b><strong>'+fmt(s.total)+' Punkte</strong><span class="rw-meter" aria-hidden="true"><i style="width:'+s.total+'%"></i></span>'+(showGrade?pg(s.grade):'Nur Punktevergleich')+'</div>').join('');
 const rows=raw.map((n,i)=>'<tr'+(old.values[i]!==now.values[i]?' class="rw-change"':'')+'><th scope="row">'+(i+1)+' · '+names[i]+'<br><small>'+n+' Einzelpunkte</small></th><td>'+fmt(old.values[i])+'</td><td>'+fmt(now.values[i])+'</td></tr>').join('');
 const changes=names.flatMap((name,i)=>old.values[i]===now.values[i]?[]:[name+' ('+fmt(old.values[i])+' → '+fmt(now.values[i])+')']);
 let message=changes.length?'Andere gewichtete Punkte ergeben sich bei '+changes.join(', ')+'.':'Die gewichteten Modulwerte bleiben bei diesen Eingaben gleich. Die Grenzen für die Einstufung können trotzdem zu einem anderen Ergebnis führen.';
 if(infant)message+=' Bis einschließlich des 18-Monats-Stichtags beginnt die reguläre Zuordnung mit Pflegegrad 2. Die Sonderbewertung der Ernährung ist berücksichtigt.';
 let protection='';
 if(c.prior){
  const g=Number(c.prior);
  protection='<p class="rw-note"><b>Nach altem Recht anerkannt · Pflegegrad '+g+'</b><br>'+(showGrade&&year===2027&&now.grade<g&&old.grade>=g?'Mit den heutigen Angaben wäre der bisherige Grad nach den alten Grenzen weiterhin erreicht. Der rechnerische Rückgang allein rechtfertigt keine Herabstufung.':'Die Gegenüberstellung ersetzt keine Prüfung des bisherigen Bescheids. Der anerkannte Grad darf auch bei späteren Begutachtungen nicht allein wegen der neuen Schwellen oder Modulgrenzen sinken. Tatsächliche Änderungen gesondert beurteilen.')+'</p>';
 }
 return '<div class="rw-comparison"><h3>Dieselben Angaben in beiden Jahren</h3><div class="rw-totals">'+headings+'</div><p>'+message+'</p>'+protection+'<table class="rw-table"><caption>Gewichtete Punkte je Modul</caption><thead><tr><th>Bereich</th><th>2026</th><th>2027</th></tr></thead><tbody>'+rows+'</tbody></table><p>Von 2 und 3 zählt nur der höhere Wert. Rechenbeispiel ohne Leistungszusage.</p></div>';
}
function budget(data,grade,eligible,used){
 if(!Number.isInteger(grade)||grade<1||grade>5||!Array.isArray(used)||used.length!==4||!used.every(n=>Number.isFinite(n)&&n>=0&&n<=1e7&&Math.abs(n*100-Math.round(n*100))<1e-5))return null;
 const [v,k,a,e]=used.map(x=>Math.round(x*100)),limit=grade===1?0:data.annual*100,cap=data.caps[grade-1]*100;
 const relief=(grade>1||eligible)?data.quarter*100:0;
 const remainder=limit-v-k-a;
 return {annual:Math.max(0,remainder)/100,sub:Math.max(0,Math.min(cap-v,remainder))/100,relief:Math.max(0,relief-e)/100,overAnnual:Math.max(0,-remainder)/100,overSub:Math.max(0,v-cap)/100,overRelief:Math.max(0,e-relief)/100};
}
// Read-only invoice preview. The recorded costs never change.
function planInvoice(r,kind,cost){
 if(!r||r.overAnnual||r.overSub||r.overRelief||!['vp','kp','acute','relief'].includes(kind)||typeof cost!=='number'||!Number.isFinite(cost)||cost<0||cost>1e7||Math.abs(cost*100-Math.round(cost*100))>=1e-5)return null;
 const available=Math.round((kind==='vp'?r.sub:kind==='relief'?r.relief:r.annual)*100),c=Math.round(cost*100),covered=Math.min(available,c);
 return {covered:covered/100,uncovered:(c-covered)/100,remaining:(available-covered)/100};
}
function mount(){
 const host=by('rw-response');
 if(host&&by('jahreswechsel'))picker({},()=>{});
 for(const box of document.querySelectorAll('[data-example-raw]')){
  const raw=box.dataset.exampleRaw.split(',').map(Number),out=box.querySelector('.rw-example-out');
  const update=()=>{for(const select of box.querySelectorAll('[data-raw]'))raw[Number(select.dataset.raw)]=Number(select.value);out.innerHTML=comparison(raw,{},true);};
  box.addEventListener('change',update);update();
 }
 const panel=by('rw-budget');
 if(panel){
  const data=JSON.parse(panel.dataset.limits);
  const quarter=by('rw-q'),reliefInput=by('rw-relief'),quarters=new Map(Array.from(quarter.options,o=>[o.value,'0']));
  let lastQuarter=quarter.value;
  reliefInput.addEventListener('input',()=>quarters.set(lastQuarter,reliefInput.value));
  function refresh(){
   const grade=Number(by('rw-grade').value),eligible=by('rw-existing').value==='yes';
   by('rw-existing-box').hidden=grade!==1;
   const uses=['vp','kp','acute','relief'].map(k=>by('rw-'+k).valueAsNumber);
   const r=budget(data,grade,eligible,uses);
   const eur=n=>n.toLocaleString('de-DE',{style:'currency',currency:'EUR'});
   by('rw-limit').textContent=grade===1?'Kein Überbrückungsbetrag für Pflegegrad 1. '+(eligible?'Bestätigter Übergangsanspruch auf Entlastung bis 30.06.2028.':by('rw-existing').value==='unknown'?'Übergangsanspruch ungeklärt: vorsorglich 0 Euro angesetzt.':'Ohne Übergangsanspruch kein Entlastungsbetrag.'):'Davon für Verhinderungspflege höchstens '+eur(data.caps[grade-1])+' im Jahr.';
   const preview=by('rw-invoice-result'),invoice=by('rw-plan-amount');
   preview.textContent='';
   const output=by('rw-balance');
   if(!r){output.textContent='Bitte alle bereits genutzten Beträge von 0 bis 10.000.000 mit höchstens zwei Nachkommastellen eingeben.';preview.textContent='Zuerst die bisherigen Beträge berichtigen.';return;}
   const balance=(title,n)=>'<div><b>'+title+'</b><strong>'+eur(n)+'</strong></div>';
   const over=[['Jahresgrenze',r.overAnnual],['Teilgrenze Verhinderungspflege',r.overSub],['Quartalsgrenze',r.overRelief]].filter(x=>x[1]>0);
   output.innerHTML=(over.length?'<p><b>Eingaben prüfen.</b> '+over.map(([k,n])=>k+' um '+eur(n)+' überschritten.').join(' ')+' Die Überschreitungen nicht addieren.</p>':'')+'<div class="rw-totals">'+balance('Jahr · frei',r.annual)+balance('Davon höchstens für Ersatzpflege',r.sub)+balance(by('rw-q').value+' · Entlastung frei',r.relief)+'</div><p>Rechnerischer Rest unter den Höchstgrenzen. Bereits genutzte, von der Kasse anerkannte Beträge eintragen.</p>';
   if(invoice.value===''&&!invoice.validity.badInput){preview.textContent='Noch keine weitere Rechnung eingegeben.';return;}
   const kind=by('rw-plan-kind').value,p=planInvoice(r,kind,invoice.valueAsNumber);
   if(!p){preview.textContent=over.length?'Zuerst die angegebenen Überschreitungen mit der Kasse klären.':'Bitte einen gültigen Rechnungsbetrag mit höchstens zwei Nachkommastellen eingeben.';return;}
   preview.innerHTML='<div class="rw-totals">'+balance('Rechnerisch deckbar',p.covered)+balance('Aus diesem Budget nicht gedeckt',p.uncovered)+balance('Danach frei · '+(kind==='vp'?'Teilgrenze':kind==='relief'?quarter.value:'Jahresbetrag'),p.remaining)+'</div><p>Nur Vorschau; die bisher genutzten Beträge bleiben unverändert. Andere Kostenträger und weitere Voraussetzungen sind gesondert zu prüfen.</p>';
  }
  quarter.onchange=()=>{
   lastQuarter=quarter.value;
   reliefInput.value=quarters.get(lastQuarter);
   refresh();
  };
  by('rw-reset').onclick=()=>{
   if(!window.confirm('Alle Budget- und Vorschaubeträge für 2027 auf dieser Seite zurücksetzen?'))return;
   for(const k of ['vp','kp','acute'])by('rw-'+k).value='0';
   for(const key of quarters.keys())quarters.set(key,'0');
   reliefInput.value='0';by('rw-plan-amount').value='';refresh();
  };
  panel.addEventListener('input',refresh);panel.addEventListener('change',refresh);refresh();
 }
}
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',mount);
return {picker,note,comparison,budget,planInvoice,lowerThanPrior,protectionText};
});
