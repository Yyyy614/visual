/* Opening title sequence, spatial index and exhibition motion. No remote libraries. */
'use strict';
window.createExhibition=function({series,works,thumbnail,launch,selectFeature,primeFeature,features,shown,adjustPosition}){
  const $=s=>document.querySelector(s);
  const $$=s=>Array.from(document.querySelectorAll(s));
  const clamp=(a,min=0,max=1)=>Math.max(min,Math.min(a,max));
  const smooth=t=>(t=clamp(t),t*t*(3-2*t));
  const wrap=(i,n)=>(i%n+n)%n;
  const pad=n=>String(n).padStart(2,'0');
  const tau=Math.PI*2,rad=Math.PI/180;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const desktop=matchMedia('(hover: hover) and (pointer: fine)');
  const home=$('#home'),viewer=$('#viewer'),room=$('#orbit'),scene=$('.proscenium'),orbit=$('#rotunda');
  const orbitText=$('.orbit-heading'),signature=$('.signature'),choice=$('.in-focus');
  const replay=$('#replay'),leave=$('#leave-orbit'),hold=$('.orbit-hold');
  const visible=()=>!document.hidden&&!room.open&&!viewer.open;
  const skip=()=>motion.matches || typeof Element.prototype.animate!=='function';
  const curve='cubic-bezier(.19,.74,.18,1)',shift='cubic-bezier(.63,.02,.14,1)';
  const animate=(element,frames,duration,delay=0,easing=curve,id='sequence')=>{
    if(!element || skip())return;
    element.getAnimations().filter(a=>a.id===id).forEach(a=>a.cancel());
    return element.animate(frames,{id,duration,delay,easing,fill:'backwards'});
  };
  function rise(el,delay=0,dy=16,duration=540){
    return animate(el,[{opacity:.03,transform:'translateY('+dy+'px)'},{opacity:1,transform:'none'}],duration,delay);
  }

  /* Each frame has its own position, orientation and depth in a perspective camera.
     All transforms are derived from the same angle, including inertial drag and snap. */
  const covers={lion:'lionlook',eclipse:'moth',celadon:'dew',water:'s02_court',dream:'m28_abyss',ink:'swan',silk:'spin',
    night:'ride',myths:'m27_dune',editions:'print-lunar',cobalt:'vial',books:'glaze-book',
    earth:'skywell',tide:'plane',bamboo:'turn',glide:'visor',vermilion:'m14_veil',objects:'wing-stamps'};
  const preferred=['eclipse','tide','celadon','earth','silk','glide','myths','night','seasons','water',
    'vermilion','books','bamboo','cobalt','lion','birds','objects','ink','dream','editions'];
  const cards=series.map(s=>({s,key:s.pieces.some(([key])=>key===covers[s.id])?covers[s.id]:s.cover||s.pieces[0][0]}))
    .sort((a,b)=>preferred.indexOf(a.s.id)-preferred.indexOf(b.s.id));
  const arc=tau/cards.length;
  let w=0,h=0,px=0,py=0,fx=0,fy=0,dimension=null;
  let loop=0,previous=0,begin=0,manual=false,aim=null,turn=0,selected=-1,hovered=-1;
  let grab=null,inertia=0,moved=false,hasRevealed=false,seedTurn=0,openingIndex=0;
  function buildRoom(){
    if(orbit.childElementCount)return;
    orbit.setAttribute("aria-label",cards.length+" 个作品系列");
    const keys=cards.map(({key,s},i)=>
      '<button type="button" data-card="'+i+'" class="frame" aria-label="打开'+s.title+'" tabindex="-1"><span class="leaf'+(works[key].src?.startsWith('covers/')?' identity':'')+'">'+thumbnail(key,null,'eager','')+'</span></button>');
    orbit.innerHTML=keys.join('');
    Array.from(orbit.children).forEach((element,i)=>{cards[i].el=element});
  }
  function measure(){
    if(!room.open)return;
    w=room.clientWidth;h=room.clientHeight;
    const slim=w/h<.88,playH=manual?Math.max(.77*h,h-78):h;
    const rx=w*(slim?.388:.409),ry=playH*(slim?.341:.312);
    const camera=Math.max(w,h)*1.22;
    const circumference=Math.PI*(3*(rx+ry)-Math.sqrt((3*rx+ry)*(rx+3*ry)));
    // Reparameterize the ellipse by arc length so cards do not bunch up at the ends.
    const steps=400,angles=[0];
    let length=0;
    for(let i=1;i<=steps;i++){
      const a=(i-.5)*tau/steps;
      length+=Math.hypot(rx*Math.sin(a),ry*Math.cos(a))*tau/steps;
      angles.push(length);
    }
    const lut=[];
    for(let i=0,j=1;i<steps;i++){
      const d=length*i/steps;
      while(angles[j]<d&&j<steps)j++;
      const exact=j-1+(d-angles[j-1])/(angles[j]-angles[j-1]);
      lut.push((.77*exact+.23*i)*tau/steps);
    }
    lut.push(tau);
    const size=clamp(circumference/cards.length*(slim?.725:.748),35,Math.min(w,h)*(slim?.207:.224));
    dimension={slim,rx,ry,camera,size,lut,steps};
    orbit.style.perspective=camera+'px';
    cards.forEach(({key,el})=>{
      const aspect=clamp(works[key].w/works[key].h,.69,1.54);
      const a=size*Math.sqrt(aspect),b=size/Math.sqrt(aspect);
      Object.assign(el.style,{width:a+'px',height:b+'px',marginLeft:-a*.5+'px',marginTop:-b*.5+'px'});
    });
  }
  function choose(i){
    i=wrap(i,cards.length);
    if(selected===i)return;
    if(selected>=0)cards[selected].el.classList.remove('target');
    const {s,el}=cards[i];
    selected=i;
    if(manual)el.classList.add('target');
    choice.querySelector('strong').textContent=s.title;
    choice.querySelector('em').textContent=s.en;
    choice.querySelector('.orbit-number').textContent=pad(i+1)+'  /  '+pad(cards.length);
    $('.orbit-count').textContent=s.focus;
    choice.setAttribute('aria-label','查看系列 · '+s.title);
    if(manual&&!grab&&Math.abs(inertia)<.8)rise(choice,0,6,210);
  }
  function switchMode(interactive){
    manual=interactive;
    room.classList.toggle('manual',manual);
    leave.querySelector('span').textContent=manual?'关闭展厅':'跳过开场';
    leave.querySelector('use').setAttribute('href',manual?'#cross':'#arrow');
    hold.querySelector('span').textContent=manual?'环形展厅':'自由浏览';
    hold.disabled=manual;
    if(selected>=0)cards[selected].el.classList.remove('target');
    selected=-1;
    aim=grab=null;hovered=-1;inertia=0;
    scene.style.webkitMaskImage=scene.style.maskImage='';scene.style.opacity='';
    orbitText.style.transform='';orbitText.style.opacity='';
    $('.orbit-top').style.opacity='';
    measure();
    if(manual)choose(Math.round(-turn/arc));
  }
  function drawRoom(now){
    if(!room.open)return;
    const dt=Math.min(.06,(now-previous)/1000||0);
    previous=now;
    const t=Math.max(0,(now-begin)/(manual?1000:840));
    const {slim,rx,ry,camera,size,lut,steps}=dimension;
    const rush=manual?0:1-Math.pow(1-clamp(t/1.98),3.5);
    const exit=manual?0:smooth((t-1.75)/1.04);
    if(!manual){
      turn=seedTurn-1.12*(1-rush)+t*.23;
      if(t>1.82&&!hasRevealed){hasRevealed=true;revealHome(true)}
      if(t>=2.83){finishRoom(false);return}
      const open=smooth((t-1.92)/.88);
      if(open>0){
        const cx=(w*.5).toFixed(1),cy=(h*(.5-.125*open)).toFixed(1);
        const r=Math.hypot(w*.53,h*.68)*Math.pow(open,1.35);
        scene.style.webkitMaskImage=scene.style.maskImage='radial-gradient(circle at '+cx+'px '+cy+'px, transparent '+Math.max(0,r-7)+'px, black '+(r+1)+'px)';
      }
      orbitText.style.transform='translate3d(0,'+(-exit*16)+'px,0) scale('+(1+exit*.75)+')';
      orbitText.style.opacity=String(1-smooth((t-1.68)/.46));
      $('.orbit-top').style.opacity=String(1-smooth((t-1.8)/.41));
    }else if(!grab){
      if(aim!==null){
        turn=skip()?aim:turn+(aim-turn)*(1-Math.exp(-dt*8.9));
        if(Math.abs(aim-turn)<.00045){turn=aim;aim=null}
      }else if(hovered<0&&Math.abs(inertia)>.047){
        turn+=inertia*dt;
        inertia*=Math.exp(-dt*4.65);
        if(Math.abs(inertia)<.07){aim=Math.round(turn/arc)*arc;inertia=0}
      }
      choose(hovered>=0?hovered:Math.round(-turn/arc));
    }else choose(Math.round(-turn/arc));
    fx+=(px-fx)*(1-Math.exp(-dt*5.5));fy+=(py-fy)*(1-Math.exp(-dt*5.5));
    const filmTime=skip()?0:t;
    const incline=(slim?-3.6:-7.4)+fx*2.8+(manual?0:6*(1-rush));
    const pitch=incline*rad;
    const tiltX=Math.sin(pitch),tiltY=Math.cos(pitch);
    const idle=manual&&!grab&&aim===null&&hovered<0?Math.sin(filmTime*.72)*.016:0;
    const pullIn=(manual?1:.74+.26*rush)*(1+exit*1.75);
    const drift=slim?0:Math.min(w,h)*.023;
    for(let i=0;i<cards.length;i++){
      const {el}=cards[i];
      const p=wrap((turn+i*arc+Math.PI*.5+idle)/tau*steps,steps);
      const j=Math.floor(p),a=lut[j]+(lut[j+1]-lut[j])*(p-j);
      const x=Math.cos(a),y=Math.sin(a);
      const depth=.153*y+Math.sin(i*8.87)*.024;
      const z=camera*(depth-.012+exit*.42);
      const cos=rx*x*pullIn,sin=ry*y*pullIn;
      const centerX=cos*tiltY-sin*tiltX;
      const centerY=cos*tiltX+sin*tiltY;
      const floatY=Math.sin(filmTime*1.35+i*9.47)*size*.034;
      const left=(centerX+drift*fx*(y+.3))*(1-depth);
      const top=(centerY+floatY+drift*fy*(y+.35))*(1-depth);
      const swing=manual?0:(1-rush)*-44;
      const twist=incline+x*10+Math.sin(i*6.91)*3.1;
      const yaw=-x*(slim?32:43)+fx*5+swing;
      const lean=(slim?-14:-11)*y+fy*5;
      const grow=manual?1:.55+.45*smooth(t*1.95+.08-(i%4)*.07);
      const resize=grow*(1-(slim?.05:.09)*x*x);
      el.style.transform='translate3d('+left.toFixed(2)+'px,'+top.toFixed(2)+'px,'+z.toFixed(2)+'px) rotateZ('+twist.toFixed(2)+'deg) rotateY('+yaw.toFixed(2)+'deg) rotateX('+lean.toFixed(2)+'deg) scale('+resize.toFixed(3)+')';
      el.style.zIndex=String(manual&&selected===i?1100:Math.floor(500+depth*1000));
      const opacity=manual&&selected===i?1:.95+.048*y;
      el.style.opacity=String((opacity*(1-smooth((exit-.37)/.53))).toFixed(3));
    }
    if(!skip() && !document.hidden && !viewer.open)loop=requestAnimationFrame(drawRoom);
  }
  function redraw(){
    cancelAnimationFrame(loop);loop=0;
    if(!room.open || document.hidden || viewer.open)return;
    previous=performance.now();
    if(skip())drawRoom(previous);else loop=requestAnimationFrame(drawRoom);
  }
  function openRoom(isManual=true){
    if(!isManual&&skip())return;
    buildRoom();
    if(!room.open)room.showModal();
    home.classList.add('behind-room');
    stopFrame();leaveImage();
    const f=features[shown()] || features[0];
    openingIndex=Math.max(0,cards.findIndex(c=>c.s.id===f[0]));
    seedTurn=-openingIndex*arc;
    begin=performance.now();turn=seedTurn;
    moved=false;px=py=fx=fy=0;hasRevealed=false;
    switchMode(isManual);
    if(!manual){
      leave.blur();
      const by=$('.byline span'),word=$('.byline em');
      animate(by,[{opacity:.12,clipPath:'inset(0 0 94% 0)',transform:'translateY(34%)'},{opacity:1,clipPath:'inset(-40% -20% -30% -20%)',transform:'none'}],830,90);
      animate(word,[{opacity:0,transform:'translate3d(-15%,32%,0) rotate(-12deg)'},{opacity:1,transform:'none'}],900,185);
      rise(signature.querySelector('small'),400,12,630);rise(signature.querySelector('p'),135,-14,620);
      animate($('.vault'),[{opacity:.2,transform:'scale(.55) rotate(-55deg)'},{opacity:1,transform:'none'}],1240);
    }else{
      animate(scene,[{opacity:0},{opacity:1}],360);
      rise($('.orbit-bottom'),240,14);
    }
    drawRoom(begin);
    redraw();
  }
  function finishRoom(immediate=true){
    if(!room.open)return;
    const needReveal=!hasRevealed&&!manual;
    cancelAnimationFrame(loop);loop=0;
    room.close();
    home.classList.remove('behind-room');
    orbit.classList.remove('dragging');
    if(needReveal&&immediate)revealHome(false);
    resume();
  }
  function freeBrowse(){
    if(!manual){
      switchMode(true);
      rise($('.orbit-bottom'),0,22,450);
      aim=Math.round(turn/arc)*arc;
      redraw();
    }
  }
  function rotate(n){
    freeBrowse();
    hovered=-1;inertia=0;
    aim=Math.round((aim??turn)/arc)*arc-n*arc;
    redraw();
  }
  function openCard(index){
    freeBrowse();hovered=-1;aim=null;inertia=0;
    choose(index);
    const {key,el}=cards[selected];
    launch(key,'all',false,el);
  }
  $$('[data-orbit]').forEach(el=>el.onclick=()=>openRoom(true));
  leave.onclick=()=>finishRoom();
  hold.onclick=freeBrowse;
  replay.onclick=()=>{
    if(skip())return;
    if(shown()!==0)selectFeature(0,false);
    elapsed=0;time=0;
    if(scrollY>0){history.replaceState(null,'','#home');window.scrollTo({top:0,behavior:'instant'})}
    openRoom(false);
  };
  replay.hidden=skip();
  $('#orbit-left').onclick=()=>rotate(-1);
  $('#orbit-right').onclick=()=>rotate(1);
  choice.onclick=()=>openCard(selected);
  room.addEventListener('keydown',event=>{
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
      event.preventDefault();event.stopPropagation();
      rotate(event.key==='ArrowRight'?1:-1);
    }
  });
  room.addEventListener('cancel',e=>{e.preventDefault();finishRoom()});
  room.addEventListener('wheel',e=>{
    if(Math.abs(e.deltaY)+Math.abs(e.deltaX)<5)return;
    if(!manual){finishRoom();return}
    e.preventDefault();aim=null;hovered=-1;
    inertia=clamp(inertia-(e.deltaY+e.deltaX)*.003,-2,2);
    if(skip()){turn+=inertia*.22;inertia=0;redraw()}
  },{passive:false});
  orbit.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return;
    moved=false;
    grab={x:e.clientX,y:e.clientY,time:performance.now(),start:e.clientX,top:e.clientY,point:e.pointerId};
  };
  room.addEventListener('pointermove',e=>{
    if(!e.isPrimary)return;
    if(!skip()){px=e.clientX/w*2-1;py=e.clientY/h*2-1}
    if(!grab||e.pointerId!==grab.point)return;
    if(!moved&&Math.hypot(grab.start-e.clientX,grab.top-e.clientY)<6)return;
    if(!manual){const start=grab;freeBrowse();grab=start}
    if(!moved){orbit.setPointerCapture(e.pointerId);orbit.classList.add('dragging')}
    const now=performance.now(),dx=e.clientX-grab.x,dy=e.clientY-grab.y;
    const delta=(-dx+dy*.46)/Math.min(520,w*.68);
    inertia=skip()?0:clamp(.6*inertia+.4*delta*1000/Math.max(10,now-grab.time),-3.4,3.4);
    aim=null;hovered=-1;turn+=delta;moved=true;
    grab.x=e.clientX;grab.y=e.clientY;grab.time=now;
    if(skip())redraw();
  });
  function relax(){
    if(!grab)return;
    if(moved && (skip()||performance.now()-grab.time>80||Math.abs(inertia)<.07)){
      aim=Math.round(turn/arc)*arc;inertia=0;
    }
    grab=null;orbit.classList.remove('dragging');
    if(skip())redraw();
  }
  room.addEventListener('pointerup',relax);
  room.addEventListener('pointercancel',relax);
  orbit.addEventListener('pointerover',e=>{
    if(!manual||!desktop.matches||grab||aim!==null||Math.abs(inertia)>.07)return;
    const el=e.target.closest('.frame');
    if(el){hovered=Number(el.dataset.card);choose(hovered)}
  });
  orbit.addEventListener('pointerout',e=>{
    if(manual&&!grab&&e.target.closest('.frame'))hovered=-1;
  });
  orbit.addEventListener('click',e=>{
    if(moved){moved=false;return}
    const el=e.target.closest('.frame');
    if(el)openCard(Number(el.dataset.card));
    else if(!manual)finishRoom();
  });
  window.addEventListener('resize',()=>{measure();if(skip())redraw()});

  /* Artwork lighting. All positions use a 640-unit canvas fitted to each uncropped
     original. The projection mirrors CSS object-fit and each image's focal point. */
  const screen=$('#slides'),light=$('#light'),ctx=light.getContext('2d');
  const timer=$('#auto-cover'),progress=timer.querySelector('.timer'),cursor=$('#focus-track');
  const frameDuration=10500;
  const lightInterval=1000/30;
  let lastPaint=-Infinity;
  let film=0,clock=0,time=0,elapsed=0,playing=!skip(),visibleHero=true;
  let path=null,ratio=1,artIndex=0,camX=0,camY=0,cx=0,cy=0,hoverX=0,hoverY=0;
  let pointer=false,looking=false,trackX=0,trackY=0,underPointer=false;
  function align(){
    const art=$('.hero-art.active');
    const key=art.dataset.key||features[artIndex][1],{w,h}=works[key];
    const pos=getComputedStyle(art).objectPosition.split(' ').map(v=>parseFloat(v)/100);
    const W=home.clientWidth,H=home.clientHeight;
    const aw=art.clientWidth,ah=art.clientHeight;
    const S=Math.max(aw/640,ah/(640*h/w));
    path={W,H,S,key,span:640*h/w,left:screen.offsetLeft+art.offsetLeft+(aw-640*S)*pos[0],
      top:screen.offsetTop+art.offsetTop+(ah-640*h/w*S)*pos[1]};
    if(!ctx||skip())return;
    ratio=Math.min(devicePixelRatio||1,1.6,Math.sqrt(2500000/(W*H)));
    if(light.width!==Math.round(W*ratio)||light.height!==Math.round(H*ratio)){
      light.width=Math.round(W*ratio);light.height=Math.round(H*ratio);
    }
  }
  let seed=1309;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const dust=Array.from({length:122},()=>[random(),random(),random(),random()]);
  // Pre-render light falloff once. A small number of additive sprites keeps the
  // effect local to the rim, light beams or water instead of tinting a whole work.
  function falloff(rgb,warm=false){
    if(!ctx)return null;
    const c=document.createElement('canvas');c.width=c.height=128;
    const g=c.getContext('2d'),gradient=g.createRadialGradient(64,64,0,64,64,64);
    gradient.addColorStop(0,warm?'rgba(255,222,170,1)':'rgba('+rgb+',1)');
    gradient.addColorStop(.12,'rgba('+rgb+',.6)');
    gradient.addColorStop(.38,'rgba('+rgb+',.2)');
    gradient.addColorStop(1,'rgba('+rgb+',0)');
    g.fillStyle=gradient;g.fillRect(0,0,128,128);return c;
  }
  const fire=falloff('255,71,14',true),sun=falloff('255,197,99',true),
    frost=falloff('184,229,255'),white=falloff('254,255,255');
  function halo(sheet,x,y,rx,ry,alpha){
    if(alpha<.002)return;
    ctx.globalAlpha=clamp(alpha);
    ctx.drawImage(sheet,x-rx,y-ry,rx*2,ry*2);
  }
  function flare(sheet,x,y,a,size){
    halo(sheet,x,y,size,size,a*.52);
    halo(white,x,y,size*.16,size*.16,a);
    halo(sheet,x,y,size*1.78,size*.026,a*.72);
    halo(white,x,y,size*.023,size*.65,a*.51);
  }
  // Light is painted in picture coordinates. The seated, portrait and landscape
  // compositions share timing but have different horizons and highlights.
  function paint(t,n){
    if(!ctx||!path||skip())return;
    const {left,top,S,key,span:H}=path;
    ctx.resetTransform();ctx.clearRect(0,0,light.width,light.height);
    if(works[key]?.replaced)return;
    const xform=S*ratio;
    ctx.setTransform(xform,0,0,xform,left*ratio,top*ratio);
    ctx.globalCompositeOperation='lighter';
    const pulse=(k=1)=>.5+.5*Math.sin(t*k), shimmer=(v)=>Math.pow(Math.max(0,Math.sin(v)),8);
    const line=(x,y,dx,dy,thickness,opacity,tone)=>{
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx,y+dy);
      ctx.globalAlpha=opacity;ctx.strokeStyle=tone;ctx.lineWidth=thickness;ctx.stroke();
    };
    const rings=(x,y,r,phase,opacity,color)=>{
      for(let j=0;j<3;j++){
        const a=wrap(phase-j*.175,1),radius=(.02+a)*r;
        ctx.beginPath();ctx.ellipse(x,y,radius,radius*.094,0,0,tau);
        ctx.strokeStyle=color;ctx.lineWidth=(1-a)*.52+.14;
        ctx.globalAlpha=Math.sin(a*Math.PI)*opacity*(1-j*.22);ctx.stroke();
      }
    };
    const rain=(vx,vy,power)=>{
      for(const [a,b,c,d] of dust){
        const fall=wrap(b+t*(.47+1.25*c)*vy,1);
        const x=wrap(a*640+vx*(fall-.5),640);
        const y=fall*(H+13)-10;
        if(key==='turn'&&x>202&&x<300&&y>120&&y<270)continue;
        const span=3+c*c*12,alpha=power*(.08+d*.23)*Math.sin(Math.PI*fall);
        line(x,y,vx*span/H,span,.17+.36*c,alpha,'#d4effc');
      }
    };
    if(key==='stair'||key==='curtain'){
      const stage=key==='stair';
      if(stage){
        const v=2.53+.39*Math.sin(t*.49+.84)+camY*.07;
        const x=304+138.2*Math.cos(v),y=10+138.5*Math.sin(v);
        const warm=.66+.29*pulse(1.77);
        halo(fire,x,y,66,67,warm*.52);
        for(let k=-12;k<13;k++){
          const a=v+.017*k;
          halo(sun,304+138*Math.cos(a),10+138*Math.sin(a),6,6,.056*(1-Math.abs(k)/14));
        }
        flare(sun,x,y,warm,28);
        halo(sun,436,50,42,57,.1+.105*pulse(1.21));
        halo(fire,298+Math.sin(t*.7)*5,332,40,16,warm*.21);
        for(let i=0;i<28;i++){
          const [a,b,c,d]=dust[i],x=191+a*119+Math.cos(t*.72+d*21)*6;
          halo(fire,x,315+49*b,3+c*9,.6+c,shimmer(d*110+t*(1+c))*.36);
        }
      }else{
        halo(sun,354,372,96,219,.13+.11*pulse(.92));
        halo(white,198,420,21,21,.14+.32*pulse(2.8));
      }
      for(const [a,b,c,d] of dust){
        const v=wrap(b+t*(.019+c*.051),1),x=(stage?80:175)+a*(stage?265:262)+Math.sin(9*v+16*d)*10;
        const y=(1-v)*H,alpha=Math.sin(v*Math.PI)*(.21+.56*shimmer(t*2.35+b*44));
        if(stage&&x>258&&y<118)continue;
        const r=.45+c*1.4;halo(c>.4?sun:fire,x,y,r,r,alpha);
      }
    }else if(key==='celadon'||key==='dew'){
      const wide=key==='celadon',x=wide?431:257,y=wide?114:295;
      flare(white,x+Math.sin(t*.9)*4,y,.19+shimmer(t*1.12)*.64,wide?20:34);
      if(wide){
        rings(455,303,177,t*.225,.31,'#d2fdf8');
        rings(162,309,106,t*.193+.2,.19,'#defad9');
        const a=2.11+1.1*pulse(.74);
        flare(white,461+93*Math.cos(a),211+89*Math.sin(a),.15+.49*pulse(1.78),17);
        for(const [a,b,c,d] of dust.slice(0,44)){
          halo(white,214+a*402+5*Math.sin(t+d*50),296+b*b*55,3+c*14,.4+1.2*d,.49*shimmer(t*(1+c)+a*85));
        }
      }else{
        const v=3.47+.38*Math.sin(t*.84);
        halo(white,320+99*Math.cos(v),214+99*Math.sin(v),23,27,.16+.3*pulse(1.6));
        rings(355,H*.88,282,t*.204,.15,'#e9ffff');
      }
    }else if(key==='whale'||key==='tunnel'){
      if(key==='whale'){
        // Glitter travels along the strip of surf. Keep the bridge and carriage still.
        for(const [a,b,c,d] of dust){
          const anchor=wrap(a+t*.014,1);
          const x=167+410*anchor+Math.sin(t*.8+b*12)*5,y=189-161*anchor+(b-.5)*120+camX;
          if(y>91+x*.294||y<0)continue;
          const l=shimmer(t*(1.4+1.1*c)+d*30);
          halo(white,x,y,.98+c*4.8,.65+c,l*.69);
          if(c>.93)flare(frost,x,y,l*.48,8);
        }
        halo(sun,493,111,106,60,.11+.15*pulse(.82));
      }else{
        halo(sun,201,411,130,136,.07+.17*pulse(.91));
        for(const [a,b,c,d] of dust.slice(0,52)){
          const v=wrap(a+t*(.05+.1*c),1);halo(frost,88+v*425,625+100*b-v*47,1+2*c,1+c,.6*shimmer(t*2+d*38));
        }
      }
    }else if(key==='leap'||key==='turn'){
      if(key==='turn'){rain(-18,1,.83);halo(sun,362,292,32,76,.09+.1*pulse(1.7))}
      else{
        halo(sun,159,85,85,145,.1+pulse(.7)*.13);
        halo(frost,587,40,89,111,.09+pulse(.88)*.17);
        rings(341,343,89,t*.31,.23,'#d5e9ce');
        for(const [a,b,c,d] of dust.slice(0,63)){
          const v=wrap(b+t*(.05+c*.095),1);
          const x=a*620+v*40+Math.cos(v*18+5*c)*8,y=v*(H+8);
          if(x>276&&x<480&&y<252)continue;
          if(c>.87){
            ctx.save();ctx.translate(x,y);ctx.rotate(v*8+8*c);
            ctx.scale(1,Math.cos(v*12)*.65);ctx.fillStyle='#d3df7a';ctx.globalAlpha=.55*Math.sin(Math.PI*v);
            ctx.beginPath();ctx.moveTo(-4,0);ctx.quadraticCurveTo(0,-2.3,4,0);ctx.quadraticCurveTo(0,2,-4,0);ctx.fill();ctx.restore();
          }else halo(sun,x,y,1.2+c,1.2+c,.36*shimmer(t*1.5+d*15));
        }
      }
    }else if(key==='arcade'||key==='ride'){
      rain(key==='ride'?-104:-27,.92,key==='ride'?.84:.61);
      if(key==='arcade'){
        const sweep=wrap(t*.18,1)*830-90;
        for(const [x1,x2] of [[0,75],[134,220],[272,359],[414,496],[558,633]]){
          ctx.save();ctx.beginPath();ctx.rect(x1,139,x2-x1,58);ctx.clip();
          halo(frost,sweep,168,92,44,.65);ctx.restore();
        }
        halo(fire,408,183,38,30,.34+.19*pulse(2.2));
        halo(fire,419,335,32,56,.13+.14*pulse(1.3));
        rings(166,323,56,t*.48,.34,'#b6d6fa');rings(456,286,40,t*.58,.25,'#e7aa7b');
      }else{
        halo(fire,180,610,83,84,.14+.3*pulse(2.3));halo(sun,315,700,75,83,.18+.24*pulse(1.6));
      }
    }else if(key==='soar'||key==='visor'){
      if(key==='soar'){
        halo(sun,434,89,51,35,.19+.21*pulse(1));
        for(let j=0;j<6;j++){
          const a=wrap(.11+t*.031+j*.061,1),x=646-a*680,y=130+16*Math.sin(a*5.1)+Math.cos(j*3.4)*17;
          if(x>392&&x<540)continue;
          const f=1.3+1.1*Math.sin(t*6+j*2),s=j%2?2.8:4.3;
          ctx.save();ctx.globalCompositeOperation='source-over';
          line(x,y,s,-f,.64,.66,'#12202a');line(x,y,-s,-f*.72,.69,.58,'#12202a');ctx.restore();
        }
      }else flare(white,306+19*Math.sin(t*.68),299,.08+.38*shimmer(t*.94),36);
    }
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  }
  function setPlay(flag){
    playing=flag&&!skip();
    timer.hidden=skip();
    timer.classList.toggle('paused',!playing);
    timer.title=playing?'暂停轮播':'播放精选';
    timer.setAttribute('aria-label',timer.title);
    $('#hero-live').setAttribute('aria-live',playing?'off':'polite');
  }
  timer.addEventListener('click',()=>{setPlay(!playing);wake()});
  function manualSelect(){setPlay(false);elapsed=0}
  function leaveImage(){
    underPointer=false;looking=false;cx=cy=0;
    home.classList.remove('inspecting');
  }
  home.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'||!desktop.matches||!visible()||skip())return;
    const bounds=home.getBoundingClientRect();
    hoverX=e.clientX-bounds.left;hoverY=e.clientY-bounds.top;
    cx=hoverX/bounds.width*2-1;cy=hoverY/bounds.height*2-1;
    const active=!e.target.closest('a,button,.filmstrip,.hero-links')&&bounds.bottom>innerHeight*.6;
    if(active&&!looking){trackX=hoverX;trackY=hoverY}
    looking=active;
    home.classList.toggle('inspecting',active);
    underPointer=!!e.target.closest('.filmstrip,.hero-links');
  });
  home.addEventListener('pointerleave',leaveImage);
  home.addEventListener('focusin',e=>{if(e.target!==timer&&e.target.matches(':focus-visible'))manualSelect()});
  home.addEventListener('pointerdown',e=>{
    pointer=!e.target.closest('a,button,.filmstrip,.hero-links')&&e.button===0&&e.isPrimary?
      {x:e.clientX,y:e.clientY}:null;
  });
  home.addEventListener('pointercancel',()=>pointer=null);
  home.addEventListener('click',e=>{
    if(!pointer||e.target.closest('a,button,.filmstrip,.hero-links')||e.defaultPrevented)return;
    const d=Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y);
    pointer=null;
    if(d>6||!visible()||getSelection()?.toString())return;
    $('#hero-open').click();
  });
  function stopFrame(){
    cancelAnimationFrame(film);film=0;clock=0;
  }
  function wake(){
    if(!film&&visible()&&visibleHero&&!skip())film=requestAnimationFrame(frame);
  }
  function frame(now){
    film=0;
    if(!visibleHero||!visible()||skip()){clock=0;return}
    const delta=clock?clamp(now-clock,0,86):0;
    clock=now;time+=delta*.001;
    if(playing&&!underPointer){
      // The next cover gets one low-priority request while this slide is playing.
      if(elapsed<frameDuration*.57&&elapsed+delta>=frameDuration*.57)primeFeature(shown()+1);
      elapsed+=delta;
      progress.style.strokeDashoffset=String(Math.max(0,1-elapsed/frameDuration));
      if(elapsed>=frameDuration){elapsed=0;selectFeature(shown()+1,false)}
    }
    const damper=1-Math.exp(-delta*.0043);
    camX+=(cx-camX)*damper;camY+=(cy-camY)*damper;
    if(looking){
      const follow=1-Math.exp(-delta*.024);
      trackX+=(hoverX-trackX)*follow;trackY+=(hoverY-trackY)*follow;
      cursor.style.transform='translate3d('+trackX.toFixed(1)+'px,'+trackY.toFixed(1)+'px,0)';
    }
    const zoom=1.016+.027*(1-Math.cos(time*.37))*.5;
    const depth=clamp(scrollY/path.H,0,1);
    const transform='translate3d('+(-camX*.66).toFixed(3)+'%,'+(depth*14-camY*.64).toFixed(3)+'%,0) scale('+zoom.toFixed(5)+')';
    light.style.transform=screen.style.transform=transform;
    if(now-lastPaint>=lightInterval-1){paint(time,artIndex);lastPaint=now}
    wake();
  }

  /* Letterpress title and seven moving shutter edges. One original is used
     throughout the wipe, so no seams or out-of-register duplicate images. */
  function setTitle(delay,full){
    if(skip())return;
    const title=$('#hero-title'),value=title.textContent;
    title.setAttribute('aria-label',value);
    const letters=Array.from(value,c=>{
      const span=document.createElement('span');
      span.setAttribute('aria-hidden','true');span.textContent=c;return span;
    });
    title.replaceChildren(...letters);
    letters.forEach((el,i)=>{
      animate(el,[{opacity:0,transform:'translate3d(0,94%,0) rotateX(-53deg) rotateZ(6deg)'},
        {opacity:1,transform:'none'}],full?910:720,delay+48*i);
    });
    rise($('.hero-kind'),delay,11,560);
    animate($('#hero-en'),[
      {opacity:0,clipPath:'inset(-25% 104% -40% -5%)',transform:'translate3d(-22px,13%,0)'},
      {opacity:1,clipPath:'inset(-25% -9% -40% -5%)',transform:'none'}
    ],full?1010:750,delay+126);
    rise($('#feature-number'),delay,10,410);
  }
  function shutters(t,dir){
    const points=['0% -1%'];
    for(let i=0;i<7;i++){
      const step=dir>0?i:6-i;
      const edge=clamp((t-step*.043)/.742);
      const v=edge*104-2,slant=Math.sin(edge*Math.PI)*4*dir;
      points.push((i*100/7)+'% '+(v+slant)+'%',((i+1)*100/7)+'% '+(v-slant)+'%');
    }
    return 'polygon('+points.join(',')+',100% -1%)';
  }
  function transition(old,art,n,dir){
    artIndex=n;elapsed=0;time=0;align();
    if(skip()||!visible()||old===art)return;
    screen.getAnimations({subtree:true}).filter(a=>['shutter','dolly','last'].includes(a.id)).forEach(a=>a.cancel());
    for(const el of screen.children){el.style.zIndex=''}
    old.style.zIndex=1;art.style.zIndex=2;
    animate(old,[{opacity:1,transform:'scale(1)'},{opacity:1,offset:.74},{opacity:0,transform:'scale(1.048)'}],902,0,'linear','last');
    const vertical=dir>0;
    const mask=n===0||n===1?[{clipPath:'circle(0% at '+(n?'68% 52%':'51% 24%')+')'},{clipPath:'circle(121% at '+(n?'68% 52%':'51% 24%')+')'}]:
      n===2||n===5?[{clipPath:vertical?'polygon(-24% 0,-20% 0,-2% 100%,-24% 100%)':'polygon(102% 0,124% 0,124% 100%,120% 100%)'},
                        {clipPath:vertical?'polygon(-24% 0,103% 0,121% 100%,-24% 100%)':'polygon(-21% 0,124% 0,124% 100%,-3% 100%)'}]:
      n===3?[{clipPath:'inset(0 49.9% 0 49.9%)'},{clipPath:'inset(0 0 0 0)'}]:null;
    const edges=mask||Array.from({length:19},(_,i)=>({clipPath:shutters(i/18,dir)}));
    animate(art,edges,885,0,shift,'shutter');
    animate(art,[{transform:'scale(1.105)'},{transform:'scale(1)'}],1500,0,curve,'dolly');
    animate(light,[{opacity:0},{opacity:1}],560,525);
    setTitle(225,false);
    wake();
  }
  function revealHome(cinematic){
    if(skip())return;
    align();paint(0,artIndex);
    const t=cinematic?635:40;
    setTitle(t,true);
    rise($('.hero-links'),t+249,18,745);
    rise($('.strip-nav'),t+185,16,710);
    rise($('.scroll'),t+365,15,660);
    $$('#feature-list button').forEach((el,i)=>animate(el,[
      {opacity:0,clipPath:'inset(0 0 100% 0)',transform:'translateY(27px) rotate(-4deg)'},
      {clipPath:'inset(-7px -7px -7px -7px)',transform:'none'}
    ],735,t+173+44*i));
    rise($('#masthead'),t+150,-21,825);
    if(cinematic){
      for(const el of [screen,light]){
        animate(el,[{scale:'1.29'},{scale:'1'}],2050,130,'cubic-bezier(.16,.72,.13,1)','zoom-in');
      }
      animate(light,[{opacity:.1},{opacity:1}],570,340);
    }
  }


  /* The archive is assembled from independent sheets. Intersections are observed
     once so returning from a detail view never resets the reader's position. */
  let sheetsObserver;
  const archive=$('#archive'),visual=$('#visual'),slider=$('#split'),compare=$('#compare');
  function enterTile(el,i){
    const delay=Math.min(245,i*59);
    if(el.classList.contains('atlas-card')){
      const mask=el.classList.contains('verticals')?'inset(94% 0 0 0)':'inset(0 95% 0 0)';
      el.querySelectorAll('.sample-art').forEach((strip,j)=>{
        const late=delay+j*78;
        animate(strip,[{clipPath:mask,opacity:.04},{clipPath:'inset(-8% -8% -8% -8%)',opacity:1}],760,late);
        animate(strip.querySelector(':scope>img'),[{scale:1.12},{scale:1}],1120,late);
      });
      rise(el.querySelector('.folder-caption'),delay+215,14);
    }else if(el.matches('.volume-label,.folio-head')){
      Array.from(el.children).forEach((child,j)=>rise(child,delay+j*88,16,620));
    }else if(el.classList.contains('tile')){
      const wall=archive.classList.contains('images');
      const frames=wall?[
        {opacity:.05,transform:'perspective(1100px) translateY(77px) rotateX(16deg) rotateZ(-4deg) scale(.88)'},
        {opacity:1,transform:'none'}
      ]:[
        {clipPath:'inset(0 0 95% 0)',transform:'translate3d(0,22px,0)'},
        {clipPath:'inset(0 0 0 0)',transform:'none'}
      ];
      animate(el,frames,wall?860:690,delay);
      const image=el.querySelector(':scope>img');
      if(image)animate(image,[{scale:1.13},{scale:1}],1100,delay);
      if(el.nextElementSibling?.tagName==='SMALL')rise(el.nextElementSibling,delay+164,9);
    }else if(el.classList.contains('series-description')){
      Array.from(el.children).forEach((line,j)=>rise(line,j*60+delay,14,670));
    }
  }
  function archiveChanged(){
    if(sheetsObserver)sheetsObserver.disconnect();
    if(skip()||!('IntersectionObserver' in window))return;
    sheetsObserver=new IntersectionObserver((entries,obs)=>{
      const pending=entries.filter(e=>e.isIntersecting&&e.target.isConnected);
      pending.forEach(({target},i)=>{obs.unobserve(target);enterTile(target,i)});
    },{rootMargin:'0px 0px -1% 0px'});
    $$('#archive .tile,#archive .series-description,#archive .atlas-card,#archive .volume-label,#archive .folio-head').forEach(el=>sheetsObserver.observe(el));
    if(visual.getBoundingClientRect().top<innerHeight*.7)introLabel();
  }
  function introLabel(){
    animate($('#visual-heading'),[
      {opacity:0,clipPath:'inset(85% -7% -22% -10%)',transform:'translateY(25px)'},
      {opacity:1,clipPath:'inset(-22% -7% -22% -10%)',transform:'none'}
    ],672);
    rise($('#visual-heading em'),95,13,660);rise($('#count'),150,10);
  }
  function watchText(){
    if(skip()||!('IntersectionObserver' in window))return;
    const obs=new IntersectionObserver(es=>{
      es.forEach(e=>{
        if(!e.isIntersecting)return;
        obs.unobserve(e.target);
        if(e.target.id==='visual-heading'){introLabel();
          $$('#filters button,#views button').forEach((b,i)=>rise(b,45+i*25,8,556));return}
        if(e.target===compare){labChanged(false);return}
        rise(e.target,35,22,803);
      });
    },{threshold:.08});
    if(visual.getBoundingClientRect().top>=innerHeight*.7)obs.observe($('#visual-heading'));
    for(const el of $$('#lab-heading,#compare,#name,.statement p,.contact,.lab-head p,.rounds-title'))obs.observe(el);
  }
  let lit=null;
  archive.addEventListener('pointermove',e=>{
    if(!desktop.matches||skip()||e.pointerType==='touch')return;
    const tile=e.target.closest('.tile');
    if(!tile){lit=null;return}
    const rect=tile.getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    const x=clamp((e.clientX-rect.left)/rect.width),y=clamp((e.clientY-rect.top)/rect.height);
    tile.style.setProperty('--spot-x',x*100+'%');
    tile.style.setProperty('--spot-y',y*100+'%');
    if(lit!==tile)lit=tile;
  });
  // A short, interruptible pass demonstrates how to operate the comparison.
  // The real form value stays untouched; mouse, touch and keyboard always win.
  let demo=0,adjusted=false;
  function endDemo(){
    cancelAnimationFrame(demo);demo=0;
    compare.style.setProperty('--split',slider.value+'%');
  }
  function labChanged(change=true){
    endDemo();
    if(change)adjusted=false;
    if(skip()||adjusted)return;
    const rect=compare.getBoundingClientRect();
    if(rect.top>innerHeight||rect.bottom<=0)return;
    if(change){
      rise($('#lab-description'),40,12);
      $$('.var-list button').forEach((el,i)=>rise(el,35*i,10,490));
    }
    const start=performance.now();
    const sweep=t=>{
      if(adjusted||skip()||document.hidden||viewer.open){endDemo();return}
      const u=clamp((t-start)/2060);
      const v=50+22*Math.sin(u*tau)*Math.sin(u*Math.PI)*1.23;
      compare.style.setProperty('--split',v+'%');
      if(u<1)demo=requestAnimationFrame(sweep);else endDemo();
    };
    demo=requestAnimationFrame(sweep);
  }
  ['pointerdown','keydown','input','focusin'].forEach(name=>$('.comparison').addEventListener(name,()=>{
    adjusted=true;endDemo();
  },true));


  /* Shared-image transition. The board travels from the actual clicked plate
     to the uncut original, respecting rotated prints and full-screen covers. */
  const board=$('#artboard'),stage=$('#stage');
  let source=null,originalKey='',exitTimer=0;
  const wash='#111210';
  function targetFor(el){
    if(!el||el===document.body||!el.isConnected)return null;
    if(el.id==='hero-open')return home;
    if(el.classList.contains('series-description'))return el.closest('article').querySelector('.tile');
    if(el.classList.contains('single'))return el.querySelector('.tile');
    return el;
  }
  function fromSource(element){
    const r=element?.getBoundingClientRect(),dst=board.getBoundingClientRect();
    if(!r||r.bottom<0||r.top>innerHeight||r.width<1||!dst.width||!dst.height)
      return 'translateY(28px) scale(.89)';
    const x=r.x+r.width*.5-(dst.x+dst.width*.5),y=r.y+r.height*.5-(dst.y+dst.height*.5);
    const isCover=element===home,ratio=(isCover?Math.max:Math.min)(r.width/dst.width,r.height/dst.height);
    return 'translate3d('+x+'px,'+y+'px,0) scale('+clamp(ratio,.045,2.6)+')';
  }
  function cleanBoard(){
    board.getAnimations().forEach(a=>a.cancel());
    stage.classList.remove('unfolding');
  }
  function resetViewer(){
    clearTimeout(exitTimer);
    viewer.getAnimations({subtree:true}).filter(a=>a.id!=='').forEach(a=>a.cancel());
    stage.classList.remove('unfolding');
    viewer.classList.remove('departure');
    source=null;
  }
  function designIn(delay){
    board.querySelectorAll('.lion-flap').forEach((el,i)=>{
      const dir=i?1:-1;
      animate(el,[{transform:'rotateY('+(dir*86)+'deg)',filter:'brightness(.56)'},{transform:'none',filter:'brightness(1)'}],825,delay+90*i,curve,'unfold');
    });
    const pieces=board.querySelectorAll('.shards>i,.route>i,.stamps>span,.scent-line>span');
    pieces.forEach((el,i)=>{
      const isShard=el.parentElement.classList.contains('shards');
      const v=isShard?18:24;
      animate(el,[{opacity:.08,transform:'translateY('+((i%2?1:-1)*v)+'%) scale(.91)'},{opacity:1,transform:'none'}],
        isShard?540:665,delay+(isShard?(i*73)%290:i*45));
    });
    const dial=board.querySelector('.moon-dial,.petals');
    if(dial)animate(dial,[{opacity:0,transform:'rotate(-64deg) scale(.66)'},{opacity:1,transform:'none'}],1340,delay);
  }
  function openViewer(element){
    leaveImage();stopFrame();endDemo();
    source=targetFor(element);originalKey=location.hash;
    if(skip())return;
    cleanBoard();
    const transform=fromSource(source);
    stage.classList.add('unfolding');
    const flight=animate(board,[{opacity:source?.isConnected ? .82 : .05,transform},{opacity:1,transform:'none'}],
      610,0,'cubic-bezier(.22,.78,.19,1)','flight');
    flight.onfinish=()=>stage.classList.remove('unfolding');
    animate(viewer,[{backgroundColor:'rgba(17,18,16,0)'},{backgroundColor:wash}],442,0,'ease-out','wash');
    rise($('.viewer-head'),155,-16,500);rise($('#viewer-nav'),230,12,470);
    animate($('.viewer-panel'),[
      {opacity:0,transform:'translate3d(32px,9px,0)'},{opacity:1,transform:'none'}
    ],665,155);
    $$('#detail-strip button').forEach((el,i)=>rise(el,290+i*34,10,450));
    designIn(250);
  }
  function detail(dir,group){
    if(skip())return;
    cleanBoard();
    const clip=dir>0?'inset(0 91% 0 0)':'inset(0 0 0 91%)';
    animate(board,[{opacity:.36,clipPath:clip,transform:'translate3d('+(dir*20)+'px,0,0) scale(1.04)'},
      {opacity:1,clipPath:'inset(0 0 0 0)',transform:'none'}],517);
    if(group){
      rise($('#detail-info'),75);
      $$('#detail-strip button').forEach((el,i)=>rise(el,95+i*29,8));
    }else{
      rise($('#detail-count'),0,7,310);rise($('#detail-title'),35,8,375);
      rise($('#detail-note'),70,8,420);
    }
    rise($('#viewer-label'),74,10,450);designIn(100);
  }
  function zoom(from){
    if(skip()||viewer.classList.contains('departure'))return;
    cleanBoard();
    const to=getComputedStyle(board).transform;
    if(from!==to)animate(board,[{transform:from},{transform:to}],375,0,curve,'zoom');
  }
  function leaveViewer(done){
    if(skip())return done();
    const was=getComputedStyle(board).transform;
    const current=location.hash===originalKey;
    const ret=current?source:targetFor(room.open?null:$('#archive [data-key="'+location.hash.slice(6)+'"]'));
    const r=ret?.getBoundingClientRect();
    const same=ret&&r?.bottom>0&&r?.top<innerHeight&&!viewer.classList.contains('zoomed')&&viewer.scrollTop<100;
    const duration=same?324:220;
    cleanBoard();
    viewer.classList.add('departure');
    if(same)stage.classList.add('unfolding');
    const end=same?fromSource(ret):'translate3d(0,15px,0) scale(.97)';
    const out=(el,frames,t)=>el.animate(frames,{duration:t,fill:'forwards',easing:'cubic-bezier(.45,0,.26,1)',id:'close'});
    out(board,[{opacity:1,transform:was},{opacity:same?.3:0,transform:end}],duration);
    out(viewer,[{backgroundColor:wash},{backgroundColor:'rgba(17,18,16,0)'}],duration);
    for(const el of $$('.viewer-head,.viewer-panel,#viewer-nav'))out(el,[{opacity:1},{opacity:0}],duration*.62);
    exitTimer=setTimeout(done,duration);
  }

  function resume(){
    if(room.open){redraw();return}
    if(visible())wake();
  }
  function start(){
    setPlay(!skip());
    align();archiveChanged();watchText();
    if(viewer.open)openViewer(null);
    if(!skip()&&scrollY<4&&['','#home'].includes(location.hash)&&!viewer.open)openRoom(false);
    else if(!skip()&&visible()&&scrollY<4&&!location.hash)revealHome(false);
    if('IntersectionObserver' in window){
      const watchHome=new IntersectionObserver(([e])=>{
        visibleHero=e.isIntersecting;
        if(!visibleHero){leaveImage();stopFrame()}else wake();
      });
      watchHome.observe(home);
    }
    if('ResizeObserver' in window)new ResizeObserver(align).observe(home);
    window.addEventListener('resize',align);
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){stopFrame();cancelAnimationFrame(loop)}
      else resume();
    });
    motion.addEventListener('change',()=>{
      if(skip()){
        if(room.open&&!manual)finishRoom();
        stopFrame();leaveImage();
        screen.style.transform=light.style.transform='';
        screen.getAnimations({subtree:true}).forEach(a=>a.cancel());
        ctx?.clearRect(-5000,-5000,10000,10000);
      }
      setPlay(!skip());replay.hidden=skip();
      align();resume();
    });
    resume();
  }
  return {start,resume,resizeCover:align,manualSelect,transition,archiveChanged,labChanged,zoom,detail,openViewer,resetViewer,leaveViewer};
};