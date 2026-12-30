/* Fictional public practice only. State lives in the open page; no personal entries. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else{const start=()=>api.mount(document);if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();}})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
function mount(doc){
 for(const lab of doc.querySelectorAll('[data-decision-lab]')){
  const cases=[...lab.querySelectorAll('.dp-case')],select=lab.querySelector('[data-dp-select]'),toolbar=lab.querySelector('.dp-toolbar');
  if(!cases.length||!select||!toolbar)continue;
  const previous=lab.querySelector('[data-dp-prev]'),next=lab.querySelector('[data-dp-next]'),reset=lab.querySelector('[data-dp-reset]'),progress=lab.querySelector('[data-dp-progress]'),status=lab.querySelector('[data-dp-status]');
  let current=0;const visited=new Set();
  function update(){progress.value=visited.size;status.textContent='Situation '+(current+1)+' von '+cases.length+' · '+visited.size+' von '+cases.length+' Situationen mit Rückmeldung angesehen.';previous.disabled=current===0;next.disabled=current===cases.length-1;}
  function show(index){if(!Number.isInteger(index)||index<0||index>=cases.length)return false;current=index;for(const [i,c] of cases.entries())c.hidden=i!==index;select.value=cases[index].id;update();return true;}
  function reveal(id){const index=cases.findIndex(c=>c.id===id);if(index<0&&id!==lab.id)return;
   // An explicitly selected learning destination may leave the campus's optional simple view.
   if(doc.body.classList.contains('cp-simple'))doc.getElementById('cp-simple')?.click();
   if(index>=0)show(index);
  }
  for(const [i,c] of cases.entries())for(const choice of c.querySelectorAll('.dp-choice'))choice.addEventListener('toggle',()=>{if(choice.open){visited.add(i);update();}});
  select.addEventListener('change',()=>reveal(select.value));previous.addEventListener('click',()=>show(current-1));next.addEventListener('click',()=>show(current+1));
  reset.addEventListener('click',()=>{for(const choice of lab.querySelectorAll('.dp-choice'))choice.open=false;visited.clear();show(0);});
  window.addEventListener('hashchange',()=>reveal(location.hash.slice(1)));
  window.addEventListener('pflege:decision-reveal',e=>reveal(e.detail));
  toolbar.hidden=false;show(0);reveal(location.hash.slice(1));
 }
}
return{mount};
});
