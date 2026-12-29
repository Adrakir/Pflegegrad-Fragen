(()=>{'use strict';
const $=id=>document.getElementById(id),d=JSON.parse($('th-data').textContent);
function choose(buttons,index){buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===index)));}
document.querySelectorAll('.th-card').forEach(el=>{
 const t=d.disciplines.find(t=>t.id===el.dataset.therapy),steps=[...el.querySelectorAll('.th-flow li')],prev=el.querySelector('.th-prev'),next=el.querySelector('.th-next'),status=el.querySelector('.th-step-status'),options=[...el.querySelectorAll('.th-check')];let step=0;
 function render(){steps.forEach((x,i)=>i===step?x.setAttribute('aria-current','step'):x.removeAttribute('aria-current'));prev.disabled=step===0;next.disabled=step===steps.length-1;status.textContent='Schritt '+(step+1)+' von '+steps.length+' · '+steps[step].textContent;}
 prev.onclick=()=>{step=Math.max(0,step-1);render();};next.onclick=()=>{step=Math.min(steps.length-1,step+1);render();};render();choose(options,-1);
 options.forEach((b,i)=>b.onclick=()=>{choose(options,i);el.querySelector('.th-feedback').textContent=(i===t.correct?'Passend. ':'Noch nicht passend. ')+t.why;});
});
document.querySelectorAll('.th-case').forEach(el=>{
 const c=d.cases.find(x=>x.id===el.dataset.case),stages=[...el.querySelectorAll('.th-stage')],prev=el.querySelector('.th-case-prev'),next=el.querySelector('.th-case-next'),reset=el.querySelector('.th-case-reset'),status=el.querySelector('.th-case-status'),result=el.querySelector('.th-case-result'),progress=el.querySelector('progress');let at=0,answers=stages.map(()=>null);
 function render(){stages.forEach((s,i)=>s.hidden=i!==at);prev.disabled=at===0;next.disabled=answers[at]===null||at===stages.length-1;const n=answers.filter(x=>x!==null).length;progress.value=n;status.textContent=n+' von '+stages.length+' bearbeitet · Situation '+(at+1);result.textContent=n===stages.length?answers.filter((x,i)=>x===c.stages[i].correct).length+' von '+stages.length+' passenden Entscheidungen (Lernrückmeldung, keine Prüfungsnote). Sie können Ihre Antworten überarbeiten und den Musterplan öffnen.':'';}
 stages.forEach((s,j)=>{const buttons=[...s.querySelectorAll('.th-case-choice')];choose(buttons,-1);buttons.forEach((b,i)=>b.onclick=()=>{answers[j]=i;choose(buttons,i);s.querySelector('.th-case-feedback').textContent=(i===c.stages[j].correct?'Passend. ':'Noch nicht passend. ')+c.stages[j].why;render();});});
 prev.onclick=()=>{at=Math.max(0,at-1);render();};next.onclick=()=>{if(answers[at]!==null)at=Math.min(stages.length-1,at+1);render();};reset.onclick=()=>{if(answers.some(a=>a!==null)&&!window.confirm('Die bisherigen Entscheidungen für diesen Fall zurücksetzen?'))return;at=0;answers.fill(null);stages.forEach(s=>{choose([...s.querySelectorAll('.th-case-choice')],-1);s.querySelector('.th-case-feedback').textContent='';});render();};render();
 el.querySelector('.th-print-case').onclick=()=>printSection($('komplexe-faelle'),el);
});
$('th-case-filter').onchange=()=>{let n=0;document.querySelectorAll('.th-case').forEach(el=>{el.hidden=$('th-case-filter').value!=='all'&&el.dataset.case!==$('th-case-filter').value;if(!el.hidden)n++;});$('th-filter-status').textContent=n+(n===1?' Fallakte sichtbar':' Fallakten sichtbar');};
function printSection(section,selected,cleanup=()=>{}){
 const copies=[];
 if(selected){const c=d.cases.find(x=>x.id===selected.dataset.case);selected.querySelectorAll('.th-stage').forEach((stage,i)=>{const p=document.createElement('p');p.className='th-print-solution';p.hidden=true;p.textContent='Musterlösung: '+c.stages[i].options[c.stages[i].correct]+' — '+c.stages[i].why;stage.append(p);copies.push(p);});}
 document.body.classList.add('th-print');section.classList.add('th-print-target');if(selected)selected.classList.add('th-print-case-target');
 const restore=()=>{document.body.classList.remove('th-print');section.classList.remove('th-print-target');if(selected)selected.classList.remove('th-print-case-target');copies.forEach(p=>p.remove());cleanup();};
 window.addEventListener('afterprint',restore,{once:true});try{window.print();}catch(err){window.removeEventListener('afterprint',restore);restore();throw err;}
}
const goalFields=['wish','resources','goal','help','observation','evaluation'].map(x=>$('th-'+x));
const demo=['Ich möchte morgens in Ruhe meine Kleidung auswählen.','Leon wählt selbst seine Kleidung; Bilder helfen bei der Orientierung.',d.disciplines[0].goal,'Familie bietet vereinbarte Bildkarten und nach Bedarf Hinweise an; Ergotherapie stimmt Struktur mit Leon ab.','Montag: Leon wählte das T-Shirt; ein visueller Hinweis half beim nächsten Schritt. Er bat um Pause.','Nach fünf Schultagen mit Leon besprechen, welche Unterstützung angenehm war und welche verändert werden soll.'];
const hasGoal=()=>goalFields.some(f=>f.value.trim()!=='');
$('th-demo').onclick=()=>{if(hasGoal()&&!window.confirm('Vorhandene Eingaben durch das fiktive Beispiel ersetzen?'))return;goalFields.forEach((f,i)=>f.value=demo[i]);$('th-goal-status').textContent='Fiktiver Beispielbogen geladen. Sie können alle Felder bearbeiten.';};
$('th-goal-reset').onclick=()=>{if(hasGoal()&&!window.confirm('Alle eigenen Einträge in diesem Zielbogen löschen?'))return;goalFields.forEach(f=>f.value='');$('th-goal-status').textContent='Bogen geleert.';};
$('th-goal-print').onclick=()=>{const copies=goalFields.map(f=>{const p=document.createElement('span');p.className='th-print-value';p.style.display='none';p.textContent=f.value||'—';f.after(p);return p;});document.body.classList.add('th-print-goal');printSection($('therapiewerkstatt'),null,()=>{document.body.classList.remove('th-print-goal');copies.forEach(p=>p.remove());});};
const phrases=[...document.querySelectorAll('.th-phrase')],display=$('th-phrase-display');phrases.forEach((b,i)=>b.onclick=()=>{choose(phrases,i);display.textContent=d.communication[i][1];});$('th-clear').onclick=()=>{choose(phrases,-1);display.textContent='Was möchten Sie sagen?';};$('th-print-board').onclick=()=>printSection($('kommunikationstafel'));
document.querySelectorAll('.ak-organ').forEach(el=>{const terms=d.structures[el.dataset.organ],buttons=[...el.querySelectorAll('.th-structure')];buttons.forEach((b,i)=>b.onclick=()=>{choose(buttons,i);el.querySelector('.th-structure-info').textContent=terms[i][0]+': '+terms[i][1];});});
})();
