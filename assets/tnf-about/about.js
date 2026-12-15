'use strict';
(()=>{
 const loader=document.getElementById('loader');
 if(loader){setTimeout(()=>{loader.classList.add('done');setTimeout(()=>loader.remove(),450)},5000);}
 const top=document.getElementById('back-top'),progress=document.getElementById('scroll-progress');
 function update(){const y=window.scrollY,max=document.documentElement.scrollHeight-innerHeight;top.hidden=y<650;progress.style.width=(max>0?Math.min(100,Math.max(0,y/max*100)):0)+'%';}
 addEventListener('scroll',update,{passive:true});addEventListener('resize',update);update();
 top.addEventListener('click',()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
 if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('arrive');observer.unobserve(e.target)}},{threshold:.08});document.querySelectorAll('.pillar,.profile,.mission-grid article,.values-grid article,.governance-grid article').forEach(e=>observer.observe(e));}
})();
