const assert=require('node:assert/strict'),fs=require('node:fs'),d=require('./therapie-data.json');
assert.equal(d.disciplines.length,3);assert.equal(d.cases.length,5);assert.equal(d.cases.flatMap(x=>x.stages).length,15);assert.equal(d.communication.length,12);assert.equal(Object.keys(d.structures).length,6);
assert.equal(new Set(d.cases.map(x=>x.id)).size,5);for(const t of d.disciplines){assert.equal(t.steps.length,4);assert.ok(t.goal&&t.observe&&t.boundary&&t.options[t.correct]&&t.why);assert.ok(fs.existsSync('assets/ther-'+t.id+'.webp'));}
for(const c of d.cases){assert.equal(c.plan.length,4);for(const s of c.stages){assert.equal(s.options.length,3);assert.ok(s.options[s.correct]&&s.why&&s.scene);}}
const h=fs.readFileSync('pflegeakademie.html','utf8');for(const id of ['therapiewerkstatt','komplexe-faelle','kommunikationstafel','th-goal-print'])assert.ok(h.includes('id="'+id+'"'));
assert.equal((h.match(/data-stage=/g)||[]).length,15);assert.equal((h.match(/data-therapy=/g)||[]).length,3);assert.equal((h.match(/class="th-phrase"/g)||[]).length,12);
assert.equal(h,fs.readFileSync('dist/pflegeakademie.html','utf8'));const source=fs.readFileSync('therapie.js','utf8');assert.doesNotMatch(source,/localStorage|sessionStorage|fetch\(|XMLHttpRequest/);
for(const id of ['therapiewerkstatt','komplexe-faelle','kommunikationstafel'])assert.ok(require('./app-public.json').records.some(r=>r.url.endsWith('#'+id)));
const sw=fs.readFileSync('sw.js','utf8');for(const x of ['therapie.js','therapie.css','ther-ergo.webp','ther-physio.webp','ther-logo.webp'])assert.ok(sw.includes(x));
console.log('PASS: 3 therapy modules, 12 process steps, 5 complex cases, 15 decisions, 12 communication cards, 6 anatomy term sets, print workflow, search/offline and no personal storage.');
