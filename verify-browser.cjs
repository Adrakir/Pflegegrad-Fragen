/* Browser end-to-end checks, install Playwright + Chromium before running. */
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium,devices}=require('playwright');
const root=path.resolve('dist'),mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.pdf':'application/pdf','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),file=path.resolve(root,'.'+decodeURIComponent(u.pathname==='/ ' ? '/index.html' : u.pathname==='/'?'/index.html':u.pathname));if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;let browser=await chromium.launch({headless:true});try{
for(const [name,opts] of [['Desktop',{viewport:{width:1440,height:950}}],['iPhone',devices['iPhone 13']],['iPad',devices['iPad Mini']],['Android',devices['Pixel 7']]]){const context=await browser.newContext(opts),page=await context.newPage(),errors=[];page.on('pageerror',err=>errors.push(err.message));
for(const file of ['index.html','pflegewissen.html','fallbeispiel.html','pflegegradrechner.html','abrechnung.html','gdb.html','meine-vorbereitung.html','kinderfall.html','pflegezentrum.html','pflegewerkstatt.html','pflegecampus.html']){const resp=await page.goto(base+'/'+file);assert.equal(resp.status(),200,name+' '+file);assert(await page.locator('main').count(),name+' '+file);}
await page.goto(base+'/pflegeakademie.html');assert.equal(await page.locator('.ak-organ').count(),6);
await page.locator('.ak-organ').first().locator('.ak-next').click();assert.match(await page.locator('.ak-step-status').first().innerText(),/Schritt 2/);
await page.locator('#ak-year').selectOption('2');assert.equal(await page.locator('.ak-lesson:visible').count(),11);
await page.locator('#ak-set').selectOption('0');await page.locator('#ak-start').click();for(let i=0;i<11;i++)await page.locator('#ak-quiz button').first().click();assert.match(await page.locator('#ak-quiz h3').innerText(),/von 11/);assert.equal(await page.locator('.ak-review').count(),11);
await page.locator('.ak-score').first().selectOption('2');assert.match(await page.locator('#ak-rubric-result').innerText(),/2 von 10/);
assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+3),false,name+' Academy overflow');
assert.equal(await page.locator('.th-card').count(),3);assert.equal(await page.locator('.th-case').count(),5);
await page.locator('.th-card').first().locator('.th-next').click();assert.match(await page.locator('.th-step-status').first().innerText(),/Schritt 2/);
await page.locator('.th-card').first().locator('.th-check').nth(1).click();assert.match(await page.locator('.th-feedback').first().innerText(),/Passend/);
await page.locator('#th-demo').click();assert.match(await page.locator('#th-wish').inputValue(),/Kleidung/);await page.locator('#th-goal-reset').click();assert.equal(await page.locator('#th-wish').inputValue(),'');
await page.locator('#th-case-filter').selectOption('leon-team');assert.equal(await page.locator('.th-case:visible').count(),1);
const tc=page.locator('[data-case="leon-team"]');assert(await tc.locator('.th-case-next').isDisabled());for(const [i,j] of [1,2,0].entries()){await tc.locator('.th-stage:visible .th-case-choice').nth(j).click();if(i<2)await tc.locator('.th-case-next').click();}assert.match(await tc.locator('.th-case-result').innerText(),/3 von 3/);await tc.locator('.th-case-reset').click();assert.match(await tc.locator('.th-case-status').innerText(),/0 von 3/);
await page.locator('.th-phrase').nth(1).click();assert.match(await page.locator('#th-phrase-display').innerText(),/Pause/);await page.locator('#th-clear').click();assert.match(await page.locator('#th-phrase-display').innerText(),/Was möchten/);
await page.locator('.th-structures summary').first().click();await page.locator('.th-structure').first().click();assert.match(await page.locator('.th-structure-info').first().innerText(),/Knorpel/);
assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+3),false,name+' Therapy overflow');
await page.locator('#app-theme-toggle').click();
for(const f of ['index.html','pflegewissen.html','fallbeispiel.html','pflegegradrechner.html','abrechnung.html','gdb.html','meine-vorbereitung.html','kinderfall.html','pflegezentrum.html','pflegewerkstatt.html','pflegeakademie.html','pflegecampus.html']){await page.goto(base+'/'+f);assert(await page.locator('html').evaluate(x=>x.classList.contains('wh-dark')),name+' dark persistence '+f);const bg=await page.locator('body').evaluate(x=>getComputedStyle(x).backgroundColor);assert.match(bg,/rgb\(21, 28, 28\)/,name+' dark body '+f);}
await page.locator('#cp-dark').click();
await page.locator('#c-old').fill('40');await page.locator('#c-new').fill('55');assert.match(await page.locator('#cp-compare').innerText(),/15 Punkte/);
await page.locator('#c-budget').fill('125');await page.locator('#c-spend').fill('130');assert.match(await page.locator('#cp-budget').innerText(),/5 €/);
await page.locator('#cp-care-demo').click();assert.match(await page.locator('#p-person').inputValue(),/Karl/);
await page.locator('#cp-routine-demo').click();assert.equal(await page.locator('#cp-routine li').count(),5);
await page.locator('#cp-learning-done').click();assert.match(await page.locator('#cp-learning-status').innerText(),/1 von 33/);
await page.locator('#cp-quiz button').first().click();assert(await page.locator('#cp-quiz-next').isEnabled());
await page.locator('#cp-task-title').fill('Testtermin');await page.locator('#cp-task-date').fill('2026-12-13');await page.locator('#cp-task-add').click();assert.match(await page.locator('#cp-task-list').innerText(),/Testtermin/);
await page.locator('#cp-wishes button').first().click();assert.match(await page.locator('#cp-wish-result').innerText(),/Ruhe/);
await page.locator('#cp-simple').click();assert(!await page.locator('#beratung').isVisible());await page.locator('#cp-simple').click();assert(await page.locator('#beratung').isVisible());
await page.locator('#cp-dark').click();assert(await page.locator('html').evaluate(x=>x.classList.contains('cp-dark')));await page.locator('#cp-dark').click();
await page.locator('#cp-save').click();assert.match(await page.locator('#cp-store-status').innerText(),/gespeichert/);
assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+3),false,name+' Campus horizontal overflow');assert.deepEqual(errors,[],name+' JS errors');await context.close();console.log('PASS '+name+' – zwölf Seiten, Akademie-, Dunkelmodus- und Campus-Funktionen und kein horizontaler Überlauf.');}
}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
