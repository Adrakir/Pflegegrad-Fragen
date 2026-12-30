const assert=require('node:assert/strict'),fs=require('node:fs');
const R=require('./care-reader.js');assert.equal(R.speechChunks('Berufsvorbereitung BAS!C für Autistinnen und Autisten.').join(' '),'Berufsvorbereitung BAS!C für Autistinnen und Autisten.');
const data=require('./melanie-zukunft-data.json'),pub=require('./app-public.json');
const html=fs.readFileSync('melanie-zukunft.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
assert.equal(data.sections.length,31);assert.equal(data.contacts.length,42);assert.equal(Object.keys(data.sources).length,89);
assert.equal(new Set(data.contacts.map(c=>c.id)).size,42);
assert.equal(new Set(data.sections.map(c=>c.id)).size,31);
assert(data.contacts.every(c=>c.refs.length&&c.refs.every(n=>data.sources[n])));
assert(data.contacts.every(c=>html.includes('id="'+c.id+'"')));
assert(data.sections.every(s=>html.includes('id="'+s.id+'"')));
assert.equal((html.match(/class="mz-contact" id=/g)||[]).length,42);
assert.equal((html.match(/data-task="/g)||[]).length,8);
assert.equal((html.match(/id="quelle-\d+"/g)||[]).length,89);
assert.equal(pub.records.filter(r=>r.group==='Melanie · Zukunft').length,82);
assert.equal(pub.records.filter(r=>r.group==='Melanie').length,122);
assert.equal(pub.records.filter(r=>r.group==='Melanie · Zukunft').filter(r=>r.url.includes('#hilfeplan')).length,0);
assert.equal(pub.records.filter(r=>r.id.startsWith('future-decision-')).length,5);
assert(pub.records.some(r=>r.id==='future-zukunftskompass'));
const decisions=require('./decision-paths-data.json');
for(const [key,d] of Object.entries(decisions)){
 const page=key==='future'?'melanie-zukunft.html':'pflegecampus.html',doc=fs.readFileSync(page,'utf8');
 assert.equal(d.cases.length,5);assert.equal(new Set(d.cases.map(c=>c.id)).size,5);
 assert.equal((doc.match(/class="dp-choice"/g)||[]).length,15);
 assert.equal((doc.match(/class="dp-card"/g)||[]).length,45);
 for(const c of d.cases){assert.equal(c.choices.length,3);assert.equal(new Set(c.choices.map(ch=>ch.feedback)).size,3);
  assert(doc.includes('id="'+d.id+'-'+c.id+'"'));assert(pub.records.some(r=>r.id===key+'-decision-'+c.id&&r.url==='./'+page+'#'+d.id+'-'+c.id));
  assert(fs.existsSync('assets/'+c.image));assert(c.links.every(l=>l.length===2));
 }
}
for(const f of ['decision-paths.css','decision-paths.js']){assert(sw.includes('./'+f+'?v='));assert.deepEqual(fs.readFileSync(f),fs.readFileSync('dist/'+f));}
assert.doesNotMatch(fs.readFileSync('decision-paths.js','utf8'),/localStorage|sessionStorage|fetch\(/);
const A=require('./app-access.js');assert.equal(A.findPublic(pub.records,'Zukunftskompass')[0].id,'future-zukunftskompass');assert.equal(A.findPublic(pub.records,'Praxisentscheidungen')[0].id,'pflegecampus.html-praxisentscheidungen');

for(const r of pub.records.filter(r=>r.group==='Melanie · Zukunft'))assert(html.includes('id="'+r.url.split('#')[1]+'"'));
for(const n of ['index.html','pflegewissen.html','fallbeispiel.html','melanie.html'])assert(fs.readFileSync(n,'utf8').includes('./melanie-zukunft.html'));
assert.equal((fs.readFileSync('melanie.html','utf8').match(/class="mq"/g)||[]).length,100);
const files=['melanie-zukunft.html','melanie-zukunft.css','melanie-zukunft.js','assets/melanie-zukunft-cover.webp','assets/melanie-zukunft-life.webp','assets/melanie-zukunft-peer.webp','assets/melanie-zukunft-work.webp','formulare/Melanies_Zukunftsplan_Wege_in_Alltag_und_Beruf.pdf'];
for(const name of files){assert(fs.existsSync(name),name);assert(sw.includes('./'+name),name);if(fs.existsSync('dist'))assert.deepEqual(fs.readFileSync(name),fs.readFileSync('dist/'+name),name);}
assert(fs.readFileSync(files.at(-1)).subarray(0,5).toString()==='%PDF-');
assert(!/__(?:CATEGORIES|CONTACTS|TASKS|SECTIONS|SOURCES)__/.test(html));assert.equal(new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1])).size,[...html.matchAll(/\bid="([^"]+)"/g)].length);
console.log('PASS: 42 Kontakte, 31 Kapitel, 89 Quellen, 82 öffentliche Such-/Vorleseeinträge, ursprünglicher Melanie-Fall, alle 8 öffentlichen Offline-Dateien, kein privater Hilfeplan im Index.');

// Run the actual import validator independently from the DOM.
const vm=require('node:vm'),js=fs.readFileSync('melanie-zukunft.js','utf8');
const validator=js.slice(js.indexOf(' const isRecord='),js.indexOf(" $('mz-backup-export')"));
const context=vm.createContext({backupFormat:'pflegegrad-melanie-hilfeplan',tasks:Array(8).fill(null),contactIds:new Set(data.contacts.map(c=>c.id)),validStages:new Set(['vorbereitet','angefragt','antwort','termin','pause'])});
vm.runInContext(validator,context);
const restore=source=>{context.source=source;return JSON.parse(vm.runInContext('JSON.stringify(validateBackup(source))',context));};
const backup={format:'pflegegrad-melanie-hilfeplan',version:1,plan:{checks:[true,false,false,false,false,false,false,false],notes:'Fiktiver Test – ä, ß, 🌿',contacts:['kontakt-01','kontakt-42'],contactStages:{'kontakt-01':'angefragt','kontakt-42':'pause'}}};
assert.deepEqual(restore(JSON.stringify(backup)),backup.plan);
assert.deepEqual(restore('\ufeff'+JSON.stringify(backup)),backup.plan);
const withExtras=structuredClone(backup);withExtras.plan.untrustedHTML='<script>test</script>';assert.deepEqual(restore(JSON.stringify(withExtras)),backup.plan);
for(const mutate of [
 b=>b.version=2,b=>b.format='anderer-app-plan',b=>b.plan=null,
 b=>b.plan.checks.pop(),b=>b.plan.checks[0]='true',b=>b.plan.notes='a'.repeat(4001),
 b=>b.plan.contacts.push('kontakt-999'),b=>b.plan.contacts.push('kontakt-01'),
 b=>b.plan.contactStages['kontakt-01']='fremd',b=>b.plan.contactStages['kontakt-02']='termin',
 b=>b.plan.contactStages=[],b=>b.plan.contactStages=null
]){
 const invalid=structuredClone(backup);mutate(invalid);assert.throws(()=>restore(JSON.stringify(invalid)));
}
assert.throws(()=>restore('broken JSON'));
assert(!pub.records.some(r=>r.text.includes('Fiktiver Test – ä')));
assert.match(html,/id="mz-backup-file"[^>]+hidden/);
console.log('PASS: JSON-Hilfeplan-Sicherung, vollständige Daten, Zeichencodierung, Versionsschutz, fehlerhafte Felder und fremde Kontaktstände abgewiesen.');
