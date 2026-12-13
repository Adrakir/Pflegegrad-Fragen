const assert=require('node:assert/strict'),fs=require('node:fs');
const data=require('./zentrum-data.json'),page=fs.readFileSync('pflegezentrum.html','utf8'),publicData=require('./app-public.json');
assert.equal(data.length,10); assert.equal(new Set(data.map(x=>x.id)).size,10);
for(const section of data){assert.equal(section.steps.length,4);assert.equal(section.questions.length,2);assert.match(page,new RegExp('id="z-'+section.id+'"')); assert.ok(publicData.records.some(r=>r.url.endsWith('#z-'+section.id)));for(const question of section.questions){assert.equal(question.length,6);assert.ok([0,1,2].includes(question[4]));assert.ok(question[5].length>15);}}
assert.equal((page.match(/class="z-question"/g)||[]).length,20);assert.equal((page.match(/class="z-step"/g)||[]).length,40);assert.equal((page.match(/class="z-doc"/g)||[]).length,17);assert.equal((page.match(/class="z-worksheet"/g)||[]).length,9);assert.match(page,/id="z-budget-total"/);
assert.equal(page,fs.readFileSync('dist/pflegezentrum.html','utf8'));assert.match(fs.readFileSync('sw.js','utf8'),/pflegezentrum\.html/);assert.match(fs.readFileSync('sw.js','utf8'),/zentrum\.js/);
for(const f of ['index.html','pflegewissen.html','fallbeispiel.html','pflegegradrechner.html','kinderfall.html','abrechnung.html','gdb.html','meine-vorbereitung.html'])assert.match(fs.readFileSync(f,'utf8'),/href="\.\/pflegezentrum.html"/);
const js=fs.readFileSync('zentrum.js','utf8');assert.doesNotMatch(js,/(?:localStorage|sessionStorage|fetch\(|XMLHttpRequest)/);assert.match(js,/prefers-reduced-motion/);assert.match(js,/visibilitychange/);assert.match(js,/window\.print/);
const child=fs.readFileSync('kinderfall.html','utf8');assert.match(child,/id="leon-duration"/);assert.match(child,/id="leon-special"/);assert.match(fs.readFileSync('leon-case.js','utf8'),/res\.uncertain/);
assert.ok(!publicData.records.some(x=>x.text.includes('0 Aufgaben · 0 Unterlagen')));
console.log('PASS: ten role areas, 40 steps, 20 checks, 17 PDFs, search and offline, legacy navigation, local-only checklist, child safeguards.');
