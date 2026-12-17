import {NEWS_CATEGORIES,RESOURCE_TYPES,str,obj,lookup,secureURL,record,eventState,filterRecords} from './schema.js?v=1';
const DOMAIN='tyler-nicholas-foundation.online', API='https://agdrqqqxajuippcfzcza.supabase.co', KEY='sb_publishable_Urm-4JzpUyIOPCZUDeigFQ_jPyBj9mt';
const $=s=>document.querySelector(s),el=(t,text='',cls='')=>{const n=document.createElement(t);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
const text=v=>str(v).replace(/[\r\n]+/g,' ');
const validURL=v=>secureURL(v,location.href);
function anchor(label,url,cls='link'){const safe=validURL(url);if(!safe)return null;const a=el('a',label,cls);a.href=safe;if(new URL(safe).origin!==location.origin){a.target='_blank';a.rel='noopener noreferrer';}return a;}
function image(url,alt=''){const safe=validURL(url);if(!safe)return null;const img=el('img');img.src=safe;img.alt=alt;img.loading='lazy';img.referrerPolicy='no-referrer';img.addEventListener('error',()=>{const parent=img.parentElement;img.remove();parent?.classList.remove('has-media');},{once:true});return img;}
function addText(node,value){if(str(value))node.append(el('p',str(value)));}
function fmt(t,onlyDate=false){return new Intl.DateTimeFormat('en-GB',{timeZone:'Indian/Mahe',day:'numeric',month:'long',year:'numeric',...(onlyDate?{}:{hour:'2-digit',minute:'2-digit',hourCycle:'h23'})}).format(t);}
function dateRange(r){if(r.start===null)return'Date to be confirmed';let s=fmt(r.start,r.startDateOnly);if(r.end!==null&&r.end>r.start&&(!r.startDateOnly||fmt(r.start,true)!==fmt(r.end,true)))s+=' – '+fmt(r.end,r.endDateOnly);return s+(r.startDateOnly?'':' (Seychelles time)');}
function infoLine(node,label,value){if(str(value)){const p=el('p');p.append(el('strong',label+': '),document.createTextNode(value));node.append(p);}}
async function read(kind){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);
 try{
  let records=[];
  for(let offset=0;;offset+=100){
   const u=new URL(API+'/rest/v1/tnf_published_content');for(const [k,v] of Object.entries({select:'kind,slug,title,summary,body,published_at',language:'eq.en',kind:'eq.'+kind,order:'published_at.desc,slug.asc',limit:'100',offset:String(offset)}))u.searchParams.set(k,v);
   const r=await fetch(u,{headers:{apikey:KEY,Accept:'application/json'},credentials:'omit',cache:'no-store',signal:controller.signal});
   if(!r.ok)throw Error('HTTP '+r.status);const batch=await r.json();if(!Array.isArray(batch))throw Error('Unexpected content response');records.push(...batch);if(batch.length<100)break;
  }
  return records;
 }finally{clearTimeout(timer);}
}
const container=$('[data-feed]');
if(container){
 const mode=container.dataset.feed, search=container.querySelector('[data-search]'), filter=container.querySelector('[data-filter]'), list=container.querySelector('[data-feed-list]'), status=container.querySelector('[data-feed-status]'), retry=container.querySelector('[data-retry]'), dialog=$('#publication-dialog'), detailBody=$('[data-detail-body]'), share=$('[data-share]'), shareStatus=$('[data-share-status]');
 let rows=[],loading=false,loaded=false,lastFocus=null,visibleCount=20,openId='';
 const label=r=>r.kind==='article'?lookup(NEWS_CATEGORIES,r.category):r.kind==='event'?'Event':lookup(RESOURCE_TYPES,r.kind);
 const id=r=>r.kind+':'+r.slug;
 const canonical=r=>{const u=new URL(location.pathname.replace(/index\.html$/,''),'https://'+DOMAIN);u.searchParams.set('item',id(r));return u.href;};
 const currentLink=r=>{const u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('item',id(r));return u.href;};
 function actionLink(r){
  if(r.kind==='event'){
   const closed=eventState(r)==='past'||(r.registrationDeadline!==null&&Date.now()>r.registrationDeadline);
   return !closed&&r.registration?anchor('Registration information',r.registration,'complete-button'):null;
  }
  if(r.kind!=='article')return anchor('View document',r.document,'complete-button');
  return null;
 }
 function renderDetail(r,source=null,updateURL=true){
  lastFocus=source||document.activeElement;openId=id(r);$('[data-detail-kind]').textContent=label(r);$('#publication-title').textContent=r.title;detailBody.replaceChildren();share.replaceChildren();shareStatus.textContent='';
  if(r.kind==='event'){
   infoLine(detailBody,'Event date',dateRange(r));infoLine(detailBody,'Location',r.location);infoLine(detailBody,'Format',r.format);
   if(r.registrationDeadline!==null)infoLine(detailBody,'Registration deadline',fmt(r.registrationDeadline)+' (Seychelles time)');
   if(eventState(r)==='past')addText(detailBody,'This event has passed.');
   else if(r.registrationDeadline!==null&&Date.now()>r.registrationDeadline)addText(detailBody,'The advertised registration deadline has passed.');
   infoLine(detailBody,'Participation',r.registrationInfo);
  }else{if(r.published)infoLine(detailBody,'Published',fmt(r.published,true));infoLine(detailBody,'Author',r.author);infoLine(detailBody,'Document type',r.documentType);}
  const pic=image(r.media,r.alt);if(pic)detailBody.append(pic);addText(detailBody,r.summary);if(r.description!==r.summary)addText(detailBody,r.description);
  for(const s of r.sections){
   if(str(s.heading))detailBody.append(el('h3',s.heading));
   if(str(s.text)!==r.summary&&str(s.text)!==r.description)addText(detailBody,s.text);
   const media=obj(s.media);if(str(media.url)!==r.media){const img=image(media.url,media.alt);if(img)detailBody.append(img);}
   if(Array.isArray(s.items)){const ul=el('ul');for(const item of s.items){const v=typeof item==='string'?item:str(obj(item).title);if(v){const li=el('li',v);const a=typeof item==='object'?anchor('Open resource',item.link||item.url):null;if(a){li.append(document.createTextNode(' '),a);}ul.append(li);}}if(ul.childElementCount)detailBody.append(ul);}
   const a=anchor(str(s.link_label)||'Learn more',s.link);if(a)detailBody.append(a);
  }
  const action=actionLink(r);if(action)detailBody.append(action);
  const u=canonical(r),encoded=encodeURIComponent(u),title=encodeURIComponent(r.title);
  for(const [name,url] of [['Facebook','https://www.facebook.com/sharer/sharer.php?u='+encoded],['WhatsApp','https://wa.me/?text='+title+'%20'+encoded],['LinkedIn','https://www.linkedin.com/sharing/share-offsite/?url='+encoded]]){const a=anchor(name,url);if(a)share.append(a);}
  const email=el('a','Email');email.href='mailto:?subject='+title+'&body='+encoded;share.append(email);
  const copy=el('button','Copy link');copy.type='button';copy.onclick=async()=>{try{await navigator.clipboard.writeText(u);shareStatus.textContent='Link copied.';}catch{shareStatus.textContent='Copy this link: '+u;}};share.append(copy);
  if(navigator.share){const b=el('button','Share');b.type='button';b.onclick=async()=>{try{await navigator.share({title:r.title,url:u});}catch(e){if(e.name!=='AbortError')shareStatus.textContent='Unable to open sharing. Use Copy link instead.';}};share.append(b);}
  if(updateURL){try{history.replaceState(null,'',currentLink(r));}catch{}}
  if(!dialog.open)dialog.showModal();
 }
 dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();}});
 dialog.addEventListener('close',()=>{openId='';const u=new URL(location.href);u.searchParams.delete('item');try{history.replaceState(null,'',u);}catch{}if(lastFocus?.isConnected)lastFocus.focus();});
 function card(r){
  const item=el('article','','feed-entry'),pic=image(r.media,r.alt),copy=el('div'),meta=el('div','','record-meta'),actions=el('div','','feed-actions');
  if(pic){item.append(pic);item.classList.add('has-media');}
  meta.append(el('span',label(r)));if(r.kind==='event')meta.append(el('span',dateRange(r)));else if(r.published)meta.append(el('span',fmt(r.published,true)));
  const h=el('h3'),a=anchor(r.title,currentLink(r),'feed-title-link');a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();renderDetail(r,a);});h.append(a);copy.append(meta,h);
  // Keep the feed compact; the full text is available in its detail panel.
  const summary=r.summary;if(summary)copy.append(el('p',summary.length>320?summary.slice(0,317).trimEnd()+'…':summary));
  if(r.kind==='event'&&(r.location||r.format))copy.append(el('p',[r.location,r.format].filter(Boolean).join(' · '),'record-extra'));
  const d=anchor(r.kind==='article'?'Read article':'View details',currentLink(r),'link');d.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();renderDetail(r,d);});actions.append(d);const action=actionLink(r);if(action)actions.append(action);
  item.append(copy,actions);return item;
 }
 function render(){
  if(!loaded||loading)return;
  const results=filterRecords(rows,mode,search.value,filter.value);
  list.replaceChildren(...results.slice(0,visibleCount).map(card));
  status.textContent=results.length?results.length+' '+(results.length===1?'result':'results'):(rows.length?'No results match your selection.':mode==='news'?'No news has been published yet.':mode==='events'?'No events have been published yet.':'No resources have been published yet.');
  if(results.length>visibleCount){const more=el('button','Show more','simple-button');more.type='button';more.addEventListener('click',()=>{visibleCount+=20;render();});list.append(more);}
 }
 async function load(){
  loading=true;retry.hidden=true;status.textContent='Loading published content…';list.replaceChildren();
  try{
   const kinds=mode==='news'?['article']:mode==='events'?['event']:RESOURCE_TYPES.map(([k])=>k);
   const all=(await Promise.all(kinds.map(read))).flat();const seen=new Set();rows=all.map(record).filter(r=>{if(!r||seen.has(id(r)))return false;seen.add(id(r));return true;});
   loaded=true;loading=false;render();const requested=new URL(location.href).searchParams.get('item');
   if(requested){const r=rows.find(r=>id(r)===requested||r.slug===requested);if(r)renderDetail(r,null,false);else status.textContent='The requested listing is not currently published.';}
  }catch(err){loading=false;loaded=false;status.textContent='Published content could not be loaded. Please try again later.';retry.hidden=false;console.warn('TNF listings unavailable:',err.message);}
 }
 search.addEventListener('input',()=>{visibleCount=20;render();});filter.addEventListener('change',()=>{visibleCount=20;render();});retry.addEventListener('click',load);load();if(mode==='events')setInterval(()=>{if(!openId)render();},60000);
}
const faq=$('#faq-search');
if(faq){faq.addEventListener('input',()=>{const q=faq.value.trim().toLowerCase();let count=0;for(const g of document.querySelectorAll('[data-faq-group]')){let n=0;for(const f of g.querySelectorAll('details')){const match=f.textContent.toLowerCase().includes(q);f.hidden=!match;if(match){n++;count++;}}g.hidden=!n;}$('#faq-status').textContent=q?count+' matching '+(count===1?'question':'questions'):'';});}
const ds=$('#directory-search');if(ds){ds.addEventListener('input',()=>{const q=ds.value.trim().toLowerCase().replace(/\s+/g,' ');let count=0;for(const g of document.querySelectorAll('[data-directory-group]')){let n=0;for(const person of g.querySelectorAll('[data-directory-entry]')){const s=person.textContent.toLowerCase().replace(/\s+/g,' ');const match=s.includes(q)||s.replace(/\s+/g,'').includes(q.replace(/\s+/g,''));person.hidden=!match;if(match){n++;count++;}}g.hidden=!n;}$('#directory-status').textContent=q?count+' matching '+(count===1?'contact':'contacts'):'';});}
const form=$('#contact-form');
if(form){const allowed=new Set([...form.elements.recipient.options].map(o=>o.value));form.addEventListener('submit',ev=>{ev.preventDefault();if(!form.reportValidity())return;const v=Object.fromEntries(new FormData(form));if(!allowed.has(v.recipient))return;const subject=text(v.subject);const body=['Dear Foundation team,','','Name: '+text(v.name),'Email: '+text(v.email),...(str(v.phone)?['Phone: '+text(v.phone)]:[]),...(str(v.organisation)?['Organisation: '+text(v.organisation)]:[]),'','Message:',str(v.message)].join('\n');$('#contact-feedback').textContent='Your email draft is ready. Send it from your email application to complete your enquiry. Nothing has been submitted automatically.';location.href='mailto:'+v.recipient+'@'+DOMAIN+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);});form.querySelector('[type=submit]').disabled=false;}
