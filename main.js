'use strict';
(() => {
const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const pad = n => String(n).padStart(2,'0');
const mod = (i,length) => (i % length + length) % length;
const icon = (name,extra='') => '<svg class="ic '+extra+'" aria-hidden="true"><use href="#'+name+'"/></svg>';
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const {series,disciplines,features} = window.portfolio;
const works = {...window.works};
for (const [key,{title,artist,w=3,h=4,format='海报设计'}] of Object.entries(window.editions)) {
  if(works[key])continue;
  works[key]={title,model:format+' · 概念应用',w,h,source:artist};
}
const albums = new Map(series.map(s=>[s.id,s]));
const lookup = new Map();
series.forEach(s=>s.pieces.forEach(([key,note],i)=>lookup.set(key,{s,i,key,note})));
// The template can keep a recorded workflow image separate from a revised gallery image.
for(const [key,work] of Object.entries(works)){
  if(!work.exampleFor)continue;
  const origin=lookup.get(work.exampleFor);
  if(!origin)continue;
  const s={...origin.s,id:key,focus:'ComfyUI 工作流记录',title:work.seriesName||origin.s.title,
    en:'Workflow Archive',intro:'这里保留了这次工作流使用的图像，方便对照当时的节点与参数。',pieces:[[key,work.recordNote]]};
  lookup.set(key,{s,i:0,key,note:work.recordNote});
}
const ratio = key => works[key].w/works[key].h;
const isCover = key => !!works[key].src?.startsWith('covers/');
const preview = key => 'thumbs/'+key+'.webp';
const viewer = $('#viewer');
const bar = $('#masthead'), menu = $('#menu');
const index = $('#visual'), archive = $('#archive');
let filter = 'all', view = 'series', subject='';
let featured=0,displayed=0,requestSerial=0;
let opened = null, exhibition, studio;
// The public build supplies small previews. Offline and edited copies use the same
// request policy with their original two sizes, including blob: URLs in the editor.
const assets=window.folioImages||{mini:{},mid:{},tiny:{},intro:{}};
const nearWidth=key=>assets.mini[key]?'mini/'+key+'.webp':preview(key);
const hintFor=key=>assets.intro[key]||assets.tiny[key]||'';
const economy=()=>navigator.connection?.saveData||/^(slow-)?2g$/.test(navigator.connection?.effectiveType||'');
const bestSeen=new Map();
function remember(key,img){
  if(!img.naturalWidth)return;
  const last=bestSeen.get(key);
  if(!last||last.width<img.naturalWidth)bestSeen.set(key,{src:img.currentSrc||img.src,width:img.naturalWidth});
}
function sourceFor(key,px){
  const {thumb,src}=works[key];
  if(!thumb)return src;
  if(assets.mini[key]&&px<=assets.mini[key]*1.04)return nearWidth(key);
  if(px<=thumb*1.07)return preview(key);
  if(assets.mid[key]&&px<=assets.mid[key]*1.09)return 'screen/'+key+'.webp';
  return src;
}
// Never request a full artwork just to populate a card. Account for the image's
// crop and pixel density after grid layout, including live poster compositions.
function loadPhoto(img){
  const key=img.dataset.photo, work=works[key];
  if(!work||!img.isConnected)return;
  const maxDensity=economy()?1.15:2;
  const size=Math.max(img.clientWidth,img.clientHeight*work.w/work.h);
  if(!size&&photoObserver)return;
  const pixels=Math.ceil((size||320)*Math.min(devicePixelRatio||1,maxDensity));
  const cached=bestSeen.get(key);
  const target=cached&&cached.width>=pixels*.98?cached.src:sourceFor(key,pixels);
  if(img.getAttribute('src')===target&&!img.dataset.fallback)return;
  img.loading='eager';
  img.decoding='async';
  img.setAttribute('fetchpriority',img.getBoundingClientRect().top<innerHeight?'auto':'low');
  img.onload=()=>{remember(key,img);img.removeAttribute('data-fallback')};
  img.onerror=()=>{
    const fallback=work.thumb?preview(key):'';
    img.dataset.fallback='true';
    if(fallback&&img.getAttribute('src')!==fallback){img.src=fallback;return}
    img.onerror=img.onload=null;
    const low=hintFor(key);
    if(low)img.src=low;
  };
  img.src=target;
}
const photoObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
  for(const item of entries)if(item.isIntersecting)loadPhoto(item.target);
},{rootMargin:'310px 0px 420px 0px'}):null;

// Container units need measured dimensions on older WebViews. Observe only these
// containers, release replaced projects, and avoid per-frame document reads.
const measureLegacy=!CSS.supports('width','1cqw');
const boxQuery='.project-art,.flow-art,.sheet,.sample-art.print,#stage';
function sizeBox(el,w,h){
  if(w)el.style.setProperty('--cw',w/100+'px');
  if(h)el.style.setProperty('--ch',h/100+'px');
}
const boxObserver=measureLegacy&&typeof ResizeObserver==='function'?new ResizeObserver(entries=>{
  for(const {target,contentRect} of entries)sizeBox(target,contentRect.width,contentRect.height);
}):null;
function observeContent(node,add){
  if(node.nodeType!==1)return;
  const selector=measureLegacy?'img[data-photo],'+boxQuery:'img[data-photo]';
  const observe=el=>{
    if(el.tagName==='IMG'){
      if(photoObserver)photoObserver[add?'observe':'unobserve'](el);
      else if(add)loadPhoto(el);
    }else if(boxObserver)boxObserver[add?'observe':'unobserve'](el);
    else if(add)sizeBox(el,el.clientWidth,el.clientHeight);
  };
  if(node.matches(selector))observe(node);
  node.querySelectorAll(selector).forEach(observe);
}
const changes=new MutationObserver(records=>{
  for(const change of records){
    change.removedNodes.forEach(el=>observeContent(el,false));
    change.addedNodes.forEach(el=>observeContent(el,true));
  }
});
changes.observe(document.body,{subtree:true,childList:true});
observeContent(document.body,true);
// Older WebViews cannot apply the html:has(dialog[open]) scroll lock.
if(!CSS.supports('selector(html:has(dialog[open]))')){
  const lock=new MutationObserver(()=>document.documentElement.classList.toggle('dialog-visible',!!$('dialog[open]')));
  $$('dialog').forEach(d=>lock.observe(d,{attributes:true,attributeFilter:['open']}));
}
let resizeImages;
window.addEventListener('resize',()=>{
  clearTimeout(resizeImages);
  resizeImages=setTimeout(()=>{
    if(measureLegacy&&!boxObserver)$$(boxQuery).forEach(el=>sizeBox(el,el.clientWidth,el.clientHeight));
    $$('img[data-photo]').forEach(img=>{
      const r=img.getBoundingClientRect();
      if(r.bottom>0&&r.top<innerHeight&&r.width)loadPhoto(img);
    });
  },240);
});
function thumbnail(key, size, loading='lazy', alt=works[key].title) {
  function photo(id){
    const {w,h,thumb,src}=works[id];
    const tiny=hintFor(id);
    const url=loading==='eager'?(assets.intro[id]||(thumb?nearWidth(id):src)):tiny;
    const attr=url?' src="'+url+'"':'';
    const deferred=loading==='eager'?'':' data-photo="'+id+'"';
    return '<img'+attr+deferred+' width="'+w+'" height="'+h+'" alt="'+alt+'" decoding="async" draggable="false">';
  }
  return works[key].source?window.printLayout(key,false,loading,photo):photo(key);
}
function pressed(nodes, active) {
  nodes.forEach(node=>node.setAttribute('aria-pressed',String(node===active)));
}
function entrance(element,offset=12) {
  if (motion.matches || !element.animate) return;
  element.getAnimations().filter(a=>a.id==='enter').forEach(a=>a.cancel());
  element.animate([{opacity:.25,transform:'translateY('+offset+'px)'},{opacity:1,transform:'none'}],
    {id:'enter',duration:440,easing:'cubic-bezier(.22,.68,.22,1)'});
}
function swipe(el, fn, enabled=()=>true) {
  let point;
  el.addEventListener('touchstart',event=>{
    point=event.touches.length===1 && enabled() && !event.target.closest('a,button,input')?event.touches[0]:null;
  },{passive:true});
  el.addEventListener('touchcancel',()=>{point=null});
  el.addEventListener('touchend',event=>{
    if (!point || !enabled()) return;
    const dx=event.changedTouches[0].clientX-point.clientX,dy=event.changedTouches[0].clientY-point.clientY;
    point=null;
    if(Math.abs(dx)>46 && Math.abs(dx)>1.6*Math.abs(dy))fn(dx<0?1:-1);
  },{passive:true});
}
function writeAddress(hash,push=false,state=null) {
  try {history[push?'pushState':'replaceState'](state,'',hash);return true}
  catch {return false} // Some offline readers disallow History writes.
}
function setMenu(on){
  menu.setAttribute('aria-expanded',String(on));
  menu.setAttribute('aria-label',on?'关闭菜单':'打开菜单');
  bar.classList.toggle('open',on);
}
menu.addEventListener('click',()=>setMenu(!bar.classList.contains('open')));
document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)});
document.addEventListener('focusin',e=>{if(!bar.contains(e.target))setMenu(false)});
const navLinks = $$('#navigation a');
const sections = navLinks.map(a=>$(a.hash));
let scheduled = false;
function updateBar(){
  scheduled=false;
  if(viewer.open) return;
  const threshold=bar.offsetHeight+4;
  bar.classList.toggle('solid',scrollY>Math.max(threshold,innerHeight*.16));
  const bottom = scrollY+innerHeight>=document.documentElement.scrollHeight-2;
  let current=sections.length-1;
  while(!bottom&&current>0&&sections[current].getBoundingClientRect().top>=innerHeight*.35)current--;
  navLinks.forEach((link,i)=>{
    if(current===i)link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll',()=>{
  if(!scheduled) {scheduled=true;requestAnimationFrame(updateBar)}
},{passive:true});
// Keep one decoded image on screen throughout a transition. A slow or failed
// download may delay a transition but must never replace a valid slide with a blank.
const covers=[$('.hero-art')];
const portraitHero=matchMedia('(max-aspect-ratio:4/5)');
const compactDesktop=matchMedia('(max-width:1560px) and (max-height:940px) and (max-resolution:1.25dppx)');
const compactPhone=matchMedia('(max-width:640px)');
const heroKey=n=>portraitHero.matches&&works[features[n][3]]?features[n][3]:features[n][1];
function heroSource(key){
  const compact=portraitHero.matches?compactPhone.matches:compactDesktop.matches;
  return assets.mid[key]&&(compact||economy())?'screen/'+key+'.webp':works[key].src;
}
function attachArt(n,img,priority='high'){
  const key=heroKey(n),work=works[key],s=albums.get(features[n][0]);
  const url=heroSource(key);
  if(img.dataset.requested===url&&img.dataset.failed!=='true'){
    if(priority==='high')img.setAttribute('fetchpriority','high');
    return;
  }
  img.dataset.requested=url;img.dataset.key=key;delete img.dataset.failed;
  img.alt='《'+s.title+'》'+work.title;
  img.style.setProperty('--pos',(portraitHero.matches?50:features[n][2])+'%');
  img.setAttribute('fetchpriority',priority);img.decoding='async';
  img.width=work.w;img.height=work.h;
  const low=hintFor(key);
  if(low&&n!==0)img.style.backgroundImage='url("'+low+'")';
  const targets=[...new Set([url,assets.mid[key]?'screen/'+key+'.webp':'',preview(key),low].filter(Boolean))];
  let part=0;
  img.onload=()=>{
    remember(key,img);
    img.style.backgroundImage='';
    if(n===0)$('#slides').classList.add('ready');
    img.dataset.failed=String(part>0);
  };
  img.onerror=()=>{
    if(++part<targets.length)img.src=targets[part];
    else {img.dataset.failed='true';img.onerror=null}
  };
  if(img.getAttribute('src')!==url||img.complete&&!img.naturalWidth)img.src=url;
  else if(img.complete)img.onload();
}
function refreshHero(n){
 const key=heroKey(n),s=albums.get(features[n][0]);
 $('#hero-open').href='#work/'+key;
 $('#home').dataset.art=key;
 $('#home').dataset.story=s.id;
 $('#masthead').classList.toggle('porcelain',key==='celadon');
 $('#hero-open').innerHTML='浏览组图 <span>'+pad(s.pieces.length)+'</span>'+icon('out');
}
attachArt(0,covers[0]);refreshHero(0);
function refreshSize(){
  attachArt(displayed,covers[displayed]);
  if(featured!==displayed)attachArt(featured,covers[featured]);
  refreshHero(displayed);exhibition?.resizeCover?.();
}
for(const query of [portraitHero,compactDesktop,compactPhone])query.addEventListener('change',refreshSize);
function coverArt(n,priority='high'){
  if(!covers[n]){
    const img=new Image();
    img.className='hero-art';img.draggable=false;
    img.setAttribute('aria-hidden','true');
    $('#slides').append(img);
    covers[n]=img;
  }
  attachArt(n,covers[n],priority);
  return covers[n];
}
function primeFeature(n){
  if(!economy()&&!document.hidden)coverArt(mod(n,features.length),'low');
}
$('#feature-list').innerHTML=features.map(([id,key,pos],i)=>
  '<button style="--pos:'+pos+'%" aria-label="切换至'+albums.get(id).title+'" data-feature="'+i+'" aria-pressed="'+(i===0)+'">'+
  thumbnail(key,null,'eager','')+'</button>'
).join('');
const featureButtons=$$('#feature-list button');
$('#feature-total').textContent=pad(features.length);
function animateTitle(){
  if(motion.matches || !Element.prototype.animate)return;
  Array.from($('#hero-live').children).forEach((el,i)=>{
    el.getAnimations().forEach(a=>a.cancel());
    el.animate([{opacity:.18,transform:'translateY(14px)'},{opacity:1,transform:'none'}],
      {duration:510,delay:i*46,fill:'backwards',easing:'cubic-bezier(.25,.74,.2,1)'});
  });
}
function selectFeature(n,manual=true) {
  n=mod(n,features.length);
  if(manual)exhibition?.manualSelect();
  if(n===featured)return;
  const version=++requestSerial;
  const dir=mod(n-displayed,features.length)>features.length/2?-1:1;
  featured=n;
  const [id]=features[n],album=albums.get(id),art=coverArt(n);
  featureButtons.forEach((btn,i)=>btn.classList.toggle('pending',i===n&&(!art.complete||!art.naturalWidth)));
  const swap=()=>{
    if(version!==requestSerial||!art.naturalWidth)return;
    featureButtons[n].classList.remove('pending');
    if(displayed===n)return;
    displayed=n;
    $('#feature-number').textContent=pad(n+1);
    pressed(featureButtons,featureButtons[n]);
    const old=$('.hero-art.active');
    covers.forEach(img=>{
      img.classList.toggle('active',img===art);
      img.setAttribute('aria-hidden',String(img!==art));
    });
    $('#hero-title').textContent=album.title;
    $('#hero-kind').textContent=disciplines[album.type];
    $('#hero-focus').textContent=album.focus;
    $('#hero-en').textContent=album.en;
    refreshHero(n);
    if(exhibition)exhibition.transition(old,art,n,dir);else animateTitle();
  };
  const ready=()=>art.decode?art.decode().then(swap,()=>{if(art.complete)swap()}):swap();
  if(art.complete&&art.naturalWidth)ready();
  else {
    const fail=()=>{
      if(art.dataset.failed!=='true')return;
      art.removeEventListener('error',fail);
      if(version===requestSerial){featured=displayed;featureButtons[n].classList.remove('pending')}
    };
    art.addEventListener('error',fail);
    art.addEventListener('load',()=>{art.removeEventListener('error',fail);ready()},{once:true});
  }
}
featureButtons.forEach((btn,i)=>{
  btn.onclick=()=>selectFeature(i);
  const caption=$('.strip-label');
  const hint=()=>{caption.textContent=albums.get(features[i][0]).title;caption.classList.add('visible')};
  const clear=()=>caption.classList.remove('visible');
  btn.addEventListener('pointerenter',hint);btn.addEventListener('focus',hint);
  btn.addEventListener('pointerleave',clear);btn.addEventListener('blur',clear);
  let hoverTimer;
  btn.onpointerenter=()=>{hoverTimer=setTimeout(()=>primeFeature(i),140)};
  btn.onpointerleave=()=>clearTimeout(hoverTimer);
  btn.onfocus=()=>primeFeature(i);
});
$('#feature-prev').onclick=()=>selectFeature(featured-1);
$('#feature-next').onclick=()=>selectFeature(featured+1);
swipe($('#home'),delta=>selectFeature(featured+delta));
$('#hero-open').onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  launch($('#hero-open').hash.slice(6),'all',false,$('#hero-open'));
};
// All three views read the same catalogue. Each piece has one permanent ID.
const filters=$('#filters');
filters.innerHTML=Object.entries({all:'全部',...disciplines}).map(([id,label])=>
  '<button data-filter="'+id+'" aria-pressed="'+(id==='all')+'">'+label+'</button>'
).join('');
const categories=$$('#filters button'),modes=$$('#views [data-view]');
function selectedAlbums(category=filter) {
  return series.filter(s=>category==='all'||s.type===category);
}
function layout(){
  return innerWidth<=650?'small':innerWidth<=980?'medium':'wide';
}
let screenSize=layout();
function imageTile(key, share, single=false) {
  const a=works[key];
  const title=single?a.title:lookup.get(key).s.title+' · '+a.title;
  const size=Math.min(100,Math.ceil(share*100*(screenSize==='wide'?1.3:1.12)));
  const image=thumbnail(key,size+'vw','lazy','');
  const inner=image+'<span class="view-icon">'+icon('out')+'</span>';
  const tile='class="tile'+(isCover(key)?' identity':'')+'" style="--ratio:'+ratio(key)+'"';
  const target='href="#work/'+key+'" data-key="'+key+'" aria-label="查看'+title+'"';
  if(single)return '<a class="single" style="--ratio:'+ratio(key)+'" '+target+'><span '+tile+'>'+inner+'</span><small>'+a.title+'</small></a>';
  return '<a '+tile+' '+target+'>'+inner+'</a>';
}
// Group consecutive pictures into rows of comparable heights without cropping any frame.
function justified(items,target,getRatio){
  const n=items.length,score=[0],start=[];
  for(let j=1;j<=n;j++){
    score[j]=Infinity;
    let total=0;
    for(let i=j-1;i>=0;i--){
      total+=getRatio(items[i]);
      const error=Math.pow((target-total)/target,2);
      const cost=score[i]+error+(total>1.65*target && i!==j-1?1:0);
      if(cost<score[j]){score[j]=cost;start[j]=i}
      if(total>target*1.85)break;
    }
  }
  const rows=[];
  for(let j=n;j>0;j=start[j])rows.unshift(items.slice(start[j],j));
  return rows;
}
const sumRatio=keys=>keys.reduce((sum,k)=>sum+ratio(k),0);
function seriesFeature(s,num){
  const keys=s.pieces.map(([key])=>key);
  const target=screenSize==='small'?1.87:screenSize==='medium'?3.13:3.44;
  const rows=justified(keys,target,ratio);
  const first=keys[0];
  const label='<div class="series-description">'+
    '<span class="series-id">'+pad(num+1)+' <em class="script">'+s.en+'</em></span>'+
    '<span class="eyebrow">'+s.focus+'<span>/</span>'+keys.length+' 幅</span>'+
    '<h3>'+s.title+'</h3>'+
    '<p>'+s.intro+'</p><div class="series-links"><a class="under" href="'+indexUrl(s.type,s.id)+'" data-browse="'+s.type+'" data-topic="'+s.id+'">完整组图 '+icon('out')+'</a>'+
    '<a class="under" href="#work/'+first+'" data-key="'+first+'">全屏看图 '+icon('zoom')+'</a></div></div>';
  const art=rows.map(row=>{
    const total=sumRatio(row);
    return '<div class="plates">'+row.map(key=>imageTile(key,ratio(key)/total*(screenSize==='wide'?.7:1))).join('')+'</div>';
  }).join('');
  return '<article class="series-feature" data-series="'+s.id+'"><div class="feature-art">'+art+'</div>'+label+'</article>';
}
// The index is a table of contents. Every photograph has a single permanent home.
const typeKeys=Object.keys(disciplines);
const themes=$('#themes');
const previewSets={
 lion:['lioneye','lionlook','lionrise'],
 celadon:['celadon','earring','couture'],seasons:['p01_iris','p02_citrus','p03_smoke','p04_ice'],cobalt:['cobalt','headset','vial'],
 tide:['whale','tunnel','plane'],glide:['runup','height','soar'],night:['arcade','ride','rain'],birds:['r03_cedar','r01_mail','r02_opera'],ink:['koi','pavilion','swan'],
 eclipse:['stair','moth','curtain'],myths:['m15_whale','m30_dragon','m27_dune'],
 silk:['spin','gaze','rest'],bamboo:['leap','bamboo-portrait','turn'],vermilion:['m14_veil','m13_snow','redwalk'],dream:['m28_abyss','m10_lantern','redkoi'],
 water:['oculus','s02_court','yard'],earth:['colonnade','skywell','twilight'],editions:['print-lunar','ballet','print-tide'],books:['lion-fold','glaze-book','programme'],objects:['scent-index','sea-mail','wing-stamps']
};
const peek=(s,max)=>[...new Set([...(previewSets[s.id]||[]),s.cover,...s.pieces.map(([k])=>k)])]
 .filter(k=>s.pieces.some(([key])=>key===k)).slice(0,max);
const indexUrl=(type,subject='',mode='series')=>'#'+(mode==='series'?'visual':'gallery')+(type==='all'?'':'/'+type+(subject?'/'+subject:''));
function contact(s,i,n){
 const keys=peek(s,s.id==='seasons'?4:3);
 const main=keys[0];
 const tall=ratio(main)<1.13;
 const films=tall?keys:keys.slice(0,2);
 const span=(n===2||n===4||n===5&&i<2)?'47vw':'31vw';
 const art=films.map((k,j)=>{
   const width=j===0&&!tall?'(max-width:650px) 74vw, '+span:'(max-width:650px) 42vw, 21vw';
   return '<span class="sample-art'+(works[k].source?' print':'')+'" style="--r:'+ratio(k)+'" data-contact="'+k+'">'+
     thumbnail(k,width,'lazy','')+'</span>';
 }).join('');
 return '<article class="atlas-card '+(tall?'verticals':'landscape')+'" data-series="'+s.id+'"><a class="folder" href="'+indexUrl(s.type,s.id)+
   '" data-browse="'+s.type+'" data-topic="'+s.id+'" aria-label="浏览'+s.title+'，共'+s.pieces.length+'幅">'+
   '<div class="mount" style="--panes:'+films.length+'">'+art+'<span class="folder-open">'+icon('out')+'</span></div>'+
   '<div class="folder-caption"><div><h4>'+s.title+'</h4><em class="script" lang="en">'+s.en+'</em></div>'+
   '<span><b>'+s.focus+'</b>'+pad(s.pieces.length)+' 幅</span></div></a></article>';
}
function directory(){
 return typeKeys.map((type,i)=>{
   const group=selectedAlbums(type);
   return '<section class="volume v-'+type+'" aria-label="'+disciplines[type]+'"><header class="volume-label">'+
      '<a href="'+indexUrl(type)+'" data-browse="'+type+'"><span class="volume-n">'+pad(i+1)+'</span>'+
      '<h3>'+disciplines[type]+' <em class="script" lang="en">'+window.portfolio.headings[type]+'</em></h3></a>'+
      '<a href="'+indexUrl(type)+'" class="volume-more" data-browse="'+type+'">展开 '+group.length+' 个主题 '+icon('arrow')+'</a></header>'+
      '<div class="volumes" data-length="'+group.length+'">'+group.map((s,j)=>contact(s,j,group.length)).join('')+'</div></section>';
 }).join('');
}
function focusedAlbum(s){
 const keys=s.pieces.map(p=>p[0]);
 const pos=selectedAlbums().indexOf(s), next=selectedAlbums()[(pos+1)%selectedAlbums().length];
 const pages=window.portfolio.projects,project=pages.find(p=>p.id===s.id);
 const scenes=window.flowExamples.filter(f=>s.pieces.some(([k])=>f.key===k||works[f.key].exampleFor===k));
 const study=window.portfolio.studies.find(t=>t.series===s.id);
 const group=selectedAlbums();
 const first=keys[0];
 const rows=justified(keys,screenSize==='small'?1.45:screenSize==='medium'?2.74:3.38,ratio);
 const pictureRow=row=>'<div class="plates folio-line">'+row.map(k=>'<figure style="--ratio:'+ratio(k)+'">'+
    imageTile(k,ratio(k)/sumRatio(row))+'<figcaption><span>'+pad(keys.indexOf(k)+1)+'</span>'+works[k].title+'</figcaption></figure>').join('')+'</div>';
 const supplementary=[project?'<a href="#projects/'+s.id+'/story">阅读专题 '+icon('out')+'</a>':'',
   scenes[0]?'<a href="#comfy/'+scenes[0].id+'">ComfyUI '+icon('out')+'</a>':'',
   study?'<a href="#lora/'+study.id+'">LoRA 对照 '+icon('out')+'</a>':''].join('');
 return '<article class="folio-full" data-series="'+s.id+'"><header class="folio-head"><div><span class="folio-scope">'+
   pad(pos+1)+'　/　'+pad(group.length)+'　 ·　'+s.focus+'</span><h3>'+s.title+' <em class="script">'+s.en+'</em></h3></div>'+
   '<div class="folio-text"><p>'+s.intro+'</p><div class="folio-links"><a data-key="'+first+'" href="#work/'+first+'">全屏看图 '+icon('out')+'</a>'+supplementary+
   '</div></div></header>'+rows.map(pictureRow).join('')+
   '<div class="change-album"><a class="under" data-browse="'+filter+'" href="'+indexUrl(filter)+'">所有'+disciplines[filter]+' '+icon('panels')+'</a>'+
   '<a class="under" href="'+indexUrl(filter,next.id)+'" data-browse="'+filter+'" data-topic="'+next.id+'">下一主题　'+next.title+icon('arrow')+'</a></div></article>';
}
function showTopics(){
 const all=filter==='all',set=all?[]:selectedAlbums();
 themes.hidden=all;
 if(all){themes.replaceChildren();return}
 const label=(id,name)=>'<button type="button" data-sub="'+id+'" aria-pressed="'+(subject===id)+'">'+name+'</button>';
 themes.innerHTML='<span class="cue">主题</span>'+label('','本类全部')+set.map(s=>label(s.id,s.title)).join('');
 const active=themes.querySelector('[aria-pressed=true]');
 if(active&&themes.scrollWidth>themes.clientWidth)themes.scrollLeft=active.offsetLeft-(themes.clientWidth-active.offsetWidth)/2;
}
function renderArchive(){
 const list=subject?[albums.get(subject)]:selectedAlbums();
 const keys=list.flatMap(s=>s.pieces.map(([k])=>k));
 const count=keys.length;
 const all=filter==='all';
 $('#visual-heading').innerHTML=(disciplines[filter]||'作品集')+' <em class="script" lang="en">'+window.portfolio.headings[filter]+'</em>';
 index.dataset.section=filter;
 index.dataset.theme=subject;
 $('#count').innerHTML=(all?'<b>'+pad(typeKeys.length)+'</b> 类<span>/</span>':'')+
   '<b>'+pad(list.length)+'</b> 主题<span>/</span><b>'+pad(count)+'</b> 幅';
 pressed(categories,categories.find(el=>el.dataset.filter===filter));
 pressed(modes,modes.find(el=>el.dataset.view===view));
 showTopics();
 archive.className=view;
 let markup='';
 if(view==='images'){
    const target=screenSize==='small'?1.9:screenSize==='medium'?3:4.35;
    markup=justified(keys,target,ratio).map(row=>'<div class="archive-row">'+row.map(key=>imageTile(key,ratio(key)/sumRatio(row),true)).join('')+'</div>').join('');
 }else if(subject)markup=focusedAlbum(list[0]);
 else if(all){archive.classList.add('atlas');markup=directory()}
 else markup=list.map(seriesFeature).join('');
 archive.innerHTML=markup;
 $('#change-view').innerHTML=view==='series'?'看'+count+'幅单图 '+icon('grid'):'按主题浏览 '+icon('panels');
 exhibition?.archiveChanged();
}
function archiveAddress(){return indexUrl(filter,subject,view)}
function browse(type,mode,topic='',options={}){
 if(type!=='all'&&!Object.prototype.hasOwnProperty.call(disciplines,type))type='all';
 if(albums.get(topic)?.type!==type)topic='';
 const before=index.getBoundingClientRect().top;
 filter=type;subject=topic;view=mode;
 renderArchive();
 if(options.write!==false)writeAddress(archiveAddress(),!!options.push);
 if(options.top || before<bar.offsetHeight-2)index.scrollIntoView({behavior:'instant'});
 if(options.focus)$(options.focus)?.focus({preventScroll:true});
}
categories.forEach(btn=>btn.onclick=()=>browse(btn.dataset.filter,view));
themes.onclick=e=>{const b=e.target.closest('[data-sub]');if(!b)return;browse(filter,view,b.dataset.sub,{focus:'#themes [aria-pressed=true]'})};
modes.forEach(btn=>btn.onclick=()=>browse(filter,btn.dataset.view,subject));
$('#change-view').onclick=()=>browse(filter,view==='series'?'images':'series',subject,{top:true,focus:'#views [aria-pressed=true]'});
$('#archive-top').onclick=e=>{e.preventDefault();browse('all','series','',{top:true})};
archive.onclick=e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 const b=e.target.closest('[data-browse]');if(b){
  e.preventDefault();
  if(!subject&&filter==='all')writeAddress(archiveAddress(),false,{at:scrollY,mark:b.dataset.topic||b.dataset.browse});
  browse(b.dataset.browse,'series',b.dataset.topic||'',{top:true,push:true,focus:b.dataset.topic?'#themes [aria-pressed=true]':'#filters [aria-pressed=true]'});return;
 }
 const item=e.target.closest('[data-key]');if(!item)return;
 e.preventDefault();launch(item.dataset.key,filter,false,item);
};

// Viewer and address handling below.

const stage=$('#stage'), board=$('#artboard'), strip=$('#detail-strip');
let zoomed=false, origin=null, categoryInViewer='all',lastAlbum='', historyOwned=false,closing=false;
let offset={x:0,y:0},drag=null,shifted=false;
const resetDrag=()=>{offset={x:0,y:0};drag=null;shifted=false};
function pan(x,y){
  const maxX=Math.max(0,(board.offsetWidth*2.2-stage.clientWidth)/2);
  const maxY=Math.max(0,(board.offsetHeight*2.2-stage.clientHeight)/2);
  offset.x=Math.min(maxX,Math.max(-maxX,x));
  offset.y=Math.min(maxY,Math.max(-maxY,y));
  board.style.setProperty('--x',offset.x+'px');board.style.setProperty('--y',offset.y+'px');
}
function zoom(flag,point){
  const from=flag!==zoomed&&viewer.open?getComputedStyle(board).transform:null;
  zoomed=flag;
  const btn=$('#zoom-button');
  btn.setAttribute('aria-label',flag?'还原大小':'放大作品');
  btn.title=btn.getAttribute('aria-label');
  btn.innerHTML=icon(flag?'unzoom':'zoom');
  viewer.classList.toggle('zoomed',flag);
  resetDrag();
  const rect=stage.getBoundingClientRect();
  if(point && flag)pan((rect.left+rect.width/2-point.clientX)*1.2,(rect.top+rect.height/2-point.clientY)*1.2);
  else pan(0,0);
  if(from)exhibition?.zoom(from);
}
function updateBoard(key,showSource=false){
  const source=works[key].source;
  const control=$('#original');
  control.hidden=!source;
  control.textContent=showSource?'查看设计稿':'对照原图';
  control.setAttribute('aria-pressed',String(showSource));
  if(showSource)key=source;
  const work=works[key];
  if(zoomed)zoom(false);
  board.classList.toggle('identity',isCover(key));
  board.style.setProperty('--r',String(ratio(key)));
  stage.style.setProperty('--piece-ratio',String(ratio(key)));
  if(measureLegacy)sizeBox(stage,stage.clientWidth,stage.clientHeight);
  board.removeAttribute('aria-busy');
  if(work.source){board.innerHTML=window.printLayout(key,true);return}
  const img=new Image(work.w,work.h);
  img.alt=work.title+'。'+(lookup.get(key)?.note||'');
  img.draggable=false;img.decoding='async';
  img.setAttribute('fetchpriority','high');
  const stripImage=strip.querySelector('button[data-piece="'+key+'"] img');
  const cached=bestSeen.get(key)?.src||(stripImage?.naturalWidth?stripImage.currentSrc:hintFor(key));
  if(cached)img.style.backgroundImage='url("'+cached+'")';
  board.replaceChildren(img);
  const full=()=>{
    board.setAttribute('aria-busy','true');
    img.onload=()=>{
      if(!img.isConnected)return;
      board.removeAttribute('aria-busy');
      remember(key,img);
      img.style.backgroundImage='';
      // Prepare one small neighbour, and only after the full original has finished.
      if(img.isConnected&&viewer.open&&opened&&!economy()){
        const next=opened.s.pieces[opened.i+1]?.[0];
        if(next&&works[next].thumb&&!bestSeen.has(next)){
          const warm=new Image();
          warm.setAttribute('fetchpriority','low');
          warm.onload=()=>remember(next,warm);
          warm.src=preview(next);
        }
      }
    };
    img.onerror=()=>{
      if(!img.isConnected)return;
      board.removeAttribute('aria-busy');
      // A failed original should still leave a usable preview, not a stretched icon.
      const alternative=[assets.mid[key]?'screen/'+key+'.webp':'',work.thumb?preview(key):'',cached].filter(Boolean);
      img.onload=()=>{remember(key,img);img.style.backgroundImage=''};
      const trySmaller=()=>{
        if(!img.isConnected)return;
        if(alternative.length)img.src=alternative.shift();
        else img.onerror=null;
      };
      img.onerror=trySmaller;
      trySmaller();
      const retry=document.createElement('button');
      retry.type='button';retry.className='image-retry';retry.textContent='重试加载原图';
      retry.onclick=e=>{e.stopPropagation();retry.remove();full()};
      board.append(retry);
    };
    img.src=work.src;
  };
  full();
}
function listInViewer(){
  if(opened&&works[opened.key].exampleFor)return [opened.s,...series];
  return selectedAlbums(categoryInViewer);
}
function adjacentSeries(delta){
  const list=listInViewer();
  return list[mod(list.indexOf(opened.s)+delta,list.length)];
}
function changeDetail(key,write=true,direction=0){
  if(!lookup.has(key))return;
  const previous=opened;
  const record=lookup.get(key),work=works[key];
  const s=record.s;
  const i=record.i;
  const note=record.note;
  opened={...record,s,i};
  if(categoryInViewer!=='all' && categoryInViewer!==s.type)categoryInViewer='all';
  if(write)writeAddress('#work/'+key,false,history.state);
  if(lastAlbum!==s.id){
    lastAlbum=s.id;
    if(!exhibition)entrance($('#detail-info'),8);
    $('#viewer-breadcrumb').innerHTML='<span>'+disciplines[s.type]+'</span> <i>/</i> '+s.focus;
    $('#detail-series').textContent=s.title;
    $('#detail-type').textContent=s.en;
    $('#detail-intro').textContent=s.intro;
    strip.innerHTML=s.pieces.map(([k],j)=>'<button data-piece="'+k+'" style="--thumb-ratio:'+ratio(k)+'" aria-label="查看第 '+(j+1)+' 幅 '+works[k].title+'" class="'+(works[k].source?'is-print':isCover(k)?'identity':'')+'">'+thumbnail(k,null,'eager','')+'</button>').join('');
    const next=adjacentSeries(1);
    $('#next-series').innerHTML='<span>下一系列</span><b>'+next.title+'</b>'+icon('arrow');
    $('#next-series').hidden=next===s;
  }
  $('#detail-title').textContent=s.title===work.title?'画面细节':work.title;
  $('#detail-count').textContent=pad(i+1)+' / '+pad(s.pieces.length);
  $('#detail-note').textContent=note;
  $('#detail-model').textContent=work.model;
  $('#viewer-label').textContent=work.title+'　'+pad(i+1)+' / '+pad(s.pieces.length);
  const buttons=Array.from(strip.children);
  pressed(buttons,buttons[i]);
  if(strip.scrollWidth>strip.clientWidth)strip.scrollLeft=buttons[i].offsetLeft-(strip.clientWidth-buttons[i].offsetWidth)/2;
  updateBoard(key);
  viewer.scrollTop=0;
  $('.viewer-panel').scrollTop=0;
  if(previous&&previous.key!==key)exhibition?.detail(direction||(i<previous.i?-1:1),s!==previous.s);
}
function stepArt(direction){
  if(!opened||closing)return;
  const {s,i}=opened;
  let next=s.pieces[i+direction];
  if(!next){
    const neighbours=adjacentSeries(direction).pieces;
    next=neighbours[direction>0?0:neighbours.length-1];
  }
  changeDetail(next[0],true,direction);
}
function launch(key,cat='all',fromRoute=false,sourceEl=null){
  if(!lookup.has(key))return;
  const fresh=!viewer.open;
  if(fresh){
    origin=sourceEl||(fromRoute?null:document.activeElement);
    categoryInViewer=cat;
    closing=false;
    lastAlbum='';
    if(!fromRoute){
      historyOwned=writeAddress('#work/'+key,true,{artwork:true,scope:cat});
    }else historyOwned=Boolean(history.state?.artwork);
    document.documentElement.style.setProperty('--scroll-gap',(innerWidth-document.documentElement.clientWidth)+'px');
    document.documentElement.classList.add('viewing');
    viewer.showModal();
    if(!exhibition)entrance($('.viewer-main'),10);
  }
  changeDetail(key,false);
  if(fresh)exhibition?.openViewer(origin);
}
function closeViewer(){
  if(!viewer.open)return;
  if(zoomed)zoom(false);
  exhibition?.resetViewer();
  viewer.close();
  document.documentElement.classList.remove('viewing');
  document.documentElement.style.removeProperty('--scroll-gap');
  opened=null;closing=false;
  exhibition?.resume();
  if(origin && origin.isConnected)origin.focus({preventScroll:true});
  updateBar();
}
function dismiss(){
  if(closing || !viewer.open)return;
  closing=true;
  const finish=()=>{
    if(!viewer.open||!closing)return;
    if(historyOwned)history.back();
    else{
      closeViewer();
      writeAddress(archiveAddress());
      index.scrollIntoView({behavior:'instant'});
    }
  };
  if(exhibition)exhibition.leaveViewer(finish);
  else finish();
}
$('#dismiss').onclick=dismiss;
$('#next').onclick=()=>stepArt(1);
$('#previous').onclick=()=>stepArt(-1);
$('#next-series').onclick=()=>changeDetail(adjacentSeries(1).pieces[0][0],true,1);
strip.onclick=e=>{
  const button=e.target.closest('[data-piece]');
  if(button)changeDetail(button.dataset.piece);
};
viewer.addEventListener('cancel',event=>{
  event.preventDefault();
  if(zoomed)zoom(false);else dismiss();
});
$('#zoom-button').onclick=()=>zoom(!zoomed);
$('#original').onclick=()=>{
  const source=$('#original').getAttribute('aria-pressed')!=='true';
  updateBoard(opened.key,source);exhibition?.detail(source?-1:1,false);
};
board.addEventListener('click',e=>{
  if(shifted){shifted=false;return}
  zoom(!zoomed,e);
});
stage.addEventListener('click',e=>{if(e.target===stage){if(zoomed)zoom(false);else dismiss()}});
stage.addEventListener('pointerdown',e=>{
  if(!zoomed||!e.isPrimary||e.button!==0)return;
  shifted=false;
  drag={id:e.pointerId,x:e.clientX-offset.x,y:e.clientY-offset.y};
  board.getAnimations().filter(a=>a.id==='zoom').forEach(a=>a.finish());
  board.setPointerCapture(e.pointerId);
  board.classList.add('dragging');
});
stage.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId)return;
  const x=e.clientX-drag.x,y=e.clientY-drag.y;
  if(Math.hypot(x-offset.x,y-offset.y)>3 || shifted){shifted=true;pan(x,y)}
});
function endDrag(){drag=null;board.classList.remove('dragging')}
stage.addEventListener('pointerup',endDrag);
stage.addEventListener('pointercancel',endDrag);
swipe(stage,n=>{shifted=true;stepArt(n);setTimeout(()=>shifted=false,280)},()=>!zoomed);
document.addEventListener('keydown',event=>{
  const key=event.key;
  if(event.altKey||event.metaKey||event.ctrlKey||$('#diagram').open||($('#orbit').open&&!viewer.open))return;
  if(key==='Escape'&&bar.classList.contains('open')){setMenu(false);menu.focus();return}
  if(event.target.closest('input,textarea'))return;
  if(viewer.open){
    if(key==='+'||key==='='||key==='-'){event.preventDefault();zoom(key!=='-');return}
    if(zoomed && key.startsWith('Arrow')){
      event.preventDefault();
      pan(offset.x+({ArrowRight:-80,ArrowLeft:80}[key]||0),offset.y+({ArrowUp:80,ArrowDown:-80}[key]||0));
    }else if(key==='ArrowLeft'||key==='ArrowRight'){
      event.preventDefault();stepArt(key==='ArrowRight'?1:-1);
    }
  }else if($('#home').getBoundingClientRect().bottom>innerHeight*.55 && ['ArrowRight','ArrowLeft'].includes(key)){
    event.preventDefault();selectFeature(featured+(key==='ArrowRight'?1:-1));
  }
});
// A/B images use the same prompt and seed within each pair.
const experiments=[
  {id:'krea',label:'Krea-2',version:'厚涂插画 · 第 24 轮',note:'观察肩部和窗外。加载 LoRA 后，针织纹理被更大的色块取代，屋顶和窗框的轮廓更清楚。猫与花瓶的位置也有变化。'},
  {id:'zimage',label:'Z-Image',version:'古风人像 · 第 45 轮',note:'比较肩部的高光和花架的疏密。人物在画面中的占比接近，加载 LoRA 后，侧光更集中，衣袖的明暗差别更明显。'},
  {id:'moss',label:'MOSS-Image',version:'古风人像 · 第 800 步',note:'和 Z-Image 使用同一段描述。这里的构图变化更大，取景从近景拉到半身。制作系列人像时，需要额外限定景别。'}
];
const compare=$('#compare'),slider=$('#split');
$('#lab-models').innerHTML=experiments.map((e,i)=>'<button data-model="'+e.id+'">'+e.label+'</button>').join('');
const models=$$('#lab-models button');
function adjustPosition(){
  const value=Number(slider.value);
  compare.style.setProperty('--split',value+'%');
  slider.setAttribute('aria-valuetext','左侧基础模型 '+value+'%，右侧自训 LoRA '+(100-value)+'%');
  $('.lab-label.start').hidden=value<24;
  $('.lab-label.end').hidden=value>76;
  $$('.comparison-foot button').forEach(btn=>btn.setAttribute('aria-pressed',String(Number(btn.dataset.pos)===value)));
}
const tests=[
  {id:'krea',versions:[16,24,32],preferred:1,seed:61420271,steps:8,unit:'轮',notes:[
    '从山谷里的远景人物转向半身构图。对照披风的边缘和后方山体，观察块面如何取代细碎的笔触。',
    '观察人物轮廓和背景的分界。山体与披风都用深色块概括，浅色头发仍保留明显的受光面。',
    '与前两个阶段比较披风和头发的细节。人物在画面中的比例也随训练版本变化。']},
  {id:'zimage',versions:[30,45,60],preferred:1,seed:61420261,steps:8,unit:'轮',notes:[
    '以纸伞的位置、衣襟的结构和桥拱的轮廓作为对照。第 30 轮服装的装饰更集中在胸前。',
    '比较伞骨密度、发髻和衣领。红色织物增加了金色纹样，背景里的桥仍然可以辨认。',
    '对照桥的位置和袖口的纹样，观察训练更久后衣料的质感与背景虚化有何变化。']},
  {id:'moss',versions:[400,600,800],preferred:2,seed:61420261,steps:22,unit:'步',notes:[
    '观察伞柄两侧的衣襟和肩部金线，比较背景的树影与桥拱是否保留。',
    '以红色织物为对照，观察刺绣边界和伞面纹理的变化，留意人物与背景的明暗分离。',
    '对照衣领和发饰的变化。构图也更靠近人物，纸伞和桥拱所占的面积随之改变。']}
];
let labIndex=0,training=false,checkpoint=0;
const epochs=$('#epochs'),toggle=$('#stage-toggle');
const demos=window.portfolio.studies;
$('#study-subject').textContent=albums.get('lion').title;
const examples=$('#lab-examples'),variants=$('.var-list');
let exampleMode=0;
function renderVariants(){
  const item=demos[labIndex],s=albums.get(item.series);
  const picks=item.picks.filter(([key])=>lookup.has(key));
  $('#variation-title').innerHTML=s.title+' <em class="script" lang="en">'+s.en+'</em>';
  $('#variation-more').href=indexUrl(s.type,s.id);
  const rows=justified(picks,screenSize==='small'?1.87:screenSize==='medium'?3.4:7.4,file=>ratio(file[0]));
  variants.innerHTML=rows.map(row=>'<div class="var-row">'+row.map(([k,title])=>'<button type="button" data-sample="'+k+'" style="--frame:'+ratio(k)+'" aria-label="查看'+works[k].title+'">'+
     '<span class="tile" style="--ratio:'+ratio(k)+'">'+thumbnail(k,'(max-width:700px) 46vw, 21vw','lazy','')+
     '<span class="view-icon">'+icon('out')+'</span></span><span class="var-title"><b>'+pad(picks.findIndex(p=>p[0]===k)+1)+'</b>'+title+'</span></button>').join('')+'</div>').join('');
}
variants.onclick=e=>{
 const b=e.target.closest('[data-sample]');if(!b)return;
 launch(b.dataset.sample,albums.get(demos[labIndex].series).type,false,b);
};
examples.onclick=e=>{
 const b=e.target.closest('[data-set]');if(!b)return;
 exampleMode=Number(b.dataset.set);training=false;showTest();bringComparison();
};
function showTest(){
  const demo=demos[labIndex], useMotion=!training && exampleMode===0;
  if(examples.dataset.id!==demo.id){
    examples.dataset.id=demo.id;
    examples.innerHTML=[demo.scene,demo.control].map((t,i)=>'<button type="button" data-set="'+i+'">'+t+'</button>').join('');
    renderVariants();
  }
  pressed(Array.from(examples.children),training?null:examples.children[exampleMode]);
  const {id,version,note}=experiments[labIndex],test=tests[labIndex];
  const code=test.unit==='轮'?'ep':'step';
  const a=useMotion?works[demo.base]:works[id+(training?'-base':'-off')];
  const b=useMotion?(works[demo.key+'-ref']||works[demo.key]):works[id+(training?'-'+code+test.versions[checkpoint]:'-on')];
  const tag='第 '+test.versions[checkpoint]+' '+test.unit;
  $('#lab-title').textContent=useMotion?demo.title:b.title;
  $('#lab-note').textContent=training?test.notes[checkpoint]:useMotion?demo.note:note;
  $('#lab-version').textContent=training?'训练样本 · '+tag:version;
  $('#lab-spec').innerHTML=[['种子',training?test.seed:a.seed],['采样步数',training?test.steps:a.steps],['LoRA 强度',training?.85:useMotion?demo.strength:b.strength]]
    .map(([t,v])=>'<div><dt>'+t+'</dt><dd>'+v+'</dd></div>').join('');
  compare.style.setProperty('--aspect',String(b.w/b.h));
  $('.lab-wrap').classList.toggle('wide-test',b.w>b.h);
  $('#before').src=a.src;$('#before').alt=a.title+' · '+experiments[labIndex].label+' 基础模型';
  $('#after').src=b.src;$('#after').alt=b.title+' · '+(training?tag:b.model);
  $('.lab-label.end').textContent=training?tag:'自训 LoRA';
  epochs.hidden=!training;
  toggle.setAttribute('aria-expanded',String(training));
  toggle.innerHTML=(training?'返回应用对照':'查看训练阶段')+icon('arrow',training?'reverse':'');
  if(training){
    if(epochs.dataset.model!==id){
      epochs.dataset.model=id;
      epochs.innerHTML=test.versions.map((v,i)=>'<button data-epoch="'+i+'"><img loading="lazy" alt="" src="'+works[id+'-'+code+v].src+'"><span>第 '+v+' '+test.unit+'</span></button>').join('');
    }
    pressed(Array.from(epochs.children),epochs.children[checkpoint]);
  }
  slider.value=50;
  adjustPosition();
  exhibition?.labChanged();
}
function setModel(i){
  labIndex=i;
  exampleMode=0;training=false;
  checkpoint=tests[i].preferred;
  pressed(models,models[i]);
  showTest();
}
function bringComparison(){
  if(matchMedia('(max-width:780px),(max-aspect-ratio:4/5)').matches)
    $('#lab-models').scrollIntoView({behavior:motion.matches?'instant':'smooth'});
}
toggle.onclick=()=>{training=!training;showTest();bringComparison()};
epochs.onclick=e=>{
  const btn=e.target.closest('button');if(!btn)return;
  checkpoint=Number(btn.dataset.epoch);
  showTest();bringComparison();
};
models.forEach((btn,i)=>btn.onclick=()=>{setModel(i);writeAddress('#lora/'+demos[i].id)});
slider.oninput=adjustPosition;
$$('.comparison-foot button').forEach(btn=>btn.onclick=()=>{slider.value=btn.dataset.pos;adjustPosition()});
setModel(0);
let copiedTimer;
$('#copy-email').onclick=async()=>{
  let copied=false;
  const email=$('#email').textContent.trim();
  try{await navigator.clipboard.writeText(email);copied=true}
  catch{
    const range=document.createRange();range.selectNodeContents($('#email'));
    const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
    try{copied=document.execCommand('copy')}catch{}
    if(copied)selection.removeAllRanges();
  }
  $('#copied').textContent=copied?'邮箱已复制':'邮箱已选中，请复制';
  if(copied)$('#copy-email').innerHTML=icon('check');
  clearTimeout(copiedTimer);
  copiedTimer=setTimeout(()=>{$('#copied').textContent='';$('#copy-email').innerHTML=icon('copy')},2500);
};
// Hashes also work from an unpacked local copy; no server, local storage or network calls.
function followRoute(initial=false){
  const [section,param,part]=location.hash.slice(1).split('/');
  if(section==='work' && lookup.has(param)){
    launch(param,history.state?.scope||'all',true);
    return;
  }
  if(viewer.open){closeViewer();if(historyOwned)return}
  if(studio?.route(section,param,part))return;
  if(section==='lora'&&param){
    const n=demos.findIndex(t=>t.id===param);
    if(n>=0){if(n!==labIndex||training||exampleMode)setModel(n);$('#lora').scrollIntoView({behavior:'instant'})}
    return;
  }
  if(['gallery','visual','prints'].includes(section)){
    const nextView=section==='gallery'?'images':'series';
    const nextFilter=section==='prints'?'graphic':Object.prototype.hasOwnProperty.call(disciplines,param)?param:'all';
    let nextTopic=albums.get(part)?.type===nextFilter?part:'';
    if(section==='prints')nextTopic='editions';
    if(view!==nextView||filter!==nextFilter||subject!==nextTopic)browse(nextFilter,nextView,nextTopic,{write:false});
    if(history.state?.mark&&typeof history.state.at==='number'&&!initial){
      const at=history.state.at;
      scrollTo({top:at,behavior:'instant'});
      archive.querySelector('[data-topic="'+history.state.mark+'"],[data-browse="'+history.state.mark+'"]')?.focus({preventScroll:true});
      return;
    }
    if(initial||param||section!=='visual')index.scrollIntoView({behavior:initial||motion.matches?'instant':'smooth'});
  }
}
window.addEventListener('hashchange',()=>followRoute(false));
window.addEventListener('resize',()=>{
  if(!matchMedia('(max-width:780px),(max-aspect-ratio:4/5)').matches)setMenu(false);
  const size=layout();
  if(screenSize!==size){
    screenSize=size;
    renderArchive();
    renderVariants();
  }
  if(zoomed)zoom(false);
  updateBar();
});
studio=window.createStudio({series,works,lookup,thumbnail,launch,icon,swipe,writeAddress});
renderArchive();
followRoute(true);
updateBar();
if(window.createExhibition){
  exhibition=window.createExhibition({series,works,thumbnail,launch,selectFeature,primeFeature,features,shown:()=>displayed,adjustPosition});
  exhibition.start();
}
})();
