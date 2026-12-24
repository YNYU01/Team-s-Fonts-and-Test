/* Groot UI Modification Module
 * Stable GitHub path: groot/core/Groot_UI_Module.js
 * Owns native editor CSS overrides, Groot component icon font mapping,
 * JSON file drop import, eyedropper helpers and property input clear tools.
 * Workbench UI, property panels, layer tree and component logic remain in the bookmark script.
 */
(function (global) {
  'use strict';

  var registry = global.GrootModules;
  if (!registry || typeof registry !== 'object') {
    registry = {};
    global.GrootModules = registry;
  }

  /** 原生编辑器优化：沿用旧版 CSS 与 Groot Components 字体映射，不包含旧定界框蒙层。 */
  var FONT_URL = 'https://cdn.jsdelivr.net/gh/YNYU01/Team-s-Fonts-and-Test@7b1fd7efa8883b261c7c953a89ae4aee919e38b4/groot/GrootComponents-Bold.ttf';
  var COMPONENT_ICON_MAP = {
      "groot-div": 0xE000,
      "liveGrootLiveImage": 0xE001,
      "liveGrootPlaceholder": 0xE002,
      "liveGrootModalContainer": 0xE003,
      "liveGrootIegTabs": 0xE004,
      "liveGrootNineDotContainer": 0xE005,
      "liveGrootIegTop3": 0xE006,
      "liveGrootIegRank": 0xE007,
      "liveGrootIegTask": 0xE008,
      "liveGrootIegRankCountdown": 0xE009,
      "liveGrootIegExchange": 0xE00A,
      "liveGrootIegLotteryComponent": 0xE00B,
      "liveGrootIegLuckyEgg": 0xE00C,
      "liveGrootIegContainer": 0xE00D,
      "liveGrootLiveSvgaContainer": 0xE00E,
      "liveGrootIegConfessionWall": 0xE00F,
      "liveGrootCommonButtonTask": 0xE010,
      "liveGrootCommonLuckyDraw": 0xE011,
      "liveGrootCommonModalContainer": 0xE012,
      "liveGrootCommonJumpTask": 0xE013,
      "liveGrootIegTrackPoint": 0xE014,
      "liveGrootIegLimitedTimeAccess": 0xE015,
      "vodGrootVodTextComponent": 0xE016,
      "vodGrootPplivePkRankComponents": 0xE017,
      "vodGrootIegGiftCollectTask": 0xE018,
      "vodGrootIegImgRule": 0xE019,
      "vodGrootIegAwardDisplay": 0xE01A,
      "vodGrootIegAudio": 0xE01B,
      "vodGrootPpliveVoteRank": 0xE01C,
      "vodGrootIegMatchRank": 0xE01D,
      "vodGrootIegNewCoupleSign": 0xE01E,
      "vodGrootIegBlindBox": 0xE01F,
      "vodGrootIegCoupleDoubleTask": 0xE020,
      "vodGrootIegFloatIcon": 0xE021,
      "vodGrootIegComment": 0xE022,
      "vodGrootCommonToTop": 0xE023,
      "vodGrootIegRichText": 0xE024,
      "vodGrootCommonPagPlayer": 0xE025,
      "vodGrootIegCommonTask": 0xE026,
      "vodGrootIegMultiplayerSign": 0xE027,
      "vodGrootIegVoteRank": 0xE028,
      "vodGrootPpliveIntegralPreempt": 0xE029,
      "vodGrootIegIntegral": 0xE02A,
      "vodGrootPpliveDressupDisplay": 0xE02B,
      "vodGrootPpliveDressupSetDisplay": 0xE02C,
      "vodGrootIegPointMatchRank": 0xE02D,
      "vodGrootPpliveFeedback": 0xE02E,
      "vodGrootPpliveFeedbacksList": 0xE02F,
      "vodGrootIegLightUpComponent": 0xE030,
      "vodGrootCreatorCrossServerRank": 0xE031,
      "vodGrootPpliveDanmaku": 0xE032,
      "vodGrootPpliveFansClubRankComponent": 0xE033,
      "commonGrootVideo": 0xE034,
      "commonGrootIegCarousel": 0xE035,
      "commonGrootIegLotteryGiftDisplay": 0xE036,
      "commonGrootIegUserInfoCard": 0xE037,
      "commonGrootIegGiftInfoCard": 0xE038,
      "commonGrootPpliveAudio": 0xE039,
      "commonGrootIegNewCarousel": 0xE03A,
  };
  function installNativeOptimization(api) {
    var style = document.getElementById('gd-native-optimization-style');
    if (!style) {
      style = document.createElement('style');
      style.id = 'gd-native-optimization-style';
      var themeColor = '#2d8cf0';
      var themeColor2 = '#66a6eb';
      var iconRules = Object.keys(COMPONENT_ICON_MAP).map(function (key) {
        var code = COMPONENT_ICON_MAP[key].toString(16);
        return '.gRqNxB [data-groot-key="' + key + '"] > i::before,' +
          '.tree-picker-component[data-component-key="' + key + '"] > i:first-child::before{' +
          'font-family:"GrootComponents"!important;content:"\\' + code + '"!important;font-size:40px!important;}' +
          '#gd-component-drawer .gd-component-item[data-groot-key="' + key + '"] .gd-component-icon::before,' +
          '#gd-workbench-left .gd-layer-row[data-groot-key="' + key + '"] .gd-layer-icon::before{' +
          'font-family:"GrootComponents"!important;content:"\\' + code + '"!important;}';
      }).join('\n');
      var oldCss = `
      .iNkLiy {margin-bottom: 20px !important; align-items: center !important;padding: 14px 10px !important;height: 92px;}
      *:focus{ border-color: #ffa6b2; }
      a:hover{ color: #ffa6b2; }
      .gdLSoe{ padding-top: 0; }
      .QyxJo{ margin-left:0; }
      .bJuxgt,.iiKXCl{ width:fit-content; max-width:310px }
      .eukFdk{ width:309px }
      .iqTTwr .fSDpaw { position: absolute; justify-content: left; z-index: 2; background: none; border: none; }
      .jIvupk{ margin-top: 0; height: 100%; position: relative; }
      .eXlKVx {
        --dot-col: rgba(0, 0, 0, 0.05);
        --dot-wh: 1px;
        --dot-gap: 10px;
        background: repeating-radial-gradient(circle at center, var(--dot-col) 0, var(--dot-col) var(--dot-wh), transparent var(--dot-wh), transparent calc(var(--dot-gap)*2)), #ededed;
        background-size: var(--dot-gap) var(--dot-gap);
      }
      .eIIUoh { color: #797979; }   
      .iNkLiy:hover,.ivu-tabs-ink-bar,.ivu-slider-bar,.ivu-switch-checked { background: ${themeColor}; }
      .fwgbLA ,.bcLfkY,.bCsxEb,.ivu-tabs-nav .ivu-tabs-tab-active .ivu-icon{ color: ${themeColor}; }
      .ivu-slider-button,.ivu-slider-button:hover,.ivu-switch-checked{ border-color: ${themeColor}; }
      .activeTabItem, .tab-item:hover { border-bottom: 2px solid ${themeColor}; }
      .ivu-alert-info { border: 1px solid ${themeColor2}; background-color: #f0f0ff; }
      .hgrVtJ { width: 100%; background-color: #eaeaea69; font-size: 10px; }
      .bOPVEQ,.cNIace,.chUivR,.cidzLH{ border-color: ${themeColor2}; }
      .bOPVEQ:hover,.cNIace:hover,.chUivR:hover,.cidzLH:hover{ border-color: ${themeColor2}; }
      .ivu-btn-error, .ivu-btn-primary { background-color: ${themeColor}; border-color: ${themeColor}; }
      .ivu-btn-error:hover, .ivu-btn-primary:hover  { background-color: ${themeColor2}; border-color: ${themeColor2}; }
      .dPbaRb{ padding:0; }
      .ivu-form-item-label { text-align: left !important; width: auto !important; }
      .ivu-form-item { margin-bottom: 10px; }
      .eftufS,.ivu-form-item-label{ font-size: 13px !important; }
      .hTdoqg { padding: 10px; border: 1px solid #dcdee2; border-radius: 5px; }
      .dEPMvB{ margin: 10px;width:100%; }
      .dEPMvB > div > form{padding-left:10px; width:100%; }
      .jrbePZ { white-space: nowrap; overflow: hidden;text-overflow: ellipsis;  text-align: left; margin-left: 2px; }
      .iNkLiy{ align-items: start; justify-content: left; margin-bottom: 0; padding: 6px; font-size: 11px; border-radius: 4px; width: 33%; }
      .iNkLiy:nth-of-type(2n + 1) { margin-right: 0; }
      .gRqNxB  { padding: 100px 16px 120px; }
      .jLxLVJ{ cursor: pointer; }
      .bRyykA{ height: 100%; overflow:auto; }
      .bRyykA::-webkit-scrollbar { width: 6px; height: 6px; display: block !important; }
      .bRyykA::-webkit-scrollbar-thumb { background: rgba(0, 0, 0, 0.2); border-radius: 4px; }
      .bRyykA::-webkit-scrollbar-thumb:hover { cursor: pointer; }
      .bRyykA>.el-tree{ padding-bottom: 80px; }
      .el-tree-node { width: fit-content; min-width: 100%; }
      #groot-editor-vue .custom-tree-node{ flex-flow: row-reverse; justify-content: left; gap: 10px; position:relative; }
      #groot-editor-vue .custom-tree-node::after{ content: ''; position: absolute; width:100%; height:100%; border-bottom: dashed 1px rgba(0, 0, 0, 0.1); pointer-events: none; }
      #groot-editor-vue .custom-tree-node span{ display: inline-flex; flex-flow: row-reverse; gap: 2px; }
      .ivu-icon-md-create, .ivu-icon-md-copy, .ivu-icon-md-close-circle{ color: ${themeColor2}; }
      .slot-name { font-size: 11px; color: #b6b3b3; margin-left: -10px; }
      .slot-name::before { content: ''; position: absolute; width: 10px; height: 30px; background:var(--af, #ffffff); left: -31px; top: -8px; }
      .el-tree-node__content:hover{ --af: #f5f7fa; }
      .el-tree-node__expand-icon.is-leaf { border-left: dashed 1px rgb(233 163 176 / 50%); }
      .el-tree-node__content>.el-tree-node__expand-icon { padding: 8px; }
      .resize-handle-2{ width: 4px; height: 100%; cursor: col-resize; }
      .resize-handle-2:hover{ background: #409eff; }
      .ivu-color-picker .ivu-select-dropdown { transform: translateX(-100px); }
      .ivu-date-picker .ivu-select-dropdown { transform: translateX(-66px); }
      .kzPwvc { height: 32px; }
      .fQcyax{ z-index: 10; }
      .dfUuJf{ position: sticky; top: 10px; left: -10px; color: #434343; margin-bottom: 20px; background: #f8f8f8; max-width: 80%; width: fit-content; }
      .ivu-collapse-content-box > div { display: flex; flex-flow: column }
      .ivu-form-item:has(.ivu-color-picker){ order: -2 }
      .ivu-form-item:has(input[type='file']){ order: -1 }
      .ivu-color-picker-transfer:has(.ivu-color-picker-confirm){width: 300px}
      .ivu-color-picker-saturation-circle{width: 10px; height: 10px; transform: translate(-5px, -5px);}
      .ivu-color-picker-hue-picker, .ivu-color-picker-alpha-picker{margin-top: -2px; width: 6px; height: 14px; transform: translateX(-3px); }
      .ivu-color-picker-confirm-color-editable { max-width: 172px !important;}
      .dMlWdm{padding: 5px 0px;}
      .kzPwvc:has(input[type="file"]) .ivu-btn{width: 20px; color: transparent;position: relative;}
      .kzPwvc:has(input[type="file"]) .ivu-btn span::before { content: '';width: 16px; height: 1px;top: 14px; left: 7px; position: absolute; background: #949494; }
      .kzPwvc:has(input[type="file"]) .ivu-btn span::after { content: '';width: 1px; height: 16px; top:7px; left:14px;  position: absolute; background: #949494; }
      .clear-btn{display:none; width:12px; height:12px; top:10px; right:4px; cursor: pointer; position: absolute;}
      .ivu-input-inner-container:hover .clear-btn{display:block}
      .cpmMlV{width:100%;}`;
      style.textContent = '@font-face{font-family:"GrootComponents";src:url("' + FONT_URL + '") format("truetype");font-weight:normal;font-style:normal;font-display:block;}\n' + iconRules + '\n' + oldCss;
      document.head.appendChild(style);
    }
    api.nativeStyle = style;
    return style;
  }


  function installLegacyHelpers(ctx) {
    var api = ctx.api;
    var $ = ctx.$;
    var $$ = ctx.$$;
    var cleanups = api.cleanupFns;
    function listen(target, type, handler, options) {
      if (!target) return;
      target.addEventListener(type, handler, options);
      cleanups.push(function () { target.removeEventListener(type, handler, options); });
    }
    function dispatchInput(input, value) {
      input.focus();
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.blur();
    }
    async function startEyedropper(input) {
      if (!window.EyeDropper) {
        alert('当前浏览器不支持屏幕吸色，请使用 Chrome、Edge 等 Chromium 内核浏览器。');
        return;
      }
      try {
        var picker = new window.EyeDropper();
        var result = await picker.open();
        dispatchInput(input, String(result.sRGBHex || '').toUpperCase());
      } catch (_) {
        console.log('[Groot Design] 用户取消了吸色操作');
      }
    }

    /** JSON 文件拖入导入区：复用 Groot 原生隐藏 input/change 流程。 */
    var dropZone = $('.iqTTwr') || document.body;
    var dragDepth = 0;
    var isFileDrag = function (event) {
      var types = event.dataTransfer && event.dataTransfer.types;
      if (!types) return false;
      return Array.prototype.indexOf.call(types, 'Files') >= 0;
    };
    var dragOver = function (event) {
      /** 不拦截 Groot 组件库拖入画布的自定义拖拽，只处理操作系统文件。 */
      if (!isFileDrag(event)) return;
      event.preventDefault();
      event.stopPropagation();
      dragDepth++;
      if (dropZone && dropZone.style) dropZone.style.border = '2px dashed #ff5384';
    };
    var dragLeave = function (event) {
      if (!isFileDrag(event)) return;
      event.preventDefault();
      event.stopPropagation();
      dragDepth = Math.max(0, dragDepth - 1);
      if (!dragDepth && dropZone && dropZone.style) dropZone.style.border = '';
    };
    function importJSONFile(file) {
      if (!file || !/\.json$/i.test(file.name || '')) return;
      function inject(input) {
        try {
          var dt = new DataTransfer();
          dt.items.add(file);
          input.files = dt.files;
          input.dispatchEvent(new Event('change', { bubbles: true }));
          console.log('%c[Groot Design] JSON 配置已交给原生导入控件', 'color:green;font-weight:bold;');
        } catch (error) {
          console.error('[Groot Design] JSON 注入失败：', error);
        }
      }
      var input = $('.ebKVYq input[type="file"]');
      if (input) { inject(input); return; }
      var button = $('.leFonS');
      if (!button) {
        console.warn('[Groot Design] 未找到原生 JSON 导入入口 (.leFonS)');
        return;
      }
      var observer = new MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i++) {
          for (var j = 0; j < mutations[i].addedNodes.length; j++) {
            var added = mutations[i].addedNodes[j];
            if (!added || added.nodeType !== 1) continue;
            var found = added.matches && added.matches('input[type="file"]') ? added :
              (added.querySelector && added.querySelector('input[type="file"]'));
            if (found) {
              inject(found);
              observer.disconnect();
              return;
            }
          }
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
      button.click();
      var timeout = setTimeout(function () { observer.disconnect(); }, 2200);
      cleanups.push(function () { clearTimeout(timeout); observer.disconnect(); });
    }
    var drop = function (event) {
      var file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
      if (!file || !/\.json$/i.test(file.name || '')) return;
      event.preventDefault();
      event.stopPropagation();
      dragDepth = 0;
      if (dropZone && dropZone.style) dropZone.style.border = '';
      importJSONFile(file);
    };
    listen(dropZone, 'dragover', dragOver);
    listen(dropZone, 'dragleave', dragLeave);
    listen(dropZone, 'drop', drop);

    /** 颜色输入框：系统吸色与透明色快捷入口，避免重复插入。 */
    var colorClick = function (event) {
      var pickerRoot = event.target && event.target.closest && event.target.closest('.ivu-color-picker');
      if (!pickerRoot || !window.EyeDropper) return;
      var timer = setTimeout(function () {
        var input = $('.ivu-color-picker-confirm input[type="text"]');
        if (!input || !input.parentNode || input.parentNode.dataset.gdColorTools === '1') return;
        var parent = input.parentNode;
        parent.dataset.gdColorTools = '1';
        parent.style.display = 'flex';
        parent.style.alignItems = 'center';
        parent.style.gap = '4px';
        var pick = document.createElement('button');
        pick.type = 'button';
        pick.title = '系统吸色器';
        pick.className = 'gd-color-tool';
        pick.style.cssText = 'width:18px;height:18px;padding:0;border:0;background:transparent;cursor:pointer;';
        pick.innerHTML = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M17.2.8a3.3 3.3 0 0 1 .6 4.6l-.6.9a3.3 3.3 0 0 1-1.3 1l-.3.2 1.5 1.1a1.8 1.8 0 0 1-2.1 2.9l-.5-.4-3.7 5.1-.2.2a2.3 2.3 0 0 1-1.5.7h-.2a2.3 2.3 0 0 0-1.7.9l-1.3 1.7a1.2 1.2 0 0 1-1.8.2 1.2 1.2 0 0 1-.2-1.5l1.3-1.7a3.6 3.6 0 0 0 .3-3.6l-.1-.1a2.4 2.4 0 0 1 .2-2.4l3.7-5.1-.5-.4a1.8 1.8 0 0 1 2.1-2.9l1.5 1.1c.2-.3.3-.6.3-.9l.1-.3c.1-.5.3-1 .6-1.5l.6-.9a3.3 3.3 0 0 1 4.6-.6Z"/></svg>';
        pick.addEventListener('click', function () { startEyedropper(input); });
        var transparent = document.createElement('button');
        transparent.type = 'button';
        transparent.title = '设为透明';
        transparent.className = 'gd-color-tool';
        transparent.style.cssText = 'width:18px;height:18px;padding:0;border:0;border-radius:3px;overflow:hidden;cursor:pointer;background:conic-gradient(#bbb 25%,#fff 0 50%,#bbb 0 75%,#fff 0) 0 0/10px 10px;';
        transparent.addEventListener('click', function () { dispatchInput(input, '#ffffff00'); });
        parent.appendChild(pick);
        parent.appendChild(transparent);
      }, 100);
      cleanups.push(function () { clearTimeout(timer); });
    };
    listen(document, 'click', colorClick, true);

    /** 属性输入框清空按钮与图片/PAG 文件类型补充。 */
    function attachClearButtons(container) {
      if (!container) return;
      $$('.ivu-input-default', container).forEach(function (input) {
        var parent = input.parentNode;
        if (!parent || $('.clear-btn', parent)) return;
        if (getComputedStyle(parent).position === 'static') {
          parent.style.position = 'relative';
          if (parent.parentNode) parent.parentNode.style.minWidth = '200px';
        }
        var fileInput = parent.parentNode && parent.parentNode.parentNode &&
          $('input[type="file"]', parent.parentNode.parentNode);
        if (fileInput) fileInput.setAttribute('accept', '.jpg,.jpeg,.gif,.png,.bmp,.pag,.webp,.svg');
        var clear = document.createElement('button');
        clear.type = 'button';
        clear.className = 'clear-btn';
        clear.title = '清空输入';
        clear.style.cssText = 'display:none;width:12px;height:12px;top:10px;right:4px;padding:0;border:0;background:transparent;position:absolute;cursor:pointer;';
        clear.innerHTML = '<svg viewBox="0 0 18 18" width="100%" height="100%" aria-hidden="true"><circle cx="9" cy="9" r="8" fill="black" fill-opacity=".6"/><path d="M5 5l8 8M13 5l-8 8" stroke="white" stroke-width="1.5" stroke-linecap="round"/></svg>';
        clear.addEventListener('click', function () { dispatchInput(input, ''); });
        parent.appendChild(clear);
      });
    }
    var propertyContainer = $('.panel-content');
    attachClearButtons(propertyContainer);
    if (propertyContainer) {
      var inputObserver = new MutationObserver(function () {
        attachClearButtons(propertyContainer);
      });
      inputObserver.observe(propertyContainer, { childList: true, subtree: true });
      cleanups.push(function () { inputObserver.disconnect(); });
    }

    /** 初始化不主动切换原生侧栏。 */

    return function cleanupLegacyHelpers() {
      cleanups.splice(0).forEach(function (fn) { try { fn(); } catch (_) {} });
    };
  }



  function installImportCandidatePanel(ctx) {
    var api = ctx.api;
    var $ = ctx.$;
    var layerSection = $('.gd-layer-section', api.ui.left);
    var layerList = $('.gd-layer-list', api.ui.left);
    if (!layerSection || !layerList) throw new Error('[Groot UI] 找不到图层栏，无法安装导入候选面板。');

    api.ui.style.textContent += `
      #gd-workbench-left .gd-layer-list[hidden] {display:none!important;}
      #gd-workbench-left .gd-import-candidates {display:flex;flex:1;min-height:0;flex-direction:column;overflow:hidden;background:#fff;}
      #gd-workbench-left .gd-import-candidates[hidden] {display:none!important;}
      #gd-workbench-left .gd-import-head {display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 9px;border-bottom:1px solid #edf0f3;}
      #gd-workbench-left .gd-import-title {display:flex;align-items:center;gap:7px;min-width:0;font-size:12px;color:#344052;}
      #gd-workbench-left .gd-import-source {overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#9aa2ad;font-size:10px;font-weight:400;}
      #gd-workbench-left .gd-import-actions,#gd-workbench-left .gd-import-footer>div {display:flex;align-items:center;gap:5px;flex:0 0 auto;}
      #gd-workbench-left .gd-import-actions button,#gd-workbench-left .gd-import-footer button {height:25px;padding:0 8px;border:1px solid #dce2ea;border-radius:4px;background:#fff;color:#526174;font-size:10px;cursor:pointer;white-space:nowrap;}
      #gd-workbench-left .gd-import-actions button:hover,#gd-workbench-left .gd-import-footer button:hover:not(:disabled) {border-color:#9fc4f4;color:#2875c7;background:#f5f9ff;}
      #gd-workbench-left .gd-import-summary {padding:7px 9px;border-bottom:1px solid #f0f2f5;color:#7b8795;font-size:10px;line-height:1.6;}
      #gd-workbench-left .gd-import-summary strong {color:#3e4b5c;font-weight:600;}
      #gd-workbench-left .gd-import-tree {flex:1;min-height:0;overflow:auto;padding:5px 6px 10px;}
      #gd-workbench-left .gd-import-node {min-width:0;}
      #gd-workbench-left .gd-import-row {display:flex;align-items:center;gap:5px;min-height:29px;padding:3px 5px;border-radius:4px;color:#465365;font-size:11px;}
      #gd-workbench-left .gd-import-row:hover {background:#f5f8fc;}
      #gd-workbench-left .gd-import-check {width:13px;height:13px;flex:0 0 13px;margin:0;accent-color:#3985e8;}
      #gd-workbench-left .gd-import-toggle {width:15px;height:18px;flex:0 0 15px;padding:0;border:0;background:transparent;color:#8994a3;font-size:10px;cursor:pointer;}
      #gd-workbench-left .gd-import-icon {width:17px;flex:0 0 17px;text-align:center;color:#718096;font-size:12px;}
      #gd-workbench-left .gd-import-name {min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;}
      #gd-workbench-left .gd-import-type {flex:0 0 auto;padding:1px 5px;border-radius:8px;background:#f1f4f8;color:#7d8998;font-size:9px;}
      #gd-workbench-left .gd-import-state {flex:0 0 auto;color:#25814d;font-size:9px;}
      #gd-workbench-left .gd-import-state.is-warning {color:#c17a19;}
      #gd-workbench-left .gd-import-state.is-error {color:#c03939;}
      #gd-workbench-left .gd-import-children {padding-left:17px;border-left:1px solid #edf0f3;margin-left:11px;}
      #gd-workbench-left .gd-import-children[hidden] {display:none!important;}
      #gd-workbench-left .gd-import-json {max-height:42%;overflow:auto;margin:0;padding:8px;border-top:1px solid #e8edf3;background:#f7f9fc;color:#475569;font:10px/1.45 ui-monospace,SFMono-Regular,Consolas,monospace;white-space:pre-wrap;word-break:break-word;}
      #gd-workbench-left .gd-import-json[hidden] {display:none!important;}
      #gd-workbench-left .gd-import-footer {display:flex;align-items:center;justify-content:space-between;gap:6px;padding:7px 8px;border-top:1px solid #e9edf2;background:#fbfcfd;}
      #gd-workbench-left .gd-import-status {min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#8490a0;font-size:10px;}
      #gd-workbench-left .gd-import-footer button[data-import-action="prepare"] {background:#f5f9ff;border-color:#cbdcf2;color:#2868a8;}
      #gd-workbench-left .gd-import-footer button[data-import-action="confirm"] {background:#3985e8;border-color:#3985e8;color:#fff;}
      #gd-workbench-left .gd-import-footer button:disabled {opacity:.4;cursor:not-allowed;}
      #gd-workbench-left .gd-import-empty {padding:24px 10px;text-align:center;color:#9aa2ad;font-size:11px;}
    `;

    var panel = document.createElement('div');
    panel.className = 'gd-import-candidates';
    panel.hidden = true;
    panel.innerHTML =
      '<div class="gd-import-head"><div class="gd-import-title"><strong>导入候选</strong><span class="gd-import-source"></span></div>' +
        '<div class="gd-import-actions"><button type="button" data-import-action="back">返回图层</button><button type="button" data-import-action="json">JSON</button></div></div>' +
      '<div class="gd-import-summary"></div>' +
      '<div class="gd-import-tree"></div>' +
      '<pre class="gd-import-json" hidden></pre>' +
      '<div class="gd-import-footer"><span class="gd-import-status">等待检查候选组件</span><div><button type="button" data-import-action="prepare">上传并生成 JSON</button><button type="button" data-import-action="confirm" disabled>确认导入</button></div></div>';
    layerSection.appendChild(panel);

    var treeElement = $('.gd-import-tree', panel);
    var summaryElement = $('.gd-import-summary', panel);
    var sourceElement = $('.gd-import-source', panel);
    var statusElement = $('.gd-import-status', panel);
    var jsonElement = $('.gd-import-json', panel);
    var prepareButton = $('[data-import-action="prepare"]', panel);
    var confirmButton = $('[data-import-action="confirm"]', panel);
    var nodeMap = new Map();
    var currentTree = null;
    var currentSource = '';
    var jsonSpec = null;
    var handlers = {};

    function setInclude(node, checked) {
      node.include = !!checked && !!node.importable;
      (node.children || []).forEach(function (child) { setInclude(child, checked); });
    }

    function iconFor(type) {
      var icons = {
        container: '▣', image: '▧', floatingImage: '▧', header: '▤', footer: '▤',
        button: '▣', pag: '◈', video: '▶', carousel: '▥', imageRule: '▤',
        richText: 'T', tabButton: '▦', tabBackground: '▧', subTabButton: '▦',
        subTabBackground: '▧', tabContent: '▣', dialogBackground: '▣', dialogContent: '▧'
      };
      return icons[type] || '◇';
    }

    function renderNode(node) {
      var wrapper = document.createElement('div');
      wrapper.className = 'gd-import-node';
      wrapper.dataset.candidateId = node.id;
      var row = document.createElement('div');
      row.className = 'gd-import-row';
      var hasChildren = !!(node.children && node.children.length);
      var toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'gd-import-toggle';
      toggle.textContent = hasChildren ? '▾' : '';
      toggle.disabled = !hasChildren;
      row.appendChild(toggle);

      var check = document.createElement('input');
      check.type = 'checkbox';
      check.className = 'gd-import-check';
      check.checked = !!node.include;
      check.disabled = !node.importable;
      check.setAttribute('aria-label', '导入 ' + node.label);
      row.appendChild(check);

      var icon = document.createElement('span');
      icon.className = 'gd-import-icon';
      icon.textContent = iconFor(node.type);
      row.appendChild(icon);

      var label = document.createElement('span');
      label.className = 'gd-import-name';
      label.textContent = node.label || (node.fileNames || []).join(', ');
      label.title = (node.fileNames || []).join('\n');
      row.appendChild(label);

      var type = document.createElement('span');
      type.className = 'gd-import-type';
      type.textContent = node.type;
      row.appendChild(type);

      var state = document.createElement('span');
      state.className = 'gd-import-state';
      if (!node.importable) {
        state.classList.add('is-warning');
        state.textContent = '待适配';
        state.title = node.reason || '';
      } else if (node.errors && node.errors.length) {
        state.classList.add('is-error');
        state.textContent = '错误 ' + node.errors.length;
      } else if (node.warnings && node.warnings.length) {
        state.classList.add('is-warning');
        state.textContent = '提示 ' + node.warnings.length;
      } else {
        state.textContent = '可导入';
      }
      row.appendChild(state);
      wrapper.appendChild(row);

      if (hasChildren) {
        var children = document.createElement('div');
        children.className = 'gd-import-children';
        node.children.forEach(function (child) { children.appendChild(renderNode(child)); });
        wrapper.appendChild(children);
        toggle.addEventListener('click', function () {
          children.hidden = !children.hidden;
          toggle.textContent = children.hidden ? '▸' : '▾';
        });
      }
      return wrapper;
    }

    function render() {
      nodeMap.clear();
      (currentTree && currentTree.nodes || []).forEach(function (node) { nodeMap.set(node.id, node); });
      treeElement.innerHTML = '';
      jsonElement.hidden = true;
      jsonElement.textContent = '';
      jsonSpec = null;
      (currentTree && currentTree.roots || []).forEach(function (node) { treeElement.appendChild(renderNode(node)); });
      if (!(currentTree && currentTree.roots || []).length) {
        var empty = document.createElement('div');
        empty.className = 'gd-import-empty';
        empty.textContent = '没有识别到可展示的候选组件。';
        treeElement.appendChild(empty);
      }

      var stats = currentTree && currentTree.stats || {};
      summaryElement.textContent = '';
      var summary = document.createElement('span');
      summary.innerHTML = '<strong>' + Number(stats.total || 0) + '</strong> 个候选 · <strong>' +
        Number(stats.importable || 0) + '</strong> 个可导入 · <strong>' +
        Number(stats.unsupported || 0) + '</strong> 个待适配';
      summaryElement.appendChild(summary);
      if (currentTree && currentTree.errors && currentTree.errors.length) {
        var errors = document.createElement('div');
        errors.style.color = '#c03939';
        errors.textContent = '解析错误：' + currentTree.errors.slice(0, 3).join('；');
        summaryElement.appendChild(errors);
      }
      if (currentTree && currentTree.warnings && currentTree.warnings.length) {
        var warnings = document.createElement('div');
        warnings.style.color = '#b7791f';
        warnings.textContent = '解析提示：' + currentTree.warnings.slice(0, 3).join('；');
        summaryElement.appendChild(warnings);
      }
      var selectedCount = (currentTree && currentTree.nodes || []).filter(function (node) {
        return node.importable && node.include !== false;
      }).length;
      prepareButton.disabled = selectedCount === 0;
      confirmButton.disabled = true;
    }

    treeElement.addEventListener('change', function (event) {
      var checkbox = event.target;
      if (!checkbox || !checkbox.classList || !checkbox.classList.contains('gd-import-check')) return;
      var wrapper = checkbox.closest('.gd-import-node');
      var node = wrapper && nodeMap.get(wrapper.dataset.candidateId);
      if (!node || !node.importable) return;
      setInclude(node, checkbox.checked);
      render();
      if (typeof handlers.onSelectionChange === 'function') handlers.onSelectionChange(currentTree);
    });

    panel.addEventListener('click', function (event) {
      var button = event.target && event.target.closest && event.target.closest('[data-import-action]');
      if (!button) return;
      var action = button.dataset.importAction;
      if (action === 'back') {
        hide();
      } else if (action === 'json') {
        if (!jsonSpec) {
          setStatus('请先上传资源并生成 JSON。');
          return;
        }
        jsonElement.hidden = !jsonElement.hidden;
        jsonElement.textContent = jsonElement.hidden ? '' : JSON.stringify(jsonSpec, null, 2);
      } else if (action === 'prepare' && typeof handlers.onPrepare === 'function') {
        handlers.onPrepare();
      } else if (action === 'confirm' && typeof handlers.onConfirm === 'function') {
        handlers.onConfirm();
      }
    });

    function show(tree, source) {
      currentTree = tree;
      currentSource = source || '';
      sourceElement.textContent = currentSource;
      panel.hidden = false;
      layerList.hidden = true;
      render();
      setStatus('检查候选组件，勾选需要导入的项目。');
    }
    function hide() {
      panel.hidden = true;
      layerList.hidden = false;
    }
    function setStatus(message, isError) {
      statusElement.textContent = String(message || '');
      statusElement.style.color = isError ? '#c03939' : '#8490a0';
    }
    function setPrepareDisabled(disabled) { prepareButton.disabled = !!disabled; }
    function setConfirmDisabled(disabled) { confirmButton.disabled = !!disabled; }
    function setJson(spec) {
      jsonSpec = spec || null;
      jsonElement.textContent = jsonSpec ? JSON.stringify(jsonSpec, null, 2) : '';
      jsonElement.hidden = true;
    }
    function hideJson() {
      jsonSpec = null;
      jsonElement.textContent = '';
      jsonElement.hidden = true;
    }
    function setHandlers(next) { handlers = next || {}; }
    function destroy() {
      panel.remove();
      currentTree = null;
      nodeMap.clear();
      handlers = {};
    }

    return {
      show: show,
      hide: hide,
      setStatus: setStatus,
      setPrepareDisabled: setPrepareDisabled,
      setConfirmDisabled: setConfirmDisabled,
      setJson: setJson,
      hideJson: hideJson,
      setHandlers: setHandlers,
      destroy: destroy
    };
  }

  function installGrootUI(ctx) {
    if (!ctx || !ctx.api || typeof ctx.$ !== 'function' || typeof ctx.$$ !== 'function') {
      throw new Error('[Groot UI] Missing required workbench context.');
    }
    installNativeOptimization(ctx.api);
    var cleanupLegacy = installLegacyHelpers(ctx);
    var candidatePanel = installImportCandidatePanel(ctx);
    ctx.api.importPanel = candidatePanel;
    return function () {
      try { candidatePanel.destroy(); } catch (_) {}
      if (typeof cleanupLegacy === 'function') cleanupLegacy();
    };
  }

  installGrootUI.moduleVersion = '1.1.0';
  installGrootUI.moduleUrl = global.document && global.document.currentScript
    ? global.document.currentScript.src
    : '';
  registry.ui = installGrootUI;
})(window);
