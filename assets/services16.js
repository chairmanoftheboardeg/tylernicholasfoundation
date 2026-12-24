const form=document.querySelector('#appointment-form');
if(form){
 const {office,mode,when}=form.elements,box=document.createElement('section');
 box.className='aside9';box.hidden=true;box.setAttribute('aria-live','polite');when.closest('label').after(box);
 function update(){
  box.hidden=!office.value||!when.value;
  if(box.hidden)return;
  const date=new Date(when.value+'+04:00');
  const fmt=timeZone=>date.toLocaleString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone});
  const lines=[office.selectedOptions[0].textContent+' · '+mode.selectedOptions[0].textContent];
  if(!when.validity.valid||!Number.isFinite(date.getTime())||date.getTime()<=Date.now())lines.push('Choose a future time within 180 days.');
  else{
   lines.push(fmt('Indian/Mahe')+' · Seychelles');
   if(fmt()!==fmt('Indian/Mahe'))lines.push(fmt()+' · Your local time');
   lines.push('This time is a preference. Wait for confirmation before making arrangements.');
  }
  box.replaceChildren(...['Review your request',...lines].map((text,i)=>{const el=document.createElement(i?'p':'strong');el.textContent=text;return el}))
 }
 form.addEventListener('input',update);form.addEventListener('reset',()=>box.hidden=true);update()
}
const tools=document.querySelector('#updates16');
if(tools){
 const url='https://tyler-nicholas-foundation.online/newsletter/',channel=document.querySelector('a[href^="https://whatsapp.com/channel/"]').href;
 const msg=document.createElement('p');msg.setAttribute('role','status');
 function action(label,fn){
  const b=document.createElement('button');b.textContent=label;b.type='button';b.className='link9';b.style.cssText='cursor:pointer;font:inherit;padding:9px 12px;margin:6px 4px 0 0;border:1px solid #cedfc0;background:white;color:#365d24;border-radius:14px';
  b.onclick=async()=>{try{await fn()}catch(err){if(err.name!=='AbortError')msg.textContent='Use this public link instead — '+url}};tools.append(b)
 }
 action('Copy link',async()=>{await navigator.clipboard.writeText(url);msg.textContent='Newsletter link copied.'});
 if(navigator.share)action('Share',()=>navigator.share({title:'Tyler Nicholas Foundation Newsletter',url}));
 action('Download two-channel poster',async()=>{
  const {default:qr}=await import('./tnf-qr.js');
  const canvas=document.createElement('canvas');canvas.width=1600;canvas.height=2200;
  const c=canvas.getContext('2d');c.fillStyle='#133727';c.fillRect(0,0,1600,2200);c.textAlign='center';
  function line(s,y,size,color='#fff'){c.fillStyle=color;c.font='bold '+size+'px Arial, sans-serif';c.fillText(s,800,y,1450)}
  const img=new Image();img.src='/assets/tnf-home/mark.png';await img.decode();
  c.fillStyle='#fff';c.beginPath();c.arc(800,270,163,0,2*Math.PI);c.fill();c.drawImage(img,690,160,220,220);
  line('TYLER NICHOLAS FOUNDATION',550,52,'#cfeea5');line('Stay connected',780,144);
  line('News, programmes and events across Seychelles',900,52);
  for(const [i,link] of [url,channel].entries()){
   const code=qr(0,'M');code.addData(link);code.make();
   const n=code.getModuleCount(),step=Math.floor(610/(n+8)),x=435+i*730;
   c.fillStyle='#fff';c.fillRect(x-315,1040,630,630);c.fillStyle='#133727';
   for(let r=0;r<n;r++)for(let j=0;j<n;j++)if(code.isDark(r,j))c.fillRect(x+Math.round((j-n/2)*step),1355+Math.round((r-n/2)*step),step,step);
   c.fillStyle='white';c.font='bold 56px Arial';c.fillText(i?'WhatsApp channel':'Email newsletter',x,1770);
   c.font='39px Arial';c.fillText(i?'Scan and tap Follow.':'Scan and confirm by email.',x,1850)
  }
  line('tyler-nicholas-foundation.online/newsletter',2070,46,'#cfeea5');
  const a=document.createElement('a');a.download='TNF-updates.png';a.href=canvas.toDataURL();a.click();msg.textContent='Poster prepared with two separate QR codes.'
 });
 tools.append(msg)
}
