(()=>{'use strict';
const by=id=>document.getElementById(id),root=by('entscheidungslabor'),data=JSON.parse(by('sim-data').textContent);if(!root)return;
const cards=[...root.querySelectorAll('.sim-case')],timeline=[...root.querySelectorAll('[data-sim-step]')];let current=null,node='start',trail=[],pending=null;const drafts={};
const el=(tag,text,cls)=>{const x=document.createElement(tag);if(text)x.textContent=text;if(cls)x.className=cls;return x};
function render(){
 by('sim-title').textContent=current.title;by('sim-context').replaceChildren(el('p',current.intro),el('p','Lernziel: '+current.goal,'sim-goal'));
 cards.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.simCase===current.id)));
 const activeStep=node==='end'?2:Math.min(pending?trail.length-1:trail.length,1);timeline.forEach((s,i)=>{s.classList.toggle('sim-active',i===activeStep);if(i===activeStep)s.setAttribute('aria-current','step');else s.removeAttribute('aria-current');});
 by('sim-log').replaceChildren(...trail.map(t=>{const li=el('li');li.append(el('strong',t.label),el('p',t.text),el('p',t.feedback,'sim-log-feedback'));return li;}));
 by('sim-progress').textContent=trail.length+' von 2 Entscheidungen getroffen';
 by('sim-options').replaceChildren();by('sim-feedback').hidden=true;by('sim-next').hidden=true;by('sim-reset').hidden=false;
 const link=el('a',current.sourceLabel);link.href=current.source;by('sim-source').replaceChildren(link);
 if(node==='end'){by('sim-scene').replaceChildren(el('h4','Reflexion und Musterlösung'),el('p',current.debrief),el('p',current.reflection,'sim-goal'));return;}
 const n=current.nodes[node];by('sim-scene').replaceChildren(el('h4',n.label),el('p',n.scene),el('p',n.prompt,'sim-question'));
 n.choices.forEach((c,i)=>{const b=el('button',c.text,'sim-choice');b.type='button';b.dataset.choice=String(i);b.addEventListener('click',()=>choose(c,n));b.disabled=!!pending;b.classList.toggle('sim-chosen',c===pending);by('sim-options').append(b);});if(pending){by('sim-feedback').replaceChildren(el('strong','Mögliche Folge und fachliche Einordnung'),el('p',pending.feedback));by('sim-feedback').hidden=false;by('sim-next').textContent=pending.next==='end'?'Zur Reflexion':'Weiter zum Verlauf';by('sim-next').hidden=false;}
}
function choose(c,n){if(pending)return;pending=c;trail.push({label:n.label,text:c.text,feedback:c.feedback});render();by('sim-next').focus();}
function start(c,fresh=false){
 if(current&&!fresh)drafts[current.id]={node,trail:[...trail],pending};
 current=c;const saved=fresh?null:drafts[c.id];node=saved?.node||'start';trail=saved?[...saved.trail]:[];pending=saved?.pending||null;render();
}
cards.forEach(b=>b.addEventListener('click',()=>start(data.find(c=>c.id===b.dataset.simCase))));
by('sim-next').addEventListener('click',()=>{if(!pending)return;node=pending.next;pending=null;render();by('sim-title').tabIndex=-1;by('sim-title').focus({preventScroll:true});});
by('sim-reset').addEventListener('click',()=>{if(trail.length&&!window.confirm('Bisherigen Entscheidungsverlauf dieses Falls zurücksetzen?'))return;delete drafts[current.id];start(current,true);});
start(data[0]);
})();
