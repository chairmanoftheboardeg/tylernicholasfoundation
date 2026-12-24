const key='tnf.reading.v1',paths={events:'event',news:'article',programs:'programme'};
function safe(row){
 if(!row||typeof row.title!=='string'||typeof row.url!=='string')return false;
 try{const u=new URL(row.url,location.origin),section=u.pathname.split('/')[1],item=u.searchParams.get('item');
 return Object.hasOwn(paths,section)&&u.pathname==='/'+section+'/'&&item?.startsWith(paths[section]+':')&&row.url===u.pathname+'?item='+encodeURIComponent(item)}catch{return false}
}
function read(){
 const list=JSON.parse(localStorage.getItem(key)||'[]');
 return Array.isArray(list)?list.filter(safe):[]
}
function write(list){localStorage.setItem(key,JSON.stringify(list))}
export function bookmark(action,status,row){
 if(!safe(row))return;
 const button=action('Save to My TNF',()=>{
  try{
   let list=read(),saved=list.some(x=>x.url===row.url);
   if(saved)list=list.filter(x=>x.url!==row.url);
   else list.unshift(row);
   write(list);sync();status.textContent=saved?'Removed from this browser.':'Saved on this browser.';
  }catch{status.textContent='Unable to save in this browser. Use Copy link instead.'}
 });
 function sync(){try{const active=read().some(x=>x.url===row.url);button.textContent=active?'Remove from My TNF':'Save to My TNF';button.setAttribute('aria-pressed',String(active))}catch{}}
 sync();
}
const box=document.querySelector('#reading-list');
function render(){
 box.replaceChildren();
 try{
 const rows=read();
 if(!rows.length)box.textContent='Open a news story, event or programme and choose “Save to My TNF” to keep it here.';
 for(const row of rows){
  const line=document.createElement('div'),a=document.createElement('a'),button=document.createElement('button');
  a.textContent=row.title;a.href=row.url;button.textContent='Remove';button.setAttribute('aria-label','Remove '+row.title);
  button.onclick=()=>{try{write(read().filter(x=>x.url!==row.url));render();(box.querySelector('button')||box).focus()}catch{box.textContent='Could not update this browser’s list.'}};
  line.append(a,button);box.append(line);
 }
 }catch{box.textContent='Enable browser storage to keep a reading list.'}
}
if(box){render();addEventListener('pageshow',render);addEventListener('storage',render)}
