(() => {
  'use strict';
  const one = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
  const tools=one('.usability-tools'); if (tools) one('#tool-slot').append(tools);
  for (const e of all('.exercise')) {const b=e.querySelector('[data-ok]'); e.dataset.solution=b.textContent+' '+b.dataset.feedback;}
  const questions = all('.mq'), query = one('#query'), topic = one('#topic');
  const lower = s => s.toLocaleLowerCase('de').trim();
  function filter(reset = false) {
    if (reset) { query.value = ''; topic.value = ''; }
    const terms = lower(query.value).split(/\s+/);
    let count = 0;
    for (const group of all('.qgroup')) {
      const match = !topic.value || group.dataset.group === topic.value;
      for (const q of group.querySelectorAll('.mq')) {
        q.hidden = !match || !terms.every(w => lower(q.textContent).includes(w));
        if (!q.hidden) count++;
      }
      group.hidden = !group.querySelector('.mq:not([hidden])');
    }
    one('#count').textContent = count ? count+' von 100 Fragen' : 'Keine Treffer. Anderes Suchwort versuchen oder Filter löschen.';
    one('[data-print="questions"]').disabled = !count;
    one('[data-expand=".mq"]').disabled = !count;
    sync();
  }
  query.oninput = () => filter();
  topic.onchange = () => filter();
  one('#reset').onclick = () => { filter(true); query.focus(); };
  function reveal() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target || !target.matches('.mq,.day,#melanie-kurz')) return;
    if (target.hidden) filter(true);
    target.open = true;
    target.scrollIntoView({block:'start'});
  }
  addEventListener('hashchange', reveal);
  for (const link of all('a[href^="#melanie-tag"]')) link.onclick = () => { if(link.hash===location.hash) reveal(); };
  function sync() {
    for (const b of all('[data-expand]')) {
      const list = all(b.dataset.expand).filter(el => !el.hidden);
      const open = list.length && list.every(el => el.open);
      b.textContent = (b.dataset.expand === '.mq' ? 'Antworten ' : 'Alle Tage ') + (open?'schließen':'öffnen');
    }
  }
  for (const b of all('[data-expand]')) b.onclick = () => {
    const list = all(b.dataset.expand).filter(el => !el.hidden);
    const open = list.some(el => !el.open);
    list.forEach(el => {el.open = open;}); sync();
  };
  for (const d of [...questions,...all('.day')]) d.addEventListener('toggle',sync);
  for (const b of all('[data-voice]')) b.onclick = () => {
    for (const btn of all('[data-voice]')) btn.setAttribute('aria-pressed',String(btn===b));
    one('#melanie-alltag').dataset.view=b.dataset.voice;
  };
  const zoom = one('#zoom');
  for (const b of all('button.scene')) b.onclick = () => {
    zoom.querySelector('.scene').className=b.className;
    zoom.querySelector('img').alt=b.querySelector('img').alt;
    zoom.showModal();
  };
  for (const b of all('[data-feedback]')) b.onclick = () => {
    const parent=b.closest('.exercise');
    for (const btn of parent.querySelectorAll('button')) btn.setAttribute('aria-pressed',String(btn===b));
    parent.querySelector('[role=status]').textContent=(b.hasAttribute('data-ok')?'Das hilft weiter. ':'Noch einmal überlegen. ')+b.dataset.feedback;
  };
  const progress = () => { one('#progress').textContent=all('#checks input:checked').length+' von 6 vorbereitet'; };
  one('#checks').onchange=progress;
  one('#restart').onclick=() => {all('#checks input').forEach(el => {el.checked=false;});progress();};
  let restore;
  function preparePrint(mode = 'all') {
    if (restore) return;
    document.body.dataset.print=mode;
    const saved=all('main details,.qgroup').map(el => [el,el.open,el.hidden]);
    for (const [el] of saved) {
      if (mode !== 'questions') el.hidden=false;
      if (el.tagName==='DETAILS') el.open=!el.classList.contains('day-log');
    }
    restore=() => {
      for (const [el,open,hidden] of saved) {el.hidden=hidden;if (el.tagName==='DETAILS') el.open=open;}
      delete document.body.dataset.print;
      restore=null;sync();
    };
  }
  for (const b of all('[data-print]')) b.onclick=() => {preparePrint(b.dataset.print);window.print();};
  addEventListener('beforeprint',()=>preparePrint());
  addEventListener('afterprint',()=>restore?.());
  filter(); reveal(); progress();
})();
