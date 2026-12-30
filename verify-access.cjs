const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const A=require('./app-access.js'),data=require('./app-public.json');
// Display preferences are separate and strictly limited to two booleans.
const displayMap=new Map([['pflegegrad-workspace-v1','untouched']]);
const displayStorage={getItem:k=>displayMap.get(k)||null,setItem:(k,v)=>displayMap.set(k,v),removeItem:k=>displayMap.delete(k)};
const pref=A.createDisplayPreferences(displayStorage);
assert.deepEqual(pref.load(),{remember:false,calm:false,spacing:false});
assert(pref.save({remember:true,calm:true,spacing:false,private:'forbidden'}));
assert.deepEqual(pref.load(),{remember:true,calm:true,spacing:false});
assert(!displayMap.get(A.displayKey).includes('private'));
assert.equal(displayMap.get('pflegegrad-workspace-v1'),'untouched');
assert(pref.save({remember:false,calm:true,spacing:true}));assert(!displayMap.has(A.displayKey));
displayMap.set(A.displayKey,'broken');assert.deepEqual(pref.load(),{remember:false,calm:false,spacing:false});
assert.equal(A.createDisplayPreferences(null).save({remember:true,calm:true}),false);
assert.match(fs.readFileSync('app-access.css','utf8'),/body\.printing-public-text>\*:not\(#public-print-sheet\)/);
assert.equal(data.records.filter(r=>r.group==='Fallbeispiel').length,100);assert.equal(data.records.filter(r=>r.id.startsWith('criterion-')).length,64);
assert.ok(A.findPublic(data.records,'Nachbar hilft').some(r=>r.id==='example-neighbour'));
assert.ok(A.findPublic(data.records,'Höherstufung').length>3);assert.equal(A.findPublic(data.records,'unknowablexyz').length,0);assert.equal(A.findPublic(data.records,'').length,0);
assert.ok(A.findPublic(data.records,'Oberkörper an auskleiden').some(r=>r.id==='criterion-4.5'));
// Navigation intents are additive and respect area filters.
for(const [query,id] of [['Pflegegrad beantragen','index.html-antrag'],['Angehörige ausgefallen','index.html-ersatzpflege'],['Prüfungsfragen Anatomie','pflegeakademie.html-anatomie'],['Pflegegrad 2','index.html-pflegegrade'],['Hilfe im Haushalt','index.html-entlastung']]){
 assert.equal(A.findPublic(data.records,query)[0].id,id);
}
assert.equal(A.findPublic(data.records,'Vertretungsplan')[0].id,'cover-plan');
assert.equal(A.findPublic(data.records,'Pflegebegleiter')[0].id,'workspace-today');
assert.equal(A.findPublic(data.records,'Begutachtung üben')[0].id,'interview-training');
assert.ok(data.records.filter(r=>r.id.startsWith('interview-')).length===4);
const T=require('./interview-training.js'),cases=require('./interview-training-data.json');
assert.equal(cases.length,3);assert.equal(cases.reduce((n,c)=>n+c.steps.length,0),12);
let rehearsal=T.start(cases);assert.equal(T.score(cases,rehearsal),0);
for(const c of cases){assert(T.changeCase(cases,rehearsal,c.id));assert.equal(c.steps.length,4);for(const [i,step] of c.steps.entries()){assert.equal(step.choices.length,3);assert.equal(new Set(step.choices.map(x=>x.follow)).size,3);assert(T.navigate(cases,rehearsal,i));for(const [j,choice] of step.choices.entries()){assert(T.choose(cases,rehearsal,j));assert.deepEqual(T.confirmAnswer(cases,rehearsal),choice);}}assert.equal(T.score(cases,rehearsal),4);}
assert(T.changeCase(cases,rehearsal,cases[0].id));assert.equal(T.score(cases,rehearsal),4);
assert(T.navigate(cases,rehearsal,0));assert(T.choose(cases,rehearsal,1));assert.equal(T.score(cases,rehearsal),3);
assert(T.navigate(cases,rehearsal,4));assert.equal(T.confirmAnswer(cases,rehearsal),null);assert.equal(T.choose(cases,rehearsal,0),false);
T.reset(cases,rehearsal);assert.equal(T.score(cases,rehearsal),0);assert(T.changeCase(cases,rehearsal,cases[1].id));assert.equal(T.score(cases,rehearsal),4);
assert(!T.changeCase(cases,rehearsal,'bogus'));assert(!T.navigate(cases,rehearsal,-1));
assert.doesNotMatch(fs.readFileSync('interview-training.js','utf8'),/localStorage|sessionStorage|fetch\(/);
const interviewHtml=fs.readFileSync('fallbeispiel.html','utf8');
assert.match(interviewHtml,/id="gespraechstraining"/);assert.match(interviewHtml,/interview-training\.js\?v=/);
assert.match(fs.readFileSync('sw.js','utf8'),/interview-training\.js\?v=/);
const onlyCases=data.records.filter(r=>r.group==='Fallbeispiel');
assert.ok(A.findPublic(onlyCases,'Pflegegrad beantragen').every(r=>onlyCases.includes(r)));
assert.ok(A.findPublic(data.records,'Pflegegrad beantragen').some(r=>r.id==='question-1'));
for(const page of ['index.html','pflegewissen.html']){
 const h=fs.readFileSync(page,'utf8');
 assert.ok(h.indexOf('class="care-entry"')<h.indexOf('class="quick-orient"'));
 assert.ok(h.indexOf('class="quick-orient"')<h.indexOf('class="shared-next"',h.indexOf('<main')));
 assert.match(h,/class="skip" href="#main-content"/);
 assert.equal((h.match(/class="quick-orient"/g)||[]).length,1);
 assert.match(h,/srcset="\.\/assets\/weidenherz-logo-small\.png"/);
}
assert.ok(fs.statSync('assets/weidenherz-logo-small.png').size<fs.statSync('assets/weidenherz-logo.png').size/8);
const long=Array.from({length:900},(_,i)=>'Wort'+i).join(' '),parts=A.speechChunks(long);assert.ok(parts.length>3);assert.equal(parts.join(' '),long);assert.ok(parts.every(p=>p.length<=650));
for(const s of ['vp','eb','kp','tp','np','nh']){assert.ok(A.preparationPlan(s,'2','refund').form.endsWith('.pdf'));assert.ok(A.preparationPlan(s,'2','direct').docs.length>0);}
assert.match(A.preparationPlan('vp','1','refund').note,/kein regulärer/);assert.match(A.preparationPlan('tp','1','refund').note,/kein eigener/);assert.match(A.preparationPlan('nh','unknown','direct').note,/ungeklärt/);assert.equal(A.preparationPlan('bogus','2'),null);
for(const service of ['vp','eb','kp','tp','np','nh','acute'])for(const grade of ['1','2','3','4','5','unknown'])for(const payment of ['unknown','refund','direct']){const plan=A.preparationPlan(service,grade,payment,2027,'unknown');assert.ok(plan.docs.length>0&&plan.note.includes('keine Kostenübernahme'));assert.equal(plan.year,'2027');}
assert.equal(A.preparationPlan('acute','2','direct',2026),null);
assert.equal(A.preparationPlan('acute','2','direct',2027).form,null);
assert.match(A.preparationPlan('acute','2','direct',2027).note,/Übergangsregel/);
assert.match(A.preparationPlan('acute','2','direct',2027).docs.join(' '),/drei Kalendertagen/);
assert.equal(A.preparationPlan('eb','1','direct',2027,'no').blocked,true);
assert.equal(A.preparationPlan('nh','1','direct',2027,'unknown').blocked,true);
assert.equal(A.preparationPlan('eb','1','direct',2027,'yes').blocked,false);
assert.match(A.preparationPlan('eb','1','direct',2027,'yes').note,/30.06.2028/);
assert.match(A.preparationPlan('vp','2','direct',2027).payment,/§ 35b/);
assert.doesNotMatch(A.preparationPlan('vp','2','direct',2026).payment,/§ 35b/);
assert.match(A.preparationPlan('vp','2','refund',2027).note,/Teilgrenze/);
assert.equal(A.preparationPlan('eb','','refund',2027),null);
assert.equal(A.preparationPlan('eb','2','refund',2028),null);
assert.doesNotMatch(fs.readFileSync('app-access.js','utf8'),/sessionStorage|\.reload\(/);assert.ok(data.records.every(r=>r.url.startsWith('./')));
const manifest=JSON.parse(fs.readFileSync('manifest.webmanifest'));assert.equal(manifest.scope,'./');assert.equal(manifest.start_url,'./');for(const icon of manifest.icons)assert.ok(fs.existsSync(icon.src.slice(2)));
for(const page of ['index.html','pflegewissen.html','fallbeispiel.html','pflegegradrechner.html','abrechnung.html','gdb.html','meine-vorbereitung.html','kinderfall.html']){const h=fs.readFileSync(page,'utf8');assert.match(h,/app-access\.js\?v=/);assert.match(h,/rel="manifest"/);assert.equal(h,fs.readFileSync('dist/'+page,'utf8'));}
// Exercise the actual worker, including offline fallbacks and origin/method boundaries.
(async()=>{const listeners={},stores=new Map(),scope='https://example.test/Pflegegrad-Fragen/';let offline=false,requested=[];
const caches={async open(key){if(!stores.has(key))stores.set(key,new Map());const map=stores.get(key);return{async put(url,res){map.set(url,res.clone());},async match(url){return map.get(typeof url==='string'?url:url.url)?.clone();},async keys(){return[...map.keys()].map(url=>({url}));}};},async keys(){return[...stores.keys()];},async delete(key){return stores.delete(key);}};
let claimed=false;const context={URL,Response,Promise,Set,Error,caches,fetch:async req=>{if(offline)throw Error('offline');const url=typeof req==='string'?req:req.url;requested.push(url);return new Response('PUBLIC '+url,{status:200});},self:{registration:{scope},location:{origin:'https://example.test'},clients:{async claim(){claimed=true;}},addEventListener(k,fn){listeners[k]=fn;},skipWaiting(){}}};
vm.runInNewContext(fs.readFileSync('sw.js','utf8'),context);let pending;listeners.install({waitUntil(p){pending=p;}});await pending;assert.ok(requested.length>=30);assert.ok(requested.every(u=>u.startsWith(scope)));stores.set('unrelated-private-data',new Map());stores.set('pflegegrad-fragen-public-old',new Map());listeners.activate({waitUntil(p){pending=p;}});await pending;assert.equal(claimed,true);assert.ok(stores.has('unrelated-private-data'));assert.ok(!stores.has('pflegegrad-fragen-public-old'));
offline=true;let response;listeners.fetch({request:{method:'GET',url:scope+'index.html?frage=97',mode:'navigate'},respondWith(p){response=p;}});assert.match(await(await response).text(),/PUBLIC/);
for(const req of [{method:'POST',url:scope+'index.html',mode:'navigate'},{method:'GET',url:'https://kasse.example/private',mode:'navigate'},{method:'GET',url:scope+'unknown.json',mode:'cors'}]){let intercepted=false;listeners.fetch({request:req,respondWith(){intercepted=true;}});assert.equal(intercepted,false);}
const keys=[...stores.keys()].filter(k=>k.startsWith('pflegegrad-fragen-public-'));assert.equal(keys.length,1);const cached=stores.get(keys[0]);assert.ok([...cached.keys()].some(u=>u.endsWith('app-public.json')));assert.ok([...cached.keys()].some(u=>u.endsWith('.pdf')));
console.log('PASS: public search records including GdB, direct case/criterion targets, complete speech chunk sequence, six preparation paths/PG1 limits, manifest/icons, offline installation, offline fallback, no POST/external/private runtime caching, scoped cache cleanup.');
})().catch(e=>{console.error(e);process.exitCode=1;});

const melanie=fs.readFileSync('melanie.html','utf8');
assert.equal(melanie,fs.readFileSync('dist/melanie.html','utf8'));
const melanieRecords=data.records.filter(r=>r.group==='Melanie');
assert.equal(melanieRecords.length,122);assert.match(melanie,/id="melanie-von-beobachtung"/);assert.equal((melanie.match(/class="exercise"/g)||[]).length,5);assert.match(melanieRecords.find(r=>r.id==='melanie-module').text,/keine Punkte pro Glas/);assert.match(data.records.find(r=>r.id==='criterion-4.9').text,/nahezu bei jedem Schluck aktive Motivation/);assert.equal(melanieRecords.filter(r=>r.id==='melanie-kurz').length,1);
assert.equal(melanieRecords.filter(r=>/^melanie-f\d+$/.test(r.id)).length,100);
assert.equal(new Set(melanieRecords.map(r=>r.id)).size,122);
assert(melanieRecords.every(r=>melanie.includes('id="'+r.id+'"')));
assert(A.findPublic(data.records,'Melanie Fatigue').some(r=>r.group==='Melanie'));
for(const file of ['melanie.html','assets/melanie.webp','melanie.css','melanie.js']){
 assert(fs.readFileSync('sw.js','utf8').includes('./'+file));
 assert(fs.existsSync('dist/'+file));
}
assert.equal((melanie.match(/class="day"/g)||[]).length,14);
assert.equal((melanie.match(/class="scene s/g)||[]).length,4);
assert(!/__\w+__/.test(melanie));

const days=JSON.parse(fs.readFileSync('melanie-verlauf.json','utf8'));
assert.equal(days.length,14);
assert.equal(melanieRecords.filter(r=>/^melanie-tag\d+$/.test(r.id)).length,14);
assert.equal(days.flatMap(d=>d.entries).length,97);
assert.equal((melanie.match(/<time datetime="/g)||[]).length,97);
const pdf='formulare/Melanie_Pflegetagebuch_Beispiel.pdf';
assert.deepEqual(fs.readFileSync(pdf),fs.readFileSync('dist/'+pdf));
assert.ok(fs.readFileSync('sw.js','utf8').includes('./'+pdf));
for (const [i,day] of days.entries()) {
 const page=i+3+(i>=7?1:0);
 assert.ok(melanie.includes(pdf+'#page='+page+'"'));
 const record=melanieRecords.find(r=>r.id==='melanie-tag'+(i+1));
 assert.ok(record.text.includes(day.weekday));
 assert.ok(record.text.includes(day.entries[0].text));
}
for(const [i,mins,ml] of [[0,1068,8760],[7,860,8420]]){
 const entries=days.slice(i,i+7).flatMap(d=>d.entries);
 assert.equal(entries.reduce((s,d)=>s+d.minutes,0),mins);
 assert.equal(entries.reduce((s,d)=>s+(d.ml||0),0),ml);
}

const shortPdf='formulare/Melanie_Pflegetagebuch_Kurzfassung.pdf';
assert.deepEqual(fs.readFileSync(shortPdf),fs.readFileSync('dist/'+shortPdf));
assert.ok(fs.readFileSync('sw.js','utf8').includes('./'+shortPdf));
assert.ok(melanie.includes(shortPdf));
assert.match(melanieRecords.find(r=>r.id==='melanie-kurz').text,/Kurzfassung als PDF öffnen/);
