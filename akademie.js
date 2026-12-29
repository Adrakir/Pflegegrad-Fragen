(()=>{'use strict';
const $=id=>document.getElementById(id),d=JSON.parse($('ak-data').textContent);
const button=(text,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.addEventListener('click',fn);return b;};
const shuffle=items=>{const out=[...items];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;};
const stopAnimations=[];
document.querySelectorAll('.ak-organ').forEach((el,i)=>{
 const a=d.anatomy[i],steps=[...el.querySelectorAll('.ak-flow li')],prev=el.querySelector('.ak-prev'),next=el.querySelector('.ak-next'),play=el.querySelector('.ak-play'),status=el.querySelector('.ak-step-status');let index=0,timer=null;
 const update=()=>{steps.forEach((s,j)=>j===index?s.setAttribute('aria-current','step'):s.removeAttribute('aria-current'));prev.disabled=index===0;next.disabled=index===steps.length-1;status.textContent='Schritt '+(index+1)+' von '+steps.length+' · '+steps[index].textContent;};
 const stop=()=>{clearInterval(timer);timer=null;play.textContent='Abspielen';play.setAttribute('aria-pressed','false');};stopAnimations.push(stop);prev.onclick=()=>{stop();index=Math.max(0,index-1);update();};next.onclick=()=>{stop();index=Math.min(steps.length-1,index+1);update();};play.onclick=()=>{if(timer!==null){stop();return;}stopAnimations.forEach(fn=>fn());index=0;update();play.textContent='Pause';play.setAttribute('aria-pressed','true');timer=setInterval(()=>{if(index===steps.length-1){stop();return;}index++;update();},2300);};update();
 const group=el.querySelector('.ak-answers');shuffle([a[7],a[8],a[9]]).forEach(opt=>{const b=button(opt,()=>{[...group.children].forEach(x=>x.setAttribute('aria-pressed',String(x===b)));el.querySelector('.ak-feedback').textContent=(opt===a[7]?'Richtig. ':'Noch nicht richtig. ')+a[10];});b.setAttribute('aria-pressed','false');group.append(b);});
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAnimations.forEach(fn=>fn());});
$('ak-year').onchange=()=>{let n=0;document.querySelectorAll('.ak-lesson').forEach(el=>{el.hidden=$('ak-year').value!=='all'&&el.dataset.year!==$('ak-year').value;if(!el.hidden)n++;});$('ak-count').textContent=n+' Einheiten';};
$('ak-print').onclick=()=>{const open=[...document.querySelectorAll('.ak-lesson:not([hidden]) details:not([open])')];open.forEach(x=>x.open=true);document.body.classList.add('ak-print');const restore=()=>{document.body.classList.remove('ak-print');open.forEach(x=>x.open=false);};window.addEventListener('afterprint',restore,{once:true});try{window.print();}catch(err){window.removeEventListener('afterprint',restore);restore();throw err;}};
let quiz=[],answers=[],optionOrders=[],idx=0,finished=false;
const quizBox=$('ak-quiz');
function focusQuestion(){quizBox.querySelector('h3')?.focus();}
function render(){
 quizBox.replaceChildren();
 const answered=answers.filter(a=>a!==null).length;
 if(finished){
  const score=quiz.filter((q,j)=>answers[j]===q[2]).length;
  const h=document.createElement('h3');h.tabIndex=-1;h.textContent=score+' von '+quiz.length+' richtig · '+Math.round(100*score/quiz.length)+' %';
  const info=document.createElement('p');info.textContent='Lernrückmeldung, keine Prüfungsnote. Vergleichen Sie Ihre Antworten mit den Begründungen.';
  quizBox.append(h,info);
  const review=document.createElement('div');review.className='ak-review-list';
  quiz.forEach((q,j)=>{const p=document.createElement('div');p.className='ak-review';const title=document.createElement('strong');title.textContent=(j+1)+'. '+(answers[j]===q[2]?'Richtig':'Noch nicht richtig')+' · '+q[1];const your=document.createElement('p');your.textContent='Ihre Antwort: '+answers[j];const solution=document.createElement('p');solution.textContent='Lösung: '+q[2]+'. '+q[5];p.append(title,your,solution);review.append(p);});
  quizBox.append(review);return;
 }
 const q=quiz[idx],h=document.createElement('h3');h.tabIndex=-1;h.className='ak-quiz-question';h.textContent='Frage '+(idx+1)+' von '+quiz.length+' · CE '+q[0]+' — '+q[1];
 const progress=document.createElement('progress');progress.max=quiz.length;progress.value=answered;progress.setAttribute('aria-label','Beantwortete Prüfungsfragen');
 const count=document.createElement('p');count.className='ak-meta';count.textContent=answered+' von '+quiz.length+' beantwortet';
 quizBox.append(progress,count,h);
 const wrap=document.createElement('div');wrap.className='ak-answers';wrap.setAttribute('role','group');wrap.setAttribute('aria-label','Antwortmöglichkeiten');
 const nav=document.createElement('div');nav.className='ak-actions ak-quiz-nav';
 const prev=button('Zurück',()=>{idx--;render();focusQuestion();});prev.disabled=idx===0;
 const next=button(idx===quiz.length-1?'Ergebnis ansehen':'Weiter',()=>{
  if(answers[idx]===null)return;
  if(idx===quiz.length-1){const first=answers.indexOf(null);if(first!==-1){idx=first;render();focusQuestion();return;}finished=true;}else idx++;
  render();focusQuestion();
 });next.disabled=answers[idx]===null;next.classList.add('ak-next');
 optionOrders[idx].forEach(a=>{const b=button(a,()=>{answers[idx]=a;[...wrap.children].forEach(x=>x.setAttribute('aria-pressed',String(x===b)));next.disabled=false;const n=answers.filter(x=>x!==null).length;progress.value=n;count.textContent=n+' von '+quiz.length+' beantwortet';});b.setAttribute('aria-pressed',String(answers[idx]===a));wrap.append(b);});
 nav.append(prev,next);quizBox.append(wrap,nav);
}
$('ak-start').onclick=()=>{
 if(quiz.length&&!finished&&answers.some(a=>a!==null)&&!window.confirm('Das laufende Training neu beginnen und bisherige Antworten verwerfen?'))return;
 const s=$('ak-set').value;quiz=shuffle(d.quiz.filter((q,i)=>s==='all'||i%3===Number(s)));answers=quiz.map(()=>null);optionOrders=quiz.map(q=>shuffle(q.slice(2,5)));idx=0;finished=false;render();focusQuestion();
};
document.querySelectorAll('.ak-score').forEach(s=>s.onchange=()=>{$('ak-rubric-result').textContent=[...document.querySelectorAll('.ak-score')].reduce((a,b)=>a+Number(b.value),0)+' von 10 Lernpunkten';});
})();
