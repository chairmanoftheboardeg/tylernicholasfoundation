export const ROLE_TYPES=Object.freeze([['permanent','Permanent role'],['part-time','Part-time role'],['internship','Internship'],['temporary','Temporary role']]);
export const RECOGNITION_TYPES=Object.freeze([['volunteer','Volunteer'],['donor','Donor'],['sponsor','Sponsor'],['institutional-partner','Institutional partner']]);
export const str=v=>typeof v==='string'?v.trim():'';
export const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
const slug=v=>str(v).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export function roleType(v){const k=slug(v),a={'permanent-role':'permanent','full-time':'permanent','part-time-role':'part-time','intern':'internship','internships':'internship','temporary-role':'temporary','fixed-term':'temporary'};return ROLE_TYPES.some(([id])=>id===k)?k:a[k]||'';}
export function roleRecord(row){if(!row||row.kind!=='opportunity'||!str(row.title)||!str(row.slug))return null;const b=obj(row.body);const k=slug(b.category||b.type);if(!['career','careers','job','jobs','vacancy','employment','job-vacancy'].includes(k))return null;
 const raw=str(b.deadline||b.closes_at||b.ends_at),value=raw?Date.parse(/^\d{4}-\d{2}-\d{2}$/.test(raw)?raw+'T23:59:59+04:00':raw):null;
 if(raw&&!Number.isFinite(value))return null;
 // Do not mislabel an existing explicitly paid job as unpaid.
 const comp=slug(b.compensation||b.pay||b.funding||b.funding_coverage);
 if(['paid','paid-stipend','stipend','salary','fully-funded','partially-funded'].includes(comp))return null;
 return {slug:str(row.slug),title:str(row.title),summary:str(row.summary)||str(b.description)||str(b.text),type:roleType(b.employment_type||b.role_type),department:str(b.department),location:str(b.location||b.country),eligibility:str(b.eligibility),description:str(b.description),deadline:value,apply:str(b.application_url||b.url||b.link),sections:Array.isArray(b.sections)?b.sections:[],published:Date.parse(row.published_at)||0};
}
export const active=(r,now=Date.now())=>r&&(r.deadline===null||r.deadline>now);
export function recognitionRecord(row){if(!row||row.kind!=='partner'||!str(row.title))return null;const b=obj(row.body);if(b.public_recognition!==true||!RECOGNITION_TYPES.some(([k])=>k===b.recognition_type))return null;return {title:str(row.title),type:b.recognition_type,logo:str(b.logo_url||b.image_url||obj(b.media).url),url:str(b.url||b.website)};}
export const label=(list,key)=>list.find(([id])=>id===key)?.[1]||'';
export function safeURL(value,base='https://tyler-nicholas-foundation.online/'){if(!str(value))return null;try{const u=new URL(value,base);return !u.username&&!u.password&&(u.protocol==='https:'||(u.origin===new URL(base).origin&&u.protocol==='http:'))?u.href:null;}catch{return null;}}
export function volunteerMessage(data){
 const minor=data.age_group==='13–17';
 if(!['13–17','18 or above'].includes(data.age_group))throw Error('Select an eligible age group.');
 if(minor&&(!str(data.guardian)||data.guardian_consent!==true))throw Error('Parent or legal guardian consent is required for volunteers under 18.');
 return ['Dear Volunteer & Mentorship team,','','I would like to submit a volunteering application.','Applicant name: '+data.applicant,'Age group: '+data.age_group,(minor?'Parent / guardian email: ':'Contact email: ')+data.email,'Preferred area: '+data.area,'Availability: '+data.availability,'Skills and interests: '+data.interests,...(minor?['','Parent / guardian name: '+data.guardian,'Parent / guardian consent: I confirm that I am the applicant’s parent or legal guardian and consent to their application and age-appropriate volunteering, subject to the Foundation’s review and safeguarding arrangements. I agree to be contacted to confirm consent and placement details.']:[]),'','I understand that this request is subject to review and placement approval.'].join('\n');
}
