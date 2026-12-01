/* Prüft, dass jeder €-Betrag im sichtbaren Text der Wissensseite aus care-benefits.json
   oder der dokumentierten Allowlist stammt. Schützt vor vergessenen Stellen bei der
   nächsten Beitragsanpassung. */
const fs=require('node:fs'),assert=require('node:assert/strict');
const care=JSON.parse(fs.readFileSync('care-benefits.json','utf8'));
const fmt=n=>new Intl.NumberFormat('de-DE',{maximumFractionDigits:2}).format(n);
const allowed=new Set();
const add=n=>{allowed.add(fmt(n));allowed.add(new Intl.NumberFormat('de-DE',{minimumFractionDigits:2}).format(n));};
for(const g of care.grades)for(const k of ['cash','service','dayCare','residential'])add(g[k]);
add(care.reliefMonthly);add(care.consumablesMonthly);add(care.homeAdaptationPerMeasure);add(care.respiteSharedAnnual);
// Abgeleitete und erläuterte Werte mit fester Rechtsgrundlage:
add(care.homeAdaptationPerMeasure*4);        // Wohnumfeld bei mehreren Berechtigten
add(care.grades[1].service*0.4);             // 40%-Umwandlung PG2
add(care.grades[1].cash*0.6);                // verbleibendes Pflegegeld PG2
add(25);                                     // Höchstzuzahlung je technischem Pflegehilfsmittel
const html=fs.readFileSync('index.html','utf8')
 .replace(/<script[\s\S]*?<\/script>/g,'')
 .replace(/<style[\s\S]*?<\/style>/g,'');
const found=[...html.matchAll(/(\d{1,3}(?:\.\d{3})*(?:,\d{1,2})?)\s*€/g)].map(m=>m[1]);
const unknown=[...new Set(found.filter(v=>!allowed.has(v)))];
assert.deepEqual(unknown,[],'Unbekannte €-Beträge in index.html (bitte in care-benefits.json pflegen oder in verify-amounts.cjs begründen): '+unknown.join(', '));
console.log(`PASS: ${found.length} €-Angaben der Wissensseite stammen aus care-benefits.json oder der begründeten Allowlist.`);
