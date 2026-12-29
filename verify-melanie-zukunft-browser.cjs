const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=fs.existsSync('dist/melanie-zukunft.html')?'dist':'.';
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.pdf':'application/pdf','.webmanifest':'application/manifest+json'};
(async()=>{
 const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),name=path.join(root,decodeURIComponent(u.pathname).replace(/^\//,'')||'index.html');if(!fs.existsSync(name)||!fs.statSync(name).isFile()){res.writeHead(404);res.end();return}res.setHeader('content-type',mime[path.extname(name)]||'application/octet-stream');fs.createReadStream(name).pipe(res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 let browser;
 try{browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
  const c=await browser.newContext({viewport:{width:1280,height:900},acceptDownloads:true});const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));const key='pflegegrad-melanie-zukunft-plan-v1';
  await p.goto(base+'/melanie-zukunft.html');await p.locator('#mz-count').waitFor();
  assert.equal(await p.locator('.mz-contact:visible').count(),42);
  await p.locator('#mz-query').fill('Oldenburg');assert((await p.locator('.mz-contact:visible').count())>=1);
  await p.locator('#mz-target').selectOption('frauen');assert.equal(await p.locator('.mz-contact:visible').count(),1);
  await p.getByRole('button',{name:'Filter zurücksetzen'}).click();await p.waitForFunction(()=>document.querySelector('#mz-count').textContent.startsWith('42 '));
  await p.locator('[data-preset="online"]').click();assert((await p.locator('.mz-contact:visible').count())>=4);
  assert(await p.locator('.mz-contact:visible').evaluateAll(es=>es.every(e=>e.dataset.target==='frauen'&&['online','beides'].includes(e.dataset.mode)&&e.dataset.category==='Selbsthilfe')));
  await p.locator('#mz-query').fill('xyzzy-unbekannt');assert.equal(await p.locator('.mz-contact:visible').count(),0);assert(await p.locator('#mz-empty').isVisible());
  await p.evaluate(()=>location.hash='kontakt-01');await p.locator('#kontakt-01').waitFor({state:'visible'});assert.equal(await p.locator('.mz-contact:visible').count(),42);
  await p.evaluate(()=>location.hash='kapitel-08');await p.waitForFunction(()=>document.querySelector('#kapitel-08').open);
  await p.evaluate(()=>location.hash='quelle-58');await p.waitForFunction(()=>document.querySelector('#mz-sourcelist').open);
  await p.locator('#mz-chapter-query').fill('xyzzy-unbekannt');assert.equal(await p.locator('.mz-chapter:visible').count(),0);
  await p.evaluate(()=>location.hash='kapitel-09');await p.locator('#kapitel-09').waitFor({state:'visible'});assert.equal(await p.locator('.mz-chapter:visible').count(),31);
  await p.locator('#mz-age').selectOption('ab18');assert.equal(await p.locator('.mz-contact:visible').count(),4);
  await p.locator('#mz-age').selectOption('passend20');assert.equal(await p.locator('.mz-contact:visible').count(),41);
  await p.locator('#mz-age').selectOption('');
  await p.locator('#mz-query').fill('Buergeraktive');assert.equal(await p.locator('.mz-contact:visible').count(),1);await p.locator('#mz-query').fill('');
  await p.locator('#kontakt-01 [data-mark]').click();await p.locator('#kontakt-02 [data-mark]').click();assert.equal(await p.locator('#mz-saved-count').textContent(),'2');
  await p.locator('#mz-stage-kontakt-01').selectOption('angefragt');await p.locator('#mz-stage-kontakt-02').selectOption('pause');
  await p.locator('#mz-saved-list [data-saved-draft="kontakt-01"]').click();assert.match(await p.locator('#mz-draft-text').inputValue(),/Autismusförderung kennenlernen/);assert.equal(await p.locator('#mz-stage-kontakt-01').inputValue(),'angefragt');await p.locator('#mz-close-draft').click();

  await p.locator('#mz-only-saved').check();assert.equal(await p.locator('.mz-contact:visible').count(),2);
  await p.locator('#kontakt-01 [data-draft]').click();assert(await p.locator('#mz-draft-text').isVisible());assert.match(await p.locator('#mz-draft-text').inputValue(),/unverbindlich/);const expectedQuestion=(await p.locator('#kontakt-01 details p').textContent()).replace(/\s*\[\d+(?:[–,\s]+\d+)*\]/g,'').trim().replace(/^[„“]|[“”]$/g,'');assert(expectedQuestion.length>15);assert((await p.locator('#mz-draft-text').inputValue()).includes(expectedQuestion));assert(!/\[58\]/.test(await p.locator('#mz-draft-text').inputValue()));
  await p.locator('#mz-close-draft').click();await p.locator('#mz-only-saved').uncheck();
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),null);
  await p.locator('#mz-route').selectOption('ausbildung');assert.match(await p.locator('#mz-route-result').textContent(),/BBW/);
  await p.locator('[data-task="0"]').check();await p.locator('#mz-notes').fill('Test: Termin schriftlich vorbereiten');assert.match(await p.locator('#mz-progress-text').textContent(),/^1 von 8/);
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),null);
  await p.locator('#mz-remember').check();assert.notEqual(await p.evaluate(k=>localStorage.getItem(k),key),null);
  await p.reload();assert.equal(await p.locator('#mz-saved-count').textContent(),'2');assert.equal(await p.locator('#mz-stage-kontakt-01').inputValue(),'angefragt');assert.equal(await p.locator('#mz-stage-kontakt-02').inputValue(),'pause');assert(await p.locator('[data-task="0"]').isChecked());assert.equal(await p.locator('#mz-notes').inputValue(),'Test: Termin schriftlich vorbereiten');
  const dp=p.waitForEvent('download');await p.locator('#mz-export').click();const d=await dp;assert.equal(d.suggestedFilename(),'Mein_Hilfeplan.txt');assert.match(fs.readFileSync(await d.path(),'utf8'),/Test: Termin schriftlich vorbereiten/);assert.match(fs.readFileSync(await d.path(),'utf8'),/LINa/);assert.match(fs.readFileSync(await d.path(),'utf8'),/Mein Kontaktstand: Selbst angefragt/);assert.match(fs.readFileSync(await d.path(),'utf8'),/Derzeit nicht passend/);
  await p.evaluate(()=>window.print=()=>window.dispatchEvent(new Event('afterprint')));await p.locator('#mz-print').click();assert(!(await p.locator('body').evaluate(el=>el.classList.contains('mz-plan-print'))));
  await p.locator('#mz-remember').uncheck();assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),null);
  p.once('dialog',d=>d.accept());await p.locator('#mz-clear').click();assert.equal(await p.locator('#mz-notes').inputValue(),'');assert.equal(await p.locator('#mz-saved-count').textContent(),'0');
  // Existing v1 plans without contactStages migrate without losing their entries.
  await p.evaluate(k=>localStorage.setItem(k,JSON.stringify({checks:[true,false,false,false,false,false,false,false],notes:'Bisheriger Plan',contacts:['kontakt-01']})),key);
  await p.reload();assert(await p.locator('[data-task="0"]').isChecked());assert.equal(await p.locator('#mz-notes').inputValue(),'Bisheriger Plan');assert.equal(await p.locator('#mz-stage-kontakt-01').inputValue(),'');assert(await p.locator('#mz-remember').isChecked());
  p.once('dialog',d=>d.accept());await p.locator('#mz-clear').click();assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),null);
  await p.locator('.mz-start-guide summary').click();assert(await p.locator('.mz-start-guide a[href="#kontakt-20"]').isVisible());
assert.equal(await p.locator('[data-task="0"]').isChecked(),false);
  await p.locator('#openAppSearch').click();await p.locator('#appQuery').fill('LINa Lebenshilfe Seelze');await p.locator('#appSearchResults a[href="./melanie-zukunft.html#kontakt-01"]').waitFor();await p.locator('#appSearchResults a[href="./melanie-zukunft.html#kontakt-01"]').click();assert(await p.locator('#kontakt-01').isVisible());
  await p.locator('#openAppSearch').click();await p.locator('#appQuery').fill('');await p.locator('#appSearchGroup').selectOption('Melanie · Zukunft');await p.waitForFunction(()=>document.querySelector('#appSearchCount').textContent.includes('76 Treffer'));
  assert.equal(await p.locator('#appSearchResults article').count(),35);await p.locator('#appSearchNextTop').click();assert.match(await p.locator('#appSearchCount').textContent(),/36–70/);assert.equal(await p.locator('#appSearchPageTop').textContent(),'Seite 2 von 3');
  await p.locator('#appSearchNext').click();assert.equal(await p.locator('#appSearchResults article').count(),6);
  await p.locator('#appSearchPrev').click();assert.equal(await p.locator('#appSearchResults article').count(),35);await p.locator('#appSearch [data-close-dialog]').click();
  await p.locator('#openAppReader').click();await p.locator('#readGroup').waitFor({state:'attached'});await p.waitForFunction(()=>document.querySelector('#readGroup').value==='Melanie · Zukunft');await p.locator('#appReader [data-close-dialog]').click();
  for(const size of [360,390,768,1280]){
   await p.setViewportSize({width:size,height:820});await p.evaluate(()=>{for(const img of document.querySelectorAll('main img'))img.loading='eager'});await p.waitForFunction(()=>[...document.querySelectorAll('main img')].every(i=>i.complete&&i.naturalWidth>0));
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'horizontal overflow '+size);
  }
  await p.locator('#app-theme-toggle').click();assert(await p.locator('html').evaluate(x=>x.classList.contains('wh-dark')));await p.locator('#app-theme-toggle').click();
  const pdf=await p.request.get(base+'/formulare/Melanies_Zukunftsplan_Wege_in_Alltag_und_Beruf.pdf');assert.equal(pdf.status(),200);assert.equal((await pdf.body()).subarray(0,5).toString(),'%PDF-');
  assert.deepEqual(errors,[]);await p.evaluate(()=>window.scrollTo(0,0));if(process.env.MZ_SCREENSHOT)await p.screenshot({path:process.env.MZ_SCREENSHOT});
  console.log('PASS: Freiwilliger Kontaktstand, Migration alter Pläne, zwei Such-Navigationen, Kontakte merken, Altersfilter, Anfragetext, Kapitelsuche, vollständige Suchtreffer, Filter, leere Treffer, Deep Links, Berufshilfe, Häkchen, freiwilliges Speichern/Löschen, Text-Download, Druck, App-Suche/Vorlesekontext, 4 mobile/desktop Breiten, Hell/Dunkel, 4 Bilder, PDF, keine JS-Fehler.');
 }finally{await browser?.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1});
