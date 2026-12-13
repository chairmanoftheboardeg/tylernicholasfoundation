'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const api = 'https://agdrqqqxajuippcfzcza.supabase.co';
  const key = 'sb_publishable_Urm-4JzpUyIOPCZUDeigFQ_jPyBj9mt';
  const el = (tag, text, cls) => { const node=document.createElement(tag); if(text!==undefined) node.textContent=String(text); if(cls) node.className=cls; return node; };
  const str = x => typeof x==='string'?x.trim():'';
  const body = r => r && r.body && typeof r.body==='object' && !Array.isArray(r.body)?r.body:{};
  const validURL = (value, media=false) => {
    if(!str(value)) return null;
    try { const u=new URL(value,location.href); if(u.username||u.password) return null;
      if(u.origin===location.origin && ['http:','https:'].includes(u.protocol)) return u.href;
      if(u.protocol!=='https:') return null;
      if(media && !(u.origin===api && /^\/storage\/v1\/object\/public\/(website-media|website-videos|programme-media|board-photos|public-documents)\//.test(u.pathname))) return null;
      return u.href;
    } catch {return null;}
  };
  const link = (label,url,cls) => {const a=el('a',label,cls);a.href=validURL(url)||'/';return a;};
  const image = (url,alt) => {const safe=validURL(url,true);if(!safe)return null;const i=el('img');i.src=safe;i.alt=str(alt);i.loading='lazy';return i;};
  const addText=(node,text)=>{for(const p of str(text).split(/\n\s*\n|\n/).filter(Boolean))node.append(el('p',p));};
  $('year').textContent=new Intl.DateTimeFormat('en',{year:'numeric',timeZone:'Indian/Mahe'}).format(new Date());
  const menu=$('menu-toggle'), nav=$('main-nav');
  const toggles=[...document.querySelectorAll('.submenu-toggle')];
  function toggleSub(btn,open){btn.setAttribute('aria-expanded',String(open));$(btn.getAttribute('aria-controls')).hidden=!open;}
  function closeSubs(except){toggles.forEach(btn=>{if(btn!==except)toggleSub(btn,false);});}
  function toggleMenu(open){menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);if(!open)closeSubs();}
  menu.addEventListener('click',()=>toggleMenu(menu.getAttribute('aria-expanded')!=='true'));
  toggles.forEach(btn=>btn.addEventListener('click',()=>{const open=btn.getAttribute('aria-expanded')!=='true';closeSubs(btn);toggleSub(btn,open);}));
  document.addEventListener('click',e=>{if(!e.target.closest('.header'))toggleMenu(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){const open=toggles.find(b=>b.getAttribute('aria-expanded')==='true');if(open){toggleSub(open,false);open.focus();}else if(menu.getAttribute('aria-expanded')==='true'){toggleMenu(false);menu.focus();}}});
  nav.addEventListener('click',e=>{if(e.target.closest('a'))toggleMenu(false);});
  matchMedia('(min-width:1251px)').addEventListener('change',()=>toggleMenu(false));
  // Pointer hover on desktop, explicit buttons for touch and keyboard.
  const hover=matchMedia('(min-width:1251px) and (hover:hover) and (pointer:fine)');
  toggles.forEach(btn=>{const item=btn.closest('.nav-item');item.addEventListener('pointerenter',e=>{if(hover.matches&&e.pointerType==='mouse'){closeSubs(btn);toggleSub(btn,true);}});item.addEventListener('pointerleave',e=>{if(hover.matches&&e.pointerType==='mouse'&&!item.contains(document.activeElement))toggleSub(btn,false);});});
  nav.addEventListener('focusout',e=>{if(!nav.contains(e.relatedTarget)&&menu.getAttribute('aria-expanded')!=='true')closeSubs();});
  // Convenience gate only. The actual portal must still authenticate every user.
  const gate=$('portal-dialog'), form=$('portal-form'), pass=$('portal-password'), error=$('portal-error'), unlocked=$('portal-unlocked');
  let gateTrigger=null;
  function resetGate(){pass.value='';error.hidden=true;pass.removeAttribute('aria-invalid');form.hidden=false;unlocked.hidden=true;}
  document.querySelectorAll('.portal-gate').forEach(btn=>btn.addEventListener('click',()=>{gateTrigger=btn;resetGate();gate.showModal();pass.focus();}));
  $('portal-close').addEventListener('click',()=>gate.close());
  gate.addEventListener('close',()=>{resetGate();if(gateTrigger?.getClientRects().length)gateTrigger.focus();else if(menu.getClientRects().length)menu.focus();});
  form.addEventListener('submit',e=>{e.preventDefault();if(pass.value==='tnfmanagement2026'){pass.value='';error.hidden=true;form.hidden=true;unlocked.hidden=false;unlocked.querySelector('a').focus();}else{pass.value='';error.hidden=false;pass.setAttribute('aria-invalid','true');pass.focus();}});
  pass.addEventListener('input',()=>{error.hidden=true;pass.removeAttribute('aria-invalid');});
  const topButton=$('back-top');
  function scrollState(){topButton.hidden=window.scrollY<700||$('site').hidden;}
  window.addEventListener('scroll',scrollState,{passive:true});scrollState();
  topButton.addEventListener('click',()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
  // Content remains visible even if JavaScript or the observer fails.
  if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('arrive');observer.unobserve(entry.target);}},{threshold:.12});document.querySelectorAll('.intro-grid,.mission>div,.chairman-grid>figure,.chairman-copy,.programme,.opportunity-grid>a,.news-grid>div,.involved-grid,.social-card').forEach(n=>observer.observe(n));}
  const message=document.querySelector('.chairman-copy .prose');
  function messageScroll(){if(message.scrollHeight>message.clientHeight+2){message.tabIndex=0;message.setAttribute('aria-label','Chairman’s message, scroll to read more');}else{message.removeAttribute('tabindex');message.removeAttribute('aria-label');}}
  if('ResizeObserver' in window)new ResizeObserver(messageScroll).observe(message);
  if('MutationObserver' in window)new MutationObserver(messageScroll).observe(message,{childList:true,subtree:true});
  const video=$('hero-video'), videoButton=$('video-toggle'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function updateVideo(){videoButton.textContent=video.paused?'Play':'Pause';videoButton.setAttribute('aria-label',video.paused?'Play introduction video':'Pause introduction video');}
  video.muted=true;video.defaultMuted=true;videoButton.hidden=false;updateVideo();
  video.addEventListener('play',updateVideo);video.addEventListener('pause',updateVideo);video.addEventListener('error',()=>{videoButton.hidden=true;video.removeAttribute('src');});
  const play=()=>video.play().catch(()=>updateVideo());
  videoButton.addEventListener('click',()=>video.paused?play():video.pause());
  if(!reduce.matches)play();
  reduce.addEventListener('change',e=>{if(e.matches)video.pause();});
  async function read(table,query){const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),6500);try{const url=new URL(`${api}/rest/v1/${table}`);for(const [k,v] of Object.entries(query))url.searchParams.set(k,v);const res=await fetch(url,{headers:{apikey:key,Accept:'application/json'},signal:controller.signal,credentials:'omit'});if(!res.ok)throw Error(`${table}: HTTP ${res.status}`);const data=await res.json();if(!Array.isArray(data))throw Error('Unexpected API response');return data;}finally{clearTimeout(timer);}}
  const now=()=>Date.now();
  const dateValue=x=>str(x)&&Number.isFinite(Date.parse(x))?Date.parse(x):null;
  const fmt=x=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'Indian/Mahe'}).format(new Date(x));
  const current=(r)=>{const b=body(r),d=dateValue(b.closes_at||b.deadline||b.ends_at);return d===null||d>=now();};
  const summary=r=>str(r.summary)||str(body(r).description)||str(body(r).text)||'';
  const media=r=>body(r).image_url||body(r).logo_url||body(r).media?.url||(Array.isArray(body(r).sections)?body(r).sections.find(s=>s?.media?.url)?.media?.url:null);
  const recordDialog=$('record-dialog');$('record-close').addEventListener('click',()=>recordDialog.close());
  function openRecord(r){const b=body(r),box=$('record-body');$('record-title').textContent=r.title;box.replaceChildren();const pic=image(media(r),b.alt||'');if(pic)box.append(pic);addText(box,summary(r));for(const field of ['starts_at','start_date','deadline','closes_at','location','eligibility','department','employment_type']){const v=str(b[field]);if(v)box.append(el('p',field.replaceAll('_',' ')+': '+v));}if(Array.isArray(b.sections))for(const sec of b.sections){if(!sec||typeof sec!=='object')continue;if(str(sec.heading))box.append(el('h3',sec.heading));addText(box,sec.text);const img=image(sec.media?.url,sec.media?.alt);if(img)box.append(img);if(validURL(sec.link)&&str(sec.link_label))box.append(link(sec.link_label,sec.link,'arrow-link'));}const url=validURL(b.url||b.link);if(url)box.append(link('Visit official page ↗',url,'arrow-link'));recordDialog.showModal();}
  function recordButton(r){const btn=el('button',r.title,'record-link');btn.type='button';btn.addEventListener('click',()=>openRecord(r));return btn;}
  function feed(r,kind){const b=body(r),article=el('article',undefined,'feed-item'),pic=image(media(r),b.alt||'');if(pic)article.append(pic);const date=kind==='event'?dateValue(b.starts_at||b.start_date||b.date):kind==='article'?dateValue(r.published_at):dateValue(b.closes_at||b.deadline);if(date!==null){const t=el('time',(kind==='opportunity'||kind==='career'?'Deadline: ':'')+fmt(date));t.dateTime=new Date(date).toISOString();article.append(t);}const h=el('h3');h.append(recordButton(r));article.append(h);if(summary(r))article.append(el('p',summary(r)));if(kind==='opportunity'&&str(b.eligibility))article.append(el('p','Eligibility: '+b.eligibility));if(kind==='career'){const m=[b.department,b.employment_type].filter(x=>str(x)).join(' · ');if(m)article.append(el('p',m,'meta'));}return article;}
  const isCareer=r=>['career','job','vacancy','employment'].includes(str(body(r).category||body(r).type).toLowerCase());
  function renderFeed(id,rows,kind){if(!rows.length)return;const box=$(id);box.replaceChildren(...rows.slice(0,3).map(r=>feed(r,kind)));box.hidden=false;}
  const aliases={'introduction':'introduction','introducing-the-foundation':'introduction','chairman':'chairman','chairman-s-message':'chairman','chairmans-message':'chairman','message-from-the-founder-chairman':'chairman','pillars':'pillars','our-pillars':'pillars','our-programmes':'programmes','programmes':'programmes','flagship-programmes':'programmes','opportunities':'opportunities','opportunity-hub':'opportunities','news-events':'news-events','get-involved':'get-involved'};
  const slugify=x=>str(x).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  function overrideSection(id,s){const h=document.querySelector(`[data-heading="${id}"]`),c=document.querySelector(`[data-copy="${id}"]`);if(h&&str(s.heading))h.textContent=s.heading;if(c&&str(s.text)){const existing=c.querySelector('a');c.replaceChildren();addText(c,s.text);if(existing)c.append(existing);}}
  function custom(s){if(!str(s.heading)&&!str(s.text)&&!s.media?.url&&!Array.isArray(s.items))return;const block=el('section',undefined,'section custom-block'),wrap=el('div',undefined,'wrap');if(str(s.heading))wrap.append(el('h2',s.heading));addText(wrap,s.text);const pic=image(s.media?.url,s.media?.alt);if(pic)wrap.append(pic);if(Array.isArray(s.items)){const ul=el('ul');for(const item of s.items.slice(0,20)){const title=typeof item==='string'?item:str(item?.title);if(title)ul.append(el('li',title));}wrap.append(ul);}if(validURL(s.link)&&str(s.link_label))wrap.append(link(s.link_label,s.link,'arrow-link'));block.append(wrap);$('custom-sections').append(block);}
  function applyHome(rows){const home=rows.find(r=>r.kind==='page'&&r.slug==='home');const sections=Array.isArray(body(home).sections)?body(home).sections:[];for(const s of sections){if(!s||typeof s!=='object')continue;const id=aliases[slugify(s.key||s.slug||s.id)]||aliases[slugify(s.heading)];if(id)overrideSection(id,s);else if(s.type!=='hero'&&!['latest-news','upcoming-events'].includes(slugify(s.heading)))custom(s);}for(const r of rows.filter(r=>r.kind==='section')){const id=aliases[r.slug];if(id)overrideSection(id,{heading:r.title,text:summary(r)});}
    const pillarRecord=rows.find(r=>r.kind==='section'&&['pillars','our-pillars','five-pillars'].includes(r.slug));const pb=body(pillarRecord);const homePillar=sections.find(s=>s&&aliases[slugify(s.key||s.slug||s.heading)]==='pillars');const list=pb.items||pb.pillars||pb.sections||homePillar?.items;const items=Array.isArray(list)?list.map(x=>typeof x==='string'?{title:x}:x).filter(x=>x&&str(x.title||x.heading)):[];if(items.length===5){const box=$('pillar-list');box.replaceChildren(...items.map((p,i)=>{const row=el('article',undefined,'pillar-row');row.append(el('span',String(i+1).padStart(2,'0')),el('h3',p.title||p.heading),el('p',str(p.description||p.text||p.summary)));return row;}));box.hidden=false;}
  }
  function applyRows(rows){rows=rows.filter(r=>r&&typeof r==='object'&&str(r.title)&&str(r.slug));applyHome(rows);
    const programmeAliases={'foodshare-seychelles':['foodshare','food-share-seychelles','foodshare-seychelles'],'seychelles-national-model-united-nations':['snmun','seychelles-national-model-united-nations'],'project-pulse':['pulse','project-pulse']};
    document.querySelectorAll('[data-programme]').forEach(node=>{const r=rows.find(r=>['programme','project'].includes(r.kind)&&programmeAliases[node.dataset.programme].includes(r.slug));if(!r)return;const b=body(r);node.querySelector('h3').textContent=r.title;if(summary(r))node.querySelector('.programme-copy p').textContent=summary(r);if(str(b.status))node.querySelector('.status').textContent=b.status;const pic=image(media(r),r.title+' logo');if(pic)node.querySelector('.programme-art').replaceChildren(pic);if(validURL(b.url||b.link))node.querySelector('.arrow-link').href=validURL(b.url||b.link);else {const a=node.querySelector('.arrow-link');a.addEventListener('click',e=>{e.preventDefault();openRecord(r);});}});
    const opportunities=rows.filter(r=>r.kind==='opportunity'&&current(r));const jobs=opportunities.filter(isCareer),general=opportunities.filter(r=>!isCareer(r));if(general.length){renderFeed('opportunity-list',general,'opportunity');$('opportunity-empty').hidden=true;}if(jobs.length){renderFeed('career-list',jobs,'career');$('careers').hidden=false;}
    renderFeed('news-list',rows.filter(r=>r.kind==='article'),'article');const events=rows.filter(r=>r.kind==='event'&&dateValue(body(r).starts_at||body(r).start_date||body(r).date)!==null&&(dateValue(body(r).ends_at)||dateValue(body(r).starts_at||body(r).start_date||body(r).date))>=now()).sort((a,b)=>dateValue(body(a).starts_at||body(a).start_date||body(a).date)-dateValue(body(b).starts_at||body(b).start_date||body(b).date));renderFeed('event-list',events,'event');
    const stats=rows.filter(r=>r.kind==='impact_statistic'&&(typeof body(r).value==='number'||str(body(r).value)));if(stats.length){$('impact-list').replaceChildren(...stats.slice(0,8).map(r=>{const d=el('div',undefined,'stat');d.append(el('strong',body(r).value),el('span',r.title));return d;}));$('impact').hidden=false;}
    const partners=rows.filter(r=>r.kind==='partner');if(partners.length){$('partner-list').replaceChildren(...partners.slice(0,12).map(r=>{const b=body(r),url=validURL(b.url||b.website),d=url?link('',url):el('div'),pic=image(media(r),r.title);if(pic)d.append(pic);d.append(el('span',r.title));return d;}));$('partners').hidden=false;}
    const ann=rows.find(r=>r.kind==='announcement'&&current(r)&&(dateValue(body(r).starts_at)===null||dateValue(body(r).starts_at)<=now()));if(ann){$('announcement-text').textContent=summary(ann)||ann.title;const u=validURL(body(ann).url||body(ann).link);if(u){$('announcement-link').href=u;$('announcement-link').hidden=false;}$('announcement').hidden=false;}
  }
  // Read only the public publication snapshot; no session, privileged key, or writes.
  // Fetch fixed identities independently of the news feed so older homepage records are not displaced.
  const columns='kind,slug,title,summary,body,published_at';
  const requests=[read('tnf_maintenance',{select:'enabled,messages',id:'eq.true',limit:'1'}),read('tnf_published_content',{select:columns,language:'eq.en',kind:'in.(page,section,programme,project)',order:'published_at.desc',limit:'200'}),...['announcement','article','event','opportunity','impact_statistic','partner'].map(kind=>read('tnf_published_content',{select:columns,language:'eq.en',kind:`eq.${kind}`,order:'published_at.desc',limit:'100'}))];
  Promise.allSettled(requests).then(results=>{const m=results[0];if(m.status==='fulfilled'&&m.value[0]?.enabled===true){video.pause();$('site').hidden=true;$('maintenance').hidden=false;scrollState();const msg=m.value[0].messages?.en;if(str(msg))$('maintenance-message').textContent=msg;return;}const rows=results.slice(1).flatMap(r=>r.status==='fulfilled'?r.value:[]);try{applyRows(rows);}catch(err){console.warn('TNF public content rendering:',err.message);}if(results.some(r=>r.status==='rejected'))console.warn('TNF public API unavailable for one or more feeds; approved static homepage remains available.');});
})();
