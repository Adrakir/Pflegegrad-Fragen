/* Pflegegrad-Orientierung für Erwachsene. Regeln: § 15 SGB XI, Anlagen 1/2;
   BR 2026 und BR 2027, Abschnitt 5.10.1, § 142b SGB XI. Stand 23.12.2026. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.CareCalculator=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const round4=n=>Math.round((n+Number.EPSILON)*10000)/10000;
const levels={1:{limits:[2,4,6,10],points:[0,2.5,5,7.5,10]},2:{limits:[2,6,11,17],points:[0,3.75,7.5,11.25,15]},3:{limits:[1,3,5,7],points:[0,3.75,7.5,11.25,15]},4:{limits:[3,8,19,37],points:[0,10,20,30,40]},5:{limits:[1,2,4,6],points:[0,5,10,15,20]},6:{limits:[1,4,7,12],points:[0,3.75,7.5,11.25,15]}};
// No implicit change based on today's date. Existing calls retain the 2026 scale.
const levels27={...levels,1:{...levels[1],limits:[2,4,7,10]},4:{...levels[4],limits:[4,10,25,40]},6:{...levels[6],limits:[2,4,7,12]}};
const thresholds={2026:[12.5,27,47.5,70,90],2027:[15,30,50,70,90]};
function context(v={}){
 const reason=['first','raise','repeat','appeal','new'].includes(v?.reason)?v.reason:'first';
 const validDate=d=>typeof d==='string'&&/^20(26|27)-[01]\d-[0-3]\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d?d:'';
 const date=validDate(v?.date);
 const visit=reason==='repeat'?'':validDate(v?.visit);
 const prior=reason==='first'||reason==='new'?'':(/^[1-5]$/.test(String(v?.prior))?String(v.prior):'');
 return {reason,date,visit,prior};
}
function ruleYear(v){const c=context(v);return c.date?Number(c.date.slice(0,4)):null;}
function options(item){if(item.kind==='frequency')return['0','help'];if(item.kind==='tube')return['0','6','3'];if(item.kind==='behavior')return['0','1','3','5'];if(item.kind==='continence')return['na','0','1','2','3'];return['0','1','2','3'];}
function valid(item,a){if(!a||!options(item).includes(a.choice))return false;if(item.kind!=='frequency'||a.choice==='0')return true;if(String(a.count??'').trim()==='')return false;const n=Number(a.count);if(!Number.isFinite(n)||n<=0||n>10000)return false;const idx=Number(item.id.split('.')[1]);if(idx===12&&a.unit==='day')return n===1;return(idx>=13?['week','month']:['day','week','month']).includes(a.unit);}
function weighted(id,raw,year=2026){const t=(year===2027?levels27:levels)[id];return t.points[t.limits.filter(x=>raw>=x).length];}
function grade(total,year=2026,infant=false){
 const g=thresholds[year].filter(x=>total>=x).length;
 return infant&&g?Math.min(5,g+1):g;
}
function compare(raw,infant=false){
 if(!Array.isArray(raw)||raw.length!==6||!raw.every(v=>Number.isInteger(v)&&v>=0))return null;
 return [2026,2027].map(year=>{
  const values=raw.map((v,i)=>weighted(i+1,v,year));
  const total=values[0]+Math.max(values[1],values[2])+values[3]+values[4]+values[5];
  return {year,values,total,grade:grade(total,year,infant)};
 });
}
function dailySum(items,answers){const totals={day:0,week:0,month:0};for(const i of items){const a=answers[i.id];if(valid(i,a)&&a.choice==='help')totals[a.unit]=round4(totals[a.unit]+Number(a.count));}return round4(totals.day+round4(totals.week/7)+round4(totals.month/30));}
function therapy(items,answers){const a=dailySum(items.filter(i=>i.group==='A'),answers),b=dailySum(items.filter(i=>i.group==='B'),answers);let c=0;for(const i of items.filter(i=>i.group==='C')){const v=answers[i.id];if(!valid(i,v)||v.choice!=='help')continue;const idx=Number(i.id.split('.')[1]);if(idx===12&&v.unit==='day')c=round4(c+60);else c=round4(c+Number(v.count)*(v.unit==='week'?4.3:1)*(idx===12||idx===15?2:1));}const groupA=a<1?0:a<=3?1:a<=8?2:3;const groupB=b<round4(1/7)?0:b<1?1:b<3?2:3;const groupC=c<4.3?0:c<8.6?1:c<12.9?2:c<60?3:6;const diet=items.find(i=>i.group==='D');const groupD=valid(diet,answers[diet.id])?Number(answers[diet.id].choice):0;return{raw:groupA+groupB+groupC+groupD,dailyA:a,dailyB:b,monthlyC:c,groupA,groupB,groupC,groupD};}
function calculate(data,answers,year=2026){const modules=data.modules.map(m=>{const answered=m.items.filter(i=>valid(i,answers[i.id])).length;let raw=0,details=null;if(m.id===5){details=therapy(m.items,answers);raw=details.raw;}else for(const i of m.items){const a=answers[i.id];if(valid(i,a)&&a.choice!=='na')raw+=Number(a.choice)*(i.factor||1);}const uncertain=m.items.filter(i=>answers[i.id]?.uncertain===true).length;return{id:m.id,uncertain,answered,count:m.items.length,complete:answered===m.items.length,raw,weighted:weighted(m.id,raw,year),details};});const complete=modules.every(m=>m.complete),uncertain=modules.reduce((s,m)=>s+m.uncertain,0);const total=complete?modules[0].weighted+Math.max(modules[1].weighted,modules[2].weighted)+modules[3].weighted+modules[4].weighted+modules[5].weighted:null;return{modules,complete,uncertain,confirmed:complete&&uncertain===0,answered:modules.reduce((s,m)=>s+m.answered,0),count:modules.reduce((s,m)=>s+m.count,0),total,grade:complete&&uncertain===0?grade(total,year):null};}
function sanitize(data,input){const answers={};if(!input||typeof input!=='object')return answers;for(const m of data.modules)for(const i of m.items){const a=input[i.id];if(valid(i,a)){answers[i.id]={choice:a.choice};if(i.kind==='frequency'&&a.choice==='help'){answers[i.id].count=String(Number(a.count));answers[i.id].unit=a.unit;}}}return answers;}
function sanitizeDraft(data,input){const out={};if(!input||typeof input!=='object'||Array.isArray(input))return out;for(const m of data.modules)for(const i of m.items){const a=input[i.id];if(!a||typeof a!=='object')continue;const v={};if(options(i).includes(a.choice)){v.choice=a.choice;if(i.kind==='frequency'&&a.choice==='help'){const count=typeof a.count==='number'||typeof a.count==='string'?String(a.count):'';const numeric=count.replace(',','.');v.count=numeric.trim()!==''&&numeric.length<=30&&Number.isFinite(Number(numeric))?String(Number(numeric)):'';const idx=Number(i.id.split('.')[1]);v.unit=(idx>=13?['week','month']:['day','week','month']).includes(a.unit)?a.unit:idx>=12?'week':'day';}}if(a.uncertain===true)v.uncertain=true;if(Object.keys(v).length)out[i.id]=v;}return out;}
return{context,ruleYear,compare,thresholds,levels27,round4,levels,options,valid,weighted,grade,dailySum,therapy,calculate,sanitize,sanitizeDraft};
});
