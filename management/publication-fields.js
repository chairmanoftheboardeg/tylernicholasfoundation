import {NEWS_CATEGORIES,EVENT_FORMATS,newsCategory,dateValue,secureURL,str} from '../assets/tnf-completion/schema.js?v=1';
export function publicationFields(c,kind,base){
 const {E,label,input,select,localDate,toIso}=c;
 const controls={},fields=[];
 const add=(key,title,ctl,wide=false)=>{controls[key]=ctl;const w=label(title,ctl);if(wide)w.classList.add('span');fields.push(w);};
 const text=(key,title,value='',opts={})=>add(key,title,input('pub_'+key,'text',value||'',{maxlength:200,...opts}));
 const url=(key,title,value='')=>add(key,title,input('pub_'+key,'url',value||'',{placeholder:'https://…'}),true);
 const dt=(v,end=false)=>{const t=dateValue(v,end);return t===null?'':localDate(new Date(t).toISOString());};
 const media=base.image_url||base.media?.url||'';
 if(kind==='article'){
  add('category','News category',select('pub_category',NEWS_CATEGORIES,newsCategory(base.category)));
  text('author','Public author / issuing office (optional)',base.author);
 }else if(kind==='event'){
  add('starts_at','Event start (Seychelles time; optional if unconfirmed)',input('pub_start','datetime-local',dt(base.starts_at||base.start_date||base.date)));
  add('ends_at','Event end (Seychelles time; optional)',input('pub_end','datetime-local',dt(base.ends_at||base.end_date,true)));
  text('location','Venue / location',base.location||base.venue);
  add('event_format','Format',select('pub_format',[['','Not specified'],...EVENT_FORMATS],base.event_format||base.format||''));
  add('registration_deadline','Registration deadline (Seychelles time; optional)',input('pub_deadline','datetime-local',dt(base.registration_deadline||base.closes_at,true)));
  url('registration_url','Approved event registration / information URL',base.registration_url||base.application_url||base.url);
  add('registration_info','Participation information & eligibility',input('pub_reg_info','textarea',base.registration_info||base.eligibility||'',{rows:4}),true);
 }else{
  text('document_type','Document type or edition (optional)',base.document_type||base.file_type);
  text('author','Public author / issuing office (optional)',base.author);
  url('document_url','Approved public document URL',base.document_url||base.file_url||base.download_url||base.url||base.link);
 }
 url('image_url','Approved public image URL (optional)',media);
 text('image_alt','Image alternative text (when an image conveys information)',base.image_alt||base.alt||base.media?.alt);
 const wrapper=E('div',{},E('h3',{},kind==='article'?'News listing':kind==='event'?'Event listing':'Resource / publication'),E('p',{class:'muted'},'These fields are read by the public website. Only publish approved materials. Use the summary and page sections for the full public content.'),E('div',{class:'form-grid'},fields));
 function values(){
  const p=Object.fromEntries(Object.entries(controls).map(([k,v])=>[k,v.value.trim()]));
  for(const k of ['image_url','registration_url','document_url'])if(p[k]&&(!/^https:\/\//i.test(p[k])||!secureURL(p[k])))throw Error('Use a valid public HTTPS URL.');
  p.alt=p.image_alt;
  if(kind==='event'){
   for(const k of ['starts_at','ends_at','registration_deadline'])p[k]=p[k]?toIso(p[k]):null;
   if(p.ends_at&&!p.starts_at)throw Error('Enter a start date before setting the end date.');
   if(p.starts_at&&p.ends_at&&Date.parse(p.ends_at)<Date.parse(p.starts_at))throw Error('Event end cannot be before the start.');
   if(p.starts_at&&p.registration_deadline&&Date.parse(p.registration_deadline)>Date.parse(p.ends_at||p.starts_at))throw Error('Registration deadline cannot be after the event ends.');
   p.start_date=p.starts_at;p.date=p.starts_at;p.end_date=p.ends_at;p.closes_at=p.registration_deadline;p.url=p.registration_url;p.application_url=p.registration_url;p.format=p.event_format;
  }else if(kind!=='article'){p.url=p.document_url;p.file_url=p.document_url;p.download_url=p.document_url;}
  return p;
 }
 return {wrapper,values};
}
