import {NEWS_CATEGORIES,RESOURCE_TYPES,str,obj,lookup,secureURL,record,eventState,filterRecords} from './tnf-completion/schema.js?v=1';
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
const main=$('main'),feed=$('[data-feed]'),mode=feed?.dataset.feed||'programs',kind=({news:'article',events:'event',programs:'programme'})[mode];
const selected=new URLSearchParams(location.search).get('item'),base='/'+mode+'/',dest=r=>base+'?item='+encodeURIComponent(r.kind+':'+r.slug);
const names={news:'News',events:'Events',programs:'Programmes'},badge=r=>r.kind==='article'?lookup(NEWS_CATEGORIES,r.category):r.kind==='event'?'Event':'Programme';
function parse(row){
 const b=obj(row.body),r=record(row.kind==='programme'?{...row,kind:'article'}:row);
 if(!r)return null;
 const media=r.sections.find(s=>s.type!=='video'&&str(obj(s.media).url));
 return {...r,kind:row.kind,b,logo:str(b.logo_url),media:str(b.image_url)||str(obj(b.media).url)||str(obj(media?.media).url)}
}
function cover(r){
 const box=el('div','','story-art'),src=r.media||r.logo;
 const fallback=()=>{box.classList.add('monogram');box.replaceChildren(image('/assets/tnf-home/mark.png',''))};
 const pic=image(src,r.alt);if(!pic)fallback();else{if(!r.media)box.classList.add('monogram');pic.addEventListener('error',fallback);box.append(pic)}
 return box
}
function meta(r){
 return [badge(r),kind==='event'?dateRange(r):kind==='article'&&r.published?fmt(r.published,true):str(r.b.status)].filter(Boolean).join('   ·   ')
}
function row(r){
 const a=anchor('',dest(r),'story-row'),copy=el('div');
 copy.append(el('div',meta(r),'eyebrow'),el('h2',r.title));
 if(r.summary)copy.append(el('p',r.summary));
 if(kind==='event'&&r.location)copy.append(el('strong',r.location));
 copy.append(el('span',({news:'Read story',events:'View event',programs:'Explore programme'})[mode]+'   →','story-more'));
 a.append(cover(r),copy);return a
}
function paragraphs(box,v){
 for(const part of str(v).split(/\n\s*\n/))if(part.trim())box.append(el('p',part.trim()))
}
function detail(r,rows){
 document.title=r.title+' | Tyler Nicholas Foundation';
 const article=el('article','','story-page'),back=anchor('←   All '+names[mode].toLowerCase(),base+(mode==='programs'?'#additional-programmes':''),'story-back');
 const head=el('header','','story-lead'),title=el('h1',r.title),summary=el('p',r.summary,'story-intro');
 head.append(el('div',meta(r),'eyebrow'),title);
 if(r.summary)head.append(summary);
 const by=el('div','','story-by'),mark=image(r.logo||'/assets/tnf-home/mark.png','');
 if(mark){if(r.logo)mark.addEventListener('error',()=>by.prepend(image('/assets/tnf-home/mark.png','')));by.append(mark)}
 by.append(el('strong',r.author||'Tyler Nicholas Foundation'));
 if(kind==='article'){
 const words=[r.summary,r.description,...r.sections.map(s=>s.text)].join(' ').trim().split(/\s+/).length;
 by.append(el('span',Math.max(1,Math.ceil(words/220))+' min read'))
 }
 head.append(by);
 const banner=el('div','','story-banner');banner.append(head,cover(r));
 article.append(back,banner);
 const body=el('div','','story-content');
 if(kind==='event'){
 const details=el('section','','story-info');details.append(el('h2','Event details'));
 for(const [k,v] of [['When',dateRange(r)],['Where',r.location],['Format',r.format],['Participation',r.registrationInfo],['Registration deadline',r.registrationDeadline?fmt(r.registrationDeadline)+' SCT':'']])infoLine(details,k,v);
 const closed=eventState(r)==='past'||(r.registrationDeadline&&Date.now()>r.registrationDeadline);
 if(closed)details.append(el('p',eventState(r)==='past'?'This event has ended.':'Registration has closed.'));
 else details.append(anchor('View registration','/apply/?kind=event&slug='+encodeURIComponent(r.slug),'story-action'));
 const ext=anchor('Official event information ↗',r.registration);if(ext)details.append(ext);
 if(r.start!==null&&eventState(r)!=='past')details.append(calendarLink(r));body.append(details)
 }
 if(r.description!==r.summary)paragraphs(body,r.description);
 for(const s of r.sections){
 if(str(s.heading)&&str(s.heading)!==r.title)body.append(el('h2',s.heading));
 if(![r.summary,r.description].includes(str(s.text)))paragraphs(body,s.text);
 const media=obj(s.media),url=validURL(media.url);
 if(url&&s.type==='video'){const v=el('video');v.controls=true;v.preload='metadata';v.src=url;body.append(v,anchor('Open video ↗',url))}
 else if(url&&media.url!==r.media)body.append(image(url,media.alt));
 if(Array.isArray(s.items)){
 const ul=el('ul');for(const entry of s.items){const it=obj(entry),name=str(entry)||str(it.title)||str(it.label),li=el('li'),link=anchor(name||'Learn more',it.url||it.link);
 if(link)li.append(link);else if(name)li.append(el('strong',name));paragraphs(li,it.description||it.text);if(li.childNodes.length)ul.append(li)}
 if(ul.childNodes.length)body.append(ul)
 }
 const link=anchor(str(s.link_label)||'Learn more',s.link,s.type==='cta'?'story-action':'link');if(link)body.append(link)
 }
 if(kind==='programme'){const site=anchor('Visit programme website ↗',r.b.website||r.b.url||r.b.link,'story-action');if(site)body.append(site)}
 const share=el('section','','share10'),url=new URL(dest(r),location.origin).href,u=encodeURIComponent(url),subject=encodeURIComponent(r.title);
 const controls=el('div','','share-tools10'),status=el('p'),channels=el('div','','channels10');status.setAttribute('role','status');
 const caption=[r.title,kind==='event'?dateRange(r):'',url].filter(Boolean).join('\n');
 const action=(title,fn)=>{const b=el('button',title);b.type='button';b.onclick=fn;controls.append(b);return b};
 import('./reading.js').then(({bookmark})=>{bookmark(action,status,{title:r.title,url:dest(r)});channels.append(anchor('My TNF','/my-tnf/'))}).catch(()=>{})
 const copy=async value=>{try{await navigator.clipboard.writeText(value);status.textContent='Copied to clipboard.'}catch{const field=el('textarea');field.readOnly=true;field.value=value;status.replaceChildren(field);field.select()}};
 if(navigator.share)action('Share ↗',async()=>{try{await navigator.share({title:r.title,text:r.title,url})}catch(e){if(e.name!=='AbortError')await copy(url)}});
 action('Copy link',()=>copy(url));action('Copy caption',()=>copy(caption));
 const box=el('div','','qrbox10');box.hidden=true;
 const qrButton=action('QR code',async()=>{
 if(box.firstChild){box.hidden=!box.hidden;qrButton.setAttribute('aria-expanded',String(!box.hidden));return}
 try{
 const {default:make}=await import('./tnf-qr.js');const code=make(0,'M');code.addData(url);code.make();
 const n=code.getModuleCount(),canvas=el('canvas');canvas.width=canvas.height=(n+8)*18;const c=canvas.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,canvas.width,canvas.height);c.fillStyle='#173b27';
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(code.isDark(i,j))c.fillRect((j+4)*18,(i+4)*18,18,18);
 const a=el('a','Download QR code ↓');a.href=canvas.toDataURL();a.download='TNF-'+r.slug+'.png';canvas.setAttribute('aria-label','Scan to open '+r.title);box.replaceChildren(canvas,a);box.hidden=false;qrButton.setAttribute('aria-expanded','true')
 }catch{status.textContent='QR code unavailable. You can still copy the link.'}
 });
 qrButton.setAttribute('aria-expanded','false');action('Print',()=>window.print());
 const mail=el('a','Email');mail.href='mailto:?subject='+subject+'&body='+encodeURIComponent(caption);
 for(const [label,path] of [['WhatsApp','https://wa.me/?text='+encodeURIComponent(caption)],['Facebook','https://www.facebook.com/sharer/sharer.php?u='+u],['LinkedIn','https://www.linkedin.com/sharing/share-offsite/?url='+u]])channels.append(anchor(label+' ↗',path));
 channels.append(mail);share.append(el('h2','Share this '+badgeName()),controls,channels,box,status);
 function badgeName(){return kind==='article'?'story':kind}
 body.append(share,anchor('Get Foundation updates →','/newsletter/','story-more'));
 article.append(body);
 const more=rows.filter(x=>x.slug!==r.slug).slice(0,2);
 if(more.length){const related=el('section','','press-index');related.append(el('h2','More '+names[mode].toLowerCase()),...more.map(row));article.append(related)}
 main.replaceChildren(article);
 const canonical=$('link[rel=canonical]');if(canonical)canonical.href=url;
 const desc=$('meta[name=description]');if(desc&&r.summary)desc.content=r.summary
}
async function loadStories(){
 const program=kind==='programme',list=program?$('#additional-programmes-list'):$('[data-feed-list]'),status=program?el('p'):$('[data-feed-status]'),retry=program?el('button','Retry'):$('[data-retry]');
 if(!list)return;
 if(program){list.before(status,retry);list.className='press-index';}
 retry.hidden=true;retry.onclick=()=>{if(program){status.remove();retry.remove()}loadStories()};
 status.textContent='Loading '+names[mode].toLowerCase()+'…';
 try{
 const rows=(await read(kind)).map(parse).filter(Boolean);
 const match=rows.find(r=>r.slug===selected||r.kind+':'+r.slug===selected);
 if(match)return detail(match,rows);
 const missing=selected?'This post is unavailable. ':'';
 if(program){
 for(const [id,aliases] of Object.entries({foodshare:['foodshare','food-share-seychelles','foodshare-seychelles'],snmun:['snmun','seychelles-national-model-united-nations'],pulse:['pulse','project-pulse']})){
 const post=rows.find(x=>aliases.includes(x.slug)),node=document.getElementById(id);if(!post||!node)continue;
 const img=node.querySelector('img');if(img&&validURL(post.logo)){const prev=img.src;img.onerror=()=>{img.onerror=null;img.src=prev};img.src=validURL(post.logo);img.alt=post.title}
 for(const a of node.querySelectorAll('a[href^="/#"]'))a.href=dest(post);
 }
 const extra=rows.filter(r=>!['foodshare','food-share-seychelles','foodshare-seychelles','snmun','seychelles-national-model-united-nations','pulse','project-pulse'].includes(r.slug));
 status.textContent=missing;list.replaceChildren(...extra.map(row));$('#additional-programmes').hidden=$('#additional-programmes-link').hidden=!(extra.length||selected);
 if(location.hash==='#additional-programmes')$('#additional-programmes').scrollIntoView();return
 }
 const search=$('[data-search]'),filter=$('[data-filter]');let limit=12;
 function render(){
 const results=filterRecords(rows,mode,search.value,filter.value);
 if(mode==='events'&&!filter.value)results.sort((a,b)=>{const rank=r=>({upcoming:0,undated:1,past:2})[eventState(r)];return rank(a)-rank(b)||(rank(a)===2?b.start-a.start:a.start-b.start)});
 list.replaceChildren(...results.slice(0,limit).map(row));
 status.textContent=missing+(results.length?results.length+' '+(results.length===1?'result':'results'):rows.length?'No matches. Try a different filter.':'No posts published yet.');
 if(results.length>limit){const next=el('button','Show more','story-action');next.onclick=()=>{limit+=12;render()};list.append(next)}
 }
 search.oninput=filter.onchange=()=>{limit=12;render()};render()
 }catch(e){console.warn(e);status.textContent='We couldn’t load these posts. Please try again.';retry.hidden=false;if(program)$('#additional-programmes').hidden=false}
}
loadStories()
function calendarLink(r){
 const stamp=t=>new Date(t).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
 const day=t=>stamp(t+14400000).slice(0,8);
 const escape=v=>str(v).replaceAll('\\','\\\\').replace(/\r\n?|\n/g,'\\n').replace(/[,;]/g,x=>'\\'+x);
 const fold=line=>{let s='',len=0;for(const c of line){const bytes=new TextEncoder().encode(c).length;if(len+bytes>74){s+='\r\n ';len=1}len+=bytes;s+=c}return s};
 const data=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Tyler Nicholas Foundation//Events//EN','BEGIN:VEVENT','UID:'+encodeURIComponent(r.slug)+'@'+DOMAIN,'DTSTAMP:'+stamp(Date.now()),'SUMMARY:'+escape(r.title),'LOCATION:'+escape(r.location),'URL:'+new URL(dest(r),location.origin).href];
 if(r.startDateOnly)data.push('DTSTART;VALUE=DATE:'+day(r.start),'DTEND;VALUE=DATE:'+day(Math.max(r.start,r.end)+86400000));
 else{data.push('DTSTART:'+stamp(r.start));if(r.end>r.start)data.push('DTEND:'+stamp(r.end))}
 data.push('END:VEVENT','END:VCALENDAR','');
 const link=el('a','Add to calendar ↓');link.href='data:text/calendar;charset=utf-8,'+encodeURIComponent(data.map(fold).join('\r\n'));link.download='TNF-event.ics';return link
}
