(function(global){'use strict';
/* 稳定层：颜色归一化、透明度浮层和最近颜色；每个实例单独清理。 */
function factory(options){options=options||{};var window=global,document=options.document||global.document,localStorage=options.storage||global.localStorage;
  function richColor(c){var cv=document.createElement('canvas').getContext('2d');cv.fillStyle='#000000';cv.fillStyle=c;cv.fillRect(0,0,1,1);var a=cv.getImageData(0,0,1,1).data;return '#'+Array.from(a).map(function(v){return v.toString(16).padStart(2,'0');}).join('').toUpperCase();}
  var activeAlphaColorPickerCleanup=null;
  var ALPHA_COLOR_RECENTS_KEY='groot_design_recent_alpha_colors';
  function alphaColorRecentList(){
    try{
      var list=JSON.parse(localStorage.getItem(ALPHA_COLOR_RECENTS_KEY)||'[]');
      if(!Array.isArray(list))return [];
      return list.map(function(item){return richColor(item);}).filter(function(item,index,list){return /^#[0-9A-F]{8}$/.test(item)&&list.indexOf(item)===index;}).slice(0,20);
    }catch(_){return [];}
  }
  function alphaColorRemember(value){
    var hex=richColor(value||'#000000FF'),fixed=['#00000000','#000000FF','#FFFFFFFF'],list=alphaColorRecentList().filter(function(item){return item!==hex&&fixed.indexOf(item)<0;});
    if(fixed.indexOf(hex)<0)list.unshift(hex);list=list.slice(0,20);
    try{localStorage.setItem(ALPHA_COLOR_RECENTS_KEY,JSON.stringify(list));}catch(_){ }
    return list;
  }
  function alphaColorCheckerBackground(size){
    var unit=Math.max(4,Number(size)||8);
    return 'linear-gradient(45deg,#d8dee8 25%,transparent 25%,transparent 75%,#d8dee8 75%,#d8dee8),linear-gradient(45deg,#d8dee8 25%,transparent 25%,transparent 75%,#d8dee8 75%,#d8dee8)';
  }
  function alphaColorParts(value){
    var hex=richColor(value||'#000000FF');
    var r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16),a=parseInt(hex.slice(7,9),16);
    var rn=r/255,gn=g/255,bn=b/255,max=Math.max(rn,gn,bn),min=Math.min(rn,gn,bn),delta=max-min,h=0,s=max===0?0:delta/max;
    if(delta){
      if(max===rn)h=60*(((gn-bn)/delta)-Math.floor(((gn-bn)/delta)/6)*6);
      else if(max===gn)h=60*((bn-rn)/delta+2);
      else h=60*((rn-gn)/delta+4);
    }
    if(h<0)h+=360;
    return {h:h,s:s*100,v:max*100,a:a};
  }
  function alphaColorHex(h,s,v,a){
    h=Number(h);h=h-Math.floor(h/360)*360;s=Math.max(0,Math.min(100,Number(s)))/100;v=Math.max(0,Math.min(100,Number(v)))/100;
    var c=v*s,x=c*(1-Math.abs((h/60)-Math.floor((h/60)/2)*2-1)),m=v-c,r=0,g=0,b=0;
    if(h<60){r=c;g=x;}else if(h<120){r=x;g=c;}else if(h<180){g=c;b=x;}else if(h<240){g=x;b=c;}else if(h<300){r=x;b=c;}else{r=c;b=x;}
    function byte(n){return Math.round((n+m)*255).toString(16).padStart(2,'0').toUpperCase();}
    return '#'+byte(r)+byte(g)+byte(b)+Math.round(Math.max(0,Math.min(255,a))).toString(16).padStart(2,'0').toUpperCase();
  }
  function paintAlphaColorSwatch(swatch,value){
    if(!swatch)return;
    if(value===''||value==null){
      swatch.dataset.colorValue='';swatch.title='空值';swatch.style.backgroundColor='#fff';
      swatch.style.backgroundImage=alphaColorCheckerBackground(8);swatch.style.backgroundSize='8px 8px,8px 8px';swatch.style.backgroundPosition='0 0,4px 4px';return;
    }
    var hex=richColor(value),r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16),a=parseInt(hex.slice(7,9),16)/255;
    swatch.dataset.colorValue=hex;swatch.title=hex;swatch.style.backgroundColor='#fff';
    swatch.style.backgroundImage='linear-gradient(rgba('+r+','+g+','+b+','+a+'),rgba('+r+','+g+','+b+','+a+')),'+alphaColorCheckerBackground(8);
    swatch.style.backgroundSize='100% 100%,8px 8px,8px 8px';swatch.style.backgroundPosition='0 0,0 0,4px 4px';
  }
  function bindAlphaColorPicker(swatch,textInput,value,onPick,disabled,titleText,onPreview){
    if(!swatch)return;
    swatch.setAttribute('role','button');swatch.setAttribute('tabindex',disabled?'-1':'0');swatch.setAttribute('aria-label','打开颜色选择器');swatch.setAttribute('aria-haspopup','dialog');swatch.setAttribute('aria-disabled',String(!!disabled));
    if(disabled)return;
    var initial=richColor(value||'#000000FF');
    function openPicker(){
      if(swatch.getAttribute('aria-disabled')==='true')return;
      if(activeAlphaColorPickerCleanup){if(activeAlphaColorPickerCleanup.swatch===swatch)return;activeAlphaColorPickerCleanup();}
      var state=alphaColorParts(textInput&&textInput.value||swatch.dataset.colorValue||initial),panel=document.createElement('div');
      panel.className='gd-alpha-color-pop';panel.setAttribute('role','dialog');panel.setAttribute('aria-label',String(titleText||'颜色'));
      panel.style.cssText='position:fixed;z-index:2147483000;width:194px;max-width:calc(100vw - 16px);box-sizing:border-box;padding:10px;border:1px solid #d8dee8;border-radius:10px;background:#fff;color:#334155;box-shadow:0 10px 30px rgba(20,35,55,.18);font:12px/1.4 Arial,sans-serif';
      var head=document.createElement('div');head.style.cssText='display:flex;align-items:center;gap:8px;margin-bottom:10px';
      var title=document.createElement('strong');title.textContent=String(titleText||'颜色');title.style.cssText='flex:1;min-width:0;font-size:12px;color:#334155;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
      var closeBtn=document.createElement('button');closeBtn.type='button';closeBtn.textContent='×';closeBtn.title='关闭';closeBtn.style.cssText='width:24px;height:24px;padding:0;border:1px solid #d7dde8;border-radius:6px;background:#fff;color:#667085;font-size:16px;line-height:20px;cursor:pointer';
      head.append(title,closeBtn);
      var plane=document.createElement('div');plane.style.cssText='position:relative;width:172px;max-width:100%;height:172px;border-radius:6px;overflow:hidden;cursor:crosshair;touch-action:none;background-image:linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl('+state.h+',100%,50%))';
      var marker=document.createElement('i');marker.style.cssText='position:absolute;width:14px;height:14px;box-sizing:border-box;border:2px solid #fff;border-radius:50%;box-shadow:0 0 0 1px rgba(15,23,42,.65);transform:translate(-50%,-50%);pointer-events:none';plane.appendChild(marker);
      function buildTrack(extra){
        var wrap=document.createElement('div');wrap.style.cssText='position:relative;height:24px;margin-top:9px;border-radius:999px;overflow:visible;cursor:pointer;touch-action:none;'+(extra||'');
        var rail=document.createElement('div');rail.style.cssText='position:absolute;left:0;right:0;top:6px;height:12px;border-radius:2px;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(80,90,105,.22)';
        var handle=document.createElement('div');handle.style.cssText='position:absolute;top:0;bottom:0;width:0;transform:translateX(-50%);pointer-events:none';
        var upper=document.createElement('i');upper.style.cssText='position:absolute;left:-5px;top:0;width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:6px solid #000';
        var lower=document.createElement('i');lower.style.cssText='position:absolute;left:-5px;bottom:0;width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-bottom:6px solid #000';
        handle.append(upper,lower);wrap.append(rail,handle);return {wrap:wrap,rail:rail,handle:handle};
      }
      var hueTrack=buildTrack();
      hueTrack.rail.style.background='linear-gradient(to right,#FF0000 0,#FFFF00 17%,#00FF00 33%,#00FFFF 50%,#0000FF 67%,#FF00FF 83%,#FF0000 100%)';
      var alphaTrack=buildTrack();
      alphaTrack.rail.style.backgroundColor='#fff';alphaTrack.rail.style.backgroundImage=alphaColorCheckerBackground(8);
      alphaTrack.rail.style.backgroundSize='8px 8px,8px 8px';alphaTrack.rail.style.backgroundPosition='0 0,4px 4px';
      var alphaOverlay=document.createElement('div');alphaOverlay.style.cssText='position:absolute;inset:0;border-radius:2px;pointer-events:none';alphaTrack.rail.appendChild(alphaOverlay);
      var pinnedWrap=document.createElement('div');pinnedWrap.style.cssText='display:flex;gap:6px;margin-top:10px;justify-content:flex-start';
      var recentWrap=document.createElement('div');recentWrap.style.cssText='display:grid;grid-template-columns:repeat(10,14px);grid-auto-rows:16px;gap:4px;margin-top:6px;justify-content:start';
      panel.append(head,plane,hueTrack.wrap,alphaTrack.wrap,pinnedWrap,recentWrap);document.body.appendChild(panel);
      function placePanel(){
        var rect=swatch.getBoundingClientRect(),pw=panel.offsetWidth,ph=panel.offsetHeight,left=Math.max(8,Math.min(window.innerWidth-pw-8,rect.left+rect.width-pw)),top=rect.bottom+7;
        if(top+ph>window.innerHeight-8)top=Math.max(8,rect.top-ph-7);
        panel.style.left=Math.round(left)+'px';panel.style.top=Math.round(top)+'px';
      }
      placePanel();
      var sourceValue=textInput?textInput.value:(swatch.dataset.colorValue||initial);
      var lastCommitted=sourceValue===''?'':richColor(sourceValue||initial),hasChanged=false,commitTimer=0,closing=false;
      function currentColor(){return alphaColorHex(state.h,state.s,state.v,state.a);}
      function makeColorChip(color,label,target){
        var chip=document.createElement('button');chip.type='button';chip.title=label;chip.setAttribute('aria-label',label);
        var hex=richColor(color),r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16),a=parseInt(hex.slice(7,9),16)/255;
        chip.style.cssText='width:14px;height:16px;flex:0 0 14px;padding:0;border:1px solid #cbd3df;border-radius:5px;cursor:pointer;background-color:#fff;background-image:linear-gradient(rgba('+r+','+g+','+b+','+a+'),rgba('+r+','+g+','+b+','+a+')),'+alphaColorCheckerBackground(6)+';background-size:100% 100%,6px 6px,6px 6px;background-position:0 0,0 0,3px 3px';
        chip.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();state=alphaColorParts(hex);hasChanged=true;preview();scheduleCommit();});
        (target||recentWrap).appendChild(chip);
      }
      function syncRecentUI(){
        pinnedWrap.innerHTML='';recentWrap.innerHTML='';
        makeColorChip('#00000000','透明',pinnedWrap);makeColorChip('#000000FF','黑',pinnedWrap);makeColorChip('#FFFFFFFF','白',pinnedWrap);
        alphaColorRecentList().filter(function(color){return ['#00000000','#000000FF','#FFFFFFFF'].indexOf(color)<0;}).slice(0,20).forEach(function(color){makeColorChip(color,color,recentWrap);});
      }
      function preview(){
        var color=currentColor(),r=parseInt(color.slice(1,3),16),g=parseInt(color.slice(3,5),16),b=parseInt(color.slice(5,7),16);
        plane.style.backgroundImage='linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl('+state.h+',100%,50%))';
        marker.style.left=state.s+'%';marker.style.top=(100-state.v)+'%';
        hueTrack.handle.style.left=(state.h/360*100)+'%';alphaTrack.handle.style.left=(state.a/255*100)+'%';
        alphaOverlay.style.backgroundImage='linear-gradient(to right,rgba('+r+','+g+','+b+',0),rgba('+r+','+g+','+b+',1))';
        if(hasChanged){if(textInput)textInput.value=color;paintAlphaColorSwatch(swatch,color);if(onPreview)onPreview(color);}
        return color;
      }
      function commitNow(){
        clearTimeout(commitTimer);commitTimer=0;if(!hasChanged)return;
        var color=preview();if(color===lastCommitted){hasChanged=false;return;}
        lastCommitted=color;alphaColorRemember(color);syncRecentUI();if(onPick)onPick(color);hasChanged=false;
      }
      function scheduleCommit(){clearTimeout(commitTimer);commitTimer=setTimeout(commitNow,180);}
      function cleanup(){
        if(closing)return;closing=true;clearTimeout(commitTimer);commitNow();
        document.removeEventListener('pointerdown',outside,true);window.removeEventListener('resize',placePanel);window.removeEventListener('scroll',placePanel,true);
        if(panel.parentNode)panel.parentNode.removeChild(panel);
        if(activeAlphaColorPickerCleanup===cleanup)activeAlphaColorPickerCleanup=null;
      }
      function outside(e){if(panel.contains(e.target)||e.target===swatch)return;cleanup();}
      cleanup.swatch=swatch;activeAlphaColorPickerCleanup=cleanup;
      function bindDiscreteSlider(track,max,setValue){
        var dragging=false;
        function assignFromEvent(e){var r=track.rail.getBoundingClientRect(),ratio=r.width?Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)):0;setValue(ratio*max);hasChanged=true;preview();scheduleCommit();}
        track.wrap.addEventListener('pointerdown',function(e){dragging=true;try{track.wrap.setPointerCapture(e.pointerId);}catch(_){ }assignFromEvent(e);e.preventDefault();e.stopPropagation();});
        track.wrap.addEventListener('pointermove',function(e){if(dragging)assignFromEvent(e);});
        track.wrap.addEventListener('pointerup',function(e){if(!dragging)return;dragging=false;assignFromEvent(e);});
        track.wrap.addEventListener('pointercancel',function(){dragging=false;});
      }
      function pointPalette(e){var r=plane.getBoundingClientRect();state.s=Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100));state.v=100-Math.max(0,Math.min(100,(e.clientY-r.top)/r.height*100));hasChanged=true;preview();scheduleCommit();}
      var draggingPlane=false;
      plane.addEventListener('pointerdown',function(e){draggingPlane=true;try{plane.setPointerCapture(e.pointerId);}catch(_){ }pointPalette(e);e.preventDefault();e.stopPropagation();});
      plane.addEventListener('pointermove',function(e){if(draggingPlane)pointPalette(e);});
      plane.addEventListener('pointerup',function(e){if(!draggingPlane)return;draggingPlane=false;pointPalette(e);});
      plane.addEventListener('pointercancel',function(){draggingPlane=false;});
      bindDiscreteSlider(hueTrack,360,function(v){state.h=Math.max(0,Math.min(360,Number(v)||0));});
      bindDiscreteSlider(alphaTrack,255,function(v){state.a=Math.max(0,Math.min(255,Number(v)||0));});
      closeBtn.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();cleanup();});
      panel.addEventListener('pointerdown',function(e){e.stopPropagation();});
      document.addEventListener('pointerdown',outside,true);window.addEventListener('resize',placePanel);window.addEventListener('scroll',placePanel,true);
      syncRecentUI();preview();
    }
    swatch.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();openPicker();});
    swatch.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();openPicker();}});
    paintAlphaColorSwatch(swatch,value===''?'':initial);
  }

return {normalize:richColor,bind:bindAlphaColorPicker,paint:paintAlphaColorSwatch,checker:alphaColorCheckerBackground,parts:alphaColorParts,hex:alphaColorHex,remember:alphaColorRemember,recents:alphaColorRecentList,getActive:function(){return activeAlphaColorPickerCleanup;},close:function(){if(activeAlphaColorPickerCleanup)activeAlphaColorPickerCleanup();}};
}
factory.moduleVersion='1.0.0';factory.moduleUrl=global.document&&global.document.currentScript&&global.document.currentScript.src||'';(global.GrootModules||(global.GrootModules={})).colorTools=factory;
})(window);
