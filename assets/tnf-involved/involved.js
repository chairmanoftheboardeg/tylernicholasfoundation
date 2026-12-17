import {ROLE_TYPES,RECOGNITION_TYPES,str,obj,roleRecord,active,recognitionRecord,label,safeURL,volunteerMessage} from './schema.js?v=1';
const api='https://agdrqqqxajuippcfzcza.supabase.co',key='sb_publishable_Urm-4JzpUyIOPCZUDeigFQ_jPyBj9mt';
const $=id=>document.getElementById(id), el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const domain='tyler-nicholas-foundation.online';
const mail=(prefix,subject,body)=>'mailto:'+prefix+'@'+domain+'?subject='+encodeURIComponent(subject.replace(/[\r\n]/g,' '))+'&body='+encodeURIComponent(body);
function dataFor(form){return Object.fromEntries(new FormData(form).entries());}
function updateGuardian(){const a=$('vol-age');if(!a)return;const minor=a.value==='13–17';const box=$('guardian-fields');box.hidden=!minor;for(const control of box.querySelectorAll('input')){control.disabled=!minor;control.required=minor;if(!minor&&control.type==='checkbox')control.checked=false;}$('vol-email-text').textContent=minor?'Parent / guardian contact email':'Contact email';}
if($('vol-age')){$('vol-age').addEventListener('change',updateGuardian);updateGuardian();}
for(const form of document.querySelectorAll('[data-form]')){form.addEventListener('submit',e=>{
 e.preventDefault();const feedback=form.querySelector('.form-feedback');if(!form.reportValidity())return;const data=dataFor(form);let prefix='',subject='',body='';
 try{
  if(form.dataset.form==='volunteer'){
   data.guardian_consent=!!form.elements.guardian_consent.checked;
   prefix='volunteering';subject='Volunteer application – '+data.applicant;body=volunteerMessage(data);
  }else if(form.dataset.form==='partnership'){
   prefix=data.enquiry_type==='sponsorship'?'sponsorships':'partnerships';subject=(data.enquiry_type==='sponsorship'?'Sponsorship':'Partnership')+' enquiry – '+data.organisation;
   if(data.website&&(!/^https:\/\//i.test(data.website)||!safeURL(data.website)))throw Error('Please enter an official HTTPS website link, or leave it blank.');
   body=['Dear Foundation team,','','I would like to discuss a '+data.enquiry_type+'.','Organisation type: '+data.organisation_type,'Name: '+data.organisation,'Contact person: '+data.contact,'Email: '+data.email,'Website: '+(data.website||'Not provided'),'','Proposal:',data.proposal].join('\n');
  }else if(form.dataset.form==='donation'){
   prefix='donations';subject='Contribution enquiry – '+data.name;
   body=['Dear Office of the Treasurer,','','I would like to arrange a contribution to the Foundation.','Name / organisation: '+data.name,'Contact email: '+data.email,'Contribution type: '+data.type,'Details: '+data.details,'','I am '+(data.recognition?'open':'not opting in')+' to being contacted about public recognition. No automatic publication is authorised.','Please advise on arrangements for an in-person contribution.'].join('\n');
  }else return;
  feedback.textContent='Your email draft is ready. Send it from your email application to complete the request. Nothing has been submitted automatically.';location.href=mail(prefix,subject,body);
 }catch(error){feedback.textContent=error.message;}
});form.querySelector('[type=submit]').disabled=false;}
async function published(kind){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),9000);try{
  let rows=[];for(let offset=0;;offset+=100){const u=new URL(api+'/rest/v1/tnf_published_content');for(const [k,v] of Object.entries({select:'kind,slug,title,summary,body,published_at',language:'eq.en',kind:'eq.'+kind,order:'published_at.desc,slug.asc',limit:'100',offset:String(offset)}))u.searchParams.set(k,v);const r=await fetch(u,{headers:{apikey:key,Accept:'application/json'},credentials:'omit',cache:'no-store',signal:ctrl.signal});if(!r.ok)throw Error('HTTP '+r.status);const batch=await r.json();if(!Array.isArray(batch))throw Error('Invalid response');rows.push(...batch);if(batch.length<100)break;}return rows;
 }finally{clearTimeout(timer);}
}
function uri(value){return safeURL(value,location.href);}
function safeAnchor(text,value,cls='link'){const url=uri(value);if(!url)return null;const a=el('a',text,cls);a.href=url;if(new URL(url).origin!==location.origin){a.target='_blank';a.rel='noopener noreferrer';}return a;}
if($('recognition-list'))(async()=>{
 try{
  const rows=(await published('partner')).map(recognitionRecord).filter(Boolean);
  const list=$('recognition-list');
  for(const r of rows){const item=el('article',undefined,'recognition-entry');const logo=uri(r.logo);if(logo){const img=el('img');img.src=logo;img.alt='';img.loading='lazy';img.referrerPolicy='no-referrer';img.addEventListener('error',()=>img.remove(),{once:true});item.append(img);}
   const name=safeAnchor(r.title,r.url);item.append(name||el('strong',r.title),el('p',label(RECOGNITION_TYPES,r.type)));list.append(item);}
  if(!rows.length)list.hidden=true;
 }catch(err){$('recognition-list').hidden=true;console.warn('Recognition unavailable:',err.message);}
})();
if($('career-list')){
 let roles=[],loaded=false,failed=false;
 const selector=$('career-type');for(const [id,name] of ROLE_TYPES){const option=el('option',name);option.value=id;selector.append(option);}
 const dateFmt=t=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Indian/Mahe'}).format(t)+' (Seychelles time)';
 function careerEntry(r){
  const article=el('article',undefined,'career-entry'),copy=el('div'),meta=el('div',undefined,'career-meta'),side=el('div',undefined,'career-action');
  for(const s of [label(ROLE_TYPES,r.type),r.department,r.location,'Unpaid'])if(s)meta.append(el('span',s));
  copy.append(el('h3',r.title),meta);if(r.summary)copy.append(el('p',r.summary));
  const detail=el('details',undefined,'career-detail');detail.append(el('summary','Role details & requirements'));
  if(r.description&&r.description!==r.summary)detail.append(el('p',r.description));
  if(r.eligibility)detail.append(el('h4','Eligibility'),el('p',r.eligibility));
  for(const s of r.sections){if(!s||typeof s!=='object')continue;if(str(s.heading))detail.append(el('h4',str(s.heading)));if(str(s.text)&&str(s.text)!==r.summary)detail.append(el('p',str(s.text)));if(Array.isArray(s.items)){const ul=el('ul');for(const item of s.items){const text=str(typeof item==='string'?item:obj(item).title);if(text)ul.append(el('li',text));}if(ul.childElementCount)detail.append(ul);}const a=safeAnchor(str(s.link_label)||'Learn more',s.link);if(a)detail.append(a);}
  if(detail.childElementCount>1)copy.append(detail);
  side.append(el('span',r.deadline===null?'No fixed deadline':'Closes '+dateFmt(r.deadline)));
  const apply=safeAnchor('Apply through approved form',r.apply,'involved-primary');
  if(apply)side.append(apply);else{const a=el('a','Enquire about this role','involved-primary');a.href=mail('careers','Recruitment enquiry – '+r.title,'Dear Talent Acquisition team,\n\nI would like information about applying for the role of '+r.title+'.\n\nKind regards');side.append(a);}
  article.append(copy,side);return article;
 }
 function render(){
  if(!loaded)return;const search=$('career-search').value.trim().toLowerCase(),type=selector.value;
  const live=roles.filter(r=>active(r)),rows=live.filter(r=>(!type||r.type===type)&&(!search||[r.title,r.summary,r.department,r.location,r.eligibility].join(' ').toLowerCase().includes(search))).sort((a,b)=>(a.deadline??Infinity)-(b.deadline??Infinity)||b.published-a.published||a.title.localeCompare(b.title));
  $('career-list').replaceChildren(...rows.map(careerEntry));$('career-status').textContent=failed?'Available roles could not be loaded. Please try again later.':rows.length?rows.length+' available '+(rows.length===1?'role':'roles'):live.length?'No roles match your search.':'There are no advertised roles at the moment. Please check back soon.';
 }
 $('career-search').addEventListener('input',render);selector.addEventListener('change',render);
 (async()=>{try{const seen=new Set();roles=(await published('opportunity')).map(roleRecord).filter(x=>{if(!x||seen.has(x.slug))return false;seen.add(x.slug);return true;});}catch(err){failed=true;console.warn('Careers unavailable:',err.message);}finally{loaded=true;render();}})();
 setInterval(render,60000);
}
