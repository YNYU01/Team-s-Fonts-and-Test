/* Groot Viewport Module v1
 * Upload this TXT source to GitHub as:
 *   Groot_Viewport_Module.js
 *
 * Registers:
 *   window.GrootModules.viewport(ctx)
 *
 * This module owns canvas sizing, zoom, pan, navigator and image preview.
 * It does not create or mutate Groot component records.
 */
(function (global) {
  'use strict';

  var registry = global.GrootModules;
  if (!registry || typeof registry !== 'object') {
    registry = {};
    global.GrootModules = registry;
  }

  function installGrootViewport(ctx) {
    if (!ctx || !ctx.api || !ctx.iframe || !ctx.center) {
      throw new Error('[Groot Viewport] Missing required context.');
    }

    var iframe = ctx.iframe;
    var center = ctx.center;
    var api = ctx.api;
    var canvasPrefs = ctx.canvasPrefs;
    var cleanups = ctx.cleanups;
    var $ = ctx.$;
    var $$ = ctx.$$;
    var saveAttr = ctx.saveAttr;
    var restoreAttr = ctx.restoreAttr;
    var listen = ctx.listen;
    var saveCanvas = ctx.saveCanvas;
    var normalizeImagePreviewUrl = ctx.normalizeImagePreviewUrl;
    var renderInspector = ctx.renderInspector;
    var updateHighlight = ctx.updateHighlight;
    var getGeometryElement = ctx.getGeometryElement;

    if (!Array.isArray(cleanups) || typeof listen !== 'function') {
      throw new Error('[Groot Viewport] Invalid cleanup/listener context.');
    }

    /** 画布尺寸、倍率、滚轮缩放与纵向导航器；不滚动预览容器本身。 */
    var viewBox = iframe && iframe.parentElement;
    var previewBox = viewBox && viewBox.parentElement;
    var zoomHost = previewBox && previewBox.parentElement;
    var oldViewStyle = viewBox ? viewBox.getAttribute('style') : null;
    var oldPreviewStyle = previewBox ? previewBox.getAttribute('style') : null;
    var history = $('.publishHistory');
    var historyParent = history && history.parentElement && history.parentElement.parentElement;
    var oldHistoryStyle = historyParent ? historyParent.getAttribute('style') : null;
    if (historyParent) historyParent.style.marginLeft = 'auto';
    if (viewBox && previewBox && zoomHost) {
      var canvasStyle = document.createElement('style');
      canvasStyle.textContent = `
        /** Preserve the native full-size flex stage and its two equal spacers. */
        #groot-editor-vue .gd-canvas-center-stage {position:relative!important;min-width:0!important;min-height:0!important;overflow:hidden!important;}
        #groot-editor-vue .gd-canvas-scroll {position:relative!important;display:flex!important;width:100%!important;height:100%!important;min-width:0!important;min-height:0!important;flex:1 1 auto!important;align-items:flex-start!important;justify-content:center!important;overflow:hidden!important;overflow:clip!important;box-sizing:border-box!important;}
        #groot-editor-vue .gd-canvas-scroll > .jdBnhx {flex:1 1 0!important;min-width:0!important;margin-left:0!important;margin-right:0!important;}
        #groot-editor-vue .gd-canvas-device {position:relative!important;width:var(--gd-device-w)!important;height:var(--gd-device-h)!important;min-width:var(--gd-device-w)!important;min-height:var(--gd-device-h)!important;max-width:none!important;max-height:none!important;flex:0 0 var(--gd-device-w)!important;align-self:flex-start!important;margin:0!important;box-sizing:content-box!important;transform-origin:50% 0!important;transform:translateY(var(--gd-canvas-y,0px)) scale(var(--gd-canvas-zoom,1))!important;}
        #groot-editor-vue .gd-canvas-frame {display:block!important;width:var(--gd-device-w)!important;height:var(--gd-device-h)!important;min-width:0!important;min-height:0!important;max-width:none!important;max-height:none!important;box-sizing:content-box!important;}
        .gd-canvas-tools {position:absolute;left:10px;top:50px;z-index:22;display:flex;align-items:flex-start;gap:5px;font:12px Arial,sans-serif;}
        .gd-canvas-tool-row {display:flex;align-items:center;gap:5px;}
        .gd-canvas-tools button {font:inherit;border:1px solid #ccd5df;border-radius:5px;background:#fff;padding:5px 9px;color:#334155;cursor:pointer;white-space:nowrap;line-height:18px;}
        .gd-canvas-tools button:hover {border-color:#3985e8;color:#246fc6;}
        .gd-canvas-size-button {font-weight:600!important;min-width:84px;text-align:center;}
        .gd-canvas-auto {min-width:44px;height:28px;padding:0 7px!important;font-size:12px!important;}
        .gd-canvas-settings {position:absolute;left:0;top:34px;z-index:24;background:#fff;border:1px solid #d8dee8;border-radius:7px;padding:7px;box-shadow:0 4px 14px #0002;display:grid;gap:7px;width:154px;color:#334155;}
        .gd-canvas-settings[hidden] {display:none!important;}
        .gd-canvas-settings-label {font-size:10px;color:#8792a0;line-height:13px;}
        .gd-canvas-segment {display:flex;gap:3px;padding:2px;background:#f1f4f8;border-radius:7px;}
        .gd-canvas-segment button {flex:1;min-width:0;border:1px solid transparent;background:transparent;padding:6px 4px;border-radius:5px;display:block;text-align:center;}
        .gd-canvas-segment button.is-active {background:#fff;border-color:#d7e4f5;color:#236fc7;box-shadow:0 1px 3px #00000010;}
        .gd-canvas-density {display:inline-flex;width:max-content;gap:2px;padding:2px;background:#edf1f6;border-radius:999px;}
        .gd-canvas-density button {min-width:48px;border:0;border-radius:999px;padding:5px 11px;background:transparent;}
        .gd-canvas-density button.is-active {background:#fff;color:#236fc7;box-shadow:0 1px 3px #0002;font-weight:650;}
        .gd-canvas-navigator {position:absolute;right:12px;top:56px;z-index:100;display:none;width:190px;padding:0;user-select:none;}
        .gd-canvas-navigator.is-visible {display:block;}
        .gd-canvas-navigator-map {position:relative;width:64px;margin-left:auto;box-sizing:content-box;overflow:hidden;border:1px solid #a7b2c2;background:rgba(255,255,255,.65);cursor:default;touch-action:none;}
        .gd-canvas-navigator:not(.has-scroll) .gd-canvas-navigator-map {display:none;}
        .gd-canvas-navigator-window {position:absolute;left:0;right:0;top:0;height:30px;box-sizing:border-box;border:1.5px solid #3985e8;background:rgba(57,133,232,.10);box-shadow:0 0 0 1px rgba(255,255,255,.8) inset;cursor:grab;touch-action:none;}
        .gd-canvas-navigator-window:active {cursor:grabbing;background:rgba(57,133,232,.18);}
        .gd-canvas-image-preview {display:none;width:184px;height:auto;min-height:0;margin:7px 0 0 auto;padding:5px;box-sizing:border-box;border:1px solid #cfd7e2;border-radius:5px;background:rgba(255,255,255,.97);box-shadow:0 3px 12px rgba(15,23,42,.16);pointer-events:none;}
        .gd-canvas-image-preview img {display:block;width:100%;height:auto;max-height:none;object-fit:contain;background:linear-gradient(45deg,#f0f2f5 25%,transparent 25%,transparent 75%,#f0f2f5 75%),linear-gradient(45deg,#f0f2f5 25%,#fff 25%,#fff 75%,#f0f2f5 75%);background-position:0 0,6px 6px;background-size:12px 12px;}
        .gd-canvas-image-preview.is-error:after {content:'图片无法预览';display:flex;align-items:center;justify-content:center;min-height:42px;color:#9aa4b2;font-size:11px;}
      `;
      document.head.appendChild(canvasStyle);
      /** The dotted-area flex host stays full size; only its device child is transformed. */
      var scrollHost = previewBox;
      var oldScrollStyle = saveAttr(scrollHost);
      var oldFrameStyle = saveAttr(iframe);
      var oldCenterStageStyle = saveAttr(center);
      center.classList.add('gd-canvas-center-stage');
      scrollHost.classList.add('gd-canvas-scroll');
      viewBox.classList.add('gd-canvas-device');
      iframe.classList.add('gd-canvas-frame');

      var tools = document.createElement('div');
      tools.className = 'gd-canvas-tools';
      tools.innerHTML =
        '<div class="gd-canvas-tool-row">' +
          '<button type="button" class="gd-canvas-size-button" data-c="size">全屏 100% ▾</button>' +
          '<button type="button" class="gd-canvas-auto" data-c="auto" title="适应可视区域（Shift+1）">自动</button>' +
        '</div>' +
        '<div class="gd-canvas-settings" hidden>' +
          '<div class="gd-canvas-settings-label">画面</div>' +
          '<div class="gd-canvas-segment gd-canvas-size-options">' +
            '<button type="button" data-mode="full">全屏</button>' +
            '<button type="button" data-mode="half">半屏</button>' +
          '</div>' +
          '<div class="gd-canvas-settings-label">缩放偏好</div>' +
          '<div class="gd-canvas-segment gd-canvas-wheel-options"><button type="button" data-wheel="wheel">滚轮</button><button type="button" data-wheel="ctrl">Ctrl+滚轮</button></div>' +
          '<div class="gd-canvas-settings-label">设计倍率</div>' +
          '<div class="gd-canvas-density">' +
            '<button type="button" data-density="1">1×</button>' +
            '<button type="button" data-density="2">2×</button>' +
          '</div>' +
        '</div>';
      center.appendChild(tools);
      var control = function (k) { return $('[data-c="' + k + '"]', tools); };
      var settings = $('.gd-canvas-settings', tools);
      var sizeOptions = $$('.gd-canvas-size-options [data-mode]', tools);
      var wheelOptions=$$('[data-wheel]',tools);
      var densityOptions = $$('.gd-canvas-density [data-density]', tools);

      var navigatorPanel = document.createElement('div');
      navigatorPanel.className = 'gd-canvas-navigator';
      navigatorPanel.innerHTML = '<div class="gd-canvas-navigator-map"><div class="gd-canvas-navigator-window"></div></div>';
      center.appendChild(navigatorPanel);
      var navMap = $('.gd-canvas-navigator-map', navigatorPanel);
      var navViewport = $('.gd-canvas-navigator-window', navMap);
      var imagePreview = document.createElement('div');
      imagePreview.className = 'gd-canvas-image-preview';
      var imagePreviewImg = document.createElement('img');
      imagePreviewImg.alt = '图片预览';
      imagePreview.appendChild(imagePreviewImg);
      navigatorPanel.appendChild(imagePreview);
      var imagePreviewVisible = false;
      imagePreviewImg.addEventListener('error', function () { imagePreview.classList.add('is-error'); imagePreviewImg.style.display = 'none'; });
      imagePreviewImg.addEventListener('load', function () { imagePreview.classList.remove('is-error'); imagePreviewImg.style.display = 'block'; });
      api.showImagePreview = function (url) {
        var previewUrl = normalizeImagePreviewUrl(url);
        if (!previewUrl) return;
        imagePreviewVisible = true;
        imagePreviewImg.style.display = 'block';
        imagePreview.classList.remove('is-error');
        if (imagePreviewImg.src !== previewUrl) imagePreviewImg.src = previewUrl;
        imagePreview.style.display = 'block';
        navigatorPanel.classList.add('is-visible');
      };
      api.hideImagePreview = function () {
        imagePreviewVisible = false;
        imagePreview.style.display = 'none';
        navigatorPanel.classList.toggle('is-visible', maxPanY > 1);
      };
      var navWidth = 64;
      var navHeight = 138;
      var maxPanY = 0;
      var actualZoom = 1;
      var navRaf = 0;
      var vars = ['--gd-device-w', '--gd-device-h', '--gd-canvas-zoom', '--gd-canvas-y'];

      function viewBounds(){
        var host=scrollHost.getBoundingClientRect(),height=scrollHost.clientHeight,top=12,bottom=12;
        var toolbar=$('.gd-canvas-tool-row',tools),dock=$('.gd-bottom-tools',center)||$('.gd-bottom-tools');
        if(toolbar){var r=toolbar.getBoundingClientRect();if(r.height>0&&r.height<=120&&r.top>=host.top&&r.bottom<=host.bottom)top=Math.max(top,r.bottom-host.top+12);}
        if(dock){var d=dock.getBoundingClientRect();if(d.height>0&&d.height<=120&&d.top>=host.top&&d.top<host.bottom)bottom=Math.max(bottom,host.bottom-d.top+12);}
        top=Math.min(top,height/3);bottom=Math.min(bottom,height/3);
        return {top:top,bottom:bottom,height:Math.max(1,height-top-bottom)};
      }
      function logicalCanvasHeight() { return canvasPrefs.mode === 'half' ? 600 : 812; }
      function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
      function maxZoomForHost() { return Math.min(2, Math.max(0.1, (scrollHost.clientWidth - 12) / 375)); }
      function minZoomForHost() { return Math.min(0.5, maxZoomForHost()); }
      function syncCanvasControls(z) {
        wheelOptions.forEach(function(button){var active=button.dataset.wheel===(canvasPrefs.wheelMode||'ctrl');button.classList.toggle('is-active',active);button.setAttribute('aria-pressed',String(active));});
        var modeLabel = canvasPrefs.mode === 'half' ? '半屏' : '全屏';
        control('size').textContent = modeLabel + ' ' + Math.round(z * 100) + '% ▾';
        sizeOptions.forEach(function (button) { button.classList.toggle('is-active', button.dataset.mode === canvasPrefs.mode); });
      densityOptions.forEach(function (button) { button.classList.toggle('is-active', Number(button.dataset.density) === canvasPrefs.density); });
      }
      function scheduleNavigatorDraw() {
        if (navRaf) return;
        navRaf = requestAnimationFrame(function () { navRaf = 0; drawNavigator(); });
      }
      api.refreshNavigator = scheduleNavigatorDraw;
      function drawNavigator() {
        var logicalHeight = logicalCanvasHeight();
        navHeight = Math.max(72, Math.round(navWidth * logicalHeight / 375));
        navMap.style.height = navHeight + 'px';
        var hostHeight = viewBounds().height;
        var contentHeight = logicalHeight * actualZoom;
        var viewportHeight = clamp(navHeight * hostHeight / Math.max(1, contentHeight), 16, navHeight);
        var travel = Math.max(0, navHeight - viewportHeight);
        var top = maxPanY > 0 ? canvasPrefs.panY / maxPanY * travel : 0;
        navViewport.style.height = viewportHeight + 'px';
        navViewport.style.top = top + 'px';
        navigatorPanel.classList.toggle('has-scroll', maxPanY > 1);
        navigatorPanel.classList.toggle('is-visible', maxPanY > 1 || imagePreviewVisible);
        api.navigator = { visible: maxPanY > 1, panY: canvasPrefs.panY, maxPanY: maxPanY, zoom: actualZoom, viewportRatio: hostHeight / Math.max(1, contentHeight) };
      }
      function applyCanvas() {
        var logicalWidth = 375;
        var logicalHeight = logicalCanvasHeight();
        var hostWidth = Math.max(1, scrollHost.clientWidth - 24),bounds=viewBounds();
        var z = canvasPrefs.fit
          ? Math.min(1, hostWidth / logicalWidth, bounds.height/logicalHeight)
          : clamp(canvasPrefs.zoom, minZoomForHost(), maxZoomForHost());
        actualZoom = z;
        var contentHeight = logicalHeight * z;
        maxPanY = Math.max(0, contentHeight - bounds.height);
        canvasPrefs.panX = 0;
        canvasPrefs.panY = clamp(canvasPrefs.panY || 0, 0, maxPanY);
        var top = bounds.top+(contentHeight<=bounds.height?(bounds.height-contentHeight)/2:-canvasPrefs.panY);
        center.style.setProperty(vars[0], logicalWidth + 'px');
        center.style.setProperty(vars[1], logicalHeight + 'px');
        center.style.setProperty(vars[2], String(z));
        center.style.setProperty(vars[3], top + 'px');
        syncCanvasControls(z);
        api.virtualScroll = { x: 0, y: canvasPrefs.panY, maxX: 0, maxY: maxPanY, zoom: actualZoom };
        scheduleNavigatorDraw();
        if (api.active) updateHighlight();
      }
      api.applyCanvas = applyCanvas;
      api.fitView=function(){canvasPrefs.fit=true;canvasPrefs.panY=0;changeCanvas();};
      function changeCanvas() {
        canvasPrefs.width = 375;
        canvasPrefs.height = logicalCanvasHeight();
        saveCanvas();
        applyCanvas();
        if (api.active) renderInspector();
      }
      function setVirtualPan(y, persist) {
        canvasPrefs.panX = 0;
        canvasPrefs.panY = clamp(y, 0, maxPanY);
        applyCanvas();
        if (persist) saveCanvas();
      }
      function centerSelectedInView(key){
        if(!api.active||!key||maxPanY<=1)return false;
        var element=getGeometryElement(key);if(!element||!element.isConnected)return false;
        var rect=element.getBoundingClientRect(),hostRect=scrollHost.getBoundingClientRect(),bounds=viewBounds();
        if(element.ownerDocument===iframe.contentDocument){var frameRect=iframe.getBoundingClientRect(),frameWidth=iframe.contentWindow&&iframe.contentWindow.innerWidth||375,scale=frameRect.width/Math.max(1,frameWidth);rect={top:frameRect.top+rect.top*scale,bottom:frameRect.top+rect.bottom*scale,width:rect.width*scale,height:rect.height*scale};}
        if(!(rect.width>0&&rect.height>0))return false;
        var hostTop=hostRect.top+bounds.top,hostBottom=hostTop+bounds.height;
        var fullyVisible=rect.top>=hostTop+1&&rect.bottom<=hostBottom-1;
        if(fullyVisible)return false;
        var elementCenter=(rect.top+rect.bottom)/2,hostCenter=hostTop+bounds.height/2;
        var delta=elementCenter-hostCenter;
        if(Math.abs(delta)<1.5)return false;
        var previous=canvasPrefs.panY,next=clamp(previous+delta,0,maxPanY);
        if(Math.abs(next-previous)<1)return false;
        setVirtualPan(next,true);
        requestAnimationFrame(function(){if(api.active)updateHighlight();});
        return true;
      }
      api.centerSelectedInView=centerSelectedInView;
      function setZoom(nextZoom, anchorY) {
        var oldZoom = actualZoom || 1;
        var hostRect = scrollHost.getBoundingClientRect(),bounds=viewBounds();
        var py = Number.isFinite(anchorY) ? anchorY - hostRect.top : bounds.top+bounds.height/2;
        var oldTop = viewBox.getBoundingClientRect().top - hostRect.top;
        var canvasY = (py - oldTop) / oldZoom;
        canvasPrefs.fit = false;
        canvasPrefs.zoom = clamp(Math.round(nextZoom * 100) / 100, minZoomForHost(), maxZoomForHost());
        var newHeight = logicalCanvasHeight() * canvasPrefs.zoom;
        var desiredTop = py - canvasY * canvasPrefs.zoom;
        maxPanY = Math.max(0, newHeight - bounds.height);
        canvasPrefs.panY = newHeight > bounds.height ? clamp(bounds.top-desiredTop, 0, maxPanY) : 0;
        canvasPrefs.panX = 0;
        changeCanvas();
      }
      sizeOptions.forEach(function (button) {
        listen(button, 'click', function () {
          canvasPrefs.mode = button.dataset.mode === 'half' ? 'half' : 'full';
          canvasPrefs.height = logicalCanvasHeight();
          canvasPrefs.panY = 0;
          changeCanvas();
        });
      });
      wheelOptions.forEach(function(button){listen(button,'click',function(){canvasPrefs.wheelMode=button.dataset.wheel==='ctrl'?'ctrl':'wheel';saveCanvas();applyCanvas();});});
      densityOptions.forEach(function (button) {
        listen(button, 'click', function () {
          canvasPrefs.density = Number(button.dataset.density) === 1 ? 1 : 2;
          changeCanvas();
        });
      });
      listen(control('size'),'wheel',function(event){if(!event.deltaY)return;event.preventDefault();event.stopPropagation();var percentage=Math.round(actualZoom*100),next=event.deltaY<0?(Math.floor(percentage/10)+1)*10:(Math.ceil(percentage/10)-1)*10;setZoom(next/100);},{passive:false});
      listen(control('size'), 'click', function (event) { event.stopPropagation(); settings.hidden = !settings.hidden; });
      listen(control('auto'),'click',function(){api.fitView();});
      listen(document, 'pointerdown', function (event) {
        if (settings.hidden) return;
        if (settings.contains(event.target) || control('size').contains(event.target)) return;
        settings.hidden = true;
      }, true);
      listen(tools, 'keydown', function (event) {
        event.stopPropagation();
        if (event.key === 'Escape') settings.hidden = true;
      });
      listen(tools, 'keyup', function (event) { event.stopPropagation(); });

      var navDrag = null;
      listen(navMap, 'pointerdown', function (event) {
        if (event.button !== 0 || maxPanY <= 1) return;
        event.preventDefault();
        event.stopPropagation();
        var rect = navMap.getBoundingClientRect();
        var localY = clamp(event.clientY - rect.top - navMap.clientTop, 0, navHeight);
        var viewportHeight = navViewport.offsetHeight || 16;
        var currentTop = parseFloat(navViewport.style.top) || 0;
        if (!navViewport.contains(event.target)) return;
        navDrag = { id: event.pointerId, grab: localY - currentTop };
        try { navMap.setPointerCapture(event.pointerId); } catch (_) {}
      });
      listen(navMap, 'pointermove', function (event) {
        if (!navDrag || event.pointerId !== navDrag.id) return;
        var rect = navMap.getBoundingClientRect();
        var localY = clamp(event.clientY - rect.top - navMap.clientTop, 0, navHeight);
        var viewportHeight = navViewport.offsetHeight || 16;
        var top = clamp(localY - navDrag.grab, 0, navHeight - viewportHeight);
        setVirtualPan((top / Math.max(1, navHeight - viewportHeight)) * maxPanY, false);
      });
      function endNavDrag(event) {
        if (!navDrag || event.pointerId !== navDrag.id) return;
        navDrag = null;
        saveCanvas();
      }
      listen(navMap, 'pointerup', endNavDrag);
      listen(navMap, 'pointercancel', endNavDrag);

      function nextWheelZoom(event, anchorY) {
        event.preventDefault();
        var step = event.deltaY > 0 ? -0.1 : 0.1;
        var count = Math.max(1, Math.round(Math.abs(event.deltaY) / 100));
        setZoom(actualZoom + count * step, anchorY);
      }
      /** 恢复 v0.3.8 原始监听节点：完整网点区域，不拦截 iframe 内部滚轮。 */
      listen(previewBox, 'wheel', function (event) {
        if (tools.contains(event.target) || navigatorPanel.contains(event.target)) return;
        if (event.target && event.target.closest && event.target.closest('#gd-workbench-left,#gd-workbench-right,#gd-component-drawer')) return;
        if((canvasPrefs.wheelMode||'ctrl')==='ctrl'&&!event.ctrlKey&&!event.metaKey){if(maxPanY>1){event.preventDefault();setVirtualPan(canvasPrefs.panY+event.deltaY,true);}return;}
        nextWheelZoom(event, event.clientY);
      }, { passive: false });
      var canvasRaf = 0;
      function queueCanvas() {
        if (!canvasRaf) canvasRaf = requestAnimationFrame(function () { canvasRaf = 0; applyCanvas(); });
      }
      var ro = typeof ResizeObserver === 'function' ? new ResizeObserver(queueCanvas) : null;
      if (ro) { ro.observe(scrollHost); ro.observe(center); }
      listen(window, 'resize', queueCanvas);
      cleanups.push(function () {
        if (ro) ro.disconnect();
        cancelAnimationFrame(canvasRaf);
        cancelAnimationFrame(navRaf);
        tools.remove();
        navigatorPanel.remove();
        canvasStyle.remove();
        scrollHost.classList.remove('gd-canvas-scroll');
        center.classList.remove('gd-canvas-center-stage');
        viewBox.classList.remove('gd-canvas-device');
        iframe.classList.remove('gd-canvas-frame');
        vars.forEach(function (key) { center.style.removeProperty(key); });
        api.refreshNavigator = null;
        api.showImagePreview = null;
        api.hideImagePreview = null;
        api.centerSelectedInView = null;
        api.navigator = null;
        api.virtualScroll = null;
        api.fitView=null;api.applyCanvas=null;
        restoreAttr(scrollHost, oldScrollStyle);
        restoreAttr(center, oldCenterStageStyle);
        restoreAttr(iframe, oldFrameStyle);
        restoreAttr(viewBox, oldViewStyle);
        restoreAttr(previewBox, oldPreviewStyle);
        restoreAttr(historyParent, oldHistoryStyle);
      });
      queueCanvas();
    }


  }
  installGrootViewport.moduleVersion = '1.1.2';
  installGrootViewport.moduleUrl = global.document && global.document.currentScript
    ? global.document.currentScript.src
    : '';
  registry.viewport = installGrootViewport;
})(window);

