/* Three poster layouts composed with the portfolio images at their native ratios. */
(() => {
  const prints={
    'print-tide':{title:'潮汐列车 · 沿海线',artist:'h24_train',style:'tide'},
    'print-lunar':{title:'月蚀剧场 · 序幕',artist:'a05_orbit',style:'lunar'},
    'print-water':{title:'入湖 · 静水',artist:'s03_water',style:'water'}
  };
  const compositions={
    tide:image=>
      '<span class="tide-header"><b>Tidal</b><em>Express</em></span>'+
      '<span class="tide-label">海 岸 线<br>COASTAL LINE</span>'+
      '<span class="tide-visual">'+image+'</span>'+
      '<span class="route"><i></i><i></i><i></i><i></i><i></i><i></i></span>'+
      '<span class="tide-title">潮汐列车</span>'+
      '<span class="tide-ticket">VOL. 01<br>ILLUSTRATION</span>',
    lunar:image=>
      '<span class="lunar-head"><span>STAGE DESIGN</span><i></i><span>02 / 03</span></span>'+
      '<span class="lunar-visual">'+image+'</span><span class="orbit"></span>'+
      '<span class="lunar-title">月蚀剧场</span>'+
      '<span class="lunar-word">Eclipse <em>Theatre</em></span>'+
      '<span class="lunar-mark"><i></i><i></i><i></i><i></i><i></i></span>',
    water:image=>{
      const fragments=[
        [33,24,10,12,-2,-5],[37,16,15,13,2,4],[48,8,8,10,-2,-4],[56,19,12,8,4,-4],
        [62,25,19,12,-1,-2],[79,18,6,8,5,4],[81,31,11,12,-5,-2],
        [12,37,12,13,0,0],[25,31,14,18,0,1],[34,27,8,21,2,0],[40,34,17,13,0,0],
        [51,29,14,17,-2,4],[62,37,13,17,0,-1],[75,36,11,11,0,0],[84,43,14,12,-2,2],
        [4,47,14,8,4,-1],[16,50,24,11,0,0],[38,45,12,11,-1,-3],[46,47,17,16,2,1],[72,48,17,11,0,0],
        [10,57,11,17,0,5],[21,61,10,18,-2,0],[28,56,17,11,-1,-1],[35,66,8,10,0,3],
        [47,62,7,9,0,-2],[55,58,21,12,-2,-3],[66,53,4,23,1,-3],[71,60,16,18,2,0],[86,58,9,9,0,3],
        [3,69,12,12,1,0],[21,77,7,6,2,5],[41,73,9,8,3,1],[56,76,11,5,0,-4],[74,80,8,9,0,5],
        [7,38,4,5,-6,-3],[38,17,3,3,0,2],[72,14,3,5,4,-5],[91,74,3,3,4,3],[35,83,3,4,-3,2]
      ];
      const bits=fragments.map(([x,y,w,h,u,v],i)=>'<i style="--x:'+x+'%;--y:'+y+'%;--w:'+w+'%;--h:'+h+'%;--tx:'+(-x+u)+'%;--ty:'+(-y+v)+'%;--n:'+(i%5)+'"></i>').join('');
      return '<span class="whole">'+image+'</span><span class="water-title">Still<br><em>Waters</em></span>'+
        '<span class="water-info">NO. 03<br>ARCHITECTURE</span><span class="shards">'+bits+'</span>'+
        '<span class="water-footer"><span>入湖 &nbsp; / &nbsp; 湖畔美术馆</span><span>LAKESIDE MUSEUM</span></span>';
    }
  };
  window.editions=prints;
  window.printLayout=(key,large,loading='lazy',photo=null)=>{
    const {artist,style,title}=prints[key];
    const src=large?window.works[artist].src:'mini/'+artist+'.webp';
    const img=photo?photo(artist):'<img alt="" draggable="false" decoding="async" loading="'+(large?'eager':loading)+'" src="'+src+'">';
    return '<span class="sheet sheet-'+style+'" style="--piece:url('+src+')" role="img" aria-label="'+title+'">'+compositions[style](img)+'</span>';
  };
})();
