import {LAUNCH_CONFIG as C} from './config.js?v=2';
const $=s=>document.querySelector(s),E=(t,x='',cl='')=>{const n=document.createElement(t);if(x)n.textContent=x;if(cl)n.className=cl;return n;};
const code=()=>crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','');
const route=location.pathname.replace(/index\.html$/,'');
const endpointReady=(()=>{try{const u=new URL(C.endpoint);return u.protocol==='https:'&&u.pathname==='/api/public'&&!u.username&&!u.password;}catch{return false;}})();
const configReady=!!C.turnstileSiteKey&&endpointReady;
let captchaPromise;
async function call(payload){if(!endpointReady)throw Error('Online submission setup is pending. Please check back later.');let r;try{r=await fetch(C.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(20000),credentials:'omit'});}catch{throw Error('Unable to contact the Foundation. Your information has not been confirmed as submitted.');}let d;try{d=await r.json();}catch{throw Error('Submission service unavailable.');}if(!r.ok)throw Error(d.error||'The Foundation could not process the request.');return d;}
function captchaLoad(){if(!configReady)return Promise.reject(Error('Online submission setup is pending. Please check back later.'));if(window.turnstile)return Promise.resolve();return captchaPromise||=new Promise((res,rej)=>{const script=E('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.onload=()=>res();script.onerror=()=>rej(Error('Security verification could not load.'));document.head.append(script);});}
function consent(form){const l=E('label','','launch-consent'),i=E('input');i.type='checkbox';i.required=true;i.name='_launch_consent';l.append(i,E('span','I consent to the Foundation using the information I provide to review this request. I understand that submission does not guarantee acceptance.'));form.insertBefore(l,form.querySelector('button[type=submit]'));return i;}
function data(form){const o={};for(const c of form.elements){if(!c.name||c.disabled||c.name.startsWith('_launch')||c.name==='cf-turnstile-response'||c.type==='submit'||c.type==='button')continue;if(c.type==='checkbox'){if(c.dataset.multi){(o[c.name]??=[]);if(c.checked)o[c.name].push(c.value);}else o[c.name]=c.checked;}else if(c.type==='radio'){if(c.checked)o[c.name]=c.value;}else if(c.tagName==='SELECT'&&c.multiple)o[c.name]=[...c.selectedOptions].map(x=>x.value);else o[c.name]=c.value;}return o;}
const localDate=t=>new Intl.DateTimeFormat('en-GB',{dateStyle:'long',timeStyle:'short',timeZone:'Indian/Mahe'}).format(new Date(t));
function action(text,fn){const b=E('button',text,'complete-button');b.type='button';b.onclick=async()=>{b.disabled=true;try{await fn(b)}catch(e){b.after(E('p',e.message))}finally{b.disabled=false}};return b}
function response5(form,title,desc){
 const original=form.original5||form;
 original.result5?.remove();
 const box=E('section','','tnf-confirm'),back=action('Back to form',()=>{
 box.remove();original.result5=null;original.hidden=false;
 original.scrollIntoView({block:'center',behavior:'instant'});original.querySelector('input:not([type=hidden]),select,textarea,button')?.focus({preventScroll:true})
 });
 original.hidden=true;original.result5=box;box.tabIndex=-1;
 box.setAttribute('role','region');box.setAttribute('aria-label',title);
 box.append(E('small','TYLER NICHOLAS FOUNDATION'),E('h2',title),E('p',desc),back);
 original.after(box);box.focus({preventScroll:true});box.scrollIntoView({block:'start',behavior:'instant'});
 return (...els)=>back.before(...els)
}
const style=E('style',`
form.launch-native[hidden]{display:none!important}
form.launch-native,.tnf-confirm{min-width:0;max-width:100%;box-sizing:border-box;scroll-margin-top:114px}
form.launch-native{--accent:#416d25;row-gap:18px;line-height:1.6}
form.launch-native label{font-weight:600;color:#203f2a;font-size:15px}
form.launch-native :is(input:not([type=checkbox],[type=radio],[type=hidden]),select,textarea){box-sizing:border-box;width:100%;min-width:0;max-width:100%;padding:13px 15px;border:1px solid #cddbc8;border-radius:13px;background:#fbfdf9;color:#16361f;font-family:inherit;line-height:1.5;font-size:16px;font-weight:400;min-height:50px;margin-top:6px}
form.launch-native :is(input,select,textarea):focus-visible,.tnf-confirm :focus-visible{outline:3px solid #8bc53f88;outline-offset:2px}
form.launch-native :is(fieldset,label,div){min-width:0;box-sizing:border-box}
form.launch-native input:is([type=checkbox],[type=radio]){accent-color:#416d25}
form.launch-native button[type=submit],.tnf-confirm button.complete-button{padding:13px 22px;border:0;border-radius:28px;background:#416d25;color:white;font-size:15px;font-weight:650;display:inline-flex;justify-content:center;width:auto;max-width:100%;margin:8px 6px 8px 0;cursor:pointer}
form.launch-native button:disabled{opacity:.58;cursor:wait}
form.launch-native .launch-info:not(:empty){background:#f3f7ee;color:#254b27;border-radius:12px;padding:14px;grid-column:1/-1}
.tnf-confirm{grid-column:1/-1;max-width:760px;margin:16px auto;width:100%;border:1px solid #dae6d3;border-top:5px solid #416d25;background:white;color:#173823;padding:clamp(18px,4vw,42px);border-radius:22px;line-height:1.65;text-align:left;outline:none;overflow-wrap:anywhere}
.tnf-confirm small{color:#416d25;font-weight:800;letter-spacing:.12em;font-size:12px}
.tnf-confirm h2{font-size:clamp(26px,4vw,38px);margin:12px 0;line-height:1.15;color:#16351e}
.tnf-confirm h3{margin:20px 0;color:#416d25;text-transform:capitalize}
.tnf-confirm p{margin:.8em 0;white-space:pre-line;color:#344c38}
.tnf-confirm code{display:block;overflow-wrap:anywhere;background:#f3f7ee;border-radius:12px;padding:15px;font-size:15px;white-space:normal;color:#163822}
.tnf-confirm button.complete-button:last-child{background:#edf4e7;color:#335522}
.tnf-confirm a{display:block;margin:14px 0;color:#416d25;text-decoration:underline}
.tnf-confirm .step5{border-left:3px solid #8bc53f;padding:6px 14px;margin:0}
#tracking-form{max-width:680px;margin:auto;display:grid;gap:16px;padding:clamp(16px,4vw,40px);border:1px solid #dce5d6;border-radius:24px;background:white}
@media(max-width:600px){.tnf-confirm button.complete-button,form.launch-native button[type=submit]{width:100%;margin-inline:0}.launch-native .launch-security{max-width:100%;overflow:auto}}
`);document.head.append(style);
const outcomes5={
 'contact-form':['Enquiry received','Thank you for getting in touch. Our team will review your enquiry and follow up using your preferred contact method. Thank you for your patience.'],
 'volunteer-form':['Volunteer application received','Thank you for offering your time. Our team will review your interests and availability and contact you about next steps.'],
 'partnership-form':['Partnership proposal received','Thank you for considering a partnership with us. We’ll review your proposal and follow up about how we might work together.'],
 'donation-form':['Contribution offer received','Thank you for your generosity. Our team will contact you to arrange the next steps. No online payment has been taken.'],
 'opp-submit-form':['Opportunity submitted','Our team will check the opportunity details before deciding whether to publish it.'],
 'safeguarding-request':['Request received','Please keep your receipt somewhere private. You can check for a response on the tracking page.'],
 'dynamic-form':new URLSearchParams(location.search).get('kind')==='event'?['Registration received','Please check your registration status below. A waitlist entry does not guarantee a place.']:['Application received','Thank you for applying. We will review your application and let you know when there is an update.']
};
async function receiptPDF(r,secret){
 const canvas=document.createElement('canvas');canvas.width=1240;canvas.height=1754;
 const c=canvas.getContext('2d'),text=(s,y,size=32,colour='#173720',face='Arial')=>{c.fillStyle=colour;c.font=size+'px '+face;c.fillText(s,105,y,1020)};
 c.fillStyle='#fff';c.fillRect(0,0,1240,1754);c.fillStyle='#416d25';c.fillRect(0,0,1240,23);
 for(const [src,x,y,size] of [['logo',55,32,480],['seal',879,1240,240]]){
 const img=new Image();img.src='/assets/tnf-launch/'+src+'.webp';await img.decode();c.drawImage(img,x,y,size,size)}
 c.fillStyle='#f3f7ee';c.fillRect(75,685,1090,475);
 text('SUBMISSION RECEIPT',470,58);text(localDate(r.created_at)+'  •  Seychelles time (UTC+4)',544,32);
 text('Status on receipt    /    '+r.status.replaceAll('_',' '),615);
 text('Reference number',761,29,'#416d25');text(r.reference,824,37,'#173720','monospace');
 text('Private tracking code',935,29,'#416d25');text(secret,999,25,'#173720','monospace');
 text('Keep this receipt private. Use the same email address when tracking.',1093,27);
 text('Thank you for contacting us.',1295,38);text('This receipt confirms submission only.',1370,28);text('It does not confirm approval or payment.',1418,28);
 text('tyler-nicholas-foundation.online/track/',1590,32,'#416d25');
 const jpg=atob(canvas.toDataURL('image/jpeg',.96).split(',')[1]);
 let pdf='%PDF-1.4\n',off=[0];function obj(n,body){off.push(pdf.length);pdf+=n+' 0 obj\n'+body+'\nendobj\n'}
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
 obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Receipt 4 0 R >> >> /Contents 5 0 R >>');
 obj(4,'<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n'+jpg+'\nendstream');
 const draw='q 595 0 0 842 0 0 cm /Receipt Do Q';obj(5,'<< /Length '+draw.length+' >>\nstream\n'+draw+'\nendstream');
 const start=pdf.length;pdf+='xref\n0 6\n0000000000 65535 f \n'+off.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Root 1 0 R /Size 6 >>\nstartxref\n'+start+'\n%%EOF';
 const a=E('a');a.href=URL.createObjectURL(new Blob([Uint8Array.from(pdf,x=>x.charCodeAt(0))],{type:'application/pdf'}));a.download=r.reference+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
function showReceipt(form,r,secret){
 const add=response5(form,...(outcomes5[form.id]||['Submission received','Thank you. Our team will review your submission.']));
 add(E('h3',r.status.replaceAll('_',' ')));
 add(E('p',localDate(r.created_at)+' • Seychelles time'));
 for(const [k,v] of [['reference',r.reference],['private tracking code',secret]])add(E('strong',k==='reference'?'Reference number':'Private tracking code'),E('code',v),action('Copy '+k,async b=>{await navigator.clipboard.writeText(v);b.textContent='Copied'}));
 const link=E('a','Track your submission');link.href='/track/';
 add(E('p','Save both now. For security, you need the original email address, reference and private tracking code. The code is only on this page and in your downloaded copy.'),action('Download PDF receipt',()=>receiptPDF(r,secret)),link);
 form.reset();form.dispatchEvent(new Event('change',{bubbles:true}))
}
function showTracking(r,payload){
 const add=response5(track,'Submission status',r.reference);
 add(E('h3',r.status.replaceAll('_',' ')),E('p','Received • '+localDate(r.created_at)));
 for(const x of r.timeline||[])add(E('p',localDate(x.at)+' • '+x.status.replaceAll('_',' '),'step5'));
 if(r.response)add(E('strong','Response from the Foundation'),E('p',r.response));
 function confirmAction(operation){
 const f=E('form'),submit=E('button',operation==='withdraw'?'Confirm withdrawal':'Send reminder','complete-button');submit.type='submit';
 f.append(E('p',operation==='withdraw'?'This will remove your submission from active review. Only the Chairman can restore it for 30 days.':'Complete the verification to prioritise your submission.'),submit);
 f.original5=track;const confirm=response5(track,'Please confirm','For your security, verify this action.');confirm(f);
 wire(f,(_,challenge)=>call({...payload,operation,challenge}),{addConsent:false})
 }
 if(r.remind)add(action('Remind the team',()=>confirmAction('remind')));
 if(r.open)add(action('Withdraw submission',()=>confirmAction('withdraw')))
}
function wire(form,submitFn,{addConsent=true,receipt=false}={}){
 if(!form)return;form.classList.add('launch-native');form.method='post';const btn=form.querySelector('button[type=submit]');if(!btn)return;const c=addConsent?consent(form):null;const report=E('p','','launch-info');report.setAttribute('role','status');report.setAttribute('aria-live','polite');const widget=E('div','','launch-security');btn.before(widget);btn.after(report);btn.disabled=true;let widgetId,token='',busy=false;let requestId=crypto.randomUUID(),requestCode=code();
 const msg=m=>report.textContent=m;
 form.addEventListener('submit',async ev=>{ev.preventDefault();if(busy||!form.reportValidity())return;if(!token){msg('Complete the security verification.');return;}busy=true;btn.disabled=true;msg(form.id==='tracking-form'?'Checking your submission…':'Sending securely…');try{const r=await submitFn(data(form),token,c?.checked??true,{requestId,requestCode});if(receipt){if(!r.reference)throw Error('No receipt returned.');showReceipt(form,r,requestCode);requestId=crypto.randomUUID();requestCode=code();msg('');}else {msg('');if(!r.shown)response5(form,form.id==='newsletter-form'?'Check your inbox':'Confirmation',r.message||'Request received.');form.reset();}}catch(e){msg(e.message);}finally{busy=false;token='';if(widgetId!==undefined)window.turnstile?.reset(widgetId);btn.disabled=true;}});
 captchaLoad().then(()=>{widgetId=window.turnstile.render(widget,{sitekey:C.turnstileSiteKey,size:'flexible',callback:t=>{token=t;btn.disabled=busy;msg('');},'expired-callback':()=>{token='';btn.disabled=true;},'error-callback':()=>{token='';btn.disabled=true;msg('Verification unavailable. Please reload.');}});}).catch(e=>msg(e.message));
}
for(const [sel,kind] of [['#volunteer-form','volunteer'],['#partnership-form','partnership'],['#donation-form','donation'],['#contact-form','contact'],['#opp-submit-form','opportunity'],['#safeguarding-request','safeguarding']]){
 const f=$(sel);if(f)wire(f,(answers,challenge,consent,{requestId,requestCode})=>call({action:'submit',kind,answers,challenge,consent,request_id:requestId,receipt_code:requestCode}),{receipt:true});
}
const newsletter=$('#newsletter-form');if(newsletter)wire(newsletter,async(v,challenge)=>{await call({action:'subscribe',email:v.email,language:v.language,consent:v.newsletter_consent===true,challenge});return {message:'If this address can be subscribed, a confirmation email will be queued. Check your inbox; subscription is not active until confirmed.'};},{addConsent:false});
const tokenParams=new URLSearchParams(location.hash.slice(1)),tokenForm=$('#newsletter-action');
if(tokenForm){const purpose=tokenParams.has('confirm')?'confirm':tokenParams.has('unsubscribe')?'unsubscribe':'';if(purpose){if(newsletter)newsletter.hidden=true;tokenForm.hidden=false;tokenForm.querySelector('h2').textContent=purpose==='confirm'?'Confirm subscription':'Unsubscribe';tokenForm.querySelector('button[type=submit]').textContent=purpose==='confirm'?'Confirm my subscription':'Unsubscribe';wire(tokenForm,async(_,challenge)=>{await call({action:'newsletter-action',purpose,token:tokenParams.get(purpose),challenge});history.replaceState(null,'',location.pathname);return {message:purpose==='confirm'?'Subscription confirmed.':'You have been unsubscribed.'};},{addConsent:false});}}
const track=$('#tracking-form');
if(track){
 const field=track.querySelector('[name=receipt_code]');field.after(action('Show code',b=>{field.type=field.type==='password'?'text':'password';b.textContent=field.type==='text'?'Hide code':'Show code'}));
 track.onreset=()=>{field.type='password';field.nextElementSibling.textContent='Show code'};
}
if(track)wire(track,async(v,challenge)=>{const payload={action:'track',email:v.email.trim(),reference:v.reference.trim().toUpperCase(),receipt_code:v.receipt_code.trim()};const r=await call({...payload,challenge});showTracking(r,payload);return {shown:true}},{addConsent:false});
function field(label,control){const l=E('label',label);l.append(control);return l;}
function ctl(type,name,required=false){const x=E(type==='textarea'?'textarea':'input');if(type!=='textarea')x.type=type;x.name=name;x.required=required;if(type==='textarea'){x.rows=4;x.maxLength=2000;}else if(type==='text'||type==='email'||type==='tel')x.maxLength=250;return x;}
const dynamic=$('#dynamic-form');
if(dynamic){(async()=>{const q=new URLSearchParams(location.search),kind=q.get('kind'),slug=q.get('slug');const status=$('#dynamic-status');try{
 const r=await call({action:'form',kind,slug});$('#dynamic-title').textContent=r.title;status.textContent='';dynamic.hidden=false;
 const name=ctl('text','_launch_name',true),email=ctl('email','_launch_email',true);dynamic.append(field('Full name',name),field('Contact email',email));
 const age=E('select');age.name='_launch_age';age.required=true;for(const [v,t] of [['','Choose age group'],['under18','Under 18'],['18plus','18 or older']]){const o=E('option',t);o.value=v;age.append(o);}dynamic.append(field('Age group',age));
 const guardian=E('fieldset');guardian.append(E('legend','Parent or legal guardian consent'));const gn=ctl('text','_launch_guardian'),ge=ctl('email','_launch_guardian_email'),gc=ctl('checkbox','_launch_guardian_consent');guardian.append(field('Parent / guardian name',gn),field('Parent / guardian email',ge),field('I am the parent or guardian and consent to this application, subject to the Foundation verifying my consent.',gc));dynamic.append(guardian);const sync=()=>{guardian.hidden=age.value!=='under18';for(const x of [gn,ge,gc]){x.disabled=guardian.hidden;x.required=!guardian.hidden;}};age.addEventListener('change',sync);sync();
 for(const section of r.definition.sections){const group=E('fieldset');if(section.title)group.append(E('legend',section.title));for(const f of section.fields||[]){
  if(f.type==='select'||f.type==='radio'||f.type==='multiselect'){const x=E('select');x.name=f.key;x.required=f.required===true;if(f.type==='multiselect')x.multiple=true;else{const o=E('option','Choose');o.value='';x.append(o);}for(const option of f.options||[]){const o=E('option',option);o.value=option;x.append(o);}group.append(field(f.label,x));}
  else{const x=ctl(f.type==='telephone'?'tel':f.type,f.key,f.required===true);group.append(field(f.label,x));}
 }dynamic.append(group);}
 const terms=E('p',r.definition.consent_text,'launch-info');dynamic.append(terms);const b=E('button',kind==='event'?'Register for event':'Submit application','complete-button');b.type='submit';b.disabled=true;dynamic.append(b);wire(dynamic,(answers,challenge,consent,{requestId,requestCode})=>call({action:'dynamic',kind,slug,version:r.version,name:name.value,email:email.value,age_group:age.value,guardian:gn.value,guardian_email:ge.value,guardian_consent:gc.checked,answers,consent,challenge,request_id:requestId,receipt_code:requestCode}),{receipt:true});
 }catch(e){status.textContent=e.message;}})();}
if(C.analyticsEnabled&&!navigator.globalPrivacyControl&&navigator.doNotTrack!=='1'){let source='direct';try{if(document.referrer){const u=new URL(document.referrer);source=u.origin===location.origin?'internal':/google|bing|duckduckgo/.test(u.hostname)?'search':/facebook|instagram|linkedin|threads|youtube/.test(u.hostname)?'social':'external';}}catch{source='unknown';}call({action:'pageview',path:route,referrer:source}).catch(()=>{});}

// Recheck pages already open when a maintenance window starts.
if(!location.pathname.startsWith('/management')&&location.hostname.endsWith('tyler-nicholas-foundation.online')){
 let lastCheck=Date.now();
 async function recheck(){if(document.hidden||Date.now()-lastCheck<30000)return;lastCheck=Date.now();
 try{const r=await fetch('/api/site-mode',{cache:'no-store',credentials:'same-origin'});if(r.headers.get('X-TNF-Site')==='maintenance-v5')location.reload()}catch{}}
 document.addEventListener('visibilitychange',recheck);setInterval(recheck,120000)
}
