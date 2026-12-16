'use strict';
(() => {
  const api = 'https://agdrqqqxajuippcfzcza.supabase.co';
  const key = 'sb_publishable_Urm-4JzpUyIOPCZUDeigFQ_jPyBj9mt';
  const section = document.getElementById('additional-programmes');
  const list = document.getElementById('additional-programmes-list');
  const menu = document.getElementById('additional-programmes-link');
  if (!section || !list || !menu) return;
  const flagshipAliases = new Set(['foodshare','food-share-seychelles','foodshare-seychelles','snmun','seychelles-national-model-united-nations','pulse','project-pulse']);
  const str = value => typeof value === 'string' ? value.trim() : '';
  const slugify = value => str(value).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const obj = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const sections = body => Array.isArray(body.sections) ? body.sections.filter(s=>s && typeof s==='object') : [];
  function safeURL(value) {
    if (!str(value)) return null;
    try {
      const u = new URL(value,location.href);
      if (u.username || u.password || !(u.protocol === 'https:' || (u.origin === location.origin && u.protocol === 'http:'))) return null;
      return u;
    } catch { return null; }
  }
  function element(tag, value, className) {
    const node = document.createElement(tag);
    if (value !== undefined) node.textContent = value;
    if (className) node.className = className;
    return node;
  }
  function image(url, alt, className) {
    const parsed = safeURL(url);
    if (!parsed) return null;
    const img = element('img',undefined,className);
    img.alt = str(alt);
    img.loading = 'lazy'; img.decoding = 'async'; img.referrerPolicy = 'no-referrer';
    img.addEventListener('error',()=>{const parent=img.parentElement;img.remove();if(parent?.classList.contains('additional-entry'))parent.classList.remove('has-image');},{once:true});
    img.src = parsed.href;
    return img;
  }
  function link(label, url) {
    const parsed = safeURL(url);
    if (!parsed) return null;
    const a = element('a',label,'link');
    a.href = parsed.href;
    if (parsed.origin !== location.origin) {a.target = '_blank';a.rel = 'noopener noreferrer';}
    return a;
  }
  function programmeArticle(row) {
    const body = obj(row.body), content = sections(body), article = element('article',undefined,'additional-entry');
    const media = obj(body.media), firstMedia = content.find(s=>['image','hero'].includes(s.type)&&str(obj(s.media).url));
    const cover = image(body.logo_url || body.image_url || media.url || obj(firstMedia?.media).url, body.alt || media.alt || obj(firstMedia?.media).alt || row.title, 'additional-image');
    if (cover) {article.classList.add('has-image');article.append(cover);}
    const copy = element('div'), summary = str(row.summary) || str(body.description) || str(body.text);
    copy.append(element('h3',row.title));
    if (summary) copy.append(element('p',summary));
    const details = element('details',undefined,'additional-details');
    details.append(element('summary','Read more about '+row.title));
    for (const sec of content) {
      const info = element('div');
      if (str(sec.heading)) info.append(element('h4',str(sec.heading)));
      if (str(sec.text) && str(sec.text) !== summary) info.append(element('p',str(sec.text)));
      const mediaInfo = obj(sec.media);
      if (sec!==firstMedia || !cover) {
        if (['image','hero'].includes(sec.type)) {
          const pic=image(mediaInfo.url,mediaInfo.alt);
          if(pic)info.append(pic);
        } else if (sec.type==='video') {
          const src=safeURL(mediaInfo.url);
          if(src){const video=element('video');video.src=src.href;video.controls=true;video.preload='none';info.append(video);}
        }
      }
      if (Array.isArray(sec.items)) {
        const ul=element('ul');
        for (const item of sec.items) {
          const text=str(typeof item==='string'?item:obj(item).title);
          if(text) ul.append(element('li',text));
        }
        if(ul.childElementCount) info.append(ul);
      }
      const a=link(str(sec.link_label)||'Learn more',sec.link);
      if(a)info.append(a);
      if(info.childElementCount)details.append(info);
    }
    if (details.childElementCount>1)copy.append(details);
    const url = link('Learn more',body.url || body.link || body.website);
    if(url)copy.append(url);
    article.append(copy);
    return article;
  }
  // CMS grants anonymous readers access only to the published snapshot. Drafts and
  // edits remain in the authenticated Management Portal.
  async function load() {
    const controller = new AbortController(), timeout = setTimeout(()=>controller.abort(),9000);
    try {
      const rows=[];
      for (let offset=0;;offset+=100) {
        const url=new URL(api+'/rest/v1/tnf_published_content');
        for (const [k,v] of Object.entries({select:'kind,slug,title,summary,body,published_at',language:'eq.en',kind:'eq.programme',order:'published_at.desc,slug.asc',limit:'100',offset:String(offset)}))url.searchParams.set(k,v);
        const response=await fetch(url,{headers:{apikey:key,Accept:'application/json'},credentials:'omit',cache:'no-store',signal:controller.signal});
        if(!response.ok)throw new Error('HTTP '+response.status);
        const batch=await response.json();
        if(!Array.isArray(batch))throw new Error('Invalid programme response');
        rows.push(...batch);
        if(batch.length<100)break;
      }
      const seen = new Set();
      const programmes = rows.filter(row=>{
        if(!row || row.kind!=='programme' || !str(row.title) || !str(row.slug)) return false;
        const slug=slugify(row.slug);
        if(flagshipAliases.has(slug)||flagshipAliases.has(slugify(row.title))||seen.has(slug))return false;
        seen.add(slug);return true;
      });
      if (!programmes.length) return;
      list.replaceChildren(...programmes.map(programmeArticle));
      section.hidden=false;
      menu.hidden=false;
    } catch(err) {
      console.warn('TNF programmes unavailable:',err.message);
    } finally {clearTimeout(timeout);}
  }
  load();
})();
