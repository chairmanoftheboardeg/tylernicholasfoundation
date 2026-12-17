import {RECOGNITION_TYPES,safeURL} from '../assets/tnf-involved/schema.js?v=1';
export function recognitionFields(c,base){
 const {E,label,input,select}=c;
 const consent=E('input',{type:'checkbox',checked:base.public_recognition===true});
 const type=select('recognition_type',[['','Select…'],...RECOGNITION_TYPES],base.recognition_type||'');
 const logo=input('recognition_logo','url',base.logo_url||base.image_url||base.media?.url||'',{placeholder:'https://…'});
 const url=input('recognition_website','url',base.url||base.website||'',{placeholder:'https://…'});
 const fields=E('div',{class:'form-grid'},label('Recognition category',type),label('Approved public logo (optional)',logo),label('Official website (optional)',url));
 const wrapper=E('div',{},E('h3',{},'Get Involved recognition'),E('p',{class:'muted'},'Only enable recognition after documented permission to publish the name and any logo. Do not publish private contact information or identifying details of minors. The existing partner publishing workflow still applies.'),label('Consent to public recognition has been obtained',consent),fields);
 const sync=()=>{fields.hidden=!consent.checked;fields.style.display=consent.checked?'':'none';for(const ctl of [type,logo,url])ctl.disabled=!consent.checked;};consent.addEventListener('change',sync);sync();
 function values(){
  if(!consent.checked)return {public_recognition:false,recognition_type:''};
  if(!RECOGNITION_TYPES.some(([k])=>k===type.value))throw Error('Select the public recognition category.');
  for(const ctl of [logo,url])if(ctl.value.trim()&&(!/^https:\/\//i.test(ctl.value.trim())||!safeURL(ctl.value.trim())))throw Error('Public recognition links must use valid HTTPS URLs.');
  return {public_recognition:true,recognition_type:type.value,logo_url:logo.value.trim(),url:url.value.trim()};
 }
 return {wrapper,values};
}
