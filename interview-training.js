(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else{root.CareInterview=api;if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',api.mount);else api.mount();}})(globalThis,function(){
'use strict';
function start(cases){return {caseId:cases[0].id,progress:Object.fromEntries(cases.map(c=>[c.id,{step:0,answers:c.steps.map(()=>({selected:null,confirmed:null}))}]))};}
function active(cases,state){return cases.find(c=>c.id===state.caseId);}
function changeCase(cases,state,id){if(!cases.some(c=>c.id===id))return false;state.caseId=id;return true;}
function choose(cases,state,index){const c=active(cases,state),p=state.progress[c.id],step=c.steps[p.step];if(!step||!Number.isInteger(index)||!step.choices[index])return false;const a=p.answers[p.step];if(a.selected!==index)a.confirmed=null;a.selected=index;return true;}
function confirmAnswer(cases,state){const c=active(cases,state),p=state.progress[c.id],a=p.answers[p.step];if(!a||a.selected===null)return null;a.confirmed=a.selected;return c.steps[p.step].choices[a.confirmed];}
function navigate(cases,state,index){const c=active(cases,state);if(!Number.isInteger(index)||index<0||index>c.steps.length)return false;state.progress[c.id].step=index;return true;}
function score(cases,state){const c=active(cases,state),p=state.progress[c.id];return p.answers.filter(a=>a.confirmed!==null).length;}
function reset(cases,state){const c=active(cases,state);state.progress[c.id]={step:0,answers:c.steps.map(()=>({selected:null,confirmed:null}))};}
function mount(){
 const $=id=>document.getElementById(id),root=$('gespraechstraining'),data=$('interview-data');if(!root||!data)return;
 const cases=JSON.parse(data.textContent),state=start(cases),select=$('interview-case');
 const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 for(const c of cases){const o=el('option',c.name);o.value=c.id;select.append(o);}
 function render(focus=false){
  const c=active(cases,state),p=state.progress[c.id],step=c.steps[p.step],completed=score(cases,state);
  select.value=c.id;$('interview-case-intro').textContent=c.intro;$('interview-progress').max=c.steps.length;$('interview-progress').value=completed;
  $('interview-progress-label').textContent=completed+' von '+c.steps.length+' Gesprächssituationen bearbeitet';
  $('interview-stage').hidden=!step;$('interview-summary').hidden=!!step;
  if(!step){
   $('interview-summary-count').textContent=completed+' von '+c.steps.length+' Situationen mit Rückfrage angesehen. Keine Bewertung oder Pflegegrad-Einstufung.';
   const list=$('interview-review');list.replaceChildren();
   for(const [i,s] of c.steps.entries()){const a=p.answers[i],li=el('li'),heading=el('strong',s.topic);li.className='interview-review-entry';li.append(heading);if(a.confirmed!==null){const v=s.choices[a.confirmed];li.append(el('p','Versuchte Antwort: '+v.answer),el('p','Rückfrage: '+v.follow),el('p','Einordnung: '+v.feedback));}else li.append(el('p','Noch nicht bestätigt.'));
    const b=el('button','Situation '+(i+1)+' ansehen');b.type='button';b.className='subtle';b.addEventListener('click',()=>{navigate(cases,state,i);render(true)});li.append(b);list.append(li);}
   if(focus)$('interview-summary-title').focus();return;
  }
  $('interview-topic').textContent=step.topic;$('interview-step-title').textContent='Situation '+(p.step+1)+' von '+c.steps.length;$('interview-fact').textContent=step.fact;$('interview-question').textContent=step.question;
  const a=p.answers[p.step],choices=$('interview-choices');choices.replaceChildren();
  for(const [i,choice] of step.choices.entries()){
   const label=el('label'),input=el('input'),span=el('span',choice.answer);input.type='radio';input.name='interview-answer';input.value=String(i);input.checked=a.selected===i;label.className='interview-option';label.append(input,span);choices.append(label);
   input.addEventListener('change',()=>{choose(cases,state,i);updateFeedback();});
  }
  function updateFeedback(){
   const current=p.answers[p.step],answer=current.confirmed===null?null:step.choices[current.confirmed];
   $('interview-confirm').disabled=current.selected===null;
   $('interview-feedback').hidden=!answer;
   $('interview-followup').textContent=answer?.follow||'';$('interview-explanation').textContent=answer?.feedback||'';
   const done=score(cases,state);$('interview-progress').value=done;$('interview-progress-label').textContent=done+' von '+c.steps.length+' Gesprächssituationen bearbeitet';
  }
  // Confirm only the visible choice; selecting a different radio hides its old feedback.
  $('interview-confirm').onclick=()=>{confirmAnswer(cases,state);updateFeedback();if(!$('interview-feedback').hidden){$('interview-feedback').tabIndex=-1;$('interview-feedback').focus({preventScroll:true});}};
  $('interview-prev').disabled=p.step===0;
  $('interview-next').textContent=p.step===c.steps.length-1?'Zum Übungsüberblick':'Nächste Situation';
  updateFeedback();if(focus)$('interview-step-title').focus();
 }
 select.addEventListener('change',()=>{changeCase(cases,state,select.value);render();});
 $('interview-prev').addEventListener('click',()=>{const p=state.progress[state.caseId];if(navigate(cases,state,p.step-1))render(true)});
 $('interview-next').addEventListener('click',()=>{const p=state.progress[state.caseId];if(navigate(cases,state,p.step+1))render(true)});
 $('interview-return').addEventListener('click',()=>{navigate(cases,state,0);render(true)});
 $('interview-reset').addEventListener('click',()=>{const p=state.progress[state.caseId];if(p.answers.some(a=>a.selected!==null)&&!window.confirm('Nur die fiktiven Antworten dieses Übungsfalls zurücksetzen? Ihre persönlichen Angaben und die anderen Übungsfälle bleiben erhalten.'))return;reset(cases,state);render(true);});
 $('interview-summary').querySelector('a[href="#termin"]').addEventListener('click',()=>{const d=$('termin');if(d)d.open=true;});
 render();
}
return{start,active,changeCase,choose,confirmAnswer,navigate,score,reset,mount};
});
