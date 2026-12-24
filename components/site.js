'use strict';
(() => {
  const normalize = path => path.replace(/\/index\.html$/, '/').replace(/\/+$/, '') || '/';
  function initNav(slot) {
    const nav=slot.querySelector('#main-nav'), menu=slot.querySelector('#menu-toggle');
    if(!nav||!menu)return;
    const toggles=[...slot.querySelectorAll('.submenu-toggle')];
    const toggleSub=(btn,open)=>{btn.setAttribute('aria-expanded',String(open));const list=slot.querySelector('#'+btn.getAttribute('aria-controls'));if(list)list.hidden=!open;};
    const closeSubs=except=>toggles.forEach(btn=>{if(btn!==except)toggleSub(btn,false);});
    const toggleMenu=open=>{menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);if(!open)closeSubs();};
    const hover=matchMedia('(min-width:1001px) and (hover:hover) and (pointer:fine)');
    menu.addEventListener('click',()=>toggleMenu(menu.getAttribute('aria-expanded')!=='true'));
    toggles.forEach(btn=>{btn.addEventListener('click',()=>{const open=btn.getAttribute('aria-expanded')!=='true';closeSubs(btn);toggleSub(btn,open);});const item=btn.closest('.nav-item');item.addEventListener('pointerenter',e=>{if(hover.matches&&e.pointerType==='mouse'){closeSubs(btn);toggleSub(btn,true);}});item.addEventListener('pointerleave',e=>{if(hover.matches&&e.pointerType==='mouse'&&!item.contains(document.activeElement))toggleSub(btn,false);});});
    document.addEventListener('click',e=>{if(!slot.contains(e.target))toggleMenu(false);});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'){const open=toggles.find(b=>b.getAttribute('aria-expanded')==='true');if(open){toggleSub(open,false);open.focus();}else if(menu.getAttribute('aria-expanded')==='true'){toggleMenu(false);menu.focus();}}});
    nav.addEventListener('click',e=>{if(e.target.closest('a'))toggleMenu(false);});
    nav.addEventListener('focusout',e=>{if(!slot.contains(e.relatedTarget)&&menu.getAttribute('aria-expanded')!=='true')closeSubs();});
    matchMedia('(min-width:1001px)').addEventListener('change',()=>toggleMenu(false));
    const current=normalize(location.pathname);
    for(const a of nav.querySelectorAll('a[href]')){const u=new URL(a.href);if(!u.hash&&normalize(u.pathname)===current)a.setAttribute('aria-current','page');}
    for(const item of nav.querySelectorAll('.nav-item')){if(item.querySelector('.submenu [aria-current="page"]'))item.classList.add('active');}
  }
  // Shared, read-only announcements. The homepage reuses this promise for search.
  const api='https://agdrqqqxajuippcfzcza.supabase.co';
  const key='sb_publishable_Urm-4JzpUyIOPCZUDeigFQ_jPyBj9mt';
  async function readAnnouncements(){
    const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),6500);
    try{const url=new URL(api+'/rest/v1/tnf_published_content');
      for(const [k,v] of Object.entries({select:'kind,slug,title,summary,body,published_at',language:'eq.en',kind:'eq.announcement',order:'published_at.desc',limit:'100'}))url.searchParams.set(k,v);
      const res=await fetch(url,{headers:{apikey:key,Accept:'application/json'},credentials:'omit',signal:controller.signal});
      if(!res.ok)throw Error('HTTP '+res.status);const data=await res.json();return Array.isArray(data)?data:[];
    }catch(err){console.warn('TNF announcements unavailable:',err.message);return [];}finally{clearTimeout(timer);}
  }
  const announcementPromise=document.querySelector('[data-tnf-component="navbar"]')?readAnnouncements():Promise.resolve([]);
  window.tnfPublishedAnnouncements=announcementPromise;
  async function initAnnouncements(slot){
    const bar=slot.querySelector('#announcement');if(!bar)return;
    const text=bar.querySelector('#announcement-text'), link=bar.querySelector('#announcement-link'), pause=bar.querySelector('.tnf-announcement-pause');
    const date=v=>typeof v==='string'&&Number.isFinite(Date.parse(v))?Date.parse(v):null;
    const copy=v=>typeof v==='string'?v.trim():'';
    const active=(await announcementPromise).filter(r=>{if(!r||r.kind!=='announcement'||!copy(r.title))return false;const b=r.body||{},start=date(b.starts_at),end=date(b.closes_at||b.deadline||b.ends_at);return (start===null||start<=Date.now())&&(end===null||end>=Date.now());});
    if(!active.length)return;
    let index=0,stopped=false;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    function show(){const r=active[index],b=r.body||{};text.textContent=copy(r.summary)||copy(b.description)||copy(b.text)||r.title;let u=null;try{if(copy(b.url||b.link)){const candidate=new URL(b.url||b.link,location.href);if(!candidate.username&&!candidate.password&&(candidate.protocol==='https:'||(candidate.origin===location.origin&&candidate.protocol==='http:')))u=candidate.href;}}catch{}link.hidden=!u;if(u)link.href=u;else link.removeAttribute('href');}
    show();bar.hidden=false;
    function updatePause(){pause.hidden=reduced.matches&&active.length===1;bar.classList.toggle('is-paused',stopped||reduced.matches);pause.textContent=stopped?'Resume':'Pause';pause.setAttribute('aria-label',stopped?'Resume announcements':'Pause announcements');}
    pause.addEventListener('click',()=>{stopped=!stopped;updatePause();});reduced.addEventListener('change',updatePause);updatePause();
    if(active.length>1)setInterval(()=>{if(!stopped&&!bar.matches(':hover')&&!bar.contains(document.activeElement)){index=(index+1)%active.length;show();}},9000);
  }
  async function load(slot){
    const name=slot.dataset.tnfComponent;if(!['navbar','footer'].includes(name))return;
    const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),4500);
    try{const res=await fetch('/components/'+name+'.html',{cache:'no-cache',signal:controller.signal,credentials:'same-origin'});if(!res.ok)throw Error('HTTP '+res.status);const doc=new DOMParser().parseFromString(await res.text(),'text/html');const fragment=doc.querySelector(name==='navbar'?'.tnf-header':'.tnf-footer');if(!fragment)throw Error('Missing component');slot.replaceChildren(fragment);if(name==='navbar'){initNav(slot);initAnnouncements(slot);}else slot.querySelectorAll('[data-tnf-year]').forEach(el=>el.textContent=new Intl.DateTimeFormat('en',{year:'numeric',timeZone:'Indian/Mahe'}).format(new Date()));}catch(err){console.warn('TNF component fallback:',name,err.message);}finally{clearTimeout(timer);}
  }
  document.querySelectorAll('[data-tnf-component]').forEach(load);
})();

;(()=>{
 const main=document.querySelector('main');
 if(!main||location.pathname.startsWith('/management')||document.getElementById('tnf-season'))return;
 const now=Date.now();
 if(now<Date.parse('2026-12-24T00:00:00+04:00')||now>=Date.parse('2026-12-27T00:00:00+04:00'))return;
 const band=document.createElement('div');band.id='tnf-season';
 band.innerHTML=`<style>
 #tnf-season{background:#f3f7ee;color:#274924;display:flex;align-items:center;justify-content:center;gap:clamp(12px,3vw,40px);padding:26px 5%;text-align:center;font-size:14px;line-height:1.6;border-top:1px solid #e2ebdb}
 #tnf-season svg{flex:0 0 auto;width:clamp(44px,10vw,108px)}#tnf-season svg:last-child{transform:scaleX(-1)}
 #tnf-season strong{display:block;font-size:clamp(17px,2vw,23px);letter-spacing:-.035em}
 .hero .tnf-wish{display:inline-flex;align-items:center;gap:9px;font-size:14px;font-weight:600;color:inherit;margin-bottom:14px}
 .tnf-wish svg{width:34px;height:26px}
 </style>`;
 const branch=`<svg aria-hidden="true" fill="none" viewBox="0 0 110 70"><g stroke="#477139" stroke-width="1.7" stroke-linecap="round"><path d="M7 44Q54 20 86 38M25 36 8 31M25 36 14 49M35 33 15 23M35 33 22 52M46 31 28 16M46 31 34 50M56 31 43 12M56 31 48 45M66 32 57 15M66 32 60 46M76 35 72 21M76 35 72 48"/></g><g fill="#af8131"><circle cx="85" cy="40" r="4"/><circle cx="79" cy="48" r="3"/><path d="M95 8Q95 22 106 22Q95 22 95 36Q95 22 84 22Q95 22 95 8M47 48Q47 57 55 57Q47 57 47 66Q47 57 39 57Q47 57 47 48"/></g></svg>`;
 band.insertAdjacentHTML('beforeend',branch+'<div><strong>Merry Christmas</strong>Warm wishes from the Tyler Nicholas Foundation.</div>'+branch);
 main.after(band);
 const hero=main.querySelector('.hero-content');
 if(hero)hero.insertAdjacentHTML('afterbegin','<div class="tnf-wish"><svg aria-hidden="true" viewBox="0 0 34 26" fill="#edd496"><path d="M12 0Q12 13 24 13Q12 13 12 26Q12 13 0 13Q12 13 12 0M28 0Q28 6 34 6Q28 6 28 12Q28 6 22 6"/></svg>Merry Christmas, Seychelles</div>');
})();
