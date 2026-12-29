const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const E=require('./calculator-engine.js'),data=require('./calculator-data.json');
const items=data.modules.flatMap(m=>m.items),byId=Object.fromEntries(items.map(i=>[i.id,i]));
const blank=()=>Object.fromEntries(items.map(i=>[i.id,{choice:'0'}]));
assert.equal(items.length,64);assert.equal(new Set(items.map(i=>i.id)).size,64);
assert.deepEqual(data.modules.map(m=>m.items.length),[5,11,13,13,16,6]);
// Explicit expected cut points from Anlage 2 / BRi chapter 5.10.1, not generated from the implementation.
const expected=[[[0,0],[1,0],[2,2.5],[3,2.5],[4,5],[5,5],[6,7.5],[9,7.5],[10,10],[15,10]],[[0,0],[1,0],[2,3.75],[5,3.75],[6,7.5],[10,7.5],[11,11.25],[16,11.25],[17,15],[33,15]],[[0,0],[1,3.75],[2,3.75],[3,7.5],[4,7.5],[5,11.25],[6,11.25],[7,15],[65,15]],[[0,0],[2,0],[3,10],[7,10],[8,20],[18,20],[19,30],[36,30],[37,40],[54,40]],[[0,0],[1,5],[2,10],[3,10],[4,15],[5,15],[6,20],[15,20]],[[0,0],[1,3.75],[3,3.75],[4,7.5],[6,7.5],[7,11.25],[11,11.25],[12,15],[18,15]]];
expected.forEach((rows,i)=>rows.forEach(([raw,w])=>assert.equal(E.weighted(i+1,raw),w,`Module ${i+1}, raw ${raw}`)));
[[0,0],[12.49,0],[12.5,1],[26.99,1],[27,2],[47.49,2],[47.5,3],[69.99,3],[70,4],[89.99,4],[90,5],[100,5]].forEach(([p,g])=>assert.equal(E.grade(p),g));
assert.equal(E.calculate(data,{}).total,null);assert.equal(E.calculate(data,{}).grade,null);
let a=blank(),r=E.calculate(data,a);assert.equal(r.complete,true);assert.equal(r.total,0);assert.equal(r.grade,0);
delete a['5.1'];assert.equal(E.calculate(data,a).total,null);
a=blank();for(const i of items)a[i.id]={choice:i.kind==='behavior'?'5':i.kind==='tube'?'6':i.kind==='frequency'?'help':'3',...(i.kind==='frequency'?{count:i.id==='5.12'?'1':'10',unit:Number(i.id.split('.')[1])>=13?'week':'day'}:{})};r=E.calculate(data,a);assert.equal(r.total,100);assert.equal(r.grade,5);assert.equal(r.modules[3].raw,54);assert.equal(r.modules[4].raw,15);
// Module 2/3 contribute the greater weighted value, never the sum.
a=blank();for(let i=1;i<=11;i++)a['2.'+i]={choice:'3'};a['3.10']={choice:'5'};r=E.calculate(data,a);assert.equal(r.total,15);assert.equal(r.modules[2].weighted,11.25);
a=blank();a['3.10']={choice:'5'};a['3.11']={choice:'5'};for(let i=1;i<=6;i++)a['6.'+i]={choice:'1'};a['5.1']={choice:'help',count:'3',unit:'day'};r=E.calculate(data,a);assert.equal(r.total,27.5);assert.equal(r.grade,2);
a['1.1']={choice:'2'};a['1.2']={choice:'2'};a['4.1']={choice:'3'};a['4.2']={choice:'3'};a['4.3']={choice:'2'};r=E.calculate(data,a);assert.equal(r.total,52.5);assert.equal(r.grade,3);
const therapy=data.modules[4].items;
function t(id,count,unit){const answers=blank();answers[id]={choice:'help',count:String(count),unit};return E.therapy(therapy,answers);}
[[0.9,0],[1,1],[3,1],[3.1,2],[8,2],[8.1,3]].forEach(([n,p])=>assert.equal(t('5.1',n,'day').groupA,p));
assert.equal(t('5.1',1,'week').groupA,0);assert.equal(t('5.1',30,'month').groupA,1);
assert.equal(t('5.8',1,'week').groupB,1);assert.equal(t('5.8',4,'month').groupB,0);assert.equal(t('5.8',1,'day').groupB,2);assert.equal(t('5.8',2.99,'day').groupB,2);assert.equal(t('5.8',3,'day').groupB,3);
assert.equal(t('5.13',1,'week').groupC,1);assert.equal(t('5.14',2,'week').groupC,2);assert.equal(t('5.13',3,'week').groupC,3);assert.equal(t('5.15',1,'week').groupC,2);assert.equal(t('5.12',1,'day').groupC,6);assert.equal(t('5.12',1,'month').groupC,0);
a=blank();a['5.1']={choice:'help',count:'3',unit:'day'};a['5.2']={choice:'help',count:'3',unit:'month'};a['5.5']={choice:'help',count:'2',unit:'week'};assert.equal(E.therapy(therapy,a).dailyA,3.3857);assert.equal(E.therapy(therapy,a).groupA,2);
a=blank();a['5.13']={choice:'help',count:'1',unit:'week'};a['5.15']={choice:'help',count:'1',unit:'month'};assert.equal(E.therapy(therapy,a).monthlyC,6.3);assert.equal(E.therapy(therapy,a).groupC,1);
for(const v of ['',null,'NaN','Infinity','-1','0','10001'])assert.equal(E.valid(byId['5.1'],{choice:'help',count:v,unit:'day'}),false);
assert.equal(E.valid(byId['5.13'],{choice:'help',count:'1',unit:'day'}),false);assert.equal(E.valid(byId['5.12'],{choice:'help',count:'2',unit:'day'}),false);assert.equal(E.valid(byId['3.1'],{choice:'2'}),false);assert.equal(E.valid(byId['4.13'],{choice:'9'}),false);
a=blank();a['4.11']={choice:'na'};a['4.12']={choice:'na'};assert.equal(E.calculate(data,a).complete,true);assert.equal(E.calculate(data,a).modules[3].raw,0);a['4.13']={choice:'6'};assert.equal(E.calculate(data,a).modules[3].raw,6);a['4.13']={choice:'3'};assert.equal(E.calculate(data,a).modules[3].raw,3);
assert.deepEqual(E.sanitize(data,{'1.1':{choice:'<script>'},'1.2':{choice:'1',evil:'x'},extra:{choice:'3'}}),{'1.2':{choice:'1'}});
// UI result, storage opt-in, reset and printed answers tested without a browser dependency.
function boot(initial={},deny=false){const elements=new Map();function el(){return{innerHTML:'',textContent:'',value:'',hidden:false,checked:false,disabled:false,classList:{toggle(){}},listeners:{},setAttribute(){},addEventListener(name,fn){this.listeners[name]=fn},focus(){},scrollIntoView(){}};}const q=s=>{if(!elements.has(s))elements.set(s,el());return elements.get(s)};q('#calculatorData').textContent=JSON.stringify(data);q('#benefitsData').textContent=fs.readFileSync('care-benefits.json','utf8');const store={...initial};let printed=false;const c=vm.createContext({CareCalculator:E,CareSession:require('./calculator-session.js'),console,Intl,document:{getElementById:id=>q('#'+id),querySelector:q,documentElement:el()},localStorage:{getItem(k){if(deny)throw Error();return store[k]||null},setItem(k,v){if(deny)throw Error();store[k]=v},removeItem(k){if(deny)throw Error();delete store[k]}},window:{addEventListener(){},print(){printed=true}}});vm.runInContext(fs.readFileSync('calculator.js','utf8'),c);return{q,store,run:s=>vm.runInContext(s,c),printed:()=>printed};}
const original=JSON.stringify({answers:{1:'Eigene Notiz'},saved:[1]});let ui=boot({'pflegegrad-fragen-v1':original});assert.equal(ui.store['pflegegrad-rechner-v1'],undefined);assert.equal(ui.run('remember'),false);ui.run('go(7)');assert.match(ui.q('#calcScreen').innerHTML,/64 Kriterien sind offen/);assert.doesNotMatch(ui.q('#calcScreen').innerHTML,/Nach Punkten:/);
ui.run(`answers=${JSON.stringify(blank())};go(7)`);assert.match(ui.q('#calcScreen').innerHTML,/Rahmenfragen fehlen/);assert.doesNotMatch(ui.q('#calcScreen').innerHTML,/Nach Punkten:/);
ui.run("settings={duration:'yes',special:'no'};go(7)");assert.match(ui.q('#calcScreen').innerHTML,/Nach Punkten: Unterhalb/);
ui.run("settings.duration='no';go(7)");assert.match(ui.q('#calcScreen').innerHTML,/Voraussetzung zur Dauer ist nach Ihrer Angabe nicht erfüllt/);
ui.run("settings.duration='lifespan';go(7)");assert.match(ui.q('#calcScreen').innerHTML,/Ausnahme bei kürzerer verbleibender Lebenszeit/);
ui.run("settings.special='yes';go(7)");assert.match(ui.q('#calcScreen').innerHTML,/Sonderregel für Pflegegrad 5 prüfen lassen/);
ui.run('remember=true;persist()');assert.equal(JSON.parse(ui.store['pflegegrad-rechner-v1']).enabled,true);assert.equal(ui.store['pflegegrad-fragen-v1'],original);
let restored=boot(ui.store);assert.equal(restored.run('E.calculate(DATA,answers).answered'),64);
ui.q('#printResult').onclick();assert.equal(ui.printed(),true);assert.match(ui.q('#printSummary').innerHTML,/Ihre ausgewählten Antworten/);assert.match(ui.q('#printSummary').innerHTML,/6.6/);
ui.q('#confirmReset').onclick();assert.equal(ui.run('E.calculate(DATA,answers).answered'),0);assert.equal(ui.store['pflegegrad-rechner-v1'],undefined);assert.equal(ui.store['pflegegrad-fragen-v1'],original);
ui=boot({},true);assert.match(ui.q('#saveStatus').textContent,/nicht verfügbar/);assert.equal(ui.run('E.calculate(DATA,answers).total'),null);
for(const name of ['index.html','pflegewissen.html','fallbeispiel.html','pflegegradrechner.html']){const html=fs.readFileSync('dist/'+name,'utf8');assert.match(html,/href="\.\/pflegegradrechner.html"/);assert.doesNotMatch(html,/__[A-Z_]+__/);}
console.log('PASS: 64 criteria, every module/grade boundary, 0/100 points, no double-counting of modules 2/3, two full scenarios, therapy frequency conversion and rounding, tube feeding, continence exclusions, incomplete/invalid input, duration/special notes, opt-in persistence, reload, reset, print, storage failure and all navigation links.');
module.exports={boot,blank,data,E};

// Independently calculated totals: mobility 10, self-care 10, daily life 7.5 or 3.75.
{
 const session=require('./calculator-session.js');
 const draft=blank();
 for(const key of ['1.1','1.2','1.3','1.4'])draft[key]={choice:'3'};
 draft['4.1']={choice:'3'};
 draft['6.1']={choice:'3'};
 draft['6.2']={choice:'1'};
 const calculate=()=>E.calculate(data,draft);
 assert.deepEqual([calculate().total,calculate().grade],[27.5,2]);
 draft['6.2'].choice='0';
 assert.deepEqual([calculate().total,calculate().grade],[23.75,1]);
 draft['6.2']={choice:'1',uncertain:true};
 assert.equal(calculate().grade,null);
 const input={answers:draft,settings:{duration:'yes',special:'no'},step:7};
 const restored=session.read(data,JSON.parse(JSON.stringify(session.backup(data,input))));
 assert.deepEqual(restored,input);
 delete restored.answers['6.2'].uncertain;
 assert.equal(E.calculate(data,restored.answers).grade,2);
}

{
 const W=require('./wechsel.js'),S=require('./calculator-session.js'),limits=require('./care-benefits.json').reform;
 const leon=require('./leon-case-data.json').answers;
 for(const [year,floors] of [[2026,[12.5,27,47.5,70,90]],[2027,[15,30,50,70,90]]]){
  floors.forEach((v,i)=>{assert.equal(E.grade(v-.01,year),i);assert.equal(E.grade(v,year),i+1);assert.equal(E.grade(v,year,true),Math.min(5,i+2));});
 }
 for(const [m,edges,amount] of [[1,[2,4,7,10],2.5],[4,[4,10,25,40],10],[6,[2,4,7,12],3.75]])
 edges.forEach((v,i)=>{assert.equal(E.weighted(m,v-1,2027),i*amount);assert.equal(E.weighted(m,v,2027),(i+1)*amount);});
 const r=E.calculate(data,leon,2027);
 assert.deepEqual([r.total,r.grade],[41.25,2]);
 assert.deepEqual(E.compare(r.modules.map(m=>m.raw)).map(x=>[x.total,x.grade]),[[51.25,3],[41.25,2]]);
 const input={reason:'repeat',date:'2027-01-02',prior:'3',visit:''};
 assert.match(W.comparison(r.modules.map(m=>m.raw),input,true),/allein rechtfertigt keine Herabstufung/);
 assert.equal(E.ruleYear(input),2027);
 for(const reason of ['first','raise','appeal','new'])assert.equal(E.ruleYear({reason,date:'2026-12-31',visit:'2027-02-01'}),2026);
 for(const date of ['2027-02-29','2026-02-30','2028-01-01','','<a>'])assert.equal(E.ruleYear({date}),null);
 assert.deepEqual(S.read(data,S.backup(data,{answers:leon,settings:{transition:input}})).settings.transition,input);
 assert.equal(S.normalize(data,{answers:leon}).settings.transition,undefined);
 assert.equal(E.calculate(data,{},2027).grade,null);
 assert.deepEqual(W.budget(limits,2,false,[900,1000,0,90]),{annual:1639,sub:200,relief:303,overAnnual:0,overSub:0,overRelief:0});
 assert.equal(W.budget(limits,1,false,[0,0,0,0]).relief,0);
 assert.equal(W.budget(limits,1,true,[0,0,0,0]).relief,393);
 assert.equal(W.budget(limits,3,false,[1600,1900,38.99,0]).sub,.01);
 assert.equal(W.budget(limits,4,false,[2376,0,0,0]).overSub,1);
 assert.equal(W.budget(limits,5,false,[2900,639,30,0]).overAnnual,30);
 assert.equal(W.budget(limits,5,false,[0,0,-1,0]),null);
 assert.deepEqual(W.planInvoice(W.budget(limits,2,false,[900,1000,0,90]),'vp',250),{covered:200,uncovered:50,remaining:0});
 assert.deepEqual(W.planInvoice(W.budget(limits,2,false,[900,1000,0,90]),'kp',1700),{covered:1639,uncovered:61,remaining:0});
 assert.deepEqual(W.planInvoice(W.budget(limits,2,false,[900,1000,0,90]),'acute',250),{covered:250,uncovered:0,remaining:1389});
 assert.deepEqual(W.planInvoice(W.budget(limits,2,false,[900,1000,0,90]),'relief',303.01),{covered:303,uncovered:.01,remaining:0});
 assert.deepEqual(W.planInvoice(W.budget(limits,1,false,[0,0,0,0]),'relief',100),{covered:0,uncovered:100,remaining:0});
 assert.equal(W.planInvoice(W.budget(limits,2,false,[1200,0,0,0]),'vp',10),null);
 for(const bad of [NaN,-1,1.001,Infinity,1e8,'100',null])assert.equal(W.planInvoice(W.budget(limits,2,false,[0,0,0,0]),'vp',bad),null);
 console.log('PASS: Jahreswechsel, Schutz, Stichtag, Leon, Budgets und Datensicherung.');
}

// Regression: individual review, undo, uncertain marks, and year-specific duration.
{
 const S=require('./calculator-session.js'),W=require('./wechsel.js'),raw=E.calculate(data,require('./leon-case-data.json').answers).modules.map(m=>m.raw);
 assert.deepEqual(E.compare(raw).map(x=>[x.total,x.grade]),[[51.25,3],[41.25,2]]);
 const input={reason:'raise',date:'2027-01-03',prior:'3'};
 assert.deepEqual(W.lowerThanPrior(raw,input),{prior:3,old:3,current:2,reformOnly:true});
 assert.match(W.protectionText(W.lowerThanPrior(raw,input)),/neue Bewertung allein rechtfertigt keine Herabstufung/);
 assert.equal(W.lowerThanPrior(raw,{...input,date:'2026-12-31'}),null);
 assert.equal(W.lowerThanPrior(raw,{...input,prior:''}),null);
 assert.equal(W.lowerThanPrior(raw,{...input,prior:'2'}),null);
 assert.equal(W.lowerThanPrior(raw,{...input,prior:'4'}).reformOnly,false);
 assert.match(W.protectionText(W.lowerThanPrior(raw,{...input,prior:'4'})),/tatsächlichen Fähigkeiten/);
 let ui=boot();
 ui.run("go(7)");
 assert.match(ui.q('#calcScreen').innerHTML,/data-review="1.3"/);
 ui.run("answers={'1.1':{choice:'2'},'1.2':{choice:'1',uncertain:true}};go(1);clearAnswer('1.2')");
 assert.equal(ui.run("answers['1.1'].choice"),'2');
 assert.equal(ui.run("answers['1.2'].choice"),undefined);
 assert.equal(ui.run("answers['1.2'].uncertain"),true);
 ui.run("clearAnswer('1.1')");
 assert.equal(ui.run("answers['1.1']"),undefined);
 ui.run(`answers=${JSON.stringify(blank())};settings={duration:'yes',durationYear:2026,special:'no',transition:{date:'2027-01-01'}};go(7)`);
 assert.match(ui.q('#calcScreen').innerHTML,/Dauer erneut prüfen/);
 assert.doesNotMatch(ui.q('#calcScreen').innerHTML,/Nach Punkten:/);
 ui.run("go(0)");assert.match(ui.q('#calcScreen').innerHTML,/Diese Antwort für 2027 bestätigen/);
 ui.run("settings.durationYear=2027;go(7)");assert.match(ui.q('#calcScreen').innerHTML,/Nach Punkten: Unterhalb/);
 const saved={answers:blank(),settings:{duration:'yes',durationYear:2026,special:'no',transition:{reason:'first',date:'2027-01-02',visit:'',prior:''}},step:7};
 assert.deepEqual(S.read(data,S.backup(data,saved)),saved);
 assert.equal(S.normalize(data,{duration:'yes',durationYear:2025}).settings.durationYear,undefined);
 console.log('PASS: individual review/undo, duration year persisted, prior grade protection for new and old scales.');
}
