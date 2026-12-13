/* Only a display preference is stored; no personal entries. */
(()=>{'use strict';
const root=document.documentElement,key='weidenherz-theme-v1';
function mount(){
 const existing=document.getElementById('cp-dark'),b=existing||document.createElement('button');if(!existing){b.type='button';b.id='app-theme-toggle';b.className='subtle';(document.querySelector('.app-tools')||document.querySelector('.section-nav')||document.body).append(b);}
 let dark=false;try{dark=localStorage.getItem(key)==='dark';}catch{}
 // Adapt hard-coded light surfaces and dark text in legacy CSS only in dark mode.
 // Rules are kept in source order; print, images and high-contrast mode are excluded.
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 function rgb(value){if(!ctx||!/^#|^rgb\(|^[a-z]+$/i.test(value)||!CSS.supports('color',value)||/^(transparent|currentcolor|inherit|initial|unset)$/i.test(value))return null;ctx.fillStyle='#010203';ctx.fillStyle=value;const h=ctx.fillStyle;if(!/^#[\da-f]{6}$/i.test(h))return null;return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16));}
 const lum=c=>.2126*c[0]+.7152*c[1]+.0722*c[2];
 function adapt(value,prop){const c=rgb(value);if(!c)return '';const l=lum(c);if(prop==='color')return l<150?'#eef5f1':'';if(prop.includes('border'))return l>130?'#526660':'';if(l>138){const max=Math.max(...c),min=Math.min(...c);if(max-min<22)return '#202929';return 'rgb('+c.map(n=>Math.round(26+(n-min)*.20)).join(',')+')';}return '';}
 const prefix='html.wh-dark:not(.contrast)';
 function scoped(selector){return selector.split(/,(?![^()]*\))/).map(s=>s.trim()).filter(s=>s&&!/::(?:backdrop|selection)|\.contrast|\.cp-dark|\.wh-dark|\bimg\b|\bsvg\b|\bcanvas\b/.test(s)).map(s=>s.startsWith(':root')?s.replace(':root',prefix):s.startsWith('html')?s.replace(/^html/,prefix):prefix+' '+s).join(',');}
 function collect(rules){let css='';for(const r of rules){if(r.selectorText&&r.style){const sel=scoped(r.selectorText);if(!sel)continue;let declarations='';const bg=r.style.getPropertyValue('background').trim()||r.style.getPropertyValue('background-color').trim();if(bg==='var(--purple)')declarations+='background-color:#68588d;';if(bg==='var(--green)')declarations+='background-color:#386b57;';for(const prop of ['background-color','color','border-top-color','border-right-color','border-bottom-color','border-left-color']){const v=r.style.getPropertyValue(prop).trim();const mapped=adapt(v,prop);if(mapped)declarations+=prop+':'+mapped+';';}if(declarations)css+=sel+'{'+declarations+'}\n';}else if(r.cssRules&&r.conditionText&&!/print/i.test(r.conditionText)&&r.constructor.name==='CSSMediaRule'){css+='@media '+r.conditionText+'{'+collect(r.cssRules)+'}';}}return css;}
 const style=document.createElement('style');style.media='screen';style.id='legacy-dark-colors';let css='';for(const sheet of [...document.styleSheets]){if(sheet.href?.includes('app-theme.css'))continue;try{css+=collect(sheet.cssRules);}catch{}}style.textContent=css;document.head.append(style);
 function update(){root.classList.toggle('wh-dark',dark);root.classList.toggle('cp-dark',dark&&!!existing);b.setAttribute('aria-pressed',String(dark));b.textContent=dark?'Hell':'Dunkel';b.setAttribute('aria-label',dark?'Zum hellen Modus wechseln':'Zum Dunkelmodus wechseln');}
 b.onclick=()=>{dark=!dark;try{localStorage.setItem(key,dark?'dark':'light');}catch{}update();};update();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();
