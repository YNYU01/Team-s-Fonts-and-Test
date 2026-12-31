(function(global){
'use strict';
/* 设计模式默认预设的唯一参数来源；用户预设仅存储原生业务属性，不存实例身份或槽位子树。 */
var BUILTINS = {
  frame: {
    static: {backgroundColor:"rgba(0,0,0,0)"},
    styles: {}
  },
  image: {
    static: { position: "relative", vertical: "top", verticalVal: "0", horizontal: "marginLeft", horizontalVal: "0", deep: 0, isPointEventsNone: false, scalePercent: 100 },
    styles: {}
  },
  tabs: {
    static: {
      tabMarginHorizontal: 0, tabFontSize: 16, tabTextVerticalOffset: 0,
      tabUnselectedTextColor: "rgba(0,0,0,0)", tabSelectedTextColor: "rgba(0,0,0,0)",
      tabUnselectedBgColor: "rgba(0,0,0,0)", tabSelectedBgColor: "rgba(0,0,0,0)",
      tabSelectedBorderColor: "rgba(0,0,0,0)", tabUnselectedBorderColor: "rgba(0,0,0,0)",
      banedKey: "", defaultTabKey: "", isLazy: false, tabWidth: 375, tabHeight: 80,
      tabHeaderMarginBottom: 0, tabCount: 2, isFlexWidth: true
    },
    styles: {}
  },
  btn: {
    static: {
      position: "absolute", vertical: "top", horizontal: "left", zIndex: "1",
      isDynamicShow: false,
      jumpAction: {
        handleType: "HANDLE_NOT_JUMP", jumpFull: false, jumpShare: false, jumpLight: false,
        jumpHideMoreOptionBtn: false, jumpHideCloseBtn: false, dialogTitleCover: "",
        dialogPanelCover: "",
        dialogCloseCover: "https://cdn101.zhiyalive.com/public/manager/2025/06/20/575f81d745518b3ed80d9855842809d1.png",
        named_slot: [], dialogHeight: "500", dialogIsRepeat: false
      }
    },
    styles: {}
  },
  pag: {
    static: { position: "absolute", deep: 1, pointerEvents: true },
    styles: {}
  },
  video: {
    static: { scalePercent: 100, translateX: 0, translateY: 0, hideControls: false, loop: false },
    styles: {
      overflow: "hidden", position: "absolute", width: "375px", left: "0px", top: "0px",
      marginLeft: "0px", marginTop: "0px", zIndex: 1, transform: "scale(1)", "transform-origin": "left top"
    }
  },
  imgcar: {
    static: {
      innerStyle: { width: 375, height: 375, isUseInnerHeight: true, left: 0, top: 0 },
      loop: true, auto: false, duration: 2, speed: 0.4, animEffect: "slide"
    },
    styles: {
      paddingLeft: "0px", paddingTop: "0px", paddingRight: "0px", paddingBottom: "0px",
      marginLeft: "0px", marginTop: "0px", marginRight: "0px", marginBottom: "0px"
    }
  },
  imgrule: {
    static: { defaultOpen: true, changeTime: "2022/11/18 00:00:00" },
    /* 图片规则组件原生外下边距固定 -6px（不做坐标换算）。 */
    styles: { marginBottom: "-6px" }
  }
};
BUILTINS.imgcar.item={

          "title": "",
          "url": "",
          "dialogTitleCover": "http://cdn102.lizhi.fm/web_res/activityimage/2018/12/31/2712359834748361216.png",
          "dialogPanelCover": "https://cdn.lizhifm.cn/public/manager/2026/06/18/6f41b851206975f7032dc3f5df7ceb85.png",
          "dialogCloseCover": "https://cdn.lizhifm.cn/public/manager/2026/06/18/42647d746d4cb288d9f4592196c955f3.png",
          "dialogHeight": "100",
          "dialogIsRepeat": false
        };
var TYPE_KEYS={frame:'groot-div',image:'liveGrootLiveImage',tabs:'liveGrootIegTabs',btn:'liveGrootCommonButtonTask',pag:'vodGrootCommonPagPlayer',video:'commonGrootVideo',imgcar:'commonGrootIegCarousel',imgrule:'vodGrootIegImgRule',text:'vodGrootVodTextComponent'};
BUILTINS.text={static:{editorData:{textForm:{fontSize:12},positionForm:{positionType:'absolute',position:'left-top',horizontal:0,vertical:0}}},styles:{}};
function plain(value){return !!value&&typeof value==='object'&&!Array.isArray(value)&&(Object.getPrototypeOf(value)===Object.prototype||Object.getPrototypeOf(value)===null);}
function copy(v){if(v===undefined)return undefined;return JSON.parse(JSON.stringify(v));}
function safePart(k){return typeof k==='string'&&k!==''&&!['__proto__','prototype','constructor','__ob__'].includes(k);}
function merge(target,source){
 var out=plain(target)?copy(target):{};
 Object.keys(source||{}).filter(safePart).forEach(function(k){out[k]=plain(source[k])?merge(out[k],source[k]):copy(source[k]);});
 return out;
}
/* 位置坐标不属于预设；原生锚点、定位模式和布局间距仍可作为样式保存。 */
function coordinatePath(path){return /^(?:styles|propsData\.static\.layout)\.(?:left|right|top|bottom|inset|x|y)$/.test(path)||/^propsData\.static\.(?:horizontalVal|verticalVal|left|right|top|bottom|x|y)$/.test(path)||/^propsData\.static\.editorData\.positionForm\.(?:horizontal|vertical)$/.test(path);}
function validPath(path){return typeof path==='string'&&/^(?:propsData\.static\.|styles\.)/.test(path)&&path.split('.').every(safePart)&&!/(?:^|\.)(?:id|uuid|instanceUUID|key|instanceKey|parentInstanceKey|version|componentVersion|pageId|grootKey|slots)(?:\.|$)/i.test(path)&&!coordinatePath(path);}
function get(target,path){var value=target;path.split('.').forEach(function(k){value=value==null?undefined:value[k];});return value;}
function set(target,path,value){if(!validPath(path))throw Error('不允许的预设属性路径：'+path);var parts=path.split('.'),node=target;parts.slice(0,-1).forEach(function(k){if(!plain(node[k]))node[k]={};node=node[k];});node[parts[parts.length-1]]=copy(value);}
function flat(target,prefix,out){out=out||[];Object.keys(target||{}).filter(safePart).forEach(function(k){var path=prefix?prefix+'.'+k:k,v=target[k];if(plain(v))flat(v,path,out);else if(validPath(path))out.push({path:path,value:copy(v)});});return out;}
function builtin(key){var type=Object.keys(TYPE_KEYS).find(function(k){return TYPE_KEYS[k]===key;});return type?copy(BUILTINS[type]):null;}
function factory(options){
 options=options||{};var storage=options.storage||global.localStorage,storageKey='groot.design-presets.v1',db={components:{}};
 function load(){try{var raw=storage&&storage.getItem(storageKey);if(raw){var stored=JSON.parse(raw);if(stored&&plain(stored.components))db=stored;}}catch(error){if(options.onWarning)options.onWarning(error);} }
 function bucket(key){if(!builtin(key))throw Error('此组件暂未开放预设。');if(!db.components[key])db.components[key]={items:[],defaultId:null};return db.components[key];}
 function save(next){if(!storage)throw Error('浏览器没有可用的预设存储。');Object.keys(next.components).filter(safePart).forEach(function(key){var row=next.components[key];if(row&&Array.isArray(row.items))row.items.forEach(function(item){item.entries=cleanEntries(item.entries);});});storage.setItem(storageKey,JSON.stringify(next));db=next;}
 function cleanEntries(entries){var seen=new Set();return (entries||[]).filter(function(e){if(!e||!validPath(e.path)||seen.has(e.path))return false;seen.add(e.path);return e.value===null||['string','number','boolean'].includes(typeof e.value);}).map(copy);}
 function list(key){load();var row=bucket(key);return copy({items:row.items.map(function(item){return Object.assign({},item,{entries:cleanEntries(item.entries)});}),defaultId:row.defaultId});}
 function write(key,name,entries){
  load();var row=bucket(key),values=cleanEntries(entries);
  if(row.items.length>=8)throw Error('每种组件最多保存 8 个预设。');
  if(!values.length)throw Error('当前没有可保存的属性。');
  name=String(name||'').trim();if(!name)throw Error('预设名称不能为空。');
  var item={id:'preset_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2),name:name,entries:values,updatedAt:Date.now()};
  var next=copy(db);next.components[key].items.push(item);save(next);return copy(item);
 }
 function rename(key,id,name){
  load();bucket(key);name=String(name||'').trim();if(!name)throw Error('预设名称不能为空。');
  var next=copy(db),item=next.components[key].items.find(function(v){return v.id===id;});
  if(!item)throw Error('预设已不存在。');
  item.name=name;item.updatedAt=Date.now();save(next);return copy(item);
 }
 function defaults(key){
  var base=builtin(key);if(!base)return null;load();var row=bucket(key),selected=row.items.find(function(v){return v.id===row.defaultId;});
  var data={propsData:{static:base.static||{}},styles:base.styles||{}};
  if(selected)cleanEntries(selected.entries).forEach(function(e){set(data,e.path,e.value);});
  return {static:data.propsData.static,styles:data.styles};
 }
 function compose(node){
  if(node.creationPolicy==='preserve'||node.sourceRecord||(node.nativeRecord&&node.creationPolicy!=='cut-import'))return node;
  var cfg=defaults(node.componentKey);if(!cfg)return node;
  var out=copy(node),stat=merge(cfg.static,node.nativeRecord&&node.nativeRecord.data&&node.nativeRecord.data.propsData&&node.nativeRecord.data.propsData.static);
  stat=merge(stat,node.props);stat=merge(stat,node.prepareProps);
  out.props=stat;out.prepareProps={};
  ['isDynamicShow','jumpAction','tabCount','sliderCount','showMode'].forEach(function(k){if(Object.prototype.hasOwnProperty.call(stat,k)){out.prepareProps[k]=stat[k];delete out.props[k];}});
  out.overrides=merge({styles:cfg.styles},node.overrides||{});
  return out;
 }
 return {
  supports:function(key){return !!builtin(key);},builtin:builtin,merge:merge,get:get,set:set,validPath:validPath,flat:flat,list:list,defaults:defaults,compose:compose,limit:8,
  create:function(key,name,entries){return write(key,name,entries);},
  rename:rename,
  remove:function(key,id){load();var row=bucket(key),next=copy(db);next.components[key].items=row.items.filter(function(v){return v.id!==id;});if(row.defaultId===id)next.components[key].defaultId=null;save(next);},
  setDefault:function(key,id){load();var row=bucket(key);if(id!=null&&!row.items.some(function(v){return v.id===id;}))throw Error('预设不存在。');var next=copy(db);next.components[key].defaultId=id;save(next);},
  entries:function(key,id){var row=list(key);if(id==='builtin'){var cfg=builtin(key);return flat({propsData:{static:cfg.static},styles:cfg.styles},'');}var item=row.items.find(function(v){return v.id===id;});if(!item)throw Error('预设不存在。');return cleanEntries(item.entries);}
 };
}
factory.moduleVersion='1.1.2';factory.moduleUrl=global.document&&global.document.currentScript&&global.document.currentScript.src||'';
factory.builtins=BUILTINS;factory.typeKeys=TYPE_KEYS;
global.GrootModules=global.GrootModules||{};global.GrootModules.componentPresets=factory;
})(window);
