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
function modal(title,desc){
 document.querySelector('.tnf-confirm')?.remove();
 const d=E('dialog','','tnf-confirm'),x=action('Close',()=>d.close()),h=E('h2',title);
 d.setAttribute('aria-label',title);d.append(E('small','TYLER NICHOLAS FOUNDATION'),h,E('p',desc));document.body.append(d);d.onclose=()=>d.remove();d.showModal();d.append(x);return (...els)=>x.before(...els)
}
const style=E('style',`
dialog.tnf-confirm{display:revert;margin:auto;padding:clamp(20px,5vw,44px);box-sizing:border-box;border:none;border-radius:26px;width:min(570px,94vw);max-height:90dvh;overflow:auto;background:white;color:#183521;box-shadow:0 16px 80px #14231433;line-height:1.6;text-align:left}
dialog.tnf-confirm::backdrop{background:#122918a8;backdrop-filter:blur(5px)}
.tnf-confirm small{color:#416d25;font-weight:800;letter-spacing:.11em;font-size:.72rem}
.tnf-confirm h2{font-size:clamp(24px,4vw,34px);margin:.35em 0;line-height:1.2}
.tnf-confirm p{margin:.8em 0;overflow-wrap:anywhere}.tnf-confirm code{display:block;overflow-wrap:anywhere;background:#f3f7ee;border-radius:12px;padding:12px;font-size:14px}
.tnf-confirm button.complete-button{padding:10px 16px;border:0;border-radius:22px;background:#416d25;color:white;font-size:14px;display:inline-flex;width:auto;margin:8px 5px 8px 0;cursor:pointer}
.tnf-confirm button:last-child{background:#f3f7ee;color:#416d25}.tnf-confirm a{display:block;margin:12px 0;color:#416d25;text-decoration:underline}
`);document.head.append(style);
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
 const add=modal(form.id==='contact-form'?'Enquiry received':'Submission received','Thank you for contacting the Foundation. Our team will review your submission and use your preferred contact method if follow-up is needed. Thank you for your patience.');
 add(E('p',localDate(r.created_at)+' • Seychelles time'));
 for(const [k,v] of [['reference',r.reference],['private tracking code',secret]])add(E('code',v),action('Copy '+k,async b=>{await navigator.clipboard.writeText(v);b.textContent='Copied'}));
 const link=E('a','Track your submission');link.href='/track/';
 add(E('p','Save both numbers now. You will also need your original email address. Keep your code private.'),action('Download PDF receipt',()=>receiptPDF(r,secret)),link);
 form.reset()
}
function showTracking(r,payload){
 const add=modal('Submission status',r.reference);
 add(E('h3',r.status.replaceAll('_',' ')),E('p','Received • '+localDate(r.created_at)));
 for(const x of r.timeline||[])add(E('p',localDate(x.at)+' • '+x.status.replaceAll('_',' ')));
 if(r.response)add(E('strong','Response from the Foundation'),E('p',r.response));
 function confirmAction(operation){
 const f=E('form'),submit=E('button',operation==='withdraw'?'Confirm withdrawal':'Send reminder','complete-button');submit.type='submit';
 f.append(E('p',operation==='withdraw'?'This will remove your submission from active review. Only the Chairman can restore it for 30 days.':'Complete the verification to prioritise your submission.'),submit);
 const confirm=modal('Please confirm','For your security, verify this action.');confirm(f);
 wire(f,(_,challenge)=>call({...payload,operation,challenge}),{addConsent:false})
 }
 if(r.remind)add(action('Remind the team',()=>confirmAction('remind')));
 if(r.open)add(action('Withdraw submission',()=>confirmAction('withdraw')))
}
function wire(form,submitFn,{addConsent=true,receipt=false}={}){
 if(!form)return;form.classList.add('launch-native');form.method='post';const btn=form.querySelector('button[type=submit]');if(!btn)return;const c=addConsent?consent(form):null;const report=E('p','','launch-info');report.setAttribute('role','status');report.setAttribute('aria-live','polite');const widget=E('div','','launch-security');btn.before(widget);btn.after(report);btn.disabled=true;let widgetId,token='',busy=false;let requestId=crypto.randomUUID(),requestCode=code();
 const msg=m=>report.textContent=m;
 form.addEventListener('submit',async ev=>{ev.preventDefault();if(busy||!form.reportValidity())return;if(!token){msg('Complete the security verification.');return;}busy=true;btn.disabled=true;msg('Submitting…');try{const r=await submitFn(data(form),token,c?.checked??true,{requestId,requestCode});if(receipt){if(!r.reference)throw Error('No receipt returned.');showReceipt(form,r,requestCode);requestId=crypto.randomUUID();requestCode=code();msg('');}else {msg('');if(!r.shown)modal('Confirmation',r.message||'Request received.');form.reset();}}catch(e){msg(e.message);}finally{busy=false;token='';if(widgetId!==undefined)window.turnstile?.reset(widgetId);btn.disabled=true;}});
 captchaLoad().then(()=>{widgetId=window.turnstile.render(widget,{sitekey:C.turnstileSiteKey,callback:t=>{token=t;btn.disabled=busy;msg('');},'expired-callback':()=>{token='';btn.disabled=true;},'error-callback':()=>{token='';btn.disabled=true;msg('Verification unavailable. Please reload.');}});}).catch(e=>msg(e.message));
}
for(const [sel,kind] of [['#volunteer-form','volunteer'],['#partnership-form','partnership'],['#donation-form','donation'],['#contact-form','contact'],['#opp-submit-form','opportunity'],['#safeguarding-request','safeguarding']]){
 const f=$(sel);if(f)wire(f,(answers,challenge,consent,{requestId,requestCode})=>call({action:'submit',kind,answers,challenge,consent,request_id:requestId,receipt_code:requestCode}),{receipt:true});
}
const newsletter=$('#newsletter-form');if(newsletter)wire(newsletter,async(v,challenge)=>{await call({action:'subscribe',email:v.email,language:v.language,consent:v.newsletter_consent===true,challenge});return {message:'If this address can be subscribed, a confirmation email will be queued. Check your inbox; subscription is not active until confirmed.'};},{addConsent:false});
const tokenParams=new URLSearchParams(location.hash.slice(1)),tokenForm=$('#newsletter-action');
if(tokenForm){const purpose=tokenParams.has('confirm')?'confirm':tokenParams.has('unsubscribe')?'unsubscribe':'';if(purpose){if(newsletter)newsletter.hidden=true;tokenForm.hidden=false;tokenForm.querySelector('h2').textContent=purpose==='confirm'?'Confirm subscription':'Unsubscribe';tokenForm.querySelector('button[type=submit]').textContent=purpose==='confirm'?'Confirm my subscription':'Unsubscribe';wire(tokenForm,async(_,challenge)=>{await call({action:'newsletter-action',purpose,token:tokenParams.get(purpose),challenge});history.replaceState(null,'',location.pathname);return {message:purpose==='confirm'?'Subscription confirmed.':'You have been unsubscribed.'};},{addConsent:false});}}
const track=$('#tracking-form');if(track)wire(track,async(v,challenge)=>{const payload={action:'track',email:v.email.trim(),reference:v.reference.trim().toUpperCase(),receipt_code:v.receipt_code.trim()};const r=await call({...payload,challenge});showTracking(r,payload);return {shown:true}},{addConsent:false});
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
 const terms=E('p',r.definition.consent_text,'launch-info');dynamic.append(terms);const b=E('button','Submit application','complete-button');b.type='submit';b.disabled=true;dynamic.append(b);wire(dynamic,(answers,challenge,consent,{requestId,requestCode})=>call({action:'dynamic',kind,slug,version:r.version,name:name.value,email:email.value,age_group:age.value,guardian:gn.value,guardian_email:ge.value,guardian_consent:gc.checked,answers,consent,challenge,request_id:requestId,receipt_code:requestCode}),{receipt:true});
 }catch(e){status.textContent=e.message;}})();}
if(C.analyticsEnabled&&!navigator.globalPrivacyControl&&navigator.doNotTrack!=='1'){let source='direct';try{if(document.referrer){const u=new URL(document.referrer);source=u.origin===location.origin?'internal':/google|bing|duckduckgo/.test(u.hostname)?'search':/facebook|instagram|linkedin|threads|youtube/.test(u.hostname)?'social':'external';}}catch{source='unknown';}call({action:'pageview',path:route,referrer:source}).catch(()=>{});}
