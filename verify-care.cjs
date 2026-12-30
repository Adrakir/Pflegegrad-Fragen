const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('dist/pflegewissen.html','utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
new vm.Script(script);
const elements=new Map();
function el(){return {innerHTML:'',textContent:'',value:'0',hidden:false,disabled:false,style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},focus(){}};}
for(const key of ['#serviceShare','#respiteSpent','#shortSpent'])elements.set(key,el());
elements.get('#serviceShare').value='50';
const original={answers:{'1':'Meine gespeicherte Antwort'},saved:[1],reviewed:[2],large:false,contrast:false};let persisted=JSON.stringify(original),printed=false;
const context=vm.createContext({console,Intl,localStorage:{getItem(){return persisted},setItem(k,v){persisted=v}},document:{documentElement:el(),querySelector(s){if(!elements.has(s))elements.set(s,el());return elements.get(s)},querySelectorAll(){return[]}},window:{print(){printed=true}}});
vm.runInContext(script,context);
const run=s=>vm.runInContext(s,context);
assert.equal(run('CARE.checked'),'24.10.2026');
assert.equal(run('CARE.grades.map(g=>g.cash).join()'),'0,347,599,800,990');
assert.equal(run('CARE.grades.map(g=>g.service).join()'),'0,796,1497,1859,2299');
assert.equal(run('CARE.grades.map(g=>g.dayCare).join()'),'0,721,1357,1685,2085');
assert.equal(run('CARE.grades.map(g=>g.residential).join()'),'131,805,1319,1855,2096');
assert.equal(run('CARE.reliefMonthly'),131);assert.equal(run('CARE.respiteSharedAnnual'),3539);
assert.equal(run('combination(2,50).cash'),173.5);assert.equal(run('combination(2,50).service'),398);
assert.equal(run('combination(3,50).cash'),299.5);assert.equal(run('combination(3,50).service'),748.5);
assert.equal(run('combination(2,40).cash'),208.2);assert.equal(run('combination(2,40).service'),318.4);
assert.equal(run('combination(3,0).cash'),599);assert.equal(run('combination(3,100).cash'),0);
assert.equal(run('combination(1,50).available'),false);
run('selectedGrade=1;renderGrade()');assert.equal(elements.get('#comboAvailable').hidden,true);assert.equal(elements.get('#serviceShare').disabled,true);assert.match(elements.get('#gradeCards').innerHTML,/Kein Pflegegeld/);
run('selectedGrade=3;renderGrade()');assert.equal(elements.get('#comboAvailable').hidden,false);assert.match(elements.get('#cashRemaining').textContent,/299,50/);assert.match(elements.get('#gradeSummary').innerHTML,/47,5 bis unter 70/);
assert.equal(run('sharedBudget(1000,800).remaining'),1739);assert.equal(run('sharedBudget(3539,0).remaining'),0);
assert.equal(run('sharedBudget(3540,0).over'),1);assert.equal(run('sharedBudget(-1,0).valid'),false);assert.equal(run('sharedBudget(1.001,0).valid'),false);assert.equal(run('sharedBudget(1e100,0).valid'),false);
assert.equal(run("sharedBudget('abc',0).valid"),false);assert.equal(run("sharedBudget('',0).valid"),false);assert.equal(run('sharedBudget(null,0).valid'),false);assert.equal(run('sharedBudget(0.1,0.2).remaining'),3538.7);
elements.get('#respiteSpent').value='3000';elements.get('#shortSpent').value='700';run('renderBudget()');assert.equal(elements.get('#budgetError').hidden,false);assert.match(elements.get('#budgetError').textContent,/161,00/);
elements.get('#respiteSpent').validity={badInput:true};run('renderBudget()');assert.match(elements.get('#annualRemaining').textContent,/Eingaben prüfen/);delete elements.get('#respiteSpent').validity;
assert.equal((html.match(/<div class="scale-marks"[^>]*>([\s\S]*?)<\/div>/)[1].match(/<span/g)||[]).length,7);
run("prefs.large=true;savePrefs()");assert.equal(JSON.parse(persisted).answers['1'],original.answers['1']);assert.equal(JSON.parse(persisted).saved[0],1);
run("$('#printCare').onclick()");assert.equal(printed,true);
assert.equal(fs.readFileSync('dist/index.html','utf8'),html);
assert.equal(fs.readFileSync('index.html','utf8'),html);
assert.match(html,/href="\.\/fallbeispiel\.html"/);
assert.equal((elements.get('#benefitRows').innerHTML.match(/<tr /g)||[]).length,5);
assert.equal(fs.readFileSync('pflegewissen.html','utf8'),html);
assert.doesNotMatch(html,/__[A-Z_]+__/);
console.log('PASS: 2026 official amounts, all grades, cents and combination endpoints, PG1 exclusion, shared-budget cap, invalid input, preserved notes, navigation and print.');
run("selectedGrade=1; $('#rw-y27').onclick()");
assert.match(elements.get('#gradeSummary').innerHTML,/15 bis unter 30/);
assert.match(elements.get('#gradeCards').innerHTML,/Nur Bestand/);
assert.match(elements.get('#benefitRows').innerHTML,/393/);
run('selectedGrade=3;renderGrade()');
assert.match(elements.get('#gradeSummary').innerHTML,/50 bis unter 70/);
assert.match(elements.get('#gradeExtras').innerHTML,/1.650/);
run("$('#rw-y26').onclick()");
assert.match(elements.get('#gradeSummary').innerHTML,/47,5 bis unter 70/);

const BN=require('./beratungsweg.js');
assert.equal(BN.topics.length,9);assert.equal(new Set(BN.topics).size,9);
assert.deepEqual(BN.model('2','2027',['struktur','alltag','alltag','fremd']).selected,['alltag','struktur']);
assert.equal(BN.model('bad','2028',null).stage,'');assert.equal(BN.model('bad','2028',null).year,'');
assert.deepEqual(BN.model('','',[]).selected,[]);
for(const stage of ['','none','pending','1','2','3','4','5','unknown'])for(const year of ['','2026','2027']){
 const result=BN.model(stage,year,BN.topics);assert.equal(result.selected.length,9);assert.equal(result.stage,stage);assert.equal(result.year,year);assert(result.guidance.length>60);
}
assert.match(BN.model('1','2027',['alltag']).guidance,/Übergangsanspruch.*Leistungszeitraum 2027/);
assert.match(BN.model('pending','2026',['antrag']).guidance,/Antrag läuft/);
for(const example of Object.values(BN.examples))assert.deepEqual(new Set(BN.model(example.stage,example.year,example.needs).selected),new Set(example.needs));
const publicIndex=require('./app-public.json');
assert.equal(publicIndex.records.filter(r=>r.id==='index.html-beratungsweg').length,1);
assert.match(publicIndex.records.find(r=>r.id==='index.html-beratungsweg').text,/Pflegeperson entlasten oder ersetzen/);
assert.equal((html.match(/class="bn-card" id=/g)||[]).length,9);
for(const file of ['beratungsweg.js','beratungsweg.css']){
 assert(fs.existsSync('dist/'+file));assert.match(fs.readFileSync('sw.js','utf8'),new RegExp('./'+file.replace('.','\\.')+'\\?v='));
}
const registry=require('./source-registry.json').sources;
assert(registry.some(s=>s.url.endsWith('/__7a.html')&&s.lastContentReview==='2026-12-30'));
assert(registry.filter(s=>s.pages.includes('melanie-zukunft.html')).length>=89);
assert.equal(fs.readFileSync('check-sources.py','utf8').includes("'melanie-zukunft.html'"),true);
console.log('PASS: nine consultation topics, combinations, all grade/year/status variations, four examples, public index, offline assets, future-plan sources.');

assert.equal(Object.keys(BN.actions).length,9);
assert.equal(Object.values(BN.actions).flat().length,27);
assert.equal(new Set(Object.values(BN.actions).flat()).size,27);
for(let mask=0;mask<512;mask++){
 const active=BN.topics.filter((_,index)=>mask&(1<<index));
 const plan=BN.actionModel([...active,'unbekannt'],['alltag-0','alltag-0','struktur-2','unbekannt'],'struktur');
 assert.equal(plan.total,active.length*3);
 assert.equal(plan.done,Number(active.includes('alltag'))+Number(active.includes('struktur')));
 assert.equal(plan.priority,active.includes('struktur')?'struktur':'');
 if(plan.priority)assert.equal(plan.groups[0].id,'struktur');
 assert.equal(new Set(plan.groups.flatMap(g=>g.steps.map(t=>t.key))).size,plan.total);
}
assert.equal(BN.actionModel(['alltag'],['alltag-0'],'alltag').first.key,'alltag-1');
assert.equal(BN.actionModel(['alltag','struktur'],['alltag-0','alltag-1','alltag-2'],'alltag').first,null);
assert.equal(BN.actionModel(null,null,'fake').total,0);
assert.match(html,/id="bn-action-plan" class="bn-actions-plan" data-private hidden/);
assert.match(html,/id="bn-print-plan" data-private hidden/);
assert.doesNotMatch(publicIndex.records.find(r=>r.id==='index.html-beratungsweg').text,/Welches ausgewählte Thema möchte ich zuerst angehen/);
console.log('PASS: 27 action steps, all 512 topic combinations, priorities, marked tasks, public/private boundary.');
