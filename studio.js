/* Public, dependency-free templates. Art IDs and copy live in catalog.js, layout
   prototypes in applied.js, and the displayed node data in workflows.js. */
'use strict';
window.createStudio=function({series,works,lookup,thumbnail,launch,icon,swipe,writeAddress}){
  const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
  const pad=n=>String(n).padStart(2,'0');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(hover:hover) and (pointer:fine)');
  const ease='cubic-bezier(.17,.76,.19,1)',travel='cubic-bezier(.68,.02,.14,1)';
  const busy=()=>document.querySelector('dialog[open]');
  const tween=(el,frames,duration,delay=0,easing=ease,id='studio')=>{
    if(!el?.animate||reduced.matches)return;
    el.getAnimations().filter(a=>a.id===id).forEach(a=>a.cancel());
    return el.animate(frames,{id,easing,duration,delay,fill:'backwards'});
  };
  const lift=(el,delay=0,dy=17,ms=570)=>tween(el,[
    {opacity:0,transform:'translate3d(0,'+dy+'px,0)'},{opacity:1,transform:'none'}
  ],ms,delay);
  function press(group,selected){
    $$(group).forEach((el,i)=>el.setAttribute('aria-pressed',String(i===selected)));
  }
  function art(key,role='',size='50vw',extra=''){
    const work=works[key],ratio=work.w/work.h;
    return '<button type="button" class="studio-art '+role+(work.source?' is-print':'')+(work.src?.startsWith('covers/')?' identity':'')+
      '" data-open="'+key+'" aria-label="查看'+work.title+'" style="--ratio:'+ratio+';'+extra+'">'+
      thumbnail(key,size,'lazy','')+'</button>';
  }
  function inspect(e){
    const target=e.target.closest('[data-open]');
    if(!target)return;
    launch(target.dataset.open,'all',false,target);
  }
  const projects=$('#projects'),scene=$('#project-scene'),reel=$('#project-reel'),story=$('#project-story');
  const lists=window.portfolio.projects;
  let current=-1,opened=false;
  const slim=()=>matchMedia('(max-width:760px),(max-aspect-ratio:4/5)').matches;
  $('.chapters').innerHTML=lists.map((p,i)=>'<button data-project="'+i+'" type="button"><span>'+
    pad(i+1)+'</span>'+p.name+'</button>').join('');
  const buttons=$$('.chapters button');
  const toHash=()=> '#projects/'+lists[current].id+(opened?'/story':'');
  function setProject(n,change=false,direction=1){
    n=(n+lists.length)%lists.length;
    if(n===current&&change)return;
    const project=lists[n];
    const {id,palette,arrangement,items,subtitle,label,name,en,lede}=project;
    if(change)opened=false;
    current=n;
    press('.chapters button',n);
    ['--stock','--letter','--spot'].forEach((p,i)=>projects.style.setProperty(p,palette[i]));
    const images=arrangement.map(([key,left,top,width,angle,z])=>{
      const css='--left:'+left+'%;--top:'+top+'%;--span:'+width+'%;--tilt:'+angle+'deg;--plane:'+z;
      return art(key,'folio-layer','55vw',css);
    });
    scene.innerHTML='<div class="project-notes" aria-live="polite"><p class="project-label"><i></i>'+label+'</p>'+
      '<h3>'+name+'<em class="script" lang="en">'+en+'</em></h3>'+
      '<p class="project-lede">'+lede+'</p><div class="project-links"><button class="under read-case" aria-controls="project-story">'+
      '<span>阅读专题</span>'+icon('out')+'</button>'+
      '<a class="under" href="#visual/'+series.find(s=>s.id===id).type+'/'+id+'">完整组图 '+icon('panels')+'</a></div></div>'+
      '<div class="project-art" data-style="'+id+'"><div class="tableau">'+images.join('')+'</div></div>';
    reel.innerHTML=items.map(key=>art(key,'sample','94px')).join('');
    $('#story-number').innerHTML=pad(n+1)+' <span></span> '+pad(lists.length);
    $('.read-case').onclick=()=>toggleStory(!opened,true);
    toggleStory(opened,false);
    if(change){
      writeAddress(toHash());
      animateProject(direction);
      if(projects.getBoundingClientRect().top<-innerHeight*.28)
        projects.scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
    }
  }
  function animateProject(dir=1){
    const layers=$$('.folio-layer');
    layers.forEach((el,i)=>{
      if(lists[current].id==='lion'&&el.querySelector('.lion-paper')){
        tween(el,[{opacity:0,transform:'translate3d(0,12%,0) scale(.92)'},{opacity:1,transform:'none'}],820);
        el.querySelectorAll('.lion-flap').forEach((f,j)=>{
          const sign=j?1:-1;
          tween(f,[{transform:'rotateY('+(sign*93)+'deg)',filter:'brightness(.58)'},{transform:'rotateY('+(sign*-3.5)+'deg)',offset:.79,filter:'brightness(1)'},{transform:'rotateY(0deg)',filter:'brightness(1)'}],1040,170+j*135,travel);
        });
        return;
      }
      if(lists[current].id==='celadon'){
        const mask=['inset(0 100% 0 0)','inset(100% 0 0 0)','inset(0 0 100% 0)'][i];
        tween(el,[{clipPath:mask},{clipPath:'inset(0 0 0 0)'}],1030,i*105,travel);
        tween(el.querySelector('img'),[{scale:1.15},{scale:1}],1480,i*105,ease);
        return;
      }
      const angle=dir*(i%2?6:-9);
      tween(el,[
        {opacity:.01,transform:'perspective(1050px) translate3d('+(dir*(26+i*11))+'%,28%,0) scale(.73) rotate('+angle+'deg) rotateY('+(dir*31)+'deg)'},
        {opacity:1,offset:.6},
        {opacity:1,transform:'none'}
      ],1040+i*65,58*i);
    });
    $$('.project-notes>*').forEach((el,i)=>lift(el,i*62+100,24,650));
    $$('#project-reel button').forEach((el,i)=>lift(el,100+i*43));
    lift($('#story-number'));
  }
  function storyContent(p){
    const body=p.spreads.map(([label,title,note,keys],i)=>{
      const figures=keys.map(k=>art(k,'case-image','65vw')).join('');
      return '<section class="story-page" data-spread="'+i+'"><div class="case-copy">'+
        '<span>'+pad(i+1)+'　/　'+label+'</span><h4>'+title+'</h4><p>'+note+'</p></div>'+
        '<div class="case-images size-'+keys.length+'">'+figures+'</div></section>';
    });
    const flow=p.flow?'<a class="under" href="#comfy/'+p.flow+'">查看工作流 '+icon('out')+'</a>':'';
    return body.join('')+'<div class="case-end">'+flow+
      '<button class="under close-case">收起专题 '+icon('arrow','up')+'</button>'+
      '<button class="under case-next">下一专题　'+lists[(current+1)%lists.length].name+icon('arrow')+'</button></div>';
  }
  function toggleStory(on,act){
    opened=on;
    story.hidden=!on;
    $('.read-case').setAttribute('aria-expanded',String(on));
    $('.read-case span').textContent=on?'收起专题':'阅读专题';
    if(on){
      story.innerHTML=storyContent(lists[current]);
      $('.close-case').onclick=()=>toggleStory(false,true);
      $('.case-next').onclick=()=>{
        setProject(current+1,true);projects.scrollIntoView({behavior:'instant'});
        $('.read-case').focus({preventScroll:true});
      };
      $$('.story-page').forEach(el=>pages?.observe(el));
    }else{
      $$('.story-page').forEach(el=>pages?.unobserve(el));
      story.replaceChildren();
    }
    if(act){
      writeAddress(toHash());
      (on?story:projects).scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
      if(!on)$('.read-case').focus({preventScroll:true});
    }
  }
  const pages='IntersectionObserver' in window?new IntersectionObserver(events=>{
    for(const {isIntersecting,target} of events){
      if(!isIntersecting)continue;
      pages.unobserve(target);
      if(target===scene){animateProject();continue}
      lift(target.querySelector('.case-copy'),90,32,820);
      target.querySelectorAll('.case-image').forEach((el,i)=>{
        tween(el,[{clipPath:'inset(0 0 98% 0)',transform:'translateY(32px)'},
          {clipPath:'inset(0 0 0 0)',transform:'none'}],900,115*i);
      });
    }
  },{rootMargin:'0px 0px -5% 0px'}):null;
  buttons.forEach((el,i)=>el.onclick=()=>setProject(i,true,i<current?-1:1));
  $('#story-prev').onclick=()=>setProject(current-1,true,-1);
  $('#story-next').onclick=()=>setProject(current+1,true);
  projects.addEventListener('click',inspect);
  projects.addEventListener('keydown',e=>{
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
    const d=e.key==='ArrowLeft'?-1:1;
    e.preventDefault();setProject(current+d,true,d);
    buttons[current].focus({preventScroll:true});
  });
  let drift=0,px=0,py=0,dx=0,dy=0;
  function parallax(){
    drift=0;
    const tab=$('.tableau');
    if(!tab)return;
    px+=(dx-px)*.105;py+=(dy-py)*.105;
    tab.style.setProperty('--lean',px.toFixed(3));
    tab.style.setProperty('--lift',py.toFixed(3));
    if(Math.abs(dx-px)+Math.abs(dy-py)>.003)drift=requestAnimationFrame(parallax);
  }
  scene.onpointermove=e=>{
    if(reduced.matches||!fine.matches||slim())return;
    const r=scene.getBoundingClientRect();
    dx=(e.clientX-r.left)/r.width-.5;dy=(e.clientY-r.top)/r.height-.5;
    if(!drift)drift=requestAnimationFrame(parallax);
  };
  scene.onpointerleave=()=>{dx=dy=0;if(!drift)drift=requestAnimationFrame(parallax)};
  let touchPoint=null;
  scene.addEventListener('touchstart',e=>{touchPoint=e.touches.length===1?e.touches[0]:null},{passive:true});
  scene.addEventListener('touchend',e=>{
    if(!touchPoint)return;
    const x=touchPoint.clientX-e.changedTouches[0].clientX,y=touchPoint.clientY-e.changedTouches[0].clientY;
    touchPoint=null;
    if(Math.abs(x)>55&&Math.abs(y)<Math.abs(x)*.7)setProject(current+Math.sign(x),true,Math.sign(x));
  },{passive:true});
  scene.addEventListener('touchcancel',()=>touchPoint=null);
  pages?.observe(scene);
  setProject(0);

/* A guided read of six real graphs, from their recorded outputs back to
     the exact nodes. No inference, external API or model files are needed. */
  const samples=window.flowExamples,flow=$('#comfy'),output=$('.flow-current'),bar=$('.flow-switch');
  const diagram=$('#diagram'),map=$('#graph-view'),world=$('#graph-pan'),inspector=$('#graph-inspector');
  let example=0,step=0,focusSource=null;
  const pretty={UNETLoader:'扩散模型',CLIPLoader:'文本编码器',VAELoader:'VAE 模型',
    CLIPTextEncode:'提示词编码',ConditioningZeroOut:'条件归零',EmptyLatentImage:'空白潜空间',
    KSampler:'采样器',VAEDecode:'图像解码',SaveImage:'保存成图',LoraLoaderModelOnly:'加载 LoRA',
    ModelSamplingAuraFlow:'采样偏移',EmptySD3LatentImage:'空白潜空间',ModelSamplingFlux:'模型采样配置',LoadImage:'载入参考图',TextEncodeQwenImageEditPlus:'图文联合编码',
    FluxKontextMultiReferenceLatentMethod:'参考图特征',RandomNoise:'随机噪声',KSamplerSelect:'选择采样器',
    BasicScheduler:'步长调度',CFGGuider:'条件引导',SamplerCustomAdvanced:'高级采样',
    EmptyFlux2LatentImage:'空白潜空间',Flux2Scheduler:'步长调度',MiniMaxH3ImageConditioning:'图像生成条件'};
  bar.innerHTML=samples.map((s,i)=>'<button data-flow="'+i+'"><span>'+pad(i+1)+'</span>'+s.label+'</button>').join('');
  bar.querySelectorAll('button').forEach((el,i)=>el.onclick=()=>renderFlow(i,true));
  function renderFlow(n,act=false){
    example=n;
    const item=samples[n];
    press('.flow-switch button',example);
    if(act)writeAddress('#comfy/'+item.id);
    const main=art(item.key,'result-work','50vw');
    const input=item.ref?'<div class="input-work">'+art(item.ref,'input-card','22vw')+
      '<span>风格参考</span></div>':'';
    output.innerHTML='<div class="flow-art" data-layout="'+(item.ref?'pair':works[item.key].w>works[item.key].h?'wide':'tall')+'">'+
      '<span class="flow-number">'+pad(n+1)+'</span>'+input+
      '<div class="result-wrap">'+main+'<span>'+works[item.key].title+'　'+icon('out')+'</span></div>'+
      '</div><div class="flow-copy">'+
      '<p class="flow-meta">'+item.model+' <i></i> '+item.nodes.length+' 个节点</p><h3>'+item.title+'</h3>'+
      '<p>'+item.description+'</p><dl class="flow-spec">'+item.info.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+
      '</dl><div class="steps" role="group" aria-label="查看步骤">'+item.steps.map(([id,title],j)=>
      '<button data-step="'+j+'"><i></i>'+title+'</button>').join('')+
      '</div><div class="step-desc" aria-live="polite"></div>'+
      '<button type="button" class="open-diagram" aria-haspopup="dialog">查看完整节点图 '+icon('out')+'</button></div>';
    $('.open-diagram').onclick=showDiagram;
    $$('.steps button').forEach((el,i)=>el.onclick=()=>setStep(i,true));
    setStep(0,false);
    if(act)animateFlow();
  }
  function animateFlow(){
    tween($('.result-wrap'),[{opacity:.02,clipPath:'inset(73% 0 26% 0)',transform:'scale(1.07)'},
      {opacity:1,clipPath:'inset(-10% -10% -10% -10%)',transform:'none'}],860);
    lift($('.input-work'),220,25,780);
    $$('.flow-copy>*').forEach((el,i)=>lift(el,55+i*41));
  }
  function setStep(i,act){
    step=i;
    const item=samples[example],current=item.steps[step];
    press('.steps button',step);
    const text=$('.step-desc');
    text.innerHTML='<span>'+current[2]+'</span><code>'+item.nodes.find(n=>n.index===current[0]).kind+'</code>';
    $('.steps').style.setProperty('--stage',i);
    if(act)lift(text,0,8,370);
  }
  flow.addEventListener('click',inspect);
  renderFlow(0);
  if('IntersectionObserver' in window){
    const watch=new IntersectionObserver(([e])=>{
      if(e.isIntersecting){watch.disconnect();animateFlow()}
    },{threshold:.1});watch.observe(output);
  }
  const graph={w:0,h:0,x:0,y:0,z:1,min:.23};
  const kindOf=n=>/Sampler|Schedul|Noise|Guider|Sampling/.test(n.kind)?'sample':
    /Encode|LoadImage|Condition|Reference/.test(n.kind)?'condition':
    /Decode|Save/.test(n.kind)?'save':'source';
  const ports={source:'#ab9aff',condition:'#f6c178',sample:'#80c6ef',save:'#acf098'};
  function createGraph(item){
    const nodes=item.nodes;
    const cellW=268,cellH=123,nodeW=204,nodeH=80;
    graph.w=Math.max(...nodes.map(n=>n.x))*cellW+nodeW+96;
    graph.h=Math.max(...nodes.map(n=>n.y))*cellH+nodeH+96;
    const pos=n=>({x:n.x*cellW+48,y:n.y*cellH+48});
    const cables=[],plugs=[];
    const html=nodes.map((n,i)=>{
      const {x,y}=pos(n);
      n.inputs.forEach(([origin,slot,param],k)=>{
        const source=nodes.find(o=>o.index===origin);
        const a=pos(source),xs=a.x+nodeW,ys=a.y+40+slot*6,ye=y+40+(k-(n.inputs.length-1)*.5)*12;
        const turn=Math.min(65,Math.max(36,(x-xs)*.36));
        let d='M'+xs+' '+ys+' C'+(xs+turn)+' '+ys+' '+(x-turn)+' '+ye+' '+x+' '+ye;
        if(n.x-source.x>1){
          const channel=a.y+(y<a.y?-20:nodeH+22)+(k%2)*6;
          d='M'+xs+' '+ys+' C'+(xs+40)+' '+ys+' '+(xs+18)+' '+channel+' '+(xs+55)+' '+channel+
            ' H'+(x-60)+' C'+(x-26)+' '+channel+' '+(x-38)+' '+ye+' '+x+' '+ye;
        }
        const color=ports[kindOf(source)];
        cables.push('<path data-from="'+origin+'" data-to="'+n.index+'" stroke="'+color+'" d="'+d+'"><title>'+source.kind+' → '+param+'</title></path>');
        plugs.push('<circle cx="'+x+'" cy="'+ye+'" r="4.8" fill="'+color+'"/><circle cx="'+xs+'" cy="'+ys+'" r="4.8" fill="'+color+'"/>');
      });
      return '<button class="node" data-node="'+n.index+'" style="left:'+x+'px;top:'+y+'px;--port:'+ports[kindOf(n)]+'">'+
        '<span><b>'+pretty[n.kind]+'</b>#'+pad(n.index)+'</span><code>'+n.kind+'</code></button>';
    }).join('');
    world.style.width=graph.w+'px';world.style.height=graph.h+'px';
    world.innerHTML='<svg viewBox="0 0 '+graph.w+' '+graph.h+'" aria-hidden="true">'+cables.join('')+plugs.join('')+'</svg>'+html;
    $$('.node').forEach(el=>el.onclick=()=>pick(+el.dataset.node,true));
  }

function drawGraph(smooth=false){
    const {w,h,z}=graph;
    const gap=55;
    graph.x=Math.min(map.clientWidth-gap,Math.max(graph.x,gap-w*z));
    graph.y=Math.min(map.clientHeight-gap,Math.max(graph.y,gap-h*z));
    world.style.transition=smooth&&!reduced.matches?'transform .48s '+ease:'none';
    world.style.transform='translate3d('+graph.x+'px,'+graph.y+'px,0) scale('+z+')';
    map.style.backgroundPosition=graph.x+'px '+graph.y+'px';
    map.style.backgroundSize=(z*36)+'px '+(z*36)+'px';
  }
  function fitGraph(smooth=true){
    graph.min=Math.min(1.25,map.clientWidth/graph.w,map.clientHeight/graph.h);
    graph.z=graph.min;graph.x=(map.clientWidth-graph.w*graph.z)/2;
    graph.y=(map.clientHeight-graph.h*graph.z)/2;
    drawGraph(smooth);
  }
  function graphZoom(factor,X=map.clientWidth/2,Y=map.clientHeight/2,soft=true){
    const zoom=Math.max(graph.min,Math.min(2.7,graph.z*factor));
    if(zoom<=graph.min+.001){fitGraph(soft);return}
    graph.x=X-(X-graph.x)*zoom/graph.z;
    graph.y=Y-(Y-graph.y)*zoom/graph.z;
    graph.z=zoom;drawGraph(soft);
  }
  function pick(id,track=false){
    const item=samples[example],node=item.nodes.find(n=>n.index===id);
    const caption=item.steps.find(s=>s[0]===id)?.[2]||'';
    const paths=$$('#graph-pan path'),all=new Set([id]);
    paths.forEach(cable=>{
      const connected=+cable.dataset.to===id||+cable.dataset.from===id;
      cable.classList.toggle('live',connected);
      if(connected){all.add(+cable.dataset.to);all.add(+cable.dataset.from)}
    });
    $$('.node').forEach(el=>{
      el.classList.toggle('linked',all.has(+el.dataset.node));
      el.setAttribute('aria-pressed',String(+el.dataset.node===id));
    });
    const params=Object.entries(node.params).map(([k,v])=>'<span>'+k+' <b>'+v+'</b></span>').join('');
    const incoming=node.inputs.map(([src,out,port])=>'<button data-hop="'+src+'">#'+pad(src)+' → '+port+'</button>').join('');
    const outgoing=item.nodes.filter(n=>n.inputs.some(a=>a[0]===id)).map(n=>'<button data-hop="'+n.index+'">→ #'+pad(n.index)+' '+pretty[n.kind]+'</button>').join('');
    inspector.innerHTML='<div class="node-title"><span>#'+pad(id)+'　'+pretty[node.kind]+'</span><code>'+node.kind+'</code></div>'+
      '<div class="node-info">'+(caption?'<p>'+caption+'</p>':'')+
      '<div class="wire-spec">'+params+'</div><div class="hops">'+incoming+outgoing+'</div></div>'+
      '<div class="node-step"><button data-hop="'+(id===1?item.nodes.length:id-1)+'" aria-label="上个节点">'+icon('arrow','reverse')+'</button>'+
      '<button data-hop="'+(id===item.nodes.length?1:id+1)+'" aria-label="下个节点">'+icon('arrow')+'</button></div>';
    if(track){
      const selected=$('.node[aria-pressed=true]');
      const z=graph.z=Math.max(graph.z,.82);
      graph.x=map.clientWidth/2-z*(selected.offsetLeft+selected.offsetWidth*.5);
      graph.y=map.clientHeight/2-z*(selected.offsetTop+selected.offsetHeight*.5);
      drawGraph(true);
    }
  }
  inspector.addEventListener('click',e=>{
    const button=e.target.closest('[data-hop]');
    if(button)pick(+button.dataset.hop,true);
  });
  function showDiagram(){
    focusSource=document.activeElement;
    const item=samples[example];
    $('#diagram-heading').innerHTML=item.title+' <span>'+item.nodes.length+' 个节点</span>';
    diagram.showModal();
    createGraph(item);
    fitGraph(false);pick(item.steps[step][0],false);
    if(map.clientWidth<720)pick(item.steps[step][0],true);
    $('.graph-exit').focus({preventScroll:true});
    $$('.node').forEach((el,i)=>lift(el,i*26,15,420));
  }
  $('.graph-exit').onclick=()=>diagram.close();
  diagram.onclose=()=>{
    if(diagram.open)return;
    world.replaceChildren();
    focusSource?.focus({preventScroll:true});
  };
  $$('[data-graph]').forEach(btn=>btn.onclick=()=>{
    if(btn.dataset.graph==='fit')fitGraph();
    else graphZoom(btn.dataset.graph==='in'?1.4:1/1.4);
  });
  window.addEventListener('resize',()=>{if(diagram.open)fitGraph(false)});
  diagram.addEventListener('keydown',e=>{
    if(e.key==='Escape')return;
    e.stopPropagation();
    if(['=','+','-','0'].includes(e.key)){
      e.preventDefault();
      if(e.key==='0')fitGraph();else graphZoom(e.key==='-'?1/1.4:1.4);
    }else if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();
      $('.node-step button:'+(e.key==='ArrowLeft'?'first':'last')+'-child').click();
    }
  });
  map.addEventListener('wheel',e=>{
    e.preventDefault();const r=map.getBoundingClientRect();
    graphZoom(Math.exp(-e.deltaY*.00165),e.clientX-r.left,e.clientY-r.top,false);
  },{passive:false});
  let dragged=false,anchor=null;
  const fingers=new Map();
  const pinch=()=>{const [a,b]=Array.from(fingers.values());return Math.hypot(a.x-b.x,a.y-b.y)};
  map.onpointerdown=e=>{
    if(e.button!==0)return;
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    anchor=fingers.size===1?{x:e.clientX,y:e.clientY,left:graph.x,top:graph.y}:null;
    dragged=fingers.size>1;
    if(anchor)anchor.id=e.pointerId;
    e.target.setPointerCapture(e.pointerId);
  };
  map.onpointermove=e=>{
    if(!fingers.has(e.pointerId))return;
    const dist=fingers.size===2?pinch():0;
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(dist){
      const [a,b]=Array.from(fingers.values()),r=map.getBoundingClientRect();
      graphZoom(pinch()/dist,(a.x+b.x)*.5-r.left,(a.y+b.y)*.5-r.top,false);return;
    }
    if(!anchor||anchor.id!==e.pointerId)return;
    const x=e.clientX-anchor.x,y=e.clientY-anchor.y;
    if(!dragged&&Math.hypot(x,y)<5)return;
    dragged=true;graph.x=anchor.left+x;graph.y=anchor.top+y;
    drawGraph(false);
  };
  map.onpointerup=map.onpointercancel=e=>{fingers.delete(e.pointerId);anchor=null};
  map.addEventListener('click',e=>{if(dragged&&e.detail){e.stopPropagation();dragged=false}},true);

  function route(section,id,part){
    if(section==='comfy'){
      const n=samples.findIndex(s=>s.id===id);
      if(n>=0&&n!==example)renderFlow(n);
      if(id)flow.scrollIntoView({behavior:'instant'});
      return true;
    }
    if(section==='projects'){
      const n=lists.findIndex(p=>p.id===id);
      if(n>=0&&n!==current){opened=false;setProject(n)}
      if(id){
        if((part==='story')!==opened)toggleStory(part==='story',false);
        (opened?story:projects).scrollIntoView({behavior:'instant'});
      }
      return true;
    }
    return false;
  }
  return {route};
};
