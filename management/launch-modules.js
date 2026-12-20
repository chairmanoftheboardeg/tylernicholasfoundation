const OFFICES=['general','chairman','vice-chairman','youth','talent','partnerships','finance','communications','programmes','secretariat','safeguarding'];
const STATES=['new','under_review','shortlisted','accepted','rejected','waitlisted','resolved','closed','withdrawn'];
export const LAUNCH_PERMISSIONS=OFFICES.map(x=>'intake.'+x);
export function installLaunch(c){
 const {E,button,label,input,select,form,val,toast,dialog,close,read,rpc,write,can,any,route,navigate,heading,fmt,title}=c;
 const officeAllowed=o=>can('intake.'+o)||(o!=='safeguarding'&&c.staff?.chairman);
 const ordinary=OFFICES.filter(x=>x!=='safeguarding'&&officeAllowed(x));
 const allowed=ordinary.length>0;
 const safeguarded=can('intake.safeguarding')&&c.staff?.roles?.includes('secretary_general');
 const friendly=x=>title(String(x||'').replaceAll('-',' '));
 const cell=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};
 const exportCSV=(rows)=>{const keys=['reference','kind','office','full_name','email','subject','status','created_at'];const blob=new Blob([keys.join(',')+'\r\n'+rows.map(r=>keys.map(k=>cell(r[k])).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});const u=URL.createObjectURL(blob),a=E('a',{href:u,download:'TNF-intake.csv'});a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 async function details(r,routeId){
  const [notes,history]=await Promise.all([read('tnf_launch_notes','*',q=>q.eq('intake_id',r.id).order('created_at',{ascending:false})),read('tnf_launch_history','*',q=>q.eq('intake_id',r.id).order('created_at',{ascending:false}))]);
  const box=E('div',{class:'request-detail'},E('section',{class:'request-summary'},E('div',{class:'request-meta'},E('span',{class:'chip'},friendly(r.office)),E('span',{class:'status-chip','data-status':r.status},friendly(r.status))),E('h3',{},r.subject),E('p',{},r.full_name+' · '+r.email),E('p',{class:'muted'},'Received '+fmt(r.created_at))),E('h3',{},'Submitted information'),E('dl',{class:'request-answers'},Object.entries(r.answers||{}).map(([k,v])=>E('div',{},E('dt',{},friendly(k)),E('dd',{},typeof v==='boolean'?(v?'Yes':'No'):typeof v==='object'?JSON.stringify(v):String(v||'—'))))));
  const status=select('status',STATES,r.status);
  let directory=[];if(c.staff.board)try{directory=await rpc('tnf_board_directory');}catch{}
  const assign=select('assignee',[['','Unassigned'],...directory.map(u=>[u.user_id,u.display_name])],r.assigned_to||'');
  const note=input('note','textarea','',{rows:4,maxlength:4000});
  box.append(E('h3',{},'Review'),form([label('Status',status),...(directory.length?[label('Assign authorised officer',assign)]:[])],async()=>{const change={status:status.value};if(directory.length)change.assigned_to=assign.value||null;await write('tnf_launch_intake',change,r.id);close();navigate(routeId);toast('Review updated.');},'Save review'),form([label('Internal note',note)],async()=>{if(!note.value.trim())throw Error('Enter a note.');await write('tnf_launch_notes',{intake_id:r.id,note:note.value.trim()});close();await details(r,routeId);},'Add note'));
  box.append(E('h3',{},'Internal notes'),...(notes.length?notes.map(n=>E('div',{class:'line'},E('p',{},n.note),E('small',{},fmt(n.created_at)))):[E('p',{class:'muted'},'No notes yet.')]),E('h3',{},'Status history'),...history.map(n=>E('div',{class:'line'},friendly(n.status),E('small',{},fmt(n.created_at)))));
  dialog(r.reference,box);
 }
 // Views share the same intake table and keep every database access rule intact.
 const views=[
  {id:'intake',name:'Enquiries',description:'Contact form submissions by office or department.',visible:allowed,filter:q=>q.not('answers->>recipient','is',null)},
  {id:'requests-all',name:'All website requests',description:'All non-confidential submissions you are authorised to review.',visible:allowed,filter:q=>q},
  {id:'volunteer-requests',name:'Volunteering & mentorship',description:'Year-round volunteer and mentor applications, including guardian consent.',visible:officeAllowed('youth'),filter:q=>q.in('kind',['volunteer','mentor'])},
  {id:'partnership-requests',name:'Partnerships & sponsorships',description:'Partnership and sponsorship proposals from their dedicated form.',visible:officeAllowed('partnerships'),filter:q=>q.in('kind',['partnership','sponsorship']).is('answers->>recipient',null)},
  {id:'contribution-requests',name:'Contribution enquiries',description:'In-person contribution and donation requests; no online payments.',visible:officeAllowed('finance'),filter:q=>q.eq('kind','donation').is('answers->>recipient',null)},
  {id:'opportunity-proposals',name:'Opportunity proposals',description:'New opportunities submitted for Foundation review.',visible:officeAllowed('youth'),filter:q=>q.eq('kind','opportunity')},
  {id:'safeguarding-requests',name:'Confidential safeguarding',description:'Private contact requests restricted to the designated Secretary General.',visible:safeguarded,confidential:true,filter:q=>q.eq('office','safeguarding')}
 ];
 const kindLabels={contact:'Contact enquiry',chairman:'Chairman enquiry','vice-chairman':'Vice Chairman enquiry',volunteer:'Volunteer application',mentor:'Mentorship application',partnership:'Partnership proposal',sponsorship:'Sponsorship proposal',donation:'Contribution enquiry',opportunity:'Opportunity proposal',safeguarding:'Private contact request'};
 const kindName=r=>r.answers?.recipient?'Contact enquiry':kindLabels[r.kind]||friendly(r.kind);
 // Quoted PostgREST values prevent punctuation in search text altering the filter.
 const quoteSearch=v=>'"%'+v.replaceAll('\\','\\\\').replaceAll('"','\\"').replaceAll('%','\\%').replaceAll('_','\\_')+'%"';
 for(const view of views)route(view.id,'Enquiries',view.name,view.description,view.visible,async root=>{
  const confidential=!!view.confidential;
  heading(root,view.name,view.description,[button('Refresh',()=>navigate(view.id))]);
  if(confidential)root.append(E('div',{class:'privacy-notice'},E('strong',{},'Confidential'),E('span',{},'Do not export, email or share personal details outside approved safeguarding procedures.')));
  else {
   const links=views.filter(v=>v.visible&&!v.confidential);
   root.append(E('div',{class:'request-tabs','aria-label':'Website request categories'},links.map(v=>E('button',{type:'button',class:'request-tab'+(v.id===view.id?' selected':''),'aria-current':v.id===view.id?'page':undefined,onclick:()=>navigate(v.id)},v.name))));
  }
  const search=input('search','search','',{placeholder:'Reference, name, email or subject…',maxlength:100}),office=select('office',[['','All authorised offices'],...ordinary.map(x=>[x,friendly(x)])]),state=select('state',[['','All statuses'],...STATES.map(x=>[x,friendly(x)])]),list=E('div',{class:'request-list'}),message=E('p',{class:'result-status',role:'status'},'Loading…'),pagination=E('div',{class:'pagination'});
  const filters=E('div',{class:'request-filters'},label('Search submissions',search),...(!confidential?[label('Office',office)]:[]),label('Status',state));
  root.append(E('section',{class:'inbox-panel'},filters,E('div',{class:'inbox-list-head'},message),list,pagination));
  let rows=[],offset=0,more=false,version=0,timer;const pageSize=30;
  const render=()=>{
   message.textContent=rows.length?('Showing '+(offset+1)+'–'+(offset+rows.length)+' submissions'):'No submissions found';
   if(!rows.length)list.replaceChildren(E('div',{class:'inbox-empty'},E('strong',{},'No matching submissions'),E('p',{},'New requests will appear here. Try a different office, status or search term.')));
   else list.replaceChildren(...rows.map(r=>{
    const meta=E('div',{class:'request-meta'},E('span',{class:'chip'},kindName(r)),E('span',{class:'status-chip','data-status':r.status},friendly(r.status)));
    return E('article',{class:'request-row'},E('div',{class:'request-main'},meta,E('h3',{},r.subject),E('p',{},r.reference+' · '+r.full_name),E('small',{},friendly(r.office)+' · '+fmt(r.created_at))),button('Review',()=>details(r,view.id),true));
   }));
   const previous=button('Previous',async()=>{offset=Math.max(0,offset-pageSize);await load();});previous.disabled=offset===0;
   const next=button('Next',async()=>{offset+=pageSize;await load();});next.disabled=!more;
   pagination.replaceChildren(E('div',{class:'actions'},previous,next),!confidential&&rows.length?button('Export this page',()=>exportCSV(rows.filter(r=>r.office!=='safeguarding'))):null);
  };
  async function load(){
   const ticket=++version;message.textContent='Loading submissions…';list.replaceChildren(E('div',{class:'loading-state'},E('span',{class:'spinner','aria-hidden':'true'}),'Retrieving records…'));pagination.replaceChildren();
   try{
    let qtext=search.value.trim().replace(/[\r\n]/g,' ').slice(0,100);
    const batch=await read('tnf_launch_intake','id,reference,kind,office,full_name,email,subject,status,assigned_to,answers,created_at',q=>{
     if(!confidential)q=q.neq('office','safeguarding');q=view.filter(q);
     if(!confidential&&office.value)q=q.eq('office',office.value);
     if(state.value)q=q.eq('status',state.value);
     if(qtext){const term=quoteSearch(qtext);q=q.or(['reference','full_name','email','subject'].map(key=>key+'.ilike.'+term).join(','));}
     return q.order('created_at',{ascending:false}).order('id').range(offset,offset+pageSize);
    });
    if(ticket!==version)return;more=batch.length>pageSize;rows=batch.slice(0,pageSize);render();
   }catch(e){if(ticket!==version)return;message.textContent='Unable to load submissions.';list.replaceChildren(E('div',{class:'inbox-empty'},E('p',{class:'error'},e.message||'Request failed'),button('Try again',load)));pagination.replaceChildren();}
  }
  search.oninput=()=>{clearTimeout(timer);offset=0;version++;timer=setTimeout(load,300);};office.onchange=state.onchange=()=>{clearTimeout(timer);offset=0;load();};await load();
 });
 route('mail-delivery','Administration','Email delivery','View aggregate email queue states, without exposing recipients or tokens.',can('settings.manage'),async root=>{
 heading(root,'Email delivery','Counts are delivery queue states, not verified inbox delivery. Configure and schedule the mail worker to send messages.');
 const rows=await rpc('tnf_mail_metrics_v1');
 const sum=state=>rows.filter(r=>r.state===state).reduce((n,r)=>n+Number(r.total),0);
 root.append(E('div',{class:'metrics inbox-metrics'},['pending','processing','sent','failed'].map(state=>E('div',{class:'metric'},E('strong',{},sum(state)),E('small',{},friendly(state))))),E('section',{class:'card wide'},E('h3',{},'Delivery by message type'),...(!rows.length?[E('p',{class:'empty'},'No queued email activity yet.')]:rows.map(r=>E('div',{class:'line'},E('strong',{},friendly(r.purpose)),E('span',{class:'status-chip','data-status':r.state},friendly(r.state)),E('strong',{},String(r.total)))))));
 });
 route('newsletter-launch','Website','Newsletter campaigns','Consent-based mailing lists and approved campaign scheduling.',any('newsletter.read','newsletter.manage'),async root=>{
  heading(root,'Newsletter','Confirmed subscribers receive campaigns in their selected language. Delivery requires the configured mail worker.');
  const [sub,campaigns]=await Promise.all([read('tnf_newsletter_subscribers','id,state,language,confirmed_at',q=>q.limit(5000)),read('tnf_newsletter_campaigns','*',q=>q.order('created_at',{ascending:false}).limit(200))]);
  root.append(E('div',{class:'metrics inbox-metrics'},[['Subscribers loaded',sub.length],['Confirmed',sub.filter(x=>x.state==='subscribed'&&x.confirmed_at).length],['Pending confirmation',sub.filter(x=>x.state==='pending').length],['Campaigns loaded',campaigns.length]].map(([name,value])=>E('div',{class:'metric'},E('strong',{},value),E('small',{},name)))));
  function editor(r=null){const titleInput=input('title','text',r?.title||'',{required:true,maxlength:180}),subject=input('subject','text',r?.subject||'',{required:true,maxlength:180}),body=input('body','textarea',r?.body||'',{required:true,rows:12,maxlength:20000}),language=select('language',[['en','English'],['fr','French'],['crs','Seychellois Creole']],r?.language||'en');dialog(r?'Edit campaign':'New newsletter',form([label('Title',titleInput),label('Email subject',subject),label('Message',body),label('Language',language)],async()=>{await write('tnf_newsletter_campaigns',{title:titleInput.value.trim(),subject:subject.value.trim(),body:body.value.trim(),language:language.value,status:'draft'},r?.id??null);close();navigate('newsletter-launch');},'Save draft'));}
  if(can('newsletter.manage'))root.append(E('div',{class:'actions campaign-actions'},button('New campaign',()=>editor(),true)));const campaignList=E('section',{class:'card wide'},E('h3',{},'Campaigns'));root.append(campaignList);if(!campaigns.length)campaignList.append(E('p',{class:'empty'},'No campaigns yet.'));
  for(const r of campaigns){const actions=[];if(can('newsletter.manage')&&r.status==='draft'){actions.push(button('Edit',()=>editor(r)),button('Schedule',()=>{const when=input('when','datetime-local','',{required:true});dialog('Schedule approved campaign',form([label('Seychelles date and time',when)],async()=>{const t=c.toIso(when.value);if(Date.parse(t)<=Date.now())throw Error('Choose a future time.');if(!confirm('Approve this campaign to be sent to confirmed subscribers?'))return;await write('tnf_newsletter_campaigns',{status:'scheduled',scheduled_at:t},r.id);close();navigate('newsletter-launch');},'Approve and schedule'));}),button('Approve for delivery',async()=>{if(!confirm('Send this campaign to confirmed subscribers in the chosen language when the mail worker next runs?'))return;await write('tnf_newsletter_campaigns',{status:'ready',scheduled_at:null},r.id);navigate('newsletter-launch');}));}
   if(can('newsletter.manage')&&['ready','scheduled','sending'].includes(r.status))actions.push(button('Cancel remaining delivery',async()=>{if(!confirm('Cancel remaining deliveries? Already sent emails cannot be recalled.'))return;await write('tnf_newsletter_campaigns',{status:'cancelled'},r.id);navigate('newsletter-launch');}));
   campaignList.append(E('div',{class:'line campaign-row'},E('div',{},E('strong',{},r.title),E('p',{},r.subject+' · '+r.language),E('span',{class:'status-chip','data-status':r.status},friendly(r.status))),E('div',{class:'actions'},actions)));
  }
 });
}
