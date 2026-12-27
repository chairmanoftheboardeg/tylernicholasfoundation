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

;(()=>{const css=document.createElement('link');css.rel='stylesheet';css.href='/assets/tnf-season.css?v=10';document.head.append(css)})();
;(()=>{
const main=document.querySelector('main');if(!main||location.pathname.startsWith('/management'))return;
const initial={"english": "It is a privilege to personally welcome you to the Tyler Nicholas Foundation. At the heart of our mission is one unwavering belief: every young Seychellois deserves the opportunity to dream boldly, realise their potential, and shape the future of our nation.\n\nThrough purposeful initiatives, responsible leadership, and strong partnerships, my team and I are committed to empowering the next generation and uplifting our communities. This festive season, I wish everyone across the Republic of Seychelles a joyful Christmas filled with warmth, hope, and unity. Together, let’s build a brighter, stronger, and more inclusive Seychelles.", "french": "C’est un privilège de vous souhaiter personnellement la bienvenue à la Fondation Tyler Nicholas. Au cœur de notre mission se trouve une conviction inébranlable : chaque jeune Seychellois mérite de rêver grand, de réaliser son plein potentiel et de façonner l’avenir de notre nation.\n\nGrâce à des initiatives porteuses de sens, un leadership responsable et des partenariats solides, mon équipe et moi sommes engagés à autonomiser la prochaine génération et à faire grandir nos communautés. En cette période festive, je souhaite à toute la République des Seychelles un joyeux Noël rempli de chaleur, d’espoir et d’unité. Ensemble, bâtissons des Seychelles plus lumineuses, plus fortes et plus inclusives.", "theme": "christmas", "start": "2026-12-24", "end": "2026-12-26", "greeting": "Merry Christmas, Seychelles", "signer": "Mikel Marie", "office": "Director General for Public Relations and Communications", "dedication": "As we celebrate this beautiful season of Christmas, the Tyler Nicholas Foundation extends its warmest wishes to everyone across Seychelles. Christmas is a time to reflect on the importance of love, kindness, compassion and togetherness. It reminds us that even the smallest acts of generosity can make a meaningful difference in someone’s life.\n\nTo our young people, may this season inspire you to continue dreaming boldly, supporting one another and becoming positive forces for change within your communities. Remember that you do not have to wait until tomorrow to make a difference. Every act of kindness, every helping hand and every voice raised for a good cause contributes to a brighter future.\n\nAs a youth foundation, we believe that young people are not simply the leaders of tomorrow, but valuable contributors to the world we are building today.\n\nMay this Christmas bring peace to your homes, joy to your hearts and renewed hope for the year ahead.\n\nLet us continue spreading kindness, strengthening our communities and inspiring positive change.\n\nWith warmest wishes,", "icon": "man", "portrait": "", "portrait_alt": "Tyler Nicholas, Founder and Chairman"},home=document.querySelector('#chairman .chairman-copy'),make=(t,s='',c='')=>{const n=document.createElement(t);n.textContent=s;n.className=c;return n};
let settings=initial,lang='en',last='';
const para=(target,s)=>target.replaceChildren(...s.split(/\n\s*\n/).map(v=>make('p',v)));
const day=()=>new Date(Date.now()+14400000).toISOString().slice(0,10);
const ny27=(()=>{
 const defaults={enabled:'on',fireworks:'on',confetti:'on',countdown:'on',start:'2026-12-27',end:'2027-01-05',message:'',signer:'',office:''};
 const target=Date.parse('2027-01-01T00:00:00+04:00'),root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let cleanup=()=>{},timer=0,lastKey='',paused=false;
 try{paused=localStorage.getItem('tnf-ny27-pause')==='1'}catch{}
 const node=(tag,text='',cls='')=>make(tag,text,cls);
 const mark=n=>{n.dataset.ny27='';return n};
 const frozen=()=>paused||reduce.matches||root.classList.contains('still12');
 function decorate(zone){
  const art=mark(node('div','','ny-art27'));art.setAttribute('aria-hidden','true');
  for(let i=0;i<5;i++)art.append(node('i','','ny-burst27'));
  for(let i=0;i<4;i++)art.append(node('i','','ny-stream27'));
  for(let i=0;i<14;i++)art.append(node('i','', 'ny-spark27'));
  zone.prepend(art);
 }
 function garland(){
  const strand=node('div','','ny-garland27');strand.setAttribute('aria-hidden','true');
  for(let i=0;i<12;i++){const pendant=node('i','','ny-pendant27');strand.append(pendant)}
  return strand;
 }
 function makeClock(){
  const clock=node('div','','ny-clock27');clock.setAttribute('role','timer');clock.setAttribute('aria-live','off');clock.setAttribute('aria-label','Time until New Year in Seychelles');
  for(const unit of ['Days','Hours','Minutes','Seconds']){const item=node('div');item.append(node('strong','00'),node('span',unit));clock.append(item)}
  return clock;
 }
 function show(input){
  const d={...defaults};for(const k in d)if(typeof input?.[k]==='string')d[k]=input[k];
  const today=day(),past=Date.now()>=target,active=d.enabled!=='off'&&today>=d.start&&today<=d.end;
  const key=JSON.stringify([active,past,d]);
  if(key===lastKey&&(!active||document.querySelector('.ny-bar27')))return active;
  lastKey=key;cleanup();clearInterval(timer);
  document.querySelectorAll('[data-ny27]').forEach(n=>n.remove());
  document.querySelectorAll('.ny-page-head27').forEach(n=>n.classList.remove('ny-page-head27'));
  root.classList.toggle('ny27',active);root.classList.toggle('ny-paused27',frozen());
  root.classList.toggle('ny-confetti27',active&&d.confetti==='on');
  root.classList.toggle('ny-fireworks27',active&&d.fireworks==='on');
  root.classList.toggle('ny-midnight27',active&&past);
  if(!active)return false;
  if(!document.querySelector('link[href*="/assets/ny27.css"]')){const css=node('link');css.rel='stylesheet';css.href='/assets/ny27.css?v=2';document.head.append(css)}
  const hero=location.pathname.replace(/index\.html$/,'')==='/'?main.querySelector('.hero'):null,heroInner=hero?.querySelector('.hero-inner');
  const bar=mark(node('aside','','ny-bar27'+(heroInner?' ny-homebar27':' ny-innerbar27')));bar.setAttribute('aria-label','New Year celebration');
  decorate(bar);bar.append(garland());
  const row=node('div','','ny-barrow27');
  const go=node('a','','ny-brand27');go.href='/#new-year-2027';
  if(heroInner){go.append(node('span','✦','ny-brand-star27'),node('strong',past?'Happy New Year, Seychelles':'New Year 2027'))}
  else{go.append(node('strong','2027','ny-mini-year27'),node('span',past?'Happy New Year':'Countdown to the New Year','ny-mini-label27'))}
  row.append(go);
  const clocks=[];
  if(!heroInner&&!past&&d.countdown==='on'){const c=makeClock();clocks.push(c);row.append(c)}
  const motion=node('button','','ny-motion27');motion.type='button';
  const syncMotion=()=>{const still=frozen();root.classList.toggle('ny-paused27',still);motion.textContent=still?'Enable effects':'Pause effects';motion.setAttribute('aria-pressed',String(still));motion.disabled=reduce.matches||root.classList.contains('still12');if(motion.disabled)motion.textContent='Reduced motion'};
  motion.onclick=()=>{paused=!paused;try{localStorage.setItem('tnf-ny27-pause',paused?'1':'0')}catch{}syncMotion()};
  syncMotion();row.append(motion);bar.append(row);
  main.before(bar);
  // Decorative page headings without covering title text, navigation or controls.
  if(!heroInner){const heading=main.querySelector(':scope > .page-title, :scope > .press-head, :scope > header');if(heading){heading.classList.add('ny-page-head27');decorate(heading)}}
  if(heroInner){
   decorate(hero);
   const panel=mark(node('section','','ny-panel27'));panel.id='new-year-2027';panel.setAttribute('aria-label','New Year 2027');
   const crest=node('div','','ny-crest27');crest.setAttribute('aria-hidden','true');crest.append(node('i'),node('span','✦'),node('i'));
   panel.append(crest,node('p',past?'Happy New Year':'Countdown to the New Year','ny-label27'),node('div','2027','ny-year27'));
   if(!past&&d.countdown==='on'){const clock=makeClock();clocks.push(clock);panel.append(clock,node('p','Seychelles · UTC+4','ny-zone27'))}
   if(d.message.trim()){
    const letter=mark(node('section','','ny-letter27'));letter.id='new-year-message';const wrap=node('div','','wrap');
    wrap.append(node('h2','New Year message'));const body=node('div');para(body,d.message);wrap.append(body);
    if(d.signer.trim())wrap.append(node('strong',d.signer,'ny-sign27'));if(d.office.trim())wrap.append(node('p',d.office,'ny-office27'));
    letter.append(wrap);hero.after(letter);
    const link=node('a','Read the New Year message','ny-read27');link.href='#new-year-message';panel.append(link)
   }
   heroInner.append(panel);
  }
  // A second substantial celebration surface before the normal footer on every page.
  const footer=mark(node('div','','ny-footer27'));decorate(footer);footer.append(garland());
  const footerRow=node('div','','ny-footrow27'),markYear=node('strong','2027','ny-footer-year27');
  const footerLink=node('a',past?'Happy New Year':'New Year countdown','ny-footer-link27');footerLink.href='/#new-year-2027';
  footerRow.append(markYear,footerLink);footer.append(footerRow);main.after(footer);
  // Low-profile metallic separators carry the celebration into the page body.
  const sections=Array.from(main.children).filter(n=>n.tagName==='SECTION'&&!n.matches('.hero,.press-head,.ny-letter27,.search-band'));
  for(const section of sections.slice(1).filter((_,i)=>i%2===0)){
   const seam=mark(node('div','','ny-divider27'));seam.setAttribute('aria-hidden','true');seam.append(node('i'),node('b','✦'),node('i'));section.before(seam);
  }
  const jobs=[];
  if((d.fireworks==='on'||d.confetti==='on')&&!reduce.matches){jobs.push(animated(heroInner?hero:bar,d,past),animated(footer,d,past))}
  const prefObserver=new MutationObserver(()=>{if(root.classList.contains('ny-paused27')!==frozen()||motion.disabled!==(reduce.matches||root.classList.contains('still12')))syncMotion()});prefObserver.observe(root,{attributes:true,attributeFilter:['class']});reduce.addEventListener('change',syncMotion);
  cleanup=()=>{jobs.forEach(job=>job());prefObserver.disconnect();reduce.removeEventListener('change',syncMotion)};
  function tick(){
   if(day()!==today||(Date.now()>=target)!==past){lastKey='';render();return}
   if(clocks.length){const s=Math.max(0,Math.ceil((target-Date.now())/1000)),parts=[Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60];clocks.forEach(clock=>clock.querySelectorAll('strong').forEach((n,i)=>{const text=String(parts[i]).padStart(2,'0');if(n.textContent!==text)n.textContent=text}))}
  }
  tick();timer=setInterval(tick,1000);return true;
 }
 function animated(zone,d,past){
  const canvas=mark(node('canvas','','ny-canvas27'));canvas.setAttribute('aria-hidden','true');zone.prepend(canvas);
  const ctx=canvas.getContext('2d');if(!ctx)return ()=>{};
  let w=0,h=0,raf=0,view=false,particles=[],last=0,next=0,burst=0;
  const colours=['#fff4c4','#efcd80','#a8d763','#fffdf4','#d4a64e'];
  function size(){const r=zone.getBoundingClientRect(),dpi=Math.min(1.5,devicePixelRatio||1);w=r.width;h=r.height;canvas.width=Math.max(1,Math.round(w*dpi));canvas.height=Math.max(1,Math.round(h*dpi));ctx.setTransform(dpi,0,0,dpi,0,0);particles=[]}
  function launch(confetti=false){
   const left=burst%2===0,x=w*(left?.12+Math.random()*.15:.73+Math.random()*.15),y=h*(.23+Math.random()*.34),n=confetti?30:54,scale=Math.max(.5,Math.min(1.2,h/260));
   for(let i=0;i<n;i++){const a=Math.PI*2*i/n+Math.random()*.16,s=(confetti?35+Math.random()*75:45+Math.random()*94)*scale;
    particles.push({x:confetti?Math.random()*w:x,y:confetti?-6:y,vx:Math.cos(a)*s,vy:confetti?20+Math.random()*40:Math.sin(a)*s,life:0,max:confetti?5:1.5+Math.random()*.8,color:colours[i%colours.length],confetti,r:confetti?2+Math.random()*3:1+Math.random()*1.4,rot:a})}
   if(particles.length>230)particles.splice(0,particles.length-230);
  }
  const sleeping=()=>frozen()||document.hidden||!view||!w||!h;
  function run(t){raf=0;if(sleeping()){ctx.clearRect(0,0,w,h);particles=[];last=0;next=0;return}
   if(last&&t-last<30){raf=requestAnimationFrame(run);return}const dt=Math.min(.07,last?(t-last)/1000:0);last=t;ctx.clearRect(0,0,w,h);
   if(t>=next){if(d.fireworks==='on')launch();if(d.confetti==='on')launch(true);burst++;next=t+(past&&burst<5?2300:5300)}
   for(const p of particles){p.life+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*(p.confetti?9:35);p.rot+=dt;
    ctx.globalAlpha=Math.max(0,Math.min(1,(1-p.life/p.max)*1.15));ctx.fillStyle=p.color;
    if(p.confetti){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillRect(-p.r,-p.r/2,p.r*2,p.r);ctx.restore()}else{ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()}
   }particles=particles.filter(p=>p.life<p.max&&p.y<h+10);ctx.globalAlpha=1;raf=requestAnimationFrame(run);
  }
  function refresh(){if(sleeping()){cancelAnimationFrame(raf);raf=0;ctx.clearRect(0,0,w,h);particles=[];last=0;next=0}else if(!raf)raf=requestAnimationFrame(run)}
  const io=new IntersectionObserver(entries=>{view=entries[0].isIntersecting;refresh()});io.observe(zone);
  const ro=new ResizeObserver(()=>{size();refresh()});ro.observe(zone);size();
  const observer=new MutationObserver(refresh);observer.observe(root,{attributes:true,attributeFilter:['class']});document.addEventListener('visibilitychange',refresh);reduce.addEventListener('change',refresh);
  return ()=>{cancelAnimationFrame(raf);io.disconnect();ro.disconnect();observer.disconnect();document.removeEventListener('visibilitychange',refresh);reduce.removeEventListener('change',refresh)};
 }
 return {show};
})();

function render(){
 const d=settings,today=day(),active=['christmas','valentine','event'].includes(d.theme)&&today>=d.start&&today<=d.end,christmas=active&&d.theme==='christmas';
 last=today;
 document.documentElement.classList.toggle('noel14',christmas);
 if(christmas&&!document.getElementById('noel-style14')){
 const css=document.createElement('link');css.id='noel-style14';css.rel='stylesheet';css.href='/assets/noel.css';document.head.append(css)
 }
 document.querySelectorAll('[data-tidings]').forEach(n=>n.remove());
 const mark=n=>{n.dataset.tidings='';return n};
 if(home){
 const root=home.querySelector('.prose'),h=home.querySelector('h2'),photo=document.querySelector('#chairman .portrait');
 if(/^https:\/\//i.test(d.portrait)&&photo.src!==d.portrait){
 const previous=photo.src,alt=photo.alt;photo.onerror=()=>{photo.onerror=null;photo.src=previous;photo.alt=alt};photo.src=d.portrait;photo.alt=d.portrait_alt
 }
 const buttons=mark(make('div','','languages10'));buttons.setAttribute('role','group');buttons.setAttribute('aria-label','Welcome language');
 function welcome(){
 const fr=lang==='fr';let message=fr?d.french:d.english;

 h.lang=root.lang=lang;h.textContent=fr?'Message du fondateur et président du Conseil':'Message from the Founder & Chairman of the Board';para(root,message);
 for(const b of buttons.children)b.setAttribute('aria-pressed',b.lang===lang?'true':'false')
 }
 for(const [k,v] of [['en','English'],['fr','Français']]){const b=make('button',v);b.type='button';b.lang=k;b.onclick=()=>{lang=k;welcome()};buttons.append(b)}
 root.before(buttons);welcome()
 }
 if(ny27.show(d.newyear27)){document.documentElement.classList.remove('noel14');return;}
 if(!active)return;
 const band=mark(make('div','','greeting10'));band.id='tnf-season';
 const light=()=>{
 const n=make('div','','strand10');n.setAttribute('aria-hidden','true');
 for(let i=0;i<27;i++){const bulb=make('i');bulb.style.top=(6+12*Math.sin(i*Math.PI/13)**2)+'px';n.append(bulb)}
 return n};
 const line=make('strong',d.greeting);band.append(line,make('span','Tyler Nicholas Foundation'));if(christmas)band.prepend(light());if(christmas&&!home){const link=make('a','Read Mikel Marie’s Christmas message');link.href='/#celebration';band.append(link)}main.after(band);
 if(!home)return;
 const hero=main.querySelector('.hero-content'),wish=mark(make('a',d.greeting+'   ↓','wish10'));wish.href='#celebration';hero?.prepend(wish);
 const section=mark(make('section','','special10 '+d.theme));section.id='celebration';section.setAttribute('aria-labelledby','greeting-title');
 const layout=make('div','','wrap inner10'),art=make('div','','art10'),msg=make('div','','letter10');
 const heading=make('h2',d.greeting);heading.id='greeting-title';
 art.append(make('div','Tyler Nicholas Foundation','tag10'),heading);
 if(christmas){const tree=make('img');tree.src='/assets/tnf-fir.svg';tree.alt='';tree.width=380;tree.height=395;art.append(tree);section.append(light())}
 else art.append(make('div',d.theme==='valentine'?'♡':'✦','sigil10'));
 const prose=make('div');para(prose,d.dedication);msg.append(prose);
 if(d.signer){
 const signature=make('div','','sender10'),person=make('div');
 if(['man','woman'].includes(d.icon)){const face=make('img');face.src='/assets/tnf-about/profile-'+d.icon+'.webp';face.alt='';face.width=64;face.height=64;face.onerror=()=>face.remove();signature.append(face)}
 person.append(make('strong',d.signer),make('span',d.office),make('span','Tyler Nicholas Foundation'));signature.append(person);msg.append(signature)
 }
 layout.append(art,msg);section.append(layout);main.querySelector('.hero').after(section);
 if(location.hash==='#celebration')section.scrollIntoView()
}
render();
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&day()!==last)render()});
setInterval(()=>{if(day()!==last)render()},60000);
const endpoint=new URL('https://agdrqqqxajuippcfzcza.supabase.co/rest/v1/tnf_published_content');
endpoint.search=new URLSearchParams({kind:'eq.section',language:'eq.en',slug:'in.(chairman,chairman-s-message,chairmans-message,message-from-the-founder-chairman)',select:'body',order:'published_at.desc',limit:'1'});
fetch(endpoint,{headers:{apikey:'sb_publishable_Urm-4JzpUyIOPCZUDeigFQ_jPyBj9mt'},credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(6000)}).then(r=>r.ok?r.json():[]).then(rows=>{
 const config=rows[0]?.body?.welcome10;if(!config)return;
 const incoming=Object.fromEntries(Object.entries(initial).map(([k,v])=>[k,typeof config[k]==='string'?config[k]:v]));incoming.newyear27=config.newyear27;if(JSON.stringify(incoming)!==JSON.stringify(settings)){settings=incoming;render()}
}).catch(()=>{});
})();

;(()=>{
 const root=document.documentElement,key='tnf.access.v1',options=[['large','Larger text'],['contrast','Stronger contrast'],['still','Reduce motion']];
 const style=document.createElement('style');
 style.textContent=`
 .reading12{width:min(92%,1100px);margin:24px auto;color:#28471c;font:600 15px/1.6 "Plus Jakarta Sans",sans-serif}
 .reading12 summary{cursor:pointer;width:fit-content;padding:10px 0}
 .reading12 label{display:inline-flex;gap:8px;align-items:center;margin:8px 24px 8px 0}
 .reading12 input{accent-color:#416d25;width:19px;height:19px}
 html.large12 main :is(p,li,button,label,input,select,textarea,blockquote){font-size:max(19px,1.18rem)!important;line-height:1.65!important;overflow-wrap:anywhere}
 html.contrast12 main :is(p,li,h1,h2,h3,h4,label,blockquote){background-color:white!important;color:#111!important;opacity:1!important}
 html.contrast12 main a:not(:has(img)){color:#183e08!important;background-color:white!important;text-decoration:underline!important}
 html.still12,html.still12 *{scroll-behavior:auto!important;animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important}
 html.still12 .loader{display:none!important}
 `;document.head.append(style);
 const slot=document.querySelector('[data-tnf-component="footer"]');if(!slot)return;
 const panel=document.createElement('details');panel.className='reading12';panel.innerHTML='<summary>Reading preferences</summary>';slot.before(panel);
 let prefs={};try{prefs=JSON.parse(localStorage.getItem(key))||{}}catch{}
 for(const [id,title] of options){
  const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.checked=prefs[id]===true;
  const apply=()=>root.classList.toggle(id+'12',input.checked);apply();
  input.onchange=()=>{apply();prefs[id]=input.checked;try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}};
  label.append(input,title);panel.append(label)
 }
})();
