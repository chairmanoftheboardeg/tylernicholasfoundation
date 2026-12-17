import {ROLE_TYPES,roleType} from '../assets/tnf-involved/schema.js?v=1';
import {CATEGORIES,CAREER_CATEGORIES,FUNDING,FORMATS,category,funding,age,slug,str,safeURL,deadline} from '../assets/tnf-opportunities/schema.js?v=1';
// Called by the existing versioned CMS editor. Extra JSON remains available for other content.
export function opportunityFields(c,base){
 const {E,label,input,select,localDate,toIso}=c;
 const field=(id,name,ctl)=>({id,name,ctl});
 const existingDeadline=deadline(base.deadline||base.closes_at||base.ends_at);
 const dropdown=(id,options,value)=>select(id,[['','Select…'],...options],value||'');
 const list=[
 field('category','Category',dropdown('opp_category',[...CATEGORIES,...CAREER_CATEGORIES],category(base.category||base.type))),
 field('employment_type','Role type (TNF careers)',dropdown('opp_role_type',ROLE_TYPES,roleType(base.employment_type||base.role_type))),
 field('department','Office / department (TNF careers)',input('opp_department','text',base.department||'',{maxlength:200})),
 field('organisation','Organising institution',input('opp_org','text',base.organisation||base.organization||base.organiser||'',{maxlength:250})),
 field('country','Country / region',input('opp_country','text',base.country||'',{maxlength:120,placeholder:'e.g. Seychelles, or International'})),
 field('location','Specific location',input('opp_location','text',base.location||'',{maxlength:200})),
 field('delivery_format','Delivery format',dropdown('opp_format',FORMATS,slug(base.delivery_format||base.format)||'not-specified')),
 field('funding','Funding coverage',dropdown('opp_funding',FUNDING,funding(base.funding||base.funding_coverage))),
 field('funding_details','Funding details',input('opp_fund_detail','textarea',base.funding_details||'',{rows:3})),
 field('age_min','Minimum age (optional)',input('opp_min','number',base.age_min??base.min_age??'',{min:0,max:120,step:1})),
 field('age_max','Maximum age (optional)',input('opp_max','number',base.age_max??base.max_age??'',{min:0,max:120,step:1})),
 field('eligibility','Eligibility requirements',input('opp_eligibility','textarea',base.eligibility||'',{rows:4})),
 field('deadline','Application deadline (Seychelles time, optional)',input('opp_deadline','datetime-local',existingDeadline!==null?localDate(new Date(existingDeadline).toISOString()):'',{})),
 field('description','Detailed description',input('opp_description','textarea',base.description||base.text||'',{rows:5})),
 field('application_mode','Application method',select('opp_mode',[['external','External organising institution'],['internal','TNF application form']],base.application_mode==='internal'?'internal':'external')),
 field('application_url','Official application / approved TNF form URL',input('opp_url','url',base.application_url||base.url||base.link||'',{placeholder:'https://…'})),
 field('source_url','Official source URL (optional)',input('opp_source','url',base.source_url||'',{placeholder:'https://…'})),
 field('featured','Feature this opportunity',E('input',{type:'checkbox',checked:base.featured===true}))
 ];
 const wrappers={};const grid=E('div',{class:'form-grid'},list.map(({id,name,ctl})=>{const wrapper=label(name,ctl);wrappers[id]=wrapper;if(['funding_details','eligibility','description','application_url','source_url'].includes(id))wrapper.classList.add('span');return wrapper;}));
 const wrapper=E('div',{},E('h3',{},'Opportunity listing'),E('p',{class:'muted'},'These fields use the same categories and funding options as the public Opportunity Hub. Keep the detailed description and eligibility accurate. For TNF applications, supply the approved hosted form URL.'),grid);
 const note=E('p',{class:'muted'},'All TNF careers are unpaid. Choose the role type and enter the application deadline if applicable.');
 wrapper.append(note);
 const controls=Object.fromEntries(list.map(({id,ctl})=>[id,ctl]));
 const sync=()=>{const career=controls.category.value==='career';for(const id of ['employment_type','department']){wrappers[id].hidden=!career;wrappers[id].style.display=career?'':'none';controls[id].disabled=!career;}for(const id of ['funding','funding_details']){wrappers[id].hidden=career;wrappers[id].style.display=career?'none':'';controls[id].disabled=career;}note.hidden=!career;};
 controls.category.addEventListener('change',sync);sync();
 function values(){
  const p={};
  for(const {id,ctl} of list){p[id]=id==='featured'?!!ctl.checked:ctl.value.trim();}
  if(!p.category)throw Error('Select an opportunity category.');
  if(p.category==='career'){if(!roleType(p.employment_type))throw Error('Select the career role type.');p.compensation='unpaid';p.funding='not-specified';p.funding_details='';}
  else{p.employment_type='';p.compensation='';p.department='';}
  for(const k of ['age_min','age_max']){const n=age(p[k]);if(p[k]!==''&&n===null)throw Error('Age must be a whole number from 0 to 120.');p[k]=n;}
  if(p.age_min!==null&&p.age_max!==null&&p.age_min>p.age_max)throw Error('Minimum age must not exceed maximum age.');
  for(const k of ['application_url','source_url'])if(p[k]&&(!safeURL(p[k])||!p[k].startsWith('https://')))throw Error('Use a valid HTTPS link.');
  p.deadline=p.deadline?toIso(p.deadline):null;
  if(p.deadline&&!Number.isFinite(Date.parse(p.deadline)))throw Error('Enter a valid application deadline.');
  p.funding=p.funding||'not-specified';p.delivery_format=p.delivery_format||'not-specified';
  // Legacy keys used by homepage listings stay synchronized.
  p.url=p.application_url;
  p.closes_at=p.deadline;
  p.ends_at=p.deadline;
  p.type=p.category;
  return p;
 }
 return {wrapper,values};
}
