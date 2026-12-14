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
  async function load(slot){
    const name=slot.dataset.tnfComponent;if(!['navbar','footer'].includes(name))return;
    const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),4500);
    try{const res=await fetch('/components/'+name+'.html',{cache:'no-cache',signal:controller.signal,credentials:'same-origin'});if(!res.ok)throw Error('HTTP '+res.status);const doc=new DOMParser().parseFromString(await res.text(),'text/html');const fragment=doc.querySelector(name==='navbar'?'.tnf-header':'.tnf-footer');if(!fragment)throw Error('Missing component');slot.replaceChildren(fragment);if(name==='navbar')initNav(slot);else slot.querySelectorAll('[data-tnf-year]').forEach(el=>el.textContent=new Intl.DateTimeFormat('en',{year:'numeric',timeZone:'Indian/Mahe'}).format(new Date()));}catch(err){console.warn('TNF component fallback:',name,err.message);}finally{clearTimeout(timer);}
  }
  document.querySelectorAll('[data-tnf-component]').forEach(load);
})();
