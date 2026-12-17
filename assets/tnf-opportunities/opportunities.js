import {CATEGORIES,FUNDING,FORMATS,str,obj,slug,label,record,active,matches,deadlineSort,safeURL} from './schema.js?v=1';
const api='https://agdrqqqxajuippcfzcza.supabase.co',key='sb_publishable_Urm-4JzpUyIOPCZUDeigFQ_jPyBj9mt';
const $=id=>document.getElementById(id), el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const append=(p,...children)=>p.append(...children.filter(Boolean));
const state={rows:[],loaded:false,failed:false,dialogRow:null};
const filters=['search','category','age','country','funding','deadline','sort'];
const now=()=>Date.now();
const dateFmt=t=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Indian/Mahe'}).format(t);
const deadlineFmt=t=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Indian/Mahe'}).format(t)+' (Seychelles time)';
function addOptions(control,options){for(const [v,n] of options){const o=el('option',n);o.value=v;control.append(o);}}
addOptions($('opp-category'),CATEGORIES);addOptions($('opp-funding'),FUNDING);addOptions($('submit-category'),CATEGORIES);
function makeLink(text,url,cls='link'){const parsed=safeURL(url,location.href);if(!parsed)return null;const a=el('a',text,cls);a.href=parsed;if(new URL(parsed).origin!==location.origin){a.target='_blank';a.rel='noopener noreferrer';}return a;}
function button(text,fn,cls='opp-secondary'){const b=el('button',text,cls);b.type='button';b.addEventListener('click',fn);return b;}
function remaining(t){if(t===null)return 'No fixed deadline';const ms=t-now();if(ms<=0)return 'Closed';const h=Math.ceil(ms/3600000);return h<=24?'Closes in '+h+(h===1?' hour':' hours'):'Closes in '+Math.ceil(ms/86400000)+' days';}
function ageText(r){if(r.min!==null&&r.max!==null)return r.min+'–'+r.max+' years';if(r.min!==null)return r.min+' years and above';if(r.max!==null)return 'Up to '+r.max+' years';return 'See eligibility requirements';}
function shareURL(r){const u=new URL('/opportunities/',location.origin);u.searchParams.set('opportunity',r.slug);return u.href;}
function readFilters(){return {q:$('opp-search').value,category:$('opp-category').value,age:$('opp-age').value,country:$('opp-country').value,funding:$('opp-funding').value,deadline:$('opp-deadline').value};}
function syncCountries(){const field=$('opp-country'),selected=field.value,all=[...new Set(state.rows.filter(r=>active(r)).map(r=>r.country).filter(Boolean))].sort((a,b)=>a.localeCompare(b));field.replaceChildren();addOptions(field,[['','All countries'],...all.map(x=>[x,x])]);if(all.includes(selected))field.value=selected;}
function listing(r){
 const article=el('article',undefined,'opp-entry'),copy=el('div'),side=el('div',undefined,'opp-entry-side');
 if(r.category)copy.append(el('div',label(CATEGORIES,r.category),'opp-category'));
 const h=el('h4',r.title);copy.append(h);
 if(r.organisation)copy.append(el('div',r.organisation,'opp-org'));
 if(r.summary){const short=r.summary.length>260?r.summary.slice(0,257).trimEnd()+'…':r.summary;copy.append(el('p',short));}
 const meta=el('div',undefined,'opp-meta');for(const v of [r.country||r.location,r.format!=='not-specified'?label(FORMATS,r.format):'',r.funding!=='not-specified'?label(FUNDING,r.funding):'',r.min!==null||r.max!==null?ageText(r):''])if(v)meta.append(el('span',v));if(meta.childElementCount)copy.append(meta);
 const dl=el('div',r.deadline===null?'No fixed deadline':dateFmt(r.deadline),'opp-deadline');if(r.deadline!==null)dl.append(el('small',remaining(r.deadline)));side.append(dl,button('View opportunity',()=>openDetail(r),'opp-primary'));article.append(copy,side);return article;
}
function render(){
 if(!state.loaded)return;
 const f=readFilters(), rows=state.rows.filter(r=>matches(r,f,now()));
 const sort=$('opp-sort').value;rows.sort(sort==='latest'?(a,b)=>b.published-a.published||a.title.localeCompare(b.title):sort==='alphabetical'?(a,b)=>a.title.localeCompare(b.title):deadlineSort);
 const featured=rows.filter(r=>r.featured),rest=rows.filter(r=>!r.featured);
 $('opp-featured-list').replaceChildren(...featured.map(listing));$('opp-featured').hidden=featured.length===0;
 $('opp-result-list').replaceChildren(...rest.map(listing));$('opp-results').hidden=rest.length===0;$('opp-results-heading').textContent=featured.length?'More opportunities':'Available opportunities';
 const available=state.rows.some(r=>active(r,now()));
 $('opp-status').textContent=state.failed?'We couldn’t load opportunities at the moment. Please try again later.':rows.length?rows.length+' '+(rows.length===1?'opportunity':'opportunities')+' available':available?'No opportunities match your filters. Try changing your search.':'No opportunities are currently available. Please check back soon.';
 if(state.dialogRow&&!active(state.dialogRow)){const d=$('opp-dialog');if(d.open)d.close();}
}
for(const name of filters)$('opp-'+name).addEventListener(name==='search'||name==='age'?'input':'change',render);
$('opp-reset').addEventListener('click',()=>{for(const k of filters)$('opp-'+k).value=k==='sort'?'deadline':'';render();});
function detailRow(grid,name,value){if(!value)return;const box=el('div');box.append(el('dt',name),el('dd',value));grid.append(box);}
function icsEscape(s){return String(s).replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');}
function icsDate(t){return new Date(t).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');}
function calendar(r){if(r.deadline===null||!active(r))return;const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Tyler Nicholas Foundation//Opportunity Hub//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:'+slug(r.slug)+'-'+r.deadline+'@tyler-nicholas-foundation.online','DTSTAMP:'+icsDate(now()),'DTSTART:'+icsDate(r.deadline),'DTEND:'+icsDate(r.deadline+60000),'SUMMARY:'+icsEscape('Application deadline: '+r.title),'DESCRIPTION:'+icsEscape('Apply or review details: '+shareURL(r)),'URL:'+shareURL(r),'BEGIN:VALARM','TRIGGER:-P1D','ACTION:DISPLAY','DESCRIPTION:Application deadline tomorrow','END:VALARM','END:VEVENT','END:VCALENDAR',''];const content=lines.join('\r\n');const url=URL.createObjectURL(new Blob([content],{type:'text/calendar;charset=utf-8'}));const a=el('a');a.href=url;a.download=slug(r.slug)+'-deadline.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function shareTools(r,box){
 box.append(el('h3','Share this opportunity'));const tools=el('div',undefined,'opp-share'),status=el('p',undefined,'opp-share-status');status.setAttribute('role','status');const url=shareURL(r),encoded=encodeURIComponent(url),title=encodeURIComponent(r.title);
 if(typeof navigator.share==='function')tools.append(button('Share…',async()=>{try{await navigator.share({title:r.title,text:r.summary,url});}catch(e){if(e.name!=='AbortError')status.textContent='Sharing was unavailable. Use Copy link instead.';}}));
 tools.append(button('Copy link',async()=>{try{await navigator.clipboard.writeText(url);status.textContent='Link copied.';}catch{status.textContent=url;}}));
 for(const [name,href] of [['WhatsApp','https://wa.me/?text='+title+'%20'+encoded],['Facebook','https://www.facebook.com/sharer/sharer.php?u='+encoded],['LinkedIn','https://www.linkedin.com/sharing/share-offsite/?url='+encoded],['X','https://twitter.com/intent/tweet?text='+title+'&url='+encoded]])tools.append(makeLink(name,href,'opp-share-link'));
 const email=el('a','Email','opp-share-link');email.href='mailto:?subject='+title+'&body='+encoded;tools.append(email);box.append(tools,status);
}
function openDetail(r,updateURL=true){
 if(!active(r)){return;}
 const d=$('opp-dialog'),box=$('opp-dialog-body');state.dialogRow=r;$('opp-dialog-title').textContent=r.title;box.replaceChildren();
 if(r.summary)box.append(el('p',r.summary));
 const grid=el('dl',undefined,'opp-detail-grid');
 detailRow(grid,'Organising institution',r.organisation);detailRow(grid,'Category',r.category?label(CATEGORIES,r.category):'');detailRow(grid,'Country',r.country);detailRow(grid,'Location',r.location);detailRow(grid,'Delivery format',label(FORMATS,r.format));detailRow(grid,'Funding',label(FUNDING,r.funding));detailRow(grid,'Age requirements',ageText(r));detailRow(grid,'Deadline',r.deadline===null?'No fixed deadline':deadlineFmt(r.deadline));box.append(grid);
 if(r.eligibility)box.append(el('h3','Eligibility'),el('p',r.eligibility));if(r.fundingDetails)box.append(el('h3','Funding coverage'),el('p',r.fundingDetails));if(r.description&&r.description!==r.summary)box.append(el('h3','About this opportunity'),el('p',r.description));
 for(const s of r.sections){if(!s||typeof s!=='object')continue;if(str(s.heading))box.append(el('h3',str(s.heading)));if(str(s.text)&&str(s.text)!==r.summary&&str(s.text)!==r.description)box.append(el('p',str(s.text)));if(Array.isArray(s.items)){const ul=el('ul');for(const item of s.items){const t=str(typeof item==='string'?item:obj(item).title);if(t)ul.append(el('li',t));}if(ul.childElementCount)box.append(ul);}const a=makeLink(str(s.link_label)||'Learn more',s.link);if(a)box.append(a);}
 const actions=el('div',undefined,'opp-dialog-actions');
 if(r.url)actions.append(makeLink(r.mode==='internal'?'Apply through TNF':'Apply on official website',r.url,'opp-primary'));else box.append(el('p','An application link has not been provided.'));
 if(r.source&&r.source!==r.url)actions.append(makeLink('Official source',r.source,'opp-secondary'));
 if(r.deadline!==null)actions.append(button('Add deadline to calendar',()=>calendar(r)));box.append(actions);shareTools(r,box);
 if(updateURL){const u=new URL(location.href);u.searchParams.set('opportunity',r.slug);history.replaceState(null,'',u);}
 if(!d.open)d.showModal();
}
$('opp-dialog-close').addEventListener('click',()=>$('opp-dialog').close());
$('opp-dialog').addEventListener('click',e=>{if(e.target===$('opp-dialog'))$('opp-dialog').close();});
$('opp-dialog').addEventListener('close',()=>{state.dialogRow=null;const u=new URL(location.href);u.searchParams.delete('opportunity');history.replaceState(null,'',u);});
$('opp-submit-form').addEventListener('submit',e=>{e.preventDefault();const f=e.currentTarget;if(!f.reportValidity())return;const data=new FormData(f),url=String(data.get('url')||'').trim();if(!/^https:\/\//i.test(url)||!safeURL(url)){$('submit-status').textContent='Please enter a valid official HTTPS webpage.';return;}
 const subject='Opportunity submission: '+String(data.get('title')).replace(/[\r\n]/g,' '),body=['Dear Opportunity Hub team,','','I would like to suggest the following opportunity for review.','','Title: '+data.get('title'),'Organising institution: '+data.get('organisation'),'Category: '+label(CATEGORIES,data.get('category')),'Application deadline: '+(data.get('deadline')||'Not specified'),'Official webpage: '+url,'Contact email: '+data.get('email'),'','Opportunity details:',data.get('details')].join('\n');
 $('submit-status').textContent='Your email draft is ready. Please send it using your email application. Nothing has been submitted automatically.';location.href='mailto:opportunities@tyler-nicholas-foundation.online?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
});
async function load(){
 const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),10000);
 try{let rows=[];for(let offset=0;;offset+=100){const u=new URL(api+'/rest/v1/tnf_published_content');for(const [k,v] of Object.entries({select:'kind,slug,title,summary,body,published_at',language:'eq.en',kind:'eq.opportunity',order:'published_at.desc,slug.asc',limit:'100',offset:String(offset)}))u.searchParams.set(k,v);const res=await fetch(u,{headers:{apikey:key,Accept:'application/json'},credentials:'omit',cache:'no-store',signal:controller.signal});if(!res.ok)throw Error('HTTP '+res.status);const page=await res.json();if(!Array.isArray(page))throw Error('Invalid response');rows.push(...page);if(page.length<100)break;}
 const seen=new Set();state.rows=rows.map(record).filter(r=>{if(!r||seen.has(r.slug))return false;seen.add(r.slug);return true;});state.loaded=true;syncCountries();render();
 const target=new URL(location.href).searchParams.get('opportunity');if(target){const item=state.rows.find(r=>r.slug===target&&active(r));if(item)openDetail(item,false);else $('opp-status').textContent='This shared opportunity is no longer available. Explore the current listings below.';}
 }catch(err){state.loaded=true;state.failed=true;render();console.warn('Opportunity Hub feed unavailable:',err.message);}finally{clearTimeout(timer);}
}
load();setInterval(()=>{if(state.loaded){syncCountries();render();}},60000);
