const assert=require('node:assert/strict'),fs=require('node:fs'),W=require('./werkstatt-engine.js'),E=require('./calculator-engine.js'),data=require('./calculator-data.json'),content=require('./werkstatt-data.json');
(async()=>{
assert.equal(W.norm('4.8',19),2);assert.equal(W.norm('4.8',20),1);assert.equal(W.norm('4.8',30),0);
assert.equal(W.norm('6.2',131),1);assert.equal(W.norm('6.2',132),0);assert.equal(W.norm('2.8',119),1);assert.equal(W.norm('2.8',120),0);
const food=data.modules[3].items[7];assert.equal(W.rawPoints(food,'3',20),6);assert.equal(W.rawPoints(food,'1',20),0);
const tube=data.modules[3].items.find(i=>i.kind==='tube');assert.equal(W.rawPoints(tube,'6',72),6);assert.equal(W.rawPoints(tube,'3',72),3);
const js=fs.readFileSync('werkstatt.js','utf8');assert(js.includes("['6','Täglich zusätzlich zur oralen Ernährung, Hilfe nötig']"));assert(js.includes("['3','Ausschließlich oder nahezu ausschließlich über Sonde / parenteral, Hilfe nötig']"));assert(js.includes('if(!confirmReset())'));
const answers={};for(const m of data.modules)for(const i of m.items)answers[i.id]={choice:i.kind==='continence'?'na':'0'};
assert.equal(W.calculate(data,answers,72,false,'','0').total,0);
assert.equal(W.calculate(data,answers,12,true,'yes','0').grade,3); // 20 raw nutrition -> 30 weighted -> PG 3
assert.equal(W.calculate(data,answers,12,true,'yes','0',2027).total,20);assert.equal(W.calculate(data,answers,12,true,'yes','0',2027).grade,2);
assert.equal(W.calculate(data,answers,12,true,'no','0').grade,0);
assert.equal(W.calculate(data,{},72,false,'','').total,null);
assert.equal(W.calculate(data,answers,12,false,'','0'),null);
assert.equal(W.calculate(data,answers,72,false,'','4.3').rows[4].raw,1);
assert.equal(W.calculate(data,answers,72,false,'','').grade,null);
assert.equal(W.calculate(data,answers,132,false,'','0').total,E.calculate(data,answers).total);
assert.equal(content.units.length,11);assert.equal(content.cases.length,5);for(const c of content.cases){assert.equal(c.modules.length,6);assert.equal(c.days.length,7);assert.equal(c.goals.length,2);}
const inputs={'pflegegrad-rechner-v1':JSON.stringify({version:2,enabled:true,answers:{'1.1':{choice:'2'}}}),'pflegegrad-workspace-v1':JSON.stringify({schema:1,kind:'pflegegrad-workspace',tasks:[],documents:[]})};
const key='ein-langes-Testpasswort',file=await W.encrypt(inputs,key);assert(!JSON.stringify(file).includes('pflegegrad-rechner-v1'));assert.deepEqual(await W.decrypt(file,key),inputs);await assert.rejects(W.decrypt(file,'falschesPasswort'));const tampered={...file,cipher:(file.cipher[0]==='A'?'B':'A')+file.cipher.slice(1)};await assert.rejects(W.decrypt(tampered,key));await assert.rejects(W.encrypt({'unbekannt':'{}'},key));
const saved=new Map([['unrelated','remain']]);const storage={getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v),removeItem:k=>saved.delete(k)};W.restore(storage,inputs);assert.equal(saved.get('unrelated'),'remain');assert.equal(saved.get('pflegegrad-rechner-v1'),inputs['pflegegrad-rechner-v1']);
// Melanie: existing local data and historical backups remain readable.
const mk='pflegegrad-melanie-zukunft-plan-v1',plan={checks:[true,false,true,false,false,false,false,false],notes:'Fiktive Notiz',contacts:['kontakt-01','kontakt-42'],contactStages:{'kontakt-42':'termin'}};
assert.equal(Object.keys(W.domains).length,7);
assert.equal(plan.checks.length,(fs.readFileSync('melanie-zukunft.html','utf8').match(/data-task="/g)||[]).length);
const contactIds=JSON.parse(fs.readFileSync('melanie-zukunft-data.json')).contacts.map(c=>c.id);
assert.deepEqual(contactIds,Array.from({length:42},(_,i)=>'kontakt-'+String(i+1).padStart(2,'0')));
const planEntries={...inputs,[mk]:JSON.stringify(plan)},archive=await W.encrypt(planEntries,key);
assert.deepEqual(await W.decrypt(archive,key),planEntries);
W.restore(storage,planEntries);assert.equal(saved.get(mk),JSON.stringify(plan));assert.equal(saved.get('unrelated'),'remain');
const oldPlan={[mk]:JSON.stringify({checks:plan.checks,notes:''})};assert.deepEqual(await W.decrypt(await W.encrypt(oldPlan,key),key),oldPlan);
for(const invalid of [{...plan,contacts:['kontakt-99']},{...plan,contacts:['kontakt-01','kontakt-01']},{...plan,notes:'x'.repeat(4001)},{...plan,contactStages:{'kontakt-02':'termin'}},{...plan,contactStages:{'kontakt-01':'unbekannt'}},{...plan,checks:[true]}]){
 const malformed={[mk]:JSON.stringify(invalid)};await assert.rejects(W.encrypt(malformed,key));assert.throws(()=>W.restore(storage,malformed));assert.equal(saved.get(mk),JSON.stringify(plan));
}
assert.deepEqual(await W.decrypt(file,key),inputs);
const Cover=require('./cover-plan.js'),cp=Cover.empty();cp.fields.first='Fiktiver Kontakt';cp.firstStatus='asked';cp.checks.tasks=true;
const repeated={...planEntries,[Cover.KEY]:JSON.stringify(cp)};
const coverArchive=await W.encrypt(repeated,key);assert.deepEqual(await W.decrypt(coverArchive,key),repeated);W.restore(storage,repeated);assert.equal(saved.get(Cover.KEY),JSON.stringify(cp));assert.equal(saved.get('unrelated'),'remain');
await assert.rejects(W.encrypt({[Cover.KEY]:JSON.stringify({...cp,checks:{...cp.checks,tasks:'yes'}})},key));
assert.throws(()=>W.restore(storage,{[Cover.KEY]:JSON.stringify({...cp,schema:99})}));assert.equal(saved.get(Cover.KEY),JSON.stringify(cp));
const html=fs.readFileSync('pflegewerkstatt.html','utf8');for(const id of ['kinderrechner','fallakten','akademie','praxispruefung','datensicherung'])assert(html.includes('id="'+id+'"'));assert(fs.readFileSync('sw.js','utf8').includes('./pflegewerkstatt.html'));assert(JSON.parse(fs.readFileSync('app-public.json')).records.some(r=>r.group==='Pflegewerkstatt'));
console.log('PASS: Altersgrenzen, Säuglingsregel, Gewichtung, Frühförderung, Fallakten, Lernfelder, Verschlüsselung, Manipulations-/Passworttest, selektive Wiederherstellung und Integration.');
})().catch(e=>{console.error(e);process.exit(1)});
