/* Reusable print designs. The letters, rules, serial marks, ornaments and page
   folds remain live at any size. No exported screenshots are used as artwork. */
(()=>{
  const print=window.printLayout;
  const applications={
    'lion-fold':['醒狮 · 三折页','lioneye',19,10,'民俗展览折页'],
    'glaze-ad':['雨过天青 · 香氛广告','dew',3,4,'品牌招贴'],
    'glaze-book':['雨过天青 · 材质手册','earring',16,10,'编辑设计'],
    'admission':['月蚀剧场 · 入场券','a05_orbit',26,10,'票面设计'],
    'programme':['月蚀剧场 · 节目册','moth',16,10,'跨页设计'],
    'fragrance-box':['鸢尾 · 外盒','p01_iris',3,4,'包装设计'],
    'scent-index':['四季 · 试香卡','p02_citrus',13,10,'香卡设计'],
    'sea-mail':['海岬 · 旅行明信片','lighthouse',13,10,'明信片设计'],
    'last-issue':['夜行 · 杂志跨页','nighttrain',3,2,'编辑设计'],
    'wing-book':['发条鸟 · 标本册','r03_cedar',4,5,'装帧设计'],
    'wing-stamps':['发条鸟 · 纪念邮票','r02_opera',8,5,'邮票设计'],
    'folio-ink':['锦鲤 · 双色画册','koi',3,2,'书籍设计'],
    'ballet':['黑羽 · 舞剧海报','swan',3,4,'演出招贴'],
    'city-sheet':['城市夜行 · 过街','h20_cross',3,4,'城市招贴']
  };
  for(const [key,[title,artist,w,h,format]] of Object.entries(applications))
    window.editions[key]={title,artist,w,h,format};
  const cross='<b class="registration">＋</b>';
  const code='<i class="code-bar"></i>';
  const repeats=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('');
  const petal='<svg class="petals" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width=".7">'+
    repeats(37,i=>'<ellipse cx="100" cy="67" rx="20" ry="60" transform="rotate('+(i*9.73)+' 100 100)"/>')+'</svg>';
  const luna='<svg class="moon-dial" viewBox="0 0 130 130" fill="none" stroke="currentColor" stroke-width=".38">'+
    repeats(19,i=>'<circle cx="'+(65+14*Math.sin(i*.17))+'" cy="65" r="'+(62-i*1.94)+'"/>')+'</svg>';
  const design={
    'lion-fold':(img,pic)=>'<span class="lion-paper">'+
      '<span class="lion-face lion-flap">'+img+'<small>上　场　前　　　/　　　01</small></span>'+
      '<span class="lion-header"><small>岭　南　民　俗　　　／　　　影　像　展</small><b>醒狮</b>'+
      '<em>Lion Dance</em><i>01　 上场　　02　 起鼓　　03　 穿巷</i></span>'+
      '<span class="lion-paint lion-flap">'+pic('lionlook')+'<small>03　　　/　　　穿　巷</small></span></span>',
    'glaze-ad':img=>'<span class="jade-image">'+img+'</span><span class="jade-word"><em>Céladon</em></span>'+
      '<span class="jade-fr">雨　过　天　青</span><span class="jade-caption">EAU DE PARFUM　　　·　　　N° 06</span>',
    'glaze-book':(img,pic)=>'<span class="jade-left"><span>'+pic('crackle')+'</span><em>Matériaux</em><small>01　/　青　釉</small>'+
      '<i>GLAZE　　GLASS　　SILK</i></span><span class="jade-right">'+img+'<small>02　 /　 水　光</small></span><span class="spine"></span>',
    admission:img=>'<span class="ticket-face">'+img+luna+'<b>月蚀剧场</b><em>Eclipse Theatre</em><small>ADMIT ONE　　　　序 幕　/　夜 场</small></span>'+
      '<span class="ticket-stub">E · 614<b>池座</b><strong>06 <i>排</i><br>14 <i>座</i></strong>'+code+'</span>',
    programme:(img,pic)=>'<span class="prog-left">'+img+'<small>第一幕　·　飞 蛾 的 耳 语</small></span>'+
      '<span class="prog-right"><em>Prelude.</em><b>序　幕</b><span>'+pic('masque')+'</span>'+
      '<small>I.　月轮升起　　　　II.　白蛾入夜　　　　III.　最后一位观众</small><i>06　—　07</i></span><span class="spine"></span>',
    'fragrance-box':img=>'<span class="box-shadow"></span><span class="scent-side">FOUR SEASONS　　/　　IRIS　　•　　01　　　EAU DE PARFUM</span>'+
      '<span class="scent-front"><i>SEASONS　　　　Nº 01</i><em>Iris</em>'+petal+
      '<small>春 分　／　鸢 尾</small><b>EAU DE PARFUM　　50 ML</b></span>',
    'scent-index':(img,pic)=>'<span class="scent-line">'+['p01_iris','p02_citrus','p03_smoke','p04_ice'].map((x,i)=>
      '<span><b>0'+(i+1)+'</b><span>'+pic(x)+'</span><em>'+['Iris','Citrus','Ember','Pine'][i]+'</em><small>'+
      ['春 分','夏 至','霜 降','冬 至'][i]+'</small></span>').join('')+'</span>',
    'sea-mail':img=>'<span class="sea-back"><b>POST CARD</b><small>海岸线　/　04</small>'+petal+
      '<span class="address">TO</span><i>FROM THE LIGHTHOUSE</i></span>'+
      '<span class="sea-front"><span>'+img+'</span><em>To the Coast</em><b>海 岬　·　花 期</b></span>',
    'last-issue':(img,pic)=>'<span class="night-left">'+img+'<b>LAST<br>TRAIN</b><small>黄 昏　/　末 班 车</small></span>'+
      '<span class="night-right"><span>'+pic('h19_visor')+'</span><em>After Hours</em><small>夜 行　　　VOL. 03　　　　42 — 43</small></span><span class="spine"></span>',
    'wing-book':img=>'<span class="wing-photo">'+img+'</span><span class="wing-edge"></span><span class="wing-text">发 条 鸟<em>Clockwork<br>Birds</em></span>'+
      '<span class="wing-index"><i>VOL. 01</i><small>MECHANICAL ORNITHOLOGY　　/　　FIG. 01</small></span>',
    'wing-stamps':(img,pic)=>'<span class="stamps">'+['r03_cedar','r01_mail','r02_opera'].map((k,i)=>
      '<span><span>'+pic(k)+'</span><b>0'+(i+1)+'</b><small>发 条 鸟</small></span>').join('')+'</span>'+
      '<span class="postmark">'+luna+'<b>06.14</b></span>',
    'folio-ink':img=>'<span class="ink-left"><em>Ink on<br> Paper</em><b>双色版印</b>'+cross+
      '<small>朱 红　＋　靛 蓝<br>VOLUME 01　 　 MECHANICAL KOI</small></span><span class="ink-right">'+img+'</span><span class="spine"></span>',
    ballet:img=>'<span class="ballet-img">'+img+'</span><span class="ballet-head">黑　羽<small>CONTEMPORARY BALLET</small></span>'+
      '<span class="ballet-en"><em>Black Wing</em><small>舞　剧　　/　　第 一 幕</small></span>',
    'city-sheet':img=>'<span class="street">'+img+'</span><span class="city-type">城<br>市<br>夜<br>行</span><span class="city-edge">CROSSWALK　　/　　SIDE A</span>'+
      '<span class="city-en"><em>After Hours</em> 03.</span>'
  };
  window.printLayout=(key,large,loading='lazy',photo=null)=>{
    if(!applications[key])return print(key,large,loading,photo);
    const {artist,title}=window.editions[key];
    const picture=id=>{
      if(photo)return photo(id);
      const path=large?window.works[id].src:'mini/'+id+'.webp';
      return '<img alt="" loading="'+(large?'eager':loading)+'" decoding="async" draggable="false" src="'+path+'">';
    };
    return '<span class="sheet proof proof-'+key+'" role="img" aria-label="'+title+'">'+design[key](picture(artist),picture)+'</span>';
  };
})();
