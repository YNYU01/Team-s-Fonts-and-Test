void(function () {
  'use strict';

  /* 唯一版本号入口：工作台、模块补丁、属性栏和控制台统一读取此值。 */
  var GROOT_SCRIPT_VERSION = '0.6.2-alpha.2';
var coreScriptUrl=document.currentScript&&document.currentScript.src||'';
window.__GROOT_CORE_CDN_BASE__ = /\/Groot_Bookmark_Core\.js(?:[?#].*)?$/.test(coreScriptUrl)?coreScriptUrl.replace(/Groot_Bookmark_Core\.js(?:[?#].*)?$/,''):'https://cdn.jsdelivr.net/gh/YNYU01/Team-s-Fonts-and-Test@bd35c607844bc856e8c8a82996e31b5600656c3e/groot/core/';



(function (global) {
  'use strict';

  var WORKBENCH_PATCH_VERSION = GROOT_SCRIPT_VERSION;
  var CDN_BASE = global.__GROOT_CORE_CDN_BASE__;

  /* 筛选图标直接复用现有 Groot_UI_Module.js 的 COMPONENT_ICON_MAP 字码。
     仅在书签脚本本地声明所需三项，不修改、不升级 CDN 模块。 */
  var LAYER_FILTER_ICON_CODES = {
    container: 0xE000,
    button: 0xE010,
    text: 0xE016
  };

  if (!CDN_BASE || !/@[0-9a-f]{40}\//i.test(CDN_BASE)) {
    var configError = '[Groot Design] 请在书签脚本最顶部填写完整的 40 位 GitHub Commit SHA。';
    console.error(configError);
    try { alert(configError); } catch (_) {}
    return;
  }

  var MODULES = [
    {key:'componentPresets',label:'设计模式预设模块',url:CDN_BASE+'Groot_Component_Presets_Module.js',validate:function(factory){var b=factory.builtins;return !!(b&&b.imgcar&&b.imgcar.item&&typeof b.imgcar.item==='object');},getModule:function(){return global.GrootModules&&global.GrootModules.componentPresets;}},
    {
      key: 'ui',
      label: 'UI 修改模块',
      url: CDN_BASE + 'Groot_UI_Module.js',
      getModule: function () {
        return global.GrootModules && global.GrootModules.ui;
      }
    },
    {
      key: 'viewport',
      label: '画布模块',
      url: CDN_BASE + 'Groot_Viewport_Module.js',
      getModule: function () {
        return global.GrootModules && global.GrootModules.viewport;
      }
    },
    {
      key: 'layerInstantiator',
      label: '原生图层实例化模块',
      url: CDN_BASE + 'Groot_Layer_Instantiator_Module.js',
      getModule: function () {
        return global.GrootModules && global.GrootModules.layerInstantiator;
      }
    }
  ];

  function isReady(item) {
    var module = item.getModule();
    return typeof module === 'function' &&
      module.moduleUrl === item.url &&
      (!item.validate || item.validate(module));
  }

  function hasModuleMethods(value,methods){return !!value&&methods.every(function(name){return typeof value[name]==='function';});}
  function isCutImportReady(module){return hasModuleMethods(module,['open'])&&module.moduleUrl===CDN_BASE+'Groot_Cut_Import_Module.js';}

  function loadModule(item) {
    if (isReady(item)) return Promise.resolve(item.getModule());

    var states = global.__GROOT_CORE_MODULE_LOADS__ ||
      (global.__GROOT_CORE_MODULE_LOADS__ = Object.create(null));
    var previous = states[item.key];
    if (previous && previous.url === item.url && previous.promise) {
      return previous.promise;
    }

    var state = { url: item.url, promise: null };
    state.promise = new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      var timer = setTimeout(function () {
        script.onload = script.onerror = null;
        reject(new Error('[Groot Design] ' + item.label + '加载超时：' + item.url));
      }, 20000);

      script.async = true;
      script.src = item.url;
      script.onload = function () {
        clearTimeout(timer);
        if (isReady(item)) resolve(item.getModule());
        else reject(new Error('[Groot Design] ' + item.label + '已下载，但模块注册或 Commit 地址校验失败。'));
      };
      script.onerror = function () {
        clearTimeout(timer);
        reject(new Error('[Groot Design] ' + item.label + '加载失败，请检查 groot/core 路径、Commit SHA 和 CSP。'));
      };
      (document.head || document.documentElement).appendChild(script);
    }).catch(function (error) {
      state.promise = null;
      throw error;
    });

    states[item.key] = state;
    return state.promise;
  }

  var cutImportPromise = null;
  function loadCutImportModule(){
    var url=CDN_BASE+'Groot_Cut_Import_Module.js';
    var ready=global.GrootModules && global.GrootModules.cutImport;
    if(isCutImportReady(ready))return Promise.resolve(ready);
    if(cutImportPromise)return cutImportPromise;
    cutImportPromise=new Promise(function(resolve,reject){
      var script=document.createElement('script'),timer=setTimeout(function(){script.onload=script.onerror=null;script.remove();reject(Error('批量导入模块加载超时。'));},20000);
      script.async=true;script.src=url;
      script.onload=function(){clearTimeout(timer);var module=global.GrootModules&&global.GrootModules.cutImport;if(isCutImportReady(module))resolve(module);else reject(Error('批量导入模块接口缺失或 Commit 地址不匹配。'));};
      script.onerror=function(){clearTimeout(timer);script.remove();reject(Error('批量导入模块尚未发布至当前 CDN Commit。请上传 Groot_Cut_Import_Module.js 并更新书签 SHA，或先手动运行该模块。'));};
      (document.head||document.documentElement).appendChild(script);
    }).catch(function(error){cutImportPromise=null;throw error;});
    return cutImportPromise;
  }

  Promise.all(MODULES.map(loadModule)).then(function () {
    if (!MODULES.every(isReady)) {
      throw new Error('[Groot Design] UI / 画布 / 原生图层实例化模块版本检查失败，工作台未启动。');
    }
    (function () {
(function () {
  'use strict';

  var GLOBAL_KEY = '__GROOT_DESIGN_WORKBENCH__';
  var WORKBENCH_VERSION = GROOT_SCRIPT_VERSION;
  if (window[GLOBAL_KEY]) {
    var previousWorkbench = window[GLOBAL_KEY];
    if (previousWorkbench.version === WORKBENCH_VERSION) {
      console.warn('[Groot Design] v' + WORKBENCH_VERSION + ' 已初始化。退出请执行：window.' + GLOBAL_KEY + '.destroy()');
      return;
    }
    if (typeof previousWorkbench.destroy === 'function') {
      try { previousWorkbench.destroy(); }
      catch (upgradeError) {
        console.error('[Groot Design] 旧版工作台退出失败，已停止升级。', upgradeError);
        return;
      }
    } else {
      console.warn('[Groot Design] 检测到旧版工作台但无法自动退出，请先刷新页面。');
      return;
    }
  }

  var $ = function (selector, root) {
    return (root || document).querySelector(selector);
  };
  var $$ = function (selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  };
  var saveAttr = function (el) {
    return el ? el.getAttribute('style') : null;
  };
  var restoreAttr = function (el, value) {
    if (!el) return;
    if (value === null) el.removeAttribute('style');
    else el.setAttribute('style', value);
  };
  var safeText = function (value) {
    if (value === null || value === undefined || value === '') return '—';
    if (typeof value === 'object') {
      try { return JSON.stringify(value); } catch (_) { return '[复杂对象]'; }
    }
    return String(value);
  };

  var root = $('#groot-editor-vue');
  var leftHost = $('.bJuxgt > .iiKXCl', root || document);
  var leftNative = $('.eukFdk', leftHost || document);
  var mainTool = $('.iHEnaU > .mainTool', root || document);
  var nativeToggle = $('.mainTool > button.layout-toggle, .mainTool .property-column > button.layout-toggle', mainTool || document);
  var nativeProperty = $('.property-column', mainTool || document);
  var nativeStructure = $('.structure-shell', mainTool || document);
  var resizeHandle = $('.resize-handle', mainTool || document);
  var center = $('.iqTTwr', root || document);
  var preview = $('.iOoJCg', center || document);
  var iframe = $('#groot-viewport', preview || document);
  var guide = $('.guide', preview || document);

  var missing = [];
  if (!root) missing.push('#groot-editor-vue');
  if (!leftHost) missing.push('.bJuxgt > .iiKXCl');
  if (!leftNative) missing.push('.iiKXCl > .eukFdk');
  if (!mainTool) missing.push('.iHEnaU > .mainTool');
  if (!nativeProperty) missing.push('.property-column');
  if (!nativeStructure) missing.push('.structure-shell');
  if (!center) missing.push('.iqTTwr');
  if (!preview) missing.push('.iOoJCg');
  if (!iframe) missing.push('#groot-viewport');
  if (missing.length) {
    console.error('[Groot Design] 初始化中止，缺少节点：', missing);
    return;
  }

  function findStore() {
    var candidates = [];
    var seen = new Set();

    function addVm(vm) {
      var current = vm;
      while (current && !seen.has(current)) {
        seen.add(current);
        candidates.push(current);
        current = current.$parent;
      }
    }

    for (var el = root; el; el = el.parentElement) {
      if (el.__vue__) addVm(el.__vue__);
    }
    $$('#groot-editor-vue *').forEach(function (el) {
      if (el.__vue__) addVm(el.__vue__);
    });
    if (!candidates.length) {
      $$('body *').forEach(function (el) {
        if (el.__vue__) addVm(el.__vue__);
      });
    }

    function pickStore() {
      for (var i = 0; i < candidates.length; i++) {
        var vm = candidates[i];
        var candidateStore = vm.$store || (vm.$root && vm.$root.$store);
        if (candidateStore && candidateStore.state && candidateStore.state.viewport &&
            typeof candidateStore.commit === 'function' &&
            candidateStore.state.viewport.instanceSetting) {
          return candidateStore;
        }
      }
      return null;
    }

    var found = pickStore();
    if (found) return found;

    $$('body *').forEach(function (el) {
      if (el.__vue__) addVm(el.__vue__);
    });
    return pickStore();
  }

  var store = findStore();
  if (!store) {
    console.error('[Groot Design] 找到了编辑器 DOM，但没有找到 Vuex Store。未修改页面。');
    return;
  }

  var vp = store.state.viewport;
  var original = {
    leftHostStyle: saveAttr(leftHost),
    leftHostParentStyle: saveAttr(leftHost.parentElement),
    leftNativeStyle: saveAttr(leftNative),
    mainToolStyle: saveAttr(mainTool),
    toggleStyle: saveAttr(nativeToggle),
    propertyStyle: saveAttr(nativeProperty),
    structureStyle: saveAttr(nativeStructure),
    centerStyle: saveAttr(center),
    guideStyle: saveAttr(guide),
    previewStyle: saveAttr(preview),
    guideVisibility: guide ? guide.style.visibility : '',
    resizeStyle: saveAttr(resizeHandle)
  };

  var api = {
    version: WORKBENCH_VERSION,
    active: false,
    store: store,
    root: root,
    selectedKey: null,
    hoveredKey: null,
    drawerOpen: false,
    cleanupFns: [],
    nativeStyle: null,
    frameDocument: null,
    frameClickHandler: null,
    unsubscribe: null,
    renderTimer: null,
    pageHeight: 138,
    highlightReady: false,
    draggedLayer: null,
    bboxDrag: null,
    componentNameMap: new Map(),
    frameScrollHandler: null,
    frameStyle: null
  };
  window[GLOBAL_KEY] = api;

  /* 命名解析由独立导入脚本负责；工作台不加载、不校验命名解析 CDN 模块。*/
  api.namingParser = window.GrootNamingParser || null;
  api.parseCutFiles = function (files) {
    if (!api.namingParser) return Promise.reject(new Error('命名解析器未加载'));
    return api.namingParser.parseFiles(files);
  };
  api.lastCutParseResult = null;
  api.lastImportCandidate = null;
  /* 将命名解析结果转换为与原生实例无关的候选树；此阶段只描述结构，不创建组件。 */
  api.buildImportCandidateTree = function (parseResult) {
    var files = parseResult && Array.isArray(parseResult.files) ? parseResult.files : [];
    var nodes = files.map(function (item, index) {
      var fileName = String(item.fileName || item.name || ('asset-' + index));
      var identity = String(item.identity || item.containerName || fileName).trim();
      return {
        id: 'candidate:' + index + ':' + fileName,
        sourceIndex: index,
        fileName: fileName,
        fileNames: item.fileNames || [fileName],
        type: item.type || 'unknown',
        marker: item.marker || '',
        identity: identity,
        componentKey: null,
        parentId: null,
        requestedParent: item.requestedParent || item.parent || null,
        parentKey: String(item.parentKey || ''),
        parentResolved: item.parentResolved !== false,
        parentPrefix: String(item.parentPrefix || ''),
        containerName: String(item.containerName || ''),
        resourceType: item.resourceType || '',
        isContainer: item.isContainer === true || item.isContainer === 1 || item.isContainer === 'true',
        order: Number.isFinite(Number(item.order)) ? Number(item.order) : index,
        slotName: item.slotName || null,
        isFloating: !!item.isFloating,
        isEmptyComponent: !!item.isEmptyComponent,
        rich: item.rich || null,
        textContent: item.textContent == null ? null : item.textContent,
        textProps: item.textProps || null,
        params: item.params || {},
        tab: item.tab || null,
        pagPairState: item.pagPairState || '',
        entryPagFileName: item.entryPagFileName || '',
        loopPagFileName: item.loopPagFileName || '',
        warnings: Array.isArray(item.warnings) ? item.warnings.slice() : [],
        errors: Array.isArray(item.errors) ? item.errors.slice() : [],
        children: []
      };
    });

    var byIdentity = new Map();
    var containersByGroup = new Map();
    function norm(value) { return String(value || '').trim().toLocaleLowerCase(); }
    function groupKey(node) { return norm(node.type) + '|' + String(node.order); }

    nodes.forEach(function (node) {
      [node.identity, node.fileName, node.fileName.replace(/\.[^.]+$/, '')].forEach(function (key) {
        var normalized = norm(key);
        if (normalized && !byIdentity.has(normalized)) byIdentity.set(normalized, node);
      });
      if (node.isContainer) {
        var group = groupKey(node);
        if (!containersByGroup.has(group)) containersByGroup.set(group, []);
        containersByGroup.get(group).push(node);
      }
    });

    var roots = [];
    nodes.forEach(function (node) {
      var parent = null;
      var parentRef = norm(node.parentKey);
      if (parentRef && parentRef !== 'root') parent = byIdentity.get(parentRef) || null;
      if (!parent && node.requestedParent && node.requestedParent.type !== 'root') {
        var requestedName = norm(node.requestedParent.name || node.requestedParent.key || '');
        parent = requestedName ? byIdentity.get(requestedName) || null : null;
      }

      /* 显式父级信息优先；没有显式父级时，按命名解析器提供的类型、序号和容器标记恢复同组层级。 */
      if (!parent && !parentRef && (!node.requestedParent || node.requestedParent.type === 'root') && !node.isContainer) {
        var matches = containersByGroup.get(groupKey(node)) || [];
        if (matches.length === 1 && matches[0] !== node) parent = matches[0];
        else if (matches.length > 1) {
          node.parentResolved = false;
          node.warnings.push('存在多个相同类型和序号的容器，无法唯一确定父级。');
        }
      }

      if (parent && parent !== node) {
        node.parentId = parent.id;
        node.parentResolved = true;
        parent.children.push(node);
      } else {
        node.parentId = null;
        if (parentRef && parentRef !== 'root' && !parent) node.parentResolved = false;
        roots.push(node);
      }
    });

    function sortTree(list, seen) {
      list.sort(function (a, b) { return a.order - b.order || a.sourceIndex - b.sourceIndex; });
      list.forEach(function (node) {
        if (seen.has(node.id)) { node.children = []; return; }
        seen.add(node.id);
        sortTree(node.children, seen);
      });
    }
    sortTree(roots, new Set());
    return {
      schema: 'groot.import-candidate-tree',
      version: 2,
      source: 'named-assets',
      nodes: nodes,
      roots: roots,
      stats: {
        total: nodes.length,
        roots: roots.length,
        unresolvedParents: nodes.filter(function (node) { return !node.parentResolved; }).length,
        containers: nodes.filter(function (node) { return node.isContainer; }).length,
        emptyComponents: nodes.filter(function (node) { return node.isEmptyComponent; }).length
      },
      errors: parseResult && parseResult.errors ? parseResult.errors.slice() : [],
      warnings: parseResult && parseResult.warnings ? parseResult.warnings.slice() : []
    };
  };
  api.importCutFiles = async function (files, source) {
    if (!api.namingParser) throw new Error('命名解析器未加载');
    var list = Array.prototype.slice.call(files || []).filter(function (file) { return file && file.name; });
    if (!list.length) return null;
    var result = await api.parseCutFiles(list);
    api.lastCutParseResult = result;
    api.lastImportCandidate = api.buildImportCandidateTree(result);
    /* 保留命名解析器原始 files 数组，同时把真正建立父子关系的候选树附加到返回结果，避免调用方只看到扁平解析数据。 */
    result.candidateTree = api.lastImportCandidate;
    var rows = result.files.map(function (item) {
      return {
        fileName: item.fileName,
        fileNames: item.fileNames || [item.fileName],
        type: item.type,
        identity: item.identity,
        containerName: item.containerName,
        parentPrefix: item.parentPrefix || '',
        rich: item.rich || null,
        textContent: item.textContent == null ? null : item.textContent,
        textProps: item.textProps || null,
        parent: item.parent || null,
        requestedParent: item.requestedParent || null,
        parentKey: item.parentKey || '',
        parentResolved: item.parentResolved,
        order: item.order,
        position: item.position || '',
        isFloating: !!item.isFloating,
        pagPairState: item.pagPairState || '',
        entryPagFileName: item.entryPagFileName || '',
        loopPagFileName: item.loopPagFileName || '',
        state: item.state,
        resourceType: item.resourceType,
        isEmptyComponent: item.isEmptyComponent,
        params: item.params,
        tab: item.tab,
        txtConfig: item.txtConfig,
        sidecar: item.sidecar && item.sidecar.fileName || null,
        errors: item.errors,
        warnings: item.warnings
      };
    });
    console.groupCollapsed('[Groot Design] 切图命名解析完成 · ' + list.length + ' 个文件 · ' + (source || '文件选择'));
    console.log('统计：', result.stats);
    console.table(rows.map(function (item) {
      return {
        fileName: item.fileName,
        type: item.type,
        identity: item.identity,
        parent: item.parent ? item.parent.type + ':' + item.parent.name : '',
        rich: item.rich ? JSON.stringify(item.rich) : '',
        textContent: item.textContent == null ? '' : item.textContent,
        parentKey: item.parentKey,
        parentResolved: item.parentResolved,
        position: item.position,
        pagPair: item.pagPairState,
        entry: item.entryPagFileName,
        loop: item.loopPagFileName,
        order: item.order,
        empty: item.isEmptyComponent,
        sidecar: item.sidecar
      };
    }));
    console.log('原始命名解析结果（扁平文件记录）：', rows);
    console.log('候选组件树（已按容器、类型和序号建立父子关系）：', api.lastImportCandidate.roots);
    console.log('完整候选树数据：', api.lastImportCandidate);
    if (result.errors.length) console.warn('解析错误：', result.errors);
    if (result.warnings.length) console.warn('解析提示：', result.warnings);
    console.log('可在 window.' + GLOBAL_KEY + '.lastCutParseResult 查看原始结果。');
    console.groupEnd();
    return result;
  };

  function currentPage() {
    return vp.currentPage || '';
  }

  function getPagePaths() {
    var pages = vp.pages;
    var paths = [];
    if (pages instanceof Map) {
      paths = Array.from(pages.keys());
    } else if (Array.isArray(pages)) {
      paths = pages.map(function (item) {
        return typeof item === 'string' ? item : (item && (item.path || item.pagePath || item.value));
      }).filter(Boolean);
    } else if (pages && typeof pages === 'object') {
      paths = Object.keys(pages);
    }
    if (!paths.length && vp.instanceSetting && typeof vp.instanceSetting === 'object') {
      paths = Object.keys(vp.instanceSetting).filter(function (key) {
        return key.charAt(0) === '/';
      });
    }
    return paths;
  }

  function getCurrentRecords() {
    var source = vp.instanceSetting;
    var records = null;
    if (source && typeof source.get === 'function') {
      records = source.get(currentPage());
    } else if (source && typeof source === 'object') {
      records = source[currentPage()];
    }
    if (records instanceof Map) {
      var mapped = {};
      records.forEach(function (value, key) { mapped[key] = value; });
      return mapped;
    }
    return records && typeof records === 'object' ? records : {};
  }

  function getVueInstanceEntries() {
    var source = vp.vueInstances;
    var pageSource = source && (typeof source.get === 'function' ? source.get(currentPage()) : source[currentPage()]);
    if (pageSource) source = pageSource;
    if (source instanceof Map) return Array.from(source.entries());
    if (source && typeof source === 'object') return Object.keys(source).map(function (key) {
      return [key, source[key]];
    });
    return [];
  }

  var localSelectionClear=null,nativeSelectionRestoring=false;
  function nativeSelectedKey() {
    var getterValue;
    try { getterValue = store.getters && store.getters['viewport/currentEditInstanceKey']; }
    catch (_) {}
    if (typeof getterValue === 'string') return getterValue;
    if (typeof vp.currentEditInstanceKey === 'string') return vp.currentEditInstanceKey;
    if (vp.currentEditInstanceKey && typeof vp.currentEditInstanceKey === 'object') {
      var value = typeof vp.currentEditInstanceKey.get === 'function' ? vp.currentEditInstanceKey.get(currentPage()) : vp.currentEditInstanceKey[currentPage()];
      return typeof value === 'string' ? value : vp.currentEditInstanceKey.instanceKey || vp.currentEditInstanceKey.key || null;
    }
    return null;
  }

  function selectedKey(){
    var key=nativeSelectedKey();
    if(localSelectionClear&&api.active&&!historyPreview&&!previewBusy){
      if(localSelectionClear.page!==currentPage()||localSelectionClear.project!==activeProjectKey()||key&&key!==localSelectionClear.nativeKey)localSelectionClear=null;
      else return null;
    }
    return key;
  }

  function getSelectedRecord() {
    var key = selectedKey() || api.selectedKey;
    var records = getCurrentRecords();
    return key && records[key] ? { key: key, record: records[key] } : null;
  }


  function createPanel() {
    var left = document.createElement('div');
    left.id = 'gd-workbench-left';
    left.innerHTML =
      '<div class="gd-page-section">' +
        '<div class="gd-section-title"><span>页面</span><span class="gd-page-tools"><span class="gd-page-count"></span><button type="button" class="gd-page-add" title="使用原生功能添加页面" aria-label="添加页面">+</button></span></div>' +
        '<div class="gd-page-list"></div>' +
      '</div>' +
      '<div class="gd-page-splitter" title="拖动调整页面栏高度"></div>' +
      '<div class="gd-layer-section">' +
        '<div class="gd-section-title"><span>图层</span><span class="gd-layer-tools"><span class="gd-layer-count"></span><button type="button" class="gd-layer-import" title="打开批量导入面板" aria-label="打开批量导入面板"><span class="gd-layer-import-icon">＋</span></button></span></div>' +
        '<div class="gd-layer-filter-wrap"><button type="button" class="gd-layer-collapse-all" title="折叠所选图层及子图层；无选择时折叠全部（Alt + L）" aria-label="折叠图层 Alt + L"><svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M3 5h14M3 15h14M6 8l4 3 4-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button><input class="gd-layer-filter" type="search" placeholder="筛选图层…" autocomplete="off" aria-label="筛选图层"><span class="gd-layer-type-filters" role="group" aria-label="按组件类型筛选"><button type="button" class="gd-layer-type-filter" data-filter-type="container" title="筛选容器" aria-label="筛选容器"></button><button type="button" class="gd-layer-type-filter" data-filter-type="button" title="筛选按钮" aria-label="筛选按钮"></button><button type="button" class="gd-layer-type-filter" data-filter-type="text" title="筛选文本" aria-label="筛选文本"></button></span></div>' +
        '<div class="gd-layer-list"></div>' +
      '</div>';

    var right = document.createElement('div');
    right.id = 'gd-workbench-right';
    right.innerHTML =
      '<div class="gd-inspector-heading"><div class="gd-inspector-tabs" role="tablist" aria-label="属性栏">' +
        '<button id="gd-design-tab" type="button" role="tab" aria-selected="true" aria-controls="gd-design-content" data-inspector-tab="design">设计属性</button>' +
        '<button id="gd-history-tab" type="button" role="tab" aria-selected="false" aria-controls="gd-history-content" data-inspector-tab="history" tabindex="-1">历史记录</button>' +
      '</div><span class="gd-inspector-version">v' + GROOT_SCRIPT_VERSION + '</span></div>' +
      '<div class="gd-preview-notice" hidden><button type="button" class="gd-preview-return">返回当前版本</button></div>' +
      '<div id="gd-design-content" role="tabpanel" aria-labelledby="gd-design-tab" class="gd-inspector-body"><div class="gd-empty">选择一个图层，查看组件信息。</div></div>' +
      '<div id="gd-history-content" role="tabpanel" aria-labelledby="gd-history-tab" class="gd-history-workspace" hidden>' +
        '<section class="gd-version-section" aria-label="版本历史"><div class="gd-history-section-title"><span>版本历史</span><span class="gd-history-count"></span></div><div class="gd-history-panel"></div></section>' +
        '<div class="gd-history-splitter" role="separator" aria-label="调整版本历史与操作历史高度" aria-orientation="horizontal" tabindex="0"></div>' +
        '<section class="gd-operation-section" aria-label="操作历史"><div class="gd-history-section-title">操作历史</div><div class="gd-operation-body"><div class="gd-empty">暂未接入</div></div></section>' +
      '</div>';

    var drawer = document.createElement('div');
    drawer.id = 'gd-component-drawer';
    drawer.innerHTML =
      '<button type="button" class="gd-drawer-toggle"><span class="gd-drawer-grip">⠿</span><span>组件库</span><span class="gd-drawer-arrow">⌃</span></button>' +
      '<div class="gd-drawer-content">' +
        '<div class="gd-drawer-head"><div class="gd-category-bar"><button type="button" class="gd-category-manage" title="管理分类" aria-label="管理分类"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"/><circle cx="19" cy="18" r="2"/></svg></button><div class="gd-category-tabs" role="tablist"><button type="button" class="gd-category-tab is-active" data-category-id="all">全部</button><button type="button" class="gd-category-tab" data-category-id="common">常用</button></div></div>' +
        '<input class="gd-component-search" type="search" placeholder="搜索组件名称..." autocomplete="off"><div class="gd-card-modes" role="group" aria-label="组件卡片模式"><button type="button" data-card-mode="large" title="大卡片" aria-label="大卡片"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><rect x="2" y="2" width="7" height="6" rx=".8" fill="currentColor"/><rect x="11" y="2" width="7" height="6" rx=".8" fill="currentColor"/><rect x="2" y="11" width="7" height="6" rx=".8" fill="currentColor"/><rect x="11" y="11" width="7" height="6" rx=".8" fill="currentColor"/></svg></button><button type="button" data-card-mode="small" title="小卡片" aria-label="小卡片"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><rect x="2" y="2" width="7" height="4" rx=".8" fill="currentColor"/><rect x="11" y="2" width="7" height="4" rx=".8" fill="currentColor"/><rect x="2" y="8" width="7" height="4" rx=".8" fill="currentColor"/><rect x="11" y="8" width="7" height="4" rx=".8" fill="currentColor"/><rect x="2" y="14" width="7" height="4" rx=".8" fill="currentColor"/><rect x="11" y="14" width="7" height="4" rx=".8" fill="currentColor"/></svg></button></div></div>' +
        '<div class="gd-component-list"></div>' +
      '</div>';

    var highlight = document.createElement('div');
    highlight.id = 'gd-selection-highlight';
    highlight.innerHTML = '<span class="gd-selection-label"></span><div class="gd-bbox-move-pad"><button type="button" class="gd-bbox-move" title="自由移动（拖动）" aria-label="自由移动"></button><button type="button" class="gd-bbox-arrow gd-bbox-arrow-up" data-dx="0" data-dy="-1" data-mode="move-y" title="向上微移；拖动时锁定垂直方向；Shift 加速"><svg viewBox="120 -3 121 106" width="13" height="13" aria-hidden="true" style="transform:rotate(0deg)"><path d="M170.108 5.99999C174.727 -2.00001 186.273 -1.99999 190.892 6.00001L232.462 78C237.08 86 231.307 96 222.069 96H138.931C129.693 96 123.92 86 128.538 78L170.108 5.99999Z" fill="white" stroke="currentColor" stroke-width="9" stroke-linejoin="round"/></svg></button><button type="button" class="gd-bbox-arrow gd-bbox-arrow-right" data-dx="1" data-dy="0" data-mode="move-x" title="向右微移；拖动时锁定水平方向；Shift 加速"><svg viewBox="120 -3 121 106" width="13" height="13" aria-hidden="true" style="transform:rotate(90deg)"><path d="M170.108 5.99999C174.727 -2.00001 186.273 -1.99999 190.892 6.00001L232.462 78C237.08 86 231.307 96 222.069 96H138.931C129.693 96 123.92 86 128.538 78L170.108 5.99999Z" fill="white" stroke="currentColor" stroke-width="9" stroke-linejoin="round"/></svg></button><button type="button" class="gd-bbox-arrow gd-bbox-arrow-down" data-dx="0" data-dy="1" data-mode="move-y" title="向下微移；拖动时锁定垂直方向；Shift 加速"><svg viewBox="120 -3 121 106" width="13" height="13" aria-hidden="true" style="transform:rotate(180deg)"><path d="M170.108 5.99999C174.727 -2.00001 186.273 -1.99999 190.892 6.00001L232.462 78C237.08 86 231.307 96 222.069 96H138.931C129.693 96 123.92 86 128.538 78L170.108 5.99999Z" fill="white" stroke="currentColor" stroke-width="9" stroke-linejoin="round"/></svg></button><button type="button" class="gd-bbox-arrow gd-bbox-arrow-left" data-dx="-1" data-dy="0" data-mode="move-x" title="向左微移；拖动时锁定水平方向；Shift 加速"><svg viewBox="120 -3 121 106" width="13" height="13" aria-hidden="true" style="transform:rotate(270deg)"><path d="M170.108 5.99999C174.727 -2.00001 186.273 -1.99999 190.892 6.00001L232.462 78C237.08 86 231.307 96 222.069 96H138.931C129.693 96 123.92 86 128.538 78L170.108 5.99999Z" fill="white" stroke="currentColor" stroke-width="9" stroke-linejoin="round"/></svg></button></div><button type="button" class="gd-bbox-edge gd-bbox-edge-left" data-mode="left" title="调整左边"></button><button type="button" class="gd-bbox-edge gd-bbox-x" data-mode="right" title="调整右边"></button><button type="button" class="gd-bbox-edge gd-bbox-edge-top" data-mode="top" title="调整上边"></button><button type="button" class="gd-bbox-edge gd-bbox-y" data-mode="bottom" title="调整下边"></button><button type="button" class="gd-bbox-scale" title="等比缩放"></button>';

    var style = document.createElement('style');
    style.id = 'gd-workbench-style';
    style.textContent = `\n
.gd-layer-type-filter{font-family:"GrootComponents"!important;font-size:18px!important}
.gd-layer-type-filter::before{display:block;font-family:"GrootComponents"!important;font-weight:normal!important;font-style:normal!important;line-height:1!important}
.gd-layer-type-filter[data-filter-type="container"]::before{content:"\uE000"}
.gd-layer-type-filter[data-filter-type="button"]::before{content:"\uE010"}
.gd-layer-type-filter[data-filter-type="text"]::before{content:"\uE016"}

.gd-layer-collapse-all{display:inline-flex;flex:0 0 24px;width:24px;height:27px;align-items:center;justify-content:center;padding:0;border:1px solid transparent;border-radius:4px;background:transparent;color:#8290a2;cursor:pointer}.gd-layer-collapse-all:hover{background:#e7f0ff;color:#1769cf}.gd-layer-filter-wrap{display:flex;align-items:center;gap:5px;padding:4px 8px 6px;border-bottom:1px solid #edf0f4;background:#fff}.gd-layer-filter{flex:1;min-width:0}.gd-layer-type-filters{display:flex;align-items:center;gap:2px;flex:0 0 auto}.gd-layer-type-filter{width:26px;height:27px;display:inline-flex;align-items:center;justify-content:center;border:1px solid transparent;border-radius:4px;background:transparent;color:#8290a2;cursor:pointer;padding:0}.gd-layer-type-filter{font-family:'GrootComponents',sans-serif!important;font-size:20px;line-height:1}.gd-layer-type-filter:hover{background:#f2f5f8}.gd-layer-type-filter.is-active{color:#1769cf;background:#e7f0ff;border-color:#c8dcfa}.gd-layer-filter{display:block;width:100%;height:27px;box-sizing:border-box;padding:3px 8px;border:1px solid #dce2ea;border-radius:5px;outline:none;font:12px inherit;color:#334155;background:#fff}.gd-layer-filter:focus{border-color:#78a9e8}.gd-layer-actions{display:flex;align-items:center;gap:3px;margin-left:auto;opacity:0;transition:opacity .12s}.gd-layer-row:hover .gd-layer-actions,.gd-layer-row:focus-within .gd-layer-actions{opacity:1}.gd-layer-action{width:22px;height:22px;border:0;border-radius:4px;background:transparent;color:#c43b3b;cursor:pointer;font:15px/1 sans-serif}.gd-layer-action:hover{background:#fff0f0}\n

      #gd-workbench-right [hidden]{display:none!important}
      #gd-workbench-right .gd-inspector-heading{padding:0 10px;gap:4px}
      #gd-workbench-right .gd-inspector-tabs{display:flex;align-self:stretch;min-width:0;gap:12px}
      #gd-workbench-right .gd-inspector-tabs button{border:0;border-bottom:2px solid transparent;padding:0 2px;background:transparent;color:#758195;font:inherit;cursor:pointer;white-space:nowrap}
      #gd-workbench-right .gd-inspector-tabs button[aria-selected="true"]{color:#246fc6;border-bottom-color:#3985e8}
      #gd-workbench-right .gd-history-workspace{display:flex;flex:1;min-height:0;flex-direction:column;overflow:hidden}
      #gd-workbench-right .gd-version-section{display:flex;flex-direction:column;flex:0 1 var(--gd-history-share,70%);min-height:160px;overflow:hidden}
      #gd-workbench-right .gd-operation-section{display:flex;flex-direction:column;flex:1 1 0;min-height:70px;overflow:hidden}
      #gd-workbench-right .gd-history-section-title{display:flex;justify-content:space-between;align-items:center;padding:8px 12px;min-height:34px;flex:0 0 auto;border-bottom:1px solid #eceef1;font-weight:600}
      #gd-workbench-right .gd-history-count{color:#8993a1;font-weight:400;font-size:11px}
      #gd-workbench-right .gd-history-panel{display:flex;flex-direction:column;flex:1;min-height:0;overflow:hidden;font-size:12px}
      #gd-workbench-right .gd-history-fixed{flex:0 0 auto;padding:8px 10px;border-bottom:1px solid #e8edf3;max-height:60%;overflow:auto}
      #gd-workbench-right .gd-history-tools{display:flex;align-items:center;flex-wrap:wrap;gap:6px}
      #gd-workbench-right .gd-history-tools label{display:flex;align-items:center;flex:0 0 auto;gap:5px;margin-left:auto;color:#667085;font-size:11px;white-space:nowrap}#gd-workbench-right .gd-history-tools label select{flex:0 0 80px;width:80px}#gd-workbench-right .gd-history-tools>.gd-history-action{flex:0 0 auto;white-space:nowrap}
      #gd-workbench-right .gd-history-panel button,#gd-workbench-right .gd-history-panel select,#gd-workbench-right .gd-preview-return{font:inherit}
      #gd-workbench-right .gd-history-action,#gd-workbench-right .gd-preview-return{border:1px solid #dce3ec;background:#fff;border-radius:4px;padding:5px 7px;color:#475467;cursor:pointer}
      #gd-workbench-right .gd-history-primary{background:#edf4ff;border-color:#c8dcfa;color:#246fc6}
      #gd-workbench-right .gd-history-panel select{min-width:0;max-width:100%;padding:3px;border:1px solid #dce3ec;background:#fff;border-radius:4px}
      #gd-workbench-right .gd-version-current{display:flex;width:100%;box-sizing:border-box;align-items:center;gap:6px;margin-top:8px;padding:8px;border:1px solid #d8e6fb;border-radius:5px;background:#edf4ff;color:#246fc6}#gd-workbench-right .gd-version-current>span{flex:1;min-width:0}#gd-workbench-right .gd-version-current button{flex:0 0 auto;white-space:nowrap}
      #gd-workbench-right .gd-version-preview{display:flex;flex-direction:column;gap:7px;margin-top:8px;padding-top:8px;border-top:1px solid #e4eaf2}
      #gd-workbench-right .gd-version-preview-title{color:#246fc6;font-size:11px;overflow-wrap:anywhere}
      #gd-workbench-right .gd-history-list{flex:1;min-height:0;overflow:auto;padding:4px 8px;overscroll-behavior:contain}
      #gd-workbench-right .gd-version-item{display:flex;align-items:center;gap:3px;border-radius:4px}
      #gd-workbench-right .gd-version-item:hover{background:#f3f7fc}
      #gd-workbench-right .gd-version-row{display:block;flex:1;min-width:0;text-align:left;padding:9px 5px;background:transparent;border:0;border-bottom:1px solid #f0f2f5;color:#344054;cursor:pointer}
      #gd-workbench-right .gd-version-item.is-preview{background:#edf4ff}
      #gd-workbench-right .gd-version-time{font-weight:600;overflow-wrap:anywhere}
      #gd-workbench-right .gd-version-meta{display:flex;align-items:center;flex-wrap:wrap;gap:4px;font-size:11px;color:#8993a1;margin-top:3px}#gd-workbench-right .gd-version-page{width:auto;max-width:140px!important;min-width:54px!important;font-size:11px!important;padding:1px 3px!important}#gd-workbench-right .gd-version-use{flex:0 0 auto;margin-right:4px;white-space:nowrap}#gd-workbench-right .gd-version-row[aria-disabled="true"]{cursor:default}
      #gd-workbench-right .gd-version-delete{opacity:0;flex:0 0 24px;width:24px;height:24px;padding:0;border:0;border-radius:4px;background:transparent;color:#b54747;cursor:pointer}
      #gd-workbench-right .gd-version-item:hover .gd-version-delete,#gd-workbench-right .gd-version-item:focus-within .gd-version-delete{opacity:1}
      #gd-workbench-right .gd-history-panel button:disabled,#gd-workbench-right .gd-history-panel select:disabled{opacity:.45;cursor:default}
      #gd-workbench-right .gd-history-footer{flex:0 0 auto;padding:6px 12px;border-top:1px solid #edf0f4;font-size:10px;color:#8993a1}
      #gd-workbench-right .gd-history-splitter{height:6px;flex:0 0 6px;cursor:row-resize;touch-action:none;background:#f4f5f7;border-top:1px solid #e7e9ed;border-bottom:1px solid #e7e9ed}
      #gd-workbench-right .gd-history-splitter:hover,#gd-workbench-right .gd-history-splitter:focus-visible{background:#dce9fb;outline:1px solid #8eb6e8}
      #gd-workbench-right .gd-operation-body{flex:1;min-height:0;overflow:auto}
      #gd-workbench-right .gd-preview-notice{display:flex;align-items:center;flex-wrap:wrap;gap:6px;padding:7px 10px;flex:0 0 auto;background:#edf4ff;color:#246fc6;font-size:11px}
      #gd-workbench-right.is-history-preview .gd-inspector-body{opacity:.5;filter:grayscale(.4)}
      @media (max-height:420px){#gd-workbench-right .gd-version-section{min-height:100px}#gd-workbench-right .gd-operation-section{min-height:40px}}

      .gd-inspector-heading{display:flex;align-items:center;justify-content:space-between;gap:8px}.gd-inspector-version{font-size:10px;font-weight:500;color:#98a2b3;white-space:nowrap;letter-spacing:.1px}

      #gd-workbench-left .gd-page-section { height:138px; min-height:76px; max-height:260px; flex:0 0 auto; display:flex; flex-direction:column; overflow:hidden; }
      #gd-workbench-left .gd-page-list { min-height:0; flex:1; overflow:auto; padding:5px 6px; }
      #gd-workbench-left .gd-page-item { display:flex; width:100%; align-items:center; border:0; background:transparent; border-radius:5px; padding:7px 8px; margin:1px 0; text-align:left; color:#424a56; cursor:pointer; font:inherit; }
      #gd-workbench-left .gd-page-item:hover { background:#f2f5f9; }
      #gd-workbench-left .gd-page-item.is-active { background:#eaf2ff; color:#1769cf; font-weight:600; }
      #gd-workbench-left .gd-page-tools {display:flex;align-items:center;gap:8px;}
      #gd-workbench-left .gd-page-add,#gd-workbench-left .gd-page-remove {border:0;background:transparent;color:#8993a1;cursor:pointer;font:16px/20px sans-serif;width:22px;height:22px;padding:0;border-radius:4px;flex:0 0 22px;}
      #gd-workbench-left .gd-page-add:hover,#gd-workbench-left .gd-page-remove:hover {background:#e1ebfa;color:#1769cf;}
      #gd-workbench-left .gd-page-remove {visibility:hidden;margin-left:auto;}
      #gd-workbench-left .gd-page-item:hover .gd-page-remove,#gd-workbench-left .gd-page-item:focus-within .gd-page-remove {visibility:visible;}
      #gd-workbench-left .gd-page-label {flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
      #gd-workbench-left .gd-page-edit {display:flex;flex:1;min-width:0;align-items:center;}
      #gd-workbench-left .gd-page-edit input {min-width:0;width:100%;border:1px solid #3985e8;border-radius:3px;padding:2px 4px;font:inherit;outline:none;}
      #gd-workbench-left .gd-page-edit input:invalid {border-color:#c83737;}
      #gd-workbench-left .gd-page-icon { width:17px; color:#8993a1; margin-right:6px; }
      #gd-workbench-left .gd-page-splitter { height:5px; flex:0 0 5px; cursor:row-resize; background:#f4f5f7; border-top:1px solid #e7e9ed; border-bottom:1px solid #e7e9ed; }
      #gd-workbench-left .gd-page-splitter:hover { background:#dce9fb; }
      #gd-workbench-left {
        position:absolute; inset:0; z-index:20; display:none; flex-direction:column;
        min-width:0; min-height:0; overflow:hidden; box-sizing:border-box;
        background:#fff; color:#252a32; font:13px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
      }
      #gd-workbench-left * , #gd-workbench-right * , #gd-component-drawer * { box-sizing:border-box; }
      #gd-workbench-left .gd-section-title { height:34px; flex:0 0 34px; display:flex; align-items:center; justify-content:space-between; padding:0 12px; border-bottom:1px solid #eceef1; font-weight:650; color:#333b46; }
      #gd-workbench-left .gd-page-count, #gd-workbench-left .gd-layer-count { color:#9299a4; font-size:11px; font-weight:400; }
      #gd-workbench-left .gd-layer-tools {display:inline-flex;align-items:center;gap:7px;min-width:0;}
      #gd-workbench-left .gd-layer-import {width:23px;height:23px;display:inline-flex;align-items:center;justify-content:center;padding:0;border:1px solid #dce3ec;border-radius:4px;background:#fff;color:#657386;font:17px/1 sans-serif;cursor:pointer;}
      #gd-workbench-left .gd-layer-import:hover {background:#edf4ff;border-color:#b9d4f6;color:#246fc6;}
      #gd-workbench-left .gd-layer-import {transition:background .18s ease,color .18s ease;}
      #gd-workbench-left .gd-layer-import-icon {display:inline-block;transition:transform .18s ease;transform-origin:center;}
      #gd-workbench-left .gd-layer-import.is-open {background:#edf4ff;color:#246fc6;}
      #gd-workbench-left .gd-layer-import.is-open .gd-layer-import-icon {transform:rotate(45deg);}
      #gd-workbench-left .gd-layer-section.is-file-importing .gd-layer-list {outline:2px dashed #3985e8;outline-offset:-4px;background:rgba(57,133,232,.035);}
      #gd-workbench-left .gd-layer-section { min-height:0; flex:1; display:flex; flex-direction:column; overflow:hidden; }
      #gd-workbench-left .gd-layer-list { min-height:0; flex:1; overflow:auto; overflow-x:auto; overflow-y:auto; padding:5px 0 12px; scrollbar-gutter:stable; }
      #gd-workbench-left .gd-layer-canvas { width:max(100%,var(--gd-layer-content-width,100%)); min-width:100%; min-height:100%; padding:0 5px; }
      #gd-workbench-left .gd-layer-node { min-width:0; width:100%; position:relative; }
      #gd-workbench-left .gd-layer-row { display:flex; align-items:center; min-height:29px; width:100%; min-width:0; padding:2px 5px 2px 4px; border-radius:4px; cursor:pointer; user-select:none; color:#3d4652; white-space:nowrap; gap:3px; position:relative; }
      #gd-workbench-left .gd-layer-icon { flex:0 0 18px; width:18px; text-align:center; color:#8290a2; font:16px/1 'GrootComponents',sans-serif; }
      #gd-workbench-left .gd-layer-name { display:block; flex:0 0 auto; min-width:0; max-width:var(--gd-layer-name-width,220px); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:12px; }
      #gd-workbench-left .gd-layer-actions { display:flex; align-items:center; gap:2px; margin-left:auto; position:sticky; right:0; flex:0 0 auto; padding-left:5px; background:#fff; opacity:0; pointer-events:none; transition:opacity .12s ease; z-index:2; }
      #gd-workbench-left .gd-layer-row:hover .gd-layer-actions, #gd-workbench-left .gd-layer-row:focus-within .gd-layer-actions { opacity:1; pointer-events:auto; }
      #gd-workbench-left .gd-layer-action { width:22px; height:22px; display:inline-flex; align-items:center; justify-content:center; padding:0; border:0; border-radius:4px; background:transparent; color:#788596; cursor:pointer; font:12px/1 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif; }
      #gd-workbench-left .gd-layer-action:hover { background:#e4ebf5; color:#246fc6; }
      #gd-workbench-left .gd-layer-slot { margin-left:17px; padding-left:7px; border-left:1px dashed #cbd3df; min-width:0; width:auto; }
      #gd-workbench-left .gd-layer-slot-name { height:22px; display:flex; align-items:center; color:#a0a8b3; font-size:10px; letter-spacing:.02em; white-space:nowrap; }
      #gd-workbench-left .gd-layer-children { min-width:0; }
      #gd-workbench-left .gd-layer-row.is-hovered { background:#fff6e8; }
      #gd-workbench-left .gd-layer-row:hover { background:#f2f5f8; }
      #gd-workbench-left .gd-layer-row.is-selected { background:#e7f0ff; color:#1769cf; }
      #gd-workbench-left .gd-layer-row.is-drop-before::before { content:""; position:absolute; z-index:4; left:0; right:0; top:-2px; border-top:2px solid #3985e8; pointer-events:none; }
      #gd-workbench-left .gd-layer-row.is-drop-after::after { content:""; position:absolute; z-index:4; left:0; right:0; bottom:-2px; border-bottom:2px solid #3985e8; pointer-events:none; }
      #gd-workbench-left .gd-layer-row.is-drop-inside { outline:2px solid #3985e8; outline-offset:-2px; background:rgba(57,133,232,.12); }
      #gd-workbench-left .gd-layer-slot.is-drop-target { outline:1px dashed #3985e8; outline-offset:-2px; background:rgba(57,133,232,.08); }
      #gd-workbench-left .gd-layer-canvas.is-root-drop-target { outline:1px dashed #3985e8; outline-offset:-3px; background:rgba(57,133,232,.04); }
      #gd-workbench-left .gd-layer-row.is-drop-invalid { outline:1px dashed #d65b5b; background:rgba(214,91,91,.08); }
      #gd-workbench-left .gd-layer-slot-empty { min-height:30px; display:flex; align-items:center; padding-left:7px; color:#a4acb8; font-size:10px; }
      #gd-workbench-left .gd-layer-twist { flex:0 0 18px; width:18px; height:22px; padding:0; border:0; background:transparent; color:#929ba8; cursor:pointer; }
      body.gd-design-active #groot-editor-vue .mainTool button.layout-toggle { display:none !important; }
      body.gd-design-active .guide { visibility:hidden !important; pointer-events:none !important; opacity:0 !important; }
      #gd-workbench-left .gd-layer-list { overflow-x:scroll !important; scrollbar-width:auto !important; }
      #gd-workbench-left .gd-layer-list::-webkit-scrollbar { display:block !important; width:8px !important; height:9px !important; }
      #gd-workbench-left .gd-layer-list::-webkit-scrollbar-thumb { background:#b8c2cf; border-radius:5px; }
      #gd-workbench-left .gd-layer-list::-webkit-scrollbar-track { background:#f0f2f5; }
      #gd-workbench-left .gd-layer-canvas { width:var(--gd-layer-content-width,100%); }
      #gd-workbench-left .gd-layer-name { max-width:var(--gd-layer-name-width,none); }
      #gd-workbench-left .gd-layer-row .gd-layer-actions { position:absolute; left:var(--gd-layer-actions-left,auto); right:auto; margin:0; padding:0 3px; }
      #gd-workbench-left .gd-layer-row:not(:hover) .gd-layer-actions { opacity:0; pointer-events:none; }
      #gd-workbench-left .gd-layer-row.is-page-root .gd-layer-actions {display:none!important;}
      #gd-workbench-left.is-multi .gd-layer-actions, #gd-workbench-left.is-renaming .gd-layer-actions, #gd-workbench-left.is-dragging .gd-layer-actions { display:none !important; pointer-events:none !important; }
      #gd-workbench-left .gd-layer-row.is-renaming .gd-layer-rename { flex:0 0 auto; width:var(--gd-layer-name-width,180px); min-width:40px; max-width:none; }
      body.gd-design-active #groot-editor-vue .fQcyax { display:none !important; }
      body.gd-design-active #groot-editor-vue .bJuxgt { display:flex !important;width:var(--gd-left-width,309px)!important;max-width:none!important;min-width:0!important;flex:0 0 var(--gd-left-width,309px)!important; }
      body.gd-design-active #groot-editor-vue .iqTTwr {flex:1 1 0!important;min-width:0!important;max-width:100%!important;}
      body.gd-design-active #groot-editor-vue .bJuxgt > .iiKXCl {max-width:none!important;}
      body.gd-design-active #groot-editor-vue .bJuxgt > .iiKXCl { display:block !important; visibility:visible !important; width:var(--gd-left-width,309px) !important; min-width:var(--gd-left-width,309px) !important; flex:0 0 var(--gd-left-width,309px) !important; }
      #gd-workbench-left .gd-layer-twist.is-empty { visibility:hidden; }
      #gd-workbench-left .gd-layer-twist:not(.is-empty) { visibility:visible !important; color:#667384; font-size:13px; }
      #gd-workbench-left .gd-tree-empty { padding:16px 10px; color:#9aa2ad; text-align:center; font-size:12px; }
      #gd-workbench-left .gd-layer-rename { flex:0 0 180px; width:180px; height:23px; border:1px solid #8bb8ef; border-radius:4px; padding:0 5px; font:12px -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif; outline:none; }
      #gd-workbench-left .gd-tree-empty { padding:16px 10px; color:#9aa2ad; text-align:center; font-size:12px; }
      #gd-workbench-right {
        position:absolute; left:0; right:0; z-index:10; display:none; flex-direction:column;
        min-width:0; min-height:0; overflow:hidden; background:#fff; color:#252a32;
        border-left:1px solid #e9ebef; font:13px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
      }
      #gd-workbench-right .gd-inspector-heading { height:42px; flex:0 0 42px; display:flex; align-items:center; justify-content:space-between; padding:0 14px; border-bottom:1px solid #eceef1; font-weight:650; }
      #gd-workbench-right .gd-inspector-hint { color:#9aa2ad; font-size:10px; font-weight:400; }
      #gd-workbench-right .gd-inspector-body { min-height:0; flex:1; overflow:auto; padding:12px; }
      #gd-workbench-right .gd-empty { color:#929aa5; font-size:12px; text-align:center; padding:28px 12px; }
      #gd-workbench-right .gd-selected-title { font-size:14px; font-weight:650; margin-bottom:4px; overflow-wrap:anywhere; }
      #gd-workbench-right .gd-selected-meta { color:#929aa5; font-size:11px; margin-bottom:12px; overflow-wrap:anywhere; }
      #gd-workbench-right .gd-prop-group { border-top:1px solid #eceef1; padding:10px 0; }
      #gd-workbench-right .gd-prop-group summary { cursor:pointer; color:#424b57; font-weight:600; margin-bottom:8px; }
      #gd-workbench-right .gd-prop-row { display:grid; grid-template-columns:minmax(72px, 42%) minmax(0,1fr); gap:8px; padding:4px 0; font-size:11px; }
      #gd-workbench-right .gd-prop-key { color:#8b94a0; overflow-wrap:anywhere; }
      #gd-workbench-right .gd-prop-value { color:#39424e; overflow-wrap:anywhere; word-break:break-word; }
      #gd-workbench-right .gd-param-tabs {display:flex;flex-wrap:wrap;gap:4px;margin:10px 0 8px;}
      #gd-workbench-right .gd-param-toolbar {display:flex;align-items:center;flex-wrap:wrap;gap:4px;padding:6px 0;border-bottom:1px solid #eceef1;font-size:11px;color:#8993a1;}
      #gd-workbench-right .gd-param-tabs button,#gd-workbench-right .gd-param-toolbar button {border:1px solid #e2e6eb;background:#fff;color:#39424e;border-radius:4px;padding:4px 6px;font:inherit;font-size:11px;cursor:pointer;}
      #gd-workbench-right .gd-param-tabs button.is-active {background:#eaf3ff;color:#3985e8;border-color:#b9d7ff;}
      #gd-workbench-right .gd-param-toolbar button:disabled {opacity:.4;cursor:default;}
      #gd-workbench-right .gd-param-row {display:grid;grid-template-columns:minmax(65px,40%) minmax(0,1fr);align-items:start;gap:6px;padding:6px 0;border-bottom:1px solid #f2f3f5;font-size:11px;cursor:default;}
      #gd-workbench-right .gd-param-row.is-selecting {grid-template-columns:14px minmax(65px,40%) minmax(0,1fr);}
      #gd-workbench-right .gd-param-sticky {position:sticky;top:0;z-index:12;margin:0 -12px;padding:0 12px;background:#fff;}
      #gd-workbench-right .gd-param-sticky .gd-param-heading {margin-top:0;padding-top:12px;background:#fff;}
      #gd-workbench-right .gd-param-sticky .gd-param-toolbar {position:relative;z-index:1;background:#fff;padding:6px 0;border-bottom:1px solid #eceef1;}
      #gd-workbench-right .gd-param-heading {display:flex;align-items:center;gap:5px;margin:12px 0 6px;font-weight:600;}
      #gd-workbench-right .gd-param-heading strong {flex:1;}
      #gd-workbench-right .gd-param-icon {display:grid;place-items:center;width:26px;height:26px;border:1px solid transparent;border-radius:4px;background:transparent;color:#7a8593;cursor:pointer;}
      #gd-workbench-right .gd-param-icon.is-active {background:#eaf3ff;color:#3985e8;border-color:#b9d7ff;}
      #gd-workbench-right .gd-param-icon svg {width:16px;height:16px;pointer-events:none;}
      #gd-workbench-right .gd-geometry-grid label.is-disabled {background:#f3f4f6;color:#9ca3af;}
      #gd-workbench-right .gd-geometry-grid input:disabled {color:#9ca3af;opacity:1;cursor:default;}
      #gd-workbench-right .gd-param-paste {width:100%;padding:7px;border:1px solid #dce2ea;border-radius:4px;background:white;color:#334155;cursor:pointer;}
      #gd-workbench-right .gd-compound-child {background:#f2f3f5;border-bottom-color:#e9ebef;}
      #gd-workbench-right .gd-param-row > .gd-prop-key {padding-left:calc(12px + var(--gd-depth, 0px));box-sizing:border-box;}
      #gd-workbench-right .gd-compound-heading {cursor:pointer;}
      #gd-workbench-right .gd-compound-heading > .gd-prop-key {position:relative;}
      #gd-workbench-right .gd-compound-arrow {position:absolute;left:var(--gd-depth, 0px);font-size:9px;line-height:16px;color:#667384;}
      #gd-workbench-right .gd-compound-heading:focus-visible {outline:1px solid #8bb8ef;outline-offset:-1px;}
      #gd-workbench-right .gd-param-row {direction:ltr;min-width:0;}
      #gd-workbench-right .gd-param-row > .gd-prop-key {grid-column:1;grid-row:1;min-width:0;}
      #gd-workbench-right .gd-param-row > .gd-prop-value {grid-column:2;grid-row:1;min-width:0;}
      #gd-workbench-right .gd-param-row.is-selecting > .gd-prop-key {grid-column:2 !important;}
      #gd-workbench-right .gd-param-row.is-selecting > .gd-prop-value {grid-column:3 !important;}
      #gd-workbench-right .gd-param-row > input.gd-param-check {grid-column:1 !important;grid-row:1 !important;position:static !important;inset:auto !important;transform:none !important;float:none !important;order:0 !important;justify-self:start !important;align-self:start !important;display:block !important;width:13px !important;height:13px !important;min-width:13px !important;max-width:13px !important;margin:2px 0 0 !important;padding:0 !important;appearance:auto !important;opacity:1;accent-color:#3985e8;}
      #gd-workbench-right .gd-param-paste-row {display:flex;gap:6px;margin:6px 0;}
      #gd-workbench-right .gd-param-paste-row .gd-param-paste {flex:1;width:auto;}
      #gd-workbench-right .gd-param-paste-row .gd-param-clear {flex:0 0 auto;width:auto;}
      #gd-workbench-right .gd-position-select {display:block;width:100%;height:30px;border:1px solid #dce2ea;border-radius:4px;background:white;color:#334155;padding:0 7px;font:inherit;}
      #gd-workbench-right .gd-position-row {display:flex;gap:5px;align-items:center;}
      #gd-workbench-right .gd-position-row > select {flex:1;min-width:0;width:0;}
      #gd-workbench-right .gd-position-row > .gd-anchor-select {flex:0 0 52px;width:52px;padding:0 3px;}
      #gd-workbench-right .gd-param-control {display:flex;align-items:center;gap:4px;min-width:0;}
      #gd-workbench-right .gd-param-control > input:not([type=checkbox]),#gd-workbench-right .gd-param-control > select {flex:1;min-width:0;width:100%;height:26px;box-sizing:border-box;border:1px solid #dce2ea;border-radius:4px;background:white;color:#334155;padding:2px 5px;font:inherit;}
      #gd-workbench-right .gd-param-control > input[type=checkbox] {position:static!important;appearance:auto!important;opacity:1!important;width:14px!important;height:14px!important;margin:3px!important;accent-color:#3985e8;}
      #gd-workbench-right .gd-param-control > input.gd-param-toggle,#gd-workbench-right .gd-layout-switch > input.gd-param-toggle {appearance:none!important;-webkit-appearance:none!important;position:relative!important;display:inline-block!important;flex:0 0 30px!important;width:30px!important;min-width:30px!important;max-width:30px!important;height:17px!important;margin:0 2px!important;padding:0!important;border:0!important;border-radius:999px!important;background:#c6ccd5!important;opacity:1!important;cursor:pointer!important;vertical-align:middle;transition:background .16s ease;}
      #gd-workbench-right .gd-param-control > input.gd-param-toggle:before,#gd-workbench-right .gd-layout-switch > input.gd-param-toggle:before {content:'';position:absolute;left:2px;top:2px;width:13px;height:13px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.2);transition:transform .16s ease;}
      #gd-workbench-right .gd-param-control > input.gd-param-toggle:checked,#gd-workbench-right .gd-layout-switch > input.gd-param-toggle:checked {background:#3985e8!important;}
      #gd-workbench-right .gd-param-control > input.gd-param-toggle:checked:before,#gd-workbench-right .gd-layout-switch > input.gd-param-toggle:checked:before {transform:translateX(13px);}
      #gd-workbench-right .gd-param-control > input.gd-param-toggle:disabled,#gd-workbench-right .gd-layout-switch > input.gd-param-toggle:disabled {opacity:.45!important;cursor:default!important;}
      #gd-workbench-right .gd-layout-switch {display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0;}
      #gd-workbench-right .gd-file-control {display:flex;align-items:center;gap:5px;width:100%;min-width:0;}
      #gd-workbench-right .gd-file-control > input.gd-file-url,.gd-tab-icon-row > input.gd-file-url {flex:1 1 auto;min-width:0;width:0;height:26px;box-sizing:border-box;border:1px solid #dce2ea;border-radius:4px;background:#fff;color:#334155;padding:2px 6px;font:inherit;}
      #gd-workbench-right .gd-file-add {flex:0 0 26px;width:26px;height:26px;padding:0;border:1px solid #dce2ea;border-radius:4px;background:#fff;color:#687587;font:18px/22px Arial,sans-serif;cursor:pointer;}
      #gd-workbench-right .gd-file-add:hover {border-color:#3985e8;color:#3985e8;background:#f5f9ff;}
      #gd-workbench-right .gd-file-add:disabled {opacity:.45;cursor:default;}
      #gd-workbench-right .gd-file-hidden {display:none!important;}
      #gd-workbench-right .gd-tab-icon-row {display:flex;align-items:center;gap:6px;min-width:0;padding:5px 0;}
      #gd-workbench-right .gd-tab-icon-row > span {flex:0 0 58px;font-size:11px;color:#667384;}
      #gd-workbench-right .gd-param-control small,#gd-workbench-right .gd-param-density {color:#8993a1;font-size:10px;font-weight:400;white-space:nowrap;}
      #gd-workbench-right .gd-param-swatch {width:14px;height:14px;flex:none;margin-left:auto;border:1px solid #dce2ea;border-radius:2px;box-sizing:border-box;}
      #gd-workbench-right .gd-param-eyedropper {width:20px;height:24px;flex:none;padding:2px;border:0;background:transparent;color:#667384;cursor:pointer;}
      #gd-workbench-right .gd-param-eyedropper svg {width:15px;height:15px;pointer-events:none;}
      #gd-workbench-right .gd-rich-switch-row {display:grid;grid-template-columns:1fr 1fr;gap:7px;align-items:center;width:100%;margin-top:-1px;}
      #gd-workbench-right .gd-rich-pill {display:inline-flex;align-items:center;justify-content:center;min-width:0;width:100%;height:28px;padding:0 10px;border:1px solid #dce2ea;border-radius:999px;background:#fff;color:#64748b;white-space:nowrap;font-size:11px;line-height:1;cursor:pointer;}
      #gd-workbench-right .gd-rich-pill.is-active {background:#eaf3ff;color:#3985e8;border-color:#b9d7ff;}
      #gd-workbench-right .gd-rich-pill:focus-visible {outline:2px solid #93c5fd;outline-offset:1px;}
      #gd-workbench-right .gd-rich-preview-box {position:relative;}
      #gd-workbench-right .gd-rich-status-badge {position:absolute;right:6px;top:6px;z-index:2;padding:3px 7px;border:1px solid #dce2ea;border-radius:10px;background:rgba(255,255,255,.94);color:#64748b;font-size:10px;line-height:1.3;box-shadow:0 1px 3px rgba(15,23,42,.08);pointer-events:none;}
      #gd-workbench-right .gd-rich-status-badge[data-state=success] {color:#15803d;border-color:#bbf7d0;background:#f0fdf4;}
      #gd-workbench-right .gd-rich-status-badge[data-state=busy] {color:#2563eb;border-color:#bfdbfe;background:#eff6ff;}
      #gd-workbench-right .gd-rich-status-badge[data-state=error] {color:#b91c1c;border-color:#fecaca;background:#fef2f2;}
      #gd-workbench-right .gd-rich-export {width:auto;min-width:84px;padding:6px 12px;border:1px solid #dce2ea;border-radius:4px;background:#fff;color:#334155;font:inherit;font-size:11px;cursor:pointer;}
      #gd-workbench-right .gd-param-swatch {cursor:pointer;}
      #gd-workbench-right .gd-param-swatch[aria-disabled=true] {cursor:default;}
      #gd-workbench-right .gd-param-eyedropper:disabled {opacity:.35;cursor:default;}
      #gd-workbench-right .gd-extra-layout {flex-wrap:nowrap;}
      #gd-workbench-right .gd-layout-unavailable,#gd-workbench-right .gd-param-exposed .gd-prop-value,#gd-workbench-right .gd-param-locked {color:#9aa2ad;background:#f5f6f8;}
      #gd-workbench-right .gd-extra-layout .gd-param-control {min-width:0!important;border:0;background:transparent;}
      #gd-workbench-right .gd-extra-layout .gd-param-control > input {border:0;background:transparent;padding:0;}
      #gd-workbench-right .gd-extra-layout .gd-param-control {flex:1;min-width:45px;}
      #gd-workbench-right .gd-layout-values {display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin:5px 0 9px;}
      #gd-workbench-right .gd-layout-values span {display:block;padding:4px;background:#f3f4f6;border:1px solid #e6e9ed;border-radius:4px;text-align:center;color:#929aa5;font-size:11px;}
      #gd-workbench-right .gd-layout-values.gd-layout-pair {grid-template-columns:repeat(2,minmax(0,1fr));}
      #gd-workbench-right .gd-layout-field {display:flex;align-items:center;gap:3px;min-width:0;padding:3px 4px;border:1px solid #dce2ea;border-radius:4px;background:white;}
      #gd-workbench-right .gd-layout-field span {padding:0;background:transparent;border:0;color:#8993a1;white-space:nowrap;}
      #gd-workbench-right .gd-layout-field input {min-width:0;width:100%;border:0;background:transparent;color:#334155;font:inherit;font-size:11px;outline:none;appearance:textfield;}
      #gd-workbench-right .gd-layout-field input::-webkit-inner-spin-button {appearance:none;}
      #gd-workbench-right .gd-layout-field:focus-within {border-color:#3985e8;}
      #gd-workbench-right .gd-layout-label {font-size:11px;color:#8b94a0;}
      #gd-workbench-right .gd-param-hint {font-size:10px;color:#8993a1;padding:6px 0;}
      #gd-workbench-right .gd-readonly-note { color:#9aa2ad; font-size:10px; margin-top:12px; }
      #gd-component-drawer { display:none; position:absolute; left:50%; bottom:12px; transform:translateX(-50%); z-index:80; width:min(760px,calc(100% - 28px)); max-width:calc(100% - 28px); color:#27303b; font:13px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; pointer-events:none; }
      #gd-component-drawer .gd-drawer-toggle { pointer-events:auto; display:flex; align-items:center; gap:9px; margin:0 auto; height:34px; padding:0 15px; border:1px solid rgba(30,40,55,.14); border-radius:18px; background:rgba(255,255,255,.96); color:#344052; box-shadow:0 3px 16px rgba(20,30,45,.16); cursor:pointer; font:600 12px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; }
      #gd-component-drawer .gd-drawer-grip { color:#8893a2; font-size:16px; }
      #gd-component-drawer .gd-drawer-arrow { color:#8893a2; margin-left:5px; }
      #gd-component-drawer .gd-drawer-content { pointer-events:auto; display:none; position:absolute; left:0; right:0; bottom:42px; height:min(360px,58vh); min-height:260px; max-height:min(360px,58vh); overflow:hidden; border:1px solid rgba(30,40,55,.14); border-radius:12px; background:rgba(255,255,255,.98); box-shadow:0 8px 32px rgba(20,30,45,.2); }
      #gd-component-drawer.is-open .gd-drawer-content { display:flex; flex-direction:column; }
      #gd-component-drawer.is-open .gd-drawer-arrow { transform:rotate(180deg); }

      #gd-component-drawer .gd-drawer-head{flex:0 0 48px;min-height:48px;padding:6px 9px;display:grid;grid-template-columns:minmax(0,1fr) minmax(100px,220px) auto;align-items:center;gap:8px;border-bottom:1px solid #eceef1}
      #gd-component-drawer .gd-category-bar{display:flex;align-items:center;gap:5px;min-width:0;overflow:hidden}
      #gd-component-drawer .gd-category-manage{flex:0 0 auto;height:27px;padding:0 8px;border:1px solid #dce2e9;border-radius:5px;background:#fff;color:#526174;font-size:12px;cursor:pointer}
      #gd-component-drawer .gd-category-tabs{display:flex;align-items:center;gap:2px;min-width:0;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;white-space:nowrap}
      #gd-component-drawer .gd-category-tabs::-webkit-scrollbar{display:none}
      #gd-component-drawer .gd-category-tab{flex:0 0 auto;max-width:84px;height:27px;padding:0 8px;border:1px solid transparent;border-radius:5px;background:transparent;color:#687588;font-size:12px;cursor:pointer;overflow:hidden;text-overflow:ellipsis}
      #gd-component-drawer .gd-category-tab.is-active{background:#eaf2ff;border-color:#c9dcfa;color:#2868b2;font-weight:600}
      #gd-component-drawer .gd-category-pop{position:absolute;z-index:40;min-width:160px;max-width:220px;padding:8px;background:#fff;border:1px solid #e1e6ed;border-radius:8px;box-shadow:0 8px 24px #1b2b421f;color:#475569;font-size:12px}
      #gd-component-drawer .gd-category-pop-row{display:flex;align-items:center;gap:7px;min-height:27px}
      #gd-component-drawer .gd-category-pop-row input{margin:0}
      #gd-component-drawer .gd-category-pop-row .gd-category-delete{margin-left:auto;border:0;background:transparent;color:#c45b5b;cursor:pointer}
      #gd-component-drawer .gd-category-pop-add{display:flex;gap:5px;margin-top:7px;padding-top:7px;border-top:1px solid #edf0f3}
      #gd-component-drawer .gd-category-pop-add input{width:100%;min-width:0;height:27px;border:1px solid #dce2e9;border-radius:4px;padding:0 6px;font-size:12px}
      #gd-component-drawer .gd-category-pop-add button{width:28px;border:0;border-radius:4px;background:#edf4ff;color:#2868b2;cursor:pointer}
      #gd-component-drawer .gd-component-card-wrap{position:relative;min-width:0}
      #gd-component-drawer .gd-component-card-wrap>.gd-component-item{width:100%;height:100%}
      #gd-component-drawer .gd-component-star{position:absolute;right:3px;top:3px;z-index:4;width:22px;height:22px;border:0;border-radius:5px;background:#fff;color:#9aa4b2;box-shadow:0 1px 4px #0002;opacity:0;cursor:pointer}
      #gd-component-drawer .gd-component-card-wrap:hover .gd-component-star,#gd-component-drawer .gd-component-star:focus{opacity:1}
      #gd-component-drawer .gd-component-star.is-marked{color:#e5a323;opacity:1}
      #gd-component-drawer .gd-drawer-head { flex:0 0 54px; min-height:54px; padding:11px 13px 9px; display:grid; grid-template-columns:auto minmax(0,1fr) minmax(100px,240px) auto; align-items:center; gap:12px; border-bottom:1px solid #eceef1; }
      #gd-component-drawer .gd-drawer-hint { color:#929aa5; font-size:11px; }
      #gd-component-drawer .gd-component-search { width:100%; height:30px; border:1px solid #dfe3e9; border-radius:6px; padding:0 9px; outline:none; font:12px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; }
      #gd-component-drawer .gd-component-list { position:relative; flex:1 1 auto; min-height:0; display:grid; align-content:start; grid-template-columns:repeat(auto-fill,minmax(145px,1fr)); gap:5px; padding:9px; overflow:auto; }
      #gd-component-drawer .gd-card-modes {display:flex;gap:2px;padding:2px;border-radius:6px;background:#f0f2f5;}
      #gd-component-drawer .gd-card-modes button {display:grid;place-items:center;width:27px;height:26px;border:0;border-radius:4px;color:#8993a1;background:transparent;cursor:pointer;padding:0;}
      #gd-component-drawer .gd-card-modes button.is-active {background:white;color:#3985e8;box-shadow:0 1px 3px #0001;}
      #gd-component-drawer[data-card-mode="large"] .gd-component-list {grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:6px;}
      #gd-component-drawer[data-card-mode="large"] .gd-component-item {height:78px;flex-direction:column;justify-content:center;gap:5px;text-align:center;padding:10px 6px 6px;}
      #gd-component-drawer[data-card-mode="large"] .gd-component-icon {flex:0 0 36px;width:36px;height:36px;font-size:32px !important;line-height:36px !important;transform:none;margin-top:2px;}
      #gd-component-drawer[data-card-mode="large"] .gd-component-name {max-width:100%;font-size:11px;}
      #gd-component-drawer[data-card-mode="small"] .gd-component-item {height:34px;padding:4px 8px;}
      #gd-component-drawer .gd-component-empty { grid-column:1/-1; padding:22px 8px; color:#9aa2ad; text-align:center; font-size:12px; }
      #gd-component-drawer .gd-component-item { display:flex; align-items:center; gap:8px; min-width:0; padding:8px; border:1px solid transparent; border-radius:6px; background:#f7f8fa; color:#424b57; cursor:grab; text-align:left; font:12px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; }
      #gd-component-drawer .gd-component-item:hover { border-color:#b8d2f5; background:#eef5ff; }
      #gd-component-drawer .gd-component-item:active { cursor:grabbing; }
      #gd-component-drawer .gd-component-icon { display:inline-flex; align-items:center; justify-content:center; flex:0 0 17px; width:17px; height:19px; text-align:center; color:#718096; line-height:19px !important; vertical-align:middle; transform:none; align-self:center; }
      #gd-component-drawer .gd-component-name { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
      #gd-selection-highlight { position:absolute; display:none; z-index:20; pointer-events:none; border:2px solid #3985e8; background:rgba(57,133,232,.055); box-shadow:0 0 0 1px rgba(255,255,255,.8) inset; box-sizing:border-box; }
      #gd-selection-highlight:not(.is-editable),#gd-selection-highlight:not(.is-editable) * {pointer-events:none!important;}
      #gd-selection-highlight.is-editable { pointer-events:none; border-color:#1677e8; background:rgba(22,119,232,.045); }
      #gd-selection-highlight .gd-bbox-move,#gd-selection-highlight .gd-bbox-scale { display:none; position:absolute; pointer-events:auto; border:1px solid #1677e8; background:#fff; color:#1677e8; width:25px; height:25px; border-radius:50%; box-shadow:0 1px 5px #0003; cursor:grab; font:16px/1 sans-serif; align-items:center; justify-content:center; padding:0; }
      #gd-selection-highlight .gd-bbox-move { padding:0 0 4px 0; }
      #gd-selection-highlight.is-editable .gd-bbox-move { display:flex; left:50%; top:50%; transform:translate(-50%,-50%); background:#1677e8; color:#fff; border:2px solid #fff; width:29px; height:29px; }
      #gd-selection-highlight.is-move-only .gd-bbox-scale { display:none !important; }
      #gd-selection-highlight.is-editable .gd-bbox-scale { display:flex; right:-13px; bottom:-13px; cursor:nwse-resize; }
      #gd-selection-highlight .gd-selection-label { position:absolute; left:-2px; top:-22px; max-width:260px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; padding:2px 6px; background:#3985e8; color:#fff; border-radius:3px 3px 0 0; font:11px/18px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; }
      #gd-component-drawer .gd-component-icon { font-family:'GrootComponents',sans-serif !important; font-size:19px !important; line-height:1 !important; }
      /* 组件库卡片布局修正：统一图标字形尺寸、卡片盒模型与文字可见区域。 */
      #gd-component-drawer .gd-component-item,
      #gd-component-drawer .gd-component-icon,
      #gd-component-drawer .gd-component-name { box-sizing:border-box; }
      #gd-component-drawer[data-card-mode="large"] .gd-component-list {
        grid-auto-rows:88px;
        grid-template-columns:repeat(auto-fill,minmax(88px,1fr));
        align-content:start;
        gap:7px;
      }
      #gd-component-drawer[data-card-mode="large"] .gd-component-item {
        height:88px;
        min-height:88px;
        padding:7px 4px 6px;
        display:flex;
        flex-direction:column;
        align-items:center;
        justify-content:center;
        gap:4px;
        overflow:hidden;
      }
      #gd-component-drawer[data-card-mode="large"] .gd-component-icon {
        display:flex;
        flex:0 0 32px;
        width:32px;
        height:32px;
        margin:0;
        padding:0;
        align-items:center;
        justify-content:center;
        font-size:30px !important;
        line-height:32px !important;
        transform:none;
        align-self:center;
      }
      #gd-component-drawer[data-card-mode="large"] .gd-component-name {
        display:-webkit-box;
        width:100%;
        max-width:100%;
        min-height:26px;
        overflow:hidden;
        text-overflow:ellipsis;
        white-space:normal;
        overflow-wrap:anywhere;
        -webkit-box-orient:vertical;
        -webkit-line-clamp:2;
        text-align:center;
        font-size:11px;
        line-height:13px;
      }
      #gd-component-drawer[data-card-mode="small"] .gd-component-list {
        grid-auto-rows:38px;
        align-content:start;
        gap:5px;
      }
      #gd-component-drawer[data-card-mode="small"] .gd-component-item {
        display:flex;
        height:38px;
        min-height:38px;
        padding:4px 8px;
        flex-direction:row;
        align-items:center;
        justify-content:flex-start;
        gap:8px;
        overflow:hidden;
      }
      #gd-component-drawer[data-card-mode="small"] .gd-component-icon {
        display:flex;
        flex:0 0 19px;
        width:19px;
        height:19px;
        margin:0;
        padding:0;
        align-items:center;
        justify-content:center;
        font-size:19px !important;
        line-height:19px !important;
        transform:none;
        align-self:center;
      }
      #gd-component-drawer[data-card-mode="small"] .gd-component-name {
        display:block;
        min-width:0;
        line-height:18px;
        text-align:left;
        white-space:nowrap;
      }
      #gd-selection-highlight.is-editable .gd-bbox-x,#gd-selection-highlight.is-editable .gd-bbox-y { display:block; position:absolute; pointer-events:auto; background:white; border:1px solid #1677e8; border-radius:2px; padding:0; }
      #gd-selection-highlight .gd-bbox-x,#gd-selection-highlight .gd-bbox-y {display:none;}
      #gd-selection-highlight .gd-bbox-x {right:-4px;top:50%;transform:translateY(-50%);width:8px;height:20px;cursor:ew-resize;}
      #gd-selection-highlight .gd-bbox-y {bottom:-4px;left:50%;transform:translateX(-50%);width:20px;height:8px;cursor:ns-resize;}
      #gd-selection-highlight.is-editable .gd-bbox-scale {width:10px;height:10px;right:-5px;bottom:-5px;border-radius:1px;}
      #gd-selection-highlight.is-move-only:not(.is-text-width) .gd-bbox-x,#gd-selection-highlight.is-move-only .gd-bbox-y {display:none!important;}
      body.gd-design-active .gd-height-locked {height:var(--gd-viewport-height)!important;min-height:var(--gd-viewport-height)!important;max-height:var(--gd-viewport-height)!important;flex-shrink:0!important;}
      #gd-left-width-handle {display:none;position:absolute;right:0;top:0;bottom:0;width:6px;cursor:col-resize;z-index:25;touch-action:none;}
      body.gd-design-active #gd-left-width-handle {display:block;}
      #gd-left-width-handle:hover {background:#3985e8;}
      .gd-geometry-grid {display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0 12px;}
      .gd-geometry-grid label {display:flex;align-items:center;gap:6px;border:1px solid #dce2ea;border-radius:4px;padding:4px 6px;min-width:0;}
      .gd-geometry-grid input {width:100%;min-width:0;border:0;background:transparent;outline:none;font:inherit;}
      .gd-mode-button { position:absolute !important; z-index:21 !important; display:flex !important; align-items:center; justify-content:center; padding:0 10px !important; cursor:pointer !important; white-space:nowrap; right:auto !important; bottom:auto !important; min-width:76px; height:28px; border:1px solid #c9d7e8 !important; border-radius:5px !important; background:#fff !important; color:#27629b !important; box-shadow:0 2px 7px #0002; font-size:12px !important; }
      .gd-mode-button.is-active { background:#245fae !important; border-color:#245fae !important; color:#fff !important; }
    
      /* alpha.40 component library layout and popover fixes */
      #gd-component-drawer .gd-drawer-head{grid-template-columns:minmax(0,1fr) minmax(120px,min(34%,260px)) auto!important;gap:8px!important}
      #gd-component-drawer .gd-category-bar{width:100%;min-width:0;overflow:visible!important}
      #gd-component-drawer .gd-category-tabs{flex:1 1 auto;min-width:0}
      #gd-component-drawer .gd-card-modes{justify-self:stretch;min-width:0;width:100%;box-sizing:border-box;justify-content:flex-start}
      #gd-component-drawer .gd-category-manage{width:27px;height:27px;padding:0;border:0!important;background:transparent!important;display:grid;place-items:center;color:#64748b;font-size:0;box-shadow:none!important}
      #gd-component-drawer .gd-category-manage:hover{background:#edf4ff!important;color:#2868b2}
      #gd-component-drawer .gd-component-list>.gd-component-card-wrap{width:100%;min-width:0;min-height:0;box-sizing:border-box;align-self:stretch}
      #gd-component-drawer .gd-component-card-wrap>.gd-component-item{width:100%;min-width:0;box-sizing:border-box}
      #gd-component-drawer .gd-component-star.gd-component-remove{color:#d35b5b;font-size:19px;font-weight:600}
      .gd-category-pop.gd-category-pop-floating{position:fixed!important;z-index:2147483647!important;max-height:min(60vh,360px);overflow:auto}

      /* alpha.41: category UX state separation */
      .gd-category-pop-floating{
        width:210px;min-width:210px;max-width:min(260px,calc(100vw - 16px));
        padding:10px;background:#fff;border:1px solid #dfe4eb;border-radius:9px;
        box-shadow:0 8px 28px rgba(20,35,55,.18);color:#3f4854;font-size:12px;
        box-sizing:border-box;z-index:2147483647;isolation:isolate;
      }
      .gd-category-pop-floating .gd-category-pop-row{
        position:relative;display:flex;align-items:center;gap:8px;min-height:30px;
        padding:4px 24px 4px 7px;border-radius:5px;box-sizing:border-box;
      }
      .gd-category-pop-floating .gd-category-pop-row:hover{background:#f3f6fa}
      .gd-category-pop-floating .gd-category-delete{
        position:absolute;right:3px;top:50%;transform:translateY(-50%);
        width:20px;height:20px;padding:0;border:0;background:transparent;
        color:#d45b5b;opacity:0;cursor:pointer;border-radius:4px;
      }
      .gd-category-pop-floating .gd-category-pop-row:hover .gd-category-delete,
      .gd-category-pop-floating .gd-category-delete:focus{opacity:1}
      .gd-category-pop-floating .gd-category-pop-add{display:flex;flex-direction:column;gap:6px;margin-top:9px}
      .gd-category-pop-floating .gd-category-pop-add input{
        display:block;width:100%;height:31px;box-sizing:border-box;padding:0 8px;
        border:1px solid #d7dee8;border-radius:6px;outline:none;font-size:12px;
      }
      .gd-category-pop-floating .gd-category-pop-add input:focus{border-color:#7ba9e6;box-shadow:0 0 0 2px #3985e81a}
      .gd-category-pop-floating .gd-category-pop-add button{
        display:block;width:100%;height:29px;border:0;border-radius:6px;
        background:#edf4ff;color:#2868b2;font-size:18px;cursor:pointer;
      }
      .gd-category-pop-floating .gd-category-count{margin-left:auto;color:#8993a1;font-weight:500}
      .gd-category-pop-floating .gd-category-name-edit{width:100%;min-width:0;height:25px;box-sizing:border-box;border:1px solid #9bbbe5;border-radius:4px;padding:0 5px;font:inherit}
      .gd-category-pop-floating .gd-category-pop-row[draggable="true"]{cursor:grab}
      .gd-category-pop-floating .gd-category-pop-row.is-dragging{opacity:.35}
      .gd-category-pop-floating .gd-category-pop-row.is-drop-target{box-shadow:inset 0 2px #3985e8}
      #gd-component-drawer .gd-component-star{color:#8993a1}
      #gd-component-drawer .gd-component-star.is-marked{color:#8993a1!important;opacity:0!important}
      #gd-component-drawer .gd-component-star.gd-component-remove{color:#d45b5b;font-size:18px;font-weight:600}
      #gd-component-drawer .gd-component-star.gd-component-remove:hover{background:#fff1f1}

      /* alpha.42: picker layout is isolated from inherited label styles */
      .gd-category-picker-pop{
        position:fixed!important;display:block!important;width:216px!important;min-width:216px!important;
        max-width:calc(100vw - 16px)!important;max-height:min(320px,calc(100vh - 16px))!important;
        overflow-x:hidden!important;overflow-y:auto!important;overscroll-behavior:contain;
        padding:10px!important;box-sizing:border-box!important;
      }
      .gd-category-picker-pop .gd-category-picker-title{
        display:block!important;width:100%!important;min-width:0!important;
        margin:0 0 8px!important;padding:0 2px!important;line-height:20px!important;
        font-size:12px!important;font-weight:600!important;white-space:normal!important;
      }
      .gd-category-picker-pop .gd-category-picker-row{
        display:grid!important;grid-template-columns:20px minmax(0,1fr)!important;
        align-items:center!important;column-gap:8px!important;width:100%!important;
        min-height:30px!important;margin:0!important;padding:4px 5px!important;
        box-sizing:border-box!important;border-radius:5px!important;
        cursor:pointer!important;white-space:normal!important;
      }
      .gd-category-picker-pop .gd-category-picker-row:hover{background:#f3f6fa!important}
      .gd-category-picker-pop .gd-category-picker-row input[type="checkbox"]{
        display:block!important;position:static!important;float:none!important;
        width:14px!important;height:14px!important;min-width:14px!important;
        margin:0 auto!important;padding:0!important;justify-self:center!important;
      }
      .gd-category-picker-pop .gd-category-picker-name{
        display:block!important;min-width:0!important;width:auto!important;
        margin:0!important;padding:0!important;line-height:20px!important;
        text-align:left!important;word-break:break-word!important;overflow-wrap:anywhere!important;
      }

      #gd-workbench-left .gd-layer-actions{background:transparent!important;gap:3px}
      #gd-workbench-left .gd-layer-action{background:transparent!important}
      #gd-workbench-left .gd-layer-action:hover,#gd-workbench-left .gd-layer-action:focus-visible{background:#eef5ff!important;color:#246fc6}
      #gd-workbench-left .gd-layer-action:disabled{opacity:.35;cursor:default}
      #gd-workbench-right .gd-selected-meta{display:flex;align-items:center;justify-content:space-between;gap:6px}
      #gd-workbench-right .gd-presets-toggle{padding:3px 7px;border:1px solid #dce3ed;border-radius:4px;background:#fff;color:#53657e;font:11px inherit;cursor:pointer}
      .gd-presets-popover{position:fixed;z-index:2147483646;box-sizing:border-box;display:flex;flex-direction:column;overflow:auto;padding:5px;border:1px solid #dce3ed;border-radius:7px;background:#fff;color:#42516a;box-shadow:0 5px 20px #172a4924;font:12px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}
      .gd-presets-popover .gd-presets-head{display:flex;align-items:center;gap:7px;min-height:30px;padding:0 4px 4px;border-bottom:1px solid #edf0f4;font-weight:600}
      .gd-presets-popover .gd-presets-count{margin-left:auto;font-size:11px;font-weight:400;color:#98a2b3}
      .gd-presets-popover .gd-presets-list{display:flex;flex-direction:column;gap:2px;padding-top:4px}
      .gd-presets-popover .gd-presets-item{display:flex;align-items:center;gap:2px;min-height:31px;padding:1px 3px;border-radius:4px}
      .gd-presets-popover .gd-presets-item:hover{background:#f3f6fa}
      .gd-presets-popover .gd-presets-item.is-applied{background:#edf4ff;color:#246fc6}
      .gd-presets-popover .gd-presets-name{display:flex;align-items:center;flex:1;min-width:0;min-height:29px;padding:0 4px;cursor:pointer;outline-offset:-1px}
      .gd-presets-popover .gd-presets-name>span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
      .gd-presets-popover .gd-presets-icon,.gd-presets-popover .gd-presets-icon-spacer{display:inline-flex;align-items:center;justify-content:center;flex:0 0 23px;width:23px;height:23px;box-sizing:border-box;padding:0;border:0;border-radius:4px;background:transparent;color:#8996a8;cursor:pointer}
      .gd-presets-popover .gd-presets-icon:hover{color:#246fc6;background:#e6effc}
      .gd-presets-popover .gd-presets-icon.is-default{color:#e5aa31}
      .gd-presets-popover .gd-presets-icon.is-default svg{fill:currentColor}
      .gd-presets-popover .gd-presets-remove:hover{color:#ce4343;background:#fff0f0}
      .gd-presets-popover .gd-presets-icon:disabled{opacity:.35;cursor:default;background:transparent}
      .gd-presets-popover .gd-presets-rename{width:100%;min-width:0;box-sizing:border-box;padding:3px 4px;border:1px solid #9fc3f4;border-radius:3px;background:#fff;color:#334155;font:inherit;outline:none}
      .gd-presets-popover .gd-presets-status{padding:5px 7px;color:#b34848;font-size:11px;overflow-wrap:anywhere}
      .gd-presets-popover .gd-presets-status[hidden]{display:none}
      #gd-workbench-right .gd-param-icon[aria-label^="可编辑"].is-active{border-color:#9fc3f4;background:#e7f1ff;color:#1c68c3}

      #gd-selection-highlight.is-key-nudging{visibility:hidden!important;pointer-events:none!important}
      #gd-component-drawer .gd-bottom-tools{display:flex;align-items:center;justify-content:center;gap:3px;width:max-content;max-width:calc(100% - 24px);margin:0 auto;padding:4px 6px;border:1px solid rgba(255,255,255,.65);border-radius:16px;background:rgba(245,248,252,.72);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 5px 18px rgba(30,45,65,.14);pointer-events:auto}
      #gd-component-drawer .gd-bottom-tools button{pointer-events:auto;flex:0 0 auto;margin:0;height:34px;padding:0 12px;border:1px solid transparent;border-radius:18px;background:transparent;box-shadow:none;color:#8c99a9;cursor:pointer;font:12px inherit;transition:background .15s,color .15s,border-color .15s}
      #gd-component-drawer .gd-bottom-tools button:hover,#gd-component-drawer .gd-bottom-tools button:focus-visible,#gd-component-drawer.is-open .gd-drawer-toggle,#gd-component-drawer.has-image-tools .gd-images-toggle{background:rgba(255,255,255,.48);border-color:rgba(200,215,235,.7);color:#344052;box-shadow:none}
      #gd-component-drawer .gd-image-tools{position:absolute;left:50%;bottom:43px;transform:translateX(-50%);width:370px;max-width:calc(100vw - 60px);max-height:70vh;overflow:auto;pointer-events:auto;box-sizing:border-box;background:#fff;border:1px solid #dce3ed;border-radius:8px;padding:12px;box-shadow:0 5px 24px #16294026;color:#42516a;font:12px/1.5 sans-serif}
      #gd-component-drawer .gd-image-tools[hidden]{display:none}
      .gd-image-tools-head,.gd-image-tools-fields,.gd-image-tools-actions,.gd-image-tools-result{display:flex;align-items:center;gap:7px;margin-bottom:9px}
      .gd-image-tools-head strong{flex:1}.gd-image-tools-fields label{display:flex;align-items:center;gap:4px;min-width:0;flex:1}.gd-image-tools-fields input{width:100%;min-width:0;box-sizing:border-box}
      .gd-image-tools button,.gd-image-tools input{border:1px solid #dce3ed;border-radius:4px;padding:4px 6px;background:#fff;color:#405879;font:inherit}
      .gd-image-tools-actions{justify-content:space-between}.gd-image-tools-sources{display:flex;gap:6px}.gd-image-tools-fields label:last-child{flex:1.5}.gd-image-tools-fields [data-image-swatch]{flex:0 0 23px;width:23px;height:23px;padding:0}.gd-image-tools-fields [data-image-color]{font-size:10px}
      .gd-image-tools button{cursor:pointer;white-space:nowrap}.gd-image-tools button:disabled{opacity:.4;cursor:default}
      .gd-image-tools-preview{display:flex;justify-content:center;align-items:center;min-height:75px;max-height:170px;overflow:auto;background:#f3f5f8;border:1px solid #e3e8ef;border-radius:4px;margin-bottom:9px;padding:6px}
      .gd-image-tools-preview canvas{max-width:100%;max-height:150px;object-fit:contain;width:auto;height:auto}
      .gd-image-tools-result input{min-width:0;flex:1;width:0}.gd-image-tools-status{font-size:11px;color:#718198;overflow-wrap:anywhere}
      #gd-workbench-right .gd-file-placeholder{padding:0 4px;height:25px;flex:0 0 auto;border:1px solid #dce3ed;background:#fff;border-radius:4px;color:#637791;font-size:10px;cursor:pointer;white-space:nowrap}
      #gd-workbench-right .gd-text-align-icons{display:flex;min-width:0;gap:1px;flex:1;justify-content:flex-end}
      #gd-workbench-right .gd-text-align-icons button{display:inline-flex;align-items:center;justify-content:center;flex:1;min-width:20px;height:25px;border:0;border-radius:3px;padding:1px;background:transparent;color:#7d8999;cursor:pointer}
      #gd-workbench-right .gd-text-align-icons button.is-active{background:#e7f0ff;color:#246fc6}
      #gd-workbench-right .gd-geometry-grid label{white-space:nowrap;font-size:10px}

      #gd-selection-highlight .gd-bbox-move-pad{display:none;position:absolute;left:50%;top:50%;width:56px;height:56px;transform:translate(-50%,-50%);pointer-events:none}
      #gd-selection-highlight.is-editable .gd-bbox-move-pad{display:block}
      #gd-selection-highlight.is-editable .gd-bbox-move{width:20px;height:20px;padding:0;border:0;background:transparent;box-shadow:none;color:#1677e8;touch-action:none}
      #gd-selection-highlight .gd-bbox-move::before{content:"";display:block;width:8px;height:8px;border-radius:50%;background:#fff;border:1px solid #1677e8;box-sizing:border-box}
      #gd-selection-highlight .gd-bbox-arrow{position:absolute;display:flex;align-items:center;justify-content:center;pointer-events:auto;width:18px;height:18px;border:0;background:transparent;color:#1677e8;border-radius:4px;padding:0;cursor:grab;touch-action:none}
      #gd-selection-highlight .gd-bbox-arrow svg{pointer-events:none;overflow:visible;}
      #gd-selection-highlight .gd-bbox-arrow-up{left:19px;top:0}
      #gd-selection-highlight .gd-bbox-arrow-right{right:0;top:19px}
      #gd-selection-highlight .gd-bbox-arrow-down{left:19px;bottom:0}
      #gd-selection-highlight .gd-bbox-arrow-left{left:0;top:19px}
      #gd-selection-highlight .gd-bbox-edge{display:none;position:absolute;pointer-events:auto;background:#fff;border:1px solid #1677e8;padding:0;border-radius:2px;touch-action:none}
      #gd-selection-highlight.is-editable .gd-bbox-edge{display:block}
      #gd-selection-highlight .gd-bbox-edge-left{left:-4px;top:50%;transform:translateY(-50%);width:8px;height:20px;cursor:ew-resize}
      #gd-selection-highlight .gd-bbox-edge-top{top:-4px;left:50%;transform:translateX(-50%);width:20px;height:8px;cursor:ns-resize}
      #gd-selection-highlight.is-move-only:not(.is-text-width) .gd-bbox-edge-left,#gd-selection-highlight.is-move-only .gd-bbox-edge-top{display:none!important}
`;

    return { left: left, right: right, drawer: drawer, highlight: highlight, style: style };
  }

  var canvasPrefs={density:2,mode:'full',width:375,height:812,fit:true,zoom:1,panX:0,panY:0,wheelMode:'ctrl'};
  try {
    var savedCanvas=JSON.parse(localStorage.getItem('gd-canvas-v1')||'null');
    if(savedCanvas){
      canvasPrefs.density=savedCanvas.density===1?1:2;
      canvasPrefs.mode=savedCanvas.mode==='half'||(!savedCanvas.mode&&Number(savedCanvas.height)>0&&Number(savedCanvas.height)<=650)?'half':'full';
      canvasPrefs.width=375;
      canvasPrefs.height=canvasPrefs.mode==='half'?600:812;
      canvasPrefs.zoom=Number.isFinite(savedCanvas.zoom)&&savedCanvas.zoom>0?savedCanvas.zoom:1;
      canvasPrefs.fit=savedCanvas.fit!==false;canvasPrefs.wheelMode=savedCanvas.wheelMode==='wheel'?'wheel':'ctrl';
      canvasPrefs.panX=Number.isFinite(savedCanvas.panX)&&savedCanvas.panX>0?savedCanvas.panX:0;
      canvasPrefs.panY=Number.isFinite(savedCanvas.panY)&&savedCanvas.panY>0?savedCanvas.panY:0;
    }
  } catch (_) {}
  function saveCanvas(){
    try { localStorage.setItem('gd-canvas-v1',JSON.stringify({density:canvasPrefs.density,mode:canvasPrefs.mode,zoom:canvasPrefs.zoom,fit:canvasPrefs.fit,wheelMode:canvasPrefs.wheelMode,panX:canvasPrefs.panX,panY:canvasPrefs.panY})); } catch (_) {}
  }
  function displayNumber(n){return Math.round(Number(n)*canvasPrefs.density);}
  function snapNumber(n){return displayNumber(n)/canvasPrefs.density;}
  var designPresetEngine=window.GrootModules.componentPresets({storage:localStorage,onWarning:function(error){console.warn('[Groot Presets]',error);}});
  if(!hasModuleMethods(designPresetEngine,['compose','create','entries','get','list','merge','remove','rename','set','setDefault','supports','validPath']))throw Error('[Groot Design] 共享预设模块缺少必要接口。');
  var ui = createPanel();
  api.ui = ui;
  var uiModule = window.GrootModules && window.GrootModules.ui;
  if (typeof uiModule !== 'function') {
    throw new Error('[Groot Design] CDN UI 修改模块未正确注册。');
  }
  var cleanupLegacyHelpers = uiModule({ api: api, $: $, $$: $$ });
  if (typeof cleanupLegacyHelpers === 'function') api.cleanupFns.push(cleanupLegacyHelpers);

  var viewportModule = window.GrootModules && window.GrootModules.viewport;
  if (typeof viewportModule !== 'function') {
    throw new Error('[Groot Design] CDN 画布模块未正确注册。');
  }
  viewportModule({
    iframe: iframe,
    center: center,
    api: api,
    canvasPrefs: canvasPrefs,
    cleanups: api.cleanupFns,
    $: $,
    $$: $$,
    saveAttr: saveAttr,
    restoreAttr: restoreAttr,
    listen: function (target, type, handler, options) {
      if (!target) return;
      target.addEventListener(type, handler, options);
      api.cleanupFns.push(function () { target.removeEventListener(type, handler, options); });
    },
    saveCanvas: saveCanvas,
    normalizeImagePreviewUrl: normalizeImagePreviewUrl,
    renderInspector: renderInspector,
    updateHighlight: updateHighlight,
    getGeometryElement: getGeometryElement
  });
  document.head.appendChild(ui.style);
  leftHost.appendChild(ui.left);
  mainTool.appendChild(ui.right);
  center.appendChild(ui.drawer);
  center.appendChild(ui.highlight);


  var pageList = $('.gd-page-list', ui.left);
  var layerFilterInput=$('.gd-layer-filter',ui.left),layerFilterQuery='',layerTypeFilters=new Set();
  if(layerFilterInput)layerFilterInput.addEventListener('input',function(){layerFilterQuery=String(layerFilterInput.value||'').trim().toLowerCase();renderLayers();});
  $$('.gd-layer-type-filter',ui.left).forEach(function(button){
    button.textContent='';
    button.addEventListener('click',function(){var type=button.dataset.filterType;if(layerTypeFilters.has(type))layerTypeFilters.delete(type);else layerTypeFilters.add(type);button.classList.toggle('is-active',layerTypeFilters.has(type));button.setAttribute('aria-pressed',String(layerTypeFilters.has(type)));renderLayers();});
  });
  var collapseLayerButton=$('.gd-layer-collapse-all',ui.left);
  if(collapseLayerButton)collapseLayerButton.addEventListener('click',function(){if(typeof api.collapseSelectedLayers==='function')api.collapseSelectedLayers();});
  var layerList = $('.gd-layer-list', ui.left);
  var pageSection = $('.gd-page-section', ui.left);
  var pageCount = $('.gd-page-count', ui.left);
  var layerCount = $('.gd-layer-count', ui.left);
  var layerImportButton = $('.gd-layer-import', ui.left);
  var layerSection = $('.gd-layer-section', ui.left);
  var inspectorBody = $('.gd-inspector-body', ui.right);
  var drawerToggle = $('.gd-drawer-toggle', ui.drawer);
  var drawerContent = $('.gd-drawer-content', ui.drawer);
  var componentList = $('.gd-component-list', ui.drawer);
  var componentSearch = $('.gd-component-search', ui.drawer);
  function hasOSFiles(event) {
    var types = event && event.dataTransfer && event.dataTransfer.types;
    return !!types && Array.prototype.indexOf.call(types, 'Files') >= 0;
  }
  function parseSelectedCutFiles(files, source) {
    api.importCutFiles(files, source).catch(function (error) {
      console.error('[Groot Design] 切图解析失败：', error);
      window.alert('切图解析失败：' + error.message);
    });
  }
  if (layerImportButton) {
    layerImportButton.addEventListener('click', async function () {
      if(historyPreview||previewBusy)return;
      layerImportButton.disabled=true;
      try{
        var importer=window.GrootCutImport || window.GrootModules&&window.GrootModules.cutImport;
        if(!isCutImportReady(importer))importer=await loadCutImportModule();
        if(historyPreview||previewBusy||window[GLOBAL_KEY]!==api)return;
        if(typeof importer.toggle==='function')importer.toggle();else importer.open();
        layerImportButton.classList.toggle('is-open');
      }catch(error){console.error('[Groot Design] 批量导入加载失败',error);window.alert(error.message);}
      finally{layerImportButton.disabled=false;}
    });
  }
  if (layerList) {
    layerList.addEventListener('dragenter', function (event) {
      if (!hasOSFiles(event)) return;
      event.preventDefault();
      layerSection.classList.add('is-file-importing');
    });
    layerList.addEventListener('dragover', function (event) {
      if (!hasOSFiles(event)) return;
      event.preventDefault();
      event.stopPropagation();
      if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
      layerSection.classList.add('is-file-importing');
    });
    layerList.addEventListener('dragleave', function (event) {
      if (!hasOSFiles(event)) return;
      if (event.relatedTarget && layerList.contains(event.relatedTarget)) return;
      layerSection.classList.remove('is-file-importing');
    });
    layerList.addEventListener('drop', function (event) {
      if (!hasOSFiles(event)) return;
      event.preventDefault();
      event.stopPropagation();
      layerSection.classList.remove('is-file-importing');
      var files = event.dataTransfer && event.dataTransfer.files;
      if (files && files.length) parseSelectedCutFiles(files, '拖入图层栏');
    });
  }
  var cardMode = 'large';
  try { if(localStorage.getItem('gd-component-card-mode')==='small')cardMode='small'; } catch (_) {}
  function setCardMode(mode) {
    cardMode=mode==='small'?'small':'large';
    ui.drawer.dataset.cardMode=cardMode;
    $$('[data-card-mode]',ui.drawer).forEach(function(b){var active=b.dataset.cardMode===cardMode;b.classList.toggle('is-active',active);b.setAttribute('aria-pressed',String(active));});
    try {localStorage.setItem('gd-component-card-mode',cardMode);} catch (_) {}
  }
  $$('[data-card-mode]',ui.drawer).forEach(function(b){b.addEventListener('click',function(){setCardMode(b.dataset.cardMode);});});
  setCardMode(cardMode);
  var splitter = $('.gd-page-splitter', ui.left);
  var modeButton = document.createElement('button');

  modeButton.type = 'button';
  modeButton.className = 'gd-mode-button';
  modeButton.textContent = '设计模式';
  center.appendChild(modeButton);
  center.style.position = 'relative';

  function findZoomControl() {
    var exact = $('#groot-ui-zoom-number', center) || $('#groot-ui-zoom-number');
    if (exact) return exact;
    var nodes = $$('.iqTTwr *', root).filter(function (el) {
      if (el.children.length > 1) return false;
      return /^\d{1,3}(?:\.\d+)?%$/.test((el.textContent || '').trim());
    });
    return nodes[0] || null;
  }

  function placeModeButton() {
    modeButton.style.setProperty('left','auto','important');
    modeButton.style.setProperty('right','12px','important');
    modeButton.style.top = '12px';
    modeButton.style.width = 'auto';
    modeButton.style.height = '28px';
    ui.right.style.top = '0';
  }


  var COMMON_COMPONENT_KEYS = ['groot-div','liveGrootCommonButtonTask','liveGrootLiveImage','vodGrootVodTextComponent'];
  function addCommonComponentByName(key,name){if(/占位|标签|我的任务/.test(String(name||''))&&COMMON_COMPONENT_KEYS.indexOf(key)<0)COMMON_COMPONENT_KEYS.push(key);}
  function addCommonComponentByName(key,name){if(/占位|标签|我的任务/.test(String(name||''))&&COMMON_COMPONENT_KEYS.indexOf(key)<0)COMMON_COMPONENT_KEYS.push(key);}
  var categoryState={categories:[],assignments:{}};
  try{var saved=JSON.parse(localStorage.getItem('gd-component-categories-v1')||'null');if(saved&&Array.isArray(saved.categories))categoryState=saved;}catch(_){}
  categoryState.categories=(categoryState.categories||[]).filter(function(c){return c&&c.id;}).slice(0,8);
  categoryState.assignments=categoryState.assignments||{};
  var activeComponentCategory='all',categoryPopover=null;
  function saveCategoryState(){try{localStorage.setItem('gd-component-categories-v1',JSON.stringify(categoryState));}catch(_){}}
  function componentInCategory(key,id){return id==='all'||(id==='common'?COMMON_COMPONENT_KEYS.indexOf(key)>=0:(categoryState.assignments[key]||[]).indexOf(id)>=0);}
  function closeCategoryPopover(){if(categoryPopover){categoryPopover.remove();categoryPopover=null;}}
  try{var preferredCategory=localStorage.getItem('gd-component-active-category-v1');if(preferredCategory==='all'||preferredCategory==='common'||categoryState.categories.some(function(c){return c.id===preferredCategory;}))activeComponentCategory=preferredCategory;}catch(_){}
  function renderCategoryTabs(){var tabs=$('.gd-category-tabs',ui.drawer);if(!tabs)return;tabs.innerHTML='';[{id:'all',name:'全部'},{id:'common',name:'常用'}].concat(categoryState.categories).forEach(function(c){var b=document.createElement('button');b.type='button';b.className='gd-category-tab'+(activeComponentCategory===c.id?' is-active':'');b.dataset.categoryId=c.id;b.textContent=c.name;b.title=c.name;b.addEventListener('click',function(){activeComponentCategory=c.id;try{localStorage.setItem('gd-component-active-category-v1',c.id);}catch(_){}renderCategoryTabs();filterComponents();});tabs.appendChild(b);});}
  function showCategoryManager(){
    closeCategoryPopover();
    var trigger=$('.gd-category-manage',ui.drawer);if(!trigger)return;
    var pop=document.createElement('div');pop.className='gd-category-pop gd-category-pop-floating gd-category-manager-pop';
    var rect=trigger.getBoundingClientRect();
    pop.style.left=Math.max(8,Math.min(rect.left,window.innerWidth-226))+'px';
    pop.style.top=Math.max(8,Math.min(rect.bottom+6,window.innerHeight-260))+'px';
    pop.addEventListener('pointerdown',function(e){e.stopPropagation();});
    pop.addEventListener('click',function(e){e.stopPropagation();});
    var head=document.createElement('div');head.style.cssText='display:flex;align-items:center;gap:8px;margin-bottom:8px;font-weight:600';
    var heading=document.createElement('span');heading.textContent='分类管理';head.appendChild(heading);
    var count=document.createElement('span');count.className='gd-category-count';head.appendChild(count);pop.appendChild(head);
    function refreshCount(){count.textContent=categoryState.categories.length+'/8';}
    function commitName(input,id){
      var value=input.value.trim();
      if(!value)return false;
      if(categoryState.categories.some(function(c){return c.id!==id&&c.name===value;})){input.focus();return false;}
      var target=categoryState.categories.find(function(c){return c.id===id;});
      if(target){target.name=value;saveCategoryState();renderCategoryTabs();filterComponents();}
      return true;
    }
    function renderRows(){
      $$('.gd-category-manager-row',pop).forEach(function(n){n.remove();});
      categoryState.categories.forEach(function(c,index){
        var row=document.createElement('div');row.className='gd-category-pop-row gd-category-manager-row';row.draggable=true;row.dataset.categoryId=c.id;
        var name=document.createElement('span');name.textContent=c.name;name.style.cssText='min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';name.title='双击编辑分类名称';row.appendChild(name);
        var del=document.createElement('button');del.type='button';del.className='gd-category-delete';del.textContent='×';del.title='删除分类';
        del.addEventListener('click',function(e){e.stopPropagation();categoryState.categories=categoryState.categories.filter(function(x){return x.id!==c.id;});Object.keys(categoryState.assignments).forEach(function(k){categoryState.assignments[k]=(categoryState.assignments[k]||[]).filter(function(id){return id!==c.id;});});if(activeComponentCategory===c.id)activeComponentCategory='all';saveCategoryState();renderCategoryTabs();filterComponents();renderRows();refreshCount();});
        row.appendChild(del);
        name.addEventListener('dblclick',function(e){
          e.stopPropagation();var input=document.createElement('input');input.className='gd-category-name-edit';input.maxLength=8;input.value=c.name;name.replaceWith(input);input.focus();input.select();
          function finish(){if(!commitName(input,c.id)){input.focus();return;}renderRows();}
          input.addEventListener('keydown',function(ev){if(ev.key==='Enter'){ev.preventDefault();finish();}else if(ev.key==='Escape')renderRows();});
          input.addEventListener('blur',finish);
        });
        row.addEventListener('dragstart',function(e){e.dataTransfer.setData('text/plain',c.id);e.dataTransfer.effectAllowed='move';row.classList.add('is-dragging');});
        row.addEventListener('dragend',function(){row.classList.remove('is-dragging');$$('.is-drop-target',pop).forEach(function(x){x.classList.remove('is-drop-target');});});
        row.addEventListener('dragover',function(e){e.preventDefault();e.dataTransfer.dropEffect='move';row.classList.add('is-drop-target');});
        row.addEventListener('dragleave',function(){row.classList.remove('is-drop-target');});
        row.addEventListener('drop',function(e){
          e.preventDefault();var fromId=e.dataTransfer.getData('text/plain'),from=categoryState.categories.findIndex(function(x){return x.id===fromId;}),to=categoryState.categories.findIndex(function(x){return x.id===c.id;});
          if(from<0||to<0||from===to)return;var moved=categoryState.categories.splice(from,1)[0];categoryState.categories.splice(to,0,moved);saveCategoryState();renderCategoryTabs();renderRows();refreshCount();
        });
        pop.insertBefore(row,addRow);
      });
    }
    var addRow=document.createElement('div');addRow.className='gd-category-pop-add';
    var input=document.createElement('input');input.maxLength=8;input.placeholder='分类名称';input.setAttribute('aria-label','分类名称');
    var add=document.createElement('button');add.type='button';add.textContent='＋';add.title='新增分类';
    function addCategory(){
      var value=input.value.trim();if(!value||categoryState.categories.length>=8||categoryState.categories.some(function(c){return c.name===value;}))return;
      categoryState.categories.push({id:'cat-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,5),name:value});
      saveCategoryState();renderCategoryTabs();filterComponents();input.value='';renderRows();refreshCount();input.focus();
    }
    add.addEventListener('click',addCategory);
    input.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();addCategory();}else if(e.key==='Escape'){input.value='';input.blur();}});
    addRow.appendChild(input);addRow.appendChild(add);pop.appendChild(addRow);
    document.body.appendChild(pop);categoryPopover=pop;refreshCount();renderRows();
  }
  function showComponentCategories(key,wrap){
    closeCategoryPopover();
    var pop=document.createElement('div');pop.className='gd-category-pop gd-category-pop-floating gd-category-picker-pop';
    pop.addEventListener('pointerdown',function(e){e.stopPropagation();});
    pop.addEventListener('click',function(e){e.stopPropagation();});
    var title=document.createElement('div');title.className='gd-category-picker-title';
    title.textContent=api.componentNameMap.get(key)||'组件';pop.appendChild(title);
    categoryState.categories.forEach(function(c){
      var row=document.createElement('div');row.className='gd-category-picker-row';row.setAttribute('role','group');
      var check=document.createElement('input');check.type='checkbox';check.checked=(categoryState.assignments[key]||[]).indexOf(c.id)>=0;
      check.setAttribute('aria-label',c.name);
      check.addEventListener('change',function(){
        var ids=categoryState.assignments[key]||[];
        categoryState.assignments[key]=check.checked?ids.concat(c.id):ids.filter(function(id){return id!==c.id;});
        saveCategoryState();
      });
      var name=document.createElement('span');name.className='gd-category-picker-name';name.textContent=c.name;
      row.addEventListener('click',function(e){if(e.target!==check){check.checked=!check.checked;check.dispatchEvent(new Event('change',{bubbles:false}));}});
      row.appendChild(check);row.appendChild(name);pop.appendChild(row);
    });
    if(!categoryState.categories.length){var empty=document.createElement('div');empty.textContent='暂无自定义分类';empty.style.cssText='color:#8993a1;padding:8px 2px';pop.appendChild(empty);}
    document.body.appendChild(pop);categoryPopover=pop;
    /* 先取得真实尺寸，再将浮层完整限制在视口内。 */
    var rect=wrap.getBoundingClientRect(),pr=pop.getBoundingClientRect(),gap=6,pad=8;
    var left=rect.right-pr.width;
    if(left<pad)left=Math.max(pad,Math.min(rect.left,window.innerWidth-pr.width-pad));
    var top=rect.bottom+gap;
    if(top+pr.height>window.innerHeight-pad)top=rect.top-pr.height-gap;
    top=Math.max(pad,Math.min(top,window.innerHeight-pr.height-pad));
    left=Math.max(pad,Math.min(left,window.innerWidth-pr.width-pad));
    pop.style.left=Math.round(left)+'px';pop.style.top=Math.round(top)+'px';
  }
  function removeComponentFromActiveCategory(key){
    if(activeComponentCategory!=='all'&&activeComponentCategory!=='common'){categoryState.assignments[key]=(categoryState.assignments[key]||[]).filter(function(id){return id!==activeComponentCategory;});saveCategoryState();}
    filterComponents();
  }
  /* 候选树位于 Shadow DOM，不能继承图层图标的 ::before 规则。
     优先读取 CDN 字码表，再从已渲染的原生图标提取实际字形，最后使用筛选栏已验证的三个字码。 */
  api.getComponentIconGlyph=function(key){
    key=String(key||'');
    var uiModule=window.GrootModules&&window.GrootModules.ui||{}, map=uiModule.componentIconMap||{};
    var font=uiModule.componentIconFontFamily||'GrootComponents';
    var code=map instanceof Map?map.get(key):map[key];
    if(typeof code==='number'&&code>0&&code<=0x10FFFF)return {text:String.fromCodePoint(code),font:font};
    if(typeof code==='string'&&code){
      if(/^(?:0x|U\+|\\u)[0-9a-f]+$/i.test(code))return {text:String.fromCodePoint(parseInt(code.replace(/^(?:0x|U\+|\\u)/i,''),16)),font:font};
      if(code.length===1)return {text:code,font:font};
    }
    var candidates=$$('[data-groot-key]',ui.left).concat($$('[data-groot-key]',ui.drawer),$$('[data-groot-key]',leftNative));
    for(var i=0;i<candidates.length;i++){
      if(candidates[i].getAttribute('data-groot-key')!==key)continue;
      var el=$('i',candidates[i]);if(!el)continue;
      var pseudo=getComputedStyle(el,'::before'),content=pseudo.content;
      if(content&&content!=='none'&&content!=='normal'&&content!=='""'&&content!=="''"){
        var text=content.replace(/^["']|["']$/g,'');
        if(text.length===1||text.length===2&&text.codePointAt(0)>0xFFFF)return {text:text,font:pseudo.fontFamily||font};
      }
      var inner=(el.textContent||'').trim();if(inner.length===1)return {text:inner,font:getComputedStyle(el).fontFamily||font};
    }
    var fallback={'groot-div':LAYER_FILTER_ICON_CODES.container,'liveGrootCommonButtonTask':LAYER_FILTER_ICON_CODES.button,'vodGrootVodTextComponent':LAYER_FILTER_ICON_CODES.text};
    if(fallback[key])return {text:String.fromCodePoint(fallback[key]),font:'GrootComponents'};
    return {text:/image|picture|img/i.test(key)?'▧':/video|pag|player/i.test(key)?'▷':/tab|carousel/i.test(key)?'▤':'◇',font:'sans-serif',fallback:true};
  };
  function buildComponentDrawer() {
    var sourceItems = $$('.iNkLiy[data-groot-key]', leftNative);
    /* 直接使用 CDN UI 模块导出的唯一图标字码表，不克隆 DOM、不维护第二份映射。 */
    var iconMap = (window.GrootModules && window.GrootModules.ui && window.GrootModules.ui.componentIconMap) || {};
    var iconFont = (window.GrootModules && window.GrootModules.ui && window.GrootModules.ui.componentIconFontFamily) || 'GrootComponents';
    var filterGlyphKeys = { container: 'groot-div', button: 'liveGrootCommonButtonTask', text: 'vodGrootVodTextComponent' };
    $$('.gd-layer-type-filter',ui.left).forEach(function(button){
      var code = iconMap[filterGlyphKeys[button.dataset.filterType]];
      if (typeof code !== 'number') { button.textContent = ''; return; }
      button.textContent = String.fromCodePoint(code);
      button.style.fontFamily = '"' + iconFont + '",sans-serif';
      button.style.fontSize = '20px';
      button.style.lineHeight = '1';
    });
    componentList.innerHTML = '';
    api.componentNameMap.clear();
    sourceItems.forEach(function (source) {
      var key = source.getAttribute('data-groot-key');
      var nameEl = $('.jrbePZ', source);
      var iconEl = $('i', source);
      var name = (nameEl && (nameEl.getAttribute('title') || nameEl.textContent.trim())) || key;
      if (!key) return;
      api.componentNameMap.set(key, name);
      addCommonComponentByName(key,name);

      var item = document.createElement('button');
      item.type = 'button';
      item.className = 'gd-component-item';
      item.draggable = true;
      item.dataset.grootKey = key;
      item.setAttribute('data-groot-key', key);

      var icon = document.createElement('i');
      icon.className = 'gd-component-icon ' + (iconEl ? iconEl.className : '');
      var label = document.createElement('span');
      label.className = 'gd-component-name';
      label.textContent = name;
      item.appendChild(icon);
      item.appendChild(label);

      item.addEventListener('dragstart', function (event) {
        if (!event.dataTransfer) return;
        event.dataTransfer.setData('grootKey', key);
        event.dataTransfer.setData('application/x-groot-component', key);
        event.dataTransfer.effectAllowed = 'copy';
        api.draggedLayer = null;
        api.draggedComponent = key;
      });
      item.addEventListener('dragend', function () { api.draggedComponent = null; scheduleRender(60); });
      var wrap=document.createElement('div');wrap.className='gd-component-card-wrap';wrap.appendChild(item);
      var star=document.createElement('button');star.type='button';star.className='gd-component-star';
      function syncCardAction(){
        star.classList.remove('gd-component-remove','is-marked');
        if(activeComponentCategory==='all'){star.textContent='★';star.title='添加到分类';star.style.display='';}
        else if(activeComponentCategory==='common'){star.textContent='';star.title='';star.style.display='none';}
        else{star.textContent='×';star.title='从当前分类移除';star.classList.add('gd-component-remove');star.style.display='';}
      }
      star.addEventListener('click',function(e){
        e.preventDefault();e.stopPropagation();
        if(activeComponentCategory==='all')showComponentCategories(key,wrap);
        else if(activeComponentCategory!=='common')removeComponentFromActiveCategory(key);
      });
      wrap.appendChild(star);wrap._gdSyncCategoryAction=syncCardAction;syncCardAction();componentList.appendChild(wrap);
    });
    renderCategoryTabs();
    filterComponents();
  }

  function filterComponents() {
    var query = (componentSearch.value || '').trim().toLowerCase();
    var visible = 0;
    $$('.gd-component-card-wrap', componentList).forEach(function (wrap) {
      var item=$('.gd-component-item',wrap);
      var match = (!query || item.textContent.toLowerCase().indexOf(query) >= 0 ||
        (item.dataset.grootKey || '').toLowerCase().indexOf(query) >= 0) && componentInCategory(item.dataset.grootKey,activeComponentCategory);
      wrap.style.display = match ? '' : 'none';
      if(wrap._gdSyncCategoryAction)wrap._gdSyncCategoryAction();
      if (match) visible++;
    });
    var empty = $('.gd-component-empty', componentList);
    if (!empty) {
      empty = document.createElement('div');
      empty.className = 'gd-component-empty';
      empty.textContent = '没有匹配的组件';
      componentList.appendChild(empty);
    }
    empty.style.display = visible ? 'none' : 'block';
  }

  function getLayerEntries() {
    var records = getCurrentRecords();
    var keys = Object.keys(records);
    var vueOrder = new Map();
    getVueInstanceEntries().forEach(function (entry, index) {
      vueOrder.set(String(entry[0]), index);
    });
    return keys.map(function (key, index) {
      return { key: key, record: records[key], originalIndex: index };
    }).filter(function (item) {
      return item.record && typeof item.record === 'object';
    }).sort(function (a, b) {
      var ai = vueOrder.has(a.key) ? vueOrder.get(a.key) : 100000 + a.originalIndex;
      var bi = vueOrder.has(b.key) ? vueOrder.get(b.key) : 100000 + b.originalIndex;
      return ai - bi;
    });
  }

  function componentDisplayName(record) {
    var key = record && record.grootKey;
    return api.componentNameMap.get(key) || (record && (record.componentName || record.typeName || record.name)) || '组件';
  }

  function layerName(record, key) {
    var alias = record && ((record.data && record.data.aliasName) || record.aliasName || record.layerName || record.alias || record.name);
    var component = componentDisplayName(record);
    alias = String(alias || '').trim().replace(/\s+@rich(?:=\[[^\]]+\])?$/, '');
    component = String(component || '组件').trim();
    if (alias && alias !== component) return alias + ' (' + component + ')';
    return alias || component || '组件';
  }

  function vueSet(target, key, value) {
    if (!target) return;
    var VueCtor = (root.__vue__ && root.__vue__.$options && root.__vue__.$options._base) ||
      (store._vm && store._vm.constructor) || window.Vue;
    if (VueCtor && typeof VueCtor.set === 'function') VueCtor.set(target, key, value);
    else target[key] = value;
  }

  function cssEscape(value) {
    return window.CSS && CSS.escape ? CSS.escape(String(value)) : String(value).replace(/[^a-zA-Z0-9_-]/g, '\\$&');
  }

  function nativeTreeNodeForKey(key) {
    var selector = '[data-instance-key="' + cssEscape(key) + '"]';
    var candidates = $$(selector, nativeStructure);
    return candidates.find(function (el) { return el.classList.contains('custom-tree-node') || el.closest('.el-tree-node'); }) || candidates[0] || null;
  }

  function invokeNativeTreeAction(key, action) {
    var node = nativeTreeNodeForKey(key);
    if (!node) return false;
    var selector = action === 'duplicate' ? '.ivu-icon-md-copy' : '.ivu-icon-md-close-circle';
    var icon = $(selector, node);
    if (!icon) { var treeNode = node.closest && node.closest('.el-tree-node'); icon = treeNode && $(selector, treeNode); }
    if (!icon) return false;
    var clickTarget = icon;
    if (clickTarget && typeof clickTarget.click === 'function') {
      clickTarget.click();
      return true;
    }
    return false;
  }

  function renameLayer(key, label) {
    var record = getCurrentRecords()[key];
    if (!record) return;
    var next=cloneStructure(getCurrentRecords());
    var oldAlias=String(record.data&&record.data.aliasName||'');var marker=oldAlias.match(/\s+@rich(?:=\[[^\]]+\])?$/);var newAlias=String(label||'').trim();if(marker&&!/\s+@rich(?:=\[[^\]]+\])?$/.test(newAlias))newAlias+=marker[0];next[key].data=Object.assign({},next[key].data,{aliasName:newAlias});
    store.commit('viewport/setInstanceSetting',next);
    try {
      var entry = getVueInstanceEntries().find(function (item) { return String(item[0]) === String(key); });
      var el = entry && getInstanceElement(entry[1]);
      if (entry && entry[1] && typeof entry[1].$forceUpdate === 'function') entry[1].$forceUpdate();
      if (el && el.__vue__ && typeof el.__vue__.$forceUpdate === 'function') el.__vue__.$forceUpdate();
    } catch (_) {}
    renderLayers();
    renderInspector();
  }

  /** 支持普通对象、Map 及 data.slots；只写入真实槽位。 */
  function recordSlots(record) {
    if (!record) return null;
    return record.slots || (record.data && record.data.slots) || null;
  }
  function slotNames(record) {
    var slots = recordSlots(record);
    return slots instanceof Map ? Array.from(slots.keys()) : Object.keys(slots || {});
  }
  function slotValueFor(record, name) {
    var slots = recordSlots(record);
    return slots instanceof Map ? slots.get(name) : slots && slots[name];
  }
  function isContainerRecord(record) {
    return !!(record && (record.isContainer === true || record.isContainer === 1 || record.isContainer === 'true' || record.canDrop === true || record.grootKey === 'groot-div' || /Container$/.test(record.grootKey || '') || slotNames(record).length));
  }
  function slotArray(slotValue) {
    if (Array.isArray(slotValue)) return slotValue;
    if (slotValue && Array.isArray(slotValue.children)) return slotValue.children;
    return null;
  }

  function findParentSlot(parentRecord, childKey) {
    if (!parentRecord) return null;
    var names = slotNames(parentRecord);
    for (var i = 0; i < names.length; i++) {
      var arr = slotArray(slotValueFor(parentRecord, names[i]));
      if (arr) {
        var index = arr.map(String).indexOf(String(childKey));
        if (index >= 0) return { name: names[i], array: arr, index: index };
      }
    }
    return null;
  }

  function findParentLocation(records, childKey) {
    var keys = Object.keys(records || {});
    for (var i = 0; i < keys.length; i++) {
      var parentKey = keys[i];
      var location = findParentSlot(records[parentKey], childKey);
      if (location) return { parentKey: parentKey, name: location.name, array: location.array, index: location.index };
    }
    return null;
  }

  function isDescendantKey(candidateKey, ancestorKey, records) {
    var current = records[candidateKey];
    var seen = new Set();
    while (current && current.parentInstanceKey && !seen.has(String(current.parentInstanceKey))) {
      var parentKey = String(current.parentInstanceKey);
      if (parentKey === String(ancestorKey)) return true;
      seen.add(parentKey);
      current = records[parentKey];
    }
    return false;
  }

  /** 保留原生对象字段，只复制结构记录和槽位数组；通过 mutation 提交。 */
  function cloneStructure(records) {
    var next = {};
    Object.keys(records).forEach(function (key) {
      var record = records[key];
      if (!record || typeof record !== 'object') { next[key] = record; return; }
      var copy = Object.assign({}, record);
      var slots = recordSlots(record);
      if (slots) {
        var result = slots instanceof Map ? new Map() : {};
        slotNames(record).forEach(function (name) {
          var value = slotValueFor(record, name);
          var cloned = Array.isArray(value) ? value.slice() : value && Array.isArray(value.children) ? Object.assign({}, value, {children:value.children.slice()}) : value;
          if (result instanceof Map) result.set(name, cloned); else result[name] = cloned;
        });
        if (record.slots) copy.slots = result;
        else copy.data = Object.assign({}, record.data, {slots:result});
      }
      next[key] = copy;
    });
    return next;
  }

  /** 根级空白区域对应页面根容器，而非 Vue 实例缓存。 */
  function pageRootKey(records) {
    var roots = Object.keys(records).filter(function (key) { return records[key] && !records[key].parentInstanceKey && hasDropSlots(records[key]); });
    return roots.length === 1 ? roots[0] : null;
  }

  function resolveDestination(records, targetKey, position, requestedSlot, allowNewSlot) {
    if (!targetKey) { targetKey = pageRootKey(records); position = 'inside'; }
    var target = records[targetKey];
    if (!target) return null;
    if (position !== 'inside') {
      var parentKey = target.parentInstanceKey;
      var info = parentKey && findParentSlot(records[parentKey], targetKey);
      if (!info) return null;
      return {parentKey:parentKey, slotName:info.name, array:info.array, index:info.array.map(String).indexOf(String(targetKey)) + (position === 'after' ? 1 : 0)};
    }
    var names = slotNames(target).filter(function (name) { return !!slotArray(slotValueFor(target, name)); });
    var name = requestedSlot || (names.indexOf('default') >= 0 ? 'default' : names.length === 1 ? names[0] : '');
    if (!name && !names.length && isContainerRecord(target)) {
      var setting = findComponentSetting(target.grootKey);
      if (target.grootKey === 'groot-div' || (setting && setting.canDrop === true && !(setting.scopedSlotNames || []).length)) name = 'default';
    }
    if (!name) return null;
    var arr = slotArray(slotValueFor(target, name));
    if (!arr && name === 'default' && !slotNames(target).length && isContainerRecord(target)) {
      if (allowNewSlot) { target.slots = {default:[]}; arr = target.slots.default; }
      else arr = [];
    }
    return arr ? {parentKey:targetKey, slotName:name, array:arr, index:arr.length} : null;
  }

  /** 原生组件创建引擎实例，由 Core Utilities 提供工厂并在初始化阶段赋值。 */
  var layerInstantiatorEngine = null;

  /** 自定义图层选择、批量移动与复制。 */
  var multiKeys = new Set(), selectionAnchor = null, selectionPage = null, renameInput = null, deleteDialog = null;
  function visibleKeys() { return $$('.gd-layer-row', layerList).map(function(row){return row.dataset.instanceKey;}); }
  function paintSelection() { ui.left.classList.toggle('is-multi',multiKeys.size>1); $$('.gd-layer-row',layerList).forEach(function(row){row.classList.toggle('is-selected',multiKeys.has(row.dataset.instanceKey));}); }
  function snapshotScrollState(doc,node){
    if(!doc)return [];
    var states=[],seen=new Set(),win=doc.defaultView;
    if(win){var wx=win.scrollX||0,wy=win.scrollY||0;states.push(function(){if(Math.abs((win.scrollX||0)-wx)>1||Math.abs((win.scrollY||0)-wy)>1)win.scrollTo(wx,wy);});}
    function add(el){if(!el||seen.has(el))return;seen.add(el);var x=el.scrollLeft||0,y=el.scrollTop||0;if(x||y||el===doc.scrollingElement||el===doc.documentElement||el===doc.body)states.push(function(){if(Math.abs((el.scrollLeft||0)-x)>1)el.scrollLeft=x;if(Math.abs((el.scrollTop||0)-y)>1)el.scrollTop=y;});}
    add(doc.scrollingElement);add(doc.documentElement);add(doc.body);
    for(var el=node;el&&el.nodeType===1;el=el.parentElement)add(el);
    return states;
  }
  /* 设计模式的空选择不向原生提交 null，避免触发组件重建、滚动归零和运行时 Tab 重置。 */
  function clearSelectionWithoutScroll(event,frameDoc,target){
    if(historyPreview||previewBusy||!api.active)return;
    var nativeKey=nativeSelectedKey();
    if(!nativeKey||!getCurrentRecords()[nativeKey]){nativeKey=pageRootKey(getCurrentRecords());if(nativeKey)store.commit('viewport/setCurrentEditInstanceKey',nativeKey);}
    localSelectionClear={page:currentPage(),project:activeProjectKey(),nativeKey:nativeKey};
    cancelSelectionReveal();multiKeys.clear();selectionAnchor=null;api.selectedKey=null;api.hoveredKey=null;
    closeDesignPresetPopover();paintSelection();renderInspector();updateHighlight();
  }
  function expandSelectionAncestors(key){
    var records=getCurrentRecords(),seen=new Set(),changed=false,node=records[key];
    while(node&&node.parentInstanceKey&&!seen.has(String(node.parentInstanceKey))){
      var parent=String(node.parentInstanceKey);seen.add(parent);
      if(collapsedKeys.delete(parent))changed=true;
      node=records[parent];
    }
    return changed;
  }
  var selectionRevealToken=0,selectionRevealSession=null;
  function cancelSelectionReveal(){selectionRevealToken++;selectionRevealSession=null;}
  function restoreRevealTarget(session){
    if(!session||!api.active||historyPreview||previewBusy||session.token!==selectionRevealToken||session.page!==currentPage()||session.project!==activeProjectKey()||!getCurrentRecords()[session.key])return false;
    var nativeKey=nativeSelectedKey();
    if(nativeKey&&nativeKey!==session.key&&!session.ancestors.has(nativeKey))return false;
    api.revealingTabClick=true;
    try{localSelectionClear=null;multiKeys=new Set([session.key]);api.selectedKey=session.key;if(nativeKey!==session.key)store.commit('viewport/setCurrentEditInstanceKey',session.key);}
    finally{api.revealingTabClick=false;}
    return true;
  }
  function nativeTabPath(key){
    var records=getCurrentRecords(),seen=new Set(),path=[],child=String(key);
    while(records[child]&&records[child].parentInstanceKey){
      var parent=String(records[child].parentInstanceKey);if(seen.has(parent))break;seen.add(parent);
      var record=records[parent],slot=record&&findParentSlot(record,child);
      if(record&&record.grootKey==='liveGrootIegTabs'&&slot){
        var index=Array.from({length:tabSlotCount(record)},function(_,i){return i;}).find(function(i){return tabSlotName(i)===slot.name;});
        if(index!==undefined)path.unshift({key:parent,childKey:child,index:index});
      }
      child=parent;
    }
    return path;
  }
  function selectionElementVisible(key){
    var el=getElementForKey(key);if(!el||!el.isConnected)return false;
    var rect=el.getBoundingClientRect();return rect.width>0&&rect.height>0;
  }
  function findNativeTabHeader(step){
    var base=getElementForKey(step.key),record=getCurrentRecords()[step.key];if(!base||!record)return null;
    var foreign=[];getVueInstanceEntries().forEach(function(entry){
      var el=getInstanceElement(entry[1]);if(String(entry[0])!==step.key&&el&&el!==base&&base.contains(el))foreign.push(el);
    });
    function ownVisible(node){var rect=node.getBoundingClientRect();return rect.width>0&&rect.height>0&&!foreign.some(function(el){return el.contains(node);});}
    var tabs=Array.from(base.querySelectorAll('[role="tab"]')).filter(ownVisible);
    if(tabs.length===tabSlotCount(record))return tabs[step.index];
    var stat=getStaticProps(record),fields=tabStaticFields(step.index),urls=[stat[fields.normal],stat[fields.selected]].filter(function(url){return typeof url==='string'&&url;});
    var images=Array.from(base.querySelectorAll('img')).filter(function(node){return ownVisible(node)&&urls.some(function(url){return node.getAttribute('src')===url||node.src===url;});});
    if(images.length===1)return images[0];
    return null;
  }
  function scrollSelectedWithinFrame(key){
    var el=getGeometryElement(key)||getElementForKey(key);if(!el||!el.ownerDocument)return;
    var doc=el.ownerDocument,win=doc.defaultView;
    for(var parent=el.parentElement;parent&&parent!==doc.body&&parent!==doc.documentElement;parent=parent.parentElement){
      var cs=win.getComputedStyle(parent),r=el.getBoundingClientRect(),p=parent.getBoundingClientRect();
      if(/auto|scroll|overlay/.test(cs.overflowY||cs.overflow||'')&&parent.scrollHeight>parent.clientHeight){
        var scale=parent.offsetHeight>0?p.height/parent.offsetHeight:1,top=p.top+(parent.clientTop||0)*scale,bottom=top+parent.clientHeight*scale;
        if(r.top<top)parent.scrollTop+=(r.top-top)/Math.max(.001,scale);else if(r.bottom>bottom)parent.scrollTop+=(r.bottom-bottom)/Math.max(.001,scale);
      }
    }
    var rect=el.getBoundingClientRect(),dy=rect.top<0?rect.top:rect.bottom>win.innerHeight?rect.bottom-win.innerHeight:0;
    if(dy&&typeof win.scrollTo==='function')win.scrollTo(win.scrollX||0,(win.scrollY||0)+dy);
  }
  function scheduleSelectionCenter(key){
    var token=++selectionRevealToken,page=currentPage(),project=activeProjectKey();if(!key)return;
    var ancestors=new Set(),records=getCurrentRecords(),node=records[key],seen=new Set();
    while(node&&node.parentInstanceKey&&!seen.has(String(node.parentInstanceKey))){var parent=String(node.parentInstanceKey);seen.add(parent);ancestors.add(parent);node=records[parent];}
    var session={key:key,token:token,page:page,project:project,ancestors:ancestors};selectionRevealSession=session;
    function valid(){return api.active&&!historyPreview&&!previewBusy&&currentPage()===page&&activeProjectKey()===project&&token===selectionRevealToken&&multiKeys.size<=1&&restoreRevealTarget(session);}
    (async function(){
      try{
        await richWait();if(!valid())return;
        var path=nativeTabPath(key);
        for(var i=0;i<path.length;i++){
          if(!valid())return;var step=path[i];if(selectionElementVisible(step.childKey))continue;
          var header=null;
          for(var attempt=0;attempt<20&&!header;attempt++){if(!valid())return;header=findNativeTabHeader(step);if(!header)await richWait();}
          if(!header){console.info('[Groot Design] 未找到可确认的原生 Tab 头，保留图层选择。',step.key);return;}
          api.revealingTabClick=true;try{header.click();}finally{api.revealingTabClick=false;}
          await richWait();if(!valid())return;
          for(var wait=0;wait<45&&!selectionElementVisible(step.childKey);wait++){await richWait();if(!valid())return;}
          if(!selectionElementVisible(step.childKey))return;
        }
        var last='',stable=0,ready=false;
        for(var frame=0;frame<45;frame++){
          await richWait();if(!valid())return;
          var el=getGeometryElement(key)||getElementForKey(key),rect=el&&el.getBoundingClientRect();
          if(!rect||!(rect.width>0&&rect.height>0)){stable=0;continue;}
          var stamp=[rect.left,rect.top,rect.width,rect.height].map(function(n){return Math.round(n*10)/10;}).join(',');
          stable=stamp===last?stable+1:0;last=stamp;if(stable>=2){ready=true;break;}
        }
        if(!ready||!valid())return;
        for(var pass=0;pass<3;pass++){
          if(!valid())return;scrollSelectedWithinFrame(key);if(typeof api.centerSelectedInView==='function')api.centerSelectedInView(key);await richWait();
        }
        if(valid()){scheduleLayerTreeCenter(key);paintSelection();updateHighlight();}
      }finally{if(selectionRevealSession===session)selectionRevealSession=null;}
    })().catch(function(error){console.warn('[Groot Design] 选中图层定位失败，保留当前选择。',error);});
  }
  function scheduleLayerTreeCenter(key){
    if(!key)return;
    if(expandSelectionAncestors(key))renderLayers();
    requestAnimationFrame(function(){requestAnimationFrame(function(){
      if(!api.active||selectedKey()!==key)return;
      var row=$('.gd-layer-row[data-instance-key="'+cssEscape(key)+'"]',layerList);if(!row)return;
      var viewport=layerList.getBoundingClientRect(),rect=row.getBoundingClientRect();
      if(rect.top<viewport.top||rect.bottom>viewport.top+layerList.clientHeight)layerList.scrollTop=Math.max(0,layerList.scrollTop+(rect.top-viewport.top)+(rect.height/2)-(layerList.clientHeight/2));
    });});
  }
  function chooseLayer(key,event) {
    if(historyPreview||previewBusy)return;
    if(!api.revealingTabClick)cancelSelectionReveal();
    var keys=visibleKeys(), a=keys.indexOf(selectionAnchor), b=keys.indexOf(key);
    if(event && event.shiftKey && a>=0 && b>=0) {
      if(!event.ctrlKey && !event.metaKey) multiKeys.clear();
      keys.slice(Math.min(a,b),Math.max(a,b)+1).forEach(function(k){multiKeys.add(k);});
    } else if(event && (event.ctrlKey || event.metaKey)) {
      if(multiKeys.has(key)) multiKeys.delete(key); else multiKeys.add(key);
      selectionAnchor=key;
    } else { multiKeys=new Set([key]); selectionAnchor=key; }
    var primary=multiKeys.has(key)?key:Array.from(multiKeys).pop()||null;
    if(!primary){clearSelectionWithoutScroll(event,api.frameDocument,event&&event.target);return;}
    localSelectionClear=null;api.selectedKey=primary;
    store.commit('viewport/setCurrentEditInstanceKey',primary);
    paintSelection(); renderInspector(); updateHighlight(); scheduleSelectionCenter(primary); scheduleLayerTreeCenter(primary);
  }
  function orderedRoots(keys, records) {
    var set = new Set((keys || []).filter(function (key) {
      return !!records[key] && !!findParentLocation(records, key);
    }));
    var order = [], seen = new Set();
    function walk(key) {
      if (seen.has(key) || !records[key]) return;
      seen.add(key);
      order.push(key);
      slotNames(records[key]).forEach(function (name) {
        (slotArray(slotValueFor(records[key], name)) || []).forEach(walk);
      });
    }
    Object.keys(records).filter(function (key) {
      return !findParentLocation(records, key);
    }).forEach(walk);
    Object.keys(records).forEach(walk);
    return order.filter(function (key) {
      return set.has(key) && !Array.from(set).some(function (parentKey) {
        return parentKey !== key && isDescendantKey(key, parentKey, records);
      });
    });
  }
  function subtreeKeys(keys,records) { return Object.keys(records).filter(function(k){return keys.some(function(p){return p===k||isDescendantKey(k,p,records);});}); }
  function cloneValue(value,mapping,seen) {
    if(typeof value==='string')return mapping.get(value)||value;
    if(!value||typeof value!=='object')return value;
    if(seen.has(value))return seen.get(value);
    var proto=Object.getPrototypeOf(value), out;
    if(value instanceof Map){out=new Map();seen.set(value,out);value.forEach(function(v,k){out.set(mapping.get(k)||k,cloneValue(v,mapping,seen));});return out;}
    if(!Array.isArray(value)&&proto!==Object.prototype&&proto!==null)return value;
    out=Array.isArray(value)?[]:{};seen.set(value,out);
    Object.keys(value).forEach(function(k){out[mapping.get(k)||k]=cloneValue(value[k],mapping,seen);});return out;
  }
  function snapshotLayerRecords(records) {
    var snapshot = {};
    Object.keys(records || {}).forEach(function (key) {
      snapshot[key] = cloneValue(records[key], new Map(), new WeakMap());
    });
    return snapshot;
  }
  function nativeCloneSubtrees(sourceRecords, roots, resolveRootDestination) {
    if (!layerInstantiatorEngine) throw Error('原生组件创建引擎尚未初始化。');
    return layerInstantiatorEngine.cloneSubtrees(
      sourceRecords,
      roots,
      resolveRootDestination
    );
  }
  function publishLayers(records,keys) {
    Object.keys(records).forEach(function(key){var image=records[key],marker=richForMarker(image);if(isPositionBoundImage(image)&&marker&&!records[marker.source])image.data=Object.assign({},image.data,{aliasName:rawAlias(image).replace(/\s+@richfor=\[[^\]]+\]$/,'').replace(/\s+@bind=position(?:\s|$)/,' ').trim()});});
    store.commit('viewport/setInstanceSetting',records);
    multiKeys=new Set(keys); selectionAnchor=keys[0]||null;
    localSelectionClear=null;api.selectedKey=keys[0]||null;
    if(api.selectedKey)store.commit('viewport/setCurrentEditInstanceKey',api.selectedKey);else clearSelectionWithoutScroll(null,api.frameDocument,null);
    scheduleRender(35);
  }
  function moveLayer(sourceKey,targetKey,position,targetSlot,copy,sourceKeys) {
    var liveRecords = getCurrentRecords();
    var sourceRecords = copy ? snapshotLayerRecords(liveRecords) : null;
    var records = cloneStructure(liveRecords);
    var workingRecords = copy ? sourceRecords : records;
    var roots = orderedRoots(sourceKeys || [sourceKey], workingRecords);
    if (!roots.length) return false;

    var dest = SlotRegistry.resolve(records, targetKey, position, targetSlot, true);
    if (!dest || roots.some(function (key) {
      return dest.parentKey === key || isDescendantKey(dest.parentKey, key, workingRecords);
    })) return false;

    if (copy) {
      /* 保留默认槽位的既有解析行为，再让原生 addInstance 创建副本。 */
      store.commit('viewport/setInstanceSetting', records);
      var nextIndex = dest.index;
      try {
        var result = nativeCloneSubtrees(sourceRecords, roots, function () {
          return {
            parentKey: dest.parentKey,
            slotName: dest.slotName,
            index: nextIndex++
          };
        });
        collapsedKeys.delete(String(dest.parentKey));
        publishLayers(getCurrentRecords(), result.roots);
        return true;
      } catch (error) {
        console.error('[Groot Design] 原生拖拽复制失败：', error);
        return false;
      }
    }

    var old = roots.map(function (key) {
      return findParentSlot(records[records[key].parentInstanceKey], key);
    });
    if (old.some(function (item) { return !item; })) return false;

    roots.forEach(function (key, index) {
      var array = old[index].array;
      var itemIndex = array.indexOf(key);
      if (array === dest.array && itemIndex < dest.index) dest.index--;
      array.splice(itemIndex, 1);
    });
    roots.forEach(function (key) { records[key].parentInstanceKey = dest.parentKey; });
    dest.array.splice.apply(dest.array, [dest.index, 0].concat(roots));
    collapsedKeys.delete(String(dest.parentKey));
    publishLayers(records, roots);
    return true;
  }
  function moveLayerToRoot(sourceKey,copy,keys){return moveLayer(sourceKey,pageRootKey(getCurrentRecords()),'inside',null,copy,keys);}
  function actionKeys(key){return multiKeys.has(key)?Array.from(multiKeys):[key];}
  function expandRichPairRoots(keys,records){var out=(keys||[]).slice();(keys||[]).forEach(function(k){var source=records[k]&&textData(records[k])?k:richSourceKey(k);if(!source)return;richLinks(source).forEach(function(imageKey){if(out.indexOf(imageKey)<0)out.push(imageKey);});if(out.indexOf(source)<0)out.push(source);});return orderedRoots(out,records);}
  function remapRichForAliases(targetRecords,sourceRecords,mapping){Object.keys(sourceRecords||{}).forEach(function(oldKey){var marker=richForMarker(sourceRecords[oldKey]);if(!marker||!mapping.has(oldKey))return;var record=targetRecords[mapping.get(oldKey)];if(!record)return;if(!mapping.has(marker.source)){if(isPositionBoundImage(sourceRecords[oldKey]))record.data=Object.assign({},record.data,{aliasName:rawAlias(record).replace(/\s+@richfor=\[[^\]]+\]$/,'').replace(/\s+@bind=position(?:\s|$)/,' ').trim()});return;}var base=rawAlias(record).replace(/\s+@richfor=\[[^\]]+\]$/,'').trim()||'文本';record.data=Object.assign({},record.data,{aliasName:base+' @richfor=['+mapping.get(marker.source)+']'});});}
  var duplicatingLayers = false;
  function duplicateLayers(keys) {
    if (duplicatingLayers) return;
    duplicatingLayers = true;
    var liveRecords = getCurrentRecords();
    var sourceRecords = snapshotLayerRecords(liveRecords);
    var roots = expandRichPairRoots(keys, sourceRecords);
    if (!roots.length) {
      duplicatingLayers = false;
      return;
    }

    var richPairSource = roots.find(function (key) {
      return textData(sourceRecords[key]) && richMarker(sourceRecords[key]);
    });
    var richPairImage = richPairSource && roots.find(function (key) {
      var marker = richForMarker(sourceRecords[key]);
      return marker && marker.source === richPairSource;
    });
    var sourceTextLocation = richPairSource && findParentLocation(sourceRecords, richPairSource);
    var sourceImageLocation = richPairImage && findParentLocation(sourceRecords, richPairImage);
    var pairMode = !!(richPairSource && richPairImage && roots.length === 2 &&
      sourceTextLocation && sourceImageLocation &&
      sourceTextLocation.parentKey === sourceImageLocation.parentKey &&
      sourceTextLocation.name === sourceImageLocation.name);
    var pairInsertions = 0;

    try {
      var result = nativeCloneSubtrees(sourceRecords, roots, function (rootKey) {
        var current = getCurrentRecords();
        if (pairMode) {
          var pairLocation = findParentLocation(current, richPairImage);
          if (!pairLocation) throw Error('特殊字体图片原始槽位不存在，无法成对复制。');
          return {
            parentKey: pairLocation.parentKey,
            slotName: pairLocation.name,
            index: pairLocation.index + 1 + pairInsertions++
          };
        }

        var location = findParentLocation(current, rootKey);
        if (!location) throw Error('原图层槽位不存在或父级记录缺失，无法复制：' + rootKey);
        return {
          parentKey: location.parentKey,
          slotName: location.name,
          index: location.index + 1
        };
      });
      publishLayers(getCurrentRecords(), result.roots);
    } catch (error) {
      /* 复制按钮保持即时操作，不弹出提示框；失败原因仅记录到控制台，避免打断画布和弹窗交互。 */
      console.error('[Groot Design] 原生图层复制失败：', error);
    } finally {
      duplicatingLayers = false;
    }
  }
  function closeDeleteDialog(){if(deleteDialog){deleteDialog.remove();deleteDialog=null;}}
  function requestDelete(keys){
    if(deleteDialog)return;
    var page=currentPage(), records=getCurrentRecords(),roots=orderedRoots(keys,records),all=subtreeKeys(roots,records);
    if(!roots.length)return;
    function execute(){closeDeleteDialog();if(currentPage()!==page)return;var latest=getCurrentRecords(),now=subtreeKeys(roots,latest);if(now.length!==all.length||now.some(function(k){return all.indexOf(k)<0;}))return;
      /* 删除前确定后继选中目标：优先下一个同级，其次上一个同级，最后父级。 */
      var nextSelection=null;
      if(roots.length===1){
        var deleting=roots[0],record=latest[deleting],parentKey=record&&record.parentInstanceKey,parent=parentKey&&latest[parentKey],loc=parent&&findParentSlot(parent,deleting);
        if(loc){var siblings=loc.array,index=siblings.indexOf(deleting);for(var si=index+1;si<siblings.length;si++)if(!now.includes(siblings[si])&&latest[siblings[si]]){nextSelection=siblings[si];break;}if(!nextSelection)for(var pi=index-1;pi>=0;pi--)if(!now.includes(siblings[pi])&&latest[siblings[pi]]){nextSelection=siblings[pi];break;}if(!nextSelection&&parentKey&&!now.includes(parentKey)&&latest[parentKey])nextSelection=parentKey;}
      }else{
        var first=latest[roots[0]],pkey=first&&first.parentInstanceKey;
        if(pkey&&!now.includes(pkey)&&latest[pkey])nextSelection=pkey;
      }
      var frameDoc=null;try{frameDoc=iframe&&iframe.contentDocument;}catch(_){}
      var scrollRestore=snapshotScrollState(document,root).concat(frameDoc&&frameDoc!==document?snapshotScrollState(frameDoc,frameDoc.documentElement):[]);
      var next=cloneStructure(latest);roots.forEach(function(k){var r=next[k],loc=r&&findParentSlot(next[r.parentInstanceKey],k);if(loc)loc.array.splice(loc.array.indexOf(k),1);});
      now.forEach(function(k){delete next[k];});
      /* 不先清空选中态，直接提交后继目标，避免原生编辑器因 null 将画布滚回顶部。 */
      now.forEach(function(k){store.commit('viewport/deleteLanguageInstance',k);});
      publishLayers(next,nextSelection?[nextSelection]:[]);
      function restoreDeleteScroll(){if(currentPage()!==page)return;scrollRestore.forEach(function(fn){try{fn();}catch(_){}});}
      [0,1,2,3,4,5].forEach(function(n){requestAnimationFrame(function(){restoreDeleteScroll();});});
      setTimeout(restoreDeleteScroll,120);
    }
    if(all.length===roots.length){execute();return;}
    var overlay=document.createElement('div');overlay.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#0005;display:flex;align-items:center;justify-content:center';
    var panel=document.createElement('div');panel.style.cssText='width:380px;max-width:90vw;padding:22px;background:white;color:#263445;border-radius:10px;box-shadow:0 10px 40px #0003;font:14px/1.6 sans-serif';panel.setAttribute('role','alertdialog');panel.setAttribute('aria-modal','true');
    var title=document.createElement('strong');title.textContent='确认删除容器？';var msg=document.createElement('p');msg.textContent='将删除 '+roots.length+' 个选中图层及其内部 '+(all.length-roots.length)+' 个子图层，共 '+all.length+' 个图层。';
    var actions=document.createElement('div');actions.style.cssText='display:flex;justify-content:flex-end;gap:10px';
    function btn(text,fn,danger){var b=document.createElement('button');b.type='button';b.textContent=text;b.style.cssText='padding:7px 14px;border:1px solid #d5dce5;border-radius:5px;cursor:pointer;background:'+(danger?'#c83737;color:white':'white;color:#263445');b.addEventListener('click',fn);actions.appendChild(b);return b;}
    var cancel=btn('取消',closeDeleteDialog,false);btn('确认删除',execute,true);panel.append(title,msg,actions);overlay.appendChild(panel);document.body.appendChild(overlay);deleteDialog=overlay;cancel.focus();
  }
  /** 实际图层跨工程复制：IndexedDB 保存数据，系统剪贴板只保存来源工程与批次标记。 */
  var layerClipboard=null;
  var CROSS_COPY_DB='GrootCrossProjectClipboard', CROSS_COPY_STORE='batches', CROSS_COPY_TTL=24*60*60*1000, CROSS_COPY_LIMIT=5;
  function projectIdentity(){ return String(window.location.href); }
  function openCrossCopyDB(){ return new Promise(function(resolve,reject){
    if(!window.indexedDB){reject(new Error('当前浏览器不支持 IndexedDB，无法跨工程复制。'));return;}
    var req=indexedDB.open(CROSS_COPY_DB,1);
    req.onupgradeneeded=function(){var db=req.result;if(!db.objectStoreNames.contains(CROSS_COPY_STORE)){var st=db.createObjectStore(CROSS_COPY_STORE,{keyPath:'batchId'});st.createIndex('createdAt','createdAt',{unique:false});}};
    req.onsuccess=function(){resolve(req.result);};req.onerror=function(){reject(req.error||new Error('打开跨工程复制缓存失败。'));};
  }); }
  function crossCopyRequest(mode,action){return openCrossCopyDB().then(function(db){return new Promise(function(resolve,reject){var tx=db.transaction(CROSS_COPY_STORE,mode),store=tx.objectStore(CROSS_COPY_STORE),result;try{result=action(store);}catch(e){db.close();reject(e);return;}tx.oncomplete=function(){db.close();resolve(result&&'result' in result?result.result:result);};tx.onerror=tx.onabort=function(){db.close();reject(tx.error||new Error('跨工程复制缓存操作失败。'));};});});}
  function pruneCrossCopyCache(){return openCrossCopyDB().then(function(db){return new Promise(function(resolve,reject){var tx=db.transaction(CROSS_COPY_STORE,'readwrite'),st=tx.objectStore(CROSS_COPY_STORE),req=st.getAll(),now=Date.now();req.onsuccess=function(){var rows=(req.result||[]).sort(function(a,b){return b.createdAt-a.createdAt;});rows.forEach(function(row,index){if(now-row.createdAt>CROSS_COPY_TTL||index>=CROSS_COPY_LIMIT)st.delete(row.batchId);});};tx.oncomplete=function(){db.close();resolve();};tx.onerror=tx.onabort=function(){db.close();reject(tx.error||new Error('清理跨工程复制缓存失败。'));};});});}
  /* 统一本地剪贴板的来源类型；候选仅保存在当前工作台内存，绝不写回候选集。
     系统剪贴板仍只保存识别标记，不保存组件数据。 */
  function createLayerClipboard(kind, data) {
    var now=Date.now();
    return Object.assign({kind:kind, batchId:'gcp_'+now.toString(36)+'_'+Math.random().toString(36).slice(2,12),
      sourceProject:projectIdentity(), createdAt:now, markerState:'pending'},data);
  }
  function writeClipboardMarker(entry) {
    var marker={__grootCrossProjectCopy:1,kind:entry.kind,batchId:entry.batchId,sourceProject:entry.sourceProject};
    try {
      if(!navigator.clipboard||typeof navigator.clipboard.writeText!=='function')throw Error('浏览器未提供剪贴板写入接口。');
      return Promise.resolve(navigator.clipboard.writeText(JSON.stringify(marker))).then(function(){
        entry.markerState='written';return true;
      },function(error){entry.markerState='failed';console.warn('[Groot Design] 剪贴板标记写入失败，仍保留本工程复制：',error);return false;});
    }catch(error){entry.markerState='failed';console.warn('[Groot Design] 剪贴板标记写入失败，仍保留本工程复制：',error);return Promise.resolve(false);}
  }
  function readClipboardMarker() {
    try {
      if(!navigator.clipboard||typeof navigator.clipboard.readText!=='function')return Promise.resolve({readable:false,marker:null});
      return Promise.resolve(navigator.clipboard.readText()).then(function(text){
        var marker=null;
        try {
          var v=JSON.parse(text);
          if(v&&v.__grootCrossProjectCopy===1&&typeof v.batchId==='string'&&v.batchId&&typeof v.sourceProject==='string'&&v.sourceProject&&(!v.kind||v.kind==='actual'||v.kind==='candidate'))marker=v;
        }catch(_){}
        return {readable:true,marker:marker};
      },function(){return {readable:false,marker:null};});
    }catch(_){return Promise.resolve({readable:false,marker:null});}
  }
  function markerMatches(entry,marker) {
    return !!(entry&&marker&&entry.batchId===marker.batchId&&entry.sourceProject===marker.sourceProject&&entry.kind===(marker.kind||'actual'));
  }
  async function copySelection(){
    var records=getCurrentRecords(),roots=expandRichPairRoots(Array.from(multiKeys),records),snapshot={};
    if(!roots.length)return false;
    subtreeKeys(roots,records).forEach(function(k){snapshot[k]=cloneValue(records[k],new Map(),new WeakMap());});
    var entry=createLayerClipboard('actual',{records:snapshot,roots:roots.slice()});
    layerClipboard=entry;
    var payload={batchId:entry.batchId,sourceProject:entry.sourceProject,createdAt:entry.createdAt,roots:entry.roots,records:snapshot};
    /* 写标记必须从用户按键同步发起，避免异步 IndexedDB 完成后失去浏览器用户激活。
       两项并行，目标端只按精确批次读取；尚未落库时短暂等待，不用旧数据代替。 */
    var markerWrite=writeClipboardMarker(entry);
    await Promise.all([crossCopyRequest('readwrite',function(st){return st.put(payload);}).then(pruneCrossCopyCache),markerWrite]);
    if(entry.markerState!=='written')console.warn('[Groot Design] 此次仅保证当前工作台内复制，跨工程需要系统剪贴板权限。');
    return true;
  }
  async function resolveLayerClipboard() {
    var read=await readClipboardMarker(),marker=read.marker,local=layerClipboard,targetProject=projectIdentity();
    if(local&&local.sourceProject===targetProject) {
      if(markerMatches(local,marker)||!read.readable)return local;
      /* 无写入权限时仍保留旧有的本工程复制能力，但不覆盖比本次复制更新的跨工程标记。 */
      if(local.markerState!=='written') {
        var markerTime=marker?parseInt(marker.batchId.split('_')[1],36):NaN;
        if(!marker||Number.isFinite(markerTime)&&markerTime<=local.createdAt)return local;
      }
    }
    if(!marker)return null;
    if(marker.kind==='candidate')throw Error('候选图层复制仅在来源工作台内可用，请在当前候选树重新复制。');
    var cached;
    for(var attempt=0;attempt<4;attempt++){
      cached=await crossCopyRequest('readonly',function(st){return st.get(marker.batchId);});
      if(cached)break;
      if(attempt<3)await new Promise(function(resolve){setTimeout(resolve,100*(attempt+1));});
    }
    if(!cached||cached.sourceProject!==marker.sourceProject||Date.now()-cached.createdAt>CROSS_COPY_TTL)throw Error('复制缓存已过期或不存在，请回到来源工程重新复制。');
    await pruneCrossCopyCache();
    return Object.assign({kind:'actual'},cached);
  }
  async function pasteSelection(destinationMode) {
    if(multiKeys.size>1)return false;
    var targetProject=projectIdentity(),targetPage=currentPage(),target=Array.from(multiKeys)[0]||null;
    var sourceClipboard=await resolveLayerClipboard();
    if(!sourceClipboard)return false;
    /* Clipboard / IndexedDB 为异步操作，切页、改选、进入版本预览后不能写入意外目标。 */
    if(!api.active||window[GLOBAL_KEY]!==api||historyPreview||previewBusy||historyRecoveryPending||replacementInProgress||restoreInProgress||
        projectIdentity()!==targetProject||currentPage()!==targetPage||multiKeys.size>1||(Array.from(multiKeys)[0]||null)!==target)return false;
    if(sourceClipboard.kind==='candidate')return api.pasteCandidateLayerClipboard(destinationMode,target,sourceClipboard);
    if(!target)return false;
    var records = cloneStructure(getCurrentRecords());
    var targetRecord = records[target];
    if (!targetRecord) return false;

    /* 默认粘贴沿用原行为；Ctrl+Shift+V 强制同级插入到目标后方，
       不因目标本身是容器而自动改为 inside。 */
    var position = destinationMode === 'after' ? 'after' :
      (isContainerRecord(targetRecord) ? 'inside' : 'after');
    var dest = SlotRegistry.resolve(records, target, position, null, true);
    if (!dest) return false;

    var source = snapshotLayerRecords(sourceClipboard.records);
    var roots = sourceClipboard.roots.slice();
    if (!roots.length) return false;

    /* 若目标容器需要创建默认槽位，先提交该结构变更。 */
    store.commit('viewport/setInstanceSetting', records);
    var nextIndex = dest.index;
    try {
      var result = nativeCloneSubtrees(source, roots, function () {
        return {
          parentKey: dest.parentKey,
          slotName: dest.slotName,
          index: nextIndex++
        };
      });
      collapsedKeys.delete(String(dest.parentKey));
      publishLayers(getCurrentRecords(), result.roots);
      return true;
    } catch (error) {
      console.error('[Groot Design] 原生粘贴失败：', error);
      return false;
    }
  }
  function groupSelection(){
    var records=getCurrentRecords(),roots=orderedRoots(Array.from(multiKeys),records);if(!roots.length)return false;
    var parent=records[roots[0]].parentInstanceKey,slot=findParentSlot(records[parent],roots[0]);
    if(!slot||roots.some(function(k){var a=findParentSlot(records[parent],k);return records[k].parentInstanceKey!==parent||!a||a.name!==slot.name;})){console.warn('[Groot Design] 编组仅支持同父级同槽位');return false;}
    var index=slot.array.indexOf(roots[0]),temporaryId='__groot_group_container__',group;
    try{
      var created=api.instantiateLayerTreePhased({
        roots:[temporaryId],
        mode:'sparse',
        nodes:[{id:temporaryId,componentKey:'groot-div',parentId:null,mode:'sparse',overrides:{}}]
      },{
        resolveRootDestination:function(){return {parentKey:parent,slotName:slot.name,index:index};}
      });
      group=created.mapping.get(temporaryId);
    }catch(error){
      console.error('[Groot Design] 创建编组容器失败：',error);
      return false;
    }
    var next=cloneStructure(getCurrentRecords()),dest=SlotRegistry.resolve(next,group,'inside',null,true);
    if(!dest)return false;
    var locations=roots.map(function(k){return findParentSlot(next[parent],k);});if(locations.some(function(a){return !a;}))return false;
    roots.forEach(function(k,i){var a=locations[i].array;a.splice(a.indexOf(k),1);next[k].parentInstanceKey=group;});dest.array.push.apply(dest.array,roots);collapsedKeys.delete(group);publishLayers(next,[group]);return true;
  }

  var keyboardNudgeKeys=new Set(),keyboardNudgeTimer=0;
  function clearKeyboardNudge(){keyboardNudgeKeys.clear();clearTimeout(keyboardNudgeTimer);if(ui&&ui.highlight)ui.highlight.classList.remove('is-key-nudging');}
  function setKeyboardNudge(key,active){
    if(active)keyboardNudgeKeys.add(key);else keyboardNudgeKeys.delete(key);
    if(ui&&ui.highlight)ui.highlight.classList.toggle('is-key-nudging',keyboardNudgeKeys.size>0);
    clearTimeout(keyboardNudgeTimer);if(keyboardNudgeKeys.size)keyboardNudgeTimer=setTimeout(clearKeyboardNudge,2000);
  }
  window.addEventListener('blur',clearKeyboardNudge,true);api.cleanupFns.push(function(){window.removeEventListener('blur',clearKeyboardNudge,true);clearKeyboardNudge();});

  var renameCommitKey=null;
  function layerKeyCapture(e){
    if(e.type==='keyup'&&/^Arrow(?:Left|Right|Up|Down)$/.test(e.key))setKeyboardNudge(e.key,false);
    if(!api.active)return;
    if(e.type==='keydown'&&e.shiftKey&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&(e.code==='Digit1'||e.key==='!'||e.key==='1')&&!(e.target&&(e.target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)))){if(typeof api.fitView==='function'){e.preventDefault();e.stopImmediatePropagation();api.fitView();}return;}
    if(historyPreview||previewBusy){
      if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(e.type==='keydown'&&!previewBusy)closeProjectPreview().catch(function(error){window.alert(error.message);});return;}
      var previewControl=e.target&&e.target.closest&&e.target.closest('.gd-inspector-tabs,.gd-preview-notice,.gd-history-workspace');
      if(!previewControl){e.preventDefault();e.stopImmediatePropagation();}
      return;
    }
    if(renameCommitKey && e.key===renameCommitKey){e.preventDefault();e.stopImmediatePropagation();if(e.type==='keyup')renameCommitKey=null;return;}
    if(deleteDialog){if(e.key==='Escape'){e.preventDefault();closeDeleteDialog();}if(e.key==='Enter'||e.key==='Delete')e.preventDefault();e.stopImmediatePropagation();return;}
    if(renameInput){if(e.key==='Enter'||e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(e.type==='keydown'&&!e.isComposing){renameCommitKey=e.key;renameInput.gdFinish(e.key==='Enter');}}else if(e.type==='keyup'||e.key==='Delete'){e.stopImmediatePropagation();}return;}
    var target=e.target, typing=target&&(target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
    var shortcutKey=String(e.key||'').toLowerCase();
    var inCandidatePanel=typeof e.composedPath==='function'&&e.composedPath().some(function(el){return el&&el.nodeType===1&&el.getAttribute&&el.getAttribute('data-groot-candidate-panel')==='true';});
    if(inCandidatePanel)return; /* 候选树快捷键交给其 Shadow DOM，不能触发实际图层的编辑操作。 */
    if(target&&target.closest&&target.closest('.gd-image-tools')){if(e.key==='Escape'&&e.type==='keydown'){e.preventDefault();closeImageTools();}e.stopImmediatePropagation();return;}
    if(!typing&&localSelectionClear&&!selectedKey()&&!inCandidatePanel&&!(target&&target.closest&&target.closest('button,[role="button"],[role="tablist"],.gd-history-workspace,.gd-presets-popover'))){
      var editKey=/^(Delete|Backspace|Enter|F2|ArrowLeft|ArrowRight|ArrowUp|ArrowDown)$/.test(e.key);
      var editCommand=(e.ctrlKey||e.metaKey)&&/^[cxvg]$/.test(shortcutKey);
      if(editKey||editCommand){e.preventDefault();e.stopImmediatePropagation();return;}
    }
    if(!typing&&!e.isComposing&&e.key==='Enter'&&e.shiftKey&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&multiKeys.size<=1&&!(target&&target.closest&&target.closest('button,[role="button"],.gd-presets-popover,.gd-history-workspace'))){
      var childKey=selectedKey()||api.selectedKey,parentRecord=childKey&&getCurrentRecords()[childKey],parentKey=parentRecord&&parentRecord.parentInstanceKey;
      if(parentKey&&getCurrentRecords()[parentKey]){e.preventDefault();e.stopImmediatePropagation();if(e.type==='keydown'&&!e.repeat){selectInstance(parentKey);layerList.focus({preventScroll:true});}return;}
    }
    /* 方向键仅作用于可显示定界框的已选元素；输入与其他面板的键盘操作保持原样。 */
    var arrowDelta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    var keyboardControl=target&&target.closest&&target.closest('button,[role="button"],[role="listbox"],[role="tablist"],.gd-history-workspace,.gd-presets-popover');
    if(arrowDelta&&!typing&&!keyboardControl&&!e.isComposing&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!api.bboxDrag&&!api.draggedLayer&&!api.draggedComponent){
      var nudgeKeys=Array.from(multiKeys.size?multiKeys:new Set([selectedKey()||api.selectedKey])).filter(Boolean),nudged=new Set();
      nudgeKeys=nudgeKeys.filter(function(key){var source=associatedSourceKey(key)||key;if(nudged.has(source)||!getEditableFloatInfo(source)||!getGeometryElement(source))return false;nudged.add(source);return true;});
      if(nudgeKeys.length){e.preventDefault();e.stopImmediatePropagation();if(e.type==='keydown'){setKeyboardNudge(e.key,true);nudgeKeys.forEach(function(key){nudgeBBox(key,arrowDelta[0],arrowDelta[1],e);});}return;}
    }
    /* 点击图层后焦点位于列表，由列表统一接收回车，只展开所选层的直接子级。 */
    if(!typing&&!e.isComposing&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&e.key==='Enter'&&
       multiKeys.size===1&&layerList.contains(document.activeElement)&&!(target&&target.closest&&target.closest('button'))){
      var expandKey=Array.from(multiKeys)[0],expandRecord=getCurrentRecords()[expandKey];
      var hasChildren=expandRecord&&slotNames(expandRecord).some(function(name){return (slotArray(slotValueFor(expandRecord,name))||[]).length>0;});
      if(hasChildren&&collapsedKeys.has(expandKey)){
        e.preventDefault();e.stopImmediatePropagation();
        if(e.type==='keydown'&&!e.repeat){collapsedKeys.delete(expandKey);renderLayers();layerList.focus({preventScroll:true});}
        return;
      }
    }

    if(!typing&&!e.isComposing&&(e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&shortcutKey==='g'&&multiKeys.size){
      e.preventDefault();e.stopImmediatePropagation();if(e.type==='keydown'&&!e.repeat)groupSelection();return;
    }
    if(!typing&&e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&shortcutKey==='l'){
      e.preventDefault();e.stopImmediatePropagation();
      if(e.type==='keydown'&&!e.repeat)api.collapseSelectedLayers();
      return;
    }
    if(!typing && (e.ctrlKey||e.metaKey)&&!e.altKey&&layerList.contains(document.activeElement)){
      var pasteAfter=e.shiftKey&&shortcutKey==='v'&&multiKeys.size===1;
      var standardLayerShortcut=!e.shiftKey&&(shortcutKey==='v'||(multiKeys.size&&/^[cg]$/.test(shortcutKey)));
      if(pasteAfter||standardLayerShortcut){
        e.preventDefault();e.stopImmediatePropagation();
        if(e.type==='keydown'&&!e.repeat){
          if(pasteAfter)pasteSelection('after').catch(function(error){console.error('[Groot Design] 粘贴失败：',error);window.alert(error.message||String(error));});
          else if(shortcutKey==='c')copySelection().catch(function(error){console.error('[Groot Design] 复制失败：',error);window.alert(error.message||String(error));});
          else if(shortcutKey==='v')pasteSelection().catch(function(error){console.error('[Groot Design] 粘贴失败：',error);window.alert(error.message||String(error));});
          else groupSelection();
        }
        return;
      }
    }
    if(e.type==='keydown'&&(e.key==='Delete'||e.key==='Backspace')&&layerList.contains(document.activeElement)&&multiKeys.size){var active=document.activeElement,editing=active&&(active.matches('input,textarea,select')||active.isContentEditable);if(!editing){e.preventDefault();e.stopImmediatePropagation();requestDelete(Array.from(multiKeys));}}
  }
  window.addEventListener('keydown',layerKeyCapture,true);window.addEventListener('keyup',layerKeyCapture,true);
  api.cleanupFns.push(function(){window.removeEventListener('keydown',layerKeyCapture,true);window.removeEventListener('keyup',layerKeyCapture,true);closeDeleteDialog();});

  /** 查找真实注册对象，保留 editors 内部函数，不使用日志 JSON。 */
  var componentSettingsCache = new Map();
  function findComponentSetting(key) {
    if (!key) return null;
    if (componentSettingsCache.has(key)) return componentSettingsCache.get(key);
    var queue = [], seen = new WeakSet();
    function push(value, depth) { if (value && typeof value === 'object' && !value.nodeType && !value._isVue && !seen.has(value) && depth <= 6) { seen.add(value); queue.push([value, depth]); } }
    var item = $('.iNkLiy[data-groot-key="' + cssEscape(key) + '"]', leftNative);
    var vms = new Set();
    function addVm(vm) {
      while (vm && !vms.has(vm)) { vms.add(vm); push(vm.$props,0); push(vm.$data,0); push(vm.$options && vm.$options.propsData,0); vm = vm.$parent; }
    }
    for (var el = item || leftNative; el; el = el.parentElement) addVm(el.__vue__);
    push(store.state,0); push(store.getters,0);
    var count = 0;
    while (queue.length && count++ < 16000) {
      var entry = queue.shift(), obj = entry[0], depth = entry[1];
      if (obj.key === key && typeof obj.tag === 'string' && Array.isArray(obj.editors)) { componentSettingsCache.set(key,obj); return obj; }
      if (depth >= 6) continue;
      if (obj instanceof Map) { push(obj.get(key),depth+1); obj.forEach(function (value) { push(value,depth+1); }); }
      else Object.keys(obj).forEach(function (name) { if (name !== '__ob__' && name !== 'vueInstances' && name !== 'instanceSetting' && name.charAt(0) !== '$') { try { push(obj[name],depth+1); } catch (_) {} } });
    }
    return null;
  }

  function createComponentAtLayer(grootKey, targetKey, position, slotName) {
    try {
      var payload = createSingleComponentPayload(grootKey);
      return !!insertLayerPayload(payload, targetKey, position, slotName);
    } catch (error) {
      console.error('[Groot Design] 原生组件创建失败', error);
      return false;
    }
  }

  function transferHasType(transfer, type) {
    if (!transfer || !transfer.types) return false;
    return Array.prototype.indexOf.call(transfer.types, type) >= 0;
  }

  var ABSTRACT_TREE_MIME = 'application/x-groot-abstract-tree+json';
  function getTransferPayload(transfer) {
    if (!transfer) return { layerKey:'', componentKey:'', layerPayload:null, abstractTree:null };
    var layerPayload = null, abstractTree = null;
    try { layerPayload = readLayerPayloadTransfer(transfer); }
    catch (error) { console.warn('[Groot Design] 拖拽组件包无效：', error); }
    try {
      if (transferHasType(transfer, ABSTRACT_TREE_MIME)) {
        var rawTree = transfer.getData(ABSTRACT_TREE_MIME);
        if (rawTree) {
          var parsedTree = JSON.parse(rawTree);
          if (parsedTree && parsedTree.schema === 'groot.native-layer-tree' && Array.isArray(parsedTree.roots) && Array.isArray(parsedTree.nodes)) abstractTree = parsedTree;
        }
      }
    } catch (error) { console.warn('[Groot Design] 候选抽象树数据无效：', error); }
    return {
      layerKey: transfer.getData('application/x-groot-layer-key') || '',
      componentKey: transfer.getData('application/x-groot-component') || transfer.getData('grootKey') || '',
      layerPayload: layerPayload,
      abstractTree: abstractTree
    };
  }

  function isWorkbenchDrag(event) {
    return transferHasType(event.dataTransfer, 'application/x-groot-layer-key') ||
      transferHasType(event.dataTransfer, 'application/x-groot-component') ||
      transferHasType(event.dataTransfer, LAYER_PAYLOAD_MIME) ||
      transferHasType(event.dataTransfer, ABSTRACT_TREE_MIME) ||
      transferHasType(event.dataTransfer, 'grootKey');
  }

  function insertCandidateAbstractTree(spec, targetKey, position, slotName, rootTarget) {
    if (!spec || !Array.isArray(spec.nodes) || !Array.isArray(spec.roots)) throw new Error('候选抽象树数据无效。');
    if (typeof api.insertLayerTree !== 'function') throw new Error('当前书签脚本缺少抽象树插入接口，请更新 Groot 书签脚本。');
    var result = api.insertLayerTree(spec, {
      targetKey: targetKey || null,
      position: position || 'inside',
      slotName: slotName || null,
      root: !!rootTarget
    });
    collapsedKeys.delete(String(targetKey || pageRootKey(getCurrentRecords()) || ''));
    publishLayers(getCurrentRecords(), result.roots || []);
    return result;
  }

  function canAcceptRecord(record) {
    return !!record && (slotNames(record).some(function (name) { return !!slotArray(slotValueFor(record, name)); }) || (isContainerRecord(record) && !slotNames(record).length && (record.grootKey === 'groot-div' || (function () { var setting = findComponentSetting(record.grootKey); return setting && setting.canDrop === true && !(setting.scopedSlotNames || []).length; })())));
  }

  /**
   * 槽位注册表：图层树只读取已经存在的槽位；特殊槽位的创建由属性面板适配器负责。
   * 普通容器 / 已有默认槽位的兼容行为保持原样，不在这里推断或伪造业务槽位。
   */
  var SlotRegistry = {
    inspect: function (record) {
      return slotNames(record).map(function (name) {
        var value = slotValueFor(record, name), children = slotArray(value);
        return {name:name, exists:!!children, childCount:children ? children.length : 0, value:value};
      });
    },
    canAccept: canAcceptRecord,
    canAcceptSlot: function (record, name) {
      var value = slotValueFor(record, name);
      return !!slotArray(value);
    },
    resolve: function (records, targetKey, position, slotName, allowDefaultSlot) {
      return resolveDestination(records, targetKey, position, slotName, !!allowDefaultSlot);
    }
  };
  api.slotRegistry = SlotRegistry;

  var layerInstantiatorFactory = window.GrootModules && window.GrootModules.layerInstantiator;
  if (typeof layerInstantiatorFactory !== 'function') {
    throw Error('[Groot Design] CDN 原生组件创建引擎未正确注册。');
  }

  layerInstantiatorEngine = layerInstantiatorFactory({
    getCurrentRecords: getCurrentRecords,
    snapshotRecords: cloneStructure,
    cloneRecords: cloneStructure,
    getSelectedKey: selectedKey,
    restoreSelection: function (key) {
      store.commit('viewport/setCurrentEditInstanceKey', key || null);
      api.selectedKey = key || null;
    },
    getSlotNames: slotNames,
    getSlotValue: slotValueFor,
    getSlotArray: slotArray,
    resolveChildDestination: function (parentKey, slotName) {
      var destination = SlotRegistry.resolve(getCurrentRecords(), parentKey, 'inside', slotName, true);
      if (!destination) throw Error('父组件缺少目标槽位：' + parentKey + ' / ' + slotName);
      return {
        parentKey: destination.parentKey,
        slotName: destination.slotName,
        index: destination.index
      };
    },
    findComponentSetting: findComponentSetting,
    addInstance: function (payload) {
      store.commit('viewport/addInstance', payload);
    },
    afterPrepareNode: function (newKey, node) {
      if (!Array.isArray(node.tabEntries)) return;
      var current = getCurrentRecords()[newKey];
      if (!current || current.grootKey !== 'liveGrootIegTabs') {
        throw Error('Tab 槽位配置只能应用于 Tab 组件：' + newKey);
      }
      if (node.tabEntries.length < 2 || node.tabEntries.length > 10) {
        throw Error('Tab 槽位数量必须在 2 到 10 之间。');
      }
      var prepared = cloneStructure(getCurrentRecords());
      tabWriteEntries(prepared[newKey], node.tabEntries);
      var oldStatic = getStaticProps(current);
      var nextStatic = getStaticProps(prepared[newKey]);
      Object.keys(nextStatic).forEach(function (field) {
        if (!Object.is(oldStatic[field], nextStatic[field])) {
          commitNativeField(newKey, 'propsData.static.' + field, nextStatic[field]);
        }
      });
      var latest = cloneStructure(getCurrentRecords());
      latest[newKey] = Object.assign({}, latest[newKey], {
        slots: recordSlots(prepared[newKey]) || {}
      });
      store.commit('viewport/setInstanceSetting', latest);
    },
    finalizeTree: function (records, context) {
      var sourceRecords = {};
      context.nodes.forEach(function (node) {
        if (node && node.sourceRecord) sourceRecords[node.id] = node.sourceRecord;
      });
      if (Object.keys(sourceRecords).length) {
        remapRichForAliases(records, sourceRecords, context.mapping);
      }
    },
    replaceRecords: function (records) {
      store.commit('viewport/setInstanceSetting', records);
    }
  });

  if(!hasModuleMethods(layerInstantiatorEngine,['instantiate','cloneSubtrees']))throw Error('[Groot Design] 原生组件创建引擎缺少必要接口。');

  /* 通用稀疏组件树格式：roots 为根节点 ID；nodes 使用 id、componentKey、parentId、slotName、index。
     sparse 节点可用 props 覆盖 data.propsData.static，或用 overrides 覆盖原生记录的普通字段；
     未提供字段保留 addInstance 生成的原生默认值。clone 节点由内部复制适配器提供 sourceRecord。 */
  api.instantiateLayerTree = function (spec, options) {
    if(spec&&Array.isArray(spec.nodes)&&spec.nodes.every(function(node){return !node.sourceRecord&&node.mode!=='clone';}))return api.instantiateLayerTreePhased(spec,options||{});
    return layerInstantiatorEngine.instantiate(spec, options || {});
  };


  /** Groot Layer Payload：交互创建、批量导入和跨文件复制共用的可移植组件数据结构。 */
  var LAYER_PAYLOAD_SCHEMA = 'groot.layer-payload';
  var LAYER_PAYLOAD_VERSION = 1;
  var LAYER_PAYLOAD_MIME = 'application/x-groot-layer-payload+json';

  function jsonClone(value, label) {
    try {
      return JSON.parse(JSON.stringify(value == null ? null : value));
    } catch (error) {
      throw new Error((label || '组件数据') + '不是可序列化的 JSON 数据。');
    }
  }

  function normalizeLayerPayload(input) {
    var payload = typeof input === 'string' ? JSON.parse(input) : input;
    if (!payload || typeof payload !== 'object') throw new Error('组件包数据无效。');
    if (payload.schema !== LAYER_PAYLOAD_SCHEMA || Number(payload.version) !== LAYER_PAYLOAD_VERSION) {
      throw new Error('不支持的组件包格式或版本。');
    }
    if (!Array.isArray(payload.roots) || !Array.isArray(payload.nodes) ||
        !payload.roots.length || !payload.nodes.length) {
      throw new Error('组件包缺少根节点或节点数据。');
    }
    if (payload.nodes.length > 2000) throw new Error('单个组件包超过 2000 个节点限制。');

    var ids = new Set();
    var nodes = payload.nodes.map(function (node, index) {
      if (!node || node.id == null || !node.componentKey) {
        throw new Error('组件包节点缺少 id 或 componentKey，位置：' + index);
      }
      var id = String(node.id);
      if (ids.has(id)) throw new Error('组件包存在重复节点 ID：' + id);
      ids.add(id);
      var mode = node.mode || 'sparse';
      if (mode !== 'sparse') throw new Error('可移植组件包只允许 sparse 模式：' + id);
      var normalized = {
        id: id,
        componentKey: String(node.componentKey),
        parentId: node.parentId == null ? null : String(node.parentId),
        slotName: node.slotName == null ? null : String(node.slotName),
        index: Number.isFinite(Number(node.index)) ? Number(node.index) : index,
        mode: 'sparse'
      };
      if (node.prepareProps && typeof node.prepareProps === 'object') normalized.prepareProps = jsonClone(node.prepareProps, '优先初始化属性');
      if (node.props && typeof node.props === 'object') normalized.props = jsonClone(node.props, '组件属性');
      if (node.overrides && typeof node.overrides === 'object') normalized.overrides = jsonClone(node.overrides, '组件覆盖参数');
      if (node.creationPolicy) normalized.creationPolicy=String(node.creationPolicy);
      if (node.aliasName != null) normalized.aliasName = String(node.aliasName);
      if (Array.isArray(node.tabEntries)) normalized.tabEntries = jsonClone(node.tabEntries, 'Tab 槽位配置');
      if (Array.isArray(node.ensureSlots)) normalized.ensureSlots = jsonClone(node.ensureSlots, '槽位初始化声明');
      if (node.resourceBindings != null) {
        if (!Array.isArray(node.resourceBindings)) throw new Error('组件资源绑定必须是数组：' + id);
        normalized.resourceBindings = jsonClone(node.resourceBindings, '组件资源绑定');
      }
      return normalized;
    });

    var roots = payload.roots.map(String);
    var rootSet = new Set(roots);
    if (rootSet.size !== roots.length) throw new Error('组件包根节点重复。');
    var byId = new Map(nodes.map(function (node) { return [node.id, node]; }));
    roots.forEach(function (id) {
      if (!byId.has(id) || byId.get(id).parentId != null) throw new Error('组件包根节点引用无效：' + id);
    });
    nodes.forEach(function (node) {
      if (node.parentId == null) {
        if (!rootSet.has(node.id)) throw new Error('组件包存在未声明的根节点：' + node.id);
      } else {
        if (!byId.has(node.parentId)) throw new Error('组件包找不到父节点：' + node.parentId);
        if (!node.slotName) throw new Error('组件包子节点缺少 Slot：' + node.id);
      }
    });

    var resources = Array.isArray(payload.resources) ? jsonClone(payload.resources, '资源清单') : [];
    if (resources.length > 5000) throw new Error('组件包资源数量超过限制。');
    var resourceIds = new Set();
    resources.forEach(function (resource) {
      if (!resource || resource.id == null) throw new Error('资源清单存在缺少 id 的资源。');
      var id = String(resource.id);
      if (resourceIds.has(id)) throw new Error('资源清单存在重复 ID：' + id);
      resourceIds.add(id);
    });
    nodes.forEach(function (node) {
      (node.resourceBindings || []).forEach(function (binding) {
        if (!binding || binding.resourceId == null || !resourceIds.has(String(binding.resourceId))) {
          throw new Error('组件资源绑定找不到资源：' + node.id);
        }
        var target = String(binding.target || '');
        if (!/^(props|overrides)\.[A-Za-z0-9_$.-]+$/.test(target) ||
            target.split('.').some(function (part) { return !part || part === '__proto__' || part === 'prototype' || part === 'constructor'; })) {
          throw new Error('组件资源绑定目标无效：' + target);
        }
      });
    });
    return {
      schema: LAYER_PAYLOAD_SCHEMA,
      version: LAYER_PAYLOAD_VERSION,
      roots: roots,
      nodes: nodes,
      resources: resources,
      metadata: payload.metadata && typeof payload.metadata === 'object'
        ? jsonClone(payload.metadata, '组件包元数据')
        : {}
    };
  }

  function createLayerPayload(spec, metadata, resources) {
    if (!spec || !Array.isArray(spec.roots) || !Array.isArray(spec.nodes)) {
      throw new Error('创建组件包需要 roots 和 nodes。');
    }
    return normalizeLayerPayload({
      schema: LAYER_PAYLOAD_SCHEMA,
      version: LAYER_PAYLOAD_VERSION,
      roots: spec.roots,
      nodes: spec.nodes,
      resources: resources || spec.resources || [],
      metadata: metadata || spec.metadata || {}
    });
  }

  function createSingleComponentPayload(componentKey) {
    if (!componentKey) throw new Error('缺少原生组件类型。');
    return createLayerPayload({
      roots: ['root'],
      nodes: [{
        id: 'root',
        componentKey: String(componentKey),
        parentId: null,
        mode: 'sparse',
        creationPolicy:'new',
        overrides: {}
      }]
    }, { origin: 'workbench-component-drag' });
  }

  function serializeLayerPayload(payload) {
    return JSON.stringify(normalizeLayerPayload(payload));
  }

  function applyLayerPayloadResources(payload) {
    var resources = new Map((payload.resources || []).map(function (resource) {
      return [String(resource.id), resource];
    }));
    function assignPath(target, path, value) {
      var parts = path.split('.');
      var current = target;
      for (var i = 0; i < parts.length - 1; i++) {
        if (!current[parts[i]] || typeof current[parts[i]] !== 'object') current[parts[i]] = {};
        current = current[parts[i]];
      }
      current[parts[parts.length - 1]] = value;
    }
    payload.nodes.forEach(function (node) {
      (node.resourceBindings || []).forEach(function (binding) {
        var resource = resources.get(String(binding.resourceId));
        var url = resource && String(resource.url || '');
        if (!/^https?:\/\//i.test(url)) {
          throw new Error('资源尚未上传或缺少有效 URL：' + (resource && resource.fileName || binding.resourceId));
        }
        var path = String(binding.target);
        if (path.indexOf('props.') === 0) {
          node.props = node.props || {};
          assignPath(node.props, path.slice(6), url);
        } else if (path.indexOf('overrides.') === 0) {
          node.overrides = node.overrides || {};
          assignPath(node.overrides, path.slice(10), url);
        }
      });
      delete node.resourceBindings;
    });
    return payload;
  }

  function insertLayerPayload(input, targetKey, position, slotName) {
    if (!layerInstantiatorEngine) throw new Error('原生组件创建引擎尚未初始化。');
    var payload = applyLayerPayloadResources(normalizeLayerPayload(input));
    var destination = SlotRegistry.resolve(getCurrentRecords(), targetKey, position || 'root', slotName || null, false);
    if (!destination) throw new Error('未找到有效的组件包插入位置。');

    var result = api.instantiateLayerTreePhased(payload, {
      resolveRootDestination: function (rootNode, rootIndex) {
        return {
          parentKey: destination.parentKey,
          slotName: destination.slotName,
          index: destination.index + rootIndex
        };
      }
    });

    collapsedKeys.delete(String(destination.parentKey));
    publishLayers(getCurrentRecords(), result.roots);
    return result;
  }

  function writeLayerPayloadTransfer(dataTransfer, input) {
    if (!dataTransfer || typeof dataTransfer.setData !== 'function') {
      throw new Error('当前拖拽环境不支持组件包传递。');
    }
    var serialized = serializeLayerPayload(input);
    if (serialized.length > 5 * 1024 * 1024) throw new Error('组件包超过 5 MB 拖拽数据限制。');
    dataTransfer.setData(LAYER_PAYLOAD_MIME, serialized);
    dataTransfer.effectAllowed = 'copy';
    return true;
  }

  function readLayerPayloadTransfer(dataTransfer) {
    if (!transferHasType(dataTransfer, LAYER_PAYLOAD_MIME)) return null;
    var raw = dataTransfer.getData(LAYER_PAYLOAD_MIME);
    if (!raw) return null;
    return normalizeLayerPayload(raw);
  }

  api.layerPayload = {
    schema: LAYER_PAYLOAD_SCHEMA,
    version: LAYER_PAYLOAD_VERSION,
    create: createLayerPayload,
    createSingle: createSingleComponentPayload,
    normalize: normalizeLayerPayload,
    serialize: serializeLayerPayload,
    insert: insertLayerPayload,
    writeTransfer: writeLayerPayloadTransfer,
    readTransfer: readLayerPayloadTransfer
  };

  /* 跨编辑器缓存只保存可移植抽象数据；本文件内 Ctrl+C / Ctrl+V 仍使用原生路径。 */
  var CROSS_FILE_CACHE_PREFIX = 'groot.cross-file.v1.';
  var CROSS_FILE_CACHE_TTL = 7 * 24 * 60 * 60 * 1000;
  function createTransferToken() {
    var bytes = new Uint8Array(16);
    if (window.crypto && typeof window.crypto.getRandomValues === 'function') window.crypto.getRandomValues(bytes);
    else for (var i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    return 'GROOT-' + Array.prototype.map.call(bytes, function (value) { return value.toString(16).padStart(2, '0'); }).join('').toUpperCase();
  }
  api.cacheCrossFilePayload = function (payload) {
    var normalized = normalizeLayerPayload(payload);
    var token = createTransferToken();
    var entry = { token: token, createdAt: Date.now(), expiresAt: Date.now() + CROSS_FILE_CACHE_TTL, payload: normalized };
    try { localStorage.setItem(CROSS_FILE_CACHE_PREFIX + token, JSON.stringify(entry)); }
    catch (error) { throw new Error('跨文件缓存写入失败：' + error.message); }
    return { token: token, expiresAt: entry.expiresAt, nodeCount: normalized.nodes.length };
  };
  api.readCrossFilePayload = function (token) {
    var clean = String(token || '').trim().toUpperCase();
    if (!/^GROOT-[A-F0-9]{32}$/.test(clean)) throw new Error('剪贴板口令格式不正确。');
    var raw = localStorage.getItem(CROSS_FILE_CACHE_PREFIX + clean);
    if (!raw) throw new Error('没有找到对应缓存；请确认来源编辑器仍在同一浏览器配置中，且缓存未清理。');
    var entry = JSON.parse(raw);
    if (!entry || entry.token !== clean || Number(entry.expiresAt) < Date.now()) {
      localStorage.removeItem(CROSS_FILE_CACHE_PREFIX + clean);
      throw new Error('跨文件缓存已过期或校验失败，请重新复制。');
    }
    return normalizeLayerPayload(entry.payload);
  };
  api.copyCrossFileToken = async function (payload) {
    var cached = api.cacheCrossFilePayload(payload);
    if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
      return Object.assign(cached, { copied: false, message: '缓存已保存，请手动复制口令：' + cached.token });
    }
    try {
      await navigator.clipboard.writeText(cached.token);
      return Object.assign(cached, { copied: true });
    } catch (error) {
      return Object.assign(cached, { copied: false, message: '缓存已保存，但浏览器未授权写入剪贴板，请手动复制口令：' + cached.token });
    }
  };
  api.pasteCrossFileToken = function (token, targetKey) {
    var payload = api.readCrossFilePayload(token);
    var target = targetKey || selectedKey();
    var record = target && getCurrentRecords()[target];
    var position = record && isContainerRecord(record) ? 'inside' : 'after';
    return insertLayerPayload(payload, target || null, position, null);
  };

  function hasDropSlots(record) { return SlotRegistry.canAccept(record); }

  function getLayerDropPosition(event, row, record, isPageRoot) {
    if (isPageRoot) return 'inside';
    var rect = row.getBoundingClientRect();
    var ratio = (event.clientY - rect.top) / Math.max(1, rect.height);
    if (isContainerRecord(record)) {
      if (ratio < .24) return 'before';
      if (ratio > .76) return 'after';
      return 'inside';
    }
    return ratio < .5 ? 'before' : 'after';
  }

  function clearRowDropState(row) {
    row.classList.remove('is-drop-before', 'is-drop-after', 'is-drop-inside', 'is-drop-invalid');
  }

  function showRowDropState(row, position, valid) {
    clearRowDropState(row);
    if (!valid) {
      row.classList.add('is-drop-invalid');
      return;
    }
    row.classList.add(position === 'before' ? 'is-drop-before' : position === 'after' ? 'is-drop-after' : 'is-drop-inside');
  }

  var collapsedKeys = new Set();
  api.collapseSelectedLayers=function(){
    var records=getCurrentRecords(),keys=Object.keys(records);
    var chosen=Array.from(multiKeys).filter(function(k){return !!records[k];});
    if(!chosen.length&&selectedKey()&&records[selectedKey()])chosen=[selectedKey()];
    keys.forEach(function(k){
      if(!chosen.length||chosen.indexOf(k)>=0||chosen.some(function(parent){return isDescendantKey(k,parent,records);})) {
        var hasChildren=keys.some(function(child){return String(records[child].parentInstanceKey||'')===String(k);})||slotNames(records[k]).some(function(name){return (slotArray(slotValueFor(records[k],name))||[]).length>0;});
        if(hasChildren)collapsedKeys.add(k);
      }
    });
    if(api.active)renderLayers();
  };


  function makeLayerNode(nodeData, selected, depth) {
    depth = depth || 0;
    var node = document.createElement('div');
    node.className = 'gd-layer-node';
    node.dataset.depth = String(depth);

    var row = document.createElement('div');
    row.className = 'gd-layer-row' + (multiKeys.has(nodeData.key) ? ' is-selected' : '') + (nodeData.isRoot ? ' is-page-root' : '');
    row.dataset.instanceKey = nodeData.key;
    row.dataset.grootKey = nodeData.record.grootKey || '';
    row.setAttribute('data-groot-key', nodeData.record.grootKey || '');
    row.dataset.depth = String(depth);
    row.tabIndex = 0;
    row.draggable = !nodeData.isRoot;

    var twist = document.createElement('button');
    twist.type = 'button';
    twist.className = 'gd-layer-twist' + (nodeData.groups.some(function (group) { return group.children.length; }) ? '' : ' is-empty');
    twist.textContent = nodeData.expanded ? '▾' : '▸';
    twist.title = nodeData.expanded ? '折叠子图层' : '展开子图层';
    twist.setAttribute('aria-expanded', String(nodeData.expanded));

    var icon = document.createElement('i');
    icon.className = 'gd-layer-icon';
    icon.setAttribute('aria-hidden', 'true');

    var label = document.createElement('span');
    label.className = 'gd-layer-name';
    label.textContent = layerName(nodeData.record, nodeData.key);
    label.title = String(nodeData.key || '');
    var activeLayerKey=multiKeys.size<=1?selectedKey():null,activeRichSource=activeLayerKey&&(associatedSourceKey(activeLayerKey)||(textData(getCurrentRecords()[activeLayerKey])&&(richLinks(activeLayerKey).length===1||positionRelation(activeLayerKey))?activeLayerKey:null)),isActiveRichPair=!!(activeRichSource&&(nodeData.key===activeRichSource||associatedSourceKey(nodeData.key)===activeRichSource));
    if(isActiveRichPair){var linkMark=document.createElement('span');linkMark.className='gd-rich-link-mark';linkMark.innerHTML='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m10 13 4-4M8 16l-1 1a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m2 0 1-1a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0"/></svg>';linkMark.title='当前选中组件的关联图层';linkMark.style.cssText='display:inline-flex;align-items:center;flex:0 0 16px;color:#3985e8;line-height:1';row.appendChild(twist);row.appendChild(linkMark);row.appendChild(icon);row.appendChild(label);}else{row.appendChild(twist);row.appendChild(icon);row.appendChild(label);}

    var actions = document.createElement('span');
    actions.className = 'gd-layer-actions';
    function actionButton(title, glyph, callback) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'gd-layer-action';
      button.title = title;
      button.textContent = glyph;
      button.addEventListener('pointerdown', function (event) { event.stopPropagation(); });
      button.addEventListener('mousedown', function (event) { event.stopPropagation(); });
      button.addEventListener('dblclick', function (event) { event.stopPropagation(); });
      button.addEventListener('click', function (event) { event.preventDefault(); event.stopImmediatePropagation(); callback(); });
      actions.appendChild(button);
      return button;
    }
    if(nodeData.record.grootKey==='liveGrootLiveImage'&&!nodeData.isRoot&&!richForMarker(nodeData.record)&&!richSourceKey(nodeData.key)){
      var convert=actionButton('转为容器','',function(){try{convertImageToContainer(nodeData.key);}catch(error){window.alert('转为容器失败：'+error.message);}});
      var convertIcon=document.createElement('i');convertIcon.style.cssText='font-family:GrootComponents;font-style:normal;font-size:16px';
      var glyph=typeof api.getComponentIconGlyph==='function'?api.getComponentIconGlyph('groot-div'):null;
      convertIcon.textContent=glyph&&glyph.text?glyph.text:String.fromCodePoint(LAYER_FILTER_ICON_CODES.container);
      if(glyph&&glyph.font)convertIcon.style.fontFamily=glyph.font;
      convert.appendChild(convertIcon);
    }
    if(!nodeData.isRoot)actionButton('删除图层','×',function(){requestDelete([nodeData.key]);});

    row.appendChild(actions);
    node.appendChild(row);

    twist.addEventListener('click', function (event) {
      event.stopPropagation();
      if (collapsedKeys.has(nodeData.key)) collapsedKeys.delete(nodeData.key);
      else collapsedKeys.add(nodeData.key);
      renderLayers();
    });
    row.addEventListener('click', function (event) { if (event.target.closest('button,input,.gd-layer-actions')) return; layerList.focus({preventScroll:true}); chooseLayer(nodeData.key,event); });
    label.addEventListener('dblclick', function (event) {
      if(renameInput)return;
      event.preventDefault(); event.stopPropagation();
      var input = document.createElement('input');
      input.className = 'gd-layer-rename';
      var currentAlias = nodeData.record.data && nodeData.record.data.aliasName || '';
      input.value = currentAlias || componentDisplayName(nodeData.record);
      renameInput=input; row.draggable=false; row.classList.add('is-renaming'); ui.left.classList.add('is-renaming'); label.replaceWith(input); updateLayerNameWidth();
      input.focus(); input.select();
      var done = false;
      function finish(save) {
        if (done) return; done = true; renameInput=null; ui.left.classList.remove('is-renaming'); row.classList.remove('is-renaming');
        if (save) renameLayer(nodeData.key, input.value);
        else renderLayers();
      }
      input.gdFinish=finish; input.addEventListener('keydown',function(e){e.stopPropagation();});
      input.addEventListener('blur', function () { finish(true); });
    });
    row.addEventListener('pointerenter', function () {
      api.hoveredKey = nodeData.key;
      row.classList.add('is-hovered');
    });
    row.addEventListener('pointerleave', function () {
      if (api.hoveredKey === nodeData.key) api.hoveredKey = null;
      row.classList.remove('is-hovered');
    });
    row.addEventListener('dragstart', function (event) {
      if (event.target && event.target.closest && event.target.closest('button,input')) {
        event.preventDefault();
        return;
      }
      if(!multiKeys.has(nodeData.key)){multiKeys=new Set([nodeData.key]);paintSelection();}
      api.draggedLayer = { key: nodeData.key, keys:Array.from(multiKeys) }; ui.left.classList.add('is-dragging'); updateHighlight();
      if (event.dataTransfer) {
        event.dataTransfer.setData('application/x-groot-layer-key', nodeData.key);
        event.dataTransfer.setData('text/plain', nodeData.key);
        event.dataTransfer.effectAllowed = 'copyMove';
      }
      closeDrawer();
    });
    row.addEventListener('dragend', function () {
      api.draggedLayer = null; ui.left.classList.remove('is-dragging');
      scheduleRender(60);
      clearRowDropState(row);
      $$('.gd-layer-slot.is-drop-target', layerList).forEach(function (slot) { slot.classList.remove('is-drop-target'); });
      var canvas = $('.gd-layer-canvas', layerList);
      if (canvas) canvas.classList.remove('is-root-drop-target');
    });
    row.addEventListener('dragover', function (event) {
      if (!isWorkbenchDrag(event)) return;
      event.preventDefault();
      event.stopPropagation();
      var draggedKey = api.draggedLayer && api.draggedLayer.key;
      var isLayerDrag = transferHasType(event.dataTransfer, 'application/x-groot-layer-key');
      var isAbstractTreeDrag = transferHasType(event.dataTransfer, ABSTRACT_TREE_MIME);
      var position = getLayerDropPosition(event, row, nodeData.record, nodeData.isRoot);
      var valid = true;
      if (isLayerDrag && draggedKey) {
        var rr=getCurrentRecords(), dd=SlotRegistry.resolve(rr,nodeData.key,position,null,false);
        valid=!!dd && orderedRoots(api.draggedLayer.keys,rr).every(function(k){return dd.parentKey!==k&&!isDescendantKey(dd.parentKey,k,rr);});
      } else if (isAbstractTreeDrag) {
        var candidateRecords=cloneStructure(getCurrentRecords());
        valid=!!SlotRegistry.resolve(candidateRecords,nodeData.key,position,null,true);
      }
      if (position === 'inside' && !hasDropSlots(nodeData.record) && !isAbstractTreeDrag) valid = false;
      showRowDropState(row, position, valid);
      event.dataTransfer.dropEffect = valid ? (isLayerDrag && !event.altKey ? 'move' : 'copy') : 'none';
    });
    row.addEventListener('dragleave', function (event) {
      if (event.relatedTarget && row.contains(event.relatedTarget)) return;
      clearRowDropState(row);
    });
    row.addEventListener('drop', function (event) {
      if (!isWorkbenchDrag(event)) return;
      event.preventDefault();
      event.stopPropagation();
      var payload = getTransferPayload(event.dataTransfer);
      var position = getLayerDropPosition(event, row, nodeData.record, nodeData.isRoot);
      clearRowDropState(row);
      if (position === 'inside' && !hasDropSlots(nodeData.record) && !payload.abstractTree) { console.warn('[Groot Design] 容器未提供可写入的槽位'); return; }
      if (payload.abstractTree) {
        try { insertCandidateAbstractTree(payload.abstractTree, nodeData.key, position, null, false); }
        catch (error) { console.error('[Groot Design] 插入候选抽象树失败：', error); }
      } else if (payload.layerPayload) {
        try { insertLayerPayload(payload.layerPayload, nodeData.key, position, null); }
        catch (error) { console.error('[Groot Design] 插入组件包失败：', error); }
      } else if (payload.layerKey) {
        if (!moveLayer(payload.layerKey, nodeData.key, position,null,event.altKey,api.draggedLayer && api.draggedLayer.keys)) {
          console.warn('[Groot Design] 图层移动失败：请确认目标插槽有效，且不会形成循环嵌套。');
        }
      } else if (payload.componentKey) {
        createComponentAtLayer(payload.componentKey, nodeData.key, position);
      }
    });

    if (nodeData.groups.some(function (group) { return group.children.length; }) && nodeData.expanded) {
      var childrenWrap = document.createElement('div');
      childrenWrap.className = 'gd-layer-children';
      nodeData.groups.forEach(function (group) {
        var slot = document.createElement('div');
        slot.className = 'gd-layer-slot';
        slot.dataset.parentKey = nodeData.key;
        slot.dataset.slotName = group.name || 'default';
        var slotLabel = document.createElement('div');
        slotLabel.className = 'gd-layer-slot-name';
        slotLabel.textContent = group.name || 'default';
        slot.addEventListener('dragover', function (event) {
          if (!isWorkbenchDrag(event)) return;
          if (event.target && event.target.closest && event.target.closest('.gd-layer-row')) return;
          event.preventDefault();
          event.stopPropagation();
          slot.classList.add('is-drop-target');
          if (event.dataTransfer) event.dataTransfer.dropEffect = api.draggedLayer && !event.altKey ? 'move' : 'copy';
        });
        slot.addEventListener('dragleave', function (event) {
          if (event.relatedTarget && slot.contains(event.relatedTarget)) return;
          slot.classList.remove('is-drop-target');
        });
        slot.addEventListener('drop', function (event) {
          if (!isWorkbenchDrag(event)) return;
          if (event.target && event.target.closest && event.target.closest('.gd-layer-row')) return;
          event.preventDefault();
          event.stopPropagation();
          slot.classList.remove('is-drop-target');
          var payload = getTransferPayload(event.dataTransfer);
          if (payload.abstractTree) {
            try { insertCandidateAbstractTree(payload.abstractTree, nodeData.key, 'inside', group.name, false); }
            catch (error) { console.error('[Groot Design] 插入候选抽象树失败：', error); }
          } else if (payload.layerPayload) {
            try { insertLayerPayload(payload.layerPayload, nodeData.key, 'inside', group.name); }
            catch (error) { console.error('[Groot Design] 插入组件包失败：', error); }
          } else if (payload.layerKey) {
            if (!moveLayer(payload.layerKey, nodeData.key, 'inside', group.name,event.altKey,api.draggedLayer && api.draggedLayer.keys)) {
              console.warn('[Groot Design] 无法移动到此插槽：请确认不会形成循环嵌套。');
            }
          } else if (payload.componentKey) {
            createComponentAtLayer(payload.componentKey, nodeData.key, 'inside', group.name);
          }
        });
        if (!(group.name === 'default' && nodeData.groups.length === 1 && isContainerRecord(nodeData.record))) slot.appendChild(slotLabel);
        if (!group.children.length) {
          var emptySlot = document.createElement('div');
          emptySlot.className = 'gd-layer-slot-empty';
          emptySlot.textContent = '拖入此插槽';
          slot.appendChild(emptySlot);
        }
        group.children.forEach(function (child) {
          slot.appendChild(makeLayerNode(child, selected, depth + 1));
        });
        childrenWrap.appendChild(slot);
      });
      node.appendChild(childrenWrap);
    }
    return node;
  }

  function renderLayers() {
    if(renameInput||deleteDialog)return;
    refreshPositionBindings(false);
    if(selectionPage!==currentPage()){selectionPage=currentPage();multiKeys.clear();selectionAnchor=null;}
    var primary=selectedKey(); if(primary&&!multiKeys.has(primary))multiKeys=new Set([primary]);
    ui.left.classList.toggle('is-multi',multiKeys.size>1);
    layerList.tabIndex=0;
    var entries = getLayerEntries();
    var selected = selectedKey();
    var records = {};
    entries.forEach(function (item) { records[item.key] = item.record; });
    var pageRoot = pageRootKey(records);
    var childrenByParent = new Map();
    entries.forEach(function (item) {
      var parentKey = item.record.parentInstanceKey;
      if (parentKey && records[parentKey]) {
        if (!childrenByParent.has(parentKey)) childrenByParent.set(parentKey, []);
        childrenByParent.get(parentKey).push(item);
      }
    });

    var visited = new Set();
    function buildNode(item, ancestry) {
      var key = item.key;
      if (visited.has(key) || ancestry.has(key)) return null;
      visited.add(key);
      var nextAncestry = new Set(ancestry);
      nextAncestry.add(key);
      var childItems = childrenByParent.get(key) || [];
      var childLookup = new Map(childItems.map(function (child) { return [child.key, child]; }));
      var used = new Set();
      var groups = [];
      /** 槽位数组为同级顺序依据。 */
      var names = slotNames(item.record);
      if (!names.length && item.record.grootKey === 'groot-div') names = ['default'];
      names.forEach(function (slotName) {
        var slotValue = slotValueFor(item.record, slotName);
        var ids = Array.isArray(slotValue) ? slotValue : (slotValue && Array.isArray(slotValue.children) ? slotValue.children : []);
        var children = [];
        ids.forEach(function (childKey) {
          childKey = String(childKey);
          var childItem = childLookup.get(childKey);
          if (!childItem || used.has(childKey)) return;
          var built = buildNode(childItem, nextAncestry);
          if (built) {
            built.slotName = slotName;
            children.push(built);
            used.add(childKey);
          }
        });
        groups.push({ name: slotName, children: children });
      });

      /** Keep any parent-linked records missing from slots visible, without inventing their slot. */
      var leftovers = [];
      childItems.forEach(function (childItem) {
        if (used.has(childItem.key)) return;
        var built = buildNode(childItem, nextAncestry);
        if (built) leftovers.push(built);
      });
      if (leftovers.length) groups.push({ name: '未归属插槽', children: leftovers });

      return {
        key: key,
        record: item.record,
        isRoot: key === pageRoot,
        groups: groups,
        expanded: !collapsedKeys.has(key)
      };
    }

    var roots = entries.filter(function (item) {
      var parentKey = item.record.parentInstanceKey;
      return !parentKey || !records[parentKey];
    });
    var tree = [];
    roots.forEach(function (item) {
      var node = buildNode(item, new Set());
      if (node) tree.push(node);
    });
    /** Orphans/cycles should not silently disappear; show them under a diagnostic root group. */
    var unvisited = entries.filter(function (item) { return !visited.has(item.key); });
    unvisited.forEach(function (item) {
      var node = buildNode(item, new Set());
      if (node) tree.push(node);
    });

    var savedScrollLeft = layerList.scrollLeft, savedScrollTop = layerList.scrollTop;
    layerList.innerHTML = '';
    var canvas = document.createElement('div');
    canvas.className = 'gd-layer-canvas';
    canvas.addEventListener('click',function(e){if(!e.target.closest('.gd-layer-row'))clearSelectionWithoutScroll(e,null,e.target);});
    layerList.appendChild(canvas);
    canvas.addEventListener('dragover', function (event) {
      if (!isWorkbenchDrag(event)) return;
      if (event.target && event.target.closest && event.target.closest('.gd-layer-row,.gd-layer-slot')) return;
      event.preventDefault();
      canvas.classList.add('is-root-drop-target');
      if (event.dataTransfer) event.dataTransfer.dropEffect = api.draggedLayer && !event.altKey ? 'move' : 'copy';
    });
    canvas.addEventListener('dragleave', function (event) {
      if (event.relatedTarget && canvas.contains(event.relatedTarget)) return;
      canvas.classList.remove('is-root-drop-target');
    });
    canvas.addEventListener('drop', function (event) {
      if (!isWorkbenchDrag(event)) return;
      if (event.target && event.target.closest && event.target.closest('.gd-layer-row,.gd-layer-slot')) return;
      event.preventDefault();
      event.stopPropagation();
      canvas.classList.remove('is-root-drop-target');
      var payload = getTransferPayload(event.dataTransfer);
      if (payload.abstractTree) {
        try { insertCandidateAbstractTree(payload.abstractTree, null, 'inside', null, true); }
        catch (error) { console.error('[Groot Design] 插入候选抽象树失败：', error); }
      } else if (payload.layerPayload) {
        try { insertLayerPayload(payload.layerPayload, null, 'root', null); }
        catch (error) { console.error('[Groot Design] 插入组件包失败：', error); }
      } else if (payload.layerKey) {
        if (!moveLayerToRoot(payload.layerKey,event.altKey,api.draggedLayer && api.draggedLayer.keys)) console.warn('[Groot Design] 无法将图层移动到根级。');
      } else if (payload.componentKey) {
        createComponentAtLayer(payload.componentKey, null, 'root');
      }
    });
    if(layerFilterQuery||layerTypeFilters.size){function matchesLayerFilter(node){var key=String(node.record.grootKey||''),name=(layerName(node.record,node.key)+' '+componentDisplayName(node.record)+' '+String(node.key)).toLowerCase(),textMatch=!layerFilterQuery||name.indexOf(layerFilterQuery)>=0;var typeMatch=!layerTypeFilters.size||(layerTypeFilters.has('container')&&(/container|layout|group|tabs|carousel|slot|panel|div/i.test(key+' '+name)))||(layerTypeFilters.has('button')&&(/button|btn/i.test(key+' '+name)))||(layerTypeFilters.has('text')&&(/文本|文字|富文本|富文字|rich.?text|text.?component|text|label|rich/i.test(key+' '+name)));return textMatch&&typeMatch;}
      function filterBranch(node){var own=matchesLayerFilter(node),kept=[];node.groups.forEach(function(group){var children=[];group.children.forEach(function(child){var result=filterBranch(child);if(result)children.push(result);});if(children.length)kept.push({name:group.name,children:children});});if(!own&&!kept.length)return null;node.groups=kept;if(kept.length)node.expanded=true;return node;}
      tree=tree.map(filterBranch).filter(Boolean);
    }
    layerCount.textContent = entries.length ? entries.length + ' 个' : '0 个';
    if (!entries.length) {
      var empty = document.createElement('div');
      empty.className = 'gd-tree-empty';
      empty.textContent = '当前页面暂无组件';
      canvas.appendChild(empty);
      return;
    }
    tree.forEach(function (node) {
      canvas.appendChild(makeLayerNode(node, selected, 0));
    });
    requestAnimationFrame(function () {
      if (!canvas.isConnected) return;
      measureLayerContent();
      layerList.scrollLeft = savedScrollLeft; layerList.scrollTop = savedScrollTop;
      updateLayerNameWidth();
    });
  }

  /** 用真实字体度量完整文本，滚动宽度不依赖已经裁切的标签。 */
  var layerMeasureCanvas = document.createElement('canvas');
  var layerMeasureContext = layerMeasureCanvas.getContext('2d');
  function measureLayerContent() {
    var canvas = $('.gd-layer-canvas', layerList);
    if (!canvas || !layerList.clientWidth) return;
    var start = layerList.getBoundingClientRect().left + layerList.clientLeft;
    var fullWidth = layerList.clientWidth;
    $$('.gd-layer-name', canvas).forEach(function(label) {
      var style = getComputedStyle(label), rect = label.getBoundingClientRect();
      layerMeasureContext.font = style.font || [style.fontWeight,style.fontSize,style.fontFamily].join(' ');
      var textWidth = Math.ceil(layerMeasureContext.measureText(label.textContent).width) + 2;
      var x = rect.left - start + layerList.scrollLeft;
      fullWidth = Math.max(fullWidth,x + textWidth + 10);
    });
    canvas.style.setProperty('--gd-layer-content-width', Math.ceil(fullWidth) + 'px');
  }
  function updateLayerNameWidth() {
    var canvas = $('.gd-layer-canvas', layerList);
    if (!canvas || !layerList.clientWidth) return;
    var right = layerList.getBoundingClientRect().left + layerList.clientLeft + layerList.clientWidth;
    canvas.style.setProperty('--gd-layer-scroll-x', layerList.scrollLeft + 'px');
    $$('.gd-layer-row', canvas).forEach(function(row) {
      var label = $('.gd-layer-name,.gd-layer-rename', row);
      if (!label) return;
      var x = label.getBoundingClientRect().left, rowLeft = row.getBoundingClientRect().left;
      row.style.setProperty('--gd-layer-name-width', Math.max(0, Math.floor(right - x - 6)) + 'px');
      var actions = $('.gd-layer-actions',row);
      var actionWidth = actions ? actions.offsetWidth || 54 : 54;
      row.style.setProperty('--gd-layer-actions-left', Math.max(0, right-rowLeft-actionWidth-3) + 'px');
    });
  }
  if (typeof ResizeObserver !== 'undefined') {
    var layerResizeObserver = new ResizeObserver(function(){ if(api.active){measureLayerContent();updateLayerNameWidth();} });
    layerResizeObserver.observe(layerList);
    api.cleanupFns.push(function(){layerResizeObserver.disconnect();});
  }

  function protectedPage(path) { return path === '/home' || getPagePaths()[0] === path; }
  function renamePagePath(prePath, name) {
    if(protectedPage(prePath))return false;
    name=String(name).trim();
    var path='/'+name;
    if(!name || name.toLowerCase()==='home' || /[\/\s]/.test(name))return false;
    if(path===prePath)return true;
    var paths=getPagePaths();
    if(paths.indexOf(prePath)<0 || paths.indexOf(path)>=0)return false;
    if(!store._mutations['viewport/renameLanguagePage'] || !store._mutations['viewport/renamePage'])return false;
    var active=currentPage()===prePath;
    store.commit('viewport/renameLanguagePage',{prePath:prePath,path:path});
    store.commit('viewport/renamePage',{prePath:prePath,path:path});
    if(active && currentPage()!==path)store.commit('viewport/setState',{currentPage:path});
    scheduleRender(55);return true;
  }
  function removePagePath(path) {
    if(protectedPage(path)||getPagePaths().indexOf(path)<0)return;
    if(!store._mutations['viewport/deleteLanguagePage'] || !store._mutations['viewport/deletePage'])return;
    if(!window.confirm('确定删除 '+path+' 及页面内全部图层？'))return;
    store.commit('viewport/deleteLanguagePage',path);
    store.commit('viewport/deletePage',path);
    if(currentPage()===path)store.commit('viewport/setState',{currentPage:'/home'});
    scheduleRender(55);
  }
  /** 直接创建页面。initPages / initViewport 内部可能提交其他 mutation，不重复回放日志。 */
  var creatingPage = false;
  function nextPageId() {
    var used = new Set();
    function collect(value, depth) {
      if (!value || typeof value !== 'object' || depth > 4) return;
      if (value.pageId != null) used.add(String(value.pageId));
      if (value instanceof Map) value.forEach(function(v){collect(v,depth+1);});
      else Object.keys(value).forEach(function(k){if(k !== '__ob__')collect(value[k],depth+1);});
    }
    collect(vp.globalData,0); collect(vp.pages,0);
    var start = Math.floor(Math.random()*9000);
    for(var i=0;i<9000;i++){var offset=start+i;var id=String(1000+(offset-Math.floor(offset/9000)*9000));if(!used.has(id))return id;}
    throw new Error('无可用页面 ID');
  }
  function openNativePageAdd() {
    if(!api.active || creatingPage || renameInput)return;
    var required=['initPages','initViewport','setState','setGlobalData','updateLanguageGlobalData','addInstance','setCurrentEditInstanceKey'];
    if(required.some(function(k){return !store._mutations['viewport/'+k];})) {window.alert('缺少原生页面初始化接口');return;}
    var setting=findComponentSetting('groot-div');
    if(!setting){window.alert('未找到原生根容器注册对象');return;}
    var paths=getPagePaths(), n=1;
    while(paths.indexOf('/page'+n)>=0)n++;
    var name='page'+n,path='/'+name, previous=currentPage(), stopTrace=null, languageWritten=false;
    creatingPage=true;
    try {
      var data={title:name,pId:'',share:{showTitle:'',showSubTitle:'',url:'',title:'',desc:'',imageUrl:'',outsideActivityImage:'',insideActivityImage:'',bannerImage:''},pageId:nextPageId()};
      store.commit('viewport/initPages',{path:path,instanceSettings:{}});
      if(getPagePaths().indexOf(path)<0)throw new Error('initPages 未注册新页面');
      if(currentPage()!==path)store.commit('viewport/setState',{currentPage:path});
      if(currentPage()!==path)throw new Error('无法切换到新页面');
      multiKeys.clear();selectionAnchor=null;selectionPage=path;
      stopTrace=store.subscribe(function(m){if(m.type==='viewport/updateLanguageGlobalData' && m.payload && m.payload.page===path)languageWritten=true;});
      store.commit('viewport/setGlobalData',{value:data});
      if(!languageWritten)store.commit('viewport/updateLanguageGlobalData',{page:path,data:data});
      stopTrace();stopTrace=null;
      store.commit('viewport/initViewport');
      if(currentPage()!==path)throw new Error('初始化期间当前页面发生变化');
      var records=getCurrentRecords();
      if(!Object.keys(records).length){store.commit('viewport/addInstance',{componentSetting:setting});records=getCurrentRecords();}
      var rootKey=pageRootKey(records);
      if(!rootKey)throw new Error('新页面根容器初始化未完成');
      applyImportedNodeParams(rootKey,designPresetEngine.compose({componentKey:'groot-div',creationPolicy:'new',props:{},overrides:{}}));
      store.commit('viewport/setCurrentEditInstanceKey',rootKey);
      renderAll();
      var row=$$('.gd-page-item',pageList).find(function(el){return el.dataset.path===path;});
      var label=row && $('.gd-page-label',row);
      if(label){row.scrollIntoView({block:'nearest'});label.dispatchEvent(new MouseEvent('dblclick',{bubbles:true,cancelable:true}));}
    }catch(error){
      console.error('[Groot Design] 页面创建未完成',error);
      /** 不自动删除部分初始化的页面，避免误删；恢复原页面供用户检查。 */
      if(previous && currentPage()!==previous && getPagePaths().indexOf(previous)>=0)store.commit('viewport/setState',{currentPage:previous});
      window.alert('页面创建未完成，请检查页面列表及控制台：'+error.message);
      scheduleRender(55);
    }finally{if(stopTrace)stopTrace();creatingPage=false;}
  }
  $('.gd-page-add',ui.left).addEventListener('click',openNativePageAdd);
  function renderPages() {
    if(renameInput && renameInput.classList.contains('gd-page-rename'))return;
    var paths = getPagePaths();
    var active = currentPage();
    var existing=$$('.gd-page-item',pageList);
    if(existing.length===paths.length && existing.every(function(row,i){return row.dataset.path===paths[i];}) && !$('.gd-page-edit',pageList)){
      existing.forEach(function(row){row.classList.toggle('is-active',row.dataset.path===active);});
      return;
    }
    pageList.innerHTML = '';
    pageCount.textContent = paths.length ? paths.length + ' 个' : '';
    paths.forEach(function (path) {
      var row = document.createElement('div');
      row.tabIndex=0;row.dataset.path=path;
      row.className = 'gd-page-item' + (path === active ? ' is-active' : '');
      row.innerHTML = '<span class="gd-page-icon">▣</span>';
      var label = document.createElement('span');
      label.className='gd-page-label';label.textContent=path;label.title=path;
      row.appendChild(label);
      row.addEventListener('click', function (event) {
        if(event.target.closest('button,input,.gd-page-edit') || renameInput || path===currentPage())return;
        store.commit('viewport/setState',{currentPage:path});
        scheduleRender(80);
      });
      if(!protectedPage(path)){
        var remove=document.createElement('button');remove.type='button';remove.className='gd-page-remove';remove.textContent='×';remove.title='删除页面';remove.setAttribute('aria-label','删除 '+path);
        remove.addEventListener('click',function(e){e.stopPropagation();removePagePath(path);});row.appendChild(remove);
        label.addEventListener('dblclick',function(e){
          e.preventDefault();e.stopPropagation();if(renameInput)return;
          var wrap=document.createElement('span');wrap.className='gd-page-edit';wrap.appendChild(document.createTextNode('/'));
          var input=document.createElement('input');input.className='gd-page-rename';input.value=path.slice(1);wrap.appendChild(input);label.replaceWith(wrap);renameInput=input;remove.style.visibility='hidden';
          var done=false;
          function finish(save){
            if(done)return;
            if(save){
              var name=input.value.trim(),next='/'+name;
              if(!name || name.toLowerCase()==='home' || /[\/\s]/.test(name) || (next!==path&&getPagePaths().indexOf(next)>=0)){
                input.setCustomValidity('名称不能为空、不能为 home、不能包含斜杠或空格，也不能重复');input.reportValidity();return;
              }
              try {if(!renamePagePath(path,name)){input.setCustomValidity('页面重命名失败');input.reportValidity();return;}}catch(error){console.error('[Groot Design] 页面重命名失败',error);input.setCustomValidity('页面重命名失败');input.reportValidity();return;}
            }
            done=true;renameInput=null;renderPages();scheduleRender(55);
          }
          input.gdFinish=finish;
          input.addEventListener('input',function(){input.setCustomValidity('');});
          input.addEventListener('keydown',function(e){e.stopPropagation();});
          input.addEventListener('blur',function(){finish(false);});
          input.focus();input.select();
        });
      }
      pageList.appendChild(row);
    });
  }


  pageSection.style.height = api.pageHeight + 'px';

  function addPropertyGroup(title, object) {
    if (!object || typeof object !== 'object') return;
    var keys = Object.keys(object);
    if (!keys.length) return;

    var details = document.createElement('details');
    details.className = 'gd-prop-group';
    details.open = title === '布局与样式';
    var summary = document.createElement('summary');
    summary.textContent = title + ' (' + keys.length + ')';
    details.appendChild(summary);

    keys.forEach(function (key) {
      var row = document.createElement('div');
      row.className = 'gd-prop-row';
      var keyEl = document.createElement('div');
      keyEl.className = 'gd-prop-key';
      keyEl.textContent = key;
      var valueEl = document.createElement('div');
      valueEl.className = 'gd-prop-value';
      valueEl.textContent = safeText(object[key]);
      row.appendChild(keyEl);
      row.appendChild(valueEl);
      details.appendChild(row);
    });
    inspectorBody.appendChild(details);
  }

  /** 位置能力与当前浮动状态独立；优先读取注册的 editor。 */
  function findRegisteredEditor(record, predicate) {
    var setting=findComponentSetting(record.grootKey), found=null;
    function visit(e){if(!e||found)return;if(predicate(e)){found=e;return;}if(Array.isArray(e.fieldList))e.fieldList.forEach(visit);}
    if(setting&&Array.isArray(setting.editors))setting.editors.forEach(visit);
    return found;
  }
  /** 布局适配：独立定位字段、双写 layout 对象、根级 styles 盒模型。 */
  function own(obj,key){return Object.prototype.hasOwnProperty.call(obj||{},key);}
  function plainLayout(value){return value&&typeof value==='object'&&!Array.isArray(value)?value:{};}
  function layoutStyles(record){return plainLayout(record&&record.data&&record.data.styles);}
  function pxNumber(value){if(typeof value==='number')return Number.isFinite(value)?value:null;return /^-?(?:\d+(?:\.\d*)?|\.\d+)px$/i.test(String(value).trim())?parseFloat(value):null;}
  function pxValue(value){return String(Math.round(value*10000)/10000)+'px';}
  function boxCapability(record){
    var styles=layoutStyles(record);
    return !!findRegisteredEditor(record,function(e){return e.field==='styles'&&(/box|margin|padding/i.test(String(e.type||''))||/布局|边距/.test(String(e.text||'')));}) || ['padding','margin'].some(function(prefix){return ['Top','Right','Bottom','Left'].some(function(side){return own(styles,prefix+side);});}) && !layoutCapability(record);
  }
  function layoutCapability(record){
    var stat=getStaticProps(record),layout=plainLayout(stat.layout),styles=layoutStyles(record);
    if(!own(stat,'layout')||!stat.layout||typeof stat.layout!=='object')return false;
    if(['position','left','top','width','zIndex','transform'].some(function(k){return own(layout,k);}))return true;
    var editor=findRegisteredEditor(record,function(e){return e.field==='propsData.static.layout'||(!e.field&&/布局/.test(String(e.text||''))&&/layout|position|custom/i.test(String(e.type||'')))||/layout|position/i.test(String(e.type||''))&&e.field==='styles';});
    var box=findRegisteredEditor(record,function(e){return e.field==='styles'&&/box|margin|padding/i.test(String(e.type||''));});
    return !!editor&&!box || (!!styles.position&&own(styles,'width')&&own(styles,'transform')) || /我的任务/.test(componentDisplayName(record));
  }
  function layoutObject(record){return Object.assign({},layoutStyles(record),plainLayout(getStaticProps(record).layout));}
  function commitNativeField(key,field,value){if((historyPreview||previewBusy)&&!previewInternal)throw Error('历史版本预览只读');var payload={instanceKey:key,key:field,value:value};store.commit('viewport/updateLanguageSettingData',payload);store.commit('viewport/setInstanceProps',payload);}
  function commitLayoutPatch(key,patch){
    var record=getCurrentRecords()[key];if(!record||!layoutCapability(record))return false;
    var next=Object.assign({overflow:'hidden',marginLeft:'0px',marginTop:'0px',position:'relative',width:'375px',left:'0px',top:'0px',zIndex:1,transform:'scale(1)','transform-origin':'left top'},layoutObject(record),patch);
    commitNativeField(key,'styles',Object.assign({},layoutStyles(record),next));
    commitNativeField(key,'propsData.static.layout',Object.assign({},next));return true;
  }
  function positionOptions(record) {
    var stat=getStaticProps(record);
    var known=/^(liveGrootLiveImage|liveGrootCommonButtonTask|vodGrootCommonPagPlayer)$/.test(record.grootKey||'');
    /* 非白名单组件只要具备同一套原生浮动字段，就沿用同一套对齐工具；
       不能只凭一个 position 字段判断，避免把普通业务参数误识别成浮动定位。 */
    var genericFloat=/^(absolute|fixed)$/i.test(String(stat.position||'')) &&
      own(stat,'horizontalVal') && own(stat,'verticalVal');
    known=known||genericFloat;
    var editor=findRegisteredEditor(record,function(e){return e.field==='propsData.static.position';});
    var names={static:'默认',relative:'默认',absolute:'悬浮在页面上',fixed:'悬浮在屏幕窗口'};
    var registered=editor&&Array.isArray(editor.data)?editor.data.filter(function(e){return e&&own(names,e.value);}):[];
    var isDefault=function(v){return v==='static'||v==='relative';};
    if(known||registered.some(function(e){return e.value==='absolute'||e.value==='fixed';})){
      var declared=registered.find(function(e){return isDefault(e.value);});
      var def=isDefault(editor&&editor.default)?editor.default:declared?declared.value:isDefault(stat.position)?stat.position:known?'static':'relative';
      var modes=[def].concat(known?['absolute','fixed']:registered.map(function(e){return e.value;}).filter(function(v){return !isDefault(v);}));
      return {options:Array.from(new Set(modes)).map(function(v){return {value:v,text:names[v]};}),known:known,editor:editor,defaultMode:def};
    }
    if(layoutCapability(record))return {options:['relative','absolute','fixed'].map(function(v){return {value:v,text:names[v]};}),layout:true,defaultMode:'relative'};
    return null;
  }
  var floatRowOriginalWidths=new Map();
  function floatAlignSvg(kind){
    var paths={left:'<path d="M4 3v18M8 6h12M8 12h8M8 18h12"/>',center:'<path d="M12 3v18M5 7h14M7 12h10M5 17h14"/>',right:'<path d="M20 3v18M4 6h12M8 12h8M4 18h12"/>',top:'<path d="M3 4h18M6 8v12M12 8v9M18 8v12"/>',middle:'<path d="M3 12h18M6 5v14M12 7v10M18 5v14"/>',bottom:'<path d="M3 20h18M6 4v12M12 7v9M18 4v12"/>',full:'<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M6 9h12M6 15h12"/>'};
    return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[kind]+'</svg>';
  }
  /* iframe 内部的几何量只除以内部父级缩放，不混入 iframe 外层的画布缩放。 */
  function floatCoordinateSpace(el,mode,key){
    var doc=el.ownerDocument,win=doc.defaultView,carrier=el;
    /* 图片绘制节点可能位于定位包装层内，接收坐标的是定位层，而非 img 的 offsetParent。 */
    if(key){
      var base=getElementForKey(key);
      for(var node=el;node&&node.nodeType===1;node=node.parentElement){
        if(win.getComputedStyle(node).position===mode){carrier=node;break;}
        if(node===base)break;
      }
    }
    var parent=mode==='fixed'?null:carrier.offsetParent;
    if(mode==='fixed'){
      for(var ancestor=carrier.parentElement;ancestor;ancestor=ancestor.parentElement){
        var cs=win.getComputedStyle(ancestor);
        if(cs.transform&&cs.transform!=='none'||cs.perspective&&cs.perspective!=='none'||cs.filter&&cs.filter!=='none'){parent=ancestor;break;}
      }
    }
    if(!parent)return {parent:null,scale:{x:1,y:1},target:{left:0,top:0,width:win.innerWidth,height:win.innerHeight}};
    var r=parent.getBoundingClientRect(),sx=parent.offsetWidth>0?r.width/parent.offsetWidth:1,sy=parent.offsetHeight>0?r.height/parent.offsetHeight:1;
    sx=sx>0?sx:1;sy=sy>0?sy:1;
    return {parent:parent,scale:{x:sx,y:sy},target:{left:r.left+((parent.clientLeft||0)-(parent.scrollLeft||0))*sx,top:r.top+((parent.clientTop||0)-(parent.scrollTop||0))*sy,width:(parent.clientWidth>0?parent.clientWidth:parent.offsetWidth||r.width/sx)*sx,height:(parent.clientHeight>0?parent.clientHeight:parent.offsetHeight||r.height/sy)*sy}};
  }
  function floatAlignmentTarget(key,mode){
    var el=getGeometryElement(key);if(!el)return null;
    var space=floatCoordinateSpace(el,mode,key);space.rect=el.getBoundingClientRect();return space;
  }
  function textAlignIcon(value){var lines=value==='left'?'M4 6h16M4 10h10M4 14h16M4 18h10':value==='right'?'M4 6h16M10 10h10M4 14h16M10 18h10':'M4 6h16M7 10h10M4 14h16M7 18h10';return '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="'+lines+'"/></svg>';}
  function coordinateCaption(key,axis){
    var record=getCurrentRecords()[richSourceKey(key)||key],text=record&&textData(record),stat=record&&getStaticProps(record)||{},parts=text?String(text.positionForm.position||'left-top').split('-'):null;
    var anchor=parts?parts[axis==='X'?0:1]:stat[axis==='X'?'horizontal':'vertical'];
    if(axis==='X')return /right/i.test(anchor||'')?'距右':/center|middle|auto/i.test(anchor||'')?'距水平中心':'距左';
    return anchor==='bottom'?'距下':/center|middle/i.test(anchor||'')?'距垂直中心':'距上';
  }
  function syncFloatAnchor(key,axis,anchor){
    var record=getCurrentRecords()[key],text=record&&textData(record),horizontal=axis==='horizontal';if(!record)return;
    if(text){var parts=String(text.positionForm.position||'left-top').split('-');parts[horizontal?0:1]=anchor==='middle'?'center':anchor;writeText(key,'positionForm',{position:parts.join('-')});return;}
    if(layoutCapability(record)){
      var layout=layoutObject(record),origin=layout['transform-origin']||layout.transformOrigin;
      if(origin){var values=String(origin).split(/\s+/);values[horizontal?0:1]=anchor==='middle'?'center':anchor;commitLayoutPatch(key,{'transform-origin':values.join(' ')});}
      return;
    }
    var field=horizontal?'horizontal':'vertical',stat=getStaticProps(record),editor=findRegisteredEditor(record,function(e){return e.field==='propsData.static.'+field;}),options=parameterOptions(editor),desired;
    if(options.length){var aliases=anchor==='center'||anchor==='middle'?/^(center|middle|marginAuto)$/i:anchor==='right'?/^(right|marginRight)$/i:anchor==='left'?/^(left|marginLeft)$/i:new RegExp('^'+anchor+'$');var option=options.find(function(o){return aliases.test(String(o.value));});if(option)desired=option.value;}
    else if(anchor!=='center'&&anchor!=='middle')desired=horizontal?/^margin/.test(String(stat.horizontal))?(anchor==='right'?'marginRight':'marginLeft'):anchor:anchor;
    if(desired!==undefined)commitBBoxProp(key,field,desired);
  }
  var alignmentTasks=new Map(),alignmentBindingHold=new Map();
  async function applyFloatAlignment(key,axis,anchor,mode,page){
    if(currentPage()!==page||!getCurrentRecords()[key])return;
    var project=activeProjectKey(),task=(alignmentTasks.get(key)||0)+1,pair=positionPair(key),before=getGeometryElement(key),hold=null;
    alignmentTasks.set(key,task);
    if(pair&&before){hold={key:key,task:task,pairId:pair.id,peer:key===pair.textKey?pair.imageKey:pair.textKey,rect:before.getBoundingClientRect()};alignmentBindingHold.set(pair.id,hold);}
    function valid(){return alignmentTasks.get(key)===task&&currentPage()===page&&activeProjectKey()===project&&!!getCurrentRecords()[key]&&(typeof isInspectorTargetSelected!=='function'||isInspectorTargetSelected(key));}
    try{
      syncFloatAnchor(key,axis,anchor);await richWait();if(!valid())return;
      var info=floatAlignmentTarget(key,mode),editable=getEditableFloatInfo(key);if(!info||!editable)return;
      var r=info.rect,t=info.target,horizontal=axis==='horizontal',scale=horizontal?info.scale.x:info.scale.y;
      var start=horizontal?t.left:t.top,size=horizontal?t.width:t.height,item=horizontal?r.width:r.height;
      if(!(size>0&&item>0&&scale>0))return;
      var desired=anchor==='center'||anchor==='middle'?start+(size-item)/2:anchor==='right'||anchor==='bottom'?start+size-item:start;
      var delta=(desired-(horizontal?r.left:r.top))/scale;if(!Number.isFinite(delta))return;
      var field=horizontal?'horizontalVal':'verticalVal',old=editable.stat[field],sign=horizontal?/^(right|marginRight)$/i.test(editable.stat.horizontal)?-1:1:editable.stat.vertical==='bottom'?-1:1;
      var value=Math.round(((Number(old)||0)+sign*delta)*10000)/10000;
      if(editable.kind==='layout'){var patch={};patch[horizontal?'left':'top']=pxValue(value);commitLayoutPatch(key,patch);}
      else commitBBoxProp(key,field,typeof old==='string'?String(value):value);
      if(hold){
        await richWait();if(!valid()||alignmentBindingHold.get(hold.pairId)!==hold)return;
        var element=getGeometryElement(key),peer=boundPosition(hold.peer);if(!element||!peer)return;
        var rect=element.getBoundingClientRect(),space=floatCoordinateSpace(element,mode,key),dx=(rect.left-hold.rect.left)/space.scale.x,dy=(rect.top-hold.rect.top)/space.scale.y;
        positionBindingBusy=true;
        try{if(textData(getCurrentRecords()[hold.peer]))writeText(hold.peer,'positionForm',{horizontal:peer.x+dx*peer.sx,vertical:peer.y+dy*peer.sy});else{commitRichImageProp(hold.peer,'horizontalVal',String(peer.x+dx*peer.sx));commitRichImageProp(hold.peer,'verticalVal',String(peer.y+dy*peer.sy));}}
        finally{positionBindingBusy=false;}
      }
      scheduleRender(35);requestAnimationFrame(function(){if(api.active&&selectedKey()===key)renderInspector();});
    }finally{
      if(hold&&alignmentBindingHold.get(hold.pairId)===hold)alignmentBindingHold.delete(hold.pairId);
      if(hold){var latest=positionPair(key);if(latest)positionBindingState.set(latest.id,{text:latest.text,image:latest.image});}
    }
  }
  function addPositionControl(key,record) {
    if(multiKeys.size>1)return;
    var capability=positionOptions(record);if(!capability)return;
    var stat=getStaticProps(record), modeNow=(capability.layout?layoutObject(record).position:stat.position)||capability.defaultMode,page=currentPage();
    var select=document.createElement('select');select.className='gd-position-select';select.dataset.presetPath=capability.layout?'styles.position':'propsData.static.position';select.setAttribute('aria-label','位置类型');
    capability.options.forEach(function(pair){var option=document.createElement('option');option.value=pair.value;option.textContent=pair.text;select.appendChild(option);});
    if(modeNow==='static'||modeNow==='relative')modeNow=capability.defaultMode;
    if(!capability.options.some(function(e){return e.value===modeNow;})){var option=document.createElement('option');option.value=modeNow;option.textContent=modeNow;option.disabled=true;select.appendChild(option);}
    select.value=modeNow;
    select.addEventListener('change',function(){
      var mode=select.value;if(mode===modeNow||currentPage()!==page||!getCurrentRecords()[key])return;
      var before=getGeometryElement(key),rect=before&&before.getBoundingClientRect();
      select.blur();if(capability.layout)commitLayoutPatch(key,{position:mode});else commitBBoxProp(key,'position',mode);
      requestAnimationFrame(function(){if(api.active&&selectedKey()===key)renderInspector();});
      if(capability.known&&/^(absolute|fixed)$/.test(mode)&&rect&&rect.width&&rect.height){
        requestAnimationFrame(function(){requestAnimationFrame(function(){
          if(!api.active||currentPage()!==page||!getCurrentRecords()[key])return;
          var node=getGeometryElement(key);if(!node)return;var r=node.getBoundingClientRect(),st=getStaticProps(getCurrentRecords()[key]);
          if(st.position!==mode)return;
          [['horizontalVal',rect.left-r.left,/^(right|marginRight)$/i.test(st.horizontal)],['verticalVal',rect.top-r.top,st.vertical==='bottom']].forEach(function(a){var old=st[a[0]];if(old==null||!Number.isFinite(Number(old)))return;var n=Math.round((Number(old)+(a[2]?-1:1)*a[1])*100)/100;commitBBoxProp(key,a[0],typeof old==='string'?String(n):n);});
          if(api.active&&selectedKey()===key)renderInspector();scheduleRender(35);
        });});
      }
      scheduleRender(35);
    });
    var positionRow=document.createElement('div');positionRow.className='gd-position-row';positionRow.appendChild(select);
    if(!capability.layout&&/^(absolute|fixed)$/.test(modeNow)){
      [['horizontal','horizontalVal','水平定位'],['vertical','verticalVal','垂直定位']].forEach(function(pair){
        var ed=findRegisteredEditor(record,function(e){return e.field==='propsData.static.'+pair[0];}), opts=parameterOptions(ed), current=stat[pair[0]]==null&&ed?ed.default:stat[pair[0]];
        if(!opts.length&&capability.known){if(pair[0]==='horizontal'&&/^(marginLeft|marginRight)$/.test(String(current)))opts=[{value:'marginLeft',text:'左'},{value:'marginRight',text:'右'}];else if(pair[0]==='horizontal'&&/^(left|right)$/.test(String(current)))opts=[{value:'left',text:'左'},{value:'right',text:'右'}];else if(pair[0]==='vertical'&&/^(top|bottom)$/.test(String(current)))opts=[{value:'top',text:'上'},{value:'bottom',text:'下'}];}
        if(opts.length<2||!opts.some(function(o){return o.value===current;})||!Number.isFinite(Number(stat[pair[1]]==null?0:stat[pair[1]])))return;
        var direction=document.createElement('select');direction.className='gd-position-select gd-anchor-select';direction.setAttribute('aria-label',pair[2]);direction.title=pair[2];
        opts.forEach(function(o){var opt=document.createElement('option');opt.value=String(o.value);opt.textContent=/^(left|marginLeft)$/.test(o.value)?'左':/^(right|marginRight)$/.test(o.value)?'右':o.value==='top'?'上':o.value==='bottom'?'下':o.text;direction.appendChild(opt);});direction.value=current;
        direction.addEventListener('change',function(){
          if(currentPage()!==page||selectedKey()!==key)return;var node=getGeometryElement(key),before=node&&node.getBoundingClientRect(),next=direction.value;if(!before||next===current)return;
          commitBBoxProp(key,pair[0],next);
          requestAnimationFrame(function(){requestAnimationFrame(function(){
            if(currentPage()!==page||selectedKey()!==key)return;var fresh=getCurrentRecords()[key],st=getStaticProps(fresh),el=getGeometryElement(key);if(!el||st[pair[0]]!==next)return;
            var r=el.getBoundingClientRect(),old=st[pair[1]]==null?0:st[pair[1]],delta=pair[0]==='horizontal'?before.left-r.left:before.top-r.top,sign=/^(right|marginRight|bottom)$/.test(next)?-1:1;
            if(old!=null&&Number.isFinite(Number(old))){var n=Math.round((Number(old)+delta*sign)*10000)/10000;commitBBoxProp(key,pair[1],typeof old==='string'?String(n):n);}renderInspector();scheduleRender(35);
          });});
        });positionRow.appendChild(direction);exposedFields.add('propsData.static.'+pair[0]);
      });
    }
    exposedFields.add(capability.layout?'propsData.static.layout':'propsData.static.position');
    inspectorBody.appendChild(positionRow);
    if(/^(absolute|fixed)$/.test(modeNow)){
      var alignRow=document.createElement('div');alignRow.className='gd-float-align-row';alignRow.style.cssText='display:flex;align-items:center;gap:5px;margin:6px 0 2px;flex-wrap:nowrap';
      [['left','左对齐','horizontal','left'],['center','水平居中','horizontal','center'],['right','右对齐','horizontal','right'],['top','顶部对齐','vertical','top'],['middle','垂直居中','vertical','center'],['bottom','底部对齐','vertical','bottom']].forEach(function(item){
        var b=document.createElement('button');b.type='button';b.className='gd-float-align-btn';b.title=item[1];b.setAttribute('aria-label',item[1]);b.innerHTML=floatAlignSvg(item[0]);b.style.cssText='width:27px;height:27px;min-width:27px;padding:0;display:flex;align-items:center;justify-content:center;border:1px solid #dce2e9;border-radius:5px;background:#fff;color:#65758b;cursor:pointer';
        b.addEventListener('click',function(){applyFloatAlignment(key,item[2],item[3],modeNow,page);});alignRow.appendChild(b);
      });
      var full=document.createElement('button');full.type='button';full.className='gd-float-fullrow-btn';full.title='独占一行（宽度 375）';full.setAttribute('aria-label','独占一行');full.innerHTML=floatAlignSvg('full');full.style.cssText='margin-left:auto;width:29px;height:27px;min-width:29px;padding:0;display:flex;align-items:center;justify-content:center;border:1px solid #dce2e9;border-radius:5px;background:#fff;color:#65758b;cursor:pointer';
      if(floatRowOriginalWidths.has(key)){full.style.background='#eaf2ff';full.style.color='#2868b2';}
      full.addEventListener('click',function(){if(currentPage()!==page||!getCurrentRecords()[key])return;var w=Number(getStaticProps(getCurrentRecords()[key]).width||0);if(floatRowOriginalWidths.has(key)){commitBBoxProp(key,'width',floatRowOriginalWidths.get(key));floatRowOriginalWidths.delete(key);}else{floatRowOriginalWidths.set(key,w||375);commitBBoxProp(key,'width',375);}scheduleRender(35);requestAnimationFrame(function(){if(api.active&&selectedKey()===key)renderInspector();});});
      alignRow.appendChild(full);inspectorBody.appendChild(alignRow);
    }
  }

  /** 几何显示使用实际 DOM 尺寸；坐标为原生定位方向对应的距离。 */
  function recordWindowFixed(key){var record=getCurrentRecords()[key];return !!record&&(getStaticProps(record).position==='fixed'||textData(record)&&textData(record).positionForm.positionType==='fixed'||layoutCapability(record)&&layoutObject(record).position==='fixed');}
  function geometryValues(key,rect,info) {
    if(!rect)return null;
    if(info)return {X:displayNumber(info.stat.horizontalVal),Y:displayNumber(info.stat.verticalVal),W:displayNumber(rect.width),H:displayNumber(rect.height)};
    var el=getGeometryElement(key), x=rect.left,y=rect.top;
    if(el){var doc=el.ownerDocument,win=doc.defaultView;if(doc===document){var fr=iframe.getBoundingClientRect(),fs=frameScale();x=(x-fr.left)/fs.x-iframe.clientLeft;y=(y-fr.top)/fs.y-iframe.clientTop;return {X:displayNumber(x),Y:displayNumber(y),W:displayNumber(rect.width/fs.x),H:displayNumber(rect.height/fs.y)};}if(!recordWindowFixed(key)){x+=win.scrollX||0;y+=win.scrollY||0;for(var a=el.parentElement;a&&a!==doc.body&&a!==doc.documentElement;a=a.parentElement){x+=a.scrollLeft||0;y+=a.scrollTop||0;}}}
    return {X:displayNumber(x),Y:displayNumber(y),W:displayNumber(rect.width),H:displayNumber(rect.height)};
  }
  function syncGeometryInputs(key,rect,info) {
    var grid=$('.gd-geometry-grid',inspectorBody), values=geometryValues(key,rect,info);
    if(!grid||grid.dataset.key!==key||!values)return;
    $$('input',grid).forEach(function(input){if(document.activeElement!==input){var v=String(values[input.dataset.axis]);if(input.value!==v)input.value=v;}});
  }
  function addGeometryControl(key) {
    var info=getEditableFloatInfo(key), el=getGeometryElement(key), record=getCurrentRecords()[key], layout=record&&layoutCapability(record), ls=layout?layoutObject(record):{}, layoutFloat=layout&&/^(absolute|fixed)$/.test(ls.position||'');
    var rect=el&&getGeometryRect(key,el,info),values=geometryValues(key,rect,info)||{X:'',Y:'',W:'',H:''};
    var grid=document.createElement('div');grid.className='gd-geometry-grid';grid.dataset.key=key;
    ['X','Y','W','H'].forEach(function(axis){
      var label=document.createElement('label'), input=document.createElement('input');var caption=axis==='X'||axis==='Y'?axis+'（'+coordinateCaption(key,axis)+'）':axis;label.appendChild(document.createTextNode(caption));label.title=caption;label.appendChild(input);grid.appendChild(label);
      input.type='number';input.step='1';input.dataset.axis=axis;input.value=values[axis];
      input.disabled=(!info&&!layoutFloat)||!el; if(axis==='W'||axis==='H'){input.min='1';input.disabled=input.disabled||(info&&info.canScale===false&&!(info.kind==='text'&&axis==='W'))||(!info&&axis==='H');} label.classList.toggle('is-disabled',input.disabled); if(input.disabled)return; if(info&&info.kind==='text')exposedFields.add(axis==='W'?'propsData.static.width':'propsData.static.editorData.positionForm.'+(axis==='X'?'horizontal':'vertical'));else if(info)exposedFields.add('propsData.static.'+(axis==='X'?'horizontalVal':axis==='Y'?'verticalVal':info.kind==='image'?'scalePercent':axis==='W'?info.widthKey:info.heightKey));
      if(info){input.dataset.presetPath=info.kind==='text'?(axis==='W'?'propsData.static.width':axis==='X'?'propsData.static.editorData.positionForm.horizontal':axis==='Y'?'propsData.static.editorData.positionForm.vertical':''):'propsData.static.'+(axis==='X'?'horizontalVal':axis==='Y'?'verticalVal':info.kind==='image'?'scalePercent':axis==='W'?info.widthKey:info.heightKey);}
      var lastApplied=input.value,baseline=info&&rect?{stat:Object.assign({},info.stat),width:rect.width,height:rect.height}:null;input.addEventListener('focus',function(){var i=getEditableFloatInfo(key),n=getGeometryElement(key),r=n&&getGeometryRect(key,n,i);baseline=i&&r?{stat:Object.assign({},i.stat),width:r.width,height:r.height}:null;lastApplied=input.value;});function apply(){var i=getEditableFloatInfo(key),node=getGeometryElement(key),v=Number(input.value);if(input.value===lastApplied)return;if(!node||input.value===''||!Number.isFinite(v))return;
        if(!i){var fresh=getCurrentRecords()[key],l=fresh&&layoutCapability(fresh)&&layoutObject(fresh);if(!l||!/^(absolute|fixed)$/.test(l.position||'')||axis==='H')return;
          var r=node.getBoundingClientRect(),vals=geometryValues(key,r,null),patch={},base=axis==='X'?'left':axis==='Y'?'top':'width',old=pxNumber(l[base]);if(old===null){if(l[base]!=null)return;old=axis==='W'?375:0;}
          var target=Math.round(v)/canvasPrefs.density,actual=Number(vals[axis])/canvasPrefs.density;
          if(axis==='W'){if(!(target>0&&actual>0&&old>0))return;patch[base]=pxValue(old*target/actual);}else patch[base]=pxValue(old+target-actual);
          lastApplied=input.value;commitLayoutPatch(key,patch);scheduleRender(35);return;}

        v=Math.round(v)/canvasPrefs.density;
        var rr=getGeometryRect(key,node,i),field=axis==='X'?'horizontalVal':axis==='Y'?'verticalVal':axis==='W'?i.widthKey:i.heightKey, n=v;
        if(axis==='W'||axis==='H'){if(v<=0||(i.canScale===false&&!(i.kind==='text'&&axis==='W')))return;var dim=baseline?(axis==='W'?baseline.width:baseline.height):(axis==='W'?rr.width:rr.height),baseStat=baseline?baseline.stat:i.stat;if(!(dim>0))return;if(i.kind==='image'){field='scalePercent';n=Math.max(1,Math.min(100,Number(baseStat[field])*v/dim));}else n=Math.max(1/canvasPrefs.density,Number(baseStat[field])*v/dim);}
        if(!Number.isFinite(n))return;lastApplied=input.value;n=field==='scalePercent'?Math.round(n*10000)/10000:snapNumber(n);commitBBoxProp(key,field,typeof i.stat[field]==='string'?String(n):n);scheduleRender(35);
      }
      input.addEventListener('input',apply);input.addEventListener('blur',function(){scheduleRender(35);});input.addEventListener('change',function(){if(input.value===''||!Number.isFinite(Number(input.value))||((axis==='W'||axis==='H')&&Number(input.value)<=0)){input.value=values[axis];return;}input.value=String(Math.round(Number(input.value)));apply();});input.addEventListener('keydown',function(e){e.stopImmediatePropagation();if(e.key==='Enter'){e.preventDefault();input.blur();}if(e.key==='Escape'){e.preventDefault();var i=getEditableFloatInfo(key),n=getGeometryElement(key),vv=n&&geometryValues(key,n.getBoundingClientRect(),i);input.value=vv?vv[axis]:values[axis];input.blur();}if(e.shiftKey&&(e.key==='ArrowUp'||e.key==='ArrowDown')){e.preventDefault();input.value=String(Math.round(Number(input.value)||0)+(e.key==='ArrowUp'?10:-10));apply();}});
      input.addEventListener('keyup',function(e){e.stopImmediatePropagation();});
    });inspectorBody.appendChild(grid);
  }
  /** 参数面板：与图层剪贴板隔离，仅复制当前组件已注册的静态参数。 */
  var propertySelection=new Set(), propertyContext='', propertyClipboard=null, propertySelectMode=false, propertyFilterOpen=true, propertyEditMode=true, propertyShowAll=false;
  try{var editPreference=localStorage.getItem('gd-property-edit-v1');if(editPreference!==null)propertyEditMode=editPreference!=='false';}catch(_){}
  var propertyCategories=['数值','颜色','文件','文本','布尔','选项','复合','其他'];
  var propertyFilters=new Set(['颜色','文件']), compoundOpen=new Set();
  try{var pref=JSON.parse(localStorage.getItem('gd-property-filters-v1')||'null');if(pref&&Array.isArray(pref.categories)){propertyFilters=new Set(pref.categories.filter(function(c){return propertyCategories.includes(c);}));propertyShowAll=pref.all===true;}}catch(_){}
  function savePropertyFilters(){try{localStorage.setItem('gd-property-filters-v1',JSON.stringify({categories:Array.from(propertyFilters),all:propertyShowAll}));}catch(_){}}
  /** 参数描述层：显式选项优先，尺寸语义与存储类型分别处理。 */
  function parameterOptions(editor){
    var data=editor&&editor.data, list=Array.isArray(data)?data:data&&Array.isArray(data.options)?data.options:null;
    if(!list||!list.length)return [];
    return list.every(function(x){return x&&typeof x==='object'&&own(x,'value')&&['string','number','boolean'].includes(typeof x.value)&&(own(x,'text')||own(x,'label'));})?list.map(function(x){return {value:x.value,text:String(x.text==null?x.label:x.text)};}):[];
  }
  function describeParameter(editor,key,value){
    var type=String(editor.type||'').toLowerCase(), label=String(editor.text||key), options=parameterOptions(editor), data=editor.data||{};
    var category=({number:'数值',color:'颜色',upload:'文件',file:'文件',image:'文件',text:'文本',input:'文本',textarea:'文本',string:'文本',boolean:'布尔',switch:'布尔',select:'选项',radio:'选项',checkbox:'选项'})[type]||'其他';
    var numeric=typeof value==='number'||typeof value==='string'&&/^-?(?:\d+(?:\.\d*)?|\.\d+)(?:px|%)?$/i.test(value.trim());
    var excluded=/scale|zoom|count|index|duration|speed|opacity|zindex|depth|percent|ratio|delay|time|quantity|number|(?:^|[A-Z])id$/i.test(key)||/数量|名额|索引|时长|时间|速度|比例|百分比|层级|透明度|次数/.test(label);
    var dimension=!excluded&&(/width|height|fontsize|gap|spacing|margin|padding|offset|radius|strokewidth|borderwidth|translate[xy]/i.test(key)||/宽度|高度|字号|字体大小|间距|边距|圆角|描边宽|边框宽|偏移/.test(label));
    if(options.length&&['数值','文本','选项','其他'].includes(category))category='选项';
    else if(category==='文本'&&numeric&&(dimension||Array.isArray(data.inputRange)))category='数值';
    var suffix=typeof value==='string'&&/px$/i.test(value)?'px':typeof value==='string'&&/%$/.test(value)?'%':'';
    var scaled=category==='数值'&&numeric&&suffix!=='%'&&(dimension||suffix==='px'&&!excluded);
    var conditional=editor.visibleOn!=null&&editor.visibleOn!==false;
    return {category:category,options:options,numeric:numeric,suffix:suffix,scaled:scaled,conditional:conditional,range:Array.isArray(data.inputRange)&&data.inputRange.length===2?data.inputRange:null};
  }
  function parameterNumberValue(f,shown,compact){
    var n=Number(shown),d=f.descriptor;if(!Number.isFinite(n)||String(shown).trim()==='')return null;
    if(d.scaled&&compact)n=Math.round(n)/canvasPrefs.density;
    if(d.range&&((Number.isFinite(Number(d.range[0]))&&n<Number(d.range[0]))||(Number.isFinite(Number(d.range[1]))&&n>Number(d.range[1]))))return null;
    return typeof f.value==='string'?String(n)+d.suffix:n;
  }
  function layoutParameterRole(f){
    if(!f.registered||!f.descriptor||!f.descriptor.numeric)return '';
    var k=f.key,l=String(f.label);
    if(/^(zIndex|depth|deep)$/i.test(k)||/^(层级|图层层级|深度)$/.test(l))return 'depth';
    if(/^(scale|scalePercent)$/i.test(k)||(/^zoom$/i.test(k)&&/缩放/.test(l)))return 'scale';
    var m=/^(margin|padding)(Top|Right|Bottom|Left)$/i.exec(k);
    if(m)return m[1].toLowerCase()+m[2][0].toUpperCase()+m[2].slice(1).toLowerCase();
    m=/^(内|外)(上|右|下|左)边距$/.exec(l)||/^(内|外)边距[（(]?(上|右|下|左)[）)]?$/.exec(l);
    if(m)return (m[1]==='内'?'padding':'margin')+({'上':'Top','右':'Right','下':'Bottom','左':'Left'}[m[2]]);
    return '';
  }
  /** 复合参数只展开已存在的普通对象字段；数组和未知枚举不猜测。 */
  function compoundPlain(v){return v!==null&&typeof v==='object'&&!Array.isArray(v)&&(Object.getPrototypeOf(v)===Object.prototype||Object.getPrototypeOf(v)===null);}
  function compoundSafe(k){return !['__proto__','prototype','constructor','__ob__'].includes(k)&&!k.includes('.');}
  var jumpLabels={handleType:'跳转类型',jumpFull:'全屏打开',jumpShare:'允许分享',jumpLight:'轻量模式',jumpHideMoreOptionBtn:'隐藏更多按钮',jumpHideCloseBtn:'隐藏关闭按钮',dialogTitleCover:'弹窗标题图',dialogPanelCover:'弹窗背景图',dialogCloseCover:'弹窗关闭图',dialogHeight:'弹窗高度',dialogIsRepeat:'重复弹窗',named_slot:'插槽'};
  function compoundLeafLabel(k){return jumpLabels[k]||k;}
  function propertyFields(record) {
    var setting=findComponentSetting(record.grootKey), stat=getStaticProps(record), fields=[], seen=new Set(), definitions=new Map();
    function collect(editor){if(!editor)return;if(typeof editor.field==='string')definitions.set(editor.field,editor);if(Array.isArray(editor.fieldList))editor.fieldList.forEach(collect);}
    if(setting&&Array.isArray(setting.editors))setting.editors.forEach(collect);
    function expand(root,path,value,label,depth){
      if(depth>6||!compoundPlain(value))return;
      Object.keys(value).filter(compoundSafe).forEach(function(k){if(root==='propsData.static.editorData'&&(k==='unWatch'||(path===root&&k==='width'&&own(stat,'width'))))return;var v=value[k],p=path+'.'+k;
        if(compoundPlain(v)){expand(root,p,v,label,depth+1);return;}
        var ed=definitions.get(p), registered=!!ed, primitive=['string','number','boolean'].includes(typeof v);
        if(!ed)ed={text:compoundLeafLabel(k),type:k==='handleType'?'select':typeof v==='boolean'?'boolean':typeof v==='number'?'number':typeof v==='string'?'text':'custom'};
        var d=describeParameter(ed,k,v);if(!registered&&(root!=='propsData.static.jumpAction'||k==='handleType'||/^(?:id|uuid|instanceKey|pageId|grootKey)$/i.test(k)))d.conditional=true;
        if(!registered&&typeof v==='string'&&/^HANDLE_/.test(v))d.conditional=true;
        fields.push({path:p,key:k,label:ed.text||compoundLeafLabel(k),category:'复合',value:v,registered:primitive,editor:ed,descriptor:d,compoundRoot:root,compoundLabel:label,compoundUnknown:!registered});
      });
    }
    function add(key,editor){var path='propsData.static.'+key;if(record.grootKey==='liveGrootIegTabs'&&(key==='tabHeaderMarginTop'||/^(?:tabCount|tab(?:First|Second|Third|Fourth|Five|Six|Seven|Eight|Nine|Ten)(?:Img|BgImgSelected|Text))$/.test(key)))return;if(seen.has(path)||!own(stat,key))return;seen.add(path);var v=stat[key],label=editor&&editor.text|| (key==='jumpAction'?'跳转行为配置':key);
      if(compoundPlain(v)&&(key==='jumpAction'||key==='editorData'||editor)&&Object.keys(v).length){expand(path,path,v,label,0);return;}
      var descriptor=editor?describeParameter(editor,key,v):null;fields.push({path:path,key:key,label:label,category:descriptor?descriptor.category:'其他',value:v,registered:!!editor,editor:editor,descriptor:descriptor});
    }
    definitions.forEach(function(ed,path){if(/^propsData\.static\.[^.]+$/.test(path))add(path.split('.')[2],ed);});
    Object.keys(stat).forEach(function(key){add(key,null);});return fields;
  }
  function compoundPatch(object,parts,value){if(!compoundPlain(object)||!parts.length||parts.some(function(k){return !compoundSafe(k);}))throw Error('复合参数路径无效');var k=parts[0];if(!own(object,k))throw Error('复合参数字段不存在');var out=Object.assign({},object);out[k]=parts.length===1?value:compoundPatch(object[k],parts.slice(1),value);return out;}
  function writeParameter(key,f,value){var record=getCurrentRecords()[key];if(!f.compoundRoot){commitNativeField(key,f.path,value);return;}var rootKey=f.compoundRoot.split('.')[2], object=getStaticProps(record)[rootKey];commitNativeField(key,f.compoundRoot,compoundPatch(object,f.path.slice(f.compoundRoot.length+1).split('.'),value));}
  function propertyCopyable(field){
    if(!field)return false;
    var primitive=field.value===null||['string','number','boolean'].indexOf(typeof field.value)>=0;
    return primitive&&!/^(?:id|uuid|instanceKey|pageId|grootKey)$/i.test(String(field.key||''))&&!/(?:^|\.)(?:id|uuid|instanceKey|pageId|grootKey)$/i.test(String(field.path||''));
  }
  function propertyButton(text,action,disabled){var b=document.createElement('button');b.type='button';b.textContent=text;b.disabled=!!disabled;b.addEventListener('click',function(){b.blur();action();});return b;}
  function propertyIcon(label,active,svg,action){var b=propertyButton('',action);b.className='gd-param-icon'+(active?' is-active':'');b.title=label;b.setAttribute('aria-label',label);b.setAttribute('aria-pressed',String(active));b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+svg+'</svg>';return b;}
  function bindNativeColorPicker(swatch,value,onPick,disabled,onPreview){
    if(!swatch)return null;swatch.dataset.colorValue=richColor(value||'#000000FF');swatch.setAttribute('role','button');swatch.setAttribute('tabindex',disabled?'-1':'0');swatch.setAttribute('aria-disabled',String(!!disabled));swatch.title=disabled?'颜色由关联参数控制':'点击打开浏览器颜色选择器';
    if(disabled)return null;
    var picker=document.createElement('input');picker.type='color';picker.value=richColor(value||'#000000FF').slice(0,7);picker.setAttribute('aria-label','浏览器颜色选择器');picker.style.cssText='position:fixed;left:-10000px;top:-10000px;width:1px;height:1px;opacity:0;pointer-events:none';(swatch.parentNode||document.body).appendChild(picker);
    function currentColor(){return richColor(swatch.dataset.colorValue||value||'#000000FF');}function openPicker(e){if(e){e.preventDefault();e.stopPropagation();}picker.value=currentColor().slice(0,7);picker.click();}
    swatch.addEventListener('click',openPicker);swatch.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();openPicker();}});
    picker.addEventListener('input',function(){var next=picker.value.toUpperCase()+currentColor().slice(7,9);swatch.dataset.colorValue=next;swatch.style.backgroundColor=next;if(onPreview)onPreview(next);});
    picker.addEventListener('change',function(){var next=picker.value.toUpperCase()+currentColor().slice(7,9);swatch.dataset.colorValue=next;swatch.style.backgroundColor=next;if(onPick)onPick(next);});
    return picker;
  }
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
  function imageFieldLike(field){

    var type=String(field&&field.editor&&field.editor.type||'').toLowerCase();
    var label=(String(field&&field.label||'')+' '+String(field&&field.key||'')).toLowerCase();
    var category=String(field&&field.descriptor&&field.descriptor.category||'').toLowerCase();
    if(category==='文件'&&!/video|audio|视频|音频/.test(type+' '+label))return true;
    return /image|img|picture|cover|icon|poster|thumb|background|图片|图像|图标|背景|封面|海报|缩略图/.test(type+' '+label);
  }
  function normalizeImagePreviewUrl(value){
    var raw=String(value||'').trim();if(!raw)return '';
    if(raw.slice(0,2)==='//')raw=window.location.protocol+raw;
    try{var parsed=new URL(raw,document.baseURI);return /^https?:$/.test(parsed.protocol)?parsed.href:'';}catch(_){return '';}
  }
  function bindImageUrlPreview(input,enabled){
    if(!input||!enabled)return;
    function show(){var url=normalizeImagePreviewUrl(input.value);if(!api.showImagePreview)return;if(url)api.showImagePreview(url);else if(api.hideImagePreview)api.hideImagePreview();}
    function hide(){if(api.hideImagePreview)api.hideImagePreview();}
    input.addEventListener('mouseenter',show);input.addEventListener('mouseleave',hide);
    input.addEventListener('focus',show);input.addEventListener('blur',hide);
    input.addEventListener('input',show);input.addEventListener('change',show);
  }
  function makeFileAddButton(fileInput){
    var button=document.createElement('button');button.type='button';button.className='gd-file-add';button.textContent='+';button.title='上传图片';button.setAttribute('aria-label','上传图片');
    button.addEventListener('click',function(){if(!button.disabled)fileInput.click();});
    return button;
  }
  async function uploadImageToField(key,path,file,input,button,pageToken,field,onUploaded){
    if(!file||!/^image\//i.test(file.type||'')&&!/\.(?:svg|pag)$/i.test(file.name||'')){window.alert('请选择图片文件。');return;}
    var uploadProject=activeProjectKey(),uploadIdentity=imageFieldIdentity(key);
    var oldText=button.textContent;button.disabled=true;button.textContent='…';
    try{
      var url=await NativeAdapter.uploadFile(file);
      if(!api.active||uploadProject!==activeProjectKey()||uploadIdentity!==imageFieldIdentity(key)||pageToken!==currentPage()||!getCurrentRecords()[key])throw Error('页面或组件已切换，未写入图片地址');
      input.value=url;
      if(field)writeParameter(key,field,url);else NativeAdapter.commitField(key,path,url);
      if(onUploaded)onUploaded(url);
      scheduleRender(55);
    }catch(error){console.error('[Groot Design] 图片上传失败',error);window.alert('图片上传失败：'+error.message);}
    finally{button.disabled=false;button.textContent=oldText;}
  }
  /** 粘贴兼容性由组件类型决定；目标缺失字段或值类型不兼容时直接跳过。 */
  function propertyPasteTargets(){
    if(!propertyClipboard)return [];
    var selected=getSelectedRecord(),records=getCurrentRecords(),keys=multiKeys.size>1?Array.from(multiKeys):selected?[selected.key]:[];
    return keys.filter(function(key){var r=records[key];return !!r&&r.grootKey===propertyClipboard.grootKey;});
  }
  function propertyPastePlan(){
    var keys=propertyPasteTargets();if(!keys.length)return null;
    var records=getCurrentRecords(),entries=propertyClipboard.entries||[],plan=[];
    keys.forEach(function(key){
      var r=records[key],allowed=new Map(propertyFields(r).filter(propertyCopyable).map(function(f){return [f.path,f];}));
      entries.forEach(function(e){
        var f=allowed.get(e.path);if(!f)return;
        if(!(f.value===null||e.value===null||typeof f.value===typeof e.value))return;
        plan.push({key:key,field:f,value:e.value});
      });
    });
    return plan;
  }
  function pastePropertySelection(){var plan=propertyPastePlan();if(!plan||!plan.length)return;try{plan.forEach(function(e){writeParameter(e.key,e.field,e.value);});}catch(error){console.error('[Groot Design] 参数粘贴未完整执行',error);window.alert('参数粘贴未完整执行，请检查控制台');}renderInspector();scheduleRender(35);}
  function renderPropertyPasteControls(){
    if(!propertyPasteTargets().length)return;
    var row=document.createElement('div');row.className='gd-param-paste-row';
    var paste=propertyButton('粘贴参数',pastePropertySelection);paste.className='gd-param-paste';
    paste.title='仅写入接收组件中存在且值类型兼容的同名参数';
    var clear=propertyButton('清空',function(){propertyClipboard=null;renderInspector();});clear.className='gd-param-paste gd-param-clear';clear.title='清空参数剪贴板（不修改图层）';
    row.appendChild(paste);row.appendChild(clear);inspectorBody.appendChild(row);
  }
  function appendInspectorHeading(text){var heading=document.createElement('div');heading.className='gd-param-heading';var title=document.createElement('strong');title.textContent=text;heading.appendChild(title);inspectorBody.appendChild(heading);}
  /** 布局字段以原生数据为准，提交完整对象，保留未编辑字段。 */
  function addLayoutReadout(key,record){
    var box=boxCapability(record),layout=layoutCapability(record),tab=record.grootKey==='liveGrootIegTabs',placeholderComponent=/占位/.test(String(componentDisplayName(record)||''));if(!box&&!layout&&!tab&&!placeholderComponent)return;
    var page=currentPage(),styles=layout?layoutObject(record):layoutStyles(record);
    appendInspectorHeading('布局属性');
    function field(row,label,raw,unit,write,allowNegative){
      var cell=document.createElement('label');cell.className='gd-layout-field';var tag=document.createElement('span');tag.textContent=label;cell.appendChild(tag);
      var input=document.createElement('input');input.type='number';input.step=unit==='px'?'1':unit==='scale'?'0.01':'1';input.setAttribute('aria-label',label);if(!allowNegative)input.min='0';
      var initial=unit==='px'?pxNumber(raw):Number(raw);if(raw==null||raw==='')initial=unit==='scale'?1:0;
      if(initial===null||!Number.isFinite(initial)){input.type='text';input.value=String(raw);input.disabled=true;}else input.value=String(unit==='px'?displayNumber(initial):initial);
      var original=input.value;
      function live(){if(currentPage()!==page||!getCurrentRecords()[key]||input.value===original)return;var v=Number(input.value);if(input.value===''||!Number.isFinite(v)||!allowNegative&&v<0||unit==='scale'&&v<=0)return;if(input.min!==''&&v<Number(input.min)||input.max!==''&&v>Number(input.max))return;if(unit==='px')v=Math.round(v)/canvasPrefs.density;if(unit==='int')v=Math.round(v);write(v);original=input.value;scheduleRender(35);}input.addEventListener('input',live);input.addEventListener('change',function(){live();input.value=original;});input.addEventListener('blur',function(){input.value=original;scheduleRender(35);});
      input.addEventListener('keydown',function(e){e.stopImmediatePropagation();if(e.key==='Enter'){e.preventDefault();input.blur();}if(e.key==='Escape'){e.preventDefault();input.value=original;input.blur();}});
      input.addEventListener('keyup',function(e){e.stopImmediatePropagation();});cell.appendChild(input);row.appendChild(cell);
    }
    /* 原生占位组件的高度来自 propsData.static.height；
       按监听到的原生数值直接显示/写回，不套用布局 CSS 的 px/density 换算。 */
    if(placeholderComponent){
      var placeholderStat=getStaticProps(record),heightRow=document.createElement('div');
      heightRow.className='gd-layout-values gd-layout-pair';
      field(heightRow,'高度',placeholderStat.height,'int',function(v){
        if(v>=0)commitNativeField(key,'propsData.static.height',v);
      },false);
      heightRow.lastChild.querySelector('input').min='0';heightRow.lastChild.querySelector('input').dataset.presetPath='propsData.static.height';
      inspectorBody.appendChild(heightRow);
      exposedFields.add('propsData.static.height');
    }
    if(tab){
      var stat=getStaticProps(record);
      [['tabWidth','标签栏宽度',355,100,375,'tabHeight','标签栏高度',48,25,300],['tabHeaderMarginBottom','下边距',16,0,50,'tabMarginHorizontal','标签间距',0,0,100]].forEach(function(group){
        var row=document.createElement('div');row.className='gd-layout-values gd-layout-pair';
        for(var i=0;i<group.length;i+=5){(function(k,label,def,min,max){field(row,label,stat[k]==null?def:stat[k],'px',function(v){if(v>=min&&v<=max)commitNativeField(key,'propsData.static.'+k,v);},false);var input=row.lastChild.querySelector('input');input.dataset.presetPath='propsData.static.'+k;input.min=String(min*canvasPrefs.density);input.max=String(max*canvasPrefs.density);exposedFields.add('propsData.static.'+k);})(group[i],group[i+1],group[i+2],group[i+3],group[i+4]);}
        inspectorBody.appendChild(row);
      });
      var flexRow=document.createElement('div');flexRow.className='gd-layout-values gd-layout-pair';
      var flex=document.createElement('label');flex.className='gd-layout-field gd-layout-switch';
      var flexText=document.createElement('span');flexText.textContent='宽度自适应';
      var c=document.createElement('input');c.type='checkbox';c.className='gd-param-toggle';c.checked=!!stat.isFlexWidth;c.setAttribute('role','switch');c.setAttribute('aria-checked',String(c.checked));
      c.dataset.presetPath='propsData.static.isFlexWidth';c.addEventListener('change',function(){c.setAttribute('aria-checked',String(c.checked));commitNativeField(key,'propsData.static.isFlexWidth',c.checked);scheduleRender(35);});
      flex.append(flexText,c);flexRow.appendChild(flex);inspectorBody.appendChild(flexRow);exposedFields.add('propsData.static.isFlexWidth');
      if(!box&&!layout)return;
    }
    if(layout){
      var row=document.createElement('div');row.className='gd-layout-values gd-layout-pair';
      field(row,'层级',styles.zIndex==null?1:styles.zIndex,'int',function(v){commitLayoutPatch(key,{zIndex:v});},true);row.lastChild.querySelector('input').dataset.presetPath='styles.zIndex';
      var match=/^scale\(\s*(\d+(?:\.\d+)?)\s*\)$/.exec(String(styles.transform||'scale(1)'));
      field(row,'缩放',match?Number(match[1]):styles.transform,'scale',function(v){commitLayoutPatch(key,{transform:'scale('+v+')'});},false);row.lastChild.querySelector('input').dataset.presetPath='styles.transform';
      inspectorBody.appendChild(row);
      var dims=document.createElement('div');dims.className='gd-layout-values gd-layout-pair';
      field(dims,'宽度',styles.width||'375px','px',function(v){if(v>0)commitLayoutPatch(key,{width:pxValue(v)});},false);dims.lastChild.querySelector('input').dataset.presetPath='styles.width';
      inspectorBody.appendChild(dims);
    }
    (box?[['margin','外边距'],['padding','内边距']]:[['margin','外边距']]).forEach(function(group){
      var label=document.createElement('div');label.className='gd-layout-label';label.textContent=group[1];inspectorBody.appendChild(label);
      var row=document.createElement('div');row.className='gd-layout-values';
      [['Top','上'],['Right','右'],['Bottom','下'],['Left','左']].forEach(function(side){
        var prop=group[0]+side[0];if(layout&&!box&&!own(styles,prop)&&!['marginTop','marginLeft'].includes(prop)){var blank=document.createElement('div');blank.className='gd-layout-field gd-layout-unavailable';blank.dataset.role=prop;blank.textContent=side[1]+' —';row.appendChild(blank);return;}
        field(row,side[1],styles[prop],'px',function(v){var patch={};patch[prop]=pxValue(v);if(layout)commitLayoutPatch(key,patch);else{var fresh=getCurrentRecords()[key];if(fresh&&boxCapability(fresh))commitNativeField(key,'styles',Object.assign({},layoutStyles(fresh),patch));}},true);row.lastChild.querySelector('input').dataset.presetPath='styles.'+prop;
      });row.dataset.marginGroup=group[0];inspectorBody.appendChild(row);
    });
  }
  function parameterControl(f,key,compact,locked){
    var d=f.descriptor,page=currentPage(), old=f.value, control=null;
    var holder=document.createElement('span');holder.className='gd-prop-value gd-param-control';
    function colorSwatch(value,onPick,disabled){var swatch=document.createElement('i');swatch.className='gd-param-swatch';paintAlphaColorSwatch(swatch,value);holder.appendChild(swatch);if(onPick)bindAlphaColorPicker(swatch,control,value,onPick,disabled,f.label);return swatch;}
    function readonly(){holder.textContent=d&&d.options.length?(d.options.find(function(o){return Object.is(o.value,old);})||{text:safeText(old)}).text:safeText(old);holder.title=f.path+' · 原生值';if(d&&d.category==='颜色')colorSwatch(old,null,true);return holder;}
    if(locked&&d&&d.category==='颜色'&&typeof old==='string'){holder.classList.add('gd-param-locked');control=document.createElement('input');control.type='text';control.value=old;control.disabled=true;control.setAttribute('aria-label',String(f.label));control.style.cssText='width:100%;min-width:0;box-sizing:border-box;border:1px solid #e2e5e9;border-radius:4px;padding:4px 6px;background:#f1f2f4;color:#9aa1aa;cursor:not-allowed';holder.appendChild(control);colorSwatch(old,null,true);return holder;}
    if(d&&propertyCopyable(f)&&!locked&&!d.conditional&&(compact||propertyEditMode))holder.dataset.presetPath=f.path;
    if(!d||!propertyCopyable(f)||(!compact&&(!propertyEditMode||locked))||d.conditional){if(locked)holder.classList.add('gd-param-locked');return readonly();}
    function commit(value){
      var fresh=getCurrentRecords()[key];if(currentPage()!==page||!fresh||!isInspectorTargetSelected(key)||multiKeys.size>1)return;
      if(Object.is(value,old))return;
      try{writeParameter(key,f,value);old=value;scheduleRender(35);}catch(error){console.error('[Groot Design] 参数写入失败',error);renderInspector();}
    }
    if(d.category==='选项'&&d.options.length){
      control=document.createElement('select');var match=-1;
      d.options.forEach(function(o,i){var opt=document.createElement('option');opt.value=String(i);opt.textContent=o.text;control.appendChild(opt);if(Object.is(o.value,old))match=i;});
      if(match<0){var opt=document.createElement('option');opt.value='';opt.textContent=safeText(old);opt.disabled=true;control.appendChild(opt);}
      control.value=match<0?'':String(match);control.addEventListener('change',function(){if(control.value!==''){var v=d.options[Number(control.value)].value;if(typeof v===typeof old||old==null)commit(v);else renderInspector();}});
    }else if(d.category==='文件'&&(typeof old==='string'||old==null)){
      holder.classList.add('gd-file-control');
      control=document.createElement('input');control.type='text';control.className='gd-file-url';control.value=old==null?'':String(old);control.placeholder='图片链接';
      control.addEventListener('change',function(){commit(control.value.trim());});
      control.addEventListener('blur',function(){if(control.value!==old)commit(control.value.trim());});
      control.addEventListener('keydown',function(e){e.stopImmediatePropagation();if(e.key==='Enter'){e.preventDefault();control.blur();}if(e.key==='Escape'){e.preventDefault();control.value=String(old==null?'':old);control.blur();}});
      control.addEventListener('keyup',function(e){e.stopImmediatePropagation();});
      bindImageUrlPreview(control,imageFieldLike(f));
      var fileInput=document.createElement('input');fileInput.type='file';fileInput.accept='image/*,.svg,.pag';fileInput.className='gd-file-hidden';
      var addFile=makeFileAddButton(fileInput);
      fileInput.addEventListener('change',function(){var file=fileInput.files&&fileInput.files[0];if(file)uploadImageToField(key,f.path,file,control,addFile,page,f,function(url){old=url;});fileInput.value='';});
      var placeholder=bindFileImageTools(control,addFile,key,function(file){uploadImageToField(key,f.path,file,control,addFile,page,f,function(url){old=url;});},function(url){control.value=url;commit(url);old=url;});
      holder.append(control,addFile,placeholder,fileInput);
      control.setAttribute('aria-label',String(f.label));control.title=f.path+' · 图片链接';
      return holder;
    }else if(d.category==='布尔'&&typeof old==='boolean'){
      control=document.createElement('input');control.type='checkbox';control.className='gd-param-toggle';control.checked=old;control.setAttribute('role','switch');control.setAttribute('aria-checked',String(old));control.addEventListener('change',function(){control.setAttribute('aria-checked',String(control.checked));commit(control.checked);});
    }else if(d.category==='数值'&&d.numeric){
      control=document.createElement('input');control.type='number';control.step=d.scaled&&compact?'1':'any';control.value=String(d.scaled&&compact?displayNumber(parseFloat(old)):parseFloat(old));
      if(d.range){if(Number.isFinite(Number(d.range[0])))control.min=String(Number(d.range[0])*(d.scaled&&compact?canvasPrefs.density:1));if(Number.isFinite(Number(d.range[1])))control.max=String(Number(d.range[1])*(d.scaled&&compact?canvasPrefs.density:1));}
      function applyNumber(){var v=parameterNumberValue(f,control.value,compact);if(v!==null)commit(v);}control.addEventListener('input',applyNumber);control.addEventListener('change',function(){applyNumber();control.value=String(d.scaled&&compact?displayNumber(parseFloat(old)):parseFloat(old));});
    }else if((d.category==='文本'||d.category==='颜色')&&typeof old==='string'){
      control=document.createElement('input');control.type='text';control.value=old;var pending=null;function applyText(){clearTimeout(pending);pending=null;if(d.category==='颜色'){if(control.value===''){if(swatch)paintAlphaColorSwatch(swatch,'');commit('');return;}if(!window.CSS||!CSS.supports('color',control.value))return;var normalized=richColor(control.value);control.value=normalized;if(swatch)paintAlphaColorSwatch(swatch,normalized);commit(normalized);}else commit(control.value);}control.addEventListener('input',function(){if(d.category==='颜色'){if(control.value===''&&swatch)paintAlphaColorSwatch(swatch,'');else if(window.CSS&&CSS.supports('color',control.value)&&swatch)paintAlphaColorSwatch(swatch,richColor(control.value));return;}clearTimeout(pending);pending=setTimeout(applyText,120);});control.addEventListener('change',applyText);control.addEventListener('blur',applyText);
    }else return readonly();
    if(control&&control.tagName==='INPUT'&&d.category!=='文件'&&(imageFieldLike(f)||(d.category==='文本'&&normalizeImagePreviewUrl(control.value)&&! /\.(?:mp4|webm|mov|avi|m3u8)(?:[?#]|$)/i.test(control.value))))bindImageUrlPreview(control,true);
    control.setAttribute('aria-label',String(f.label));control.title=f.path+(d.scaled&&compact?' · '+canvasPrefs.density+'×':' · 原生值');
    var initial=control.value;
    control.addEventListener('keydown',function(e){e.stopImmediatePropagation();if(e.key==='Enter'&&control.tagName==='INPUT'&&control.type!=='checkbox'){e.preventDefault();control.blur();}if(e.key==='Escape'){e.preventDefault();control.value=initial;control.blur();}});
    control.addEventListener('keyup',function(e){e.stopImmediatePropagation();});
    control.addEventListener('blur',function(){scheduleRender(35);});
    holder.appendChild(control);
    if(d.category==='数值'&&!compact&&d.suffix){var unit=document.createElement('small');unit.textContent=d.suffix;holder.appendChild(unit);}
    if(d.category==='颜色'){
      var picker=propertyIcon('屏幕取色',false,'<path d="m14 5 5 5M12 7l5 5M4 20l4-1 11-11a2.1 2.1 0 0 0-3-3L5 16z"/>',async function(){
        try{var result=await new window.EyeDropper().open();if(!holder.isConnected||currentPage()!==page||!isInspectorTargetSelected(key)||multiKeys.size>1||(!compact&&!propertyEditMode))return;
          var alpha=richColor(control.value||old).slice(7),value=result.sRGBHex+alpha;control.value=value;paintAlphaColorSwatch(swatch,value);commit(value);
        }catch(e){if(e.name!=='AbortError')console.warn('[Groot Design] 取色失败',e);}
      });picker.className='gd-param-eyedropper';picker.removeAttribute('aria-pressed');picker.disabled=!window.EyeDropper;if(picker.disabled)picker.title='当前浏览器不支持屏幕取色';picker.addEventListener('mousedown',function(e){e.preventDefault();});holder.appendChild(picker);
      var swatch=colorSwatch(old,function(next){control.value=next;commit(next);},false);control.addEventListener('input',function(){if(window.CSS&&CSS.supports('color',control.value)){paintAlphaColorSwatch(swatch,richColor(control.value));}});
    }
    return holder;
  }
  function extraLayoutFields(record){return propertyFields(record).filter(function(f){return !f.compoundRoot&&!!layoutParameterRole(f);});}
  function renderExtraLayout(key,record,readOnly){
    var fields=extraLayoutFields(record);if(!fields.length)return;
    if(!boxCapability(record)&&!layoutCapability(record)&&record.grootKey!=='liveGrootIegTabs')appendInspectorHeading('布局属性');
    var row=document.createElement('div');row.className='gd-layout-values gd-layout-pair';
    function cell(f,label){var c=document.createElement('div');c.className='gd-layout-field gd-extra-layout';var tag=document.createElement('span');tag.textContent=label;c.appendChild(tag);c.appendChild(parameterControl(f,key,true,!!readOnly));exposedFields.add(f.path);return c;}
    fields.filter(function(f){return /^(depth|scale)$/.test(layoutParameterRole(f));}).forEach(function(f){row.appendChild(cell(f,layoutParameterRole(f)==='depth'?'层级':'缩放'));});
    if(row.children.length)inspectorBody.appendChild(row);
    ['margin','padding'].forEach(function(prefix){
      var list=fields.filter(function(f){return layoutParameterRole(f).indexOf(prefix)===0;});if(!list.length)return;
      var existing=inspectorBody.querySelector('[data-margin-group="'+prefix+'"]');
      var group=document.createElement('div');group.className='gd-layout-values';
      ['Top','Right','Bottom','Left'].forEach(function(side,i){var role=prefix+side,f=list.find(function(x){return layoutParameterRole(x)===role;});if(f)group.appendChild(cell(f,['上','右','下','左'][i]));else{var blank=document.createElement('div');blank.className='gd-layout-field gd-layout-unavailable';blank.textContent=['上','右','下','左'][i]+' —';group.appendChild(blank);}});
      var label=document.createElement('div');label.className='gd-layout-label';label.textContent=(existing?'内容':'')+(prefix==='margin'?'外边距':'内边距');inspectorBody.appendChild(label);inspectorBody.appendChild(group);
    });
  }
  function renderPropertyFields(selected){
    var context=currentPage()+'\u0000'+selected.key+'\u0000'+selected.record.grootKey;
    if(context!==propertyContext){propertyContext=context;propertySelection.clear();compoundOpen.clear();}
    var fields=propertyFields(selected.record);var copyable=fields.filter(propertyCopyable), visible=[];
    if(propertyShowAll)visible=fields.slice();
    else propertyCategories.forEach(function(category){
      if(!propertyFilters.has(category))return;
      fields.forEach(function(field){if(field.category===category)visible.push(field);});
    });
    var readOnly=!!textData(selected.record)||!!richSourceKey(selected.key);var heading=document.createElement('div');heading.className='gd-param-heading';var title=document.createElement('strong');title.textContent='完整属性';title.style.flex='0 0 auto';heading.appendChild(title);var editIcon=propertyIcon(propertyEditMode?'可编辑已开启（点击关闭）':'可编辑已关闭（点击开启）',propertyEditMode,'<path d="m4 16-1 5 5-1L20 8l-4-4zM14 6l4 4"/>',function(){if(readOnly)return;propertyEditMode=!propertyEditMode;try{localStorage.setItem('gd-property-edit-v1',String(propertyEditMode));}catch(_){}renderInspector();});editIcon.disabled=readOnly;heading.appendChild(editIcon);var density=document.createElement('small');density.className='gd-param-density';density.textContent='1×';density.title='完整属性始终显示原生值';heading.appendChild(density);
    var headingSpacer=document.createElement('span');headingSpacer.style.flex='1 1 auto';heading.appendChild(headingSpacer);
    heading.appendChild(propertyIcon('参数选择',propertySelectMode,'<rect x="3" y="4" width="5" height="5" rx="1"/><path d="m4 6 1 1 3-3M11 6h10M11 12h10M11 18h10"/><rect x="3" y="11" width="5" height="5" rx="1"/>',function(){propertySelectMode=!propertySelectMode;propertySelection.clear();renderInspector();}));
    heading.appendChild(propertyIcon('属性筛选',propertyFilterOpen,'<path d="M3 5h18l-7 8v5l-4 2v-7z"/>',function(){propertyFilterOpen=!propertyFilterOpen;renderInspector();}));
    var stickyHead=document.createElement('div');stickyHead.className='gd-param-sticky';stickyHead.appendChild(heading);
    if(propertyFilterOpen){var tabs=document.createElement('div');tabs.className='gd-param-tabs';var allButton=propertyButton('全部',function(){propertyShowAll=!propertyShowAll;savePropertyFilters();renderInspector();});allButton.classList.toggle('is-active',propertyShowAll);allButton.setAttribute('aria-pressed',String(propertyShowAll));tabs.appendChild(allButton);var separator=document.createElement('span');separator.style.cssText='width:1px;height:22px;background:#d8dee8;align-self:center;margin:0 5px;flex:0 0 1px';tabs.appendChild(separator);propertyCategories.forEach(function(cat){var active=propertyFilters.has(cat),b=propertyButton(cat,function(){if(propertyShowAll)return;if(propertyFilters.has(cat))propertyFilters.delete(cat);else propertyFilters.add(cat);savePropertyFilters();renderInspector();});b.classList.toggle('is-active',active);b.setAttribute('aria-pressed',String(active));if(propertyShowAll){b.style.opacity='.35';b.style.pointerEvents='none';b.setAttribute('aria-disabled','true');}tabs.appendChild(b);});stickyHead.appendChild(tabs);}
    if(propertySelectMode){var toolbar=document.createElement('div');toolbar.className='gd-param-toolbar';var count=document.createElement('span');count.textContent='已选 '+propertySelection.size;toolbar.appendChild(count);
      toolbar.appendChild(propertyButton('全选可见',function(){visible.filter(propertyCopyable).forEach(function(f){propertySelection.add(f.path);});renderInspector();},!visible.some(propertyCopyable)));
      toolbar.appendChild(propertyButton('清空',function(){propertySelection.clear();renderInspector();},!propertySelection.size));
      toolbar.appendChild(propertyButton('复制参数',function(){var fresh=getSelectedRecord();if(!fresh||multiKeys.size>1||currentPage()+'\u0000'+fresh.key+'\u0000'+fresh.record.grootKey!==context)return;var entries=propertyFields(fresh.record).filter(function(f){return propertyCopyable(f)&&propertySelection.has(f.path);}).map(function(f){return {path:f.path,value:f.value};});if(!entries.length)return;propertyClipboard={grootKey:fresh.record.grootKey,entries:entries};renderInspector();},false));
      stickyHead.appendChild(toolbar);
    }
    inspectorBody.appendChild(stickyHead);
    renderPropertyPasteControls();
    if(!visible.length){var empty=document.createElement('div');empty.className='gd-empty';empty.textContent='当前筛选暂无参数';inspectorBody.appendChild(empty);}
    function makeRow(depth,heading){var row=document.createElement('div');row.className='gd-param-row'+(propertySelectMode?' is-selecting':'')+(depth?' gd-compound-child':'')+(heading?' gd-compound-heading':'');row.style.setProperty('--gd-depth',(depth*16)+'px');return row;}
    function addCheck(row,members,label){if(!propertySelectMode)return;var cb=document.createElement('input');cb.type='checkbox';cb.className='gd-param-check';cb.setAttribute('aria-label','选择 '+label);cb.checked=members.length>0&&members.every(function(x){return propertySelection.has(x.path);});cb.indeterminate=!cb.checked&&members.some(function(x){return propertySelection.has(x.path);});cb.disabled=!members.length;cb.addEventListener('click',function(e){e.stopPropagation();});cb.addEventListener('change',function(){members.forEach(function(x){if(cb.checked)propertySelection.add(x.path);else propertySelection.delete(x.path);});renderInspector();});row.appendChild(cb);}
    function leaf(f,depth){var row=makeRow(depth,false);addCheck(row,propertyCopyable(f)?[f]:[],f.label);var label=document.createElement('span');label.className='gd-prop-key';label.textContent=f.label;label.title=f.path;row.appendChild(label);var richColorLocked=textData(selected.record)&&f.path==='propsData.static.editorData.textForm.color'&&richLinks(selected.key).length===1;var locked=readOnly||isExposedField(f,selected.record,selected.key)||richColorLocked;row.classList.toggle('gd-param-exposed',locked);row.appendChild(parameterControl(f,selected.key,false,locked));inspectorBody.appendChild(row);}
    function group(path,label,members,depth){var row=makeRow(depth,true),open=compoundOpen.has(path);addCheck(row,members.filter(propertyCopyable),label);var name=document.createElement('span');name.className='gd-prop-key';var arrow=document.createElement('span');arrow.className='gd-compound-arrow';arrow.textContent=open?'▼':'▶';name.appendChild(arrow);name.appendChild(document.createTextNode(label));row.appendChild(name);row.tabIndex=0;row.setAttribute('aria-expanded',String(open));row.title=path;function toggle(){if(compoundOpen.has(path))compoundOpen.delete(path);else compoundOpen.add(path);renderInspector();}row.addEventListener('click',toggle);row.addEventListener('keydown',function(e){if(e.target===row&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopPropagation();toggle();}});inspectorBody.appendChild(row);if(!open)return;members.forEach(function(f){var rest=f.path.slice(path.length+1).split('.');leaf(rest.length>1?Object.assign({},f,{label:rest.slice(0,-1).join('.')+' · '+f.label}):f,1);});}
    var groups=new Map();visible.forEach(function(f){if(!f.compoundRoot)return;var parts=f.path.slice(f.compoundRoot.length+1).split('.'),g=f.compoundRoot;if(g==='propsData.static.editorData'){if(parts.length===1)return;g+='.'+parts[0];}if(!groups.has(g))groups.set(g,[]);groups.get(g).push(f);});var renderedGroups=new Set();visible.forEach(function(f){if(!f.compoundRoot){leaf(f,0);return;}var parts=f.path.slice(f.compoundRoot.length+1).split('.'),g=f.compoundRoot;if(g==='propsData.static.editorData'){if(parts.length===1){leaf(f,0);return;}g+='.'+parts[0];}if(renderedGroups.has(g))return;renderedGroups.add(g);group(g,g===f.compoundRoot?f.compoundLabel:compoundLeafLabel(parts[0]),groups.get(g),0);});
  }

  var exposedFields=new Set();
  function isExposedField(f,record,key){return exposedFields.has(f.path);}
  /* 文本特殊字体：DOM 预览、自动上传、绑定图片及属性代理。 */
  var RICH_FONT_BASE='https://cdn.jsdelivr.net/gh/YNYU01/Team-s-Fonts-and-Test@3c32594566d3c848f53b9981b47c3cd963d73edd/groot/';
  var richFonts={
    '1':{name:'1.胡晓波正圆体 Bold',family:'HuXiaoBoJingYuan75',url:RICH_FONT_BASE+'HuXiaoBoJingYuan75-Bold.ttf',format:'truetype',weight:'700'},
    '2':{name:'2.胡晓波猛男体',family:'HuXiaoBoMengNanTi',url:RICH_FONT_BASE+'HuXiaoBoMengNanTi.otf',format:'opentype'},
    '3':{name:'3.胡晓波星光体 Bold',family:'HuXiaoBoXingGuangTi',url:RICH_FONT_BASE+'HuXiaoBoXingGuangTi-Bold.ttf',format:'truetype',weight:'700'},
    '4':{name:'4.胡晓波星光体 Light',family:'HuXiaoBoXingGuangTi',url:RICH_FONT_BASE+'HuXiaoBoXingGuangTi-Light.ttf',format:'truetype',weight:'300'},
    '5':{name:'5.胡晓波星光体 Regular',family:'HuXiaoBoXingGuangTi',url:RICH_FONT_BASE+'HuXiaoBoXingGuangTi-Regular.ttf',format:'truetype',weight:'400'},
    '6':{name:'6.思源宋体 Bold',family:'SourceHanSerifCN',url:RICH_FONT_BASE+'SourceHanSerifCN-Bold_min.otf',format:'opentype',weight:'700'},
    '7':{name:'7.思源宋体 Heavy',family:'SourceHanSerifCN',url:RICH_FONT_BASE+'SourceHanSerifCN-Heavy_min.otf',format:'opentype',weight:'900'},
    '8':{name:'8.思源宋体 Regular',family:'SourceHanSerifCN',url:RICH_FONT_BASE+'SourceHanSerifCN-Regular_min.otf',format:'opentype',weight:'400'}
  };
  var richDrafts=new Map(), richRenameEnabled=new Map(), richBusy=false;
  function textData(r){var e=getStaticProps(r).editorData;return e&&e.positionForm&&e.textForm&&typeof e.textForm.content==='string'?e:null;}
  function writeText(key,part,patch){var e=textData(getCurrentRecords()[key]);if(!e)throw Error('文本实例不存在');var next=Object.assign({},e[part],patch);commitNativeField(key,'propsData.static.editorData.'+part,next);}
  function rawAlias(r){return String(r&&r.data&&r.data.aliasName||r&&r.name||'');}
  /* 文本保存 @rich=[字体编号,颜色,斜切,旋转]；图片只保存 @richfor=[文本组件ID]。 */
  function richMarker(r){var m=rawAlias(r).match(/\s+@rich=\[([1-9][0-9]*),(#[0-9a-fA-F]{8}),(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)\]$/);if(!m)return null;return {font:String(m[1]),color:m[2].toUpperCase(),skew:Number(m[3]),rotation:Number(m[4])};}
  function richForMarker(r){var m=rawAlias(r).match(/\s+@richfor=\[([^,\]]+)\]$/);return m?{source:String(m[1])}:null;}
  function richLinks(key){var rs=getCurrentRecords();return Object.keys(rs).filter(function(k){var m=richForMarker(rs[k]);return !isPositionBoundImage(rs[k])&&rs[k].grootKey==='liveGrootLiveImage'&&m&&m.source===String(key);});}
  function setRichAlias(key,alias){var rs=cloneStructure(getCurrentRecords());if(!rs[key])throw Error('图层不存在');rs[key].data=Object.assign({},rs[key].data,{aliasName:alias});store.commit('viewport/setInstanceSetting',rs);}
  function richColor(c){var cv=document.createElement('canvas').getContext('2d');cv.fillStyle='#000000';cv.fillStyle=c;cv.fillRect(0,0,1,1);var a=cv.getImageData(0,0,1,1).data;return '#'+Array.from(a).map(function(v){return v.toString(16).padStart(2,'0');}).join('').toUpperCase();}
  function renderTextPosition(key,r){
    var t=textData(r),p=t.positionForm,page=currentPage(),row=document.createElement('div');
    row.className='gd-position-row';
    var select=document.createElement('select');select.className='gd-position-select';
    var modes=[/^(absolute|fixed)$/.test(p.positionType)?'relative':p.positionType,'absolute','fixed'];
    Array.from(new Set(modes)).forEach(function(v){var o=document.createElement('option');o.value=v;o.textContent=v==='absolute'?'悬浮在页面上':v==='fixed'?'悬浮在屏幕窗口':'默认';select.appendChild(o);});
    select.dataset.presetPath='propsData.static.editorData.positionForm.positionType';
    select.value=p.positionType;
    select.onchange=async function(){
      if(page!==currentPage()||!isInspectorTargetSelected(key))return;
      var el=getGeometryElement(key),before=el&&el.getBoundingClientRect(),mode=select.value;
      select.blur();writeText(key,'positionForm',{positionType:mode});await richWait();
      if(page!==currentPage()||!isInspectorTargetSelected(key))return;
      var info=getEditableFloatInfo(key),node=getGeometryElement(key);
      if(info&&node&&before){var rr=node.getBoundingClientRect();writeText(key,'positionForm',{horizontal:Number(info.stat.horizontalVal)+(info.stat.horizontal==='right'?-1:1)*(before.left-rr.left),vertical:Number(info.stat.verticalVal)+(info.stat.vertical==='bottom'?-1:1)*(before.top-rr.top)});}
      renderInspector();scheduleRender(35);
    };
    row.appendChild(select);
    if(/^(absolute|fixed)$/.test(p.positionType)){
      var parts=String(p.position||'left-top').split('-');
      var horizontal=['left','center','right'].includes(parts[0])?parts[0]:'left';
      var vertical=['top','center','bottom'].includes(parts[1])?parts[1]:'top';
      function anchorSelect(axis,value,items,label){
        var control=document.createElement('select');control.className='gd-position-select gd-anchor-select';control.dataset.presetPath='propsData.static.editorData.positionForm.position';control.setAttribute('aria-label',label);control.title=label;
        items.forEach(function(item){var o=document.createElement('option');o.value=item.value;o.textContent=item.text;control.appendChild(o);});control.value=value;
        control.onchange=async function(){
          if(page!==currentPage()||!isInspectorTargetSelected(key))return;
          var oldParts=String(textData(getCurrentRecords()[key]).positionForm.position||'left-top').split('-');
          var oldH=oldParts[0]||'left',oldV=oldParts[1]||'top';
          var nextH=axis==='horizontal'?control.value:oldH,nextV=axis==='vertical'?control.value:oldV;
          var next=nextH+'-'+nextV;if(next===oldH+'-'+oldV)return;
          var node=getGeometryElement(key),before=node&&node.getBoundingClientRect(),fresh=textData(getCurrentRecords()[key]).positionForm;
          writeText(key,'positionForm',{position:next});await richWait();
          if(page!==currentPage()||!getCurrentRecords()[key])return;
          node=getGeometryElement(key);
          if(node&&before){var after=node.getBoundingClientRect(),dx=before.left-after.left,dy=before.top-after.top;
            var hSign=nextH==='right'?-1:1,vSign=nextV==='bottom'?-1:1;
            writeText(key,'positionForm',{horizontal:Number(fresh.horizontal||0)+hSign*dx,vertical:Number(fresh.vertical||0)+vSign*dy});
          }
          renderInspector();scheduleRender(35);
        };
        row.appendChild(control);
      }
      anchorSelect('horizontal',horizontal,[{value:'left',text:'左'},{value:'center',text:'中'},{value:'right',text:'右'}],'水平方向');
      anchorSelect('vertical',vertical,[{value:'top',text:'上'},{value:'center',text:'中'},{value:'bottom',text:'下'}],'垂直方向');
      exposedFields.add('propsData.static.editorData.positionForm.position');
    }
    inspectorBody.appendChild(row);
    exposedFields.add('propsData.static.editorData.positionForm.positionType');
  }

  var richPreviewNodes=new Map(), richViewportNodes=new Map(), richStatusNodes=new Map(), richPendingKeys=new Set(), richAutoTimers=new Map(), richPositionTimers=new Map(), richApplyingKeys=new Set(), richRepairAttempted=new Set(), richFontFaces=new Map(), richViewportRaf=0, richAppliedSignatures=new Map(), richScheduledSignatures=new Map();
  function richShortName(text){var chars=Array.from(String(text||'').trim());if(!chars.length)return '文本';return chars.length>5?chars.slice(0,4).join('')+'…':chars.join('');}
  function richBaseName(r){return rawAlias(r).replace(/\s+@rich=\[[^\]]+\]$/,'').replace(/\s+@richfor=\[[^\]]+\]$/,'').trim()||'文本';}
  function richSourceKey(key){var records=getCurrentRecords(),r=records[key],m=r&&richForMarker(r);if(!m||textData(r)||isPositionBoundImage(r))return null;return m.source!==key&&textData(records[m.source])?m.source:null;}
  function isInspectorTargetSelected(key){var selected=selectedKey();return selected===key||!!(selected&&richSourceKey(selected)===key);}
  function richRenameKey(key){return currentPage()+'\u0000'+String(key);}
  function richShouldRename(key,record){var dk=richRenameKey(key);if(richRenameEnabled.has(dk))return richRenameEnabled.get(dk);var enabled=true;try{var renamePref=localStorage.getItem('gd-text-rename-v1');if(renamePref!==null)enabled=renamePref!=='false';}catch(_){}richRenameEnabled.set(dk,enabled);return enabled;}
  function richSetNames(sourceKey,imageKey,d){var records=getCurrentRecords(),source=records[sourceKey],src=textData(source);if(!source||!src)throw Error('文本图层不存在');var base=richBaseName(source);if(richShouldRename(sourceKey,source))base=richShortName(src.textForm.content);var textAlias=base+' @rich=['+String(d.font)+','+richColor(d.color)+','+String(Number(d.skew)||0)+','+String(Number(d.rotation)||0)+']';setRichAlias(sourceKey,textAlias);if(imageKey&&records[imageKey]){var imageAlias=richShortName(src.textForm.content)+' @richfor=['+sourceKey+']';setRichAlias(imageKey,imageAlias);}}
  function richSetPlainTextName(key,content){var record=getCurrentRecords()[key];if(!record)return;if(!richShouldRename(key,record))return;var base=richShortName(content);var marker=richMarker(record);setRichAlias(key,base+(marker?' @rich=['+marker.font+','+marker.color+','+marker.skew+','+marker.rotation+']':''));}
  function richInitialColor(value){var normalized=richColor(value||'#000000');return normalized.slice(7,9)==='00'?'#000000FF':normalized;}
  function richVisualSignature(key,d){var t=textData(getCurrentRecords()[key]);if(!t)return '';var el=getGeometryElement(key),rect=el&&el.getBoundingClientRect(),stat=getStaticProps(t);return JSON.stringify({content:t.textForm.content,fontSize:Number(t.textForm.fontSize)||24,textAlign:t.textForm.textAlign||'left',width:Number(stat.width)>0?Number(stat.width):rect&&rect.width?Math.round(rect.width*100)/100:0,height:Number(stat.height)>0?Number(stat.height):rect&&rect.height?Math.round(rect.height*100)/100:0,font:String(d.font),color:richColor(d.color),skew:Number(d.skew)||0,rotation:Number(d.rotation)||0});}
  function richNativeColor(value){var c=richColor(value);var r=parseInt(c.slice(1,3),16),g=parseInt(c.slice(3,5),16),b=parseInt(c.slice(5,7),16),a=parseInt(c.slice(7,9),16);return a===255?c.slice(0,7):'rgba('+r+','+g+','+b+','+(a/255).toFixed(3)+')';}
  async function richEnsureFont(fontId){var f=richFonts[String(fontId)];if(!f)throw Error('字体未注册：'+fontId);var family=f.family||('GD_Rich_'+fontId);if(f.url&&!richFontFaces.has(String(fontId))){var face=new FontFace(family,'url('+JSON.stringify(f.url)+')',{weight:f.weight||'400',style:f.style||'normal'});await face.load();document.fonts.add(face);richFontFaces.set(String(fontId),face);}return {font:f,family:family};}
  /* 原生字号为 375 页面逻辑单位；面板和 2x PNG 像素字号都为原生值的两倍。 */
  function richLogicalFontSize(key){
    var text=textData(getCurrentRecords()[key]),raw=text&&Number(text.textForm.fontSize);
    return raw>0&&Number.isFinite(raw)?raw:12;
  }
  function richSnapshot(key){
    var r=getCurrentRecords()[key],t=textData(r),el=getGeometryElement(key);
    if(!t)throw Error('文本组件不存在');
    var content=String(t.textForm.content||''),root=getElementForKey(key),candidates=[];
    function addCandidate(node){
      if(!node||!node.getBoundingClientRect)return;
      var rect=node.getBoundingClientRect(),w=Number(rect.width),h=Number(rect.height);
      if(w>0&&h>0&&w<=4096&&h<=4096)candidates.push({node:node,rect:rect,w:w,h:h,area:w*h});
    }
    addCandidate(el);
    if(root){
      addCandidate(root);
      Array.prototype.forEach.call(root.querySelectorAll('*'),function(node){
        var text=String(node.textContent||'').trim();
        if(content&&text&&text.indexOf(content)!==-1)addCandidate(node);
      });
    }
    /* 优先使用实际承载文本的可见节点；深层组件的实例根节点可能没有有效尺寸。 */
    var measured=candidates.filter(function(x){return !content||String(x.node.textContent||'').indexOf(content)!==-1;});
    if(!measured.length)measured=candidates;
    /* 内部 span/字形节点可能只有单字宽度，不能用最小子节点覆盖组件宽度。 */
    measured.sort(function(a,b){return b.area-a.area;});
    var picked=measured[0],stat=getStaticProps(r);
    var domRect=el&&el.getBoundingClientRect?el.getBoundingClientRect():null;
    var rect=domRect&&domRect.width>0&&domRect.height>0?domRect:(picked&&picked.rect)||null;
    var w=Number(stat.width)>0?Number(stat.width):(picked?picked.w:0);
    var h=Number(stat.height)>0?Number(stat.height):(picked?picked.h:0);
    /* 组件静态宽度优先；DOM 仅在静态宽度缺失时作为回退。 */
    if(!(w>0&&w<=4096))w=Number(t.width)||0;
    if(!(h>0&&h<=4096))h=0;

    /* Groot 文本组件常见 auto-height：只保存 width，不保存 height。
       此时按真实字号、文本换行数计算逻辑高度，避免把缺省 height 当成异常。 */
    if(!(h>0&&h<=4096)&&w>0&&w<=4096){
      var fontSize=richLogicalFontSize(key);
      var measureCanvas=document.createElement('canvas').getContext('2d');
      var family=t.textForm.fontFamily||'sans-serif';
      measureCanvas.font=fontSize+'px '+JSON.stringify(family);
      var wrapped=richWrapLines(measureCanvas,content,Math.max(1,w));
      var lineHeight=fontSize*1.2;
      h=Math.max(lineHeight,wrapped.length*lineHeight+Math.max(4,fontSize*.2));
    }

    /* 尺寸可由静态宽度和文本内容推导；定位锚点仍优先取实际 DOM。 */
    if(!rect){
      var anchor=root&&root.getBoundingClientRect?root:el;
      var anchorRect=anchor&&anchor.getBoundingClientRect?anchor.getBoundingClientRect():null;
      if(anchorRect&&Number.isFinite(Number(anchorRect.left))&&Number.isFinite(Number(anchorRect.top))){
        rect={left:Number(anchorRect.left),top:Number(anchorRect.top),right:Number(anchorRect.left)+w,bottom:Number(anchorRect.top)+h,width:w,height:h};
      } else {
        var pos=t.positionForm||{};
        var left=Number(pos.horizontal)||0,top=Number(pos.vertical)||0;
        rect={left:left,top:top,right:left+w,bottom:top+h,width:w,height:h};
      }
    }
    if(!(w>0&&h>0&&w<=4096&&h<=4096)){
      console.warn('[Groot Design] 特殊字体尺寸诊断：', {
        key:key, domFound:!!el, domWidth:picked&&picked.w, domHeight:picked&&picked.h,
        staticWidth:stat.width, staticHeight:stat.height, inferredHeight:h,
        fontSize:t.textForm.fontSize, contentLength:content.length
      });
      throw Error('文本尺寸无效：无法从 DOM、静态参数或文本内容确定尺寸');
    }
    return {t:t,w:w,h:h,rect:rect,element:picked&&picked.node||el,record:r,fontSize:richLogicalFontSize(key)};
  }
  function richWrapLines(ctx,text,maxWidth){var output=[];String(text||'').split('\n').forEach(function(paragraph){if(!paragraph){output.push('');return;}var line='';Array.from(paragraph).forEach(function(ch){var next=line+ch;if(line&&ctx.measureText(next).width>maxWidth){output.push(line);line=ch;}else line=next;});output.push(line);});return output.length?output:[''];}
  async function richCanvas(key,d){var x=richSnapshot(key),loaded=await richEnsureFont(d.font),f=loaded.font,size=x.fontSize;if(!(size>0))throw Error('字号无效');var family=loaded.family,weight=f.weight&&f.weight!=='400'?f.weight+' ':'',measure=document.createElement('canvas').getContext('2d');measure.font=weight+size+'px '+JSON.stringify(family);var lines=richWrapLines(measure,x.t.textForm.content,Math.max(1,x.w));var lineHeight=size*1.2,logicalH=Math.max(x.h,lines.length*lineHeight+Math.max(4,size*.2)),skewAngle=(Number(d.skew)||0)*Math.PI/180,skewPad=Math.abs(Math.tan(skewAngle)*logicalH)/2,preW=x.w+2*skewPad,rotation=(Number(d.rotation)||0)*Math.PI/180,rotW=Math.abs(preW*Math.cos(rotation))+Math.abs(logicalH*Math.sin(rotation)),rotH=Math.abs(preW*Math.sin(rotation))+Math.abs(logicalH*Math.cos(rotation));var c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(rotW*2));c.height=Math.max(1,Math.ceil(rotH*2));var ctx=c.getContext('2d');ctx.scale(2,2);ctx.translate(rotW/2,rotH/2);ctx.rotate(rotation);ctx.translate(-preW/2,-logicalH/2);ctx.font=weight+size+'px '+JSON.stringify(family);ctx.fillStyle=d.color;ctx.textAlign=['left','right','center'].includes(x.t.textForm.textAlign)?x.t.textForm.textAlign:'left';ctx.textBaseline='middle';var anchor=skewPad+(ctx.textAlign==='center'?x.w/2:ctx.textAlign==='right'?x.w:0);lines.forEach(function(line,i){var y=(logicalH-lines.length*lineHeight)/2+(i+.5)*lineHeight;ctx.save();ctx.translate(anchor,y);ctx.transform(1,0,Math.tan(skewAngle),1,0,0);ctx.fillText(line,0,0);ctx.restore();});c.dataset.logicalWidth=String(rotW);c.dataset.logicalHeight=String(rotH);return c;}
  api.richUpload=async function(file){var form=new FormData();form.append('file',file);var response=await fetch('/grootServer/uploadProxy?APP=pp',{method:'POST',body:form,credentials:'include'});if(!response.ok)throw Error('上传 HTTP '+response.status);var result=await response.json(),data=result.data,url=data&&(data.fullFileSrc||data.imageSrc);if(result.code!==0||!url)throw Error(result.msg||result.message||'上传失败');return url;};

  /** 原生能力适配层：属性写入、记录树替换、上传和组件创建统一从这里调用。 */
  var NativeAdapter = {
    commitField: function (key, field, value) { return commitNativeField(key, field, value); },
    replaceRecords: function (records) { store.commit('viewport/setInstanceSetting', records); return true; },
    uploadFile: function (file) { return api.richUpload(file); },
    createComponent: function (grootKey, targetKey, position, slotName) { return createComponentAtLayer(grootKey, targetKey, position, slotName); },
    instantiateLayerTree: function (spec, options) { return api.instantiateLayerTree(spec, options); }
  };
  api.nativeAdapter = NativeAdapter;
  function richBlob(c){return new Promise(function(resolve,reject){c.toBlob(function(b){if(b)resolve(b);else reject(Error('PNG 生成失败'));},'image/png');});}
  function richWait(){return new Promise(function(r){requestAnimationFrame(function(){requestAnimationFrame(r);});});}
  async function richEnsurePlaceholder(key,d){if(positionRelation(key))throw Error('请先解除位置绑定，再开启特殊字体。');var links=richLinks(key),source=textData(getCurrentRecords()[key]);if(!source)throw Error('文本组件不存在');if(links.length>1)throw Error('发现多个关联图片，请先清理重复图层');d.color=richInitialColor(d.color||source.textForm.color);if(links.length===1){richSetNames(key,links[0],d);return links[0];}var info=getEditableFloatInfo(key);if(!info)throw Error('请先将文本设置为页面浮动或屏幕窗口浮动');var before=new Set(Object.keys(getCurrentRecords()));if(!createComponentAtLayer('liveGrootLiveImage',key,'after'))throw Error('原生图片组件创建失败');var added=Object.keys(getCurrentRecords()).filter(function(k){return !before.has(k)&&getCurrentRecords()[k].grootKey==='liveGrootLiveImage';});if(added.length!==1)throw Error('无法唯一识别新建图片组件');var imageKey=added[0],p=textData(getCurrentRecords()[key]).positionForm;try{var fields={imgUrl:'',position:p.positionType,horizontal:'marginLeft',vertical:'top',horizontalVal:String(p.horizontal||0),verticalVal:String(p.vertical||0),scalePercent:100,isPointEventsNone:true,deep:2};Object.keys(fields).forEach(function(k){commitBBoxProp(imageKey,k,fields[k]);});richSetNames(key,imageKey,d);await richWait();return imageKey;}catch(e){requestDelete([imageKey]);throw e;}}
  function commitRichImageProp(key,field,value){var payload={instanceKey:key,key:'propsData.static.'+field,value:value};store.commit('viewport/updateLanguageSettingData',payload);store.commit('viewport/setInstanceProps',payload);}
  async function richApply(key,d,url,canvas){if(richAutoTimers.has(key)){clearTimeout(richAutoTimers.get(key));richAutoTimers.delete(key);}if(richPositionTimers.has(key)){clearTimeout(richPositionTimers.get(key));richPositionTimers.delete(key);}var page=currentPage(),snap=richSnapshot(key),p=snap.t.positionForm;if(!/^(absolute|fixed)$/.test(p.positionType))throw Error('请先将文本设为浮动定位');if(!/^https?:\/\//i.test(url))throw Error('上传没有返回有效图片地址');var test=new Image();test.src=url;await test.decode();if(test.naturalWidth!==canvas.width||test.naturalHeight!==canvas.height)throw Error('PNG 尺寸不匹配');if(page!==currentPage()||!textData(getCurrentRecords()[key]))throw Error('页面已切换');if(JSON.stringify(textData(getCurrentRecords()[key]).textForm)!==JSON.stringify(snap.t.textForm))throw Error('文本已变化，请重新生成');var links=richLinks(key);if(links.length!==1)throw Error('绑定图片不存在或数量异常');var imageKey=links[0],old=getStaticProps(getCurrentRecords()[imageKey]),previous={};var targetW=Number(canvas.dataset.logicalWidth)||snap.w,targetH=Number(canvas.dataset.logicalHeight)||canvas.height/2,targetLeft=snap.rect.left+(snap.w-targetW)/2,targetTop=snap.rect.top+(snap.h-targetH)/2;var fields={imgUrl:url,position:p.positionType,horizontal:'marginLeft',vertical:'top',horizontalVal:String(p.horizontal),verticalVal:String(p.vertical),scalePercent:100,isPointEventsNone:true,deep:2};Object.keys(fields).forEach(function(k){previous[k]=old[k];});richApplyingKeys.add(key);try{Object.keys(fields).forEach(function(k){commitRichImageProp(imageKey,k,fields[k]);});await richWait();if(page!==currentPage())throw Error('页面已切换');var imageBase=getElementForKey(imageKey),el=imageBase&&(imageBase.matches('img')?imageBase:imageBase.querySelector('img'));for(var attempt=0;attempt<60&&page===currentPage()&&(!el||el.tagName!=='IMG'||!el.complete||!el.naturalWidth||!el.getBoundingClientRect().width);attempt++){await new Promise(function(r){setTimeout(r,50);});imageBase=getElementForKey(imageKey);el=imageBase&&(imageBase.matches('img')?imageBase:imageBase.querySelector('img'));}if(page!==currentPage()||!el)throw Error('图片 DOM 未就绪');var rr=el.getBoundingClientRect();if(!(rr.width>0&&rr.height>0))throw Error('图片尚未渲染');var ratio=targetW/rr.width;if(Math.abs(ratio-1)>.015)commitRichImageProp(imageKey,'scalePercent',Math.min(100,100*ratio));await richWait();rr=el.getBoundingClientRect();commitRichImageProp(imageKey,'horizontalVal',String(Number(p.horizontal||0)+targetLeft-rr.left));commitRichImageProp(imageKey,'verticalVal',String(Number(p.vertical||0)+targetTop-rr.top));await richWait();rr=el.getBoundingClientRect();if(Math.abs(rr.width-targetW)>2||Math.abs(rr.height-targetH)>2||Math.abs(rr.left-targetLeft)>2||Math.abs(rr.top-targetTop)>2)throw Error('图片与文本几何不一致，未隐藏原文字');richSetNames(key,imageKey,d);writeText(key,'textForm',{color:'rgba(0,0,0,0)'});richRemoveViewportPreview(key);richPendingKeys.delete(key);richAppliedSignatures.set(key,richVisualSignature(key,d));richScheduledSignatures.delete(key);richSetStatus(key,'切图已同步');}catch(e){if(page===currentPage())Object.keys(previous).forEach(function(k){if(previous[k]!==undefined)commitRichImageProp(imageKey,k,previous[k]);});throw e;}finally{richApplyingKeys.delete(key);}}
  function richSyncImagePosition(key){if(historyPreview||previewBusy)return;if(richPositionTimers.has(key))clearTimeout(richPositionTimers.get(key));var timer=setTimeout(function(){richPositionTimers.delete(key);if(!api.active)return;var links=richLinks(key);if(links.length!==1||richApplyingKeys.has(key))return;var imageKey=links[0],image=getCurrentRecords()[imageKey],stat=getStaticProps(image);if(!stat.imgUrl)return;var t=textData(getCurrentRecords()[key]);if(!t)return;var page=currentPage(),p=t.positionForm;commitRichImageProp(imageKey,'position',p.positionType);commitRichImageProp(imageKey,'horizontal','marginLeft');commitRichImageProp(imageKey,'vertical','top');richWait().then(function(){if(page!==currentPage()||!textData(getCurrentRecords()[key]))return;var sourceEl=getGeometryElement(key),base=getElementForKey(imageKey),imageEl=base&&(base.matches('img')?base:base.querySelector('img'));if(!sourceEl||!imageEl)return;var sr=sourceEl.getBoundingClientRect(),ir=imageEl.getBoundingClientRect();var left=sr.left+(sr.width-ir.width)/2,top=sr.top+(sr.height-ir.height)/2;commitRichImageProp(imageKey,'horizontalVal',String(Number(getStaticProps(getCurrentRecords()[imageKey]).horizontalVal||0)+left-ir.left));commitRichImageProp(imageKey,'verticalVal',String(Number(getStaticProps(getCurrentRecords()[imageKey]).verticalVal||0)+top-ir.top));});},35);richPositionTimers.set(key,timer);}
  function richScheduleAutoRefresh(key,delay){
    if(historyPreview||previewBusy||!api.active||richApplyingKeys.has(key))return;
    var links=richLinks(key);if(links.length!==1)return;
    var marker=richMarker(getCurrentRecords()[key]);if(!marker)return;
    var dk=currentPage()+'\u0000'+key,d=richDrafts.get(dk)||{font:marker.font,color:marker.color,skew:marker.skew,rotation:marker.rotation||0};
    d.font=String(d.font||marker.font);d.color=richColor(d.color||marker.color);d.skew=Number(d.skew)||0;d.rotation=Number(d.rotation)||0;
    var signature=richVisualSignature(key,d),imageProps=getStaticProps(getCurrentRecords()[links[0]]),hasImage=!!imageProps.imgUrl;
    if(hasImage&&!richAppliedSignatures.has(key))richAppliedSignatures.set(key,signature);
    if(hasImage&&richAppliedSignatures.get(key)===signature){if(richAutoTimers.has(key)){clearTimeout(richAutoTimers.get(key));richAutoTimers.delete(key);}richScheduledSignatures.delete(key);richPendingKeys.delete(key);richSetStatus(key,'切图已同步');return;}
    if(richAutoTimers.has(key)&&richScheduledSignatures.get(key)===signature)return;
    if(richAutoTimers.has(key))clearTimeout(richAutoTimers.get(key));
    richScheduledSignatures.set(key,signature);richPendingKeys.add(key);richSetStatus(key,'预览中 · 待同步');
    var timer=setTimeout(async function(){richAutoTimers.delete(key);richScheduledSignatures.delete(key);if(!api.active||richApplyingKeys.has(key)||currentPage()==null)return;var freshLinks=richLinks(key);if(freshLinks.length!==1)return;var freshMarker=richMarker(getCurrentRecords()[key]);if(!freshMarker)return;var freshDraft=richDrafts.get(currentPage()+'\u0000'+key)||{font:freshMarker.font,color:freshMarker.color,skew:freshMarker.skew,rotation:freshMarker.rotation||0};freshDraft.font=String(freshDraft.font||freshMarker.font);freshDraft.color=richColor(freshDraft.color||freshMarker.color);freshDraft.skew=Number(freshDraft.skew)||0;freshDraft.rotation=Number(freshDraft.rotation)||0;var pageToken=currentPage(),stamp=JSON.stringify(textData(getCurrentRecords()[key])),draftStamp=JSON.stringify({font:freshDraft.font,color:freshDraft.color,skew:freshDraft.skew,rotation:freshDraft.rotation}),runSignature=richVisualSignature(key,freshDraft);if(runSignature!==signature){richScheduleAutoRefresh(key,180);return;}try{richSetStatus(key,'正在生成切图…');var canvas=await richCanvas(key,freshDraft),blob=await richBlob(canvas);if(pageToken!==currentPage())throw Error('页面已切换');richSetStatus(key,'正在上传 PNG…');var url=await NativeAdapter.uploadFile(new File([blob],richShortName(textData(getCurrentRecords()[key]).textForm.content)+'.png',{type:'image/png'}));if(currentPage()!==pageToken||!textData(getCurrentRecords()[key])||JSON.stringify(textData(getCurrentRecords()[key]))!==stamp||JSON.stringify({font:freshDraft.font,color:freshDraft.color,skew:freshDraft.skew,rotation:freshDraft.rotation})!==draftStamp||richVisualSignature(key,freshDraft)!==runSignature){richScheduleAutoRefresh(key,180);return;}await richApply(key,freshDraft,url,canvas);}catch(e){richSetStatus(key,'同步失败 · 画布保留上一张切图');console.warn('[Groot Design] 关联图片自动刷新失败：',e);}},delay==null?650:delay);
    richAutoTimers.set(key,timer);
  }
  function richSetStatus(key,message){var node=richStatusNodes.get(key);if(!node||!node.isConnected)return;var state='idle',label=String(message||'预览');if(/失败|错误/.test(label)){state='error';label='同步失败';}else if(/已同步/.test(label)){state='success';label='已同步';}else if(/正在生成|正在上传|正在建立/.test(label)){state='busy';label='生成中';}else if(/待同步/.test(label)){state='busy';label='待同步';}else if(/尚未生成/.test(label)){state='idle';label='未生成';}node.textContent=label;node.dataset.state=state;}
  function richRemoveViewportPreview(key){var node=richViewportNodes.get(key),doc=iframe&&iframe.contentDocument;if(node&&node.parentNode)node.parentNode.removeChild(node);if(doc&&doc.body){Array.prototype.forEach.call(doc.querySelectorAll('.gd-rich-viewport-preview'),function(n){if(n.getAttribute('data-gd-rich-source')===String(key))n.remove();});}richViewportNodes.delete(key);}
  function richUpdateViewportPreview(){/* 特殊字体预览仅显示在属性面板，避免与正式 PNG 重叠。 */}
  try{var richFrameDoc=iframe&&iframe.contentDocument;if(richFrameDoc)richFrameDoc.querySelectorAll('.gd-rich-viewport-preview').forEach(function(n){n.remove();});}catch(_){}
  function richBeforeUnload(event){if(!richPendingKeys.size)return;event.preventDefault();event.returnValue='特殊字体切图尚未同步完成，离开可能导致预览状态丢失。';return event.returnValue;}
  window.addEventListener('beforeunload',richBeforeUnload);
  api.cleanupFns.push(function(){window.removeEventListener('beforeunload',richBeforeUnload);if(richViewportRaf)cancelAnimationFrame(richViewportRaf);});
  function richRefreshPreview(key,d,node){if(!node)return;var t=textData(getCurrentRecords()[key]);if(!t)return;var font=richFonts[d.font]||richFonts['1'],family=font&&font.family||'sans-serif',textEl=getGeometryElement(key),textRect=textEl&&textEl.getBoundingClientRect(),configuredWidth=Number(getStaticProps(t).width)||0;node.style.display='block';node.style.boxSizing='border-box';node.style.minHeight='32px';node.style.maxWidth='100%';node.style.width=configuredWidth>0?Math.min(configuredWidth,Math.max(120,(node.parentElement&&node.parentElement.clientWidth||340)-16))+'px':textRect&&textRect.width>0?Math.min(textRect.width,Math.max(120,(node.parentElement&&node.parentElement.clientWidth||340)-16))+'px':'100%';node.style.fontFamily='\"'+family+'\",sans-serif';node.style.fontWeight=font&&font.weight||'400';node.style.fontSize=richLogicalFontSize(key)+'px';node.style.color=d.color||'#000000';node.style.textAlign=t.textForm.textAlign||'left';node.style.lineHeight='1.2';node.style.whiteSpace='pre-wrap';node.style.overflowWrap='anywhere';node.style.wordBreak='break-word';node.style.transformOrigin='center center';node.style.transform='rotate('+(Number(d.rotation)||0)+'deg) skewX('+(Number(d.skew)||0)+'deg)';node.textContent=t.textForm.content||' ';node.title='DOM 实时预览';richEnsureFont(d.font).then(function(loaded){if(!node.isConnected)return;node.style.fontFamily='\"'+loaded.family+'\",sans-serif';node.style.fontWeight=loaded.font.weight||'400';}).catch(function(e){node.title='字体加载失败，当前显示系统回退字体：'+e.message;console.warn('[Groot Design] 特殊字体加载失败',e);});}
  function richRestore(key){var links=richLinks(key),src=textData(getCurrentRecords()[key]),m=richMarker(getCurrentRecords()[key]);if(links.length>1)throw Error('发现多个关联图片，请先清理重复图层');if(!m||!src)throw Error('特殊字体样式标记不存在');writeText(key,'textForm',{color:richNativeColor(m.color)});setRichAlias(key,richBaseName(getCurrentRecords()[key]));richRemoveViewportPreview(key);richPendingKeys.delete(key);if(richAutoTimers.has(key)){clearTimeout(richAutoTimers.get(key));richAutoTimers.delete(key);}if(links.length===1)requestDelete([links[0]]);richDrafts.delete(currentPage()+'\u0000'+key);richAppliedSignatures.delete(key);richScheduledSignatures.delete(key);selectInstance(key);}
  function renderRichText(key,r){
    var t=textData(r),page=currentPage(),links=richLinks(key),m=richMarker(r),dk=page+'\u0000'+key,d=richDrafts.get(dk);
    if(!d){d={font:m?String(m.font):'1',color:m?m.color:richInitialColor(t.textForm.color),skew:m?m.skew:0,rotation:m?m.rotation||0:0};richDrafts.set(dk,d);}
    d.font=String(d.font||'1');if(!richFonts[d.font])d.font='1';if(m){d.color=m.color;d.skew=m.skew;d.rotation=m.rotation||0;}if(d.rotation==null)d.rotation=0;
    ['propsData.static.editorData.textForm.fontSize','propsData.static.editorData.textForm.color','propsData.static.editorData.textForm.textAlign'].forEach(function(path){exposedFields.add(path);});
    var wrap=document.createElement('div');wrap.className='gd-rich-editor';wrap.style.cssText='display:grid;gap:7px;margin:2px 0 10px';inspectorBody.appendChild(wrap);
    var content=document.createElement('textarea');content.value=t.textForm.content;content.placeholder='输入文本内容';content.rows=2;content.style.cssText='width:100%;box-sizing:border-box;resize:vertical;border:1px solid #dce2ea;border-radius:5px;padding:7px;font:12px/1.5 inherit;color:#334155';
    content.addEventListener('input',function(){if(page!==currentPage()||!textData(getCurrentRecords()[key]))return;writeText(key,'textForm',{content:content.value});var ls=richLinks(key);if(toggle.checked||richMarker(getCurrentRecords()[key]))richSetNames(key,ls.length===1?ls[0]:null,d);else richSetPlainTextName(key,content.value);var preview=richPreviewNodes.get(key);if(preview)richRefreshPreview(key,d,preview);if(toggle.checked&&ls.length===1)richScheduleAutoRefresh(key,650);});
    content.dataset.presetPath='propsData.static.editorData.textForm.content';
    content.addEventListener('change',function(){if(!toggle.checked&&!richMarker(getCurrentRecords()[key]))richSetPlainTextName(key,content.value);});wrap.appendChild(content);

    var nativeRow=document.createElement('div');nativeRow.style.cssText='display:grid;grid-template-columns:minmax(0,.72fr) minmax(0,1fr) minmax(0,.9fr);gap:6px;align-items:center';
    function nativeCell(label){var cell=document.createElement('label');cell.style.cssText='display:flex;align-items:center;gap:4px;min-width:0;padding:4px 5px;border:1px solid #dce2ea;border-radius:4px;background:#fff';var small=document.createElement('small');small.textContent=label;small.style.cssText='flex:0 0 auto;color:#778394;font-size:10px';cell.appendChild(small);return cell;}
    var sizeCell=nativeCell('字号'),nativeSize=document.createElement('input');nativeSize.type='number';nativeSize.step='1';nativeSize.min='1';nativeSize.value=String((Number(t.textForm.fontSize)||12)*2);nativeSize.title='字号';nativeSize.style.cssText='width:100%;min-width:0;border:0;outline:0;padding:2px 0;font:12px inherit;color:#334155';
    nativeSize.addEventListener('input',function(){var n=Number(nativeSize.value);if(nativeSize.value===''||!Number.isFinite(n)||n<1)return;var v=n/2;writeText(key,'textForm',{fontSize:v});if(toggle.checked&&links.length===1){updateDraft();}else{var pv=richPreviewNodes.get(key);if(pv)richRefreshPreview(key,d,pv);}});nativeSize.dataset.presetPath='propsData.static.editorData.textForm.fontSize';sizeCell.appendChild(nativeSize);nativeRow.appendChild(sizeCell);
    var nativeColorCell=nativeCell('原色'),nativeColor=document.createElement('input');nativeColor.type='text';nativeColor.value=richColor(t.textForm.color||'#000000FF');nativeColor.title='原生文本颜色';nativeColor.style.cssText='width:100%;min-width:0;border:0;outline:0;padding:2px 0;font:11px inherit;color:#334155';var nativeSwatch=document.createElement('i');nativeSwatch.className='gd-param-swatch';nativeSwatch.style.cssText='width:14px;height:14px;flex:0 0 14px;border:1px solid #dce2ea;border-radius:3px;background:'+nativeColor.value;nativeColorCell.append(nativeColor,nativeSwatch);nativeRow.appendChild(nativeColorCell);
    var nativeColorLocked=!!m||links.length===1;nativeColor.dataset.presetPath='propsData.static.editorData.textForm.color';nativeColor.disabled=nativeColorLocked;nativeColorCell.style.background=nativeColorLocked?'#f1f2f4':'#fff';nativeColor.style.color=nativeColorLocked?'#9aa1aa':'#334155';
    paintAlphaColorSwatch(nativeSwatch,nativeColor.value);var nativePicker=bindAlphaColorPicker(nativeSwatch,nativeColor,nativeColor.value,function(v){if(nativeColor.disabled)return;nativeColor.value=v;writeText(key,'textForm',{color:richNativeColor(v)});paintAlphaColorSwatch(nativeSwatch,v);},nativeColorLocked,'原色',function(v){if(nativeColor.disabled)return;nativeColor.value=v;paintAlphaColorSwatch(nativeSwatch,v);});
    nativeColor.addEventListener('change',function(){if(nativeColor.disabled)return;if(!window.CSS||!CSS.supports('color',nativeColor.value)){nativeColor.value=richColor(textData(getCurrentRecords()[key]).textForm.color||'#000000FF');return;}var v=richColor(nativeColor.value);writeText(key,'textForm',{color:richNativeColor(v)});nativeColor.value=v;paintAlphaColorSwatch(nativeSwatch,v);});
    var alignCell=document.createElement('div'),alignment=document.createElement('div');alignCell.style.cssText='display:flex;align-items:center;min-width:0';alignment.className='gd-text-align-icons';alignment.dataset.presetPath='propsData.static.editorData.textForm.textAlign';
    ['left','center','right'].forEach(function(value){var button=document.createElement('button');button.type='button';button.title={left:'左对齐',center:'居中对齐',right:'右对齐'}[value];button.setAttribute('aria-label',button.title);button.innerHTML=textAlignIcon(value);button.classList.toggle('is-active',(t.textForm.textAlign||'left')===value);button.setAttribute('aria-pressed',String((t.textForm.textAlign||'left')===value));button.onclick=function(){writeText(key,'textForm',{textAlign:value});Array.from(alignment.children).forEach(function(b){var active=b===button;b.classList.toggle('is-active',active);b.setAttribute('aria-pressed',String(active));});if(toggle.checked&&richLinks(key).length===1)updateDraft();};alignment.appendChild(button);});alignCell.appendChild(alignment);nativeRow.appendChild(alignCell);
    var toggle=document.createElement('button');toggle.type='button';toggle.className='gd-rich-pill gd-rich-toggle';toggle.checked=!!m||links.length===1;
    function syncPill(button,label,active){button.textContent=label;button.classList.toggle('is-active',!!active);button.setAttribute('aria-pressed',String(!!active));}
    function syncToggleButton(){syncPill(toggle,'开启特殊字体',toggle.checked);}
    syncToggleButton();wrap.appendChild(nativeRow);
    var renameToggle=document.createElement('button');renameToggle.type='button';renameToggle.className='gd-rich-pill gd-rich-rename';var renameActive=richShouldRename(key,r);syncPill(renameToggle,'同时修改图层名',renameActive);
    var switchRow=document.createElement('div');switchRow.className='gd-rich-switch-row';switchRow.append(renameToggle,toggle);wrap.appendChild(switchRow);
    renameToggle.addEventListener('click',function(){if(page!==currentPage())return;renameActive=!renameActive;richRenameEnabled.set(dk,renameActive);try{localStorage.setItem('gd-text-rename-v1',String(renameActive));}catch(_){}syncPill(renameToggle,'同时修改图层名',renameActive);if(toggle.checked||richMarker(getCurrentRecords()[key]))richSetNames(key,richLinks(key)[0]||null,d);else richSetPlainTextName(key,content.value);});
    var panel=document.createElement('div');panel.style.cssText='display:none;gap:7px;padding:7px 0 2px';panel.className='gd-rich-panel';wrap.appendChild(panel);
    var status=document.createElement('small');status.style.cssText='font-size:10px;color:#8993a1';function setStatus(v){richSetStatus(key,v);}
    function updateDraft(){var ls=richLinks(key);richSetNames(key,ls.length===1?ls[0]:null,d);var preview=richPreviewNodes.get(key);if(preview)richRefreshPreview(key,d,preview);if(toggle.checked&&ls.length===1)richScheduleAutoRefresh(key,350);}
    function labelledInput(label,value,options,onValue){var cell=document.createElement('label');cell.style.cssText='display:flex;align-items:center;gap:5px;min-width:0;padding:4px 6px;border:1px solid #dce2ea;border-radius:4px;background:#fff';var small=document.createElement('small');small.textContent=label;small.style.cssText='flex:0 0 auto;color:#778394;font-size:11px';var input=document.createElement('input');input.type='number';input.step='1';input.value=String(value);input.style.cssText='width:100%;min-width:0;border:0;outline:0;padding:2px 0;font:12px inherit;color:#334155';if(options.min!=null)input.min=String(options.min);if(options.max!=null)input.max=String(options.max);input.addEventListener('input',function(){if(input.value==='')return;var n=Number(input.value);if(!Number.isFinite(n)||options.min!=null&&n<options.min||options.max!=null&&n>options.max)return;onValue(Math.round(n));});cell.append(small,input);return cell;}
    function renderPanel(){panel.style.display=toggle.checked?'grid':'none';if(!toggle.checked){richPreviewNodes.delete(key);return;}panel.replaceChildren();
      var row1=document.createElement('div');row1.style.cssText='display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px;align-items:center';
      var fonts=document.createElement('select');fonts.className='gd-position-select';Object.keys(richFonts).sort(function(a,b){return Number(a)-Number(b);}).forEach(function(k){var o=document.createElement('option');o.value=k;o.textContent=richFonts[k].name;fonts.appendChild(o);});fonts.value=d.font;fonts.onchange=function(){d.font=fonts.value;updateDraft();};row1.appendChild(fonts);
      var colorWrap=document.createElement('div');colorWrap.style.cssText='display:flex;align-items:center;gap:4px;min-width:0';var colorInput=document.createElement('input');colorInput.type='text';colorInput.value=d.color;colorInput.placeholder='#RRGGBBAA';colorInput.setAttribute('aria-label','特殊字体颜色');colorInput.style.cssText='width:100%;min-width:0;box-sizing:border-box;border:1px solid #dce2ea;border-radius:4px;padding:5px;font:12px inherit';var swatch=document.createElement('i');swatch.style.cssText='width:18px;height:18px;flex:0 0 18px;border:1px solid #dce2ea;border-radius:3px;background:'+d.color;var eye=propertyIcon('屏幕取色',false,'<path d="m14 5 5 5M12 7l5 5M4 20l4-1 11-11a2.1 2.1 0 0 0-3-3L5 16z"/>',async function(){try{if(!window.EyeDropper)throw Error('当前浏览器不支持屏幕取色');var result=await new window.EyeDropper().open();d.color=result.sRGBHex.toUpperCase()+'FF';colorInput.value=d.color;paintAlphaColorSwatch(swatch,d.color);updateDraft();}catch(e){if(e.name!=='AbortError')setStatus(e.message);}});eye.title='吸取屏幕颜色';colorWrap.append(colorInput,eye,swatch);paintAlphaColorSwatch(swatch,d.color);bindAlphaColorPicker(swatch,colorInput,d.color,function(v){d.color=v;colorInput.value=v;paintAlphaColorSwatch(swatch,v);updateDraft();},false,'字体颜色',function(v){d.color=v;colorInput.value=v;paintAlphaColorSwatch(swatch,v);var pv=richPreviewNodes.get(key);if(pv)richRefreshPreview(key,d,pv);});row1.appendChild(colorWrap);panel.appendChild(row1);
      colorInput.addEventListener('input',function(){if(window.CSS&&CSS.supports('color',colorInput.value)){d.color=colorInput.value;paintAlphaColorSwatch(swatch,d.color);var preview=richPreviewNodes.get(key);if(preview)richRefreshPreview(key,d,preview);}});colorInput.addEventListener('change',function(){if(window.CSS&&CSS.supports('color',colorInput.value)){d.color=richColor(colorInput.value);colorInput.value=d.color;paintAlphaColorSwatch(swatch,d.color);updateDraft();}else{colorInput.value=d.color;}});
      var metrics=document.createElement('div');metrics.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px';metrics.appendChild(labelledInput('斜切',d.skew,{min:-45,max:45},function(v){d.skew=v;updateDraft();}));metrics.appendChild(labelledInput('旋转',d.rotation,{min:-180,max:180},function(v){d.rotation=v;updateDraft();}));panel.appendChild(metrics);
      var previewBox=document.createElement('div');previewBox.className='gd-rich-preview-box';previewBox.style.cssText='position:relative;min-height:58px;max-height:150px;overflow:auto;padding:9px;background:#f4f6f8;border:1px solid #e3e7ec;border-radius:4px;display:flex;align-items:center;justify-content:center';var preview=document.createElement('div');preview.style.cssText='width:100%;text-align:left;transform-origin:center center';previewBox.appendChild(preview);status.className='gd-rich-status-badge';status.style.cssText='position:absolute;right:6px;top:6px;z-index:2;padding:3px 7px;border:1px solid #dce2ea;border-radius:10px;background:rgba(255,255,255,.94);color:#64748b;font-size:10px;line-height:1.3;box-shadow:0 1px 3px rgba(15,23,42,.08);pointer-events:none';previewBox.appendChild(status);panel.appendChild(previewBox);richPreviewNodes.set(key,preview);richRefreshPreview(key,d,preview);richStatusNodes.set(key,status);
      var actions=document.createElement('div');actions.style.cssText='display:flex;justify-content:flex-end;align-items:center;gap:6px';var exp=propertyButton('导出 PNG',async function(){try{var c=await richCanvas(key,d),blob=await richBlob(c),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=richShortName(textData(getCurrentRecords()[key]).textForm.content)+'.png';a.click();setTimeout(function(){URL.revokeObjectURL(u);},1000);}catch(e){setStatus(e.message);}});exp.className='gd-param-paste gd-rich-export';actions.append(exp);panel.appendChild(actions);
      var linkRow=document.createElement('div');linkRow.style.cssText='display:flex;align-items:center;gap:6px;font-size:11px;color:#667384;padding-top:2px';var linkText=document.createElement('span');linkText.textContent=links.length===1?'绑定图层：'+richShortName(getCurrentRecords()[links[0]].data&&getCurrentRecords()[links[0]].data.aliasName||''):'绑定图层：等待创建';linkRow.appendChild(linkText);panel.appendChild(linkRow);
      var linked=richLinks(key),img=linked.length===1?getStaticProps(getCurrentRecords()[linked[0]]):null;richSetStatus(key,img&&img.imgUrl&&!richPendingKeys.has(key)?'切图已同步':richPendingKeys.has(key)?'预览中 · 待同步':'预览中 · 尚未生成切图');
    }
    toggle.addEventListener('click',async function(){if(page!==currentPage())return;toggle.checked=!toggle.checked;syncToggleButton();if(toggle.checked){try{setStatus('正在建立预览…');var sourceNow=textData(getCurrentRecords()[key]),hadLink=richLinks(key).length===1;d.color=richInitialColor(hadLink?d.color:sourceNow.textForm.color);if(!hadLink&&richColor(sourceNow.textForm.color||'#000000FF').slice(7,9)==='00'){writeText(key,'textForm',{color:'#000000'});nativeColor.value='#000000FF';paintAlphaColorSwatch(nativeSwatch,'#000000FF');}nativeColor.disabled=true;if(nativePicker)nativePicker.disabled=true;nativeSwatch.setAttribute('aria-disabled','true');nativeSwatch.setAttribute('tabindex','-1');nativeColorCell.style.background='#f1f2f4';nativeColor.style.color='#9aa1aa';richPendingKeys.add(key);var createdImageKey=await richEnsurePlaceholder(key,d);if(selectedKey()===createdImageKey)selectInstance(key);richSetStatus(key,'预览中 · 正在生成切图');richScheduleAutoRefresh(key,80);}catch(e){toggle.checked=false;syncToggleButton();nativeColor.disabled=false;if(nativePicker)nativePicker.disabled=false;nativeSwatch.setAttribute('aria-disabled','false');nativeSwatch.setAttribute('tabindex','0');nativeColorCell.style.background='#fff';nativeColor.style.color='#334155';panel.style.display='none';richPendingKeys.delete(key);setStatus('开启失败：'+e.message);alert(e.message);}}else{try{richRestore(key);nativeColor.value=richColor(d.color);paintAlphaColorSwatch(nativeSwatch,d.color);nativeColor.disabled=false;if(nativePicker)nativePicker.disabled=false;nativeSwatch.setAttribute('aria-disabled','false');nativeSwatch.setAttribute('tabindex','0');nativeColorCell.style.background='#fff';nativeColor.style.color='#334155';panel.style.display='none';richPreviewNodes.delete(key);richStatusNodes.delete(key);richAppliedSignatures.delete(key);richScheduledSignatures.delete(key);}catch(e){toggle.checked=true;syncToggleButton();nativeColor.disabled=true;if(nativePicker)nativePicker.disabled=true;nativeSwatch.setAttribute('aria-disabled','true');nativeSwatch.setAttribute('tabindex','-1');setStatus(e.message);}}});
    if(toggle.checked){nativeColor.disabled=true;if(nativePicker)nativePicker.disabled=true;nativeColorCell.style.background='#f1f2f4';nativeColor.style.color='#9aa1aa';renderPanel();var initialLinks=richLinks(key),initialImage=initialLinks.length===1?getStaticProps(getCurrentRecords()[initialLinks[0]]):null;if(initialImage&&initialImage.imgUrl&&!richAppliedSignatures.has(key))richAppliedSignatures.set(key,richVisualSignature(key,d));}
    if(m&&!links.length&&!richRepairAttempted.has(dk)){richRepairAttempted.add(dk);setTimeout(async function(){if(page!==currentPage()||!api.active||!textData(getCurrentRecords()[key])||richLinks(key).length)return;try{richPendingKeys.add(key);richSetStatus(key,'图片缺失 · 正在恢复');var imageKey=await richEnsurePlaceholder(key,d);if(page!==currentPage())return;richSetStatus(key,'正在生成切图…');richScheduleAutoRefresh(key,80);}catch(error){richPendingKeys.delete(key);richSetStatus(key,'恢复失败 · 请检查浮动定位');console.warn('[Groot Design] 特殊字体关联图片恢复失败：',error);}},0);}
  }
  api.registerRichFonts=function(map){Object.keys(map||{}).forEach(function(k){if(/^[1-9][0-9]*$/.test(k)&&map[k]&&map[k].name&&map[k].url)richFonts[k]=Object.assign({},map[k]);});if(api.active)renderInspector();};

  /* Tab 槽位适配器：管理 tabCount、按钮图片引用与 panelFirst...panelTen 槽位顺序。 */
  var TAB_SLOT_SUFFIXES = ['First','Second','Third','Fourth','Five','Six','Seven','Eight','Nine','Ten'];
  var tabSlotExpanded = new Map();
  function tabSlotCount(record) {
    var n = Number(getStaticProps(record).tabCount);
    if (!Number.isFinite(n) || n < 1) n = slotNames(record).filter(function (name) { return /^panel(First|Second|Third|Fourth|Five|Six|Seven|Eight|Nine|Ten)$/.test(name); }).length || 2;
    return Math.max(2, Math.min(TAB_SLOT_SUFFIXES.length, Math.floor(n)));
  }
  function tabSlotName(index) { return 'panel' + TAB_SLOT_SUFFIXES[index]; }
  function tabStaticFields(index) {
    var x=TAB_SLOT_SUFFIXES[index], prefix='tab'+x;
    return {normal:prefix+'Img',selected:prefix+'BgImgSelected',text:prefix+'Text',start:prefix+'StartTime',notStart:prefix+'NotStartText',end:prefix+'EndTime',ended:prefix+'EndedText',tips:'tips'+x,disabled:'isTab'+x+'DisableBfStart'};
  }
  function tabDefaults(index){return {normal:'',selected:'',text:'标签名称'+(index+1),start:'',notStart:'',end:'',ended:'',tips:'请配置标签'+(index+1)+'不可切换提示文案',disabled:false};}
  function cloneTabSlotValue(value) {
    if (Array.isArray(value)) return value.slice();
    if (value && Array.isArray(value.children)) return Object.assign({}, value, {children:value.children.slice()});
    return value == null ? [] : value;
  }
  function tabPrepareRecord(record) {
    var data = Object.assign({}, record.data || {});
    var propsData = Object.assign({}, data.propsData || {});
    var stat = Object.assign({}, propsData.static || {});
    propsData.static = stat;
    data.propsData = propsData;
    record.data = data;
    return stat;
  }
  function tabSetSlot(record, name, value) {
    var slots = recordSlots(record);
    if (!slots) { record.slots = {}; slots = record.slots; }
    var cloned = cloneTabSlotValue(value);
    if (slots instanceof Map) slots.set(name, cloned);
    else slots[name] = cloned;
  }
  function tabDeleteSlot(record, name) {
    var slots = recordSlots(record);
    if (!slots) return;
    if (slots instanceof Map) slots.delete(name);
    else delete slots[name];
  }
  function tabReadEntries(record) {
    var stat=getStaticProps(record),out=[];
    for(var i=0;i<tabSlotCount(record);i++){
      var f=tabStaticFields(i),entry=tabDefaults(i),slot=slotValueFor(record,tabSlotName(i));
      Object.keys(f).forEach(function(k){if(own(stat,f[k]))entry[k]=stat[f[k]];});
      entry.originalIndex=i;entry.suffix=TAB_SLOT_SUFFIXES[i];entry.slot=slot==null?null:cloneTabSlotValue(slot);out.push(entry);
    }return out;
  }
  function tabWriteEntries(record,entries){
    var stat=tabPrepareRecord(record),old=tabSlotCount(record);
    entries.forEach(function(e,i){var f=tabStaticFields(i);Object.keys(f).forEach(function(k){stat[f[k]]=e[k];});if(e.slot==null)tabDeleteSlot(record,tabSlotName(i));else tabSetSlot(record,tabSlotName(i),e.slot);});
    for(var i=entries.length;i<old;i++){var f=tabStaticFields(i),d=tabDefaults(i);Object.keys(f).forEach(function(k){stat[f[k]]=d[k];});tabDeleteSlot(record,tabSlotName(i));}
    stat.tabCount=entries.length;
  }
  function tabCommitStructure(key,records){
    var old=getStaticProps(getCurrentRecords()[key]),next=getStaticProps(records[key]);
    var changes=Object.keys(next).filter(function(k){return !Object.is(old[k],next[k]);});
    /* Use native property mutations before replacing the structure so runtime props and language data are updated. */
    changes.forEach(function(k){NativeAdapter.commitField(key,'propsData.static.'+k,next[k]);});
    var latest=cloneStructure(getCurrentRecords());
    latest[key]=Object.assign({},latest[key],{slots:recordSlots(records[key])||{}});
    Object.keys(latest).forEach(function(k){if(!records[k])delete latest[k];});
    NativeAdapter.replaceRecords(latest);
    selectInstance(key);scheduleRender(70);
  }
  function tabMoveEntry(key,from,to){
    var records=cloneStructure(getCurrentRecords()),r=records[key];if(!r||r.grootKey!=='liveGrootIegTabs')return false;
    var entries=tabReadEntries(r);if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<0||from>=entries.length||to>=entries.length||from===to)return false;
    entries.splice(to,0,entries.splice(from,1)[0]);tabWriteEntries(r,entries);tabCommitStructure(key,records);return true;
  }
  function tabCreateContainer(key,index){
    var setting=findComponentSetting('groot-div'),before=cloneStructure(getCurrentRecords()),r=before[key],name=tabSlotName(index);
    if(!setting||!r||!name)throw Error('未找到原生容器定义或目标槽位');
    if((slotArray(slotValueFor(r,name))||[]).length)throw Error('槽位已有内容');
    var prepared=cloneStructure(before);tabSetSlot(prepared[key],name,[]);NativeAdapter.replaceRecords(prepared);
    try{
      store.commit('viewport/addInstance',{componentSetting:setting,parentInstanceKey:key,indexPosition:0,slotName:name});
      var latest=getCurrentRecords(),added=Object.keys(latest).filter(function(k){return !own(before,k)&&latest[k].grootKey==='groot-div'&&latest[k].parentInstanceKey===key;});
      if(added.length!==1||!(slotArray(slotValueFor(latest[key],name))||[]).includes(added[0]))throw Error('未确认原生容器及槽位引用');
      applyImportedNodeParams(added[0],designPresetEngine.compose({componentKey:'groot-div',creationPolicy:'new',props:{},overrides:{}}));
      NativeAdapter.replaceRecords(cloneStructure(getCurrentRecords()));
      var createdKey=added[0],pageToken=currentPage();
      setTimeout(function(){
        if(pageToken!==currentPage()||!getCurrentRecords()[key])return;
        var current=selectedKey()||api.selectedKey;
        if(current===createdKey||current===key||!current)selectInstance(key);
      },80);
      return createdKey;
    }catch(e){var now=getCurrentRecords();Object.keys(now).filter(function(k){return !own(before,k);}).forEach(function(k){store.commit('viewport/deleteLanguageInstance',k);});NativeAdapter.replaceRecords(before);throw e;}
  }
  function tabAddEntry(key){
    var r=getCurrentRecords()[key];if(!r||r.grootKey!=='liveGrootIegTabs')return false;
    var count=tabSlotCount(r);if(count>=10)return false;
    var original=Object.assign({},getStaticProps(r)),f=tabStaticFields(count),d=tabDefaults(count),changed=[];
    try{
      Object.keys(f).forEach(function(k){if(!own(original,f[k])){NativeAdapter.commitField(key,'propsData.static.'+f[k],d[k]);changed.push(f[k]);}});
      NativeAdapter.commitField(key,'propsData.static.tabCount',count+1);
      tabCreateContainer(key,count);tabSlotExpanded.set(currentPage()+'\u0000'+key+'\u0000'+TAB_SLOT_SUFFIXES[count],true);scheduleRender(70);return true;
    }catch(e){NativeAdapter.commitField(key,'propsData.static.tabCount',count);console.error('[Groot Design] 新增 Tab 失败',e);window.alert('新增 Tab 失败：'+e.message);selectInstance(key);return false;}
  }
  function tabRemoveEntry(key,index){
    var records=cloneStructure(getCurrentRecords()),r=records[key];if(!r||r.grootKey!=='liveGrootIegTabs')return false;
    var entries=tabReadEntries(r);if(entries.length<=2||index<0||index>=entries.length)return false;
    var roots=slotArray(entries[index].slot)||[],all=subtreeKeys(roots,records);
    if(all.length>roots.length&&!window.confirm('删除此 Tab 及其容器内的 '+(all.length-roots.length)+' 个子图层？'))return false;
    entries.splice(index,1);tabWriteEntries(r,entries);all.forEach(function(k){delete records[k];store.commit('viewport/deleteLanguageInstance',k);});tabCommitStructure(key,records);return true;
  }
  async function tabUploadIcon(key, field, file, button, input) {
    if (!file || !/^image\//i.test(file.type || '') && !/\.(?:svg|pag)$/i.test(file.name || '')) { window.alert('请选择图片文件。'); return; }
    var oldText = button.textContent;
    button.disabled = true;
    button.textContent = '…';
    var pageToken=currentPage(),uploadProject=activeProjectKey(),uploadIdentity=imageFieldIdentity(key);
    try {
      var url = await NativeAdapter.uploadFile(file);
      if (!api.active||uploadProject!==activeProjectKey()||uploadIdentity!==imageFieldIdentity(key)||pageToken!==currentPage()||!getCurrentRecords()[key]) throw Error('页面或 Tab 组件已切换');
      input.value=url;
      NativeAdapter.commitField(key, 'propsData.static.' + field, url);
      scheduleRender(70);
    } catch (error) {
      console.error('[Groot Design] Tab 图标上传失败', error);
      window.alert('图标上传失败：' + error.message);
    } finally {
      button.disabled = false;
      button.textContent = oldText;
    }
  }
  function renderTabIconRow(key, field, label, value) {
    var row=document.createElement('div');row.className='gd-tab-icon-row';
    var name=document.createElement('span');name.textContent=label;
    var input=document.createElement('input');input.type='text';input.className='gd-file-url';input.dataset.presetPath='propsData.static.'+field;input.value=value||'';input.placeholder='图片链接';input.setAttribute('aria-label',label);
    input.addEventListener('change',function(){NativeAdapter.commitField(key,'propsData.static.'+field,input.value.trim());scheduleRender(35);});
    bindImageUrlPreview(input,true);
    var fileInput=document.createElement('input');fileInput.type='file';fileInput.accept='image/*,.svg,.pag';fileInput.className='gd-file-hidden';
    var button=makeFileAddButton(fileInput);
    fileInput.addEventListener('change',function(){var file=fileInput.files&&fileInput.files[0];if(file)tabUploadIcon(key,field,file,button,input);fileInput.value='';});
    var placeholder=bindFileImageTools(input,button,key,function(file){tabUploadIcon(key,field,file,button,input);},function(url){input.value=url;NativeAdapter.commitField(key,'propsData.static.'+field,url);scheduleRender(35);});
    row.append(name,input,button,placeholder,fileInput);return row;
  }
  function renderTabSlotEditor(key, record) {
    var count = tabSlotCount(record), entries = tabReadEntries(record);
    appendInspectorHeading('Tab 槽位');
    var wrap = document.createElement('div');
    wrap.className = 'gd-tab-slot-editor';
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:6px;margin:2px 0 12px';
    var toolbar = document.createElement('div');
    toolbar.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px';
    var hint = document.createElement('small');
    var currentTabRecords=getCurrentRecords();var createdCount=entries.filter(function(entry){return (slotArray(entry.slot)||[]).some(function(childKey){return currentTabRecords[childKey]&&currentTabRecords[childKey].grootKey==='groot-div';});}).length;
    hint.textContent = '可拖拽排序，已创建槽位：'+createdCount+' / 10';
    hint.style.cssText = 'font-size:10px;color:#8a94a3;line-height:26px';
    var add = propertyButton('添加', function () { tabAddEntry(key); });
    add.className = 'gd-param-paste';add.style.cssText='width:auto;padding:3px 10px;flex:none';add.title='添加 Tab 和容器';
    add.disabled = count >= TAB_SLOT_SUFFIXES.length;
    toolbar.append(hint, add);
    wrap.appendChild(toolbar);
    entries.forEach(function (entry, index) {
      var fields = tabStaticFields(index), openKey = currentPage() + '\u0000' + key + '\u0000' + entry.suffix;
      var block = document.createElement('div');
      block.style.cssText = 'border:1px solid #e1e6ed;border-radius:5px;background:#fff;overflow:hidden';
      var header = document.createElement('div');
      header.style.cssText = 'display:flex;align-items:center;gap:7px;padding:8px 9px;min-height:34px;background:#f8f9fb';
      header.draggable=true;header.style.cursor='grab';header.style.position='relative';
      var dragType='application/x-groot-tab-index';
      function clearLine(){header.style.boxShadow='';}
      header.addEventListener('dragstart',function(e){e.dataTransfer.setData(dragType,String(index));e.dataTransfer.effectAllowed='move';block.style.opacity='.55';});
      header.addEventListener('dragend',function(){block.style.opacity='1';wrap.querySelectorAll('[draggable="true"]').forEach(function(h){h.style.boxShadow='';});});
      function after(e){var r=header.getBoundingClientRect();return e.clientY>=r.top+r.height/2;}
      header.addEventListener('dragover',function(e){if(!Array.from(e.dataTransfer.types||[]).includes(dragType))return;e.preventDefault();e.stopPropagation();header.style.boxShadow=after(e)?'inset 0 -2px #3985e8':'inset 0 2px #3985e8';});
      header.addEventListener('dragleave',function(e){if(!header.contains(e.relatedTarget))clearLine();});
      header.addEventListener('drop',function(e){var raw=e.dataTransfer.getData(dragType);if(raw==='')return;e.preventDefault();e.stopPropagation();clearLine();var from=Number(raw),to=index+(after(e)?1:0);if(from<to)to--;if(Number.isInteger(from)&&from!==to)tabMoveEntry(key,from,to);});
      var children=slotArray(entry.slot)||[],child=getCurrentRecords()[children[0]];
      var title=document.createElement('strong');title.textContent=child?layerName(child,children[0]):entry.text||('标签 '+(index+1));title.style.cssText='flex:1;min-width:0;font-size:12px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
      var collapse=propertyButton(tabSlotExpanded.get(openKey)?'▾':'▸',function(){tabSlotExpanded.set(openKey,!tabSlotExpanded.get(openKey));renderInspector();});collapse.style.cssText='border:0;background:transparent;padding:0 2px;cursor:pointer;color:#566273';
      title.addEventListener('click',function(){collapse.click();});
      var remove=propertyButton('×',function(){tabRemoveEntry(key,index);},count<=2);remove.title='删除 Tab';remove.style.cssText='border:0;background:transparent;font-size:17px;color:#667384;padding:0 3px;cursor:pointer';
      header.append(collapse,title);
      if(!children.length){
        var createInline=propertyButton('创建容器',function(){try{tabCreateContainer(key,index);tabSlotExpanded.set(openKey,true);scheduleRender(70);}catch(e){window.alert(e.message);}});
        createInline.className='gd-param-paste';createInline.style.cssText='width:auto;flex:none;padding:3px 7px;font-size:10px';createInline.title='为此 Tab 创建内容容器';
        header.appendChild(createInline);
      }
      header.appendChild(remove);
      block.appendChild(header);
      if (tabSlotExpanded.get(openKey)) {
        var body = document.createElement('div');
        body.style.cssText = 'padding:7px 9px 9px;border-top:1px solid #edf0f3';
        var textLabel = document.createElement('label');
        textLabel.style.cssText = 'display:flex;align-items:center;gap:8px;margin-bottom:5px;font-size:11px;color:#667384';
        var textName = document.createElement('span'); textName.textContent = '按钮名称'; textName.style.flex = '0 0 58px';
        var textInput = document.createElement('input'); textInput.type = 'text'; textInput.value = entry.text;
        textInput.dataset.presetPath='propsData.static.'+fields.text;
        textInput.placeholder = 'Tab 名称';
        textInput.style.cssText = 'flex:1;min-width:0;box-sizing:border-box;border:1px solid #dce2ea;border-radius:4px;padding:5px 7px;font:12px inherit;color:#344054';
        textInput.addEventListener('change', function () {
          NativeAdapter.commitField(key, 'propsData.static.' + fields.text, textInput.value);
          if(!child)title.textContent = textInput.value || ('Tab ' + (index + 1));
        });
        textLabel.append(textName, textInput);
        body.appendChild(textLabel);
        body.appendChild(renderTabIconRow(key, fields.selected, '选中图标', entry.selected));
        body.appendChild(renderTabIconRow(key, fields.normal, '未选中图标', entry.normal));
        block.appendChild(body);
      }
      wrap.appendChild(block);
    });
    inspectorBody.appendChild(wrap);
  }


  /* 互娱轮播槽位：只展示槽位行，不展开内部组件树。 */
  function carouselSlotCount(record) {
    var n=Number(getStaticProps(record).sliderCount);
    if(!Number.isFinite(n)||n<1)n=slotNames(record).filter(function(x){return /^panel\d+$/.test(x);}).length||2;
    return Math.max(1,Math.min(20,Math.floor(n)));
  }
  function carouselSlotName(index){return 'panel'+(index+1);}
  function carouselPrepareSlots(record){
    if(!record.slots)record.slots={};
    return record.slots;
  }
  function carouselSetSlot(record,name,value){
    var slots=carouselPrepareSlots(record);
    if(slots instanceof Map)slots.set(name,Array.isArray(value)?value.slice():value);
    else slots[name]=Array.isArray(value)?value.slice():value;
  }
  function carouselDeleteSlot(record,name){
    var slots=recordSlots(record);if(!slots)return;
    if(slots instanceof Map)slots.delete(name);else delete slots[name];
  }
  function carouselCommit(key,records){
    var old=getStaticProps(getCurrentRecords()[key]),next=getStaticProps(records[key]);
    Object.keys(next).forEach(function(k){if(!Object.is(old[k],next[k]))NativeAdapter.commitField(key,'propsData.static.'+k,next[k]);});
    var latest=cloneStructure(getCurrentRecords());
    latest[key]=Object.assign({},latest[key],{slots:recordSlots(records[key])||{}});
    Object.keys(latest).forEach(function(k){if(!records[k])delete latest[k];});
    NativeAdapter.replaceRecords(latest);selectInstance(key);scheduleRender(70);
  }
  function carouselCreateContainer(key,index){
    var setting=findComponentSetting('groot-div'),before=cloneStructure(getCurrentRecords()),record=before[key],name=carouselSlotName(index);
    if(!setting||!record)throw Error('未找到原生容器定义或轮播组件');
    if((slotArray(slotValueFor(record,name))||[]).length)throw Error('该轮播槽位已有内容');
    carouselSetSlot(record,name,[]);
    NativeAdapter.replaceRecords(before);
    try{
      store.commit('viewport/addInstance',{componentSetting:setting,parentInstanceKey:key,indexPosition:0,slotName:name});
      var latest=getCurrentRecords(),added=Object.keys(latest).filter(function(k){return !own(before,k)&&latest[k].grootKey==='groot-div'&&latest[k].parentInstanceKey===key;});
      if(added.length!==1||!(slotArray(slotValueFor(latest[key],name))||[]).includes(added[0]))throw Error('未确认轮播容器及槽位引用');
      applyImportedNodeParams(added[0],designPresetEngine.compose({componentKey:'groot-div',creationPolicy:'new',props:{},overrides:{}}));
      NativeAdapter.replaceRecords(cloneStructure(getCurrentRecords()));selectInstance(key);return added[0];
    }catch(e){
      var now=getCurrentRecords();Object.keys(now).filter(function(k){return !own(before,k);}).forEach(function(k){store.commit('viewport/deleteLanguageInstance',k);});
      NativeAdapter.replaceRecords(before);throw e;
    }
  }
  function carouselAddSlot(key){
    var records=cloneStructure(getCurrentRecords()),r=records[key];if(!r||r.grootKey!=='commonGrootIegNewCarousel')return;
    var count=carouselSlotCount(r);if(count>=20){window.alert('轮播面板最多支持 20 个');return;}
    var name=carouselSlotName(count);carouselSetSlot(r,name,[]);
    var stat=Object.assign({},getStaticProps(r));stat.sliderCount=count+1;
    r.data=Object.assign({},r.data,{propsData:Object.assign({},r.data.propsData,{static:stat})});
    carouselCommit(key,records);
    try{carouselCreateContainer(key,count);}catch(e){console.error('[Groot Design] 新增轮播面板失败',e);window.alert('新增轮播面板失败：'+e.message);}
  }
  function carouselMoveSlot(key,from,to){
    var records=cloneStructure(getCurrentRecords()),r=records[key];if(!r)return;
    var count=carouselSlotCount(r);if(from<0||to<0||from>=count||to>=count||from===to)return;
    var values=[];for(var i=0;i<count;i++)values.push(slotArray(slotValueFor(r,carouselSlotName(i)))||[]);
    values.splice(to,0,values.splice(from,1)[0]);
    for(var j=0;j<count;j++)carouselSetSlot(r,carouselSlotName(j),values[j]);
    carouselCommit(key,records);
  }
  function carouselRemoveSlot(key,index){
    var records=cloneStructure(getCurrentRecords()),r=records[key];if(!r)return;
    var count=carouselSlotCount(r);if(count<=1||index<0||index>=count)return;
    var roots=slotArray(slotValueFor(r,carouselSlotName(index)))||[],all=subtreeKeys(roots,records);
    if(all.length&&!window.confirm('删除此轮播面板及其内部 '+all.length+' 个图层？'))return;
    all.forEach(function(k){delete records[k];store.commit('viewport/deleteLanguageInstance',k);});
    for(var i=index;i<count-1;i++)carouselSetSlot(r,carouselSlotName(i),slotArray(slotValueFor(r,carouselSlotName(i+1)))||[]);
    carouselDeleteSlot(r,carouselSlotName(count-1));
    var stat=Object.assign({},getStaticProps(r));stat.sliderCount=count-1;
    r.data=Object.assign({},r.data,{propsData:Object.assign({},r.data.propsData,{static:stat})});
    carouselCommit(key,records);
  }
  function renderCarouselSlotEditor(key,record){
    var count=carouselSlotCount(record),wrap=document.createElement('div');
    appendInspectorHeading('轮播槽位');
    wrap.style.cssText='display:flex;flex-direction:column;gap:5px;margin:2px 0 12px';
    var toolbar=document.createElement('div');toolbar.style.cssText='display:flex;justify-content:flex-end;margin-bottom:2px';
    var add=propertyButton('添加面板',function(){carouselAddSlot(key);});
    add.className='gd-param-paste';add.style.cssText='width:auto;padding:3px 10px;flex:none';
    toolbar.appendChild(add);wrap.appendChild(toolbar);
    for(var i=0;i<count;i++){
      (function(index){
        var name=carouselSlotName(index),children=slotArray(slotValueFor(record,name))||[];
        var row=document.createElement('div');row.style.cssText='display:flex;align-items:center;gap:7px;padding:7px 9px;border:1px solid #e1e6ed;border-radius:5px;background:#fff;min-height:32px';
        var title=document.createElement('span');title.textContent='面板 '+(index+1);title.style.cssText='flex:1;min-width:0;font-size:12px;font-weight:600';
        var countText=document.createElement('small');countText.textContent=children.length?'已配置':'空';countText.style.cssText='font-size:10px;color:#98a2b3';
        var up=propertyButton('↑',function(){carouselMoveSlot(key,index,index-1);},index===0);up.title='上移';
        var down=propertyButton('↓',function(){carouselMoveSlot(key,index,index+1);},index===count-1);down.title='下移';
        var remove=propertyButton('×',function(){carouselRemoveSlot(key,index);},count<=1);remove.title='删除面板';
        [up,down,remove].forEach(function(b){b.style.cssText='width:25px;min-width:25px;padding:2px;border:0;background:transparent;color:#667384'});
        row.append(title,countText,up,down,remove);
        row.addEventListener('click',function(e){
          if(e.target===up||e.target===down||e.target===remove)return;
          if(children.length)selectInstance(children[0]);
          else {try{carouselCreateContainer(key,index);scheduleRender(70);}catch(err){window.alert(err.message);}}
        });
        row.title=children.length?'点击定位到面板内容':'点击为此面板创建容器';
        wrap.appendChild(row);
      })(i);
    }
    inspectorBody.appendChild(wrap);
  }

  function renderInspector() {
    inspectorBody.classList.remove('gd-rich-image-readonly');
    var selected = getSelectedRecord();
    var selectedLinkedSource=selected?richSourceKey(selected.key):null,selectedLinkedImage=!!selectedLinkedSource;
    var previousScroll=inspectorBody.scrollTop;
    var focus=document.activeElement;if(selected&&multiKeys.size<=1&&focus&&inspectorBody.contains(focus)&&focus.matches('input,textarea,select')&&propertyContext===currentPage()+'\u0000'+selected.key+'\u0000'+selected.record.grootKey)return;
    if(designPresetPopover&&(!selected||multiKeys.size>1||historyPreview||previewBusy||designPresetPopover.key!==selected.key||designPresetPopover.type!==selected.record.grootKey||designPresetPopover.page!==currentPage()))closeDesignPresetPopover();
    exposedFields.clear();
    inspectorBody.innerHTML = '';
    if (!selected) {
      propertyContext='';propertySelection.clear();
      var empty = document.createElement('div');
      empty.className = 'gd-empty';
      empty.textContent = '选择一个图层，查看组件信息。';
      inspectorBody.appendChild(empty);
      return;
    }

    if(multiKeys.size>1){propertyContext='';propertySelection.clear();renderPositionBindingControls();renderPropertyPasteControls();inspectorBody.scrollTop=previousScroll;return;}
    renderPositionBindingControls();
    var record = selected.record;
    var title = document.createElement('div');
    title.className = 'gd-selected-title';
    title.textContent = (selectedLinkedImage?'↔ ':'')+layerName(record, selected.key);
    inspectorBody.appendChild(title);

    var meta = document.createElement('div');
    meta.className = 'gd-selected-meta';
    meta.textContent = componentDisplayName(record);
    inspectorBody.appendChild(meta);
    if(designPresetEngine.supports(record.grootKey)&&!selectedLinkedImage)renderDesignPresetControls(meta,selected);

    appendInspectorHeading('基础属性');
    if(textData(record))renderTextPosition(selected.key,record);else addPositionControl(selected.key,record);
    addGeometryControl(selected.key);
    addLayoutReadout(selected.key,record);
    renderExtraLayout(selected.key,record,!!textData(record)||selectedLinkedImage);
    if(textData(record)){appendInspectorHeading('文本属性');renderRichText(selected.key,record);}
    if(record.grootKey==='liveGrootIegTabs')renderTabSlotEditor(selected.key,record);
    if(record.grootKey==='commonGrootIegNewCarousel')renderCarouselSlotEditor(selected.key,record);
    renderPropertyFields(selected);
    if(selectedLinkedImage){inspectorBody.classList.add('gd-rich-image-readonly');inspectorBody.querySelectorAll('input,select,textarea,button').forEach(function(control){control.disabled=true;});}
    if(propertyShowAll||propertyFilters.has('其他')){addPropertyGroup('布局与样式', record.data && record.data.styles);addPropertyGroup('其他参数', record.data && record.data.propsData && record.data.propsData.dynamic);}

    inspectorBody.scrollTop=previousScroll;
  }

  function selectInstance(key) {
    if(historyPreview||previewBusy)return;
    if(!api.revealingTabClick)cancelSelectionReveal();
    var records = getCurrentRecords();
    if (!key || !records[key]) {
      console.warn('[Groot Design] 组件不存在于当前页面：', key);
      return;
    }
    api.hoveredKey = null;
    try {
      localSelectionClear=null;multiKeys=new Set([key]);
      store.commit('viewport/setCurrentEditInstanceKey', key);
      api.selectedKey = key;
      renderLayers();
      renderInspector();
     
      scheduleLayerTreeCenter(key);updateHighlight();
      scheduleSelectionCenter(key);
    } catch (error) {
      console.error('[Groot Design] 组件选中失败：', key, error);
    }
  }

  function getInstanceElement(entry) {
    if (!entry) return null;
    var candidates = [
      entry.nodeType === 1 ? entry : null,
      entry.$el,
      entry.el,
      entry.vm && entry.vm.$el,
      entry.instance && entry.instance.$el,
      entry.componentInstance && entry.componentInstance.$el
    ];
    for (var i = 0; i < candidates.length; i++) {
      if (candidates[i] && candidates[i].nodeType === 1) return candidates[i];
    }
    return null;
  }

  function getElementForKey(key) {
    var entries = getVueInstanceEntries();
    for (var i = 0; i < entries.length; i++) {
      if (String(entries[i][0]) === String(key)) {
        var instanceElement = getInstanceElement(entries[i][1]);
        if (instanceElement && instanceElement.isConnected && instanceElement.ownerDocument === iframe.contentDocument) return instanceElement;
      }
    }
    try {
      var frameDoc = iframe.contentDocument;
      if (frameDoc) {
        var selector = '[data-instance-key="' + cssEscape(key) + '"],[data-groot-instance-key="' + cssEscape(key) + '"],[instance-key="' + cssEscape(key) + '"],#' + cssEscape(key);
        var found = frameDoc.querySelector(selector);
        if (found) return found;
      }
    } catch (_) {}
    return null;
  }

  function getStaticProps(record) {
    return record && record.data && record.data.propsData && record.data.propsData.static || {};
  }

  function getEditableFloatInfo(key) {
    var linkedSource=richSourceKey(key);if(linkedSource)key=linkedSource;
    var record = getCurrentRecords()[key];
    if (!record) return null;
    var t=textData(record);if(t){var p=t.positionForm;if(!/^(absolute|fixed)$/.test(p.positionType))return null;return {record:record,stat:{position:p.positionType,horizontal:/right/.test(p.position)?'right':'left',vertical:/bottom/.test(p.position)?'bottom':'top',horizontalVal:p.horizontal,verticalVal:p.vertical,width:getStaticProps(record).width},kind:'text',widthKey:'width',canScale:false};}
    var stat = Object.assign({}, getStaticProps(record));
    var setting = componentSettingsCache.get(record.grootKey); 
    if(setting && Array.isArray(setting.editors)) setting.editors.forEach(function(editor){ var field=String(editor.field||''); if(field.indexOf('propsData.static.')===0){var prop=field.slice(17); if(stat[prop] == null && editor.default != null) stat[prop]=editor.default;} });
    var isAbsolute = /^(absolute|fixed)$/i.test(String(stat.position || ''));
    var kind = record.grootKey === 'liveGrootLiveImage' ? 'image' :
      record.grootKey === 'liveGrootCommonButtonTask' ? 'button' :
      record.grootKey === 'vodGrootCommonPagPlayer' ? 'pag' : 'generic';

    /* 通用布局组件可能把浮动定位保存在 styles / propsData.static.layout，
       而不是 propsData.static.position。两种数据结构都必须进入定界框编辑链路。 */
    if (!isAbsolute && layoutCapability(record)) {
      var layout = layoutObject(record);
      if (/^(absolute|fixed)$/i.test(String(layout.position || ''))) {
        var layoutWidth = pxNumber(layout.width);
        var layoutHeight = pxNumber(layout.height);
        return {
          record: record,
          stat: {
            position: layout.position,
            horizontal: 'left',
            vertical: 'top',
            horizontalVal: pxNumber(layout.left) == null ? 0 : pxNumber(layout.left),
            verticalVal: pxNumber(layout.top) == null ? 0 : pxNumber(layout.top),
            width: layoutWidth == null ? 0 : layoutWidth,
            height: layoutHeight == null ? 0 : layoutHeight
          },
          kind: 'layout',
          widthKey: 'width',
          heightKey: 'height',
          canScale: layoutWidth != null && layoutHeight != null && layoutWidth > 0 && layoutHeight > 0
        };
      }
    }
    if (!isAbsolute) return null;
    if(stat.horizontalVal == null) stat.horizontalVal='0'; if(stat.verticalVal == null) stat.verticalVal='0';
    if(kind==='image' && stat.scalePercent == null) stat.scalePercent=100;
    if (kind === 'image' && !Number.isFinite(parseFloat(stat.scalePercent))) return {record:record,stat:stat,kind:kind,canScale:false};
    var wk = kind === 'pag' ? 'pagWidth' : 'width';
    var hk = kind === 'pag' ? 'pagHeight' : 'height';
    if(kind!=='image' && (!(parseFloat(stat[wk]) > 0) || !(parseFloat(stat[hk]) > 0))) return {record:record,stat:stat,kind:kind,widthKey:wk,heightKey:hk,canScale:false};
    return { record:record, stat:stat, kind:kind, widthKey:wk, heightKey:hk };
  }

  /** 只在已匹配实例内部寻找实际绘制节点，不使用原生 Guide。 */
  function getGeometryElement(key) {
    var linkedSource=richSourceKey(key);if(linkedSource)key=linkedSource;
    var base = getElementForKey(key), info = getEditableFloatInfo(key);
    if (!base) return null;
    if (!info) { var br=base.getBoundingClientRect(); if(br.width&&br.height)return base; return Array.from(base.children).find(function(n){var r=n.getBoundingClientRect();return r.width>0&&r.height>0;})||base; }
    if(info.kind==='text'){
      var positionedText=[base].concat($$('*',base)).filter(function(e){
        var r=e.getBoundingClientRect(),cs=e.ownerDocument.defaultView.getComputedStyle(e);
        return r.width>0&&r.height>0&&cs.position===info.stat.position;
      });
      /* 深层文本组件内部可能有多个 span；定界框取实际定位盒，不取第一个字形/文本片段。 */
      if(positionedText.length){
        positionedText.sort(function(a,b){
          var ar=a.getBoundingClientRect(),br=b.getBoundingClientRect();
          return (br.width*br.height)-(ar.width*ar.height);
        });
        return positionedText[0];
      }
      return base;
    }
    if(info.kind==='button'){var exact=base.querySelector('.live-button')||base.querySelector('.button-container');if(exact)return exact;}
    var selector = info.kind === 'image' ? 'img' : info.kind === 'pag' ? 'canvas,video' : info.kind === 'button' ? '.live-button,.button-container,button,[role="button"],a' : '*';
    var candidates = (base.matches(selector) ? [base] : []).concat($$(selector,base));
    var visible = candidates.filter(function(el){var r=el.getBoundingClientRect();return r.width>0&&r.height>0;});
    if(info.kind==='generic') return base;
    if(info.kind==='image' && info.stat.imgUrl) {
      var match=visible.find(function(el){return el.getAttribute('src')===info.stat.imgUrl||el.src===info.stat.imgUrl;}); if(match)return match;
    }
    if(visible.length) return visible.sort(function(a,b){var ar=a.getBoundingClientRect(),br=b.getBoundingClientRect();return br.width*br.height-ar.width*ar.height;})[0];
    var positioned=[base].concat($$('*',base)).filter(function(el){var cs=el.ownerDocument.defaultView.getComputedStyle(el),r=el.getBoundingClientRect();return cs.position===info.stat.position&&r.width>0&&r.height>0;});
    return positioned[0] || null;
  }
  function frameScale() {
    var frameRect = iframe.getBoundingClientRect();
    return { x: frameRect.width / Math.max(1, iframe.offsetWidth || iframe.clientWidth || frameRect.width), y: frameRect.height / Math.max(1, iframe.offsetHeight || iframe.clientHeight || frameRect.height) };
  }

  function getGeometryRect(key, el, info) {
    if (!el || !el.isConnected) return null;
    if (!info || info.kind !== 'button') return el.getBoundingClientRect();

    /* 按钮定界框使用实例布局盒，避开按钮自身的跳动 transform。 */
    var base = getElementForKey(key);
    var target = base && base.isConnected && base.offsetWidth > 0 && base.offsetHeight > 0 ? base : el;
    var parent = target.offsetParent;
    if (parent && parent.isConnected && parent.offsetWidth > 0 && parent.offsetHeight > 0) {
      var parentRect = parent.getBoundingClientRect();
      var sx = parentRect.width / Math.max(1, parent.offsetWidth);
      var sy = parentRect.height / Math.max(1, parent.offsetHeight);
      var left = parentRect.left + (parent.clientLeft + target.offsetLeft - parent.scrollLeft) * sx;
      var top = parentRect.top + (parent.clientTop + target.offsetTop - parent.scrollTop) * sy;
      var width = target.offsetWidth * sx;
      var height = target.offsetHeight * sy;
      if (width > 0 && height > 0) {
        return {left:left, top:top, right:left+width, bottom:top+height, width:width, height:height};
      }
    }

    /* fixed 定位或无 offsetParent 时，临时屏蔽实例自身的变换后测量布局盒。 */
    var style = target.style;
    var names = ['transform','translate','rotate','scale'];
    var saved = names.map(function (name) {
      return {name:name, value:style.getPropertyValue(name), priority:style.getPropertyPriority(name)};
    });
    try {
      names.forEach(function (name) { style.setProperty(name, 'none', 'important'); });
      var rect = target.getBoundingClientRect();
      return {left:rect.left, top:rect.top, right:rect.right, bottom:rect.bottom, width:rect.width, height:rect.height};
    } finally {
      saved.forEach(function (item) {
        if (item.value) style.setProperty(item.name, item.value, item.priority);
        else style.removeProperty(item.name);
      });
    }
  }

  function updateBBoxFromElement(el, stableRect) {
    if (!el || !el.isConnected) { ui.highlight.style.display = 'none'; return; }
    try {
      var rect = stableRect || el.getBoundingClientRect();
      var frameRect = iframe.getBoundingClientRect();
      var scale = frameScale();
      var inFrame = el.ownerDocument !== document;
      var left = inFrame ? frameRect.left + (iframe.clientLeft + rect.left) * scale.x : rect.left;
      var top = inFrame ? frameRect.top + (iframe.clientTop + rect.top) * scale.y : rect.top;
      var width = rect.width * (inFrame ? scale.x : 1);
      var height = rect.height * (inFrame ? scale.y : 1);
      var hostRect=center.getBoundingClientRect(), hx=hostRect.width/Math.max(1,center.offsetWidth), hy=hostRect.height/Math.max(1,center.offsetHeight);
      left=(left-hostRect.left)/hx-center.clientLeft+center.scrollLeft; top=(top-hostRect.top)/hy-center.clientTop+center.scrollTop; width/=hx; height/=hy;
      ui.highlight.style.left = left + 'px';
      ui.highlight.style.top = top + 'px';
      ui.highlight.style.width = Math.max(2, width) + 'px';
      ui.highlight.style.height = Math.max(2, height) + 'px';
    } catch (_) { ui.highlight.style.display = 'none'; }
  }

  /** 原生属性写入；每帧合并，保留原值类型，取消拖动时回滚。 */
  function commitBBoxProp(key, field, value) {
    var linkedSource=richSourceKey(key);if(linkedSource)key=linkedSource;
    var t=textData(getCurrentRecords()[key]);if(t&&(field==='horizontalVal'||field==='verticalVal')){var patch={};patch[field==='horizontalVal'?'horizontal':'vertical']=value;writeText(key,'positionForm',patch);return;}
    var payload = {instanceKey:key, key:'propsData.static.' + field, value:value};
    store.commit('viewport/updateLanguageSettingData', payload);
    store.commit('viewport/setInstanceProps', payload);
  }

  function resizeFactor(mode,rect,dx,dy) {
    var w=Math.max(1,rect.width),h=Math.max(1,rect.height);
    return Math.max(.05,mode==='x'?1+dx/w:mode==='y'?1+dy/h:1+(dx*w+dy*h)/(w*w+h*h));
  }
  /* 定界框统一使用原生坐标；左/上边调整与 right/bottom 锚点都保持对边位置。 */
  function planBBoxValues(info,stat,rect,mode,dx,dy){
    var movement=/^move(?:-[xy])?$/.test(mode),values={},layout=info.kind==='layout';
    var xField=layout?'left':'horizontalVal',yField=layout?'top':'verticalVal';
    var x=Number(stat[xField]),y=Number(stat[yField]),right=/^(right|marginRight)$/i.test(stat.horizontal),bottom=stat.vertical==='bottom';
    if(movement){
      if(mode==='move-x')dy=0;if(mode==='move-y')dx=0;
      values[xField]=x+(layout||!right?dx:-dx);values[yField]=y+(layout||!bottom?dy:-dy);
      return values;
    }
    var edge=mode==='x'?'right':mode==='y'?'bottom':mode;
    var rw=Math.max(.001,rect.width),rh=Math.max(.001,rect.height);
    var targetW=rw,targetH=rh,shiftX=0,shiftY=0;
    if(edge==='left')targetW=Math.max(2,rw-dx);
    else if(edge==='right')targetW=Math.max(2,rw+dx);
    else if(edge==='top')targetH=Math.max(2,rh-dy);
    else if(edge==='bottom')targetH=Math.max(2,rh+dy);
    else{var scaleFactor=resizeFactor('scale',rect,dx,dy);targetW=Math.max(2,rw*scaleFactor);targetH=Math.max(2,rh*scaleFactor);}
    if(info.kind==='image'){
      var factor=edge==='left'||edge==='right'?targetW/rw:edge==='top'||edge==='bottom'?targetH/rh:targetW/rw;
      values.scalePercent=Math.min(100,Math.max(1,Number(stat.scalePercent)*factor));
      factor=values.scalePercent/Math.max(.001,Number(stat.scalePercent));targetW=rw*factor;targetH=rh*factor;
    }else{
      var wk=layout?'width':info.widthKey,hk=layout?'height':info.heightKey;
      if(edge!=='top'&&edge!=='bottom')values[wk]=Math.max(2,Number(stat[wk])*targetW/rw);
      if(info.kind!=='text'&&edge!=='left'&&edge!=='right')values[hk]=Math.max(2,Number(stat[hk])*targetH/rh);
    }
    if(edge==='left')shiftX=rw-targetW;
    if(edge==='top')shiftY=rh-targetH;
    values[xField]=x+(layout||!right?shiftX:-(shiftX+targetW-rw));
    values[yField]=y+(layout||!bottom?shiftY:-(shiftY+targetH-rh));
    return values;
  }
  function beginBBoxDrag(event, mode, key, element) {
    if(historyPreview||previewBusy||!api.active||api.bboxDrag||!element||event.button!==0)return;
    var info=getEditableFloatInfo(key),movement=/^move(?:-[xy])?$/.test(mode);
    var horizontal=['left','right','x'].includes(mode);
    if(!info||(!movement&&info.canScale===false&&!(info.kind==='text'&&horizontal)))return;
    var rect=getGeometryRect(key,element,info),scale=frameScale();if(!rect)return;
    var page=currentPage(),project=activeProjectKey(),identity=imageFieldIdentity(key),stat=Object.assign({},info.stat),layout=info.kind==='layout';
    var xField=layout?'left':'horizontalVal',yField=layout?'top':'verticalVal';
    if(layout){
      var source=layoutObject(info.record);
      ['left','top','width','height'].forEach(function(field){stat[field]=pxNumber(source[field]);});
    }
    var sample=planBBoxValues(info,stat,rect,mode,0,0),fields=Object.keys(sample);
    if(fields.some(function(field){return stat[field]==null||!Number.isFinite(Number(stat[field]))||!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(String(stat[field]).trim());})){
      console.warn('[Groot Design] 定界框目标含非数值原生参数，未改写。');return;
    }
    event.preventDefault();event.stopPropagation();
    var startX=event.clientX,startY=event.clientY,pending=null,raf=0,changed=false,last={},capture=event.currentTarget;
    if(capture&&capture.dataset)capture.dataset.gdMoved='0';
    try{capture.setPointerCapture(event.pointerId);}catch(_){}
    api.bboxDrag={key:key};
    function valid(){return api.active&&currentPage()===page&&activeProjectKey()===project&&imageFieldIdentity(key)===identity&&!!getCurrentRecords()[key];}
    function flush(){
      raf=0;if(!pending||!valid())return;
      var values=pending;pending=null;
      fields.forEach(function(field){
        if(values[field]===undefined)return;
        var number=field==='scalePercent'?Math.round(values[field]*10000)/10000:snapNumber(values[field]);
        var value=typeof stat[field]==='string'?String(number):number;
        if(last[field]===value||!changed&&value===stat[field])return;
        if(layout){var patch={};patch[field]=pxValue(number);commitLayoutPatch(key,patch);}
        else commitBBoxProp(key,field,value);
        last[field]=value;changed=true;
      });
      requestAnimationFrame(function(){if(valid())updateHighlight();});
    }
    function onMove(e){
      if(e.pointerId!==event.pointerId)return;
      if(!valid()){finish(true);return;}
      if(capture&&capture.dataset&&(Math.abs(e.clientX-startX)>3||Math.abs(e.clientY-startY)>3))capture.dataset.gdMoved='1';
      pending=planBBoxValues(info,stat,rect,mode,(e.clientX-startX)/Math.max(.001,scale.x),(e.clientY-startY)/Math.max(.001,scale.y));
      if(!raf)raf=requestAnimationFrame(flush);
    }
    function finish(cancel){
      try{if(capture.hasPointerCapture(event.pointerId))capture.releasePointerCapture(event.pointerId);}catch(_){}
      window.removeEventListener('pointermove',onMove,true);window.removeEventListener('pointerup',onEnd,true);window.removeEventListener('pointercancel',onEnd,true);
      if(raf)cancelAnimationFrame(raf);raf=0;
      try{
        if(cancel){pending=null;if(changed&&valid())fields.forEach(function(field){
          if(layout){var patch={};patch[field]=pxValue(Number(stat[field]));commitLayoutPatch(key,patch);}
          else commitBBoxProp(key,field,stat[field]);
        });}else flush();
      }finally{api.bboxDrag=null;if(api.active)scheduleRender(35);}
    }
    function onEnd(e){if(e.pointerId===event.pointerId)finish(e.type==='pointercancel');}
    api.bboxDrag.cancel=function(){finish(true);};
    window.addEventListener('pointermove',onMove,true);window.addEventListener('pointerup',onEnd,true);window.addEventListener('pointercancel',onEnd,true);
  }
  function nudgeBBox(key,dx,dy,event){
    if(historyPreview||previewBusy||!api.active)return;
    var info=getEditableFloatInfo(key);if(!info)return;
    var step=(event.shiftKey?10:1)/canvasPrefs.density,stat=info.stat;
    if(info.kind==='layout')commitLayoutPatch(key,{left:pxValue(Number(stat.horizontalVal)+dx*step),top:pxValue(Number(stat.verticalVal)+dy*step)});
    else{
      if(dx&&Number.isFinite(Number(stat.horizontalVal))){var x=Number(stat.horizontalVal)+dx*step*(/^(right|marginRight)$/i.test(stat.horizontal)?-1:1);commitBBoxProp(key,'horizontalVal',typeof stat.horizontalVal==='string'?String(x):x);}
      if(dy&&Number.isFinite(Number(stat.verticalVal))){var y=Number(stat.verticalVal)+dy*step*(stat.vertical==='bottom'?-1:1);commitBBoxProp(key,'verticalVal',typeof stat.verticalVal==='string'?String(y):y);}
    }
    scheduleRender(35);
  }

  /* 浮动元素画布点选：使用浏览器真实命中栈识别点击位置最上层的实例，不裁剪元素几何框。 */
  function topmostFloatingInstanceAtPoint(frameDoc, elementMap, x, y) {
    if (!frameDoc || typeof frameDoc.elementsFromPoint !== 'function') return null;
    var stack = frameDoc.elementsFromPoint(x, y) || [];
    if (!stack.length) return null;
    var hit = stack[0];
    for (var current = hit; current && current !== frameDoc.documentElement; current = current.parentElement) {
      if (!elementMap.has(current)) continue;
      var key = elementMap.get(current);
      var info = getEditableFloatInfo(key);
      if (!info) continue;
      var geometry = getGeometryElement(key);
      if (!geometry || !geometry.isConnected) continue;
      var rect = getGeometryRect(key, geometry, info);
      if (!rect || !(rect.width > 0 && rect.height > 0)) continue;
      var doc = geometry.ownerDocument;
      var win = doc && doc.defaultView;
      var styleVisible = true;
      for (var ancestor = geometry; ancestor && ancestor.nodeType === 1; ancestor = ancestor.parentElement) {
        var computed = win.getComputedStyle(ancestor);
        if (computed.display === 'none' || computed.visibility === 'hidden' || computed.visibility === 'collapse' || parseFloat(computed.opacity || '1') <= 0.01 || computed.contentVisibility === 'hidden') {
          styleVisible = false;
          break;
        }
      }
      if (!styleVisible) continue;
      if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) return key;
    }
    return null;
  }

  function isActuallyVisibleWithinFrame(el) {
    if (!el || !el.isConnected || !el.getBoundingClientRect) return false;
    var doc=el.ownerDocument,win=doc&&doc.defaultView,rect=el.getBoundingClientRect();
    if(!win||!(rect.width>0&&rect.height>0))return false;
    var left=rect.left,top=rect.top,right=rect.right,bottom=rect.bottom;
    for(var node=el;node&&node.nodeType===1;node=node.parentElement){
      var cs=win.getComputedStyle(node);
      if(cs.display==='none'||cs.visibility==='hidden'||cs.visibility==='collapse'||cs.contentVisibility==='hidden'||Number(cs.opacity)<=0.01)return false;
      if(node!==el){
        var ox=cs.overflowX||cs.overflow,oy=cs.overflowY||cs.overflow;
        if(/^(hidden|clip|auto|scroll)$/.test(ox)||/^(hidden|clip|auto|scroll)$/.test(oy)){
          var cr=node.getBoundingClientRect();
          var cl=cr.left+node.clientLeft,ct=cr.top+node.clientTop;
          var cw=Number(node.clientWidth)||0,ch=Number(node.clientHeight)||0;
          /* Groot 的过渡包装层有时 clientWidth/clientHeight 暂时为 0；
             这种节点不能作为裁切边界，否则会把所有深层定界框一起隐藏。 */
          if(cw>0&&/^(hidden|clip|auto|scroll)$/.test(ox)){left=Math.max(left,cl);right=Math.min(right,cl+cw);}
          if(ch>0&&/^(hidden|clip|auto|scroll)$/.test(oy)){top=Math.max(top,ct);bottom=Math.min(bottom,ct+ch);}
          if(right-left<=0||bottom-top<=0)return false;
        }
      }
    }
    var viewWidth=Number(doc.documentElement.clientWidth)||Number(iframe.clientWidth)||0;
    var viewHeight=Number(doc.documentElement.clientHeight)||Number(iframe.clientHeight)||0;
    return right>0&&left<viewWidth&&bottom>0&&top<viewHeight;
  }
  function updateHighlight() {
    if(historyPreview||previewBusy){ui.highlight.style.display='none';api.highlightReady=false;return;}
    if (!api.active) return;
    var key = selectedKey() || api.selectedKey;
    var el = key && multiKeys.size <= 1 && !api.draggedLayer && getGeometryElement(key);
    if (!el || !el.isConnected || !isActuallyVisibleWithinFrame(el)) {ui.highlight.style.display='none';api.highlightReady=false;return;}
    var info=getEditableFloatInfo(key);
    var rect=getGeometryRect(key,el,info);
    if (!rect || !(rect.width>0 && rect.height>0)) {ui.highlight.style.display='none';api.highlightReady=false;return;}
    syncGeometryInputs(richSourceKey(key)||key,rect,info);
    updateBBoxFromElement(el,rect);
    $('.gd-selection-label',ui.highlight).textContent=layerName(getCurrentRecords()[key]||{},key)+' · '+displayNumber(rect.width)+' × '+displayNumber(rect.height);
    ui.highlight.dataset.mode='selected';
    ui.highlight.classList.toggle('is-editable',!!info);
    ui.highlight.classList.toggle('is-move-only',!!info && info.canScale===false);ui.highlight.classList.toggle('is-text-width',!!info&&info.kind==='text');
    ui.highlight.style.display='block';api.highlightReady=true;
    var frameRect=iframe.getBoundingClientRect(), box=ui.highlight.getBoundingClientRect();
    if(box.right<=frameRect.left||box.left>=frameRect.right||box.bottom<=frameRect.top||box.top>=frameRect.bottom){ui.highlight.style.display='none';return;}
    var cuts=[frameRect.top-box.top,box.right-frameRect.right,box.bottom-frameRect.bottom,frameRect.left-box.left];
    ui.highlight.style.clipPath=cuts.some(function(v){return v>0;})?'inset('+cuts.map(function(v){return Math.max(-30,v)+'px';}).join(' ')+')':'none';
    var moveHandle=$('.gd-bbox-move',ui.highlight), scaleHandle=$('.gd-bbox-scale',ui.highlight);
    if(!moveHandle.dataset.bound){moveHandle.dataset.bound='1';moveHandle.addEventListener('pointerdown',function(e){var k=selectedKey()||api.selectedKey;beginBBoxDrag(e,'move',k,getGeometryElement(k));});}
    $$('.gd-bbox-edge,.gd-bbox-arrow',ui.highlight).forEach(function(handle){
      if(handle.dataset.bound)return;handle.dataset.bound='1';
      handle.addEventListener('pointerdown',function(event){var key=selectedKey()||api.selectedKey;beginBBoxDrag(event,handle.dataset.mode,key,getGeometryElement(key));});
      if(handle.classList.contains('gd-bbox-arrow'))handle.addEventListener('click',function(event){
        event.preventDefault();event.stopPropagation();
        if(handle.dataset.gdMoved==='1'){handle.dataset.gdMoved='0';return;}
        nudgeBBox(selectedKey()||api.selectedKey,Number(handle.dataset.dx),Number(handle.dataset.dy),event);
      });
    });
    if(!scaleHandle.dataset.bound){scaleHandle.dataset.bound='1';scaleHandle.addEventListener('pointerdown',function(e){var k=selectedKey()||api.selectedKey;beginBBoxDrag(e,'scale',k,getGeometryElement(k));});}
  }

  function buildFrameElementMap() {
    var map = new WeakMap();
    getVueInstanceEntries().forEach(function (entry) {
      var el = getInstanceElement(entry[1]);
      if (el && el.nodeType === 1) map.set(el, String(entry[0]));
    });
    return map;
  }

  function detachFrameEvents() {
    if (api.frameDocument && api.frameClickHandler) {
      try { api.frameDocument.removeEventListener('click', api.frameClickHandler, true); } catch (_) {}
      try { api.frameDocument.removeEventListener('pointerdown', api.framePointerHandler, true); } catch (_) {}
      try { api.frameDocument.removeEventListener('scroll', api.frameScrollHandler, true); } catch (_) {}
      try {api.frameDocument.removeEventListener('keydown',api.frameKeyHandler,true);api.frameDocument.removeEventListener('keyup',api.frameKeyHandler,true);api.frameDocument.defaultView.removeEventListener('blur',clearKeyboardNudge,true);api.frameDocument.removeEventListener('dragover',api.frameDragOver,true);api.frameDocument.removeEventListener('drop',api.frameDrop,true);}catch(_){}

    }
    if(api.frameDocument && api.frameScrollHandler) try{api.frameDocument.defaultView.removeEventListener('scroll',api.frameScrollHandler,true);}catch(_){}
    if(api.frameStyle){api.frameStyle.remove();api.frameStyle=null;}
    api.frameDocument = null;
    api.frameClickHandler = null;
    api.framePointerHandler = null;
    api.frameScrollHandler = null;
  }

  function attachFrameEvents() {
    if (!api.active) return;
    try {
      var frameDoc = iframe.contentDocument;
      if (!frameDoc || !frameDoc.documentElement) return;
      if (api.frameDocument === frameDoc) return;
      detachFrameEvents();
      api.frameStyle=frameDoc.createElement('style'); api.frameStyle.textContent='.guide{visibility:hidden!important;opacity:0!important;pointer-events:none!important}'; (frameDoc.head||frameDoc.documentElement).appendChild(api.frameStyle);

      /* 画布事件只观察并更新选中状态；不取消事件、不阻断冒泡，让原生组件和弹窗继续完成自己的交互。 */
      function isInteractiveFrameSurface(target) {
        if (!target || !target.closest) return false;
        return !!target.closest('input,textarea,select,button,a,[role="button"],[role="menuitem"],[role="option"],[role="checkbox"],[role="radio"],[role="combobox"],[contenteditable="true"]');
      }

      var clickHandler = function (event) {
        if(historyPreview||previewBusy||api.revealingTabClick)return;
        var target = event.target;
        if (isInteractiveFrameSurface(target)) return;
        var elementMap = buildFrameElementMap();
        var topFloatKey=topmostFloatingInstanceAtPoint(frameDoc,elementMap,event.clientX,event.clientY);
        if(topFloatKey){
          if(String(selectedKey()||api.selectedKey)!==String(topFloatKey)){
            closeDrawer();
            selectInstance(topFloatKey);
          }
          return;
        }
        while (target && target !== frameDoc.documentElement) {
          if (elementMap.has(target)) {
            var key = elementMap.get(target);
            if(key===pageRootKey(getCurrentRecords())){clearSelectionWithoutScroll(event,frameDoc,event.target);return;}
            if (!getEditableFloatInfo(key)) {
              closeDrawer();
              if (String(selectedKey() || api.selectedKey) !== String(key)) selectInstance(key);
              return;
            }
            if (String(selectedKey() || api.selectedKey) === String(key)) return;
            closeDrawer();
            selectInstance(key);
            return;
          }
          target = target.parentElement;
        }
        clearSelectionWithoutScroll(event, frameDoc, event.target);
      };
      var pointerHandler = function (event) {
        if(historyPreview||previewBusy)return;
        if(event.isTrusted!==false)cancelSelectionReveal();
        if (api.drawerOpen && !ui.drawer.contains(event.target)) closeDrawer();
      };

      var frameKeyHandler=function(event){layerKeyCapture(event);};
      var frameDragOver=function(event){
        if(!api.active||historyPreview||previewBusy||!api.draggedComponent)return;
        event.preventDefault();event.stopImmediatePropagation();if(event.dataTransfer)event.dataTransfer.dropEffect='copy';
      };
      var frameDrop=function(event){
        if(!api.active||historyPreview||previewBusy||!api.draggedComponent)return;
        event.preventDefault();event.stopImmediatePropagation();
        var componentKey=api.draggedComponent,point=captureCreationPoint(event),rollbackParent=null;
        try{
          var dest=canvasDropDestination(event);if(!dest)throw Error('落点没有可用的原生容器槽位。');
          point.parentKey=dest.parentKey;point.slotName=dest.slotName;
          /* 先锁定接收父级，再走原生创建；不让创建过程读取旧的选中容器或页面根级。 */
          rollbackParent=prepareCanvasDropParent(componentKey,dest);
          store.commit('viewport/setCurrentEditInstanceKey',dest.parentKey);api.selectedKey=dest.parentKey;
          var result=api.insertLayerTree({roots:['drop'],nodes:[{id:'drop',componentKey:componentKey,parentId:null,creationPolicy:'new',props:{},overrides:{}}]},{targetKey:dest.parentKey,position:'inside',slotName:dest.slotName});
          var key=result.roots[0];publishLayers(getCurrentRecords(),result.roots);
          closeDrawer();api.draggedComponent=null;
          placeCreatedAtPoint(key,point).catch(function(error){console.warn('[Groot Design] 拖放坐标更新失败',error);});
        }catch(error){if(rollbackParent)rollbackParent();console.error('[Groot Design] 画布新建失败',error);window.alert('创建失败：'+error.message);}
      };
      frameDoc.addEventListener('keydown',frameKeyHandler,true);frameDoc.addEventListener('keyup',frameKeyHandler,true);frameDoc.defaultView.addEventListener('blur',clearKeyboardNudge,true);
      frameDoc.addEventListener('dragover',frameDragOver,true);
      frameDoc.addEventListener('drop',frameDrop,true);
      api.frameKeyHandler=frameKeyHandler;api.frameDragOver=frameDragOver;api.frameDrop=frameDrop;
      frameDoc.addEventListener('click', clickHandler, true);
      var scrollHandler = function () { if (api.active) requestAnimationFrame(function () { updateHighlight(); }); };
      frameDoc.addEventListener('pointerdown', pointerHandler, true);
      frameDoc.addEventListener('scroll', scrollHandler, true);
      frameDoc.defaultView.addEventListener('scroll',scrollHandler,true);
      api.frameDocument = frameDoc;
      api.frameClickHandler = clickHandler;
      api.framePointerHandler = pointerHandler;
      api.frameScrollHandler = scrollHandler;
    } catch (error) {
      console.warn('[Groot Design] 当前 iframe 不允许脚本访问，暂时保留原生画布选中逻辑。');
    }
  }

  function renderAll() {
    renderPages();
    renderLayers();
    renderInspector();
    updateHighlight();
   
    attachFrameEvents();
  }

  function scheduleRender(delay) {
    if (api.renderTimer) clearTimeout(api.renderTimer);
    api.renderTimer = setTimeout(function () {
      api.renderTimer = null;
      if (api.active && !api.draggedLayer && !api.draggedComponent && !api.bboxDrag && !renameInput && !deleteDialog && !inspectorBody.contains(document.activeElement)) renderAll();
    }, delay || 35);
  }

  function openDrawer() {
    api.drawerOpen = true;
    ui.drawer.classList.add('is-open');
    componentSearch.focus();
  }

  function closeDrawer() {
    api.drawerOpen = false;
    ui.drawer.classList.remove('is-open');
  }

  function toggleDrawer() {
    closeImageTools();
    if (api.drawerOpen) closeDrawer();
    else openDrawer();
  }

  function installGridDeselect(){
    var start=null,ignoreUntil=0;
    function down(event){if(event.button===0)start={x:event.clientX,y:event.clientY};}
    function up(event){if(start&&(Math.abs(event.clientX-start.x)>4||Math.abs(event.clientY-start.y)>4))ignoreUntil=Date.now()+250;start=null;}
    function click(event){
      if(!api.active||historyPreview||previewBusy||event.defaultPrevented||event.button!==0||Date.now()<ignoreUntil||api.bboxDrag||api.draggedLayer||api.draggedComponent)return;
      var target=event.target;if(target&&target.closest&&target.closest('.gd-canvas-device,.gd-canvas-tools,.gd-canvas-navigator,#gd-component-drawer,#gd-selection-highlight,#gd-workbench-left,#gd-workbench-right,button,input,select,textarea,a,[role="button"]'))return;
      clearSelectionWithoutScroll(event,null,target);
    }
    center.addEventListener('pointerdown',down,true);center.addEventListener('pointerup',up,true);center.addEventListener('pointercancel',up,true);center.addEventListener('click',click);
    api.cleanupFns.push(function(){center.removeEventListener('pointerdown',down,true);center.removeEventListener('pointerup',up,true);center.removeEventListener('pointercancel',up,true);center.removeEventListener('click',click);});
  }

  function onDocumentPointerDown(event) {
    if(event.isTrusted!==false&&selectionRevealSession)cancelSelectionReveal();
    if (!api.active || !api.drawerOpen) return;
    if (ui.drawer.contains(event.target) || (categoryPopover && categoryPopover.contains(event.target))) return;
    closeDrawer();
  }

  function startPageResize(event) {
    event.preventDefault();
    var startY = event.clientY;
    var startHeight = pageSection.getBoundingClientRect().height;
    function move(moveEvent) {
      var max = Math.max(76, ui.left.clientHeight - 90);
      api.pageHeight = Math.max(76, Math.min(260, max, startHeight + moveEvent.clientY - startY));
      pageSection.style.height = api.pageHeight + 'px';
    }
    function up() {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
    }
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
  }

  var widthHandle=document.createElement('div');widthHandle.id='gd-left-width-handle';widthHandle.title='拖动调整左侧栏宽度';leftHost.appendChild(widthHandle);
  var leftWidth=309;try{leftWidth=Number(localStorage.getItem('gd-left-width'))||309;}catch(_){}
  function setLeftWidth(v){leftWidth=Math.max(200,Math.min(600,v,Math.max(200,root.clientWidth-480)));leftHost.style.setProperty('--gd-left-width',leftWidth+'px');leftHost.parentElement.style.setProperty('--gd-left-width',leftWidth+'px');measureLayerContent();updateLayerNameWidth();if(api.applyCanvas)api.applyCanvas();}
  widthHandle.addEventListener('pointerdown',function(e){if(!api.active||e.button!==0)return;e.preventDefault();var x=e.clientX,w=leftWidth;try{widthHandle.setPointerCapture(e.pointerId);}catch(_){}
    function move(ev){if(ev.pointerId===e.pointerId)setLeftWidth(w+ev.clientX-x);}
    function end(ev){if(ev.pointerId!==e.pointerId)return;widthHandle.removeEventListener('pointermove',move);widthHandle.removeEventListener('pointerup',end);widthHandle.removeEventListener('pointercancel',end);try{localStorage.setItem('gd-left-width',String(leftWidth));}catch(_){} }
    widthHandle.addEventListener('pointermove',move);widthHandle.addEventListener('pointerup',end);widthHandle.addEventListener('pointercancel',end);
  });
  api.cleanupFns.push(function(){widthHandle.remove();});
  function ensureLeftPanelVisible() {
    var hostStyle = getComputedStyle(leftHost);
    var hostRect = leftHost.getBoundingClientRect();
    var hostParent = leftHost.parentElement;
    if (hostParent && getComputedStyle(hostParent).display === 'none') {
      hostParent.style.display = 'flex';
    }
    if (hostStyle.display === 'none') leftHost.style.display = 'block';
    if (hostStyle.visibility === 'hidden') leftHost.style.visibility = 'visible';
    if (hostRect.width < 120) {
      leftHost.style.width = '309px';
      leftHost.style.minWidth = '309px';
      leftHost.style.flex = '0 0 309px';
    }
    ui.left.style.display = 'flex';
    pageSection.style.display = 'flex';
    var layerSection = $('.gd-layer-section', ui.left);
    if (layerSection) layerSection.style.display = 'flex';
  }

  function enter() {
    if(api.active || api.entering) return;
    if(mainTool.classList.contains('mainTool--expanded')) {
      var collapse=$('.property-column > button.layout-toggle',mainTool);
      if(!collapse){console.warn('[Groot Design] 无法收起独立属性面板');return;}
      api.entering=true; api.restoreExpanded=true; collapse.click();
      var attempts=0;
      function waitLayout(){
        if(!api.entering)return;
        if(!mainTool.classList.contains('mainTool--expanded')){api.entering=false;activateDesign();}
        else if(++attempts<60) api.layoutTimer=setTimeout(waitLayout,25);
        else {api.entering=false;api.restoreExpanded=false;console.warn('[Groot Design] 原生属性布局未完成切换');}
      }
      api.layoutTimer=setTimeout(waitLayout,0);return;
    }
    api.restoreExpanded=false;activateDesign();
  }
  function activateDesign() {
    nativeToggle=$('.mainTool > button.layout-toggle',mainTool);
    nativeProperty=$('.property-column',mainTool); nativeStructure=$('.structure-shell',mainTool);
    api.rightAtEnter={main:saveAttr(mainTool),property:saveAttr(nativeProperty),structure:saveAttr(nativeStructure),toggle:saveAttr(nativeToggle)};
    api.active = true;
    api.hoveredKey = null;

    /** 只接管显示，不切换原生展开状态。 */
    api.leftHostStyleAtEnter = saveAttr(leftHost);
    api.leftParentStyleAtEnter = saveAttr(leftHost.parentElement);
    document.body.classList.add('gd-design-active');
    ensureLeftPanelVisible();
    setLeftWidth(leftWidth);

    leftHost.style.position = 'relative';
    leftHost.style.height = '100%';
    leftHost.style.minHeight = '0';
    leftHost.style.overflow = 'hidden';
    leftNative.style.visibility = 'hidden';
    leftNative.style.pointerEvents = 'none';
    leftNative.style.position = 'absolute';
    leftNative.style.inset = '0';

    mainTool.style.position = 'relative';
    nativeProperty.style.display = 'none';
    nativeStructure.style.display = 'none';

    if (resizeHandle) {
      resizeHandle.style.zIndex = '100';
      resizeHandle.style.pointerEvents = 'auto';
    }

    center.style.position = 'relative';
    ui.left.style.display = 'flex';
    ui.right.style.display = 'flex';
    if(historyPanel)renderHistoryPanel();
    ui.drawer.style.display = 'block';
    modeButton.classList.add('is-active');
    modeButton.textContent = '退出设计模式';

    placeModeButton();
    if(api.applyCanvas)api.applyCanvas();
    ui.right.style.bottom = '0';
    ui.right.style.top = '0';
    pageSection.style.height = api.pageHeight + 'px';
    buildComponentDrawer();
    renderAll();
    attachFrameEvents();
    if (guide) { guide.style.pointerEvents = 'none'; }
    function highlightTick(){if(!api.active)return;updateHighlight();api.highlightPoll=requestAnimationFrame(highlightTick);}
    api.highlightPoll=requestAnimationFrame(highlightTick);

    api.unsubscribe = store.subscribe(function (mutation) {
      if (!api.active) return;
      var type = mutation && mutation.type || '';
      if(type==='viewport/setCurrentEditInstanceKey'&&selectionRevealSession&&!api.revealingTabClick){var reveal=selectionRevealSession,nativeKey=nativeSelectedKey();if(nativeKey!==reveal.key&&(!nativeKey||reveal.ancestors.has(nativeKey))&&restoreRevealTarget(reveal))return;}
      if(type==='viewport/setCurrentEditInstanceKey'&&localSelectionClear&&!historyPreview&&!previewBusy&&!replacementInProgress&&!restoreInProgress){
        if(nativeSelectionRestoring)return;
        var nativeKey=nativeSelectedKey(),clear=localSelectionClear;
        if(clear.page!==currentPage()||clear.project!==activeProjectKey())localSelectionClear=null;
        else if(!nativeKey&&clear.nativeKey&&getCurrentRecords()[clear.nativeKey]){
          nativeSelectionRestoring=true;try{store.commit('viewport/setCurrentEditInstanceKey',clear.nativeKey);}finally{nativeSelectionRestoring=false;}
          return;
        }else localSelectionClear=null;
      }

      if(historyPreview||previewBusy||replacementInProgress){scheduleRender(55);return;}
      if(type==='viewport/setInstanceProps'&&mutation.payload)syncPositionBindingMutation(String(mutation.payload.instanceKey||''),String(mutation.payload.key||''));
      if(type==='viewport/setInstanceSetting'||type==='viewport/setState')refreshPositionBindings(true);
      if((type==='viewport/updateLanguageSettingData'||type==='viewport/setInstanceProps')&&mutation.payload&&mutation.payload.instanceKey){var changedKey=String(mutation.payload.instanceKey),path=String(mutation.payload.key||'');var textVisualChange=path==='propsData.static.editorData.textForm'||/^propsData\.static\.editorData\.textForm\.(?:content|fontSize|textAlign|color)$/.test(path)||/^propsData\.static\.(?:width|height)$/.test(path);var textPositionChange=/^propsData\.static\.editorData\.positionForm(?:\.|$)/.test(path);if(textData(getCurrentRecords()[changedKey])&&richMarker(getCurrentRecords()[changedKey])&&!richApplyingKeys.has(changedKey)&&richLinks(changedKey).length===1&&(textVisualChange||textPositionChange)){var markerImage=richLinks(changedKey)[0],markerData=richMarker(getCurrentRecords()[changedKey]),draft=richDrafts.get(currentPage()+'\u0000'+changedKey)||{font:markerData.font,color:markerData.color,skew:markerData.skew,rotation:markerData.rotation||0};var activePreview=richPreviewNodes.get(changedKey);if(activePreview&&textVisualChange)richRefreshPreview(changedKey,draft,activePreview);if(path==='propsData.static.editorData.textForm'||/propsData\.static\.editorData\.textForm\.content/.test(path))richSetNames(changedKey,markerImage,draft);if(textPositionChange)richSyncImagePosition(changedKey);else if(textVisualChange)richScheduleAutoRefresh(changedKey,650);}}
      if(type==='viewport/setCurrentEditInstanceKey'){var k=selectedKey();if(k&&!multiKeys.has(k))multiKeys=new Set([k]);else if(!k)multiKeys.clear();paintSelection();/* Selection changes must not rebuild layer DOM: doing so destroys the dblclick target and hover state between clicks. */renderInspector();updateHighlight();if(k&&!api.revealingTabClick){scheduleLayerTreeCenter(k);scheduleSelectionCenter(k);}return;}
      if (/viewport\/(setState|setCurrentEditInstanceKey|setInstanceProps|setInstanceSetting|addInstance|removeInstance|setVueInstances|pasteInstanceTree|changeInstanceOrder|resetPage|initPages|renamePage|renameLanguagePage|deletePage|deleteLanguagePage)/.test(type)) {
        scheduleRender(55);
       
      }
    });

    document.addEventListener('pointerdown', onDocumentPointerDown, true);
    iframe.addEventListener('load', attachFrameEvents);
    window.addEventListener('resize', updateHighlight);
    window.addEventListener('scroll', updateHighlight, true);
  }

  function exit() {
    if (!api.active) return;
    if(historyPreview||previewBusy)throw Error('请先退出历史版本预览，再退出或升级工作台。');
    closeHistoryPanel();closeDesignPresetPopover();closeImageTools();clearKeyboardNudge();
    richAutoTimers.forEach(function(t){clearTimeout(t);});richAutoTimers.clear();richScheduledSignatures.clear();richAppliedSignatures.clear();richPositionTimers.forEach(function(t){clearTimeout(t);});richPositionTimers.clear();
    if (api.bboxDrag && api.bboxDrag.cancel) api.bboxDrag.cancel();
    if(renameInput)renameInput.gdFinish(false);renameCommitKey=null;closeDeleteDialog();multiKeys.clear();selectionAnchor=null;ui.left.classList.remove('is-multi','is-dragging','is-renaming');
    api.active = false;localSelectionClear=null;selectionRevealToken++;
    cancelAnimationFrame(api.highlightPoll); api.highlightPoll = null;
    document.body.classList.remove('gd-design-active');
    restoreAttr(nativeToggle, api.rightAtEnter.toggle);
    api.hoveredKey = null;
    closeDrawer();
    detachFrameEvents();

    ui.left.style.display = 'none';
    ui.right.style.display = 'none';
    ui.drawer.style.display = 'none';
    ui.highlight.style.display = 'none';

    restoreAttr(leftHost, api.leftHostStyleAtEnter);
    restoreAttr(leftHost.parentElement, api.leftParentStyleAtEnter);

    restoreAttr(leftNative, original.leftNativeStyle);
    restoreAttr(mainTool, api.rightAtEnter.main);
    restoreAttr(nativeProperty, api.rightAtEnter.property);
    restoreAttr(nativeStructure, api.rightAtEnter.structure);
    restoreAttr(guide, original.guideStyle);
    restoreAttr(resizeHandle, original.resizeStyle);
    if (typeof api.unsubscribe === 'function') {
      api.unsubscribe();
      api.unsubscribe = null;
    }

    modeButton.classList.remove('is-active');
    modeButton.textContent = '设计模式';
    placeModeButton();

    document.removeEventListener('pointerdown', onDocumentPointerDown, true);
    iframe.removeEventListener('load', attachFrameEvents);
    window.removeEventListener('resize', updateHighlight);
    window.removeEventListener('scroll', updateHighlight, true);
    ui.highlight.style.display = 'none';
    if(api.applyCanvas)requestAnimationFrame(function(){if(window[GLOBAL_KEY]===api)api.applyCanvas();});
    if(api.restoreExpanded && !mainTool.classList.contains('mainTool--expanded')) {var expand=$('.mainTool > button.layout-toggle',mainTool);if(expand)expand.click();} api.restoreExpanded=false;
  }

  modeButton.addEventListener('click', function () {
    if (api.active) exit();
    else if(!api.entering) enter();
  });

  drawerToggle.addEventListener('click', toggleDrawer);
  var manageCategoryButton=$('.gd-category-manage',ui.drawer);
  if(manageCategoryButton)manageCategoryButton.addEventListener('click',function(){if(categoryPopover){closeCategoryPopover();return;}showCategoryManager();});
  document.addEventListener('pointerdown',function(e){if(categoryPopover&&!categoryPopover.contains(e.target)&&!e.target.closest('.gd-category-manage,.gd-component-star'))closeCategoryPopover();},true);
  componentSearch.addEventListener('input', filterComponents);
  layerList.addEventListener('scroll', updateLayerNameWidth, { passive:true });
  splitter.addEventListener('pointerdown', startPageResize);
  iframe.addEventListener('load', attachFrameEvents);
  window.addEventListener('resize', placeModeButton);
  api.enter = enter;
  api.exit = exit;
  api.debugLayout = function(key){key=key||selectedKey();var record=getCurrentRecords()[key];if(!record)return null;var setting=findComponentSetting(record.grootKey);return {key:key,grootKey:record.grootKey,position:positionOptions(record),box:boxCapability(record),layout:layoutCapability(record),styles:layoutStyles(record),staticLayout:getStaticProps(record).layout,editors:setting&&setting.editors};};
  api.debugHighlight = function () { var key = selectedKey() || api.selectedKey; var el = key && getGeometryElement(key); return {key:key, editable:getEditableFloatInfo(key), instanceElement:key&&getElementForKey(key), element:el, rect:el && el.getBoundingClientRect().toJSON(), frame:iframe.getBoundingClientRect().toJSON(), overlay:ui.highlight.getBoundingClientRect().toJSON(), display:getComputedStyle(ui.highlight).display, guide:$('.guide .activeContainer',preview || document), instances:getVueInstanceEntries().map(function(entry){return [entry[0], getInstanceElement(entry[1])];})}; };
  api.version = WORKBENCH_PATCH_VERSION;
  api.refresh = function () { if (api.active) renderAll(); };
  api.select = selectInstance;
  api.centerSelection = function(key){key=key||selectedKey();return api.centerSelectedInView?api.centerSelectedInView(key):false;};
  api.moveLayer = moveLayer;
  api.findComponentSetting = findComponentSetting;
  api.createComponentAtLayer = createComponentAtLayer;
  api.tabAdapter = {
    suffixes:TAB_SLOT_SUFFIXES.slice(),
    read:function(key){var r=getCurrentRecords()[key];return r&&r.grootKey==='liveGrootIegTabs'?tabReadEntries(r):null;},
    reorder:tabMoveEntry,
    add:tabAddEntry,
    remove:tabRemoveEntry
  };
  api.renameLayer = renameLayer;
  api.hover = function (key) { api.hoveredKey = key || null; }; 
  api.destroy = function () {
    api.entering=false; clearTimeout(api.layoutTimer);
    exit();
    document.body.classList.remove('gd-design-active');
    detachFrameEvents();
    modeButton.remove();
    ui.left.remove();
    ui.right.remove();
    ui.drawer.remove();
    ui.highlight.remove();
    ui.style.remove();
    restoreAttr(preview, original.previewStyle);
    restoreAttr(center, original.centerStyle);
    api.cleanupFns.splice(0).forEach(function (fn) { try { fn(); } catch (_) {} });
    if (api.nativeStyle && api.nativeStyle.id === 'gd-native-optimization-style') api.nativeStyle.remove();
    window.removeEventListener('resize', placeModeButton);
    document.removeEventListener('pointerdown', onDocumentPointerDown, true);
    iframe.removeEventListener('load', attachFrameEvents);
    delete window[GLOBAL_KEY];
  };

  /* 共享预设适配：保存原生值，应用时不依赖当前面板筛选或外显状态。 */
  function mergePresetNativeValue(current,incoming){
    if(incoming&&typeof incoming==='object'&&!Array.isArray(incoming))return designPresetEngine.merge(current,incoming);
    return incoming;
  }
  function ensurePresetTabContainers(key,created){
    var record=getCurrentRecords()[key];
    if(!record||record.grootKey!=='liveGrootIegTabs')return;
    var count=tabSlotCount(record),container=findComponentSetting('groot-div');
    if(!container)throw Error('未找到 Tab 内容容器的原生定义。');
    for(var index=0;index<count;index++){
      var slot=tabSlotName(index),latest=getCurrentRecords();
      if(!slotArray(slotValueFor(latest[key],slot))){
        var prepared=cloneStructure(latest);tabSetSlot(prepared[key],slot,[]);store.commit('viewport/setInstanceSetting',prepared);
      }
      if((slotArray(slotValueFor(getCurrentRecords()[key],slot))||[]).length)continue;
      var before=new Set(Object.keys(getCurrentRecords()));
      store.commit('viewport/addInstance',{componentSetting:container,parentInstanceKey:key,indexPosition:0,slotName:slot});
      var next=getCurrentRecords(),added=Object.keys(next).filter(function(id){return !before.has(id)&&next[id].grootKey==='groot-div'&&String(next[id].parentInstanceKey)===String(key);});
      if(added.length!==1||!(slotArray(slotValueFor(next[key],slot))||[]).includes(added[0]))throw Error('Tab 默认内容容器创建失败：'+slot);
      if(created)created.push(added[0]);
      applyImportedNodeParams(added[0],designPresetEngine.compose({componentKey:'groot-div',creationPolicy:'new',props:{},overrides:{}}));
    }
  }
  function collectVisiblePresetEntries(key){
    var record=getCurrentRecords()[key],entries=[],seen=new Set();
    if(!record||historyPreview||previewBusy||inspectorBody.inert)return entries;
    inspectorBody.querySelectorAll('[data-preset-path]').forEach(function(element){
      var path=element.dataset.presetPath;
      if(!path||seen.has(path)||!designPresetEngine.validPath(path)||element.closest('[hidden]'))return;
      var controls=element.matches('input,select,textarea,button')?[element]:Array.from(element.querySelectorAll('input,select,textarea,button'));
      if(!controls.some(function(control){return !control.disabled&&!control.readOnly&&control.getAttribute('aria-disabled')!=='true';}))return;
      if(element.getClientRects&&element.getClientRects().length===0)return;
      var value=designPresetEngine.get(record.data||{},path);
      if(value!==null&&!['string','number','boolean'].includes(typeof value))return;
      seen.add(path);entries.push({path:path,value:cloneProjectData(value)});
    });
    return entries;
  }
  function applyDesignPreset(key,id){
    if(historyPreview||previewBusy||replacementInProgress||restoreInProgress)throw Error('工程事务执行中，不能应用预设。');
    var record=getCurrentRecords()[key];if(!record)throw Error('组件不存在。');
    var entries=designPresetEngine.entries(record.grootKey,id),applied=0,skipped=0;
    entries.forEach(function(entry){
      var live=getCurrentRecords()[key];
      if(!designPresetEngine.validPath(entry.path)){skipped++;return;}
      /* 属性可在当前 UI 隐藏或尚无自有值；直接尝试原生写入，单项失败不阻断其他属性。
         结构数量缩减不得把已有 Tab 槽位内容隐藏。 */
      if(live.grootKey==='liveGrootIegTabs'&&entry.path==='propsData.static.tabCount'){
        var nextCount=Number(entry.value),oldCount=tabSlotCount(live);
        if(!Number.isInteger(nextCount)||nextCount<2||nextCount>10){skipped++;return;}
        if(nextCount<oldCount&&Array.from({length:oldCount-nextCount},function(_,i){return nextCount+i;}).some(function(i){return (slotArray(slotValueFor(live,tabSlotName(i)))||[]).length>0;})){skipped++;return;}
      }
      try{
        if(entry.path.indexOf('styles.')===0){
          var next=cloneProjectData(live.data||{});designPresetEngine.set(next,entry.path,entry.value);
          commitNativeField(key,'styles',next.styles);
          if(layoutCapability(live))commitNativeField(key,'propsData.static.layout',Object.assign({},getStaticProps(live).layout||{},next.styles));
        }else commitNativeField(key,entry.path,cloneProjectData(entry.value));
        applied++;
      }catch(error){skipped++;console.warn('[Groot Presets] 属性跳过：'+entry.path,error);}
    });
    if(record.grootKey==='liveGrootIegTabs')ensurePresetTabContainers(key);
    scheduleRender(35);
    return {applied:applied,skipped:skipped};
  }
  var designPresetPopover=null;
  function closeDesignPresetPopover(){
    var state=designPresetPopover;if(!state)return;
    designPresetPopover=null;
    if(state.anchor)state.anchor.setAttribute('aria-expanded','false');
    document.removeEventListener('pointerdown',state.outside,true);document.removeEventListener('keydown',state.keydown,true);
    window.removeEventListener('resize',state.position);document.removeEventListener('scroll',state.position,true);
    state.panel.remove();
  }
  api.cleanupFns.push(closeDesignPresetPopover);
  function renderDesignPresetControls(meta,selected){
    var key=selected.key,type=selected.record.grootKey,page=currentPage(),project=activeProjectKey();
    var toggle=document.createElement('button');toggle.type='button';toggle.className='gd-presets-toggle';toggle.textContent='管理预设';toggle.title='管理预设';toggle.setAttribute('aria-haspopup','dialog');toggle.setAttribute('aria-expanded','false');meta.appendChild(toggle);
    if(designPresetPopover&&designPresetPopover.key===key&&designPresetPopover.type===type&&designPresetPopover.page===page){designPresetPopover.anchor=toggle;toggle.setAttribute('aria-expanded','true');requestAnimationFrame(designPresetPopover.position);}
    toggle.onclick=function(){
      if(designPresetPopover&&designPresetPopover.anchor===toggle){closeDesignPresetPopover();return;}
      closeDesignPresetPopover();
      if(historyPreview||previewBusy||currentPage()!==page||!getCurrentRecords()[key])return;
      var panel=document.createElement('div');panel.className='gd-presets-popover';panel.setAttribute('role','dialog');panel.setAttribute('aria-label','管理预设');
      var state={key:key,type:type,page:page,anchor:toggle,panel:panel,appliedId:null};designPresetPopover=state;
      var head=document.createElement('div');head.className='gd-presets-head';
      var title=document.createElement('span');title.textContent='预设';head.appendChild(title);
      var count=document.createElement('span');count.className='gd-presets-count';head.appendChild(count);
      var add=document.createElement('button');add.type='button';add.className='gd-presets-icon';add.title='新增预设';add.setAttribute('aria-label','新增预设');add.innerHTML='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';head.appendChild(add);panel.appendChild(head);
      var list=document.createElement('div');list.className='gd-presets-list';panel.appendChild(list);
      var status=document.createElement('div');status.className='gd-presets-status';status.hidden=true;status.setAttribute('role','status');panel.appendChild(status);
      function valid(){
        if(!api.active||historyPreview||previewBusy||currentPage()!==page||activeProjectKey()!==project||!getCurrentRecords()[key]||getCurrentRecords()[key].grootKey!==type||String(selectedKey()||api.selectedKey)!==String(key))throw Error('组件或页面已改变。');
      }
      function message(text){status.textContent=text||'';status.hidden=!text;}
      function attempt(action){try{valid();action();}catch(error){message(error.message);}}
      function icon(title,paths){var button=document.createElement('button');button.type='button';button.className='gd-presets-icon';button.title=title;button.setAttribute('aria-label',title);button.innerHTML='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths+'</svg>';return button;}
      function row(item,defaultId){
        var builtin=item.id==='builtin',row=document.createElement('div');row.className='gd-presets-item';row.dataset.presetId=item.id;
        var name=document.createElement('div');name.className='gd-presets-name';name.tabIndex=0;name.setAttribute('role','button');name.setAttribute('aria-label',item.name);name.title=item.name;
        var label=document.createElement('span');label.textContent=item.name;name.appendChild(label);row.appendChild(name);
        var renaming=false;
        function apply(){if(renaming)return;attempt(function(){var result=applyDesignPreset(key,item.id);state.appliedId=item.id;Array.from(list.children).forEach(function(node){node.classList.toggle('is-applied',node.dataset.presetId===item.id);});message(result.skipped?'已应用 '+result.applied+' 项，跳过 '+result.skipped+' 项':'');});}
        name.onclick=function(event){if(event.detail>1)return;apply();};
        name.onkeydown=function(event){if(renaming)return;if(event.key==='Enter'||event.key===' '){event.preventDefault();apply();}};
        if(!builtin)name.ondblclick=function(event){
          event.preventDefault();event.stopPropagation();if(renaming)return;
          attempt(function(){
            renaming=true;var input=document.createElement('input');input.className='gd-presets-rename';input.value=item.name;input.setAttribute('aria-label','预设名称');name.replaceChild(input,label);
            var done=false;
            function finish(save){if(done)return;done=true;
              if(save){try{valid();var updated=designPresetEngine.rename(type,item.id,input.value);item.name=updated.name;message('');}catch(error){message(error.message);}}
              label.textContent=item.name;name.title=item.name;name.setAttribute('aria-label',item.name);if(input.parentNode===name)name.replaceChild(label,input);renaming=false;
            }
            input.addEventListener('pointerdown',function(e){e.stopPropagation();});input.addEventListener('click',function(e){e.stopPropagation();});
            input.addEventListener('keydown',function(e){e.stopPropagation();if(e.key==='Enter'){e.preventDefault();finish(true);name.focus();}else if(e.key==='Escape'){e.preventDefault();finish(false);name.focus();}});
            input.addEventListener('blur',function(){finish(true);});input.focus();input.select();
          });
        };
        var star=icon('设为新建默认','<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9Z"/>');
        var isDefault=builtin?!defaultId:defaultId===item.id;star.classList.toggle('is-default',isDefault);star.setAttribute('aria-pressed',String(isDefault));star.title=isDefault?'新建默认':'设为新建默认';
        star.onclick=function(e){e.stopPropagation();attempt(function(){designPresetEngine.setDefault(type,builtin?null:item.id);refresh();});};row.appendChild(star);
        if(!builtin){var remove=icon('删除预设','<path d="m6 6 12 12M18 6 6 18"/>');remove.classList.add('gd-presets-remove');remove.onclick=function(e){e.stopPropagation();attempt(function(){if(!window.confirm('删除预设「'+item.name+'」？'))return;valid();designPresetEngine.remove(type,item.id);if(state.appliedId===item.id)state.appliedId=null;refresh();});};row.appendChild(remove);}
        else{var spacer=document.createElement('span');spacer.className='gd-presets-icon-spacer';row.appendChild(spacer);}
        row.classList.toggle('is-applied',state.appliedId===item.id);list.appendChild(row);
      }
      function refresh(){
        var data=designPresetEngine.list(type);list.textContent='';row({id:'builtin',name:'内置默认'},data.defaultId);data.items.forEach(function(item){row(item,data.defaultId);});
        count.textContent=data.items.length+'/8';add.disabled=data.items.length>=8;add.title=add.disabled?'最多保存 8 个预设':'新增预设';
      }
      add.onclick=function(){attempt(function(){
        if(designPresetEngine.list(type).items.length>=8)throw Error('每种组件最多保存 8 个预设。');
        var entries=collectVisiblePresetEntries(key),name=window.prompt('预设名称');if(name==null)return;valid();
        designPresetEngine.create(type,name,entries);message('');refresh();
      });};
      state.position=function(){
        if(designPresetPopover!==state)return;
        if(!state.anchor.isConnected||!api.active||historyPreview||previewBusy||currentPage()!==page||activeProjectKey()!==project){closeDesignPresetPopover();return;}
        var r=state.anchor.getBoundingClientRect(),width=Math.min(270,Math.max(0,window.innerWidth-16));
        panel.style.width=width+'px';panel.style.left=Math.max(8,Math.min(r.right-width,window.innerWidth-width-8))+'px';
        var height=panel.getBoundingClientRect().height,below=window.innerHeight-r.bottom-12,above=r.top-12;
        if(below>=Math.min(height,160)||below>=above){panel.style.top=Math.max(8,r.bottom+5)+'px';panel.style.maxHeight=Math.max(0,below)+'px';}
        else{panel.style.maxHeight=Math.max(0,above)+'px';panel.style.top=Math.max(8,r.top-5-Math.min(height,above))+'px';}
      };
      state.outside=function(event){if(!panel.contains(event.target)&&!state.anchor.contains(event.target))closeDesignPresetPopover();};
      state.keydown=function(event){if(event.target&&event.target.classList&&event.target.classList.contains('gd-presets-rename'))return;if(event.key==='Escape'){event.preventDefault();closeDesignPresetPopover();}};
      document.body.appendChild(panel);toggle.setAttribute('aria-expanded','true');refresh();state.position();
      document.addEventListener('pointerdown',state.outside,true);document.addEventListener('keydown',state.keydown,true);window.addEventListener('resize',state.position);document.addEventListener('scroll',state.position,true);
    };
  }
  var imageToolsState=null;
  function imageFieldIdentity(key){var record=getCurrentRecords()[key];return record?String(record.grootKey||'')+'\u0000'+String(record.instanceUUID||record.uuid||record.instanceId||key):null;}
  function clipboardImage(event){
    var data=event&&event.clipboardData,items=data&&Array.from(data.items||[]),item=items&&items.find(function(x){return x.kind==='file'&&/^image\//i.test(x.type||'');});
    return item&&item.getAsFile?item.getAsFile():null;
  }
  function placeholderDimensions(width,height){
    width=Number(width);height=Number(height);
    if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width>4096||height>4096||width*height>16777216)throw Error('宽高应为 1—4096 的整数。');
    return {width:width,height:height};
  }
  function closeImageTools(){if(!imageToolsState)return;if(typeof activeAlphaColorPickerCleanup==='function'&&imageToolsState.panel.contains(activeAlphaColorPickerCleanup.swatch))activeAlphaColorPickerCleanup();imageToolsState.panel.hidden=true;imageToolsState.context=null;imageToolsState.token++;ui.drawer.classList.remove('has-image-tools');imageToolsState.button.setAttribute('aria-expanded','false');}
  function openImageTools(context){
    if(!api.active||historyPreview||previewBusy)return;
    if(!imageToolsState)installImageTools();
    closeDrawer();var state=imageToolsState;state.context=context||null;state.panel.hidden=false;state.token++;state.apply.hidden=!context;var generate=$('[data-image-generate]',state.panel);if(generate)generate.disabled=false;
    ui.drawer.classList.add('has-image-tools');state.button.setAttribute('aria-expanded','true');state.draw();var pasteTarget=$('.gd-image-tools-preview',state.panel);if(pasteTarget)pasteTarget.focus({preventScroll:true});
  }
  function installImageTools(){
    if(imageToolsState)return;
    var dock=document.createElement('div');dock.className='gd-bottom-tools';
    var library=$('.gd-drawer-toggle',ui.drawer);library.parentNode.insertBefore(dock,library);dock.appendChild(library);
    var button=document.createElement('button');button.type='button';button.className='gd-images-toggle';button.textContent='图片工具';button.title='生成占位图、上传和粘贴图片';button.setAttribute('aria-expanded','false');dock.appendChild(button);
    var panel=document.createElement('div');panel.className='gd-image-tools';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label','图片工具');
    panel.innerHTML='<div class="gd-image-tools-head"><strong>图片工具</strong><button type="button" data-image-close aria-label="关闭">×</button></div><div class="gd-image-tools-fields"><label>宽<input type="number" min="1" max="4096" step="1" data-image-width value="375"></label><label>高<input type="number" min="1" max="4096" step="1" data-image-height value="200"></label><label>填充<button type="button" data-image-swatch aria-label="填充颜色"></button><input type="text" data-image-color value="#DCE4EFFF" aria-label="填充颜色值"></label></div><div class="gd-image-tools-preview" tabindex="0" title="可在此粘贴图片"><canvas></canvas></div><div class="gd-image-tools-actions"><div class="gd-image-tools-sources"><button type="button" data-image-upload>上传图片</button><button type="button" data-image-read>从剪贴板获取</button></div><button type="button" data-image-generate>生成</button></div><input type="file" accept="image/*" data-image-file hidden><div class="gd-image-tools-result"><input type="text" readonly aria-label="图片链接" placeholder="图片链接"><button type="button" data-image-copy>复制</button><button type="button" data-image-apply>写入字段</button></div><div class="gd-image-tools-status" role="status"></div>';
    ui.drawer.appendChild(panel);
    var width=$('[data-image-width]',panel),height=$('[data-image-height]',panel),color=$('[data-image-color]',panel),canvas=$('canvas',panel),url=$('.gd-image-tools-result input',panel),status=$('.gd-image-tools-status',panel),apply=$('[data-image-apply]',panel),generate=$('[data-image-generate]',panel),file=$('[data-image-file]',panel);
    try{var saved=JSON.parse(localStorage.getItem('gd-image-tools-v1')||'null');if(saved){var size=placeholderDimensions(saved.width,saved.height);width.value=size.width;height.value=size.height;if(/^#[\da-f]{6}(?:[\da-f]{2})?$/i.test(saved.color))color.value=saved.color;}}catch(_){}
    var state={panel:panel,button:button,apply:apply,context:null,token:0};imageToolsState=state;var swatch=$('[data-image-swatch]',panel);
    function message(text){status.textContent=text||'';}
    function valid(){return api.active&&!historyPreview&&!previewBusy&&!panel.hidden;}
    function applyUrl(){var target=state.context;if(!target)return;if(!valid()||target.page!==currentPage()||target.project!==activeProjectKey()||!getCurrentRecords()[target.key])throw Error('原字段已切换，链接仍可复制。');target.apply(url.value);message('已写入字段');}
    state.draw=function(){try{var size=placeholderDimensions(width.value,height.value);canvas.width=size.width;canvas.height=size.height;var ctx=canvas.getContext('2d');ctx.fillStyle=color.value;ctx.fillRect(0,0,size.width,size.height);localStorage.setItem('gd-image-tools-v1',JSON.stringify({width:size.width,height:size.height,color:color.value}));message('');}catch(error){message(error.message);}};
    bindAlphaColorPicker(swatch,color,color.value,function(value){color.value=value;state.draw();},false,'填充颜色',function(value){color.value=value;state.draw();});
    paintAlphaColorSwatch(swatch,color.value);
    [width,height].forEach(function(input){input.addEventListener('input',state.draw);});color.addEventListener('change',function(){if(/^#[\da-f]{6}(?:[\da-f]{2})?$/i.test(color.value)){paintAlphaColorSwatch(swatch,color.value);state.draw();}});
    async function upload(image){
      if(!valid())return;
      if(!image||!/^image\//i.test(image.type||'')){message('请选择或粘贴图片。');return;}
      var token=++state.token,project=activeProjectKey();generate.disabled=true;message('正在上传…');
      try{var result=await NativeAdapter.uploadFile(image);if(token!==state.token||project!==activeProjectKey()||!valid())return;if(!/^https?:\/\//i.test(result))throw Error('上传未返回有效链接。');url.value=result;message('图片链接已生成');if(state.context)applyUrl();}
      catch(error){if(token===state.token)message(error.message||'上传失败');}
      finally{if(token===state.token||panel.hidden)generate.disabled=false;}
    }
    button.addEventListener('click',function(){if(panel.hidden)openImageTools();else closeImageTools();});
    $('[data-image-close]',panel).onclick=closeImageTools;
    generate.onclick=function(){try{state.draw();placeholderDimensions(width.value,height.value);var request=state.token;canvas.toBlob(function(blob){if(request!==state.token||!valid())return;if(blob)upload(new File([blob],'placeholder-'+canvas.width+'x'+canvas.height+'.png',{type:'image/png'}));else message('生成图片失败');},'image/png');}catch(error){message(error.message);}};
    $('[data-image-upload]',panel).onclick=function(){file.click();};file.onchange=function(){var image=file.files&&file.files[0];file.value='';upload(image);};
    $('[data-image-read]',panel).onclick=async function(){try{if(!navigator.clipboard||!navigator.clipboard.read)throw Error('请在预览区域按 Ctrl+V 粘贴图片。');var request=state.token,items=await navigator.clipboard.read(),found=false;if(request!==state.token||!valid())return;for(var i=0;i<items.length;i++){var type=items[i].types.find(function(t){return /^image\//i.test(t);});if(type){var blob=await items[i].getType(type);if(request!==state.token||!valid())return;await upload(new File([blob],'clipboard-image.'+(type==='image/png'?'png':'webp'),{type:type}));found=true;break;}}if(!found)message('剪贴板没有图片。');}catch(error){message('可在预览区域按 Ctrl+V 粘贴图片。');}};
    panel.addEventListener('paste',function(event){var image=clipboardImage(event);if(!image||!valid())return;event.preventDefault();event.stopPropagation();upload(image);});
    panel.addEventListener('dragover',function(event){if(Array.from(event.dataTransfer.types||[]).includes('Files'))event.preventDefault();});
    panel.addEventListener('drop',function(event){event.preventDefault();var image=Array.from(event.dataTransfer.files||[]).find(function(f){return /^image\//i.test(f.type||'');});upload(image);});
    apply.onclick=function(){try{if(url.value)applyUrl();}catch(error){message(error.message);}};
    $('[data-image-copy]',panel).onclick=async function(){if(!url.value)return;try{if(navigator.clipboard&&navigator.clipboard.writeText)await navigator.clipboard.writeText(url.value);else{url.select();if(!document.execCommand('copy'))throw Error('copy');}message('链接已复制');}catch(error){url.select();message('请按 Ctrl+C 复制链接');}};
    function outside(event){if(!panel.hidden&&!panel.contains(event.target)&&!dock.contains(event.target)&&!(event.target&&event.target.closest&&event.target.closest('.gd-alpha-color-pop')))closeImageTools();}
    document.addEventListener('pointerdown',outside,true);api.cleanupFns.push(function(){document.removeEventListener('pointerdown',outside,true);closeImageTools();});
    state.draw();
  }
  function bindFileImageTools(input,button,key,upload,apply){
    var page=currentPage(),project=activeProjectKey(),identity=imageFieldIdentity(key),generator=document.createElement('button');generator.type='button';generator.className='gd-file-placeholder';generator.textContent='占位图';generator.title='生成图片链接';
    function editable(){return api.active&&!historyPreview&&!previewBusy&&!input.disabled&&!input.readOnly&&currentPage()===page&&activeProjectKey()===project&&imageFieldIdentity(key)===identity&&!!getCurrentRecords()[key];}
    input.addEventListener('paste',function(event){var image=clipboardImage(event);if(!image||!editable())return;event.preventDefault();event.stopPropagation();upload(image);});
    generator.onclick=function(){if(editable())openImageTools({page:page,project:project,key:key,apply:function(url){if(!editable())throw Error('原字段已不可编辑。');apply(url);}});};
    return generator;
  }

  api.designPresets=designPresetEngine;
  api.applyDesignPreset=applyDesignPreset;

  /* 普通位置绑定沿用 @richfor，增加独立标记，不参与特殊字体生成、恢复或自动删除。 */
  var positionBindingState=new Map(),positionBindingBusy=false;
  function isPositionBoundImage(record){return !!record&&/\s@bind=position(?:\s|$)/.test(rawAlias(record));}
  function associatedSourceKey(key){var records=getCurrentRecords(),record=records[key],marker=record&&richForMarker(record);return marker&&marker.source!==key&&textData(records[marker.source])?marker.source:null;}
  function boundPosition(key){
    var record=getCurrentRecords()[key],text=record&&textData(record),p=text&&text.positionForm,stat=record&&getStaticProps(record);
    if(!record)return null;
    var mode=text?p.positionType:stat.position,h=text?String(p.position||'left-top').split('-')[0]:stat.horizontal,v=text?String(p.position||'left-top').split('-')[1]:stat.vertical;
    var x=Number(text?p.horizontal:stat.horizontalVal),y=Number(text?p.vertical:stat.verticalVal);
    if(!/^(absolute|fixed)$/.test(mode)||!Number.isFinite(x)||!Number.isFinite(y))return null;
    return {x:x,y:y,sx:/^(right|marginRight)$/.test(h)?-1:1,sy:v==='bottom'?-1:1,anchor:String(h)+'-'+String(v),mode:mode};
  }
  function positionRelation(key){
    var records=getCurrentRecords(),source=associatedSourceKey(key);
    if(source&&isPositionBoundImage(records[key]))return {textKey:source,imageKey:key};
    if(!textData(records[key]))return null;
    var images=Object.keys(records).filter(function(id){return isPositionBoundImage(records[id])&&associatedSourceKey(id)===key;});
    return images.length===1?{textKey:key,imageKey:images[0]}:null;
  }
  function positionPair(key){
    var records=getCurrentRecords(),textKey=associatedSourceKey(key)||key;
    if(!textData(records[textKey])||richMarker(records[textKey]))return null;
    var images=Object.keys(records).filter(function(id){return isPositionBoundImage(records[id])&&associatedSourceKey(id)===textKey;});
    if(images.length!==1)return null;
    var imageKey=images[0],text=boundPosition(textKey),image=boundPosition(imageKey),tl=findParentLocation(records,textKey),il=findParentLocation(records,imageKey);
    if(!text||!image||text.mode!==image.mode||!tl||!il||tl.parentKey!==il.parentKey||tl.name!==il.name)return null;
    return {textKey:textKey,imageKey:imageKey,text:text,image:image,id:activeProjectKey()+'\u0000'+currentPage()+'\u0000'+textKey+'\u0000'+imageKey};
  }
  function refreshPositionBindings(reset){
    if(reset)positionBindingState.clear();
    Object.keys(getCurrentRecords()).forEach(function(key){if(!isPositionBoundImage(getCurrentRecords()[key]))return;var pair=positionPair(key);if(pair&&!positionBindingState.has(pair.id))positionBindingState.set(pair.id,{text:pair.text,image:pair.image});});
  }
  function syncPositionBindingMutation(key,path){
    if(positionBindingBusy||historyPreview||previewBusy||replacementInProgress||restoreInProgress)return;
    if(!/^propsData\.static\.(?:horizontalVal|verticalVal|editorData\.positionForm(?:\.(?:horizontal|vertical|position|positionType))?)$/.test(path))return;
    var pair=positionPair(key);if(!pair)return;
    var held=alignmentBindingHold.get(pair.id);if(held){if(held.key===key){positionBindingState.set(pair.id,{text:pair.text,image:pair.image});return;}alignmentTasks.set(held.key,(alignmentTasks.get(held.key)||0)+1);alignmentBindingHold.delete(pair.id);}
    var previous=positionBindingState.get(pair.id),side=key===pair.textKey?'text':'image',other=side==='text'?'image':'text',now=pair[side],old=previous&&previous[side];
    if(!old||old.anchor!==now.anchor||old.mode!==now.mode){positionBindingState.set(pair.id,{text:pair.text,image:pair.image});return;}
    var dx=(now.x-old.x)*now.sx,dy=(now.y-old.y)*now.sy,target=pair[other];
    if(!dx&&!dy)return;
    positionBindingBusy=true;
    try{
      var x=target.x+dx*target.sx,y=target.y+dy*target.sy;
      if(other==='text')writeText(pair.textKey,'positionForm',{horizontal:x,vertical:y});
      else{commitRichImageProp(pair.imageKey,'horizontalVal',String(x));commitRichImageProp(pair.imageKey,'verticalVal',String(y));}
    }finally{positionBindingBusy=false;var fresh=positionPair(key);if(fresh)positionBindingState.set(pair.id,{text:fresh.text,image:fresh.image});}
  }
  function changePositionBinding(textKey,imageKey,remove){
    if(historyPreview||previewBusy||replacementInProgress||restoreInProgress)throw Error('当前不可编辑。');
    var records=getCurrentRecords(),text=records[textKey],image=records[imageKey];
    if(!text||!image||!textData(text)||image.grootKey!=='liveGrootLiveImage')throw Error('请选择一个文本和一个图片。');
    if(remove){
      if(!isPositionBoundImage(image)||associatedSourceKey(imageKey)!==textKey)throw Error('这两个图层没有位置绑定。');
      setRichAlias(imageKey,rawAlias(image).replace(/\s+@richfor=\[[^\]]+\]$/,'').replace(/\s+@bind=position(?:\s|$)/,' ').trim());
    }else{
      if(richMarker(text)||richForMarker(image)||richLinks(textKey).length||Object.keys(records).some(function(k){return isPositionBoundImage(records[k])&&associatedSourceKey(k)===textKey;}))throw Error('请先解除已有绑定或恢复普通文本。');
      var a=boundPosition(textKey),b=boundPosition(imageKey),ta=findParentLocation(records,textKey),ib=findParentLocation(records,imageKey);
      if(!a||!b||a.mode!==b.mode||!ta||!ib||ta.parentKey!==ib.parentKey||ta.name!==ib.name)throw Error('位置绑定需要同一父容器、同一槽位及相同浮动模式。');
      setRichAlias(imageKey,rawAlias(image)+' @bind=position @richfor=['+textKey+']');
    }
    refreshPositionBindings(true);scheduleRender(35);
  }
  function renderPositionBindingControls(){
    var keys=Array.from(multiKeys),records=getCurrentRecords(),pair=keys.length===1?positionRelation(keys[0]):null,textKey,imageKey;
    if(pair){textKey=pair.textKey;imageKey=pair.imageKey;}
    else if(keys.length===2){textKey=keys.find(function(key){return !!textData(records[key]);});imageKey=keys.find(function(key){return records[key]&&records[key].grootKey==='liveGrootLiveImage';});if(textKey&&imageKey)pair=positionRelation(imageKey);}
    if(!textKey||!imageKey)return;
    if(!pair&&(richMarker(records[textKey])||richForMarker(records[imageKey])||!boundPosition(textKey)||!boundPosition(imageKey)))return;
    var remove=!!(pair&&pair.imageKey===imageKey),button=propertyButton(remove?'解除位置绑定':'绑定位置',function(){try{changePositionBinding(textKey,imageKey,remove);}catch(error){window.alert(error.message);}});
    button.className='gd-param-paste';button.title=remove?'保留两个图层，仅解除位置联动':'移动任意一个，另一个同步位移';inspectorBody.appendChild(button);
  }
  api.bindPositions=changePositionBinding;

  /* 图片原位转换：先完成容器创建与背景赋值，再移除原图；异常时恢复当前页和语言业务数据。 */
  function convertImageToContainer(key){
    if(historyPreview||previewBusy||replacementInProgress||restoreInProgress)throw Error('工程事务执行中，暂不能转换。');
    var source=getCurrentRecords()[key],page=currentPage();
    if(!source||source.grootKey!=='liveGrootLiveImage')throw Error('请选择图片组件。');
    if(richForMarker(source)||richSourceKey(key))throw Error('特殊字体关联图片需先恢复普通文本，避免破坏字体绑定。');
    var stat=getStaticProps(source),url=stat.imgUrl,location=findParentLocation(getCurrentRecords(),key);
    if(!url||!location)throw Error('图片地址或原始槽位不存在。');
    var backup=cloneProjectData(getCurrentRecords()),languages={};
    Object.keys(vp).filter(function(k){return /^language/i.test(k)&&typeof vp[k]!=='function';}).forEach(function(k){languages[k]=cloneProjectData(vp[k]);});
    var node=getGeometryElement(key),rect=node&&getGeometryRect(key,node,getEditableFloatInfo(key));
    var image=node&&(node.tagName==='IMG'?node:node.querySelector('img'));
    var props={backgroundImage:url,autoBgHeight:true,minHeight:0};
    if(image&&image.naturalWidth>0){props.backgroundImageWidth=image.naturalWidth;props.backgroundImageHeight=image.naturalHeight;}
    var styles=cloneProjectData(layoutStyles(source));delete styles.height;
    if(rect&&rect.width>0)styles.width=pxValue(rect.width);
    /* groot-div 通过原生 styles 保存定位，不能照搬图片专属的定位参数。 */
    if(/^(absolute|fixed|relative)$/.test(stat.position||'')){
      styles.position=stat.position;styles.transform=styles.transform||'scale(1)';
      var h=/^(right|marginRight)$/i.test(stat.horizontal)?'right':'left',v=stat.vertical==='bottom'?'bottom':'top';
      if(Number.isFinite(Number(stat.horizontalVal))){delete styles[h==='right'?'left':'right'];styles[h]=pxValue(Number(stat.horizontalVal));}
      if(Number.isFinite(Number(stat.verticalVal))){delete styles[v==='bottom'?'top':'bottom'];styles[v]=pxValue(Number(stat.verticalVal));}
      if(Number.isFinite(Number(stat.zIndex==null?stat.deep:stat.zIndex)))styles.zIndex=Number(stat.zIndex==null?stat.deep:stat.zIndex);
    }
    try{
      var result=api.instantiateLayerTreePhased({roots:['convert'],nodes:[{id:'convert',componentKey:'groot-div',parentId:null,creationPolicy:'new',aliasName:rawAlias(source),props:props,overrides:{styles:styles}}]},{
        resolveRootDestination:function(){return {parentKey:location.parentKey,slotName:location.name,index:location.index};}
      });
      var newKey=result.roots[0],next=cloneStructure(getCurrentRecords());
      var oldLocation=findParentLocation(next,key);
      if(!newKey||!next[newKey]||!oldLocation)throw Error('容器创建结果未通过校验。');
      oldLocation.array.splice(oldLocation.index,1);delete next[key];
      next=cloneValue(next,new Map([[String(key),String(newKey)]]),new WeakMap());
      store.commit('viewport/setInstanceSetting',next);
      store.commit('viewport/deleteLanguageInstance',key);
      var final=getCurrentRecords()[newKey];
      if(!final||getCurrentRecords()[key]||getStaticProps(final).backgroundImage!==url||getStaticProps(final).autoBgHeight!==true)throw Error('容器背景提交未通过校验。');
      publishLayers(getCurrentRecords(),[newKey]);return newKey;
    }catch(error){
      if(currentPage()===page){store.commit('viewport/setState',languages);store.commit('viewport/setInstanceSetting',backup);publishLayers(getCurrentRecords(),[key]);}
      throw error;
    }
  }
  api.convertImageToContainer=convertImageToContainer;

  /* 画布落点按 iframe 文档坐标保存，原生页面滚动与外部缩放分开换算。 */
  function canvasDropDestination(event){
    var records=getCurrentRecords(),doc=event.currentTarget&&event.currentTarget.nodeType===9?event.currentTarget:api.frameDocument,map=buildFrameElementMap();
    var hits=doc.elementsFromPoint?doc.elementsFromPoint(event.clientX,event.clientY):[];
    if(event.target&&event.target.nodeType===1)hits=[event.target].concat(hits);
    var seen=new Set();
    for(var i=0;i<hits.length;i++){
      for(var el=hits[i];el&&el.nodeType===1;el=el.parentElement){
        var key=map.get(el)||(el.getAttribute&&(el.getAttribute('data-instance-key')||el.getAttribute('data-groot-instance-key')||el.getAttribute('instance-key')||el.id));
        while(key&&records[key]&&!seen.has(key)){
          seen.add(key);var dest=resolveDestination(records,key,'inside',null,false);
          if(dest)return dest;
          key=records[key].parentInstanceKey;
        }
      }
    }
    return resolveDestination(records,pageRootKey(records),'inside',null,false);
  }
  function prepareCanvasDropParent(componentKey,dest){
    if(componentKey!=='vodGrootVodTextComponent')return null;
    var composed=designPresetEngine.compose({componentKey:componentKey,creationPolicy:'new',props:{}}),position=composed.props&&composed.props.editorData&&composed.props.editorData.positionForm;
    if(!position||position.positionType!=='absolute')return null;
    var record=getCurrentRecords()[dest.parentKey],el=getElementForKey(dest.parentKey);if(!record||!el)return null;
    var cs=el.ownerDocument.defaultView.getComputedStyle(el);
    if(cs.position&&cs.position!=='static')return null;
    var previous=cloneProjectData(layoutStyles(record));
    commitNativeField(dest.parentKey,'styles',Object.assign({},previous,{position:'relative'}));
    var page=currentPage(),project=activeProjectKey();
    return function(){if(currentPage()===page&&activeProjectKey()===project&&getCurrentRecords()[dest.parentKey])commitNativeField(dest.parentKey,'styles',previous);};
  }
  function captureCreationPoint(event){
    var doc=event.currentTarget&&event.currentTarget.nodeType===9?event.currentTarget:api.frameDocument;
    var view=doc&&doc.defaultView,scrollX=view?view.scrollX||0:0,scrollY=view?view.scrollY||0:0,scrolls=[];
    for(var el=event.target;el&&el.nodeType===1;el=el.parentElement){
      if(el===doc.scrollingElement||el===doc.documentElement||el===doc.body)continue;
      if(el.scrollHeight>el.clientHeight||el.scrollWidth>el.clientWidth){var r=el.getBoundingClientRect();scrolls.push({el:el,x:el.scrollLeft||0,y:el.scrollTop||0,sx:el.offsetWidth>0?r.width/el.offsetWidth:1,sy:el.offsetHeight>0?r.height/el.offsetHeight:1});}
    }
    return {page:currentPage(),project:activeProjectKey(),doc:doc,x:event.clientX+scrollX,y:event.clientY+scrollY,scrolls:scrolls};
  }
  async function placeCreatedAtPoint(key,point){
    var writes=0;
    for(var attempt=0;attempt<12;attempt++){
      await richWait();
      if(!api.active||currentPage()!==point.page||activeProjectKey()!==point.project||!getCurrentRecords()[key])return false;
      if(point.parentKey&&String(getCurrentRecords()[key].parentInstanceKey)!==String(point.parentKey))return false;
      var element=getGeometryElement(key),info=getEditableFloatInfo(key);if(!info)return false;if(!element)continue;
      var rect=element.getBoundingClientRect();if(!(rect.width>0&&rect.height>0))continue;
      var view=point.doc.defaultView,targetX=point.x-(view.scrollX||0),targetY=point.y-(view.scrollY||0);
      (point.scrolls||[]).forEach(function(s){targetX-=((s.el.scrollLeft||0)-s.x)*s.sx;targetY-=((s.el.scrollTop||0)-s.y)*s.sy;});
      if(Math.abs(targetX-rect.left)<.5&&Math.abs(targetY-rect.top)<.5){scheduleRender(35);return true;}
      if(writes>=3)break;
      var space=floatCoordinateSpace(element,info.stat.position,key),dx=(targetX-rect.left)/space.scale.x,dy=(targetY-rect.top)/space.scale.y;
      var h=Number(info.stat.horizontalVal)||0,v=Number(info.stat.verticalVal)||0;
      if(info.kind==='layout')commitLayoutPatch(key,{left:pxValue(h+dx),top:pxValue(v+dy)});
      else{
        commitBBoxProp(key,'horizontalVal',h+(/^(right|marginRight)$/i.test(info.stat.horizontal)?-dx:dx));
        commitBBoxProp(key,'verticalVal',v+(info.stat.vertical==='bottom'?-dy:dy));
      }
      writes++;
    }
    scheduleRender(35);console.warn('[Groot Design] 新组件未在落点稳定渲染，请检查原生父容器定位。');return false;
  }

  function applyImportedNodeParams(key, node, replaceRootData) {
    /* JSON 导入可携带完整 data；保留原生 addInstance 生成的 key/UUID/默认记录，深合并导入数据。 */
    if (node.nativeRecord && typeof node.nativeRecord === 'object') {
      var liveRecord = getCurrentRecords()[key];
      if (!liveRecord) throw Error('原生实例不存在，无法写入 JSON 数据：' + node.id);
      var importedRecord = node.nativeRecord;
      var protectedFields = { key:1, grootKey:1, parentInstanceKey:1, slots:1, uuid:1, instanceUUID:1, instanceId:1, id:1, version:1, componentVersion:1, data:1 };
      var mergedRecord = Object.assign({}, liveRecord);
      Object.keys(importedRecord).forEach(function (field) {
        if (!protectedFields[field]) mergedRecord[field] = cloneProjectData(importedRecord[field]);
      });
      var liveData = !replaceRootData && liveRecord.data && typeof liveRecord.data === 'object' ? liveRecord.data : {};
      var incomingData = importedRecord.data && typeof importedRecord.data === 'object' ? importedRecord.data : {};
      var mergedData = Object.assign({}, liveData, incomingData);
      var livePropsData = liveData.propsData && typeof liveData.propsData === 'object' ? liveData.propsData : {};
      var incomingPropsData = incomingData.propsData && typeof incomingData.propsData === 'object' ? incomingData.propsData : {};
      mergedData.propsData = Object.assign({}, livePropsData, incomingPropsData);
      if (livePropsData.static || incomingPropsData.static) mergedData.propsData.static = designPresetEngine.merge(livePropsData.static || {}, incomingPropsData.static || {});
      mergedData.styles = Object.assign({}, liveData.styles || {}, incomingData.styles || {});
      mergedRecord.data = mergedData;
      var mergedRecords = cloneStructure(getCurrentRecords());
      mergedRecords[key] = mergedRecord;
      store.commit('viewport/setInstanceSetting', mergedRecords);
      Object.keys(mergedData.propsData.static || {}).forEach(function (field) {
        commitNativeField(key, 'propsData.static.' + field, mergedData.propsData.static[field]);
      });
      if (Object.keys(mergedData.styles).length) commitNativeField(key, 'styles', mergedData.styles);
      if (mergedData.aliasName != null) commitNativeField(key, 'aliasName', String(mergedData.aliasName));
    }
    /* 模式切换与结构配置先写入，普通外观参数后写入，避免模式未生效时丢失业务槽位。 */
    var prepareProps = node.prepareProps && typeof node.prepareProps === 'object' ? node.prepareProps : {};
    Object.keys(prepareProps).forEach(function (field) {
      commitNativeField(key, 'propsData.static.' + field, mergePresetNativeValue(getStaticProps(getCurrentRecords()[key])[field],prepareProps[field]));
    });
    var props = node.props && typeof node.props === 'object' ? node.props : {};
    Object.keys(props).forEach(function (field) {
      commitNativeField(key, 'propsData.static.' + field, mergePresetNativeValue(getStaticProps(getCurrentRecords()[key])[field],props[field]));
    });
    var overrides = node.overrides && typeof node.overrides === 'object' ? node.overrides : {};
    if (overrides.data && overrides.data.aliasName != null && node.aliasName == null) {
      commitNativeField(key, 'aliasName', String(overrides.data.aliasName));
    }
    if (overrides.styles && typeof overrides.styles === 'object') {
      var current = getCurrentRecords()[key];
      /* Groot 布局样式属于 data.styles，而非组件记录的根级 styles。使用原生双写 mutation。 */
      commitNativeField(key,'styles',Object.assign({}, layoutStyles(current),overrides.styles));
      if(node.creationPolicy!=='preserve'&&layoutCapability(current)&&getStaticProps(current).layout)commitNativeField(key,'propsData.static.layout',Object.assign({},getStaticProps(current).layout,overrides.styles));
    }
    if (node.aliasName != null) {
      var records = cloneStructure(getCurrentRecords());
      records[key] = Object.assign({}, records[key], { data: Object.assign({}, records[key].data || {}, { aliasName: String(node.aliasName) }) });
      store.commit('viewport/setInstanceSetting', records);
    }
    if (Array.isArray(node.tabEntries)) {
      var currentTab = getCurrentRecords()[key];
      if (!currentTab || currentTab.grootKey !== 'liveGrootIegTabs') throw Error('Tab 槽位配置只能应用于 Tab 组件：' + key);
      if (node.tabEntries.length < 2 || node.tabEntries.length > 10) throw Error('Tab 槽位数量必须在 2 到 10 之间。');
      var tabRecords = cloneStructure(getCurrentRecords());
      tabWriteEntries(tabRecords[key], node.tabEntries);
      var oldStatic = getStaticProps(currentTab), nextStatic = getStaticProps(tabRecords[key]);
      Object.keys(nextStatic).forEach(function (field) {
        if (!Object.is(oldStatic[field], nextStatic[field])) commitNativeField(key, 'propsData.static.' + field, nextStatic[field]);
      });
      var latest = cloneStructure(getCurrentRecords());
      latest[key] = Object.assign({}, latest[key], { slots: recordSlots(tabRecords[key]) || {} });
      store.commit('viewport/setInstanceSetting', latest);
    }
  }

  /* 原工程组件 key 在不同页面可能相同：按来源页面分别映射，避免串页。 */
  function remapImportedNode(node, sourceMapping) {
    if(!sourceMapping||!sourceMapping.size)return node;
    var next=Object.assign({},node);
    ['nativeRecord','prepareProps','props','overrides','tabEntries'].forEach(function(field){
      if(node[field]!=null)next[field]=cloneValue(node[field],sourceMapping,new WeakMap());
    });
    /* 特殊字体绑定把来源 key 内嵌在别名中，不能只依赖完整字符串替换。 */
    function remapRichAlias(alias){
      return typeof alias==='string'?alias.replace(/@richfor=\[([^\]]+)\]/g,function(all,id){return sourceMapping.has(id)?'@richfor=['+sourceMapping.get(id)+']':all;}):alias;
    }
    if(next.aliasName!=null)next.aliasName=remapRichAlias(next.aliasName);
    if(next.nativeRecord&&next.nativeRecord.data&&next.nativeRecord.data.aliasName!=null)next.nativeRecord.data.aliasName=remapRichAlias(next.nativeRecord.data.aliasName);
    return next;
  }

  /* 两阶段原生导入：先在目标容器内创建全部实例并应用参数，再初始化业务槽位并一次性恢复嵌套关系。 */
  api.instantiateLayerTreePhased = function (spec, options) {
    if(historyPreview||previewBusy)throw Error('历史版本预览模式不可编辑，请先返回当前工程。');
    options = options || {};
    if (!spec || !Array.isArray(spec.nodes) || !Array.isArray(spec.roots)) throw Error('组件树数据格式无效。');
    if (typeof options.resolveRootDestination !== 'function') throw Error('缺少根节点目标解析函数。');
    var before = cloneStructure(getCurrentRecords());
    var selectedBefore = selectedKey();
    var mapping = new Map();
    var nodes = spec.nodes.map(function(node){return designPresetEngine.compose(node);});
    var byId = new Map();
    nodes.forEach(function (node, index) {
      if (!node || node.id == null || !node.componentKey) throw Error('组件节点缺少 id 或 componentKey：' + index);
      var id = String(node.id);
      if (byId.has(id)) throw Error('组件节点 ID 重复：' + id);
      byId.set(id, node);
    });
    spec.roots.forEach(function (id) { if (!byId.has(String(id))) throw Error('根节点不存在：' + id); });
    nodes.forEach(function (node) {
      if (node.parentId != null && !byId.has(String(node.parentId))) throw Error('找不到父节点：' + node.id);
      if (node.parentId != null && !node.slotName) throw Error('子节点缺少目标槽位：' + node.id);
    });
    var rootDestination = options.resolveRootDestination(nodes.find(function (node) { return spec.roots.map(String).includes(String(node.id)); }) || null, 0, getCurrentRecords());
    if (!rootDestination || !rootDestination.parentKey || !rootDestination.slotName) throw Error('导入临时挂载目标无效。');
    var rootParentKey = String(rootDestination.parentKey);
    var rootSlotName = String(rootDestination.slotName);
    var rootIndex = Number(rootDestination.index || 0);
    var created = [];

    function ensurePlainSlot(record, name) {
      var slots = recordSlots(record);
      if (!slots) { record.slots = {}; slots = record.slots; }
      if (slotArray(slotValueFor(record,name))) return;
      if (slots instanceof Map) slots.set(name, []);
      else slots[name] = [];
    }
    function importedCarouselCount(record) {
      if (!record || record.grootKey !== 'commonGrootIegNewCarousel') return null;
      var count=Number(getStaticProps(record).sliderCount);
      if(!Number.isInteger(count)||count<1||count>20)throw Error('原生轮播 sliderCount 无效：'+record.key);
      return count;
    }
    function ensureImportedSlot(record, name) {
      if(!record)throw Error('找不到原生父组件。');
      var count=importedCarouselCount(record);
      if(count!==null&&/^panel[1-9][0-9]*$/.test(name)){
        var index=Number(name.slice(5));
        if(index>count)throw Error('轮播槽位超出 sliderCount：'+record.key+' / '+name+'（'+count+'）');
        if(slotArray(slotValueFor(record,name)))return false;
        ensurePlainSlot(record,name);return true;
      }
      if(slotArray(slotValueFor(record,name)))return false;
      if(name==='dynamic-pop'){
        var stat=getStaticProps(record),action=stat.jumpAction||{};
        if(stat.isDynamicShow!==true||action.handleType!=='HANDLE_TO_POP_DYNAMIC')throw Error('按钮尚未切换到动态弹窗模式，不能初始化 dynamic-pop：'+record.key);
      }else if(!(name==='default'&&(record.isContainer===true||record.grootKey==='groot-div'))){
        throw Error('原生属性应用后仍未生成目标槽位：'+record.key+' / '+name+'（'+record.grootKey+'）');
      }
      ensurePlainSlot(record,name);return true;
    }
    function slotChildren(record, name) {
      var arr = slotArray(slotValueFor(record, name));
      if (!arr) throw Error('父组件缺少目标槽位：' + record.key + ' / ' + name);
      return arr;
    }

    try {
      /* 第一阶段：所有组件先作为临时子项创建在导入目标容器中，不提前解析业务槽位。 */
      nodes.forEach(function (node, index) {
        var componentSetting = findComponentSetting(String(node.componentKey));
        if (!componentSetting) throw Error('找不到原生组件定义：' + node.componentKey);
        var current = getCurrentRecords();
        var keysBefore = new Set(Object.keys(current));
        store.commit('viewport/addInstance', {
          componentSetting: componentSetting,
          parentInstanceKey: rootParentKey,
          indexPosition: rootIndex + index,
          slotName: rootSlotName
        });
        var latest = getCurrentRecords();
        var added = Object.keys(latest).filter(function (key) {
          return !keysBefore.has(key) && latest[key] && latest[key].grootKey === String(node.componentKey);
        });
        if (added.length !== 1) throw Error('原生创建未能唯一识别实例：' + node.id + '，新增数量：' + added.length);
        mapping.set(String(node.id), added[0]);
        created.push(added[0]);
      });

      /* 第二阶段：对已创建的原生实例应用命名解析参数和硬编码参数，触发 Groot 原生属性更新。 */
      var sourceKeysByPage=new Map();
      nodes.forEach(function(node){
        var path=String(node.pagePath||'');
        if(!sourceKeysByPage.has(path))sourceKeysByPage.set(path,new Map(options.sourceKeyMapping||[]));
        if(node.sourceKey!=null)sourceKeysByPage.get(path).set(String(node.sourceKey),mapping.get(String(node.id)));
      });
      nodes.forEach(function (node) {
        applyImportedNodeParams(mapping.get(String(node.id)),remapImportedNode(node,sourceKeysByPage.get(String(node.pagePath||''))));
      });

      /* 第三阶段：属性已写入后，按原生组件类型补全业务槽位。
         轮播必须先有 sliderCount，再初始化 panel1…panelN；不另外创建占位组件，避免重复图层。 */
      var requiredChildSlots=new Map();
      nodes.forEach(function(child){
        if(child.parentId==null)return;
        var id=String(child.parentId);
        if(!requiredChildSlots.has(id))requiredChildSlots.set(id,new Set());
        requiredChildSlots.get(id).add(String(child.slotName));
      });
      nodes.forEach(function(node){
        var parentKey=mapping.get(String(node.id)), record=getCurrentRecords()[parentKey];
        if(!record)throw Error('原生实例不存在：'+node.id);
        var names=new Set(Array.isArray(node.ensureSlots)?node.ensureSlots.map(String).filter(Boolean):[]);
        (requiredChildSlots.get(String(node.id))||[]).forEach(function(name){names.add(name);});
        if(record.grootKey==='liveGrootIegTabs'&&!Array.isArray(node.tabEntries)){
          var tabPrepared=cloneStructure(getCurrentRecords()),tabCount=tabSlotCount(record);
          for(var ti=0;ti<tabCount;ti++)if(!slotArray(slotValueFor(tabPrepared[parentKey],tabSlotName(ti))))tabSetSlot(tabPrepared[parentKey],tabSlotName(ti),[]);
          store.commit('viewport/setInstanceSetting',tabPrepared);record=getCurrentRecords()[parentKey];
        }
        var count=importedCarouselCount(record);
        if(count!==null)for(var i=1;i<=count;i++)names.add('panel'+i);
        if(!names.size)return;
        var latest=cloneStructure(getCurrentRecords()),changed=false;
        names.forEach(function(name){if(ensureImportedSlot(latest[parentKey],name))changed=true;});
        if(changed)store.commit('viewport/setInstanceSetting',latest);
        var live=getCurrentRecords()[parentKey];
        names.forEach(function(name){
          if(!slotArray(slotValueFor(live,name)))throw Error('原生槽位初始化提交失败：'+parentKey+' / '+name+'（'+live.grootKey+'）');
        });
      });

      /* 第四阶段：清理临时挂载关系，按抽象节点 ID 恢复真实父级、槽位和顺序。 */
      var finalRecords = cloneStructure(getCurrentRecords());
      Object.keys(finalRecords).forEach(function (key) {
        var record = finalRecords[key], names = slotNames(record);
        names.forEach(function (name) {
          var arr = slotArray(slotValueFor(record, name));
          if (!arr) return;
          var filtered = arr.filter(function (childKey) { return created.indexOf(String(childKey)) < 0; });
          if (filtered.length !== arr.length) {
            var slots = recordSlots(record);
            if (slots instanceof Map) slots.set(name, filtered);
            else if (slots[name] && Array.isArray(slots[name].children)) slots[name] = Object.assign({}, slots[name], { children: filtered });
            else slots[name] = filtered;
          }
        });
      });
      var groups = new Map();
      nodes.forEach(function (node, inputIndex) {
        var id = String(node.id), key = mapping.get(id);
        var parentKey = node.parentId == null ? rootParentKey : mapping.get(String(node.parentId));
        var slotName = node.parentId == null ? rootSlotName : String(node.slotName);
        var parent = finalRecords[parentKey];
        if (!parent) throw Error('最终挂载找不到父组件：' + parentKey);
        ensureImportedSlot(parent,slotName);
        finalRecords[key] = Object.assign({}, finalRecords[key], { parentInstanceKey: parentKey });
        var groupKey = parentKey + '\u0000' + slotName;
        if (!groups.has(groupKey)) groups.set(groupKey, { parentKey: parentKey, slotName: slotName, entries: [] });
        groups.get(groupKey).entries.push({ key: key, index: Number.isFinite(Number(node.index)) ? Number(node.index) : inputIndex, inputIndex: inputIndex });
      });
      groups.forEach(function (group) {
        var parent = finalRecords[group.parentKey];
        var children = slotChildren(parent, group.slotName).slice();
        group.entries.sort(function (a, b) { return a.index - b.index || a.inputIndex - b.inputIndex; });
        group.entries.forEach(function (entry) {
          var at = Math.max(0, Math.min(children.length, entry.index));
          children.splice(at, 0, entry.key);
        });
        var slots = recordSlots(parent);
        if (slots instanceof Map) slots.set(group.slotName, children);
        else if (slots[group.slotName] && Array.isArray(slots[group.slotName].children)) slots[group.slotName] = Object.assign({}, slots[group.slotName], {children:children});
        else slots[group.slotName] = children;
      });
      store.commit('viewport/setInstanceSetting', finalRecords);
      nodes.forEach(function(node){if(node.componentKey==='liveGrootIegTabs'&&node.creationPolicy!=='preserve'&&!node.sourceRecord)ensurePresetTabContainers(mapping.get(String(node.id)),created);});
      finalRecords=cloneStructure(getCurrentRecords());
      if (!replacementInProgress && typeof api.refresh === 'function') api.refresh();
      var roots = spec.roots.map(function (id) { return mapping.get(String(id)); });
      return { mapping: mapping, roots: roots, records: finalRecords, phaseOrder: ['create-native-components', 'apply-abstract-params', 'initialize-native-slots', 'restore-nesting'] };
    } catch (error) {
      try {
        var now = getCurrentRecords();
        Object.keys(now).forEach(function (key) {
          if (!before[key]) store.commit('viewport/deleteLanguageInstance', key);
        });
        store.commit('viewport/setInstanceSetting', before);
        if (selectedBefore) store.commit('viewport/setCurrentEditInstanceKey', selectedBefore);
      } catch (rollbackError) { error.rollbackError = rollbackError; }
      throw error;
    }
  };

  /* 工程版本历史（持久化）与页面操作历史（临时撤销/重做）是独立机制。
     本模块只处理工程版本历史，不记录编辑操作，不伪造 Groot 原生历史接口。 */
  var PROJECT_HISTORY_LIMIT = 30;
  var PROJECT_HISTORY_DEFAULT_MINUTES = 0;
  var historyDbPromise = null, historyBusy = false, replacementInProgress = false, restoreInProgress = false;
  var historyPanel = null, historyAutoTimer = null, historyDestroyed = false;
  var historyButton = $('#gd-history-tab',ui.right);
  var historyProjectKeyOverride = null;

  function activeProjectKey() {
    /* 每个工程对应唯一稳定 URL，工程内切换页面不改变 URL。可选显式工程标识用于未来路由调整。 */
    var custom = historyProjectKeyOverride || window.__GROOT_PROJECT_HISTORY_KEY__;
    if (typeof custom === 'function') custom = custom({store:store,location:window.location});
    if (custom != null && String(custom).trim()) return 'project:'+String(custom).trim();
    return 'url:'+window.location.href;
  }

  /* 仅复制编辑器业务数据，拒绝 Vue 实例、DOM、函数等运行期对象，保留原生 Map/Set。 */
  function cloneProjectData(value, stack) {
    if (value === null || value === undefined || typeof value === 'string' || typeof value === 'boolean' || typeof value === 'number') return value;
    if (typeof value !== 'object') throw Error('工程版本包含不可缓存的数据类型：'+typeof value);
    stack=stack||new Set();
    if(stack.has(value)) throw Error('工程版本包含循环引用，已停止保存。');
    stack.add(value);
    var out, proto=Object.getPrototypeOf(value);
    try {
      if(value instanceof Map){out=new Map();value.forEach(function(v,k){out.set(cloneProjectData(k,stack),cloneProjectData(v,stack));});}
      else if(value instanceof Set){out=new Set();value.forEach(function(v){out.add(cloneProjectData(v,stack));});}
      else if(value instanceof Date){out=new Date(value.getTime());}
      else if(Array.isArray(value)){out=value.map(function(v){return cloneProjectData(v,stack);});}
      else if(proto===Object.prototype||proto===null){out={};Object.keys(value).forEach(function(k){if(k!=='__ob__')Object.defineProperty(out,k,{value:cloneProjectData(value[k],stack),enumerable:true,writable:true,configurable:true});});}
      else throw Error('工程版本包含非普通业务数据对象，已停止保存。');
      return out;
    }finally{stack.delete(value);}
  }
  /* 版本数据的比较以业务语义为准：Map/对象都是字符串键字典。
     页面路径数组、组件槽位的子图层数组仍保留顺序。Date/Set/非字符串键 Map 保留独立类型。
     不忽略具体组件属性、页面配置、语言数据或非空事件关系。 */
  function historyDictionary(value){
    if(!value||typeof value!=='object')return null;
    if(value instanceof Map){
      var pairs=Array.from(value.entries());
      if(pairs.some(function(pair){return typeof pair[0]!=='string';}))return null;
      return pairs.filter(function(pair){return pair[0]!=='__ob__'&&pair[1]!==undefined;});
    }
    if(Array.isArray(value)||value instanceof Date||value instanceof Set)return null;
    var proto=Object.getPrototypeOf(value);
    if(proto!==Object.prototype&&proto!==null)return null;
    return Object.keys(value).filter(function(k){return k!=='__ob__'&&value[k]!==undefined;}).map(function(k){return [k,value[k]];});
  }
  function historyCanonical(value){
    if(value===undefined)return ['undefined'];
    if(typeof value==='number'&&!Number.isFinite(value))return ['number',String(value)];
    if(value===null||typeof value!=='object')return ['value',value];
    var dict=historyDictionary(value);
    if(dict)return ['dictionary',dict.sort(function(a,b){return a[0]<b[0]?-1:a[0]>b[0]?1:0;}).map(function(pair){return [pair[0],historyCanonical(pair[1])];})];
    if(value instanceof Date)return ['date',value.getTime()];
    if(value instanceof Map)return ['map',Array.from(value.entries()).map(function(pair){return [historyCanonical(pair[0]),historyCanonical(pair[1])];}).sort(function(a,b){var x=JSON.stringify(a),y=JSON.stringify(b);return x<y?-1:x>y?1:0;})];
    if(value instanceof Set)return ['set',Array.from(value.values()).map(historyCanonical).sort(function(a,b){var x=JSON.stringify(a),y=JSON.stringify(b);return x<y?-1:x>y?1:0;})];
    if(Array.isArray(value))return ['array',Array.from(value,historyCanonical)];
    throw Error('不能比较未知工程数据类型。');
  }
  function historyFingerprint(value){return JSON.stringify(historyCanonical(value));}
  function historyEmptyData(value){
    if(value==null)return true;
    var dict=historyDictionary(value);
    if(dict)return dict.every(function(pair){return historyEmptyData(pair[1]);});
    if(Array.isArray(value))return value.length===0;
    if(value instanceof Set||value instanceof Map)return value.size===0;
    return false;
  }
  function historyValueDifference(expected,actual,path){
    if(Object.is(expected,actual))return null;
    var a=historyDictionary(expected),b=historyDictionary(actual);
    if(a&&b){
      var am=new Map(a),bm=new Map(b),keys=Array.from(new Set(Array.from(am.keys()).concat(Array.from(bm.keys())))).sort();
      for(var i=0;i<keys.length;i++){
        var k=keys[i],next=path+'.'+k;
        if(!am.has(k)||!bm.has(k))return next+(am.has(k)?'（恢复后缺少字段）':'（恢复后新增字段）');
        var difference=historyValueDifference(am.get(k),bm.get(k),next);
        if(difference)return difference;
      }
      return null;
    }
    if(Array.isArray(expected)&&Array.isArray(actual)){
      if(expected.length!==actual.length)return path+'（数组长度不同）';
      for(var j=0;j<expected.length;j++){
        var child=historyValueDifference(expected[j],actual[j],path+'['+j+']');
        if(child)return child;
      }
      return null;
    }
    return historyFingerprint(expected)===historyFingerprint(actual)?null:path+'（业务值或结构不同）';
  }
  /* schema:1 继续兼容既有 IndexedDB 记录。旧版本未记录的、现版本新增的空字段不构成内容差异；
     未记录的非空数据不擅自丢弃或假定相等。 */
  function projectSnapshotDifference(expected,actual){
    var pathDiff=historyValueDifference(expected.paths,actual.paths,'pages.paths');
    if(pathDiff)return pathDiff;
    var a=expected.data,b=actual.data;
    var keys=Array.from(new Set(Object.keys(a).concat(Object.keys(b)))).sort();
    for(var i=0;i<keys.length;i++){
      var k=keys[i],hasA=Object.prototype.hasOwnProperty.call(a,k),hasB=Object.prototype.hasOwnProperty.call(b,k);
      if(!hasA||!hasB){
        if(historyEmptyData(hasA?a[k]:b[k]))continue;
        return k+(hasA?'（恢复后缺少非空字段）':'（历史版本未记录此非空字段）');
      }
      if(k==='grootEventRelation'&&historyEmptyData(a[k])&&historyEmptyData(b[k]))continue;
      var diff=historyValueDifference(a[k],b[k],k);
      if(diff)return diff;
    }
    return null;
  }
  function projectDataFields(){
    return Object.keys(vp).filter(function(k){
      return k==='pages'||k==='instanceSetting'||k==='globalData'||k==='grootEventRelation'||(/^language/i.test(k)&&typeof vp[k]!=='function');
    }).sort();
  }
  function getPageDataFrom(source,path){
    return source instanceof Map?source.get(path):source&&source[path];
  }
  function asPageRecords(source){
    if(!(source instanceof Map))return source;
    var records={};source.forEach(function(v,k){records[k]=v;});return records;
  }
  function validateProjectSnapshot(snapshot){
    if(!snapshot||snapshot.schema!==1||!snapshot.data||!Array.isArray(snapshot.paths)||!snapshot.paths.length)throw Error('工程版本格式无效。');
    if(new Set(snapshot.paths).size!==snapshot.paths.length)throw Error('工程版本页面路径重复。');
    if(!snapshot.data.instanceSetting||!snapshot.data.pages||!Object.prototype.hasOwnProperty.call(snapshot.data,'globalData'))throw Error('工程版本缺少页面、图层或全局数据。');
    snapshot.paths.forEach(function(path){
      if(typeof path!=='string'||path.charAt(0)!=='/')throw Error('工程版本页面路径无效。');
      var source=getPageDataFrom(snapshot.data.instanceSetting,path);
      var records=asPageRecords(source);
      if(!records||!Object.keys(records).length||!pageRootKey(records))throw Error('页面 '+path+' 尚未加载完整或缺少根容器，已停止保存/恢复。');
    });
    if(snapshot.paths.indexOf(snapshot.currentPage)<0)throw Error('工程版本当前页面无效。');
    return snapshot;
  }
  function captureProjectSnapshot(){
    var data={};
    projectDataFields().forEach(function(k){data[k]=cloneProjectData(vp[k]);});
    return validateProjectSnapshot({schema:1,paths:getPagePaths().slice(),currentPage:currentPage(),data:data});
  }
  function contentFingerprint(snapshot){return historyFingerprint({paths:snapshot.paths,data:snapshot.data});}
  function openHistoryDb(){
    if(historyDbPromise)return historyDbPromise;
    historyDbPromise=new Promise(function(resolve,reject){
      if(!window.indexedDB){reject(Error('浏览器不支持 IndexedDB，无法安全缓存历史版本。'));return;}
      var request=window.indexedDB.open('GrootProjectHistory',1);
      request.onupgradeneeded=function(){var db=request.result;if(!db.objectStoreNames.contains('projects'))db.createObjectStore('projects',{keyPath:'key'});};
      request.onerror=function(){reject(request.error||Error('历史版本数据库打开失败。'));};
      request.onblocked=function(){reject(Error('历史版本数据库被其他标签页占用。'));};
      request.onsuccess=function(){var db=request.result;db.onversionchange=function(){db.close();historyDbPromise=null;};resolve(db);};
    }).catch(function(error){historyDbPromise=null;throw error;});
    return historyDbPromise;
  }
  async function historyTransaction(key,write,process){
    var db=await openHistoryDb();
    return new Promise(function(resolve,reject){
      var tx=db.transaction('projects',write?'readwrite':'readonly'),os=tx.objectStore('projects'),request=os.get(key),result,failure;
      request.onsuccess=function(){
        try{
          var row=request.result||{key:key,versions:[],autoMinutes:PROJECT_HISTORY_DEFAULT_MINUTES};
          if(!Array.isArray(row.versions))throw Error('工程历史缓存损坏，已停止操作。');
          result=process(row);
          if(write)os.put(row);
        }catch(error){failure=error;try{tx.abort();}catch(_){}}
      };
      tx.oncomplete=function(){resolve(result);};
      tx.onerror=function(){failure=failure||tx.error||Error('历史版本事务失败。');};
      tx.onabort=function(){reject(failure||tx.error||Error('历史版本事务已中止。'));};
    });
  }
  function historyId(){return window.crypto&&typeof window.crypto.randomUUID==='function'?window.crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);}
  async function storeProjectVersion(key,snapshot,reason){
    return historyTransaction(key,true,function(row){
      if(row.pendingPreview)throw Error('工程存在挂起预览，请先返回当前版本或处理恢复缓存。');
      var previous=row.versions[0];
      if(reason==='auto'||reason==='before-import'){var duplicate=row.versions.find(function(item){return !projectSnapshotDifference(item.snapshot,snapshot);});if(duplicate)return {saved:reason==='before-import',unchanged:true,versionId:duplicate.id};}
      var version={id:historyId(),createdAt:Date.now(),reason:reason,snapshot:snapshot};
      row.versions=[version].concat(row.versions).slice(0,PROJECT_HISTORY_LIMIT);
      return {saved:true,versionId:version.id,createdAt:version.createdAt,pageCount:snapshot.paths.length};
    });
  }
  async function saveProjectVersionInternal(reason){
    if(historyDestroyed)throw Error('工作台已退出。');
    if(historyBusy)throw Error('历史版本正在保存，请稍候。');
    historyBusy=true;
    try{
      var key=activeProjectKey(), snapshot=captureProjectSnapshot();
      var receipt=await storeProjectVersion(key,snapshot,reason||'manual');
      if(key!==activeProjectKey()||historyDestroyed)throw Error('保存期间工程发生变化，已停止后续操作。');
      return receipt;
    }finally{historyBusy=false;if(historyPanel)renderHistoryPanel();}
  }
  api.saveProjectVersion=function(reason){
    if(historyPreview||previewBusy||historyRecoveryPending||replacementInProgress||restoreInProgress)return Promise.reject(Error('工程事务执行中，暂不能手动保存。'));
    return saveProjectVersionInternal(reason==='auto'?'auto':'manual');
  };
  api.getProjectVersions=async function(){
    var key=activeProjectKey();
    return historyTransaction(key,false,function(row){return row.versions.map(function(v){return {id:v.id,createdAt:v.createdAt,reason:v.reason,paths:v.snapshot.paths.slice(),pageCount:v.snapshot.paths.length};});});
  };
  api.getProjectHistorySettings=function(){
    return historyTransaction(activeProjectKey(),false,function(row){return {autoMinutes:row.autoMinutes,limit:PROJECT_HISTORY_LIMIT};});
  };
  api.setProjectHistoryInterval=async function(minutes){
    if(historyPreview||previewBusy)throw Error('预览期间不能更改自动保存设置。');
    minutes=Number(minutes);
    if(!Number.isInteger(minutes)||[0,1,3,5,10,15,30,60].indexOf(minutes)<0)throw Error('不支持的自动保存间隔。');
    await historyTransaction(activeProjectKey(),true,function(row){row.autoMinutes=minutes;});
    await resetHistoryAutoTimer();
    return minutes;
  };
  api.setProjectHistoryKey=async function(key){
    if(historyPreview||previewBusy||historyRecoveryPending||historyBusy||replacementInProgress||restoreInProgress)throw Error('工程事务执行中，无法变更工程标识。');
    historyProjectKeyOverride=key==null?null:String(key);
    await resetHistoryAutoTimer();
    return activeProjectKey();
  };

  /* 使用原生 Vuex mutation 恢复快照、触发渲染，再逐一核对页面和业务字段。
     原生渲染可能把字典 Map 转为对象；这种表示差异不是数据丢失。
     如果触发渲染真的改动了业务字段，只额外重写一次准确快照，仍验收失败则由外层回滚。 */
  function applyProjectSnapshot(snapshot,preferredPage){
    validateProjectSnapshot(snapshot);
    var target=snapshot.paths.indexOf(preferredPage)>=0?preferredPage:snapshot.currentPage;
    function writeStoredState(){
      var data=cloneProjectData(snapshot.data);
      data.currentPage=target;
      store.commit('viewport/setState',data);
      if(currentPage()!==target)throw Error('恢复后页面路径未生效。');
      if(!pageRootKey(getCurrentRecords()))throw Error('恢复后当前页面缺少根容器。');
    }
    writeStoredState();
    store.commit('viewport/setInstanceSetting',cloneStructure(getCurrentRecords()));
    var actual=captureProjectSnapshot(),difference=projectSnapshotDifference(snapshot,actual);
    if(difference){
      console.warn('[Groot History] 原生渲染后存在内容差异，重新写入快照：',difference);
      writeStoredState();
      actual=captureProjectSnapshot();
      difference=projectSnapshotDifference(snapshot,actual);
    }
    if(difference){
      console.error('[Groot History] 恢复校验失败，首个差异字段：',difference);
      throw Error('恢复后的工程数据未通过全量校验：'+String(difference).slice(0,240));
    }
    multiKeys.clear();selectionAnchor=null;selectionPage=target;api.selectedKey=null;
    store.commit('viewport/setCurrentEditInstanceKey',null);
    if(api.active)renderAll();
    scheduleRender(35);
  }

  api.restoreProjectVersion=async function(id){
    if(historyPreview)return finalizeProjectPreview(id);
    if(previewBusy||historyRecoveryPending||historyBusy||replacementInProgress||restoreInProgress)throw Error('已有工程事务正在执行。');
    restoreInProgress=true;
    var key=activeProjectKey(), backup, applied=false;
    try{
      var old=await historyTransaction(key,false,function(row){if(row.pendingPreview)throw Error('存在未完成的挂起预览，请先处理恢复缓存。');return row.versions.find(function(v){return v.id===id;});});
      if(!old)throw Error('历史版本不存在或已超过缓存限制。');
      validateProjectSnapshot(old.snapshot);
      if(key!==activeProjectKey()||historyDestroyed)throw Error('工程已切换。');
      backup=captureProjectSnapshot();
      /* 正式回滚不自动保存历史；仅用本次事务内存备份处理异常。 */
      if(key!==activeProjectKey()||historyDestroyed)throw Error('工程已切换。');
      applied=true;
      applyProjectSnapshot(old.snapshot,backup.currentPage);
      return {restored:true,versionId:old.id,pageCount:old.snapshot.paths.length};
    }catch(error){
      if(applied){
        try{if(key!==activeProjectKey())throw Error('工程已经切换');applyProjectSnapshot(backup,backup.currentPage);}
        catch(rollbackError){throw Error(error.message+'；自动回滚失败：'+rollbackError.message+'，请保留当前工程并检查缓存版本。');}
      }
      throw error;
    }finally{restoreInProgress=false;}
  };

  /* 原生画布预览：历史版本暂时进入当前工程的 Vuex，编辑事务锁定。
     挂起版本在同一个 IndexedDB 工程行内独立缓存，不进入 versions，不占 30 版名额。
     正常返回/正式回滚才清除此临时恢复记录。页面异常刷新时可取回原工程。 */
  var historyPreview=null,previewBusy=false,previewInternal=false,historyRecoveryPending=false;
  var previewCommitGuard=null,previewDispatchGuard=null,previewOriginalCommit=null,previewOriginalDispatch=null;
  var previewTabId=historyId();
  try{var cachedTabId=sessionStorage.getItem('gd-project-preview-tab');if(cachedTabId)previewTabId=cachedTabId;else sessionStorage.setItem('gd-project-preview-tab',previewTabId);}catch(_){}

  function previewWrite(fn){
    var previous=previewInternal;previewInternal=true;
    try{return fn();}finally{previewInternal=previous;}
  }
  function installPreviewGuards(){
    if(previewCommitGuard)return;
    previewOriginalCommit=store.commit;
    previewCommitGuard=function(type,payload){
      var name=typeof type==='string'?type:type&&type.type||'';
      if(!previewInternal){
        var runtime=name==='viewport/setVueInstances'||(name==='viewport/setCurrentEditInstanceKey'&&(payload==null||payload===''));
        var runtimeState=name==='viewport/setState'&&payload&&Object.keys(payload).every(function(k){return k==='vueInstances'||(k==='currentEditInstanceKey'&&(payload[k]==null||payload[k]===''));});
        /* 画布视图状态不是工程内容：预览时允许缩放、平移、适配与滚动，但不允许修改组件或页面数据。 */
        var viewMutation=/^viewport\/(?:setZoom|updateZoom|setScale|setPan|setOffset|setTransform|setViewportScale|setFit|setScroll)/i.test(name);
        var viewState=name==='viewport/setState'&&payload&&Object.keys(payload).length>0&&Object.keys(payload).every(function(k){return /zoom|scale|pan|offset|transform|scroll|fit/i.test(k);});
        if((/^viewport\//.test(name)&&!runtime&&!runtimeState&&!viewMutation&&!viewState)||/save|publish|submit|deploy/i.test(name)){
          console.warn('[Groot History] 预览期间阻止数据修改：',name);return;
        }
      }
      return previewOriginalCommit.apply(store,arguments);
    };
    store.commit=previewCommitGuard;
    if(typeof store.dispatch==='function'){
      previewOriginalDispatch=store.dispatch;
      previewDispatchGuard=function(type){
        var name=typeof type==='string'?type:type&&type.type||'';
        if(!previewInternal&&/save|publish|submit|deploy|updateProject|deleteProject/i.test(name)){
          console.warn('[Groot History] 预览期间阻止保存操作：',name);return Promise.reject(Error('历史版本预览期间禁止保存或发布。'));
        }
        return previewOriginalDispatch.apply(store,arguments);
      };
      store.dispatch=previewDispatchGuard;
    }
  }
  function uninstallPreviewGuards(){
    if(previewCommitGuard&&store.commit===previewCommitGuard)store.commit=previewOriginalCommit;
    if(previewDispatchGuard&&store.dispatch===previewDispatchGuard)store.dispatch=previewOriginalDispatch;
    previewCommitGuard=null;previewDispatchGuard=null;previewOriginalCommit=null;previewOriginalDispatch=null;
  }
  function previewJournal(key,session,targetId){
    return historyTransaction(key,true,function(row){
      if(row.pendingPreview&&row.pendingPreview.token!==session.token)throw Error('存在其他未完成的版本预览，请先恢复挂起工程。');
      row.pendingPreview={token:session.token,owner:previewTabId,startedAt:session.startedAt,original:session.original,selectedKey:session.selectedKey,targetId:targetId};
      return true;
    });
  }
  function clearPreviewJournal(key,token){
    return historyTransaction(key,true,function(row){
      if(row.pendingPreview&&row.pendingPreview.token!==token)throw Error('挂起工程标识已改变，未清理其他会话的备份。');
      delete row.pendingPreview;return true;
    });
  }
  function releasePreviewSession(){
    var session=historyPreview;
    if(session&&session.shieldRaf!=null)cancelAnimationFrame(session.shieldRaf);
    if(session&&session.host)session.host.remove();
    if(session&&session.drawerHidden)ui.drawer.style.display=session.drawerDisplay;
    if(session&&session.importPanel&&session.importPanel.isConnected)session.importPanel.style.display=session.importDisplay;
    historyPreview=null;uninstallPreviewGuards();updateHistoryPreviewState();
  }
  function restoreSuspendedVersion(session){
    previewWrite(function(){
      applyProjectSnapshot(session.original,session.original.currentPage);
      if(session.selectedKey&&getCurrentRecords()[session.selectedKey]){
        multiKeys=new Set([session.selectedKey]);selectionAnchor=session.selectedKey;api.selectedKey=session.selectedKey;
        store.commit('viewport/setCurrentEditInstanceKey',session.selectedKey);
      }
    });
  }
  async function closeProjectPreview(){
    if(!historyPreview)return false;
    if(previewBusy||restoreInProgress)throw Error('版本切换正在执行，请稍候。');
    previewBusy=true;
    var session=historyPreview;
    try{
      if(session.key!==activeProjectKey())throw Error('工程地址已切换，未向其他工程写入挂起版本。');
      restoreSuspendedVersion(session);
      await clearPreviewJournal(session.key,session.token);
      releasePreviewSession();historyRecoveryPending=false;
      if(historyPanel)await renderHistoryPanel();
      return true;
    }finally{previewBusy=false;updateHistoryPreviewState();if(historyPanel)renderHistoryPanel();}
  }
  function makePreviewLock(session){
    if(session.host)return;
    var host=document.createElement('div');host.id='gd-history-preview';
    host.style.cssText='position:fixed;z-index:2147483646;inset:0;background:transparent;pointer-events:none;cursor:default;font:12px system-ui;color:#263445';
    /* 左栏覆盖只读遮罩，右侧仅锁定属性内容；历史记录、顶栏和画布保持可操作。 */
    var shield=document.createElement('div');
    shield.style.cssText='position:fixed;background:rgba(241,244,248,.58);backdrop-filter:grayscale(.45);pointer-events:auto;cursor:not-allowed;';
    host.appendChild(shield);
    function updatePreviewShields(){
      if(historyPreview!==session||!host.isConnected)return;
      var r=leftHost&&leftHost.getBoundingClientRect();
      if(!r||r.width<=0||r.height<=0)shield.style.display='none';
      else{
        shield.style.display='block';shield.style.left=Math.max(0,r.left)+'px';shield.style.top=Math.max(0,r.top)+'px';
        shield.style.width=Math.max(0,Math.min(window.innerWidth,r.right)-Math.max(0,r.left))+'px';
        shield.style.height=Math.max(0,Math.min(window.innerHeight,r.bottom)-Math.max(0,r.top))+'px';
      }
      session.shieldRaf=requestAnimationFrame(updatePreviewShields);
    }
    document.body.appendChild(host);session.host=host;
    updateHistoryPreviewState();
    if(typeof api.hideImagePreview==='function')api.hideImagePreview();
    session.drawerDisplay=ui.drawer.style.display;session.drawerHidden=true;closeDrawer();ui.drawer.style.display='none';
    ui.highlight.style.display='none';api.highlightReady=false;
    updatePreviewShields();
    var importPanel=document.querySelector('[data-groot-candidate-panel="true"]');
    if(importPanel){session.importPanel=importPanel;session.importDisplay=importPanel.style.display;importPanel.style.display='none';}
  }
  function refreshPreviewPageSelect(){
    var session=historyPreview;if(!session||!session.pageSelect)return;
    var select=session.pageSelect;if(!select.isConnected)return;select.textContent='';
    session.snapshot.paths.forEach(function(path){var option=document.createElement('option');option.value=path;option.textContent=path;select.appendChild(option);});
    select.value=currentPage();
  }
  async function showProjectPreview(id){
    if(historyBusy||previewBusy||replacementInProgress||restoreInProgress||historyRecoveryPending)throw Error('工程事务执行中或存在待恢复的挂起版本，请稍候。');
    if(richPendingKeys.size||richApplyingKeys.size||richAutoTimers.size||richPositionTimers.size)throw Error('特殊字体切图仍在同步，请等待完成后再预览历史版本。');
    if(renameInput||deleteDialog||api.bboxDrag||api.draggedLayer||api.draggedComponent)throw Error('请先结束当前编辑或拖拽操作。');
    previewBusy=true;
    var key=activeProjectKey(),session=historyPreview,first=!session,journalWritten=false;
    try{
      var row=await historyTransaction(key,false,function(entry){return entry.versions.find(function(v){return v.id===id;});});
      if(!row||key!==activeProjectKey()||historyDestroyed)throw Error('历史版本不存在或工程已切换。');
      validateProjectSnapshot(row.snapshot);
      if(first){
        session={key:key,token:historyId(),startedAt:Date.now(),original:captureProjectSnapshot(),selectedKey:selectedKey(),id:null,snapshot:null,host:null};
      }else if(session.key!==key)throw Error('当前工程已切换。');
      var expected=contentFingerprint(captureProjectSnapshot());
      await previewJournal(key,session,id);journalWritten=true;
      if(key!==activeProjectKey()||historyDestroyed||contentFingerprint(captureProjectSnapshot())!==expected)throw Error('挂起备份期间工程内容发生变化，请重试。');
      if(first){
        if(document.activeElement&&typeof document.activeElement.blur==='function')document.activeElement.blur();
        historyPreview=session;installPreviewGuards();makePreviewLock(session);
      }
      session.id=id;session.snapshot=row.snapshot;
      var path=currentPage();
      previewWrite(function(){applyProjectSnapshot(row.snapshot,path);});
      refreshPreviewPageSelect();
      if(historyPanel)await renderHistoryPanel();
      return {previewing:true,versionId:id,pageCount:row.snapshot.paths.length};
    }catch(error){
      if(journalWritten){
        try{
          if(historyPreview===session){restoreSuspendedVersion(session);}
          await clearPreviewJournal(key,session.token);
          if(historyPreview===session)releasePreviewSession();
        }catch(recoveryError){historyRecoveryPending=true;throw Error(error.message+'；挂起工程仍已保存在恢复缓存，自动返回失败：'+recoveryError.message);}
      }
      throw error;
    }finally{previewBusy=false;updateHistoryPreviewState();if(historyPanel)renderHistoryPanel();}
  }
  api.previewProjectVersion=showProjectPreview;
  api.closeProjectPreview=closeProjectPreview;
  api.isProjectPreview=function(){return !!(historyPreview||previewBusy||historyRecoveryPending);};

  async function finalizeProjectPreview(id){
    if(!historyPreview||historyPreview.id!==id)throw Error('请选择要回滚的预览版本。');
    var session=historyPreview;
    if(previewBusy||historyBusy||replacementInProgress||restoreInProgress)throw Error('已有工程事务正在执行。');
    restoreInProgress=true;
    try{
      if(session.key!==activeProjectKey())throw Error('当前工程已切换。');
      if(projectSnapshotDifference(session.snapshot,captureProjectSnapshot())){
        previewWrite(function(){applyProjectSnapshot(session.snapshot,currentPage());});
      }
      /* 正式保留原生当前画布内容，不再重放同一版本，也不创建历史版本。 */
      await clearPreviewJournal(session.key,session.token);
      releasePreviewSession();historyRecoveryPending=false;
      return {restored:true,versionId:id,pageCount:session.snapshot.paths.length};
    }finally{restoreInProgress=false;updateHistoryPreviewState();if(historyPanel)renderHistoryPanel();}
  }
  /* 异常刷新或关闭：不自动覆盖可能已变化的外部工程，由用户明确选择恢复临时挂起版本。 */
  async function checkPendingProjectPreview(){
    var key=activeProjectKey();
    var pending=await historyTransaction(key,false,function(row){return row.pendingPreview||null;});
    if(!pending||historyDestroyed||key!==activeProjectKey()||historyPreview)return;
    historyRecoveryPending=true;
    try{
      var current=captureProjectSnapshot();
      if(pending.owner===previewTabId&&!projectSnapshotDifference(pending.original,current)){
        await clearPreviewJournal(key,pending.token);historyRecoveryPending=false;return;
      }
    }catch(_){}
    console.warn('[Groot History] 检测到未完成的版本预览，请在版本历史中恢复挂起工程。');
  }
  api.recoverPendingProjectPreview=async function(discard){
    if(historyPreview||previewBusy||restoreInProgress||replacementInProgress||historyBusy)throw Error('已有工程事务正在执行。');
    previewBusy=true;
    var key=activeProjectKey(),backup;
    try{
      var pending=await historyTransaction(key,false,function(row){return row.pendingPreview||null;});
      if(!pending){historyRecoveryPending=false;return false;}
      if(key!==activeProjectKey())throw Error('当前工程已切换。');
      if(!discard){
        backup=captureProjectSnapshot();
        try{applyProjectSnapshot(pending.original,pending.original.currentPage);}
        catch(error){applyProjectSnapshot(backup,backup.currentPage);throw error;}
      }
      await clearPreviewJournal(key,pending.token);historyRecoveryPending=false;
      return true;
    }finally{previewBusy=false;}
  };
  function previewBeforeUnload(event){
    if(!historyPreview&&!previewBusy)return;
    event.preventDefault();event.returnValue='';
  }
  window.addEventListener('beforeunload',previewBeforeUnload);
  api.cleanupFns.push(function(){window.removeEventListener('beforeunload',previewBeforeUnload);uninstallPreviewGuards();});

  api.deleteProjectVersion=async function(id){
    if(historyPreview&&historyPreview.id===id)throw Error('请先返回当前工程，再删除正在预览的版本。');
    if(previewBusy||historyRecoveryPending||historyBusy||replacementInProgress||restoreInProgress)throw Error('已有工程事务正在执行。');
    historyBusy=true;
    try{
      var key=activeProjectKey();
      var result=await historyTransaction(key,true,function(row){
        var count=row.versions.length;row.versions=row.versions.filter(function(v){return v.id!==id;});
        if(count===row.versions.length)throw Error('历史版本不存在。');
        return {deleted:true,versionId:id};
      });
      return result;
    }finally{historyBusy=false;}
  };
  var historyReasons={manual:'手动',auto:'自动', 'before-import':'覆盖前','before-restore':'恢复前'};
  var inspectorTab='design',historyRenderId=0,historySplitStop=null;
  var historyWorkspace=$('.gd-history-workspace',ui.right);
  var historySplit=$('.gd-history-splitter',ui.right);
  var historyShare=.7;
  try{var savedShare=Number(localStorage.getItem('gd-history-split-v1'));if(savedShare>=.2&&savedShare<=.9)historyShare=savedShare;}catch(_){}
  function applyHistoryShare(value,persist){
    var height=historyWorkspace.clientHeight||400;
    var topMin=window.innerHeight<=420?100:160,bottomMin=window.innerHeight<=420?40:70;
    var low=Math.min(.9,Math.max(.2,topMin/height)),high=Math.max(low,Math.min(.9,1-(bottomMin+6)/height));
    historyShare=Math.max(low,Math.min(high,value));
    historyWorkspace.style.setProperty('--gd-history-share',(historyShare*100)+'%');
    historySplit.setAttribute('aria-valuemin',String(Math.round(low*100)));
    historySplit.setAttribute('aria-valuemax',String(Math.round(high*100)));
    historySplit.setAttribute('aria-valuenow',String(Math.round(historyShare*100)));
    if(persist)try{localStorage.setItem('gd-history-split-v1',String(historyShare));}catch(_){}
  }
  function updateHistoryPreviewState(){
    var locked=!!(historyPreview||previewBusy);
    if(locked){closeDesignPresetPopover();closeImageTools();}
    ui.right.classList.toggle('is-history-preview',locked);
    inspectorBody.inert=locked;
    inspectorBody.setAttribute('aria-disabled',String(locked));
    var notice=$('.gd-preview-notice',ui.right);
    notice.hidden=!historyPreview||inspectorTab==='history';
  }
  function setInspectorTab(name){
    closeDesignPresetPopover();
    inspectorTab=name==='history'?'history':'design';
    inspectorBody.hidden=inspectorTab!=='design';
    historyWorkspace.hidden=inspectorTab!=='history';
    $$('.gd-inspector-tabs button',ui.right).forEach(function(button){
      var active=button.dataset.inspectorTab===inspectorTab;
      button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;
    });
    updateHistoryPreviewState();
    if(inspectorTab==='history'){applyHistoryShare(historyShare,false);renderHistoryPanel();}
  }
  function closeHistoryPanel(){setInspectorTab('design');}
  $$('.gd-inspector-tabs button',ui.right).forEach(function(button){
    button.addEventListener('click',function(){setInspectorTab(button.dataset.inspectorTab);});
    button.addEventListener('keydown',function(event){
      if(['ArrowLeft','ArrowRight','Home','End'].indexOf(event.key)<0)return;
      event.preventDefault();
      var name=event.key==='Home'?'design':event.key==='End'?'history':(inspectorTab==='design'?'history':'design');
      setInspectorTab(name);$('[data-inspector-tab="'+name+'"]',ui.right).focus();
    });
  });
  $('.gd-preview-return',ui.right).addEventListener('click',function(){closeProjectPreview().catch(function(error){window.alert(error.message);});});
  historySplit.addEventListener('pointerdown',function(event){
    if(event.button!==0)return;
    event.preventDefault();
    if(historySplitStop)historySplitStop();
    var start=event.clientY,initial=$('.gd-version-section',ui.right).getBoundingClientRect().height,total=historyWorkspace.clientHeight;
    function move(e){if(total>0)applyHistoryShare((initial+e.clientY-start)/total,false);}
    function stop(){
      document.removeEventListener('pointermove',move);document.removeEventListener('pointerup',stop);document.removeEventListener('pointercancel',stop);
      historySplitStop=null;applyHistoryShare(historyShare,true);
    }
    historySplitStop=stop;
    document.addEventListener('pointermove',move);document.addEventListener('pointerup',stop);document.addEventListener('pointercancel',stop);
  });
  historySplit.addEventListener('keydown',function(event){
    if(['ArrowUp','ArrowDown','Home','End'].indexOf(event.key)<0)return;
    event.preventDefault();applyHistoryShare(event.key==='Home'?0:event.key==='End'?1:historyShare+(event.key==='ArrowUp'?-.05:.05),true);
  });
  function historyResize(){if(inspectorTab==='history')applyHistoryShare(historyShare,false);}
  window.addEventListener('resize',historyResize);
  api.cleanupFns.push(function(){if(historySplitStop)historySplitStop();window.removeEventListener('resize',historyResize);});
  historyPanel=$('.gd-history-panel',ui.right);
  function historyAction(text,action,primary){
    var button=document.createElement('button');button.type='button';button.textContent=text;
    button.className='gd-history-action'+(primary?' gd-history-primary':'');button.onclick=action;return button;
  }
  function historyControlsBusy(){return !!(previewBusy||historyBusy||replacementInProgress||restoreInProgress);}
  async function renderHistoryPanel(){
    if(!historyPanel||historyDestroyed)return;
    var pop=historyPanel,key=activeProjectKey(),renderId=++historyRenderId;
    var oldList=$('.gd-history-list',pop),scroll=oldList?oldList.scrollTop:0;
    try{
      var results=await Promise.all([api.getProjectVersions(),api.getProjectHistorySettings()]);
      if(historyDestroyed||historyRenderId!==renderId||key!==activeProjectKey())return;
      pop.textContent='';
      $('.gd-history-count',ui.right).textContent=results[0].length+' / '+PROJECT_HISTORY_LIMIT;
      var busy=historyControlsBusy(),locked=!!(historyPreview||previewBusy||historyRecoveryPending),fixed=document.createElement('div');
      fixed.className='gd-history-fixed';
      var tools=document.createElement('div');tools.className='gd-history-tools';
      var save=historyAction('保存版本',async function(){
        save.disabled=true;
        try{await api.saveProjectVersion();}catch(error){window.alert('保存版本失败：'+error.message);}
        finally{renderHistoryPanel();}
      },true);
      save.title='Ctrl/⌘ + Alt + S';save.disabled=locked||busy;tools.appendChild(save);
      var label=document.createElement('label');label.appendChild(document.createTextNode('自动保存'));
      var interval=document.createElement('select');interval.setAttribute('aria-label','版本自动保存间隔');
      [0,1,3,5,10,15,30,60].forEach(function(n){var option=document.createElement('option');option.value=n;option.textContent=n?n+' 分钟':'关闭';interval.appendChild(option);});
      interval.value=results[1].autoMinutes;interval.disabled=locked||busy;
      interval.onchange=async function(){interval.disabled=true;try{await api.setProjectHistoryInterval(Number(interval.value));}catch(error){window.alert(error.message);}finally{renderHistoryPanel();}};
      label.appendChild(interval);tools.appendChild(label);fixed.appendChild(tools);
      var current=document.createElement('div');current.className='gd-version-current';
      var currentTitle=document.createElement('span');currentTitle.textContent='当前版本';current.appendChild(currentTitle);
      if(historyPreview){var back=historyAction('返回当前版本',function(){closeProjectPreview().catch(function(error){window.alert('返回失败：'+error.message);});});back.disabled=busy;current.appendChild(back);}
      fixed.appendChild(current);
      if(historyRecoveryPending){
        var recover=historyAction('恢复挂起工程',async function(){
          if(!window.confirm('恢复异常中断时挂起的原工程？当前工程内容将被替换。'))return;
          recover.disabled=true;
          try{await api.recoverPendingProjectPreview(false);}catch(error){window.alert(error.message);}finally{renderHistoryPanel();}
        },true);
        var discard=historyAction('放弃挂起备份',async function(){
          if(!window.confirm('确定放弃挂起备份？不会修改当前工程，备份将无法找回。'))return;
          discard.disabled=true;
          try{await api.recoverPendingProjectPreview(true);}catch(error){window.alert(error.message);}finally{renderHistoryPanel();}
        });
        recover.disabled=discard.disabled=busy;fixed.append(recover,discard);
      }
      pop.appendChild(fixed);
      var list=document.createElement('div');list.className='gd-history-list';pop.appendChild(list);
      if(!results[0].length){var empty=document.createElement('div');empty.className='gd-empty';empty.textContent='暂无版本历史';list.appendChild(empty);}
      results[0].forEach(function(item){
        var selected=!!(historyPreview&&historyPreview.id===item.id);
        var wrap=document.createElement('div');wrap.className='gd-version-item'+(selected?' is-preview':'');
        var row=document.createElement('div');row.className='gd-version-row';row.setAttribute('role','button');row.tabIndex=0;
        row.setAttribute('aria-disabled',String(busy||historyRecoveryPending));row.setAttribute('aria-pressed',String(selected));
        var time=document.createElement('div');time.className='gd-version-time';time.textContent=new Date(item.createdAt).toLocaleString();
        var meta=document.createElement('div');meta.className='gd-version-meta';
        var summary=document.createElement('span');summary.textContent=(historyReasons[item.reason]||item.reason)+' · '+item.pageCount+' 个页面';meta.appendChild(summary);
        if(selected){
          var session=historyPreview,page=document.createElement('select');page.className='gd-version-page';page.setAttribute('aria-label','预览页面');
          session.snapshot.paths.forEach(function(path){var option=document.createElement('option');option.value=path;option.textContent=path;page.appendChild(option);});
          page.value=currentPage();page.disabled=busy;session.pageSelect=page;
          page.onclick=function(e){e.stopPropagation();};page.onkeydown=function(e){e.stopPropagation();};
          page.onchange=function(){if(historyControlsBusy()||historyPreview!==session)return;try{previewWrite(function(){applyProjectSnapshot(session.snapshot,page.value);});refreshPreviewPageSelect();}catch(error){window.alert('预览页面切换失败：'+error.message);refreshPreviewPageSelect();}};
          meta.appendChild(page);
        }
        row.append(time,meta);row.title=item.paths.join('\n');
        row.onclick=async function(event){
          if(event&&event.target&&event.target.closest&&event.target.closest('select'))return;
          if(historyControlsBusy()||historyRecoveryPending||selected)return;
          row.setAttribute('aria-disabled','true');
          try{await showProjectPreview(item.id);}catch(error){window.alert('预览失败：'+error.message);}
          finally{renderHistoryPanel();}
        };
        row.onkeydown=function(event){if(event.target!==row)return;if(event.key==='Enter'||event.key===' '){event.preventDefault();row.onclick(event);}};
        wrap.appendChild(row);
        if(selected){
          var use=historyAction('使用此版本',async function(){
            if(historyControlsBusy()||!historyPreview||historyPreview.id!==item.id)return;
            if(!window.confirm('确定使用此版本替换当前工程？'))return;
            use.disabled=true;
            try{await api.restoreProjectVersion(item.id);}catch(error){window.alert('使用版本失败：'+error.message);}finally{renderHistoryPanel();}
          },true);use.classList.add('gd-version-use');use.disabled=busy||historyRecoveryPending;wrap.appendChild(use);
        }else{
          var del=historyAction('×',async function(){
            if(historyControlsBusy()||historyRecoveryPending)return;
            if(!window.confirm('确定删除此历史版本？删除后无法恢复。'))return;
            del.disabled=true;try{await api.deleteProjectVersion(item.id);}catch(error){window.alert('删除失败：'+error.message);}finally{renderHistoryPanel();}
          });
          del.className='gd-version-delete';del.title='删除此历史版本';del.setAttribute('aria-label','删除历史版本 '+time.textContent);del.disabled=busy||historyRecoveryPending;wrap.appendChild(del);
        }
        list.appendChild(wrap);
      });
      list.scrollTop=scroll;
      var foot=document.createElement('div');foot.className='gd-history-footer';foot.textContent='最近 '+results[0].length+' / '+PROJECT_HISTORY_LIMIT+' 版 · 本浏览器缓存';pop.appendChild(foot);
      updateHistoryPreviewState();
    }catch(error){
      if(historyRenderId===renderId&&!historyDestroyed){
        pop.textContent='读取失败：'+error.message;
        pop.appendChild(historyAction('重试',function(){renderHistoryPanel();}));
      }
    }
  }
  function historyShortcut(e){
    if(!api.active||historyPreview||e.repeat||!(e.ctrlKey||e.metaKey)||!e.altKey||e.shiftKey||String(e.key).toLowerCase()!=='s')return;
    e.preventDefault();e.stopImmediatePropagation();
    api.saveProjectVersion().then(function(){if(historyPanel)renderHistoryPanel();if(historyButton){historyButton.title='版本已保存';setTimeout(function(){if(historyButton)historyButton.title='工程版本历史';},1500);}}).catch(function(error){window.alert('保存版本失败：'+error.message);});
  }
  async function resetHistoryAutoTimer(){
    clearInterval(historyAutoTimer);historyAutoTimer=null;
    if(historyDestroyed)return;
    var key=activeProjectKey(),settings=await api.getProjectHistorySettings();
    if(historyDestroyed||key!==activeProjectKey())return;
    if(settings.autoMinutes>0)historyAutoTimer=setInterval(function(){
      if(historyDestroyed||document.hidden||historyBusy||replacementInProgress||restoreInProgress||historyPreview||previewBusy||historyRecoveryPending)return;
      if(key!==activeProjectKey()){resetHistoryAutoTimer().catch(function(e){console.warn('[Groot History]',e);});return;}
      api.saveProjectVersion('auto').then(function(r){if(r.saved&&historyPanel)renderHistoryPanel();}).catch(function(error){console.warn('[Groot History] 自动保存失败',error);});
    },settings.autoMinutes*60000);
  }
  window.addEventListener('keydown',historyShortcut,true);
  api.cleanupFns.push(function(){
    historyDestroyed=true;historyRenderId++;clearInterval(historyAutoTimer);window.removeEventListener('keydown',historyShortcut,true);
    if(historyDbPromise)historyDbPromise.then(function(db){db.close();}).catch(function(){});
  });
  historyRecoveryPending=true;
  checkPendingProjectPreview().then(function(){if(!historyPreview){return historyTransaction(activeProjectKey(),false,function(row){return !!row.pendingPreview;}).then(function(pending){historyRecoveryPending=pending;});}}).then(function(){renderHistoryPanel();return resetHistoryAutoTimer();}).catch(function(error){historyRecoveryPending=false;renderHistoryPanel();console.warn('[Groot History] 初始化失败',error);});

  /* 真实组件实例化之前的无副作用检查，不生成临时图层，也不写入历史。 */
  function prepareImportTree(spec, allowEmpty) {
    if (!spec || !Array.isArray(spec.nodes) || !Array.isArray(spec.roots) || spec.roots.length !== 1) throw Error('覆盖必须包含唯一导入根容器。');
    var copy = JSON.parse(JSON.stringify(spec));
    var rootId = String(copy.roots[0]), byId = new Map(), children = new Map();
    copy.nodes.forEach(function (node) {
      if (!node || node.id == null || !String(node.id) || !node.componentKey) throw Error('候选组件缺少 ID 或类型。');
      var id = String(node.id);
      if (byId.has(id)) throw Error('候选组件 ID 重复：' + id);
      byId.set(id, node);
      if (!findComponentSetting(String(node.componentKey))) throw Error('找不到原生组件定义：' + node.componentKey);
      if (node.parentId != null) {
        var pid = String(node.parentId);
        if (!node.slotName) throw Error('子节点缺少目标槽位：' + id);
        if (!children.has(pid)) children.set(pid, []);
        children.get(pid).push(node);
      }
      if (node.tabEntries != null && (!Array.isArray(node.tabEntries) || node.componentKey !== 'liveGrootIegTabs' || node.tabEntries.length < 2 || node.tabEntries.length > 10)) throw Error('无效的 Tab 配置：' + id);
    });
    var importedRoot = byId.get(rootId);
    if (!importedRoot || importedRoot.parentId != null || importedRoot.componentKey !== 'groot-div') throw Error('候选根节点必须为无父级的 groot-div。');
    copy.nodes.forEach(function (node) {
      if (String(node.id) !== rootId && (node.parentId == null || !byId.has(String(node.parentId)))) throw Error('候选节点未连接到根容器：' + node.id);
    });
    var direct = (children.get(rootId) || []).slice().sort(function(a,b){return Number(a.index||0)-Number(b.index||0);});
    if (!direct.length && !allowEmpty) throw Error('候选根容器为空，禁止覆盖以免清空原项目。');
    if (direct.some(function(node){return node.slotName !== 'default';})) throw Error('导入根容器包含非 default 槽位，不能安全剥离。');
    var visited = new Set(), queue = [rootId];
    while (queue.length) {
      var id = queue.pop();
      if (visited.has(id)) throw Error('候选组件树存在循环或重复挂载：' + id);
      visited.add(id);
      (children.get(id) || []).forEach(function(node){queue.push(String(node.id));});
    }
    if (visited.size !== copy.nodes.length) throw Error('候选组件树包含孤立节点或循环。');
    return {importRoot:importedRoot,tree:{version:copy.version,schema:copy.schema,mode:copy.mode,roots:direct.map(function(n){return String(n.id);}),
      nodes:copy.nodes.filter(function(n){return String(n.id)!==rootId;}).map(function(n){if(String(n.parentId)===rootId)n.parentId=null;return n;})}};
  }
  function prepareReplacementTarget(importPlan) {
    var records = getCurrentRecords(), rootKey = pageRootKey(records);
    var rootRecord = rootKey && records[rootKey];
    if (!rootRecord || rootRecord.grootKey !== 'groot-div') throw Error('无法唯一识别当前页面的 groot-div 根容器。');
    var slotName = 'default', rawSlot = slotValueFor(rootRecord, slotName);
    var rootArray = slotArray(rawSlot), needsDefaultSlot = !rootArray;
    if(needsDefaultSlot){
      if(rawSlot!=null)throw Error('当前根容器 default 槽位格式异常：'+currentPage());
      var unmounted=Object.keys(records).filter(function(key){return key!==rootKey&&records[key]&&String(records[key].parentInstanceKey||'')===String(rootKey);});
      if(unmounted.length)throw Error('当前根容器缺少 default 槽位，但已有 '+unmounted.length+' 个直属子图层，禁止覆盖以免丢失挂载关系：'+currentPage());
      rootArray=[];
    }
    if (slotNames(rootRecord).some(function(name){return name !== slotName && (slotArray(slotValueFor(rootRecord,name)) || []).length;})) throw Error('当前根容器存在其他非空槽位，禁止不完整覆盖。');
    var oldRoots = rootArray.map(String);
    if (new Set(oldRoots).size !== oldRoots.length || oldRoots.some(function(key){return !records[key] || String(records[key].parentInstanceKey) !== String(rootKey);})) throw Error('当前根容器的子节点关系异常，禁止覆盖。');
    return Object.assign({},importPlan,{page:currentPage(),rootKey:rootKey,slotName:slotName,oldRoots:oldRoots,needsDefaultSlot:needsDefaultSlot});
  }
  /* 原生新建 groot-div 根容器允许暂未生成 default。
     预检不修改工程；仅在覆盖前历史已经落库的事务内补齐空槽位。 */
  function initializeReplacementRootSlot(plan){
    if(!plan.needsDefaultSlot)return;
    if(currentPage()!==plan.page)throw Error('初始化根槽位时页面已经切换。');
    var latest=prepareReplacementTarget(plan);
    if(!latest.needsDefaultSlot)return;
    var records=cloneStructure(getCurrentRecords()),record=records[plan.rootKey];
    if(!record||record.grootKey!=='groot-div')throw Error('初始化根槽位时根容器已改变。');
    var slots=recordSlots(record);
    if(!slots){record.slots={};slots=record.slots;}
    if(slots instanceof Map)slots.set('default',[]);
    else slots.default=[];
    store.commit('viewport/setInstanceSetting',records);
    if(!slotArray(slotValueFor(getCurrentRecords()[plan.rootKey],'default')))throw Error('根容器 default 槽位初始化未生效：'+plan.page);
    plan.needsDefaultSlot=false;
  }
  function prepareReplacement(spec) {return prepareReplacementTarget(prepareImportTree(spec,false));}
  api.validateReplacement = function(spec) {
    var plan = prepareReplacement(spec);
    return {page:plan.page,rootKey:plan.rootKey,nodeCount:plan.tree.nodes.length,rootCount:plan.tree.roots.length};
  };

  function writeReplacementSlot(record, name, children) {
    var slots = recordSlots(record), prior = slotValueFor(record,name);
    var value = prior && !Array.isArray(prior) && Array.isArray(prior.children) ? Object.assign({},prior,{children:children}) : children;
    if (slots instanceof Map) slots.set(name,value); else slots[name] = value;
  }
  function notifyReplacement(options, stage) {
    if (typeof options.onProgress === 'function') {
      try { options.onProgress(stage); } catch (error) { console.warn('[Groot Design] 覆盖进度回调失败',error); }
    }
  }

  /* 原生工程 JSON：每页一棵树，先无副作用预检全部页面，再完成一次工程级事务。 */
  function prepareProjectReplacement(spec) {
    if(!spec||!Array.isArray(spec.nodes)||!Array.isArray(spec.pageGroups)||!spec.pageGroups.length)throw Error('候选工程缺少页面结构。');
    if(!api.active||historyPreview||previewBusy||historyRecoveryPending||replacementInProgress||restoreInProgress||historyBusy)throw Error('工程事务执行中，暂不能覆盖。');
    var required=['initPages','initViewport','setState','setGlobalData','updateLanguageGlobalData','addInstance','setInstanceSetting','setCurrentEditInstanceKey','deleteLanguageInstance','deletePage','deleteLanguagePage'];
    if(required.some(function(name){return !store._mutations['viewport/'+name];}))throw Error('缺少原生页面覆盖接口，未修改工程。');
    var existingPaths=getPagePaths(),paths=[],plans=[],used=new Set(),pageIds=new Set();
    spec.pageGroups.forEach(function(group){
      var path=group.path;
      if(typeof path!=='string'||path.charAt(0)!=='/'||/\s/.test(path)||paths.indexOf(path)>=0)throw Error('候选页面路径无效或重复：'+path);
      paths.push(path);
      var nodes=spec.nodes.filter(function(n){return n.pagePath===path;});
      nodes.forEach(function(node){var id=String(node.id);if(used.has(id))throw Error('候选节点 ID 重复：'+id);used.add(id);});
      var plan=prepareImportTree({version:spec.version,schema:spec.schema,mode:spec.mode,nodes:nodes,roots:group.roots},true);
      var data=group.globalData;
      if(data!=null&&(typeof data!=='object'||Array.isArray(data)))throw Error('页面配置格式无效：'+path);
      if(data&&data.pageId!=null){var id=String(data.pageId);if(pageIds.has(id))throw Error('候选 pageId 重复：'+id);pageIds.add(id);}
      var eventData=group.grootEventRelation;
      if(eventData!=null&&(typeof eventData!=='object'||Array.isArray(eventData)))throw Error('页面事件关系格式无效：'+path);
      /* 样本中事件关系均为空。非空关系需要明确原生数据写入与新实例引用映射，不能悄悄丢弃。 */
      if(eventData&&Object.keys(eventData).length)throw Error('页面 '+path+' 含非空 grootEventRelation，当前尚未验证其原生写入接口，已停止覆盖以免丢失事件。');
      plans.push(Object.assign(plan,{path:path,globalData:data==null?null:cloneProjectData(data),eventData:eventData}));
    });
    if(used.size!==spec.nodes.length)throw Error('候选工程含未归属页面的组件。');
    if(existingPaths.indexOf('/home')>=0&&paths.indexOf('/home')<0)throw Error('候选工程缺少原生必需的 /home 页面。');
    return {paths:paths,plans:plans,removedPaths:existingPaths.filter(function(path){return paths.indexOf(path)<0;}),nodeCount:spec.nodes.length};
  }
  api.validateProjectReplacement=function(spec){
    var plan=prepareProjectReplacement(spec);
    return {paths:plan.paths,removedPaths:plan.removedPaths,nodeCount:plan.nodeCount};
  };
  function selectReplacementPage(path){
    if(currentPage()!==path)store.commit('viewport/setState',{currentPage:path});
    if(currentPage()!==path)throw Error('无法切换到目标页面：'+path);
    multiKeys.clear();selectionAnchor=null;selectionPage=path;api.selectedKey=null;
    store.commit('viewport/setCurrentEditInstanceKey',null);
  }
  function writeReplacementGlobalData(path,data){
    var languageWritten=false;
    var stopTrace=store.subscribe(function(m){if(m.type==='viewport/updateLanguageGlobalData'&&m.payload&&m.payload.page===path)languageWritten=true;});
    try{
      store.commit('viewport/setGlobalData',{value:cloneProjectData(data)});
      if(!languageWritten)store.commit('viewport/updateLanguageGlobalData',{page:path,data:cloneProjectData(data)});
    }finally{stopTrace();}
    var actual=getPageDataFrom(vp.globalData,path);
    /* 原生 globalData 支持按页面的 Map/字典；只在可识别时校验源配置未丢失。 */
    if(actual&&typeof actual==='object'&&Object.keys(data).some(function(k){return historyFingerprint(actual[k])!==historyFingerprint(data[k]);}))throw Error('页面配置写入校验失败：'+path);
  }
  function ensureReplacementPage(plan){
    var path=plan.path,created=getPagePaths().indexOf(path)<0;
    if(created){
      store.commit('viewport/initPages',{path:path,instanceSettings:{}});
      if(getPagePaths().indexOf(path)<0)throw Error('原生页面注册失败：'+path);
    }
    selectReplacementPage(path);
    if(plan.globalData!=null)writeReplacementGlobalData(path,plan.globalData);
    else if(created)writeReplacementGlobalData(path,{title:path.slice(1),pId:'',share:{showTitle:'',showSubTitle:'',url:'',title:'',desc:'',imageUrl:'',outsideActivityImage:'',insideActivityImage:'',bannerImage:''},pageId:nextPageId()});
    if(created){
      store.commit('viewport/initViewport');
      if(currentPage()!==path)throw Error('页面初始化期间发生切换：'+path);
      if(!Object.keys(getCurrentRecords()).length)store.commit('viewport/addInstance',{componentSetting:findComponentSetting('groot-div')});
    }
    if(!pageRootKey(getCurrentRecords()))throw Error('页面根容器未成功初始化：'+path);
  }
  function replaceOneProjectPage(sourcePlan){
    ensureReplacementPage(sourcePlan);
    var plan=prepareReplacementTarget(sourcePlan);
    initializeReplacementRootSlot(plan);
    var before=getCurrentRecords();
    var removeKeys=subtreeKeys(plan.oldRoots,before);
    var result={roots:[],mapping:new Map()};
    var rootSource=plan.importRoot.sourceKey;
    var rootMap=new Map();
    if(rootSource!=null)rootMap.set(String(rootSource),plan.rootKey);
    if(plan.tree.nodes.length){
      result=api.instantiateLayerTreePhased(plan.tree,{
        sourceKeyMapping:rootMap,
        resolveRootDestination:function(){return {parentKey:plan.rootKey,slotName:plan.slotName,index:plan.oldRoots.length};}
      });
    }
    if(result.roots.length!==plan.tree.roots.length||result.roots.some(function(k){return !k||!getCurrentRecords()[k];}))throw Error('页面组件实例化不完整：'+plan.page);
    var sourceMapping=new Map(rootMap);
    plan.tree.nodes.forEach(function(node){if(node.sourceKey!=null)sourceMapping.set(String(node.sourceKey),result.mapping.get(String(node.id)));});
    applyImportedNodeParams(plan.rootKey,remapImportedNode(plan.importRoot,sourceMapping),!!plan.importRoot.nativeRecord);
    var latest=cloneStructure(getCurrentRecords()),parent=latest[plan.rootKey];
    if(!parent||removeKeys.indexOf(plan.rootKey)>=0||result.roots.some(function(k){return removeKeys.indexOf(k)>=0;}))throw Error('页面覆盖范围异常：'+plan.page);
    writeReplacementSlot(parent,plan.slotName,result.roots.slice());
    removeKeys.forEach(function(k){delete latest[k];});
    store.commit('viewport/setInstanceSetting',latest);
    removeKeys.forEach(function(k){store.commit('viewport/deleteLanguageInstance',k);});
    var actual=getCurrentRecords();
    if(Object.keys(actual).length!==plan.tree.nodes.length+1||!actual[plan.rootKey]||removeKeys.some(function(k){return !!actual[k];})||
       result.roots.some(function(k){return !actual[k];})||historyFingerprint(slotArray(slotValueFor(actual[plan.rootKey],plan.slotName)).map(String))!==historyFingerprint(result.roots.map(String)))throw Error('页面覆盖提交校验失败：'+plan.page);
    return {roots:result.roots,removedCount:removeKeys.length};
  }
  api.replaceProjectPages=async function(spec,options){
    options=options||{};
    var plan=prepareProjectReplacement(spec),key=activeProjectKey(),backup,selectedBefore,saved=false,started=false;
    replacementInProgress=true;
    try{
      backup=captureProjectSnapshot();selectedBefore=selectedKey();
      notifyReplacement(options,'saving-history');
      var receipt=await storeProjectVersion(key,backup,'before-import');
      if(!receipt||receipt.saved!==true||!receipt.versionId)throw Error('工程历史版本未保存成功，已停止覆盖。');
      saved=true;
      if(historyDestroyed||window[GLOBAL_KEY]!==api||key!==activeProjectKey()||currentPage()!==backup.currentPage||contentFingerprint(captureProjectSnapshot())!==contentFingerprint(backup))throw Error('历史保存期间工程内容或页面发生变化，请重新确认。');
      notifyReplacement(options,'replacing');started=true;
      var roots=[],removedCount=0;
      plan.plans.forEach(function(pagePlan){
        var result=replaceOneProjectPage(pagePlan);
        roots.push.apply(roots,result.roots);removedCount+=result.removedCount;
      });
      var target=plan.paths.indexOf(backup.currentPage)>=0?backup.currentPage:(plan.paths.indexOf('/home')>=0?'/home':plan.paths[0]);
      selectReplacementPage(target);
      /* 等所有来源页面都创建验证成功后才删除目标独有页面。 */
      plan.removedPaths.forEach(function(path){
        var r=asPageRecords(getPageDataFrom(vp.instanceSetting,path));removedCount+=Object.keys(r||{}).length;
        store.commit('viewport/deleteLanguagePage',path);store.commit('viewport/deletePage',path);
      });
      var actual=captureProjectSnapshot();
      if(actual.paths.length!==plan.paths.length||plan.paths.some(function(path){return actual.paths.indexOf(path)<0;}))throw Error('覆盖后的工程页面集合不一致。');
      plan.plans.forEach(function(pagePlan){
        var actualConfig=getPageDataFrom(actual.data.globalData,pagePlan.path);
        if(pagePlan.globalData&&actualConfig&&typeof actualConfig==='object'&&Object.keys(pagePlan.globalData).some(function(k){return historyFingerprint(actualConfig[k])!==historyFingerprint(pagePlan.globalData[k]);}))throw Error('覆盖后的页面配置未通过校验：'+pagePlan.path);
        var actualEvents=getPageDataFrom(actual.data.grootEventRelation,pagePlan.path);
        if(pagePlan.eventData&&actualEvents&&typeof actualEvents==='object'&&Object.keys(actualEvents).length)throw Error('原页面事件关系未清理：'+pagePlan.path);
      });
      if(api.active)renderAll();scheduleRender(35);
      return {roots:roots,removedCount:removedCount,pageCount:plan.paths.length,historyVersionId:receipt.versionId};
    }catch(error){
      if(started){
        try{
          if(key!==activeProjectKey())throw Error('工程地址已改变，禁止向其他工程回滚。');
          applyProjectSnapshot(backup,backup.currentPage);
          if(selectedBefore&&getCurrentRecords()[selectedBefore]){
            multiKeys=new Set([selectedBefore]);selectionAnchor=selectedBefore;api.selectedKey=selectedBefore;store.commit('viewport/setCurrentEditInstanceKey',selectedBefore);
          }
        }catch(rollbackError){throw Error(error.message+'；工程自动恢复失败：'+rollbackError.message+'，请使用覆盖前历史版本恢复。');}
      }
      throw Error(error.message+(saved?(started?'；原工程已恢复，覆盖前历史仍保留。':'；尚未修改工程，覆盖前历史仍保留。'):''));
    }finally{replacementInProgress=false;if(historyPanel)renderHistoryPanel();}
  };

  /* 覆盖当前页：工程历史保存确认后才执行原生实例化。 */
  api.replaceCurrentRootContents = async function (spec, options) {
    options = options || {};
    if (historyPreview || previewBusy || historyRecoveryPending || replacementInProgress || restoreInProgress || historyBusy) throw Error('已有工程事务正在执行，请稍候。');
    var plan = prepareReplacement(spec);
    replacementInProgress = true;
    var saved = false, started = false, backup, selectedBefore;
    var key = activeProjectKey();
    try {
      backup = captureProjectSnapshot();
      selectedBefore = selectedKey();
      notifyReplacement(options,'saving-history');
      var receipt = await storeProjectVersion(key,backup,'before-import');
      if (!receipt || receipt.saved !== true || !receipt.versionId) throw Error('工程历史版本未保存成功，已停止覆盖。');
      saved = true;
      if (historyDestroyed || window[GLOBAL_KEY] !== api || key !== activeProjectKey() || currentPage() !== plan.page || contentFingerprint(captureProjectSnapshot()) !== contentFingerprint(backup)) throw Error('保存期间当前工程或页面内容发生变化，请重新确认覆盖。');
      notifyReplacement(options,'replacing');
      started = true;
      initializeReplacementRootSlot(plan);
      var result = api.instantiateLayerTreePhased(plan.tree, {
        resolveRootDestination:function () { return {parentKey:plan.rootKey,slotName:plan.slotName,index:plan.oldRoots.length}; }
      });
      if (!result || !Array.isArray(result.roots) || result.roots.length !== plan.tree.roots.length || result.roots.some(function(key){return !key || !getCurrentRecords()[key];})) throw Error('原生实例化结果不完整。');
      var latest = cloneStructure(getCurrentRecords()), parent = latest[plan.rootKey];
      var removeKeys = subtreeKeys(plan.oldRoots,asPageRecords(getPageDataFrom(backup.data.instanceSetting,plan.page)));
      if (!parent || removeKeys.indexOf(plan.rootKey) >= 0 || result.roots.some(function(key){return removeKeys.indexOf(key)>=0;})) throw Error('覆盖替换范围异常。');
      writeReplacementSlot(parent,plan.slotName,result.roots.slice());
      removeKeys.forEach(function (key) { delete latest[key]; });
      latest[plan.rootKey] = Object.assign({},parent,{data:Object.assign({},parent.data||{},{aliasName:String(plan.importRoot.aliasName || plan.importRoot.name || '')})});
      store.commit('viewport/setInstanceSetting',latest);
      var persisted = getCurrentRecords();
      if (!persisted[plan.rootKey] || result.roots.some(function(key){return !persisted[key];}) || removeKeys.some(function(key){return !!persisted[key];}) ||
          historyFingerprint(slotArray(slotValueFor(persisted[plan.rootKey],plan.slotName)).map(String)) !== historyFingerprint(result.roots.map(String))) throw Error('覆盖结构提交校验失败。');
      removeKeys.forEach(function (key) { store.commit('viewport/deleteLanguageInstance',key); });
      multiKeys=new Set(result.roots); selectionAnchor=result.roots[0]||null; api.selectedKey=selectionAnchor;
      store.commit('viewport/setCurrentEditInstanceKey',api.selectedKey); scheduleRender(35);
      return {mapping:result.mapping,roots:result.roots,rootKey:plan.rootKey,removedCount:removeKeys.length,records:getCurrentRecords(),historyVersionId:receipt.versionId};
    } catch (error) {
      if (started) {
        try {
          if (key !== activeProjectKey() || currentPage() !== plan.page) throw Error('工程或页面已切换，禁止向其他工程回滚。');
          applyProjectSnapshot(backup,plan.page);
          if (selectedBefore && getCurrentRecords()[selectedBefore]) {
            multiKeys=new Set([selectedBefore]);selectionAnchor=selectedBefore;api.selectedKey=selectedBefore;
            store.commit('viewport/setCurrentEditInstanceKey',selectedBefore);
          }
        } catch (rollbackError) {
          throw Error(error.message+'；自动回滚未通过：'+rollbackError.message+'。请使用已保存的工程历史版本恢复。');
        }
      }
      if (saved) throw Error(error.message+(started?'；原工程内容已回滚，覆盖前版本仍保留。':'；未执行覆盖，覆盖前版本仍保留。'));
      throw error;
    } finally { replacementInProgress = false;if(historyPanel)renderHistoryPanel(); }
  };

  /* 手动复制候选子树：默认插入当前选中容器；没有选中目标时插入页面根容器。 */
  api.insertLayerTree = function (spec, options) {
    if(historyPreview||previewBusy)throw Error('历史版本预览模式不可编辑，请先返回当前工程。');
    options = options || {};
    var records = getCurrentRecords();
    var targetKey = options.root ? pageRootKey(records) : (options.targetKey || selectedKey() || pageRootKey(records));
    var position = options.position || 'inside';
    var targetSlot = options.slotName || null;
    if (!options.position && targetKey && targetKey !== pageRootKey(records) && !canAcceptRecord(records[targetKey])) position = 'after';
    var workingRecords = cloneStructure(records);
    var dest = resolveDestination(workingRecords, targetKey, position, targetSlot, true);
    if (!dest) throw Error('当前选中位置没有可用的接收槽位；请选中容器或页面根容器。');
    if (!slotArray(slotValueFor(records[dest.parentKey], dest.slotName)) && slotArray(slotValueFor(workingRecords[dest.parentKey], dest.slotName))) {
      store.commit('viewport/setInstanceSetting', workingRecords);
    }
    var result = api.instantiateLayerTreePhased(spec, {
      resolveRootDestination:function (_node, index) { return {parentKey:dest.parentKey,slotName:dest.slotName,index:dest.index+index}; }
    });
    return result;
  };

  /* 候选树可复制、不可编辑。此 API 只保存独立的只读快照，由实际图层树粘贴。 */
  api.setCandidateLayerClipboard = async function(spec){
    if(historyPreview||previewBusy||historyRecoveryPending||replacementInProgress||restoreInProgress)throw Error('工程事务执行中，暂不能复制候选图层。');
    if(!spec||!Array.isArray(spec.nodes)||!Array.isArray(spec.roots)||!spec.nodes.length||!spec.roots.length)throw Error('候选组件树数据无效。');
    var copied=cloneValue(spec,new Map(),new WeakMap());
    var ids=new Set();
    copied.nodes.forEach(function(node){
      if(!node||node.id==null||!node.componentKey)throw Error('候选组件节点缺少 id 或 componentKey。');
      var id=String(node.id);
      if(ids.has(id))throw Error('候选组件节点 ID 重复：'+id);
      ids.add(id);
    });
    copied.roots.forEach(function(id){if(!ids.has(String(id)))throw Error('候选剪贴板根节点不存在：'+id);});
    copied.nodes.forEach(function(node){if(node.parentId!=null&&!ids.has(String(node.parentId)))throw Error('候选组件树缺少父节点：'+node.id+' -> '+node.parentId);});
    var entry=createLayerClipboard('candidate',{spec:copied});
    layerClipboard=entry;
    await writeClipboardMarker(entry);
    return {nodeCount:copied.nodes.length,rootCount:copied.roots.length};
  };
  api.pasteCandidateLayerClipboard = function(destinationMode,target,entry){
    entry=entry||layerClipboard;
    if(!entry||entry.kind!=='candidate'||entry.sourceProject!==projectIdentity())throw Error('候选剪贴板为空，请先在当前候选树复制组件。');
    if(historyPreview||previewBusy||historyRecoveryPending||replacementInProgress||restoreInProgress)throw Error('工程事务执行中，暂不能粘贴候选图层。');
    if(target===undefined)target=selectedKey();
    var records=getCurrentRecords(),root=!target;
    if(root)target=pageRootKey(records);
    var position=destinationMode==='after'&&!root?'after':(root||canAcceptRecord(records[target])?'inside':'after');
    var result=api.insertLayerTree(cloneValue(entry.spec,new Map(),new WeakMap()),{targetKey:target,position:position,root:root});
    collapsedKeys.delete(String(target||''));
    publishLayers(getCurrentRecords(),result.roots||[]);
    return result;
  };


  installImageTools();installGridDeselect();
  placeModeButton();
  requestAnimationFrame(function(){if(window[GLOBAL_KEY]===api)enter();});
  console.log('[Groot Design] 工作台 v' + GROOT_SCRIPT_VERSION + ' 已注入，默认进入设计模式。', {
    storeFound: true,
    currentPage: currentPage(),
    pageCount: getPagePaths().length,
    componentCount: Object.keys(getCurrentRecords()).length,
    leftHost: leftHost,
    rightHost: mainTool,
    viewport: iframe,
    destroy: 'window.' + GLOBAL_KEY + '.destroy()'
  });
})();

    })();
  }).catch(function (error) {
    console.error('[Groot Design] 工作台初始化失败：', error);
    try {
      alert('Groot 工作台加载失败：' + (error && error.message ? error.message : error));
    } catch (_) {}
  });
})(window);

})();
