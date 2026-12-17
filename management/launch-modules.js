const OFFICES=['general','chairman','vice-chairman','youth','talent','partnerships','finance','communications','programmes','secretariat','safeguarding'];
const STATES=['new','under_review','shortlisted','accepted','rejected','waitlisted','resolved','closed','withdrawn'];
export const LAUNCH_PERMISSIONS=OFFICES.map(x=>'intake.'+x);
export function installLaunch(c){
 const {E,button,label,input,select,form,val,toast,dialog,close,read,rpc,write,can,any,route,navigate,heading,fmt,title}=c;
 const allowed=LAUNCH_PERMISSIONS.some(x=>can(x))||c.staff?.chairman;
 const friendly=x=>title(String(x||'').replaceAll('-',' '));
 const cell=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};
 const exportCSV=(rows)=>{const keys=['reference','kind','office','full_name','email','subject','status','created_at'];const blob=new Blob([keys.join(',')+'\r\n'+rows.map(r=>keys.map(k=>cell(r[k])).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});const u=URL.createObjectURL(blob),a=E('a',{href:u,download:'TNF-intake.csv'});a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 async function details(r){
  const [notes,history]=await Promise.all([read('tnf_launch_notes','*',q=>q.eq('intake_id',r.id).order('created_at',{ascending:false})),read('tnf_launch_history','*',q=>q.eq('intake_id',r.id).order('created_at',{ascending:false}))]);
  const box=E('div',{},E('p',{class:'muted'},r.reference+' · '+friendly(r.office)+' · '+fmt(r.created_at)),E('h3',{},r.subject),E('p',{},r.full_name+' · '+r.email),E('p',{},'Status: '+friendly(r.status)),E('div',{},Object.entries(r.answers||{}).map(([k,v])=>E('div',{class:'line'},E('strong',{},friendly(k)),E('p',{},typeof v==='object'?JSON.stringify(v):String(v))))));
  const status=select('status',STATES,r.status);
  let directory=[];if(c.staff.board)try{directory=await rpc('tnf_board_directory');}catch{}
  const assign=select('assignee',[['','Unassigned'],...directory.map(u=>[u.user_id,u.display_name])],r.assigned_to||'');
  const note=input('note','textarea','',{rows:4,maxlength:4000});
  box.append(E('h3',{},'Review'),form([label('Status',status),...(directory.length?[label('Assign authorised officer',assign)]:[])],async()=>{const change={status:status.value};if(directory.length)change.assigned_to=assign.value||null;await write('tnf_launch_intake',change,r.id);close();navigate('intake');toast('Review updated.');},'Save review'),form([label('Internal note',note)],async()=>{if(!note.value.trim())throw Error('Enter a note.');await write('tnf_launch_notes',{intake_id:r.id,note:note.value.trim()});close();await details(r);},'Add note'));
  box.append(E('h3',{},'Internal notes'),...(notes.length?notes.map(n=>E('div',{class:'line'},E('p',{},n.note),E('small',{},fmt(n.created_at)))):[E('p',{class:'muted'},'No notes yet.')]),E('h3',{},'Status history'),...history.map(n=>E('div',{class:'line'},friendly(n.status),E('small',{},fmt(n.created_at)))));
  dialog(r.reference,box);
 }
 route('intake','Operations','Submission inbox','Native website enquiries, applications and referrals by authorised office.',allowed,async root=>{
  heading(root,'Submission inbox','Only records you are authorised to review are displayed. Confidential safeguarding requests are separate.');
  const search=input('search','search','',{placeholder:'Search reference, name, subject'}),office=select('office',[['','All authorised offices'],...OFFICES.map(x=>[x,friendly(x)])]),state=select('state',[['','All statuses'],...STATES.map(x=>[x,friendly(x)])]),list=E('div'),message=E('p',{class:'muted'},'Loading…');
  root.append(E('div',{class:'form-grid'},label('Search',search),label('Office',office),label('Status',state)),message,list);
  let rows=[],offset=0,more=true;
  const render=()=>{const q=search.value.toLowerCase(),items=rows.filter(r=>(!office.value||r.office===office.value)&&(!state.value||r.status===state.value)&&(!q||[r.reference,r.full_name,r.subject,r.email].join(' ').toLowerCase().includes(q)));
   list.replaceChildren(...items.map(r=>E('div',{class:'line'},E('div',{},E('strong',{},r.reference+' · '+r.subject),E('p',{},friendly(r.office)+' · '+friendly(r.status)+' · '+fmt(r.created_at))),button('Review',()=>details(r)))));
   message.textContent=items.length+' matching loaded submissions'+(more?' · More results may be available.':'');
   if(items.length)list.append(button('Export displayed non-confidential rows',()=>{const safe=items.filter(x=>x.office!=='safeguarding');if(!safe.length){toast('Confidential records are not exported.');return;}exportCSV(safe);}));
   if(more)list.append(button('Load more',load));
  };
  async function load(){const batch=await read('tnf_launch_intake','id,reference,kind,office,full_name,email,subject,status,assigned_to,answers,created_at',q=>q.order('created_at',{ascending:false}).order('id').range(offset,offset+99));offset+=batch.length;rows.push(...batch);more=batch.length===100;render();}
  search.oninput=render;office.onchange=render;state.onchange=render;await load();
 });
 route('mail-delivery','Administration','Email delivery','View aggregate email queue states, without exposing recipients or tokens.',can('settings.manage'),async root=>{
 heading(root,'Email delivery','Counts are delivery queue states, not verified inbox delivery. Configure and schedule the mail worker to send messages.');
 const rows=await rpc('tnf_mail_metrics_v1');for(const r of rows)root.append(E('div',{class:'line'},E('strong',{},friendly(r.purpose)+' · '+friendly(r.state)),String(r.total)));
 });
 route('newsletter-launch','Website','Newsletter campaigns','Consent-based mailing lists and approved campaign scheduling.',any('newsletter.read','newsletter.manage'),async root=>{
  heading(root,'Newsletter','Confirmed subscribers receive campaigns in their selected language. Delivery requires the configured mail worker.');
  const [sub,campaigns]=await Promise.all([read('tnf_newsletter_subscribers','id,state,language,confirmed_at',q=>q.limit(5000)),read('tnf_newsletter_campaigns','*',q=>q.order('created_at',{ascending:false}).limit(200))]);
  root.append(E('p',{},'Loaded subscribers: '+sub.length+' · Confirmed: '+sub.filter(x=>x.state==='subscribed'&&x.confirmed_at).length+' · Pending: '+sub.filter(x=>x.state==='pending').length));
  function editor(r=null){const titleInput=input('title','text',r?.title||'',{required:true,maxlength:180}),subject=input('subject','text',r?.subject||'',{required:true,maxlength:180}),body=input('body','textarea',r?.body||'',{required:true,rows:12,maxlength:20000}),language=select('language',[['en','English'],['fr','French'],['crs','Seychellois Creole']],r?.language||'en');dialog(r?'Edit campaign':'New newsletter',form([label('Title',titleInput),label('Email subject',subject),label('Message',body),label('Language',language)],async()=>{await write('tnf_newsletter_campaigns',{title:titleInput.value.trim(),subject:subject.value.trim(),body:body.value.trim(),language:language.value,status:'draft'},r?.id??null);close();navigate('newsletter-launch');},'Save draft'));}
  if(can('newsletter.manage'))root.append(button('New campaign',()=>editor(),true));
  for(const r of campaigns){const actions=[];if(can('newsletter.manage')&&r.status==='draft'){actions.push(button('Edit',()=>editor(r)),button('Schedule',()=>{const when=input('when','datetime-local','',{required:true});dialog('Schedule approved campaign',form([label('Seychelles date and time',when)],async()=>{const t=c.toIso(when.value);if(Date.parse(t)<=Date.now())throw Error('Choose a future time.');if(!confirm('Approve this campaign to be sent to confirmed subscribers?'))return;await write('tnf_newsletter_campaigns',{status:'scheduled',scheduled_at:t},r.id);close();navigate('newsletter-launch');},'Approve and schedule'));}),button('Approve for delivery',async()=>{if(!confirm('Send this campaign to confirmed subscribers in the chosen language when the mail worker next runs?'))return;await write('tnf_newsletter_campaigns',{status:'ready',scheduled_at:null},r.id);navigate('newsletter-launch');}));}
   if(can('newsletter.manage')&&['ready','scheduled','sending'].includes(r.status))actions.push(button('Cancel remaining delivery',async()=>{if(!confirm('Cancel remaining deliveries? Already sent emails cannot be recalled.'))return;await write('tnf_newsletter_campaigns',{status:'cancelled'},r.id);navigate('newsletter-launch');}));
   root.append(E('div',{class:'line'},E('div',{},E('strong',{},r.title),E('p',{},r.subject+' · '+friendly(r.status)+' · '+r.language)),E('div',{class:'actions'},actions)));
  }
 });
}
