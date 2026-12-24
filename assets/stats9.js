import {LAUNCH_CONFIG as config} from './tnf-launch/config.js?v=9';
const region=document.querySelector('#numbers9');
let pending=false,last=0;
async function update(){
 if(!region||document.hidden||pending||Date.now()-last<55000)return;
 pending=true;last=Date.now();
 try{
 const r=await fetch(config.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:'{"action":"stats9"}',credentials:'omit',signal:AbortSignal.timeout(12000)});
 if(!r.ok)throw Error();
 const data=await r.json(),items=[];
 for(const [key,label,url] of [['today','Page views today'],['month','Page views · 30 days'],['news','Published news','/news/'],['events','Upcoming events','/events/']]){
 if(!Number.isSafeInteger(data[key])||data[key]<0||(!url&&!data.since))continue;
 const group=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
 const text=url?document.createElement('a'):dt;if(url){text.href=url;dt.append(text)}
 text.textContent=label+(url?' ↗':'');dd.textContent=data[key].toLocaleString('en-GB');
 group.append(dt,dd);items.push(group)
 }
 region.querySelector('dl').replaceChildren(...items);
 region.querySelector('small').textContent=(data.since?'Recorded views in this period from '+new Date(data.since+'T00:00:00Z').toLocaleDateString('en-GB',{timeZone:'Indian/Mahe',day:'numeric',month:'short'})+'. ':'')+'Updated '+new Date().toLocaleTimeString('en-GB',{timeZone:'Indian/Mahe',hour:'2-digit',minute:'2-digit'})+' SCT';
 region.hidden=!items.length;
 }catch{region.hidden=true}finally{pending=false}
}
update();setInterval(update,60000);document.addEventListener('visibilitychange',update);
