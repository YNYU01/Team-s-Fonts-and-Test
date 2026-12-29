(function () {
"use strict";
/* ===== COMPONENT IDENTITY + SPARSE VIRTUAL RECORDS ===== */
/* Runtime syntax target: native ES2017. Avoid optional chaining and object spread so older embedded parsers can load this module. */
const TAB_SUFFIX_MAP = ['First', 'Second', 'Third', 'Fourth', 'Five'];

/* 这里只保留类型身份，不保存 Groot 组件 JSON 模板。
   解析器生成稀疏虚拟记录；未赋值的属性由编辑器中的原生注册定义提供默认值。 */
const COMPONENT_TYPES = {
  image:  { name: "图片", grootKey: "liveGrootLiveImage" },
  frame:  { name: "容器", grootKey: "groot-div" },
  tabs:   { name: "互娱-标签", grootKey: "liveGrootIegTabs" },
  btn:    { name: "互娱 - 活动按钮", grootKey: "liveGrootCommonButtonTask" },
  pag:    { name: "通用 - pag播放器", grootKey: "vodGrootCommonPagPlayer" },
  video:  { name: "视频", grootKey: "commonGrootVideo" },
  imgcar: { name: "互娱-图片轮播", grootKey: "commonGrootIegCarousel" },
  imgrule:{ name: "图片-规则", grootKey: "vodGrootIegImgRule" }
};

const utils = {
  deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }
};

const ComponentFactory = {
  create(type, key, parentKey = "", aliasName = "") {
    const meta = COMPONENT_TYPES[type];
    if (!meta) throw new Error(`Unknown component type: ${type}`);
    const staticProps = {};
    if (type === "imgcar") staticProps.innerStyle = {};
    const slots = type === "frame" ? { default: [] } : {};
    return {
      key,
      name: meta.name,
      grootKey: meta.grootKey,
      parentInstanceKey: parentKey,
      data: {
        propsData: { static: staticProps },
        styles: {},
        aliasName: aliasName || ""
      },
      slots
    };
  }
};

/* ===== COMPONENT PRESETS MIGRATED FROM ORIGINAL component.js + config.js ===== */
/* 这里只记录切图模式相对 Groot 原生默认值需要主动覆盖的参数。
   不复制完整组件 JSON；资源值和坐标等动态参数仍由下方原有处理函数计算。 */
const COMPONENT_PRESETS = {
  frame: {
    static: {},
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
      banedKey: "", defaultTabKey: "", isLazy: false, tabWidth: 375, tabHeight: 375,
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

/* 深度合并预设，避免覆盖 imgcar.innerStyle 等嵌套默认结构。 */
function applyComponentPreset(type, component) {
  const preset = COMPONENT_PRESETS[type];
  if (!preset) return component;
  const merge = (target, source) => {
    Object.keys(source || {}).forEach(key => {
      const value = source[key];
      if (value && typeof value === "object" && !Array.isArray(value)) {
        if (!target[key] || typeof target[key] !== "object" || Array.isArray(target[key])) target[key] = {};
        merge(target[key], value);
      } else {
        target[key] = utils.deepClone(value);
      }
    });
  };
  merge(component.data.propsData.static, preset.static);
  merge(component.data.styles, preset.styles);
  return component;
}

/* ===== ORIGINAL CUT CLASSIFIER AND PROCESSORS ===== */
class grootComponent {
  constructor(tabNum,activeName) {
    this.tabNum = tabNum || 0;
    this.activeName = activeName || "";
    this.pageInfo = {
      "pages": {
        "/home": {
          "setting": {
            /*等待组件填充... */
          }
        }
      }
    };
    this.keySuf = "groot_instance_";/*key的前缀 */
    this.compNum = 1;/*单次调用实例则累计数量，用来拼接key */
  }
  
  /* 核心：从切图文件中整理大纲并拼接 JSON（只保留一份） */
  async compMixFromSclies(files) {
    const assets = this._classifyFiles(files);
    /*console.log(assets) */
    const setting = this.pageInfo.pages["/home"].setting;
    let allComps = [];

    /* 1. 创建根容器 */
    const rootFrame = this._createComponent('frame', '', this.activeName,true);
    allComps.push(rootFrame);

    /* 2. 处理头图 (支持 @box) */
    this._processImageStream(rootFrame, assets.headers, allComps);

    /* 3. 核心分支：处理 Tabs 或 散图 */
    if (assets.hasTabIcon && assets.tabOrder.length > 0) {
      const tabsComp = this._createComponent('tabs', rootFrame.key, '');
      const validTabOrder = this.tabNum > 0 ? assets.tabOrder.slice(0, this.tabNum) : assets.tabOrder;

      /* 【修复】根据实际 tab 数量，动态补齐所有 panelXxx 插槽 */
      for (let i = 0; i < validTabOrder.length; i++) {
        const slotName = `panel${TAB_SUFFIX_MAP[i]}`;
        if (!tabsComp.slots[slotName]) {
          tabsComp.slots[slotName] = [];
        }
      }
      tabsComp.data.propsData.static.tabCount = validTabOrder.length;

      if (assets.tabBgImg) {
        tabsComp.data.propsData.static.tabBg = assets.tabBgImg.path;
      }

      validTabOrder.forEach((n, index) => {
        const tabData = assets.tabs[n];
        const suffix = TAB_SUFFIX_MAP[index]; 
        if (suffix) {
          const activeImgPath = tabData.activeImg ? tabData.activeImg.path : (tabData.normalImg ? tabData.normalImg.path : '');
          tabsComp.data.propsData.static[`tab${suffix}Img`] = tabData.normalImg ? tabData.normalImg.path : '';
          tabsComp.data.propsData.static[`tab${suffix}BgImgSelected`] = activeImgPath;

          const panelSlotName = `panel${suffix}`;
          const contentFrame = this._createComponent('frame', tabsComp.key, `Tab${n}`);
          
          /* 按统一内容序列生成组件 */
          tabData.contents.forEach(item => {

              /* 遇到二级 Tab 组 */
              if (item.isSubTabGroup) {
                  const group = tabData.subTabGroups[item.groupOrder];
                  if (!group) return;

                  this._processSubTabGroup(
                      contentFrame,
                      group,
                      n,
                      allComps
                  );

              } else {
                  /* 普通图片、容器、PAG 等 */
                  this._processImageStream(
                      contentFrame,
                      [item],
                      allComps
                  );
              }

          });

          tabsComp.slots[panelSlotName].push(contentFrame.key);
          allComps.push(contentFrame);
        }
      });

      rootFrame.slots.default.push(tabsComp.key);
      allComps.push(tabsComp);
    } else {
      /* 无 Tab，直接平铺 (支持 @box) */
      this._processImageStream(rootFrame, assets.allContents || [], allComps);
    }
    /* 4. 处理尾图 (支持 @box) */
    this._processImageStream(rootFrame, assets.footers, allComps);

    /* 【修复】处理浮动元素 */
    this._processButtons(assets, allComps);
    this._processImages(assets, allComps);
    this._processVideos(assets, allComps);
    this._processImgcars(assets, allComps);
    this._processDialogs(assets, allComps);

    /* 5. 平铺稀疏虚拟记录；真实 key / UUID 由 Groot 原生实例化引擎生成。 */
    allComps.forEach(c => { setting[c.key] = c; });

    /* 【关键】返回 setting 字典（扁平的），方便 popup.js 处理 */
    /* popup.js 输出时会再包回 pages 结构 */
    return JSON.parse(JSON.stringify(this.pageInfo));
  }

  /* 统一处理浮动元素 */
  _processFloatingElements(assets, allComps, elementType, itemsByContainer, configHandler) {
    if (!itemsByContainer) return;
    
    for (const containerPrefix in itemsByContainer) {
      const items = itemsByContainer[containerPrefix];
      
      const targetFrame = allComps.find(comp => 
        comp.name === '容器' && 
        (comp.data.aliasName === containerPrefix || 
          (typeof comp.data.aliasName === "string" && comp.data.aliasName.indexOf(containerPrefix) === 0))
      );
      if (!targetFrame) continue;
      
      for (const itemName in items) {
        const itemConfig = items[itemName];
        const comp = this._createComponent(elementType, targetFrame.key, itemName);
        const staticProps = comp.data.propsData.static;
        
        staticProps.position = 'absolute';
        staticProps.horizontalVal = Math.floor(itemConfig.x / 2);
        staticProps.verticalVal = Math.floor(itemConfig.y / 2);
        
        configHandler(comp, itemConfig, staticProps);
        
        targetFrame.slots.default.push(comp.key);
        allComps.push(comp);
      }
    }
  }

  /* 生成一个独立的二级 Tab 组 */
  _processSubTabGroup(parentFrame, group, outerN, allComps) {

      const secOrder = group.subTabOrder;

      if (!secOrder.length) return;

      const subTabsComp = this._createComponent(
          'tabs',
          parentFrame.key,
          ''
      );

      /* 初始化插槽 */
      secOrder.forEach((s, index) => {
          const suffix = TAB_SUFFIX_MAP[index];
          if (suffix) {
              subTabsComp.slots[`panel${suffix}`] = [];
          }
      });

      subTabsComp.data.propsData.static.tabCount = secOrder.length;

      if (group.secBgImg) {
          subTabsComp.data.propsData.static.tabBg =
              group.secBgImg.path;
      }

      secOrder.forEach((s, sIndex) => {

          const subData = group.subTabs[s];
          const suffix = TAB_SUFFIX_MAP[sIndex];

          if (!suffix) return;

          const activePath = subData.activeImg
              ? subData.activeImg.path
              : (subData.normalImg ? subData.normalImg.path : '');

          subTabsComp.data.propsData.static[`tab${suffix}Img`] =
              subData.normalImg ? subData.normalImg.path : '';

          subTabsComp.data.propsData.static[`tab${suffix}BgImgSelected`] =
              activePath;

          const panelSlotName = `panel${suffix}`;

          const subContentFrame = this._createComponent(
              'frame',
              subTabsComp.key,
              `Tab${outerN}_Group${group.order}_Sec${s}`
          );

          this._processImageStream(
              subContentFrame,
              subData.contents,
              allComps
          );

          subTabsComp.slots[panelSlotName].push(
              subContentFrame.key
          );

          allComps.push(subContentFrame);
      });

      parentFrame.slots.default.push(subTabsComp.key);
      allComps.push(subTabsComp);
  }

  /* 统一的图片流处理方法(含排序及自动寻找容器) */
  _processImageStream(parentFrame, contents, allComps) {
    contents.forEach((content) => {
      if (content.isBg) {
        /* 1. 背景容器：直接放在 parentFrame 中 */
        const bgFrame = this._createComponent('frame', parentFrame.key, content.cleanName || content.name);
        /* 【新增】判断文件后缀，.txt 不设置背景图 */
        if (!/\.txt$/i.test(content.name)) {
          bgFrame.data.propsData.static.backgroundImage = content.path || '';
          bgFrame.data.propsData.static.autoBgHeight = true; /* 有图片的容器要设置 autoBgHeight 为 true */
        }
        parentFrame.slots.default.push(bgFrame.key);
        allComps.push(bgFrame);
      } else {
        /* 2. 普通图片或 pag：尝试寻找同名容器，找不到则回退到 parentFrame */
        const targetContainerName = content.cleanName || content.name;
        const targetFrame = allComps.find(comp => 
          comp.name === '容器' && 
          (comp.data.aliasName === targetContainerName || (typeof comp.data.aliasName === "string" && comp.data.aliasName.indexOf(targetContainerName) === 0))
        ) || parentFrame; /* 👈 核心：找不到容器时，兜底使用 parentFrame */
        
        if (content.isImgrule) {
          const cfg = content.imgruleConfig;
          const ruleComp = this._createComponent('imgrule', targetFrame.key, content.name);
          const staticProps = ruleComp.data.propsData.static;
          
          staticProps.openImage = cfg.openImage ? cfg.openImage.path : '';
          staticProps.closeImage = cfg.closeImage ? cfg.closeImage.path : '';
          /* 【修正】原代码是 staticProps.defaultOpen = rule.isClose;  */
          /* 逻辑上 isClose=1 应该代表默认关闭，所以 defaultOpen 应该是 false */
          staticProps.defaultOpen = !cfg.isClose; 
          
          targetFrame.slots.default.push(ruleComp.key);
          allComps.push(ruleComp);
        } else if (content.isPag) {
          const pagComp = this._createComponent('pag', targetFrame.key, content.pagConfig.name);
          const staticProps = pagComp.data.propsData.static;
          const cfg = content.pagConfig;
          
          /* 【核心新增】根据 x, y 自动判断是浮动还是文档流 */
          if (cfg.x === 0 && cfg.y === 0) {
            /* x=0, y=0：作为文档流元素，参与排序，从上到下排列 */
            staticProps.position = "relative";
            staticProps.horizontalVal = 0;
            staticProps.verticalVal = 0;
          } else {
            /* x, y 不为 0：作为浮动元素，绝对定位 */
            staticProps.position = "absolute";
            staticProps.horizontalVal = Math.floor(cfg.x / 2);
            staticProps.verticalVal = Math.floor(cfg.y / 2);
          }
          
          if (cfg.w !== 0) staticProps.pagWidth = Math.floor(cfg.w / 2);
          if (cfg.h !== 0) staticProps.pagHeight = Math.floor(cfg.h / 2);
          
          /* 【保留原版逻辑】处理进场/循环图合并 (兼容单文件或双文件切出) */
          if (content.entryPagFile && content.loopPagFile) {
            staticProps.entryPagFile = content.entryPagFile;
            staticProps.loopPagFile = content.loopPagFile;
          } else if (content.entryPagFile) {
            staticProps.entryPagFile = content.entryPagFile;
            staticProps.loopPagFile = content.entryPagFile;
          } else if (content.loopPagFile) {
            staticProps.entryPagFile = content.loopPagFile;
            staticProps.loopPagFile = content.loopPagFile;
          }
          
          targetFrame.slots.default.push(pagComp.key);
          allComps.push(pagComp);
        } else {
          const contentImg = this._createComponent('image', targetFrame.key, targetContainerName);
          contentImg.data.propsData.static.imgUrl = content.path || '';
          targetFrame.slots.default.push(contentImg.key);
          allComps.push(contentImg);
        }
      }
    });
  }

  /* 处理btn组件 */
  _processButtons(assets, allComps) {
    this._processFloatingElements(assets, allComps, 'btn', assets.buttons, (comp, config, staticProps) => {
      staticProps.isDynamicShow = config.isAnimate;
      const defaultPath = config.images.default.path;
      staticProps.cover = defaultPath;
      staticProps.coverBefore = config.images.before ? config.images.before.path : defaultPath;
      staticProps.coverAfter = config.images.after ? config.images.after.path : defaultPath;
      
      /* 【新增】处理静态弹窗相关图片及动作类型 */
      const btnName = comp.data.aliasName;
      const hasDynamicDialog = assets.dialogs && assets.dialogs[btnName];
      
      /* 处理 -弹窗 */
      if (config.images.dialogPanel ) {
        if (!staticProps.jumpAction) staticProps.jumpAction = {};
        
        /* 根据是否有 dialog_xxx 组件决定弹窗类型 */
        staticProps.jumpAction.handleType = hasDynamicDialog ? "HANDLE_TO_POP_DYNAMIC" : "HANDLE_TO_POP";
        
        if (config.images.dialogPanel) {
          staticProps.jumpAction.dialogPanelCover = config.images.dialogPanel.path;
        }
        
      } else if (hasDynamicDialog) {
        /* 没有 -弹窗 但有动态弹窗容器，也要设置 handleType */
        if (!staticProps.jumpAction) staticProps.jumpAction = {};
        staticProps.jumpAction.handleType = "HANDLE_TO_POP_DYNAMIC";
      }
      /*处理 -关闭 */
      if (config.images.dialogClose) {
        staticProps.jumpAction.dialogCloseCover = config.images.dialogClose.path;
      }
    });
  }

  /*处理pag组件 */
  _processPags(assets, allComps) {
    this._processFloatingElements(assets, allComps, 'pag', assets.pags, (comp, config, staticProps) => {
      if (config.w !== 0) staticProps.pagWidth = Math.floor(config.w / 2);
      if (config.h !== 0) staticProps.pagHeight = Math.floor(config.h / 2);

      if (config.entryImg && config.loopImg) {
        /* 有两张图：分别赋值 */
        staticProps.entryPagFile = config.entryImg.path;
        staticProps.loopPagFile = config.loopImg.path;
      } else if (config.entryImg) {
        /* 只有进场图：两个属性都指向它 */
        staticProps.entryPagFile = config.entryImg.path;
        staticProps.loopPagFile = config.entryImg.path;
      } else if (config.loopImg) {
        /* 只有循环图（或单张图）：两个属性都指向它 */
        staticProps.entryPagFile = config.loopImg.path;
        staticProps.loopPagFile = config.loopImg.path;
      }
    });
  }

  /* 处理浮动img组件 */
  _processImages(assets, allComps) {
    this._processFloatingElements(assets, allComps, 'image', assets.images, (comp, config, staticProps) => {
      staticProps.imgUrl = config.image.path;
      staticProps.deep = 2; /* 浮动图片默认深度为2，避免被遮挡 */
      
      /* 1. 强制绝对定位 */
      staticProps.position = "absolute";
      staticProps.horizontal = "marginLeft";
      staticProps.vertical = "top";
      
      /* 2. 计算 scalePercent（范围 1-100） */
      let scalePercent = Math.round(config.w / 7.5);
      scalePercent = Math.max(1, Math.min(100, scalePercent));
      staticProps.scalePercent = scalePercent;
      
      /* 3. 计算 horizontalVal（带缩放补偿） */
      let scaledWidth = 375 * (scalePercent / 100);
      let centerX = (config.x / 2) + (scaledWidth / 2);
      staticProps.horizontalVal = Math.floor(centerX - 187.5);
      
      /* 4. 计算 verticalVal（Y 轴以顶部为基准） */
      staticProps.verticalVal = Math.floor(config.y / 2);
    });
  }

  /* 【新增】处理视频组件 */
  _processVideos(assets, allComps) {
    this._processFloatingElements(assets, allComps, 'video', assets.videos, (comp, config, staticProps) => {
      staticProps.src = config.video ? config.video.path : '';
      staticProps.poster = config.poster ? config.poster.path : '';
      /* 视频组件使用 styles 控制位置 */
      comp.data.styles.left = `${Math.floor(config.x / 2)}px`;
      comp.data.styles.top = `${Math.floor(config.y / 2)}px`;
      comp.data.styles.width = `${Math.floor(config.w / 2)}px`;
    });
  }

  /* 【新增】处理轮播图组件 */
  _processImgcars(assets, allComps) {
    if (!assets.imgcars) return;
    
    /* 找到根容器作为兜底（allComps 的第一个元素就是 rootFrame） */
    const rootFrame = allComps.find(c => c.name === '容器' && !c.parentInstanceKey);

    /* 【核心修复】遍历第一层：容器前缀 (例如 "tab1_厂牌-3") */
    for (const containerPrefix in assets.imgcars) {
      const imgcarsByPrefix = assets.imgcars[containerPrefix];
      
      /* 遍历第二层：轮播图名称 (例如 "进化任务") */
      for (const imgcarName in imgcarsByPrefix) {
        const config = imgcarsByPrefix[imgcarName]; 
        
        /* 寻找同名容器，找不到则兜底到根容器 */
        const targetFrame = allComps.find(comp => 
          comp.name === '容器' && 
          (comp.data.aliasName === containerPrefix || (typeof comp.data.aliasName === "string" && comp.data.aliasName.indexOf(containerPrefix) === 0))
        ) || rootFrame;

        const comp = this._createComponent('imgcar', targetFrame.key, imgcarName);
        const staticProps = comp.data.propsData.static;

        /* 设置尺寸和位置 */
        staticProps.innerStyle.width = config.w / 2;
        staticProps.innerStyle.height = config.h / 2 + Math.floor(config.y / 2);
        staticProps.innerStyle.left = Math.floor(config.x / 2);
        staticProps.innerStyle.top = Math.floor(config.y / 2);
        
        /* 设置是否自动播放 (基于切图命名中的 isAuto 参数) */
        staticProps.auto = config.isAuto || false; 

        /* 按 order 排序图片 (确保 -1, -2, -3 顺序正确) */
        config.images.sort((a, b) => a.order - b.order);

        /* 设置轮播列表 */
        staticProps.sliderList = config.images.map(imgObj => ({
          src: imgObj.path,
          "title": "",
          "url": "",
          "dialogTitleCover": "http://cdn102.lizhi.fm/web_res/activityimage/2018/12/31/2712359834748361216.png",
          "dialogPanelCover": "https://cdn.lizhifm.cn/public/manager/2026/06/18/6f41b851206975f7032dc3f5df7ceb85.png",
          "dialogCloseCover": "https://cdn.lizhifm.cn/public/manager/2026/06/18/42647d746d4cb288d9f4592196c955f3.png",
          "dialogHeight": "100",
          "dialogIsRepeat": false
        }));

        targetFrame.slots.default.push(comp.key);
        allComps.push(comp);
      }
    }
  }

  /* 【新增】处理图片-规则组件 */
  _processImgRules(assets, allComps, parentFrame) {
    if (!assets.imgrules) return;
    
    for (const containerName in assets.imgrules) {
      const rulesByName = assets.imgrules[containerName];
      
      /* 1. 收集并排序该容器下的所有规则 */
      const rulesList = [];
      for (const ruleName in rulesByName) {
        rulesList.push(Object.assign({ name: ruleName }, rulesByName[ruleName] || {}));
      }
      rulesList.sort((a, b) => a.order - b.order);

      /* 2. 寻找目标容器（非浮动逻辑：找不到则兜底到 parentFrame） */
      const targetFrame = allComps.find(comp => 
        comp.name === '容器' && 
        (comp.data.aliasName === containerName || (typeof comp.data.aliasName === "string" && comp.data.aliasName.indexOf(containerName) === 0))
      ) || parentFrame;

      /* 3. 创建并配置组件 */
      rulesList.forEach(rule => {
        const comp = this._createComponent('imgrule', targetFrame.key, rule.name);
        const staticProps = comp.data.propsData.static;
        
        staticProps.openImage = rule.openImage ? rule.openImage.path : '';
        staticProps.closeImage = rule.closeImage ? rule.closeImage.path : '';
        staticProps.defaultOpen = rule.isClose;
        
        targetFrame.slots.default.push(comp.key);
        allComps.push(comp);
      });
    }
  }

  /* 【新增】处理弹窗组件 */
    _processDialogs(assets, allComps) {
    if (!assets.dialogs) return;
    for (const btnName in assets.dialogs) {
      const dialogData = assets.dialogs[btnName];
      
      /* 1. 找到对应的按钮组件 */
      const targetBtn = allComps.find(c => c.grootKey === 'liveGrootCommonButtonTask' && c.data.aliasName === btnName);
      if (!targetBtn) {
        addLog(`⚠️ 未找到按钮 "${btnName}"，弹窗将被忽略`, 'info');
        continue;
      }
      
      /* 2. 创建弹窗容器 (frame) */
      const dialogFrame = this._createComponent('frame', '', `dialog_${btnName}`);
      /* 注意：cleanBg=false，保留背景属性 */
      
      /* 3. 如果有 @dialog.png，设置为 frame 的背景 */
      if (assets._dialogBgs && assets._dialogBgs[btnName]) {
        const bgObj = assets._dialogBgs[btnName];
        const frameStatic = dialogFrame.data.propsData.static;
        frameStatic.backgroundImage = bgObj.path;
        frameStatic.autoBgHeight = true; /* 有图片的容器要设置 autoBgHeight 为 true */
      }
      allComps.push(dialogFrame);
      
      /* 4. 处理默认排序图片 (自动撑满容器) */
      if (dialogData.defaultImages && dialogData.defaultImages.length > 0) {
        dialogData.defaultImages.sort((a, b) => a.order - b.order);
        dialogData.defaultImages.forEach((item) => {
          const comp = this._createComponent('image', dialogFrame.key, item.name);
          comp.data.propsData.static.imgUrl = item.config.image.path;
          dialogFrame.slots.default.push(comp.key);
          allComps.push(comp);
        });
      }

       /* 5. 处理浮动组件 (基于 315 宽度换算) */
      if (dialogData.floatingComponents && dialogData.floatingComponents.length > 0) {
        dialogData.floatingComponents.sort((a, b) => a.order - b.order);
        dialogData.floatingComponents.forEach(item => {
          let comp = null;
          const config = item.config;
          
          if (item.type === 'image') {
            comp = this._createComponent('image', dialogFrame.key, item.name);
            comp.data.propsData.static.imgUrl = config.image.path;
            comp.data.propsData.static.position = "absolute";
            comp.data.propsData.static.deep = 2;
            
            /* 【核心换算】基于 315 宽度计算缩放比例 (315 / 50 = 6.3) */
            /* 注意：设计师的切图 x 坐标必须基于 315 画板的 */
            let scalePercent = Math.round(config.w / 6.3);
            scalePercent = Math.max(1, Math.min(100, scalePercent));
            comp.data.propsData.static.scalePercent = scalePercent;
            
            comp.data.propsData.static.horizontalVal = Math.floor(config.x / 2);
            comp.data.propsData.static.verticalVal = Math.floor(config.y / 2);
            
          } else if (item.type === 'pag') {
            comp = this._createComponent('pag', dialogFrame.key, item.name);
            const staticProps = comp.data.propsData.static;
            if (config.w !== 0) staticProps.pagWidth = Math.floor(config.w / 2);
            if (config.h !== 0) staticProps.pagHeight = Math.floor(config.h / 2);
            staticProps.horizontalVal = Math.floor(config.x / 2);
            staticProps.verticalVal = Math.floor(config.y / 2);
            
            if (config.entryImg && config.loopImg) {
              /* 有两张图：分别赋值 */
              staticProps.entryPagFile = config.entryImg.path;
              staticProps.loopPagFile = config.loopImg.path;
            } else if (config.entryImg) {
              /* 只有进场图：两个属性都指向它 */
              staticProps.entryPagFile = config.entryImg.path;
              staticProps.loopPagFile = config.entryImg.path;
            } else if (config.loopImg) {
              /* 只有循环图（或单张普通图）：两个属性都指向它 */
              staticProps.entryPagFile = config.loopImg.path;
              staticProps.loopPagFile = config.loopImg.path;
            }
            
          } else if (item.type === 'btn') {
            comp = this._createComponent('btn', dialogFrame.key, item.name);
            const staticProps = comp.data.propsData.static;
            staticProps.horizontalVal = Math.floor(config.x / 2);
            staticProps.verticalVal = Math.floor(config.y / 2);
            staticProps.cover = config.images.default.path;
            if (config.images.before) staticProps.coverBefore = config.images.before.path;
            if (config.images.after) staticProps.coverAfter = config.images.after.path;
            
          } else if (item.type === 'video') {
            comp = this._createComponent('video', dialogFrame.key, item.name);
            comp.data.propsData.static.src = config.video ? config.video.path : '';
            comp.data.propsData.static.poster = config.poster ? config.poster.path : '';
            
            const targetWidth = Math.floor(config.w / 2);
            const targetLeft = Math.floor(config.x / 2);
            const targetTop = Math.floor(config.y / 2);

            comp.data.styles.left = `${targetLeft}px`;
            comp.data.styles.top = `${targetTop}px`;
            comp.data.styles.width = `${targetWidth}px`;
            
          } else if (item.type === 'imgcar') {
            comp = this._createComponent('imgcar', dialogFrame.key, item.name);
            const staticProps = comp.data.propsData.static;
            staticProps.innerStyle.width = Math.floor(config.w / 2);
            staticProps.innerStyle.height = Math.floor((config.h + config.y) / 2);
            staticProps.innerStyle.left = Math.floor(config.x / 2);
            staticProps.innerStyle.top = Math.floor(config.y / 2);
            staticProps.sliderList = config.images.map(imgObj => ({
              src: imgObj.path, title: "", url: "",
              dialogTitleCover: " ", dialogPanelCover: " ", dialogCloseCover: " ",
              dialogHeight: "100", dialogIsRepeat: false
            }));
          }
          
          if (comp) {
            dialogFrame.slots.default.push(comp.key);
            allComps.push(comp);
          }
        });
      }
      
      /* 6. 将弹窗容器放入按钮的 slots["dynamic-pop"] */
      if (!targetBtn.slots) targetBtn.slots = {};
      if (!targetBtn.slots["dynamic-pop"]) targetBtn.slots["dynamic-pop"] = [];
      targetBtn.slots["dynamic-pop"].push(dialogFrame.key);
    }
  }

  _generateKey() {
    return this.keySuf + (this.compNum++);
  }

  _createComponent(type, parentKey = "", aliasName = "") {
    return applyComponentPreset(type, ComponentFactory.create(type, this._generateKey(), parentKey, aliasName));
  }

  /*=========== 核心功能：切片分类 ===========// */


  /* 确保二级 Tab 组存在 */
  _ensureSubTabGroup(assets, outerN, groupOrder, groupName = '') {
    let tabData = assets.tabs[outerN];

    if (!tabData) {
      tabData = assets.tabs[outerN] = {
        normalImg: null,
        activeImg: null,
        contents: [],
        subTabs: {},
        subTabOrder: [],
        subTabGroups: {}
      };

      if (!assets.tabOrder.includes(outerN)) {
        assets.tabOrder.push(outerN);
      }
    }

    if (!tabData.subTabGroups) {
      tabData.subTabGroups = {};
    }

    const key = String(groupOrder);

    if (!tabData.subTabGroups[key]) {
      tabData.subTabGroups[key] = {
        order: groupOrder,
        name: groupName,
        secBgImg: null,
        subTabs: {},
        subTabOrder: []
      };

      /* 将二级 Tab 组作为一个有序节点插入外层内容流 */
      tabData.contents.push({
        type: 'subTabGroup',
        isSubTabGroup: true,
        order: groupOrder,
        groupOrder
      });
    } else if (groupName && !tabData.subTabGroups[key].name) {
      tabData.subTabGroups[key].name = groupName;
    }

    return tabData.subTabGroups[key];
  }

  /* 确保二级 Tab 存在 */
  _ensureSubTab(assets, outerN, groupOrder, secS, groupName = '', innerName = '') {
    const group = this._ensureSubTabGroup(
      assets, outerN, groupOrder, groupName
    );

    if (!group.subTabs[secS]) {
      group.subTabs[secS] = {
        name: innerName,
        order: secS,
        normalImg: null,
        activeImg: null,
        contents: []
      };

      group.subTabOrder.push(secS);
    }

    return group.subTabs[secS];
  }


  /*对切片进行分类，用于后续映射组件,但本模块只分类记录，不做组件创建 */
  _classifyFiles(files) {
    const assets = {
      headers: [],
      footers: [],
      tabs: {},
      tabOrder: [],
      hasTabIcon: false,
      allContents: [],
      tabBgImg: null,
      buttons: {} ,
      pags: {},
      images: {},
      videos: {},
      imgcars: {},
      dialogs: {},
      imgrules: {},
      pendingMerges: {} /* 暂存需要合并状态的标签组件 */
    };

    /* 只有匹配到 @tab=N 或 @sec=N 认定为 Tab 模式 */
    assets.hasTabIcon = files.some(file => /@tab=\d+/.test(file.name)) || files.some(file => /@sec=\d+/.test(file.name));

    files.forEach(file => {
      if (file.name.startsWith('.') || (file.relativePath && file.relativePath.includes('__MACOSX'))) return;

      const name = file.name;
      const path = file.relativePath || file.name;
      const obj = { name, path, file };

      /* 生成 cleanName 用于图层显示（去掉功能标签和后缀） */
      obj.cleanName = this._cleanName(name);

      /* 全局标记：@box */
      if (/@box/i.test(name)) {
        obj.isBg = true;
      }

      /* 【新增】弹窗容器背景图: xxx @dialog.png (作为动态弹窗 frame 的背景) */
      let dialogBgMatch = name.match(/^(.+?)\s*@dialog\.(png|jpg|jpeg|webp|gif|svg)$/i);
      if (dialogBgMatch) {
        const btnName = dialogBgMatch[1].trim();
        /* 存入 _dialogBgs，后续在 _processDialogs 中作为 frame 背景 */
        if (!assets._dialogBgs) assets._dialogBgs = {};
        assets._dialogBgs[btnName] = obj;
        return;
      }

      /* 【新增】轮播图:xxx @imgcar=[x,y,w,h,isAuto,name]-n.png  */
      let imgcarMatch = name.match(/^(.+?)\s*@imgcar=\[(\d+),(\d+),(\d+),(\d+),([^,\]]+),([^,\]]+)\](?:-(\d+))?\.(png|jpg|jpeg|webp|gif|svg)$/i);
      if (imgcarMatch) {
        const containerPrefix = imgcarMatch[1];
        const x = parseInt(imgcarMatch[2]);
        const y = parseInt(imgcarMatch[3]);
        const w = parseInt(imgcarMatch[4]);
        const h = parseInt(imgcarMatch[5]);
        const isAuto = imgcarMatch[6] === '1'; 
        const imgcarName = imgcarMatch[7];
        const order = imgcarMatch[8] ? parseInt(imgcarMatch[8]) : 9999;
        
        /* 按容器前缀分组 */
        if (!assets.imgcars[containerPrefix]) {
          assets.imgcars[containerPrefix] = {};
        }
        if (!assets.imgcars[containerPrefix][imgcarName]) {
          assets.imgcars[containerPrefix][imgcarName] = { x, y, w, h, isAuto, name: imgcarName, images: [] };
        }
        assets.imgcars[containerPrefix][imgcarName].images.push(Object.assign({}, obj, { order: order }));
        return;
      }

      /* 【新增】图片-规则组件: xxx @imgrule=[isClose,name]-展开/收起.png */
      let imgruleMatch = name.match(/^(.+?)\s*@imgrule=\[(\d+),([^,\]]+)\]-(展开|收起)\.(png|jpg|jpeg|webp|gif|svg)$/i);
      if (imgruleMatch) {
        const prefixStr = imgruleMatch[1].trim();
        const isClose = imgruleMatch[2] === '1';
        const ruleName = imgruleMatch[3];
        const status = imgruleMatch[4]; 

        /* 提取排序序号 */
        const orderMatch = prefixStr.match(/-(\d+)$/);
        const order = orderMatch ? parseInt(orderMatch[1]) : 9999;

        if (!assets.imgrules[prefixStr]) {
          assets.imgrules[prefixStr] = {};
        }
        if (!assets.imgrules[prefixStr][ruleName]) {
          assets.imgrules[prefixStr][ruleName] = {
            isClose: isClose,
            order: order,
            openImage: null,
            closeImage: null
          };
        }
        
        if (status === '展开') {
          assets.imgrules[prefixStr][ruleName].openImage = obj;
        } else {
          assets.imgrules[prefixStr][ruleName].closeImage = obj;
        }
        return; /* 匹配成功，跳过后续逻辑 */
      }

      /* 【新增】视频: 自动根据后缀区分视频文件和封面图片 */
      /* 命名格式：xxx @video=[x,y,w,name].mp4 / xxx @video=[x,y,w,name].png */
      let videoMatch = name.match(/^(.+?)@video=\[(\d+),(\d+),(\d+),([^,\]]+)\]\.(.+)$/i);
      if (videoMatch) {
        const containerPrefix = videoMatch[1].trim();
        const x = parseInt(videoMatch[2]);
        const y = parseInt(videoMatch[3]);
        const w = parseInt(videoMatch[4]);
        const videoName = videoMatch[5];
        
        if (!assets.videos[containerPrefix]) assets.videos[containerPrefix] = {};
        if (!assets.videos[containerPrefix][videoName]) {
          assets.videos[containerPrefix][videoName] = { 
            x, y, w, name: videoName, 
            video: null,  /* 存放 mp4/webm 等视频文件 */
            poster: null  /* 存放 png/jpg 等封面图片 */
          };
        }
        
        /* 【核心】根据文件后缀自动判断是视频还是封面 */
        const ext = name.split('.').pop().toLowerCase();
        const videoExts = ['mp4', 'webm', 'mov', 'avi', 'm3u8'];
        
        if (videoExts.includes(ext)) {
          assets.videos[containerPrefix][videoName].video = obj;
        } else {
          assets.videos[containerPrefix][videoName].poster = obj;
        }
        return;
      }

      let bgTabMatch = name.match(/^@bg_tab\.(png|jpg|jpeg|webp|gif|svg)$/i);
      if (bgTabMatch) {
        assets.tabBgImg = obj;
        return;
      }

      /* 格式：tab2_榜-1_@bg_sec 或 tab2-1_@bg_sec 或 tab2-1 @bg_sec */
      let bgSecMatch = name.match(/^tab(\d+)(?:[_\s](.+?))?-(\d+)[_\s]@bg_sec\.(png|jpg|jpeg|webp|gif|svg)$/i);
      if (bgSecMatch) {
        const outerN = parseInt(bgSecMatch[1]);
        const groupName = bgSecMatch[2] || '';
        const groupOrder = parseInt(bgSecMatch[3]);

        const group = this._ensureSubTabGroup(
            assets, outerN, groupOrder, groupName
        );

        group.secBgImg = obj;
        return;
      }

      /* 匹配格式：XXX@btn=[x,y,animate,name] */
      /* 捕获组 1: 容器前缀 (XXX) */
      /* 捕获组 2: x 坐标 */
      /* 捕获组 3: y 坐标 */
      /* 捕获组 4: 是否跳动 (0或1) */
      /* 捕获组 5: 按钮名称 (name) */
      /* 可选后缀：-未开启 或 -已结束 【新增】-弹窗、-关闭 */
      let btnMatch = name.match(/^(.+?)(?:-\d+)?@btn=\[(\d+),(\d+),(\d+),([^,\]]+)\](?:-(未开启|已结束|弹窗|关闭))?\.(png|jpg|jpeg|webp|gif|svg)$/i);
      if (btnMatch) {
        const containerPrefix = btnMatch[1].trim(); 
        const x = parseInt(btnMatch[2]);
        const y = parseInt(btnMatch[3]);
        const isAnimate = btnMatch[4] === '1';
        const btnName = btnMatch[5]; 
        let status = btnMatch[6] || 'default'; 
        
        /* 【修改】完善状态映射，增加弹窗和关闭的映射 */
        if (status === '未开启') status = 'before';
        else if (status === '已结束') status = 'after';
        else if (status === '弹窗') status = 'dialogPanel';   /* 新增：弹窗主体内容 */
        else if (status === '关闭') status = 'dialogClose';   /* 新增：关闭按钮 */

        if (!assets.buttons[containerPrefix]) {
          assets.buttons[containerPrefix] = {};
        }
        if (!assets.buttons[containerPrefix][btnName]) {
          assets.buttons[containerPrefix][btnName] = {
            x: x,
            y: y,
            isAnimate: isAnimate,
            images: {
              default: null,
              before: null,
              after: null,
              dialogPanel: null, /* 【新增】弹窗面板图 */
              dialogClose: null  /* 【新增】弹窗关闭按钮图 */
            }
          };
        }
        /* 填充对应状态的图片 */
        assets.buttons[containerPrefix][btnName].images[status] = obj;
        return;
      }
 
      /*【新增】支持进场单独文件 */
      let pagMatch = name.match(/^(?:(.+?)(?:-(\d+))?)?@pag=\[(\d+),(\d+),(\d+),(\d+),([^,\]]+)\](-进场)?\.pag$/i);
      if (pagMatch) {
        const containerPrefix = pagMatch[1] ? pagMatch[1].trim() : '';
        const orderNum = pagMatch[2] ? parseInt(pagMatch[2]) : 9999;
        const x = parseInt(pagMatch[3]);
        const y = parseInt(pagMatch[4]);
        const w = parseInt(pagMatch[5]);
        const h = parseInt(pagMatch[6]);
        const pagName = pagMatch[7];
        const isEntry = pagMatch[8] === '-进场';

        /* 【新增】优先拦截 dialog_ 前缀，防止落入 allContents 导致丢失弹窗上下文 */
        const dialogMatch = containerPrefix.match(/^dialog_(.+?)(?:-(\d+))?$/i);
        if (dialogMatch) {
          const btnName = dialogMatch[1];
          const order = dialogMatch[2] ? parseInt(dialogMatch[2]) : orderNum; /* 优先用后缀的 order */
          
          if (!assets.dialogs[btnName]) {
            assets.dialogs[btnName] = { defaultImages: [], floatingComponents: [] };
          }
          
          /* 查找是否已存在同名 pag 组件（用于合并进场和循环图） */
          let existingPag = assets.dialogs[btnName].floatingComponents.find(c => c.type === 'pag' && c.name === pagName);
          if (existingPag) {
            if (isEntry) existingPag.config.entryImg = obj;
            else existingPag.config.loopImg = obj;
          } else {
            assets.dialogs[btnName].floatingComponents.push({
              type: 'pag',
              name: pagName,
              config: { x, y, w, h, name: pagName, entryImg: isEntry ? obj : null, loopImg: !isEntry ? obj : null },
              order: order
            });
          }
          return; /* 拦截成功，不再往下走 */
        }

        /* ================= 以下为非 dialog_ 前缀的正常分发逻辑 ================= */
        const pagObj = Object.assign({}, obj, {
          isPag: true,
          isEntry: isEntry,
          order: orderNum,
          pagConfig: { x: x, y: y, w: w, h: h, name: pagName }
        });

        let distributed = false;

        /* 1. 优先尝试匹配内层 Tab (sec) */
        const secMatch = containerPrefix.match(/^tab(\d+)(?:[_\s](.+?))?-(\d+)[_\s]sec(\d+)(?:[_\s](.+?))?-(\d+)$/i);
        if (secMatch) {
          const outerN = parseInt(secMatch[1]);
          const groupName = secMatch[2] || '';
          const groupOrder = parseInt(secMatch[3]);
          const secS = parseInt(secMatch[4]);

          const subData = this._ensureSubTab(
              assets, outerN, groupOrder, secS, groupName, secMatch[5] || ''
          );

          if (assets.tabs[outerN] && subData.contents) {
            let existingPag = subData.contents.find(c => c.isPag && c.pagConfig.name === pagName);
            if (existingPag) {
              if (isEntry) existingPag.entryPagFile = path;
              else existingPag.loopPagFile = path;
            } else {
              pagObj.entryPagFile = path;
              pagObj.loopPagFile = path;
              subData.contents.push(pagObj);
            }
            distributed = true;
          }
        }

        /* 2. 尝试匹配外层 Tab */
        if (!distributed) {
          const tabMatch = containerPrefix.match(/^tab(\d+)(?:[_\s](.+?))?-(\d+)$/i);
          if (tabMatch && !/sec/i.test(containerPrefix)) {
            const outerN = parseInt(tabMatch[1]);
            if (!assets.tabs[outerN]) {
              assets.tabs[outerN] = { normalImg: null, activeImg: null, contents: [], subTabs: {}, subTabOrder: [], secBgImg: null };
              if (!assets.tabOrder.includes(outerN)) assets.tabOrder.push(outerN);
            }
            let existingPag = assets.tabs[outerN].contents.find(c => c.isPag && c.pagConfig.name === pagName);
            if (existingPag) {
              if (isEntry) existingPag.entryPagFile = path;
              else existingPag.loopPagFile = path;
            } else {
              pagObj.entryPagFile = path;
              pagObj.loopPagFile = path;
              assets.tabs[outerN].contents.push(pagObj);
            }
            distributed = true;
          }
        }

        /* 3. 匹配 @header / @footer */
        if (!distributed) {
          if (/^@header/i.test(containerPrefix)) {
            let existingPag = assets.headers.find(c => c.isPag && c.pagConfig.name === pagName);
            if (existingPag) {
              if (isEntry) existingPag.entryPagFile = path;
              else existingPag.loopPagFile = path;
            } else {
              pagObj.entryPagFile = path;
              pagObj.loopPagFile = path;
              assets.headers.push(pagObj);
            }
            distributed = true;
          } else if (/^@footer/i.test(containerPrefix)) {
            let existingPag = assets.footers.find(c => c.isPag && c.pagConfig.name === pagName);
            if (existingPag) {
              if (isEntry) existingPag.entryPagFile = path;
              else existingPag.loopPagFile = path;
            } else {
              pagObj.entryPagFile = path;
              pagObj.loopPagFile = path;
              assets.footers.push(pagObj);
            }
            distributed = true;
          }
        }

        /* 4. 兜底：放入全局散图 allContents (无 Tab 模式，或前缀不匹配任何 Tab) */
        if (!distributed) {
          let existingPag = assets.allContents.find(c => c.isPag && c.pagConfig.name === pagName);
          if (existingPag) {
            if (isEntry) existingPag.entryPagFile = path;
            else existingPag.loopPagFile = path;
          } else {
            pagObj.entryPagFile = path;
            pagObj.loopPagFile = path;
            assets.allContents.push(pagObj);
          }
          distributed = true;
        }
        
        return;
      }
      
      let imgMatch = name.match(/^(.+?)@img=\[(\d+),(\d+),(\d+),([^,\]]+)\]?\.(png|jpg|jpeg|webp|gif)$/i);
      if (imgMatch) {
        const containerPrefix = imgMatch[1].trim();
        const x = parseInt(imgMatch[2]);
        const y = parseInt(imgMatch[3]);
        const w = parseInt(imgMatch[4]); /* 目标宽度 */
        const imgName = imgMatch[5];
        
        if (!assets.images) assets.images = {};
        if (!assets.images[containerPrefix]) {
          assets.images[containerPrefix] = {};
        }
        assets.images[containerPrefix][imgName] = {
          x: x,
          y: y,
          w: w, 
          name: imgName,
          image: obj
        };
        return;
      }

      if(assets.hasTabIcon){
        /* 1. 头图 */
        let headerMatch = name.match(/^@header(?:-(\d+))?/i);
        if (headerMatch) {
          assets.headers.push(Object.assign({}, obj, { order: parseInt(headerMatch[1] || '1') }));
          return;
        }

        /* 2. 尾图 */
        let footerMatch = name.match(/^@footer(?:-(\d+))?/i);
        if (footerMatch) {
          assets.footers.push(Object.assign({}, obj, { order: parseInt(footerMatch[1] || '1') }));
          return;
        }

        /* 3. 外层 Tab 按钮 */
        let tabIconMatch = name.match(/@tab=(\d+)(_选中)?/i);
        if (tabIconMatch) {
          const n = parseInt(tabIconMatch[1]);
          const isSelected = tabIconMatch[2] !== undefined;
          if (!assets.tabs[n]) {
            assets.tabs[n] = { normalImg: null, activeImg: null, contents: [], subTabs: {}, subTabOrder: [] };
            if (!assets.tabOrder.includes(n)) assets.tabOrder.push(n);
          }
          if (isSelected) assets.tabs[n].activeImg = obj;
          else assets.tabs[n].normalImg = obj;
          return;
        }

        /* 4. 内层 Tab 按钮 */
        /* 格式：tab2_榜-1_@sec=1 或 tab2-1_@sec=1 或 tab2-1 @sec=1 */
        let secIconMatch = name.match(/^tab(\d+)(?:[_\s](.+?))?-(\d+)[_\s]@sec=(\d+)(_选中)?\.(png|jpg|jpeg|webp|gif|svg)$/i);
        if (secIconMatch) {
          const outerN = parseInt(secIconMatch[1]);
          const groupName = secIconMatch[2] || '';
          const groupOrder = parseInt(secIconMatch[3]);
          const secS = parseInt(secIconMatch[4]);
          const isSelected = secIconMatch[5] !== undefined;

          const subData = this._ensureSubTab(
              assets, outerN, groupOrder, secS, groupName
          );

          if (isSelected) {
              subData.activeImg = obj;
          } else {
              subData.normalImg = obj;
          }

          return;
        }

        /* 5. 内层 Tab 内容（支持 @box，兼容有无名称、下划线或空格分隔） */
        /* 格式：tab2_榜-1_sec1-1 或 tab2-1_sec1-1 或 tab2-1 sec1-1 */
        
        /* 4.Sec内容，先于tab内容截流 */
        let secContentMatch = name.match(/^tab(\d+)(?:[_\s](.+?))?-(\d+)[_\s]sec(\d+)(?:[_\s](.+?))?-(\d+)\s*(@box)?\.(png|jpg|jpeg|webp|txt)$/i);
        if (secContentMatch) {
          const outerN = parseInt(secContentMatch[1]);
          const groupName = secContentMatch[2] || '';
          const groupOrder = parseInt(secContentMatch[3]);
          const secS = parseInt(secContentMatch[4]);
          const innerName = secContentMatch[5] || '';
          const contentK = parseInt(secContentMatch[6]);
          const isBg = secContentMatch[7] !== undefined;

          const subData = this._ensureSubTab(
              assets, outerN, groupOrder, secS, groupName, innerName
          );

          subData.contents.push(Object.assign({}, obj, {
              order: contentK,
              isBg: isBg
          }));

          return;
        }

        /* 6. 外层 Tab 内容（支持 @box，兼容有无名称、下划线或空格分隔） */
        /* 格式：tab2_榜-1 或 tab2-1 */
        let outerContentMatch = name.match(/^tab(\d+)(?:[_\s](.+?))?-(\d+)\s*(@box)?\.(png|jpg|jpeg|webp|gif|svg|txt)$/i);
        if (outerContentMatch) {
          /* 【手动检查】如果文件名包含 sec，说明是内层格式，跳过不处理 */
          if (/sec/i.test(name)) return;
          
          const outerN = parseInt(outerContentMatch[1]);
          const contentM = parseInt(outerContentMatch[3]);
          const isBg = outerContentMatch[4] !== undefined;
          
          /* 主动初始化防御 */
          if (!assets.tabs[outerN]) {
            assets.tabs[outerN] = { normalImg: null, activeImg: null, contents: [], subTabs: {}, subTabOrder: [] };
            if (!assets.tabOrder.includes(outerN)) assets.tabOrder.push(outerN);
          }
          
          assets.tabs[outerN].contents.push(Object.assign({}, obj, { order: contentM, isBg: isBg }));
          return;
        }
      }

      /* 兜底：其他散图（无 Tab 模式下使用，支持 @box） */
      if (name.match(/\.(png|jpg|jpeg|webp|gif|svg|txt)$/i)) {
        
        /* 【新增】优先拦截：检查是否是弹窗内容图片 (dialog_按钮名-n.png) */
        const dialogContentMatch = name.match(/^dialog_(.+?)(?:-(\d+))?\.(png|jpg|jpeg|webp|gif|svg)$/i);
        if (dialogContentMatch) {
          const btnName = dialogContentMatch[1];
          const order = dialogContentMatch[2] ? parseInt(dialogContentMatch[2]) : 9999;
          
          if (!assets.dialogs[btnName]) {
            assets.dialogs[btnName] = { defaultImages: [], floatingComponents: [] };
          }
          /* 作为默认图片（撑满容器）放入弹窗数据池 */
          assets.dialogs[btnName].defaultImages.push({
            type: 'image',
            name: obj.cleanName,
            config: { image: obj },
            order: order
          });
          return; /* 拦截成功，跳过后续散图处理 */
        }

        /* 兼容 xxx-1_@box.png 格式提取序号 */
        const orderMatch = name.match(/-(\d+)\s*(?:@box)?\.(png|jpg|jpeg|webp|gif|svg|txt)$/i);
        if (orderMatch) {
          obj.order = parseInt(orderMatch[1]);
        } else {
          obj.order = 9999;
        }
        assets.allContents.push(obj);
      }

      
    });

    /* 【新增】提取 dialog_xxx 前缀的组件，支持排序 (-n) 和 浮动/默认 区分 */
    const extractDialogContents = (sourceObj, type) => {
      for (const prefix in sourceObj) {
        if (prefix.startsWith('dialog_')) {
          /* 解析 dialog_按钮名-n 或 dialog_按钮名 */
          const match = prefix.match(/^dialog_(.+?)(?:-(\d+))?$/);
          if (match) {
            const btnName = match[1];
            const order = match[2] ? parseInt(match[2]) : 9999;
            
            if (!assets.dialogs[btnName]) {
              assets.dialogs[btnName] = { 
                defaultImages: [],       /* 默认排序图片（撑满容器） */
                floatingComponents: []   /* 浮动组件（带 @ 标签） */
              };
            }
            
            const items = sourceObj[prefix];
            if (typeof items === 'object' && !Array.isArray(items)) {
              for (const itemName in items) {
                const config = items[itemName];
                
                /* 判断是否是浮动元素：本身是 btn/pag/video/imgcar，或者 image 但带有 x,y 坐标 */
                const isFloating = (type === 'btn' || type === 'pag' || type === 'video' || type === 'imgcar') || 
                                   (type === 'image' && config.x !== undefined);
                
                if (isFloating) {
                  assets.dialogs[btnName].floatingComponents.push({ type, name: itemName, config, order });
                } else {
                  /* 默认图片（无坐标标签） */
                  assets.dialogs[btnName].defaultImages.push({ type: 'image', name: itemName, config, order });
                }
              }
            }
            delete sourceObj[prefix]; /* 从原 assets 中移除 */
          }
        }
      }
    };
    
    extractDialogContents(assets.buttons, 'btn');
    extractDialogContents(assets.images, 'image');
    extractDialogContents(assets.videos, 'video');
    extractDialogContents(assets.imgcars, 'imgcar');


    /* ================= 【新增】将 imgrule 融入普通图片流参与排序 ================= */
    if (assets.imgrules && Object.keys(assets.imgrules).length > 0) {
      for (const prefixStr in assets.imgrules) {
        const rulesByName = assets.imgrules[prefixStr];
        for (const ruleName in rulesByName) {
          const ruleData = rulesByName[ruleName];
          
          /* 构造特殊的 content 对象 */
          const contentObj = {
            name: ruleName,
            cleanName: prefixStr, /* 用于 _processImageStream 寻找同名容器 */
            order: ruleData.order,
            isImgrule: true, /* 标记为规则组件 */
            imgruleConfig: {
              isClose: ruleData.isClose,
              openImage: ruleData.openImage,
              closeImage: ruleData.closeImage
            }
          };
          
          let distributed = false;
          
          /* 1. 尝试匹配内层 Tab (优先匹配更具体的) */
          const secMatch = prefixStr.match(/^tab(\d+)(?:[_\s](.+?))?-(\d+)[_\s]sec(\d+)(?:[_\s](.+?))?-(\d+)$/i);
          if (secMatch) {
            const outerN = parseInt(secMatch[1]);
            const groupName = secMatch[2] || '';
            const groupOrder = parseInt(secMatch[3]);
            const secS = parseInt(secMatch[4]);

            const subData = this._ensureSubTab(
                assets, outerN, groupOrder, secS, groupName, secMatch[5] || ''
            );

            if (assets.tabs[outerN] && subData.contents) {
              subData.contents.push(contentObj);
              distributed = true;
            }
          }
          
          /* 2. 尝试匹配外层 Tab */
          if (!distributed) {
            const tabMatch = prefixStr.match(/^tab(\d+)(?:[_\s](.+?))?-(\d+)$/i);
            if (tabMatch && !/sec/i.test(prefixStr)) {
              const outerN = parseInt(tabMatch[1]);
              if (assets.tabs[outerN]) {
                assets.tabs[outerN].contents.push(contentObj);
                distributed = true;
              }
            }
          }
          
          /* 3. 兜底：放入全局散图 allContents */
          if (!distributed) {
            assets.allContents.push(contentObj);
          }
        }
      }
      /* 清空 imgrules，防止后续逻辑重复处理 */
      assets.imgrules = {}; 
    }


    /* 排序 */
    assets.headers.sort((a, b) => a.order - b.order);
    assets.footers.sort((a, b) => a.order - b.order);
    assets.tabOrder.sort((a, b) => a - b);
    assets.allContents.sort((a, b) => a.order - b.order);
    
    for (let n in assets.tabs) {
        const tabData = assets.tabs[n];

        /* 外层内容流：普通内容和二级 Tab 组统一排序 */
        tabData.contents.sort((a, b) => a.order - b.order);

        /* 每个二级 Tab 组独立排序 */
        for (const groupKey in (tabData.subTabGroups || {})) {
            const group = tabData.subTabGroups[groupKey];

            group.subTabOrder.sort((a, b) => a - b);

            for (const s of group.subTabOrder) {
                group.subTabs[s].contents.sort(
                    (a, b) => a.order - b.order
                );
            }
        }
    }

    return assets;
  }

  _cleanName(name) {
    return name
      .replace(/\.(png|jpg|jpeg|webp|gif|svg|pag|svga|mp4|webm|mov|txt)$/i, '')
      .replace(/@box/gi, '')
      .replace(/@btn=\[[^\]]+\](?:-(未开启|已结束|弹窗|关闭))?/gi, '')
      .replace(/@pag=\[[^\]]+\](?:-进场)?/gi, '')
      .replace(/@img=\[[^\]]+\]/gi, '')
      .replace(/@video=\[[^\]]+\]/gi, '')
      .replace(/@dialog/gi, '')
      .replace(/@imgcar=\[[^\]]+\](?:-\d+)?/gi, '')
      .replace(/@imgrule=\[[^\]]+\]-(?:展开|收起)/gi, '')
      .replace(/[_\s]+$/g, '')
      .trim();
  }

}


/* ===== ABSTRACT DATA AND NATIVE IMPORT ===== */

/* Groot Cut Import Module v2.5.1
   正式 CDN 模块：生成稀疏候选组件树，复用书签的上传/原生实例化/工程版本历史接口。
   不在本模块维护独立工程历史或组件模板。 */
(function (global) {
  "use strict";

  const VERSION = "2.7.5";
  if (typeof global.addLog !== "function") {
    global.addLog = function () {};
  }
  const PANEL_ID = "groot-cut-import-panel";
  const MODULE_URL = document.currentScript && document.currentScript.src || "";
  let outsidePointerHandler = null;
  const previousImporter = global.GrootCutImport || global.GrootCutImportTest;
  if (previousImporter && typeof previousImporter.dispose === "function") previousImporter.dispose();
  const TYPE_BY_GROOT_KEY = {};
  Object.keys(COMPONENT_TYPES).forEach(type => {
    TYPE_BY_GROOT_KEY[COMPONENT_TYPES[type].grootKey] = type;
  });

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function setPath(target, path, value, remove) {
    if (!path.length) return;
    let cursor = target;
    for (let i = 0; i < path.length - 1; i++) {
      const key = path[i];
      if (cursor[key] == null) cursor[key] = typeof path[i + 1] === "number" ? [] : {};
      cursor = cursor[key];
    }
    const last = path[path.length - 1];
    if (remove) {
      if (Array.isArray(cursor)) cursor.splice(last, 1);
      else delete cursor[last];
    } else {
      cursor[last] = clone(value);
    }
  }

  function findParentSlot(setting, comp) {
    const slotParents = [];
    Object.values(setting).forEach(parent => {
      Object.keys(parent.slots || {}).forEach(slotName => {
        const values = parent.slots[slotName];
        if (Array.isArray(values)) {
          const index = values.indexOf(comp.key);
          if (index >= 0) {
            slotParents.push({
              parentId: parent.key,
              slot: slotName,
              index: index
            });
          }
        }
      });
    });

    if (slotParents.length === 1) {
      const relation = slotParents[0];
      if (comp.parentInstanceKey && comp.parentInstanceKey !== relation.parentId) {
        relation.warning = "PARENT_KEY_SLOT_OWNER_MISMATCH";
      }
      return relation;
    }

    if (slotParents.length > 1) {
      return {
        parentId: null,
        slot: null,
        error: "MULTIPLE_SLOT_OWNERS",
        candidates: slotParents
      };
    }

    if (!comp.parentInstanceKey) {
      return { parentId: null, slot: null, index: 0 };
    }

    const parent = setting[comp.parentInstanceKey];
    if (!parent) {
      return { parentId: null, slot: null, error: "PARENT_NOT_FOUND" };
    }

    return {
      parentId: parent.key,
      slot: null,
      error: "PARENT_SLOT_NOT_FOUND"
    };
  }

  function buildAbstractData(pageInfo, files) {
    const pageEntries = Object.keys(pageInfo && pageInfo.pages || {}).filter(path => {
      const page = pageInfo.pages[path];
      return page && page.setting && typeof page.setting === "object";
    });
    if (!pageEntries.length) throw new Error("JSON 中没有可导入的 pages[path].setting 页面。");
    const abstractNodes = [];
    const pageGroups = [];
    pageEntries.forEach((pagePath, pageIndex) => {
      const setting = pageInfo.pages[pagePath].setting;
      const ordered = Object.values(setting);
      const pagePrefix = "p" + String(pageIndex + 1).padStart(2, "0") + "_";
      const pageNodes = ordered.map((comp, index) => {
        if (!comp || !comp.grootKey) throw new Error("页面 " + pagePath + " 的组件记录缺少 grootKey，位置：" + index);
        const type = TYPE_BY_GROOT_KEY[comp.grootKey] || "native";
        const relation = findParentSlot(setting, comp);
        const params = [];
        const staticProps = comp.data && comp.data.propsData && comp.data.propsData.static || {};
        const styles = comp.data && comp.data.styles || {};
        Object.keys(staticProps).forEach(key => params.push({ path: ["data", "propsData", "static", key], op: "set", value: clone(staticProps[key]) }));
        Object.keys(styles).forEach(key => params.push({ path: ["data", "styles", key], op: "set", value: clone(styles[key]) }));
        return {
          id: pagePrefix + "node_" + String(index + 1).padStart(4, "0"), pagePath, sourceKey: String(comp.key),
          type, componentKey: comp.grootKey,
          nativeRecord: (function () {
            const record = clone(comp);
            ["key", "grootKey", "parentInstanceKey", "slots", "uuid", "instanceUUID", "instanceId", "id", "version", "componentVersion"].forEach(field => { delete record[field]; });
            return record;
          })(),
          name: comp.data && comp.data.aliasName || comp.name || "",
          aliasName: comp.data && comp.data.aliasName || "",
          relation: { parentId: relation.parentId ? "key:" + relation.parentId : null, slot: relation.slot, index: Number.isInteger(relation.index) ? relation.index : index },
          params, diagnostics: [relation.error, relation.warning].filter(Boolean)
        };
      });
      const keyToId = {};
      ordered.forEach((comp, index) => { keyToId[comp.key] = pageNodes[index].id; });
      pageNodes.forEach(node => {
        if (node.relation.parentId) node.relation.parentId = keyToId[node.relation.parentId.slice(4)] || null;
      });
      /* Dialog 容器固定透明。 */
      pageNodes.forEach(node => {
        if (node.type === "frame" && /^dialog_/i.test(String(node.name || ""))) {
          const path = ["data", "propsData", "static", "backgroundColor"];
          const existing = node.params.find(item => JSON.stringify(item.path) === JSON.stringify(path));
          if (existing) existing.value = "rgba(0,0,0,0)";
          else node.params.push({ path, op: "set", value: "rgba(0,0,0,0)" });
        }
      });
      const nodeIds = pageNodes.map(node => node.id);
      const roots = pageNodes.filter(node => !node.relation.parentId).map(node => node.id);
      const page = pageInfo.pages[pagePath];
      pageGroups.push({ id: "page:" + pagePath, path: pagePath, title: pagePath, nodeIds, roots, count: pageNodes.length,
        globalData: page.globalData == null ? null : clone(page.globalData),
        grootEventRelation: page.grootEventRelation == null ? null : clone(page.grootEventRelation) });
      abstractNodes.push.apply(abstractNodes, pageNodes);
    });
    return {
      version: VERSION,
      source: { fileCount: files.length, fileNames: files.map(file => file.webkitRelativePath || file.name) },
      pageGroups,
      nodes: abstractNodes
    };
  }

  /* 将抽象差异直接转换为实例化引擎的 sparse tree spec。
     不再本地重建 instanceSetting，也不再生成虚构的实例 key。 */
  function buildNativeSpec(abstractData) {
    const nodes = abstractData.nodes.map(node => {
      const componentKey = node.componentKey || (COMPONENT_TYPES[node.type] && COMPONENT_TYPES[node.type].grootKey);
      if (!componentKey) throw new Error("无法解析原生组件类型：" + node.type);
      const props = {};
      const overrides = {};
      let aliasName = node.aliasName != null ? node.aliasName : (node.name || "");
      const unsupported = [];

      node.params.forEach(change => {
        const path = change.path || [];
        if (!path.length) return;
        if (change.op === "delete") {
          unsupported.push({ path, reason: "sparse 模式保留原生默认值，不执行删除" });
          return;
        }
        if (path[0] === "data" && path[1] === "propsData" && path[2] === "static") {
          setPath(props, path.slice(3), change.value, false);
        } else if (path[0] === "data" && path[1] === "styles") {
          setPath(overrides, ["styles"].concat(path.slice(2)), change.value, false);
        } else if (path[0] === "data" && path[1] === "aliasName") {
          aliasName = change.value == null ? "" : String(change.value);
        } else if (path[0] === "data") {
          setPath(overrides, ["data"].concat(path.slice(1)), change.value, false);
        } else if (!["key", "parentInstanceKey", "instanceUUID", "slots", "grootKey"].includes(path[0])) {
          setPath(overrides, path, change.value, false);
        }
      });

      /* 图片-规则采用原生 CSS 外下边距 -6px，JSON 与切图候选均生效。 */
      if (componentKey === "vodGrootIegImgRule") {
        overrides.styles = Object.assign({}, overrides.styles || {}, { marginBottom: "-6px" });
      }
      const prepareProps = {};
      ["isDynamicShow", "jumpAction", "tabCount", "sliderCount", "showMode"].forEach(key => {
        if (Object.prototype.hasOwnProperty.call(props, key)) {
          prepareProps[key] = props[key];
          delete props[key];
        }
      });

      let tabEntries;
      if (componentKey === "liveGrootIegTabs") {
        const count = Math.max(2, Math.min(5, Number(prepareProps.tabCount || props.tabCount) || 2));
        const suffixes = TAB_SUFFIX_MAP;
        tabEntries = Array.from({ length: count }, (_, index) => {
          const suffix = suffixes[index];
          return {
            normal: props["tab" + suffix + "Img"] || "",
            selected: props["tab" + suffix + "BgImgSelected"] || "",
            text: props["tab" + suffix + "Text"] || "标签名称" + (index + 1),
            start: props["tab" + suffix + "StartTime"] || "",
            notStart: props["tab" + suffix + "NotStartText"] || "",
            end: props["tab" + suffix + "EndTime"] || "",
            ended: props["tab" + suffix + "EndedText"] || "",
            tips: props["tips" + suffix] || "请配置标签" + (index + 1) + "不可切换提示文案",
            disabled: !!props["isTab" + suffix + "DisableBfStart"],
            slot: []
          };
        });
      }

      const relation = node.relation || {};
      return {
        id: node.id,
        pagePath: node.pagePath || "/home",
        sourceKey: node.sourceKey,
        componentKey,
        parentId: relation.parentId || null,
        slotName: relation.slot || null,
        index: Number.isInteger(relation.index) ? relation.index : 0,
        mode: "sparse",
        aliasName,
        nativeRecord: node.nativeRecord ? clone(node.nativeRecord) : null,
        prepareProps,
        props,
        overrides,
        tabEntries,
        diagnostics: unsupported
      };
    });

    /* 具名槽位声明：互娱轮播的 panel1…panelN 由 sliderCount 决定。
       动态弹窗仍按实际子节点声明；未知组件的未知槽位不盲目创建。 */
    const nodesById = new Map(nodes.map(node => [node.id, node]));
    nodes.forEach(node => {
      if (node.componentKey !== "commonGrootIegNewCarousel") return;
      const raw = node.prepareProps.sliderCount;
      if (raw == null) return;
      const count = Number(raw);
      if (!Number.isInteger(count) || count < 1 || count > 20) throw new Error("轮播面板数量无效：" + node.aliasName + " / " + raw);
      node.ensureSlots = Array.from({ length: count }, (_, i) => "panel" + (i + 1));
    });
    nodes.forEach(node => {
      if (!node.parentId) return;
      const parent = nodesById.get(node.parentId);
      if (!parent) return;
      const carouselPanel = parent.componentKey === "commonGrootIegNewCarousel" && /^panel[1-9][0-9]*$/.test(node.slotName || "");
      if (node.slotName !== "dynamic-pop" && !carouselPanel) return;
      if (carouselPanel && parent.prepareProps.sliderCount != null && Number(node.slotName.slice(5)) > Number(parent.prepareProps.sliderCount)) {
        throw new Error("轮播子图层引用超出 sliderCount 的槽位：" + parent.aliasName + " / " + node.slotName);
      }
      if (!Array.isArray(parent.ensureSlots)) parent.ensureSlots = [];
      if (!parent.ensureSlots.includes(node.slotName)) parent.ensureSlots.push(node.slotName);
    });

    return {
      version: VERSION,
      schema: "groot.native-layer-tree",
      mode: "sparse",
      roots: nodes.filter(node => !node.parentId).map(node => node.id),
      pageGroups: abstractData.pageGroups || [],
      nodes
    };
  }

  function getWorkbench() {
    const api = global.__GROOT_DESIGN_WORKBENCH__;
    if (!api || typeof api.instantiateLayerTreePhased !== "function") {
      throw new Error("未检测到两阶段导入接口。请先运行包含 instantiateLayerTreePhased 的新版书签脚本。");
    }
    return api;
  }

  function selectedSubtreeSpec(nativeSpec, selectedIds) {
    const sourceNodes = nativeSpec && Array.isArray(nativeSpec.nodes) ? nativeSpec.nodes : [];
    const selected = new Set(Array.from(selectedIds || []).map(String));
    const byId = new Map(sourceNodes.map(node => [String(node.id), node]));
    /* 选中祖先时，其完整子树已包含后代，避免重复复制或把后代错误提升为根。 */
    const roots = sourceNodes.filter(node => {
      const id = String(node.id);
      if (!selected.has(id)) return false;
      let parent = node.parentId;
      const visited = new Set([id]);
      while (parent != null) {
        const pid = String(parent);
        if (visited.has(pid) || selected.has(pid)) return false;
        visited.add(pid);
        const record = byId.get(pid);
        parent = record ? record.parentId : null;
      }
      return true;
    });
    const keep = new Set();
    function visit(id) {
      id = String(id);
      if (keep.has(id)) return;
      keep.add(id);
      sourceNodes.filter(node => node.parentId != null && String(node.parentId) === id)
        .forEach(node => visit(node.id));
    }
    roots.forEach(node => visit(node.id));
    const rootIds = roots.map(node => String(node.id));
    const rootSet = new Set(rootIds);
    const nodes = sourceNodes.filter(node => keep.has(String(node.id))).map(node => {
      const copy = Object.assign({}, node);
      /* 每个导出子树根节点都必须与原树脱钩，目标父级由实际 drop target 决定。 */
      if (rootSet.has(String(copy.id))) copy.parentId = null;
      return copy;
    });
    return Object.assign({}, nativeSpec, { nodes, roots: rootIds });
  }

  function instantiateIntoEditor(spec, destination) {
    const api = getWorkbench();
    if (destination && destination.mode === "replace-project-pages") {
      if (typeof api.replaceProjectPages !== "function") throw new Error("书签脚本没有整工程覆盖接口，请更新。");
      return api.replaceProjectPages(spec, { onProgress: destination.onProgress });
    }
    if (destination && destination.mode === "replace-current-root") {
      if (typeof api.replaceCurrentRootContents !== "function") {
        throw new Error("当前书签脚本尚未提供 replaceCurrentRootContents 覆盖接口。请先更新书签脚本；不会退化成插入，避免误操作当前项目。");
      }
      if (typeof api.validateReplacement !== "function" || typeof api.saveProjectVersion !== "function") {
        throw new Error("请先更新到支持工程历史版本的书签脚本 v0.6.1-alpha.5。");
      }
      return api.replaceCurrentRootContents(spec, { onProgress: destination.onProgress });
    }
    if (!destination || !destination.parentKey || !destination.slotName) {
      throw new Error("手动复制需要由实际图层树的拖放目标提供父级和槽位；不接受面板手填目标。");
    }
    const result = api.instantiateLayerTreePhased(spec, {
      resolveRootDestination: function (_node, rootIndex) {
        return { parentKey: String(destination.parentKey), slotName: String(destination.slotName), index: Number(destination.index || 0) + rootIndex };
      }
    });
    if (typeof api.refresh === "function") api.refresh();
    return result;
  }


  /* 文件夹拖放只读取导入根目录的直属文件；FileList 入口应用相同的层级过滤。 */
  function normalizeImportFiles(list){
    return Array.from(list||[]).map(item=>{
      const file=item.file||item;
      const path=String(item.relativePath||file.webkitRelativePath||file.name||"").replace(/\\/g,"/").replace(/^\.\//,"");
      return {name:file.name||item.name,relativePath:path,file};
    }).filter(item=>item.name&&!item.name.startsWith(".")&&item.relativePath.split("/").length<=2&&!item.relativePath.split("/").some(part=>part==="__MACOSX"||part.startsWith(".")));
    /* TODO：后续通过组件文件夹上传复杂组件的切图集。
       预计文件夹命名：xxx父级 @comp=[组件key]；内部图片名称对应组件属性名。
       届时应将该目录交给独立组件解析流程，不能当普通散图递归导入。
       当前所有根目录以下的子文件夹（包括 @comp）均跳过。 */
  }
  function importFolderName(files){
    const roots=Array.from(new Set(files.map(item=>item.relativePath.split("/")).filter(parts=>parts.length>1).map(parts=>parts[0])));
    return roots.length===1&&files.every(item=>item.relativePath.indexOf(roots[0]+"/")===0)?roots[0]:"";
  }
  function collectDroppedFiles(transfer){
    /* 目录句柄必须在 drop 事件内同步获取，异步后浏览器可能已撤销拖放数据访问。 */
    const items=Array.from(transfer.items||[]).filter(item=>item.kind==="file");
    const sources=items.map(item=>({entry:typeof item.webkitGetAsEntry==="function"?item.webkitGetAsEntry():null,file:item.getAsFile()}));
    const fallback=sources.length?[]:Array.from(transfer.files||[]);
    async function walk(entry, isRoot){
      if(entry.isFile){
        const file=await new Promise((resolve,reject)=>entry.file(resolve,reject));
        return [{file,name:file.name,relativePath:String(entry.fullPath||file.name).replace(/^\//,"")}];
      }
      if(!entry.isDirectory)throw new Error("无法识别拖入项目："+entry.name);
      if(!isRoot)return [];
      const reader=entry.createReader(),children=[];
      /* readEntries 每次只返回一批，必须读到空批次，避免大文件夹漏图。 */
      for(;;){
        const batch=await new Promise((resolve,reject)=>reader.readEntries(resolve,reject));
        if(!batch.length)break;
        children.push.apply(children,batch);
      }
      const files=[];
      for(const child of children)files.push.apply(files,await walk(child,false));
      return files;
    }
    return (async()=>{
      const result=[];
      for(const source of sources){
        if(source.entry)result.push.apply(result,await walk(source.entry,true));
        else if(source.file)result.push(source.file);
      }
      result.push.apply(result,fallback);
      const files=normalizeImportFiles(result);
      if(!files.length)throw new Error("文件夹为空或没有可读取文件；也可点击「选择文件夹」重试。");
      return files;
    })();
  }

  async function processFiles(files, selectedJsonFile) {
    files=normalizeImportFiles(files);
    const hadZip=files.some(item=>/\.zip$/i.test(item.name));
    files=files.filter(item=>! /\.zip$/i.test(item.name));
    if(!files.length)throw new Error(hadZip?"暂不支持 ZIP，请先解压并选择文件夹。":"根目录没有可导入文件，子文件夹暂不读取。");
    const jsonFile = selectedJsonFile || files.find(item => /\.json$/i.test(item.name));
    let originalPageInfo, isProjectJson = false;
    if (jsonFile) {
      const parsed = JSON.parse(await jsonFile.file.text());
      const hasAnyPageSetting = parsed && parsed.pages && typeof parsed.pages === "object" &&
        Object.keys(parsed.pages).some(path => parsed.pages[path] && parsed.pages[path].setting && typeof parsed.pages[path].setting === "object");
      if (hasAnyPageSetting) {
        /* 不允许整工程覆盖时静默跳过损坏的页面。 */
        if (Object.keys(parsed.pages).some(path => !parsed.pages[path] || !parsed.pages[path].setting || typeof parsed.pages[path].setting !== "object" || Array.isArray(parsed.pages[path].setting))) throw new Error("工程 JSON 包含无效页面 setting，已跳过此文件。");
        originalPageInfo = parsed;
        isProjectJson = true;
      } else if (parsed && parsed.setting && typeof parsed.setting === "object") {
        originalPageInfo = Object.assign({}, parsed, { pages: { "/home": { setting: parsed.setting } } });
      } else {
        throw new Error("JSON 格式不包含任何有效的 Groot pages[path].setting 页面，无法转换为候选图层树。");
      }
    } else {
      if(!files.some(item=>/\.(png|jpe?g|webp|gif|svg|txt|pag|mp4|webm|mov)$/i.test(item.name)))throw new Error("没有读取到可解析切图。请使用「选择文件夹」或拖入实际切图文件夹。");
      const worker = new grootComponent(0, importFolderName(files));
      originalPageInfo = await worker.compMixFromSclies(files);
      if(Object.values(originalPageInfo.pages).every(page=>Object.keys(page.setting||{}).length<=1))throw new Error("已读取文件，但未生成切图组件；请检查文件格式和命名规则。");
    }
    const abstractData = buildAbstractData(originalPageInfo, files);
    const nativeSpec = buildNativeSpec(abstractData);
    return { originalPageInfo, abstractData, nativeSpec, isProjectJson, presets: COMPONENT_PRESETS };
  }

  function safe(value) {
    return String(value == null ? "" : value).replace(/&/g, "&amp;")
      .replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* 单图规则仅读取组件自身参数，不遍历子图层或回退到其他状态图片。 */
  let candidatePreviewOwner = null;
  function hideCandidateImagePreview(owner){
    if(!candidatePreviewOwner||(owner&&candidatePreviewOwner!==owner))return;
    const workbench=global.__GROOT_DESIGN_WORKBENCH__;
    candidatePreviewOwner=null;
    if(workbench&&typeof workbench.hideImagePreview==="function")workbench.hideImagePreview();
  }
  function candidateImageUrl(node,uploadedUrls,existingRemote){
    const stat=Object.assign({},node.nativeRecord&&node.nativeRecord.data&&node.nativeRecord.data.propsData&&node.nativeRecord.data.propsData.static||{},node.prepareProps||{},node.props||{});
    const fields={
      "liveGrootLiveImage":"imgUrl",
      "groot-div":"backgroundImage",
      "liveGrootCommonButtonTask":"cover",
      "liveGrootIegTabs":"tabBg",
      "vodGrootIegImgRule":"openImage",
      "commonGrootVideo":"poster"
    };
    const field=fields[node.componentKey];
    if(!field||typeof stat[field]!=="string")return "";
    let url=stat[field].trim();
    if(url.indexOf("//")===0)url=global.location.protocol+url;
    if(!/^https?:\/\//i.test(url))return "";
    /* JSON 已有线上图片可直接显示；本地切图只认本次上传成功的 URL。 */
    return existingRemote||uploadedUrls.has(url)?url:"";
  }
  function bindCandidateImagePreview(row,node){
    function show(){
      const workbench=global.__GROOT_DESIGN_WORKBENCH__,panel=document.getElementById(PANEL_ID);
      if(!node.previewImageUrl||!workbench||typeof workbench.showImagePreview!=="function"||panel&&panel.style.display==="none"){
        hideCandidateImagePreview();return;
      }
      if(typeof workbench.isProjectPreview==="function"&&workbench.isProjectPreview()){hideCandidateImagePreview();return;}
      candidatePreviewOwner=row;workbench.showImagePreview(node.previewImageUrl);
    }
    function hide(){hideCandidateImagePreview(row);}
    row.addEventListener("mouseenter",show);row.addEventListener("mouseleave",hide);
    row.addEventListener("focus",show);row.addEventListener("blur",hide);
    row.addEventListener("dragstart",function(){hideCandidateImagePreview();});
  }

  function renderAbstract(nativeSpec, host, selectedIds, onSelect, collapsedIds) {
    collapsedIds = collapsedIds || new Set();
    const nodes = nativeSpec && Array.isArray(nativeSpec.nodes) ? nativeSpec.nodes : [];
    const children = new Map();
    nodes.forEach(node => {
      const parentId = node.parentId == null ? null : String(node.parentId);
      const slotName = String(node.slotName || "default");
      if (!children.has(parentId)) children.set(parentId, new Map());
      const slots = children.get(parentId);
      if (!slots.has(slotName)) slots.set(slotName, []);
      slots.get(slotName).push(node);
    });
    const flat = [];
    let anchorId = null;
    const workbench = global.__GROOT_DESIGN_WORKBENCH__;
    const iconMap = global.GrootModules && global.GrootModules.ui && global.GrootModules.ui.componentIconMap || {};
    const iconFont = global.GrootModules && global.GrootModules.ui && global.GrootModules.ui.componentIconFontFamily || "GrootComponents";
    const nameMap = workbench && workbench.componentNameMap;

    function displayName(node) {
      const componentName = nameMap && typeof nameMap.get === "function" ? nameMap.get(node.componentKey) : "";
      const meta=Object.values(COMPONENT_TYPES).find(item=>item.grootKey===node.componentKey);
      const base = componentName || (meta&&meta.name) || node.nativeRecord&&node.nativeRecord.name || node.componentKey || "组件";
      const alias = String(node.aliasName || "").trim();
      return alias && alias !== base ? alias + " (" + base + ")" : (alias || base);
    }
    function paintSelection() {
      host.querySelectorAll(".gd-layer-row").forEach(el => el.classList.toggle("is-selected", selectedIds.has(el.dataset.nodeId)));
    }
    function visibleIds() {
      return Array.from(host.querySelectorAll(".gd-layer-row")).filter(row => !row.closest(".gd-layer-children[hidden]")).map(row => row.dataset.nodeId);
    }
    function append(node, parent, slotDepth) {
      const nodeWrap = document.createElement("div");
      nodeWrap.className = "gd-layer-node";
      nodeWrap.dataset.depth = String(slotDepth || 0);
      const row = document.createElement("div");
      row.className = "gd-layer-row";
      row.dataset.nodeId = String(node.id);
      row.draggable = true;
      row.tabIndex = 0;
      bindCandidateImagePreview(row,node);
      flat.push(String(node.id));
      const groups = children.get(String(node.id)) || new Map();
      const twist = document.createElement("button");
      twist.type = "button";
      twist.className = "gd-layer-twist" + (groups.size ? "" : " is-empty");
      twist.textContent = groups.size ? (collapsedIds.has(String(node.id)) ? "▸" : "▾") : "";
      twist.disabled = !groups.size;
      twist.title = collapsedIds.has(String(node.id)) ? "展开子图层" : "折叠子图层";
      twist.setAttribute("aria-expanded", String(!collapsedIds.has(String(node.id))));
      const icon = document.createElement("i");
      icon.className = "gd-layer-icon";
      icon.setAttribute("aria-hidden", "true");
      row.dataset.grootKey = node.componentKey || "";
      const info = workbench && typeof workbench.getComponentIconGlyph === "function" ? workbench.getComponentIconGlyph(node.componentKey) : null;
      const glyph = iconMap instanceof Map ? iconMap.get(node.componentKey) : iconMap[node.componentKey];
      if (info && info.text) {
        icon.textContent = info.text;
        icon.style.fontFamily = info.font || iconFont;
      } else if (typeof glyph === "number") {
        icon.textContent = String.fromCodePoint(glyph);
        icon.style.fontFamily = iconFont;
      } else {
        const fixed = {"groot-div":0xE000,"liveGrootCommonButtonTask":0xE010,"vodGrootVodTextComponent":0xE016};
        icon.textContent = fixed[node.componentKey] ? String.fromCodePoint(fixed[node.componentKey]) : "◇";
        icon.style.fontFamily = fixed[node.componentKey] ? "GrootComponents" : "sans-serif";
      }
      icon.style.fontStyle = "normal"; icon.style.fontWeight = "normal";
      const label = document.createElement("span");
      label.className = "gd-layer-name";
      label.textContent = displayName(node);
      label.title = displayName(node);
      row.append(twist, icon, label);
      row.classList.toggle("is-selected", selectedIds.has(String(node.id)));
      row.tabIndex = 0;
      row.addEventListener("keydown", event => {
        if (event.key !== "Enter" || event.isComposing) return;
        const id = String(node.id);
        if (!collapsedIds.has(id) || !groups.size) return;
        event.preventDefault(); event.stopPropagation();
        collapsedIds.delete(id);
        const childWrap = nodeWrap.querySelector(":scope > .gd-layer-children");
        if (childWrap) childWrap.hidden = false;
        twist.textContent = "▾"; twist.title = "折叠子图层"; twist.setAttribute("aria-expanded", "true");
      });
      row.addEventListener("click", event => {
        try { row.focus({ preventScroll: true }); } catch (_) { row.focus(); }
        const visible = visibleIds(), index = visible.indexOf(String(node.id)), anchorIndex = visible.indexOf(anchorId);
        if (event.shiftKey && anchorIndex >= 0 && index >= 0) {
          const lo = Math.min(anchorIndex, index), hi = Math.max(anchorIndex, index);
          if (!event.ctrlKey && !event.metaKey) selectedIds.clear();
          visible.slice(lo, hi + 1).forEach(id => selectedIds.add(id));
        } else if (event.ctrlKey || event.metaKey) {
          selectedIds.has(String(node.id)) ? selectedIds.delete(String(node.id)) : selectedIds.add(String(node.id));
          anchorId = String(node.id);
        } else {
          selectedIds.clear(); selectedIds.add(String(node.id)); anchorId = String(node.id);
        }
        paintSelection();
        onSelect();
      });
      row.addEventListener("dragstart", event => {
        if (!selectedIds.has(String(node.id))) {
          selectedIds.clear(); selectedIds.add(String(node.id)); anchorId = String(node.id); paintSelection(); onSelect();
        }
        const selectedSpec = selectedSubtreeSpec(nativeSpec, selectedIds);
        const serialized = JSON.stringify(selectedSpec);
        if (serialized.length > 5 * 1024 * 1024) { event.preventDefault(); return; }
        event.dataTransfer.setData("application/x-groot-abstract-tree+json", serialized);
        event.dataTransfer.setData("text/plain", "Groot component tree");
        event.dataTransfer.effectAllowed = "copy";
      });
      nodeWrap.appendChild(row);
      if (groups.size) {
        const childrenWrap = document.createElement("div");
        childrenWrap.className = "gd-layer-children";
        childrenWrap.hidden = collapsedIds.has(String(node.id));
        ["pointerdown","mousedown","dblclick","dragstart"].forEach(type => twist.addEventListener(type, event => event.stopPropagation()));
        twist.addEventListener("click", event => {
          event.preventDefault(); event.stopImmediatePropagation();
          const id = String(node.id);
          if (collapsedIds.has(id)) collapsedIds.delete(id); else collapsedIds.add(id);
          childrenWrap.hidden = collapsedIds.has(id);
          twist.textContent = childrenWrap.hidden ? "▸" : "▾";
          twist.title = childrenWrap.hidden ? "展开子图层" : "折叠子图层";
          twist.setAttribute("aria-expanded", String(!childrenWrap.hidden));
        });
        groups.forEach((items, slotName) => {
          const slot = document.createElement("div");
          slot.className = "gd-layer-slot";
          slot.dataset.parentId = String(node.id);
          slot.dataset.slotName = slotName;
          if (!(slotName === "default" && groups.size === 1)) {
            const slotLabel = document.createElement("div");
            slotLabel.className = "gd-layer-slot-name";
            slotLabel.textContent = slotName;
            slot.appendChild(slotLabel);
          }
          items.forEach(child => append(child, slot, (slotDepth || 0) + 1));
          childrenWrap.appendChild(slot);
        });
        nodeWrap.appendChild(childrenWrap);
      }
      parent.appendChild(nodeWrap);
    }
    host.innerHTML = "";
    const pageGroups = nativeSpec && Array.isArray(nativeSpec.pageGroups) ? nativeSpec.pageGroups : [];
    if (pageGroups.length) {
      pageGroups.forEach(page => {
        const pageWrap = document.createElement("div");
        pageWrap.className = "gd-page-node";
        const pageRow = document.createElement("div");
        pageRow.className = "gd-page-row";
        const pageTwist = document.createElement("button");
        pageTwist.type = "button";
        pageTwist.className = "gd-layer-twist";
        const pageId = String(page.id || ("page:" + page.path));
        const pageCollapsed = collapsedIds.has(pageId);
        pageTwist.textContent = pageCollapsed ? "▸" : "▾";
        pageTwist.title = pageCollapsed ? "展开页面图层" : "折叠页面图层";
        pageTwist.setAttribute("aria-expanded", String(!pageCollapsed));
        const pageIcon = document.createElement("span"); pageIcon.className = "gd-page-tree-icon"; pageIcon.textContent = "▤";
        const pageLabel = document.createElement("span"); pageLabel.className = "gd-layer-name"; pageLabel.textContent = page.path;
        const pageCount = document.createElement("span"); pageCount.className = "gd-page-tree-count"; pageCount.textContent = String(page.count || page.nodeIds.length);
        pageRow.append(pageTwist, pageIcon, pageLabel, pageCount);
        pageRow.title = "页面 " + page.path;
        pageRow.addEventListener("click", () => { const panel = host.getRootNode(); const ev = new CustomEvent("gd-page-select", { bubbles:true, composed:true, detail:{ path:page.path } }); host.dispatchEvent(ev); });
        const pageChildren = document.createElement("div"); pageChildren.className = "gd-layer-children gd-page-children"; pageChildren.hidden = pageCollapsed;
        pageTwist.addEventListener("click", event => { event.preventDefault(); event.stopPropagation(); if (collapsedIds.has(pageId)) collapsedIds.delete(pageId); else collapsedIds.add(pageId); pageChildren.hidden = collapsedIds.has(pageId); pageTwist.textContent = pageChildren.hidden ? "▸" : "▾"; pageTwist.setAttribute("aria-expanded", String(!pageChildren.hidden)); });
        pageWrap.append(pageRow, pageChildren); host.appendChild(pageWrap);
        const pageNodes = new Set((page.nodeIds || []).map(String));
        nodes.filter(node => pageNodes.has(String(node.id)) && node.parentId == null).forEach(node => append(node, pageChildren, 0));
      });
    } else {
      const roots = nodes.filter(node => node.parentId == null);
      if (!roots.length) { host.textContent = "暂无候选图层"; return; }
      roots.forEach(node => append(node, host, 0));
    }
  }

  async function uploadImage(file) {
    try {
      /* 复用书签脚本已经初始化的上传适配器，不在独立脚本中重复实现接口、鉴权或 fetch。 */
      const workbench = global.__GROOT_DESIGN_WORKBENCH__;
      const adapter = workbench && workbench.nativeAdapter;
      if (!adapter || typeof adapter.uploadFile !== "function") {
        throw new Error("未找到书签脚本上传模块。请先运行 Groot 书签脚本，再运行独立导入脚本。");
      }
      const url = await adapter.uploadFile(file);
      if (!url) throw new Error("书签脚本上传模块未返回资源 URL");

      /* 原上传适配器返回 URL；图片尺寸从本地 File 读取，避免重复请求上传接口。 */
      let width = 0, height = 0;
      if (typeof createImageBitmap === "function" && /^image\//i.test(file.type || "")) {
        const bitmap = await createImageBitmap(file);
        width = bitmap.width;
        height = bitmap.height;
        if (typeof bitmap.close === "function") bitmap.close();
      }
      return { success: true, url, width, height };
    } catch (error) {
      return { success: false, error: error.message || String(error) };
    }
  }

  function replaceResourceValues(value, resourceMap, dimensions, path, nodeId) {
    if (typeof value === "string") {
      const normalized = value.replace(/^\.\//, "").replace(/^\.\.\//, "");
      const entry = resourceMap.get(normalized) || resourceMap.get(value);
      if (entry && entry.success) {
        dimensions.push({ nodeId: nodeId || null, path: path.slice(), fileName: normalized, url: entry.url, width: entry.width, height: entry.height });
        return entry.url;
      }
      return value;
    }
    if (Array.isArray(value)) return value.map((item, index) => replaceResourceValues(item, resourceMap, dimensions, path.concat(index), nodeId));
    if (value && typeof value === "object") {
      Object.keys(value).forEach(key => { value[key] = replaceResourceValues(value[key], resourceMap, dimensions, path.concat(key), nodeId); });
    }
    return value;
  }

  /*
   * 上传资源尺寸后处理：逐条迁移原浏览器插件 popup.js 的规则。
   * URL 替换与尺寸计算分开执行，所有计算结果写回抽象参数集，
   * 因而 buildNativeSpec() 和后续原生创建都能拿到最终值。
   */
  function setAbstractParam(node, key, value, pathPrefix) {
    const prefix = pathPrefix || ["data", "propsData", "static"];
    let item = node.params.find(change => change.path.length === prefix.length + 1 &&
      prefix.every((part, index) => change.path[index] === part) && change.path[prefix.length] === key);
    if (item) item.value = value;
    else node.params.push({ path: prefix.concat(key), op: "set", value });
  }

  function getAbstractParam(node, key, fallback) {
    const item = node.params.find(change => change.path.length === 4 &&
      change.path[0] === "data" && change.path[1] === "propsData" &&
      change.path[2] === "static" && change.path[3] === key);
    return item ? item.value : fallback;
  }

  function applyUploadedResourceDimensions(abstractData, dimensions) {
    const nodes = abstractData.nodes || [];
    const byId = new Map(nodes.map(node => [node.id, node]));
    const dialogHeightSource = new Map();

    for (const resource of dimensions) {
      if (!(resource.width > 0 && resource.height > 0)) continue;
      const node = byId.get(resource.nodeId) || nodes.find(candidate => candidate.params.some(change =>
        JSON.stringify(change.path) === JSON.stringify(resource.path)));
      if (!node) continue;
      const prop = resource.path[resource.path.length - 1];

      /* 按钮封面：原插件按图片原始尺寸的一半设置按钮宽高。 */
      if (prop === "cover" && node.type === "btn") {
        setAbstractParam(node, "width", Math.floor(resource.width / 2));
        setAbstractParam(node, "height", Math.floor(resource.height / 2));
      }

      /* Tab 背景：原插件 tabHeight = 图片高度 / 2。 */
      if (prop === "tabBg" && node.type === "tabs") {
        setAbstractParam(node, "tabHeight", resource.height / 2);
      }

      /* 按钮弹窗面板图：按 355px 基准宽度等比计算 dialogHeight。 */
      if (prop === "dialogPanelCover" && node.type === "btn") {
        const scaledHeight = Math.floor(resource.height * 355 / resource.width);
        setAbstractParam(node, "dialogHeight", String(scaledHeight), ["data", "propsData", "static", "jumpAction"]);
        dialogHeightSource.set(node.id, "panel");
      }

      /* 普通容器背景图使用原图尺寸；Dialog 背景按 315px 基准缩放。 */
      if (prop === "backgroundImage" && node.type === "frame") {
        if (String(node.name || "").startsWith("dialog_")) {
          const scaledHeight = Math.floor(resource.height * 315 / resource.width);
          setAbstractParam(node, "backgroundImageWidth", 315);
          setAbstractParam(node, "backgroundImageHeight", scaledHeight);

          /* Dialog 背景决定关联按钮的 dialogHeight；若已有 -弹窗面板图则以后者优先。 */
          const dialogName = String(node.name).replace(/^dialog_/, "");
          const parentButton = nodes.find(candidate => candidate.type === "btn" &&
            (candidate.name === dialogName || candidate.id === (node.relation && node.relation.parentId)));
          if (parentButton && dialogHeightSource.get(parentButton.id) !== "panel") {
            setAbstractParam(parentButton, "dialogHeight", String(scaledHeight), ["data", "propsData", "static", "jumpAction"]);
          }
        } else {
          setAbstractParam(node, "backgroundImageWidth", resource.width);
          setAbstractParam(node, "backgroundImageHeight", resource.height);
        }
      }
    }
    return abstractData;
  }

  function open() {
    const old = document.getElementById(PANEL_ID);
    if (old) { hideCandidateImagePreview();old.style.display = old.style.display === "none" ? "block" : "none"; return old; }
    const host = document.createElement("div");
    host.id = PANEL_ID;
    host.setAttribute("data-groot-candidate-panel","true");
    
    const leftPanel = document.querySelector('#gd-workbench-left');
    const layerSection = leftPanel && leftPanel.querySelector('.gd-layer-section');
    const leftRect = leftPanel && leftPanel.getBoundingClientRect();
    const layerRect = layerSection && layerSection.getBoundingClientRect();
    const panelLeft = leftRect ? Math.min(innerWidth - 432, leftRect.right + 8) : 280;
    const panelTop = layerRect ? Math.max(8, layerRect.top) : 140;
    host.style.cssText = `position:fixed;z-index:2147483646;left:${panelLeft}px;top:${panelTop}px;width:420px;height:min(680px,calc(100vh - ${panelTop + 12}px));min-width:300px;min-height:260px;max-width:calc(100vw - ${panelLeft + 12}px);max-height:calc(100vh - ${panelTop + 12}px);resize:both;overflow:hidden`;
    const shadow = host.attachShadow({ mode: "open" });
    if (outsidePointerHandler) document.removeEventListener("pointerdown", outsidePointerHandler, true);
    outsidePointerHandler = function (event) {
      const path = typeof event.composedPath === "function" ? event.composedPath() : [];
      if (path.indexOf(host) >= 0 || host.contains(event.target)) return;
      const layerTree = document.querySelector("#gd-workbench-left .gd-layer-section");
      if (layerTree && (layerTree === event.target || layerTree.contains(event.target))) return;
      hideCandidateImagePreview();
      host.style.display = "none";
      const toggle = document.querySelector("#gd-workbench-left .gd-layer-import");
      if (toggle) toggle.classList.remove("is-open");
    };
    document.addEventListener("pointerdown", outsidePointerHandler, true);
    shadow.innerHTML = `
      <style>
        *{box-sizing:border-box}
        .panel{height:100%;min-height:0;display:flex;flex-direction:column;overflow:hidden;background:#fff;color:#3d4652;font:13px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;border-radius:9px;box-shadow:0 8px 28px rgba(20,35,55,.16)}
        .panel-head{flex:none;display:flex;align-items:center;gap:9px;padding:10px 12px 8px;border-bottom:1px solid #edf0f4}
        .panel-title{font-size:13px;font-weight:650;color:#263445;white-space:nowrap}
        .panel-version{font-size:10px;color:#98a2b1;font-weight:500}
        .head-spacer{flex:1}
        .upload{flex:none;padding:9px 12px 7px;background:#fff}
        .drop{min-height:48px;display:flex;align-items:center;justify-content:center;padding:10px 14px;border:1px dashed #cbd3df;border-radius:7px;background:#fafbfd;color:#718096;text-align:center;cursor:pointer;transition:background .12s,border-color .12s}
        .dataset-bar{display:flex;align-items:center;gap:6px;margin-top:8px}
        .dataset-select{flex:1;min-width:0;height:29px;padding:0 8px;border:1px solid #e0e5ec;border-radius:5px;background:#fff;color:#465466;font:12px system-ui}
        .dataset-count{flex:none;color:#98a2b1;font-size:10px;white-space:nowrap}
        .drop.over{border-color:#3985e8;background:#eef5ff;color:#3476c2}
        .progress-wrap{height:3px;margin-top:8px;background:#edf0f4;border-radius:99px;overflow:hidden}
        .progress-bar{height:100%;width:0;background:#3985e8;transition:width .12s}
        .status{min-height:16px;margin-top:5px;color:#8a95a3;font-size:11px}
        input[type=file]{display:none}
        .gd-page-row{display:flex;align-items:center;gap:6px;cursor:pointer;min-height:30px;padding:3px 7px;background:#f3f6fa;border-bottom:1px solid #e8edf3;color:#334155;font-weight:650}.gd-page-tree-icon{color:#71839b}.gd-page-tree-count{margin-left:auto;color:#98a2b1;font-size:10px;font-weight:400}.gd-page-node{margin-bottom:4px}.gd-page-children{margin-left:18px;padding-left:7px;border-left:1px solid #e3e8ef}.gd-page-row .gd-layer-twist{flex:0 0 18px;width:18px;border:0;background:transparent;color:#718096;cursor:pointer}
        .tree{flex:1;min-height:0;overflow:auto;overflow-x:hidden;padding:3px 7px 8px;background:#fff;border:0;scrollbar-width:none;-ms-overflow-style:none}
        .tree::-webkit-scrollbar{display:none;width:0;height:0}
        .gd-layer-node{min-width:0;width:100%;position:relative}
        .gd-layer-row{display:flex;align-items:center;min-height:29px;width:100%;min-width:0;padding:2px 5px 2px 4px;border-radius:4px;cursor:default;user-select:none;color:#3d4652;white-space:nowrap;gap:3px;position:relative}
        .gd-layer-row:hover{background:#f2f5f8}
        .gd-layer-row.is-selected{background:#e7f0ff;color:#1769cf}
        .gd-layer-twist{flex:0 0 18px;width:18px;height:22px;display:inline-flex;align-items:center;justify-content:center;color:#929ba8;font-size:12px}
        .gd-layer-icon{flex:0 0 18px;width:18px;text-align:center;color:#8290a2;font:16px/1 "GrootComponents",sans-serif}
        .gd-layer-name{display:block;flex:0 0 auto;min-width:0;max-width:320px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px}
        .gd-layer-slot{margin-left:17px;padding-left:7px;border-left:1px dashed #cbd3df;min-width:0;width:auto}
        .gd-layer-slot-name{height:22px;display:flex;align-items:center;color:#a0a8b3;font-size:10px;letter-spacing:.02em;white-space:nowrap}
        .gd-layer-children{min-width:0}
        .gd-layer-children[hidden]{display:none!important}
        button.gd-layer-twist{border:0;padding:0;background:transparent;box-shadow:none;font:12px/1 system-ui;color:#929ba8;border-radius:3px}
        button.gd-layer-twist:hover:not(:disabled){background:#e4e9f0;border:0}
        button.gd-layer-twist.is-empty{visibility:hidden;pointer-events:none}
        .gd-layer-icon{font-style:normal!important;font-weight:normal!important}

        .foot{flex:none;display:flex;align-items:center;gap:7px;padding:9px 11px;background:#fff;flex-wrap:wrap}
        button{height:30px;padding:0 11px;border:1px solid #dce2ea;border-radius:5px;background:#fff;color:#536172;font:12px system-ui;cursor:pointer}
        button:hover:not(:disabled){background:#f5f8fc;border-color:#c8d5e5}
        button:disabled{opacity:.4;cursor:default}
        .spacer{flex:1}
        .primary{background:#2878d0;color:#fff;border-color:#2878d0}
        .primary:hover:not(:disabled){background:#216bbd;border-color:#216bbd;color:#fff}
        .danger{color:#b54747;border-color:#ebcaca;background:#fff}
        .danger:hover:not(:disabled){background:#fff5f5;border-color:#e3aaaa}
      </style>
      <div class="panel">
        <div class="panel-head">
          <span class="panel-title">批量导入</span>
          <span class="panel-version">v${VERSION}</span>
          <span class="head-spacer"></span>
          <span class="dataset-count" id="datasetCount">0 个候选集</span>
        </div>
        <div class="upload">
          <div class="drop" id="drop">拖入 JSON、切图文件或文件夹 · 点击选择文件</div>
          <button id="chooseFolder" type="button">选择文件夹</button>
          <input id="files" type="file" multiple accept=".json,.png,.jpg,.jpeg,.webp,.gif,.bmp,.pag,.svga,.mp4,.webm">
          <input id="folder" type="file" multiple webkitdirectory>
          <div class="dataset-bar">
            <select class="dataset-select" id="datasetSelect" aria-label="选择候选集" disabled><option value="">暂无候选集</option></select>
            <button id="removeDataset" type="button" title="移除当前候选集" disabled>移除</button>
          </div>
          <div class="progress-wrap"><div class="progress-bar" id="uploadProgress"></div></div>
          <div class="status" id="uploadStatus">等待上传文件</div>
        </div>
        <div id="tree" class="tree" tabindex="0">暂无候选图层</div>
        <div class="foot">
          <button id="clearAll" type="button">清空候选集</button>
          <span class="spacer"></span>
          <button id="insertSelected" class="primary" type="button" disabled>插入所选</button>
          <button id="replaceProject" class="danger" type="button" disabled>覆盖项目</button>
        </div>
      </div>`;
    document.body.appendChild(host);
    if (document.fonts && typeof document.fonts.load === "function") document.fonts.load('16px "GrootComponents"').catch(()=>{});
    const $ = selector => shadow.querySelector(selector);
    const datasets = [];
    let activeDatasetId = null;
    let uploadQueue = Promise.resolve();
    let replacingProject = false;
    const selectedIds = new Set();
    const sharedUploadCache = new Map();
    const collapsedByDataset = new Map();

    function active() { return datasets.find(item => item.id === activeDatasetId) || null; }
    function canReplaceDataset(data) {
      if (replacingProject || !data || !data.uploadFinished || data.uploadFailed > 0 || !data.nativeSpec || !Array.isArray(data.nativeSpec.roots)) return false;
      const api = global.__GROOT_DESIGN_WORKBENCH__;
      if (!api || typeof api.isProjectPreview === "function" && api.isProjectPreview()) return false;
      const spec = data.nativeSpec, groups = spec.pageGroups || [];
      if (data.isProjectJson) return groups.length > 0 && groups.every(page => page.roots.length === 1 && spec.nodes.some(node => String(node.id) === String(page.roots[0]) && node.componentKey === "groot-div")) && typeof api.replaceProjectPages === "function" && typeof api.validateProjectReplacement === "function";
      const root = spec.nodes.find(node => String(node.id) === String(spec.roots[0]));
      return spec.roots.length === 1 && !!root && root.componentKey === "groot-div" && typeof api.replaceCurrentRootContents === "function" && typeof api.validateReplacement === "function";
    }
    function renderDatasetOptions() {
      const select = $("#datasetSelect");
      select.innerHTML = "";
      datasets.forEach((item, index) => {
        const option = document.createElement("option");
        option.value = item.id;
        option.textContent = (index + 1) + ". " + item.name + (item.uploadStatus === "uploading" ? " · 上传中" : (item.uploadFinished ? " · 就绪" : " · 待处理"));
        select.appendChild(option);
      });
      select.disabled = datasets.length === 0;
      if (activeDatasetId) select.value = activeDatasetId;
      $("#datasetCount").textContent = datasets.length + " 个候选集";
      $("#removeDataset").disabled = replacingProject || !activeDatasetId;
      select.disabled = replacingProject || datasets.length === 0;
    }
    function updateActions() {
      const data = active();
      const ready = !replacingProject && !!data && data.uploadFinished && !!data.nativeSpec;
      $("#insertSelected").disabled = !ready || selectedIds.size === 0;
      $("#replaceProject").disabled = !canReplaceDataset(data);
      $("#clearAll").disabled = replacingProject;
      renderDatasetOptions();
    }
    function renderDataset(preserveSelection) {
      hideCandidateImagePreview();
      const data = active();
      $("#tree").innerHTML = "";
      if (!preserveSelection) selectedIds.clear();
      if (!data) {
        $("#tree").textContent = "暂无候选图层";
        $("#uploadStatus").textContent = "等待上传文件";
        $("#uploadProgress").style.width = "0%";
        updateActions();
        return;
      }
      if (!collapsedByDataset.has(data.id)) collapsedByDataset.set(data.id,new Set());
      renderAbstract(data.nativeSpec, $("#tree"), selectedIds, () => updateActions(), collapsedByDataset.get(data.id));
      $("#uploadStatus").textContent = data.uploadStatus === "uploading" ? "资源上传中…" : (data.uploadStatus === "finished" ? ("上传完成 · " + data.uploadSuccess + " 成功" + (data.uploadFailed ? " · " + data.uploadFailed + " 失败" : "")) : "数据解析完成，等待资源上传");
      updateActions();
    }
    function uniqueDatasetName(name) {
      const base = String(name || "候选集");
      const used = datasets.filter(item => item.name === base).length;
      return used ? base + " (" + (used + 1) + ")" : base;
    }
    function addFiles(list) {
      if (replacingProject || !list || !list.length) return Promise.resolve();
      const normalized=normalizeImportFiles(list);
      const zipCount=normalized.filter(item=>/\.zip$/i.test(item.name)).length;
      const files=normalized.filter(item=>! /\.zip$/i.test(item.name));
      if(!files.length){
        $("#uploadStatus").textContent=zipCount?"暂不支持 ZIP，请先解压并选择文件夹。":"根目录没有可导入文件，子文件夹暂不读取。";
        return Promise.resolve();
      }
      const run = async function () {
        const jsonFiles = files.filter(item => /\.json$/i.test(item.name));
        const targets = jsonFiles.length ? jsonFiles : [null];
        const skippedFiles = [];
        for (let i = 0; i < targets.length; i++) {
          const jsonFile = targets[i];
          $("#uploadStatus").textContent = jsonFile ? "正在解析 " + jsonFile.name + "…" : "正在解析候选数据…";
          try {
            const result = await processFiles(files, jsonFile || undefined);
            const sourceName = jsonFile ? jsonFile.name.replace(/\.json$/i, "") : (importFolderName(files)||"切图导入");
            const data = {
              id: "dataset_" + Date.now() + "_" + Math.floor(Math.random() * 100000),
              name: uniqueDatasetName(sourceName), files,
              abstractData: result.abstractData, nativeSpec: result.nativeSpec,
              originalPageInfo: result.originalPageInfo, isProjectJson: result.isProjectJson, activePagePath: (result.nativeSpec.pageGroups && result.nativeSpec.pageGroups[0] && result.nativeSpec.pageGroups[0].path) || "/home", uploadStatus: "pending",
              uploadSuccess: 0, uploadFailed: 0, resources: []
            };
            datasets.push(data);
            activeDatasetId = data.id;
            renderDataset();
            await uploadDataset(data, sharedUploadCache);
          } catch (error) {
            const label = jsonFile ? jsonFile.relativePath : (files[0] && files[0].relativePath) || "候选文件";
            skippedFiles.push({ file: label, error: error.message || String(error) });
            $("#uploadStatus").textContent = "已跳过错误文件：" + label;
            console.error("[GrootCutImport] 已跳过错误文件，继续处理后续文件：" + label, error);
          }
        }
        renderDatasetOptions();
        if(zipCount)$("#uploadStatus").textContent+=" · 已跳过 "+zipCount+" 个 ZIP（暂不支持，请先解压）";
        if (skippedFiles.length) {
          const summary = skippedFiles.map(item => item.file + "：" + item.error).join("\n");
          $("#uploadStatus").textContent = "处理完成 · 成功候选集 " + (targets.length - skippedFiles.length) + " · 跳过 " + skippedFiles.length + " 个错误文件";
          console.warn("[GrootCutImport] 文件级错误汇总：\n" + summary);
        }
      };
      uploadQueue = uploadQueue.then(run, run);
      return uploadQueue;
    }
    async function uploadDataset(data, uploadCache) {
      const candidates = data.files.filter(item => /\.(png|jpe?g|webp|gif|bmp|svg|pag|svga|mp4|webm|mov)$/i.test(item.name));
      data.uploadStatus = "uploading";
      if (activeDatasetId === data.id) renderDatasetOptions();
      const map = new Map();
      let completed = 0;
      if (activeDatasetId === data.id) $("#uploadProgress").style.width = "0%";
      for (const item of candidates) {
        const clean = item.relativePath.replace(/^\.\//, "").replace(/^\.\.\//, "");
        const cacheKey = clean + "|" + String(item.file.size || 0) + "|" + String(item.file.lastModified || 0);
        if (!uploadCache.has(cacheKey)) uploadCache.set(cacheKey, uploadImage(item.file).catch(error => ({ success:false, url:"", width:0, height:0, error:error && error.message || String(error) })));
        let result;
        try { result = await uploadCache.get(cacheKey); }
        catch (error) { result = { success:false, url:"", width:0, height:0, error:error && error.message || String(error) }; }
        map.set(clean, result);
        data.resources.push({ fileName: clean, success: !!result.success, url: result.url || "", width: result.width || 0, height: result.height || 0, error: result.error || "" });
        if (result.success) data.uploadSuccess++; else data.uploadFailed++;
        completed++;
        const percent = candidates.length ? Math.round(completed / candidates.length * 100) : 100;
        if (activeDatasetId === data.id) {
          $("#uploadProgress").style.width = percent + "%";
          $("#uploadStatus").textContent = "上传中 " + percent + "% · 成功 " + data.uploadSuccess + " · 失败 " + data.uploadFailed;
        }
      }
      const dimensions = [];
      data.abstractData.nodes.forEach(node => {
        node.params.forEach(change => { change.value = replaceResourceValues(change.value, map, dimensions, change.path, node.id); });
        if (node.nativeRecord) node.nativeRecord = replaceResourceValues(node.nativeRecord, map, dimensions, ["nativeRecord"], node.id);
      });
      applyUploadedResourceDimensions(data.abstractData, dimensions);
      data.nativeSpec = buildNativeSpec(data.abstractData);
      const uploadedUrls=new Set(data.resources.filter(item=>item.success&&item.url).map(item=>item.url));
      data.nativeSpec.nodes.forEach(node=>{node.previewImageUrl=candidateImageUrl(node,uploadedUrls,!!data.isProjectJson);});
      data.resourceDimensions = dimensions;
      data.uploadStatus = "finished";
      data.uploadFinished = true;
      if (activeDatasetId === data.id) {
        renderDataset();
        const statusText = data.uploadFailed ? "上传完成 · 成功 " + data.uploadSuccess + " · 失败 " + data.uploadFailed : "上传完成 · " + data.uploadSuccess + " 个资源";
        $("#uploadStatus").textContent = statusText;
        setTimeout(() => { if (activeDatasetId === data.id) $("#uploadProgress").style.width = "0%"; }, 1800);
      } else {
        renderDatasetOptions();
      }
    }

    function selectedSpec() {
      const data = active();
      if (!data || !data.nativeSpec) return null;
      if (!selectedIds.size) return null;
      return selectedSubtreeSpec(data.nativeSpec, selectedIds);
    }
    /* 候选树只读但可复制：仅把选中的子树快照交给书签，供实际图层树粘贴。 */
    async function copySelected() {
      const data = active();
      if (replacingProject || !data || !data.uploadFinished || !selectedIds.size) return false;
      const spec = selectedSpec();
      if (!spec || !spec.nodes.length || !spec.roots.length) return false;
      const workbench = getWorkbench();
      if (typeof workbench.setCandidateLayerClipboard !== "function") throw new Error("当前书签脚本未提供候选树复制接口，请更新到 v0.6.1-alpha.11。");
      const result = await workbench.setCandidateLayerClipboard(spec);
      $("#uploadStatus").textContent = "已复制 " + result.nodeCount + " 个节点 · 请到实际图层树粘贴";
      return true;
    }
    function insertSelected() {
      const data = active();
      if (replacingProject || !data || !data.uploadFinished || !selectedIds.size) return;
      const spec = selectedSpec();
      if (!spec || !spec.nodes.length) return;
      const workbench = getWorkbench();
      if (typeof workbench.insertLayerTree !== "function") throw new Error("当前书签脚本未提供抽象树插入接口。");
      const result = workbench.insertLayerTree(spec, {});
      if (typeof workbench.refresh === "function") workbench.refresh();
      $("#uploadStatus").textContent = "已插入 " + result.roots.length + " 个根组件";
    }
    async function replaceProject() {
      const data = active();
      if (!canReplaceDataset(data)) throw new Error("覆盖要求候选集上传完成且无失败、每个页面包含唯一 groot-div 根容器，并已加载匹配的书签脚本。");
      if (data.abstractData && data.abstractData.nodes.some(node => (node.diagnostics || []).length)) throw new Error("候选组件存在父子关系诊断异常，禁止覆盖。");
      const api = getWorkbench();
      const wholeProject = !!data.isProjectJson;
      const plan = wholeProject ? api.validateProjectReplacement(data.nativeSpec) : api.validateReplacement(data.nativeSpec);
      if (typeof api.saveProjectVersion !== "function") throw new Error("当前书签脚本缺少工程版本历史功能，请更新。");
      const message = wholeProject
        ? "确定用候选集「" + data.name + "」覆盖整个工程？\n将保留来源 " + plan.paths.length + " 个页面的路径及页面配置：" + plan.paths.join("、") +
          (plan.removedPaths.length ? "\n目标工程中将移除的页面：" + plan.removedPaths.join("、") : "") +
          "\n共 " + plan.nodeCount + " 个组件。先保存完整工程历史，全部成功才完成覆盖；失败将恢复原工程。"
        : "确定用候选集「" + data.name + "」覆盖当前页面 " + plan.page + " 吗？\n将先保存完整工程历史版本，确认保存成功后才替换 " + plan.nodeCount + " 个候选组件。";
      if (!global.confirm(message)) return false;
      replacingProject = true;
      updateActions();
      try {
        const result = await instantiateIntoEditor(data.nativeSpec, {
          mode: wholeProject ? "replace-project-pages" : "replace-current-root",
          onProgress: stage => { $("#uploadStatus").textContent = stage === "saving-history" ? "正在缓存全部页面的工程历史版本…" : "历史版本保存成功，正在替换项目…"; }
        });
        $("#uploadStatus").textContent = "覆盖完成 · " + (wholeProject ? result.pageCount + " 个页面 · " : "") + "历史版本 " + result.historyVersionId + " · " + result.roots.length + " 个根组件，移除 " + result.removedCount + " 个旧组件";
        return true;
      } finally {
        replacingProject = false;
        updateActions();
      }
    }
    shadow.addEventListener("gd-page-select", event => { const data=active(); if(data) data.activePagePath=event.detail.path; });
    shadow.addEventListener("keydown", event => {
      const target = event.target;
      const editing = target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      const key = String(event.key || "").toLowerCase();
      if (key === "enter" && !event.isComposing && !event.repeat && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && !editing && selectedIds.size===1 && !(target&&target.closest&&target.closest("button"))) {
        const data=active(),id=String(Array.from(selectedIds)[0]);
        const collapsed=data&&collapsedByDataset.get(data.id);
        if(collapsed&&collapsed.has(id)){
          const row=Array.from(shadow.querySelectorAll(".gd-layer-row")).find(item=>item.dataset.nodeId===id);
          const twist=row&&row.querySelector(".gd-layer-twist");
          if(twist&&!twist.disabled){event.preventDefault();event.stopImmediatePropagation();twist.click();row.focus({preventScroll:true});}
        }
      } else if (event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && key === "l" && !editing) {
        event.preventDefault(); event.stopImmediatePropagation();
        if (event.repeat) return;
        const data = active(); if (!data || !data.nativeSpec) return;
        if (!collapsedByDataset.has(data.id)) collapsedByDataset.set(data.id,new Set());
        const collapsed = collapsedByDataset.get(data.id), nodes = data.nativeSpec.nodes;
        const children = new Map();
        nodes.forEach(node => {if (node.parentId != null){const pid=String(node.parentId);if(!children.has(pid))children.set(pid,[]);children.get(pid).push(String(node.id));}});
        const visited = new Set();
        function fold(id){if(visited.has(id))return;visited.add(id);const kids=children.get(id)||[];if(kids.length)collapsed.add(id);kids.forEach(fold);}
        (selectedIds.size?Array.from(selectedIds):nodes.map(node=>String(node.id))).forEach(fold);
        renderDataset(true);
        $("#tree").focus({ preventScroll: true });
      } else if ((event.ctrlKey || event.metaKey) && !event.altKey && key === "v" && !editing) {
        /* 候选树不接受任何粘贴，连 Ctrl+Shift+V 也不能落入实际图层树。 */
        event.preventDefault(); event.stopImmediatePropagation();
      } else if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && key === "c" && !editing) {
        event.preventDefault(); event.stopImmediatePropagation();
        if (!event.repeat) copySelected().catch(error => { $("#uploadStatus").textContent = "复制失败：" + (error.message || String(error)); console.error(error); });
      } else if ((event.ctrlKey || event.metaKey) && key === "a" && !editing) {
        const data = active(); if (!data || !data.uploadFinished) return;
        event.preventDefault(); data.nativeSpec.nodes.forEach(node => selectedIds.add(String(node.id)));
        paintCandidateSelection(); updateActions();
      } else if (event.key === "Escape" && !editing) {
        selectedIds.clear(); paintCandidateSelection(); updateActions();
      }
    });
    function paintCandidateSelection() {
      shadow.querySelectorAll(".gd-layer-row").forEach(el => el.classList.toggle("is-selected", selectedIds.has(el.dataset.nodeId)));
    }
    $("#chooseFolder").addEventListener("click", () => $("#folder").click());
    $("#drop").addEventListener("click", () => $("#files").click());
    $("#files").addEventListener("change", event => { addFiles(event.target.files); event.target.value = ""; });
    $("#folder").addEventListener("change", event => { addFiles(event.target.files); event.target.value = ""; });
    $("#datasetSelect").addEventListener("change", event => { activeDatasetId = event.target.value || null; renderDataset(); $("#tree").focus(); });
    $("#removeDataset").addEventListener("click", () => {
      const index = datasets.findIndex(item => item.id === activeDatasetId);
      if (index < 0) return;
      collapsedByDataset.delete(datasets[index].id);
      datasets.splice(index, 1);
      activeDatasetId = datasets.length ? datasets[Math.max(0, index - 1)].id : null;
      renderDataset();
    });
    $("#drop").addEventListener("dragover", event => { event.preventDefault(); $("#drop").classList.add("over"); });
    $("#drop").addEventListener("dragleave", () => $("#drop").classList.remove("over"));
    $("#drop").addEventListener("drop", event => {
      event.preventDefault(); $("#drop").classList.remove("over");
      $("#uploadStatus").textContent="正在读取文件夹…";
      collectDroppedFiles(event.dataTransfer).then(addFiles).catch(error=>{
        $("#uploadStatus").textContent="读取失败："+(error.message||String(error));console.error("[GrootCutImport] 文件夹读取失败",error);
      });
    });
    $("#insertSelected").addEventListener("click", () => { try { insertSelected(); } catch (error) { $("#uploadStatus").textContent = "插入失败：" + (error.message || String(error)); console.error(error); } });
    $("#replaceProject").addEventListener("click", () => { replaceProject().catch(error => { $("#uploadStatus").textContent = "覆盖失败：" + (error.message || String(error)); console.error(error); }); });
    $("#clearAll").addEventListener("click", () => {
      if (replacingProject) return;
      if (datasets.length && !global.confirm("确定清空全部候选集吗？此操作不会修改当前项目。")) return;
      datasets.splice(0, datasets.length); activeDatasetId = null; selectedIds.clear(); collapsedByDataset.clear();
      $("#tree").textContent = "暂无候选图层";
      $("#uploadStatus").textContent = "等待上传文件"; $("#uploadProgress").style.width = "0%";
      updateActions();
    });
    return host;
  }

  const cutImportModule = {
    moduleVersion: VERSION,
    moduleUrl: MODULE_URL,
    version: VERSION,
    presets: COMPONENT_PRESETS,
    open,
    toggle: open,
    buildAbstractData,
    buildNativeSpec,
    processFiles,
    instantiateIntoEditor,
    dispose() {
      hideCandidateImagePreview();
      if (outsidePointerHandler) document.removeEventListener("pointerdown", outsidePointerHandler, true);
      outsidePointerHandler = null;
      const host = document.getElementById(PANEL_ID);
      if (host) host.remove();
      if (global.GrootCutImport === cutImportModule) delete global.GrootCutImport;
      if (global.GrootCutImportTest === cutImportModule) delete global.GrootCutImportTest;
      if (global.GrootModules && global.GrootModules.cutImport === cutImportModule) delete global.GrootModules.cutImport;
    }
  };

  global.GrootModules = global.GrootModules || {};
  global.GrootModules.cutImport = cutImportModule;
  global.GrootCutImport = cutImportModule;
  global.GrootCutImportTest = cutImportModule; /* 兼容旧书签调用 */
  console.info("[Groot Cut Import] v" + VERSION + " 批量导入模块已加载。");
})(window);

})();
