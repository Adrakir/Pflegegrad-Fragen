const assert=require('node:assert/strict'),fs=require('node:fs');
const d=require('./akademie-data.json'),q=fs.readFileSync('akademie-quiz.tsv','utf8').trim().split('\n').map(l=>l.split('\t'));
assert.equal(d.anatomy.length,6);assert.equal(d.lessons.length,11);assert.equal(q.length,33);assert.equal(new Set(q.map(x=>x[1])).size,33);
assert.ok(d.lessons.every(l=>l.length===11));assert.ok(q.every(x=>x.length===6&&new Set(x.slice(2,5)).size===3));
for(const a of d.anatomy){assert.equal(a.length,12);assert.ok(fs.existsSync('assets/ak-'+a[0]+'.webp'));assert.ok(fs.existsSync('dist/assets/ak-'+a[0]+'.webp'));}
const html=fs.readFileSync('pflegeakademie.html','utf8');assert.equal((html.match(/class="ak-panel ak-lesson"/g)||[]).length,33);assert.equal((html.match(/data-organ=/g)||[]).length,6);
assert.equal(html,fs.readFileSync('dist/pflegeakademie.html','utf8'));for(const page of ['index','pflegewissen','fallbeispiel','pflegegradrechner','abrechnung','gdb','meine-vorbereitung','kinderfall','pflegezentrum','pflegewerkstatt','pflegecampus','pflegeakademie']){const h=fs.readFileSync(page+'.html','utf8');assert.match(h,/app-theme\.js\?v=/);assert.match(h,/app-theme\.css\?v=/);assert.match(h,/href="\.\/pflegeakademie.html/);}
const sw=fs.readFileSync('sw.js','utf8');assert.match(sw,/pflegeakademie.html/);for(const a of d.anatomy)assert.ok(sw.includes('assets/ak-'+a[0]+'.webp'));
assert.ok(require('./app-public.json').records.some(r=>r.group==='Pflegeakademie'&&r.url.endsWith('#anatomie')));
console.log('PASS: 6 anatomical illustrations and functions, 33 distinct lessons, 33 questions, all 12 pages linked and themed, public search and offline assets.');
