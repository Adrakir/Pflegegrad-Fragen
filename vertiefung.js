(()=>{'use strict';
const $=id=>document.getElementById(id),d=JSON.parse($('vt-data').textContent);
function choose(list,at){list.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===at)));}
document.querySelectorAll('.vt-organ').forEach(el=>{
 const organ=d.atlas.find(o=>o.id===el.dataset.atlas),points=organ.points,pins=[...el.querySelectorAll('.vt-pin')],legend=[...el.querySelectorAll('.vt-legend-item')],status=el.querySelector('.vt-atlas-status'),next=el.querySelector('.vt-next');let index=0,score=0,answered=false,mode='learn';
 const show=(i)=>{choose(pins,i);choose(legend,i);status.replaceChildren();const strong=document.createElement('strong');strong.textContent=points[i][0];status.append(strong,document.createTextNode(points[i][3]));};
 function labels(){pins.forEach((b,i)=>b.setAttribute('aria-label','Markierung '+(i+1)+(mode==='learn'?': '+points[i][0]:'')));}
 function learn(){mode='learn';el.dataset.mode=mode;next.hidden=true;labels();choose(pins,-1);choose(legend,-1);status.textContent='Wählen Sie eine Markierung oder einen Begriff.';}
 function prompt(){choose(pins,-1);answered=false;next.hidden=true;status.textContent='Aufgabe '+(index+1)+' von '+points.length+': Wo befindet sich die Struktur „'+points[index][0]+'“? Wählen Sie die passende Zahl im Bild.';}
 el.querySelector('.vt-learn').onclick=learn;
 el.querySelector('.vt-quiz-start').onclick=()=>{mode='quiz';el.dataset.mode=mode;index=0;score=0;labels();prompt();};
 pins.forEach((b,i)=>b.onclick=()=>{if(mode==='learn'){show(i);return;}if(answered)return;answered=true;choose(pins,i);if(i===index){score++;status.textContent='Richtig! '+points[index][0]+' — '+points[index][3];}else{status.textContent='Noch nicht richtig. Markierung '+(index+1)+' bezeichnet '+points[index][0]+'. '+points[index][3];}next.hidden=false;next.textContent=index===points.length-1?'Ergebnis':'Weiter';});
 legend.forEach((b,i)=>b.onclick=()=>show(i));next.onclick=()=>{if(!answered)return;index++;if(index===points.length){status.textContent=score+' von '+points.length+' richtig. Sie können den Lernmodus oder eine neue Runde wählen.';next.hidden=true;return;}prompt();pins[0].focus();};learn();
});
document.querySelectorAll('.vt-paper').forEach(el=>{
 const p=d.papers.find(x=>x.id===el.dataset.paper),clock=el.querySelector('.vt-clock'),timerBtn=el.querySelector('.vt-timer-start'),timerStatus=el.querySelector('.vt-timer-status'),checks=[...el.querySelectorAll('.vt-point')],drafts=[...el.querySelectorAll('.vt-draft')],solutions=[...el.querySelectorAll('.vt-solution')];let seconds=p.duration*60,deadline=0,interval=null;
 function renderClock(){clock.textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');}
 function tick(){seconds=Math.max(0,Math.ceil((deadline-Date.now())/1000));renderClock();if(!seconds){clearInterval(interval);interval=null;timerBtn.disabled=true;timerBtn.textContent='Zeit abgelaufen';timerStatus.textContent='Übungszeit beendet. Sie können weiterarbeiten.';}}
 function stop(){if(interval!==null){clearInterval(interval);interval=null;seconds=Math.max(0,Math.ceil((deadline-Date.now())/1000));renderClock();}timerBtn.textContent=seconds?'Timer fortsetzen':'Zeit abgelaufen';timerBtn.disabled=!seconds;}
 timerBtn.onclick=()=>{if(interval!==null){stop();timerStatus.textContent='Timer pausiert.';return;}if(!seconds)return;deadline=Date.now()+seconds*1000;interval=setInterval(tick,250);timerBtn.textContent='Timer pausieren';timerStatus.textContent='Timer läuft.';};
 el.querySelector('.vt-timer-reset').onclick=()=>{stop();seconds=p.duration*60;renderClock();timerBtn.textContent='Timer starten';timerBtn.disabled=false;timerStatus.textContent='Timer zurückgesetzt.';};
 function score(){const n=checks.filter(c=>c.checked).length;el.querySelector('.vt-score').textContent=n+' von '+checks.length+' Lernpunkten';el.querySelector('.vt-score-progress').value=n;}
 checks.forEach(c=>c.onchange=score);score();
 el.querySelector('.vt-clear').onclick=()=>{drafts.forEach(t=>t.value='');checks.forEach(c=>c.checked=false);solutions.forEach(x=>x.open=false);score();el.querySelector('.vt-reset-status').textContent='Antworten und Lernpunkte zurückgesetzt.';};
 function print(result){const previous=solutions.map(x=>x.open);solutions.forEach(x=>x.open=result);const copies=drafts.map(t=>{const x=document.createElement('div');x.className='vt-print-answer';x.hidden=true;x.textContent=result?(t.value||'Keine Antwort eingetragen.'):' ';t.after(x);return x;});document.body.classList.add('vt-print',result?'vt-print-result':'vt-print-blank');el.classList.add('vt-paper-print');try{window.print();}finally{document.body.classList.remove('vt-print','vt-print-result','vt-print-blank');el.classList.remove('vt-paper-print');copies.forEach(x=>x.remove());solutions.forEach((x,i)=>x.open=previous[i]);}}
 el.querySelector('.vt-print-blank').onclick=()=>print(false);el.querySelector('.vt-print-result').onclick=()=>print(true);
});
$('vt-filter').onchange=()=>{let n=0;document.querySelectorAll('.vt-paper').forEach(el=>{el.hidden=$('vt-filter').value!=='all'&&el.dataset.type!==$('vt-filter').value;if(!el.hidden)n++;});$('vt-count').textContent=n+(n===1?' Übungsprüfung sichtbar':' Übungsprüfungen sichtbar');};
})();
