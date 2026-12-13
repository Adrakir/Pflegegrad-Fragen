(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.CareCampus=factory();})(globalThis,function(){
'use strict';
const KEY='pflegegrad-campus-v1',limit=150,skills=['Beobachtung','Kommunikation','Planung','Zusammenarbeit','Reflexion'];
const fields=['c-situation','c-good','c-hard','c-help','c-doc','c-old-note','c-new-note','c-objection','p-person','p-resource','p-need','p-goal','p-action','p-review','p-sbar-s','p-sbar-b','p-sbar-a','p-sbar-r','t-goal','t-action','t-review','family-note','family-emergency','self-wish','self-note','teacher-topic','teacher-feedback'];
const numbers=['c-old','c-new','c-budget','c-spend','t-baseline','t-now'];
const safeText=(v,n=2500)=>typeof v==='string'?v.slice(0,n):'';
const date=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(Date.parse(s+'T00:00:00Z')).toISOString().slice(0,10)===s;
function bounded(v,min,max){if(v===''||v===null||v===undefined)return null;const n=Number(v);return Number.isFinite(n)&&n>=min&&n<=max?n:null;}
function clean(input){const s={schema:1,kind:'pflegegrad-campus',fields:{},tasks:[],routine:[],done:[],competence:{}};if(!input||typeof input!=='object')return s;
for(const k of fields)s.fields[k]=safeText(input.fields?.[k]);for(const k of numbers){const n=bounded(input.fields?.[k],0,k.startsWith('c-b')||k==='c-spend'?1000000:k.startsWith('t-')?10:100);s.fields[k]=n===null?'':String(n);}
const ids=new Set();for(const t of Array.isArray(input.tasks)?input.tasks.slice(0,limit):[]){if(typeof t?.id!=='string'||!/^[a-zA-Z0-9-]{1,60}$/.test(t.id)||ids.has(t.id)||!safeText(t.title,200).trim()||!date(t.date))continue;ids.add(t.id);s.tasks.push({id:t.id,title:safeText(t.title,200),date:t.date,owner:safeText(t.owner,120),done:t.done===true});}
for(const t of Array.isArray(input.routine)?input.routine.slice(0,40):[]){if(typeof t==='string'&&t.trim())s.routine.push(safeText(t,120));}
s.done=[...new Set((Array.isArray(input.done)?input.done:[]).filter(x=>typeof x==='string'&&/^\d{2}:[123]$/.test(x)))].filter(x=>Number(x.slice(0,2))>=1&&Number(x.slice(0,2))<=11);for(const k of skills){const n=bounded(input.competence?.[k],0,2);if(n!==null&&Number.isInteger(n))s.competence[k]=n;}return s;}
function compare(before,now){const a=bounded(before,0,100),b=bounded(now,0,100);return a===null||b===null?null:Math.round((b-a)*100)/100;}
function budget(available,spent){const a=bounded(available,0,1000000),b=bounded(spent,0,1000000);return a===null||b===null?null:Math.round((a-b)*100)/100;}
function move(list,idx,direction){const out=list.slice(),to=idx+direction;if(!Number.isInteger(idx)||![-1,1].includes(direction)||idx<0||idx>=out.length||to<0||to>=out.length)return out;[out[idx],out[to]]=[out[to],out[idx]];return out;}
function assess(values){return values.length===5&&values.every(x=>Number.isInteger(x)&&x>=0&&x<=2)?values.reduce((a,b)=>a+b,0):null;}
function normalize(s){return String(s??'').toLocaleLowerCase('de-DE').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss');}
return{KEY,fields,numbers,skills,clean,bounded,compare,budget,move,assess,normalize,date};
});
