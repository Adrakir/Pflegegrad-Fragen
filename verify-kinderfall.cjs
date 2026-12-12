const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('kinderfall.html','utf8');
assert.equal(html,fs.readFileSync('dist/kinderfall.html','utf8'));
assert.match(html,/Vollständig erfundener Lernfall/);
for(let n=1;n<=6;n++)assert.match(html,new RegExp('Modul '+n+' ·'));
assert.match(html,/nur der höhere gewichtete Wert/);
assert.match(html,/keinen individuellen Pflegegrad/);
assert.match(html,/51,25 Punkte/);
assert.match(html,/auditive Wahrnehmungsstörungen/i);
assert.match(html,/Ausgefülltes Mustertagebuch: sieben Tage/);
assert.equal((html.match(/class="kind-diary-day"/g)||[]).length,7);
assert.equal((html.slice(html.indexOf('<section id="kind-tagebuch">'),html.indexOf('<section id="kind-antrag">')).match(/class="kind-log"/g)||[]).length,45);
assert.match(html,/drei von sieben Nächten/);
assert.match(html,/Nicht als persönliche Beobachtungen einreichen/);
assert.equal(0+Math.max(3.75,15)+20+5+11.25,51.25);
assert.match(html,/Separates, vollständig fiktives Rechenmodell/);
for(const page of ['index.html','pflegewissen.html','fallbeispiel.html','pflegegradrechner.html','abrechnung.html','gdb.html','meine-vorbereitung.html'])assert.match(fs.readFileSync(page,'utf8'),/href="\.\/kinderfall\.html"/);
const records=JSON.parse(fs.readFileSync('app-public.json')).records.filter(r=>r.group==='Fallbeispiel Kinder');
assert.equal(records.length,10);
assert.ok(records.every(r=>r.url.startsWith('./kinderfall.html#kind-')));
assert.ok(records.every(r=>!r.text.includes('Checkliste zurücksetzen')));
assert.match(fs.readFileSync('sw.js','utf8'),/"\.\/kinderfall\.html"/);
for(const file of ['szene-1','szene-2','szene-3','szene-4','auditiv','punkte','woche']){
 const name='assets/kind-'+file+'.svg';
 assert.ok(html.includes('./'+name));
 assert.ok(fs.existsSync(name)&&fs.existsSync('dist/'+name));
 assert.ok(fs.readFileSync('sw.js','utf8').includes('./'+name));
}
for(const file of ['Pflegegrad_3_Illustrierte_Fallmappe_Leon.pdf','Pflegetagebuch_Kinderfall_Muster.pdf']){
 const name='formulare/'+file;
 assert.ok(html.includes('./'+name));
 assert.ok(fs.readFileSync(name).subarray(0,5).toString()==='%PDF-');
 assert.ok(fs.existsSync('dist/'+name));
 assert.ok(fs.readFileSync('sw.js','utf8').includes('./'+name));
}
assert.ok(records.some(r=>r.url.endsWith('#kind-unterlagen')));
const handlers={};const boxes=Array.from({length:7},()=>({checked:false,addEventListener(n,fn){this[n]=fn;}}));
const progress={textContent:''};
const els={kindPrint:{addEventListener(n,fn){handlers.print=fn;}},kindCheckReset:{addEventListener(n,fn){handlers.reset=fn;}},kindCheckProgress:progress};
let printed=false;
vm.runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],{document:{getElementById:id=>els[id],querySelectorAll:()=>boxes},window:{print(){printed=true}}});
boxes[0].checked=true;boxes[0].change();assert.match(progress.textContent,/1 von 7/);
handlers.reset();assert.match(progress.textContent,/0 von 7/);assert.ok(boxes.every(b=>!b.checked));
handlers.print();assert.ok(printed);
console.log('PASS: child narrative, six modules, all navigation, public search and offline, checklist count/reset and print event.');
