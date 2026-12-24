(function (global) {
  'use strict';

  var VERSION = '1.3.1';
  var IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'];
  var VIDEO_EXTENSIONS = ['mp4', 'webm', 'mov', 'avi', 'm3u8'];
  var COMPONENT_EXTENSIONS = IMAGE_EXTENSIONS.concat(['txt', 'pag', 'svga']).concat(VIDEO_EXTENSIONS);
  var isPlainObject = function (v) { return !!v && Object.prototype.toString.call(v) === '[object Object]'; };
  function isSeparator(c) { return c === ' ' || c === '\t' || c === '\r' || c === '\n' || c === '_' || c === '-'; }
  function trimSeparators(value) { var s = String(value || ''), a = 0, b = s.length; while (a < b && isSeparator(s.charAt(a))) a++; while (b > a && isSeparator(s.charAt(b - 1))) b--; return s.slice(a, b); }

  function basename(path) {
    var s = String(path == null ? '' : path).split('\\').join('/');
    var i = s.lastIndexOf('/');
    return i >= 0 ? s.slice(i + 1) : s;
  }

  function splitExtension(name) {
    var i = name.lastIndexOf('.');
    if (i <= 0 || i === name.length - 1) return { stem: name, extension: '' };
    return { stem: name.slice(0, i), extension: name.slice(i + 1).toLowerCase() };
  }

  function readDigits(s, start) {
    var i = start;
    while (i < s.length) {
      var c = s.charCodeAt(i);
      if (c < 48 || c > 57) break;
      i++;
    }
    return i === start ? null : { value: Number(s.slice(start, i)), end: i, raw: s.slice(start, i) };
  }

  function splitArguments(source) {
    var out = [], value = '', quote = '', escaped = false;
    for (var i = 0; i < source.length; i++) {
      var c = source.charAt(i);
      if (escaped) { value += c; escaped = false; continue; }
      if (c === '\\') { escaped = true; continue; }
      if (quote) {
        if (c === quote) quote = '';
        else value += c;
        continue;
      }
      if (c === '"' || c === "'") { quote = c; continue; }
      if (c === ',') { out.push(value.trim()); value = ''; continue; }
      value += c;
    }
    if (escaped) value += '\\';
    if (quote) return { ok: false, error: '参数引号未闭合' };
    out.push(value.trim());
    return { ok: true, values: out };
  }

  function parseBracket(source, start) {
    if (source.charAt(start) !== '[') return null;
    var depth = 0, quote = '', escaped = false;
    for (var i = start; i < source.length; i++) {
      var c = source.charAt(i);
      if (escaped) { escaped = false; continue; }
      if (c === '\\') { escaped = true; continue; }
      if (quote) { if (c === quote) quote = ''; continue; }
      if (c === '"' || c === "'") { quote = c; continue; }
      if (c === '[') depth++;
      else if (c === ']') {
        depth--;
        if (depth === 0) {
          var split = splitArguments(source.slice(start + 1, i));
          return split.ok ? { values: split.values, end: i + 1 } : { error: split.error, end: i + 1 };
        }
      }
    }
    return { error: '参数缺少右方括号', end: source.length };
  }

  function parseNumber(value, field, errors) {
    if (value === '' || value == null) { errors.push(field + ' 缺少数值'); return null; }
    var n = Number(value);
    if (!Number.isFinite(n)) { errors.push(field + ' 不是有效数字：' + value); return null; }
    return n;
  }

  function parseBool01(value, field, errors) {
    if (value === '1' || value === 1 || value === true) return true;
    if (value === '0' || value === 0 || value === false) return false;
    errors.push(field + ' 只能是 0 或 1');
    return null;
  }

  function findNumericSegment(value, requireSecTail) {
    var s = String(value || '');
    for (var i = 0; i < s.length; i++) {
      if (s.charAt(i) !== '-') continue;
      var n = readDigits(s, i + 1);
      if (!n) continue;
      var after = s.slice(n.end);
      if (!after || after.charAt(0) === '_' || after.charAt(0) === ' ' || after.charAt(0) === '-') {
        if (!requireSecTail || after) return { start: i, end: n.end, value: n.value, after: after };
      }
    }
    return null;
  }

  function parseTabPath(value) {
    var s = trimSeparators(value);
    if (s.slice(0, 3).toLowerCase() !== 'tab') return null;
    var outer = readDigits(s, 3);
    if (!outer) return null;
    var rest = s.slice(outer.end);
    var first = findNumericSegment(rest, false);
    if (!first) return null;
    var tabName = trimSeparators(rest.slice(0, first.start));
    var after = trimSeparators(rest.slice(first.end));
    var result = { tabIndex: outer.value, tabName: tabName, tabOrder: first.value, order: first.value, level: 1 };
    if (after) {
      if (after.slice(0, 3).toLowerCase() !== 'sec') return null;
      var secIndex = readDigits(after, 3);
      if (!secIndex) return null;
      var secRest = after.slice(secIndex.end);
      var secSegment = findNumericSegment(secRest, false);
      if (!secSegment) return null;
      result.secIndex = secIndex.value;
      result.secName = trimSeparators(secRest.slice(0, secSegment.start));
      result.secOrder = secSegment.value;
      result.order = secSegment.value;
      result.level = 2;
    }
    return result;
  }

  function allDigits(s) {
    if (!s) return false;
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c < 48 || c > 57) return false;
    }
    return true;
  }

  function parseMarker(stem) {
    var at = stem.indexOf('@');
    if (at < 0) return null;
    var i = at + 1;
    while (i < stem.length) {
      var c = stem.charAt(i);
      var code = c.charCodeAt(0);
      if (!((code >= 65 && code <= 90) || (code >= 97 && code <= 122) || c === '_')) break;
      i++;
    }
    if (i === at + 1) return null;
    var name = stem.slice(at + 1, i).toLowerCase();
    var marker = { name: name, start: at, prefix: stem.slice(0, at), value: '', args: null, suffix: '' };
    if (stem.charAt(i) === '=') {
      i++;
      if (stem.charAt(i) === '[') {
        var bracket = parseBracket(stem, i);
        if (!bracket) return null;
        if (bracket.error) marker.error = bracket.error;
        marker.args = bracket.values || [];
        i = bracket.end;
      } else {
        var valueStart = i;
        while (i < stem.length && stem.charAt(i) !== '_' && stem.charAt(i) !== '-') i++;
        marker.value = stem.slice(valueStart, i);
      }
    }
    marker.suffix = stem.slice(i);
    return marker;
  }

  function parseStateSuffix(suffix) {
    var s = String(suffix || '').trim();
    while (s.charAt(0) === '-' || s.charAt(0) === '_' || s.charAt(0) === ' ') s = s.slice(1);
    return s.trim();
  }

  function parsePagParent(prefix) {
    var raw = trimSeparators(prefix);
    if (!raw) {
      return {
        type: 'root',
        key: 'root',
        name: '根容器',
        order: 9999,
        raw: ''
      };
    }

    var lower = raw.toLowerCase();

    /* Header / Footer 前缀代表组件所属区域；末尾数字是该区域内的排序值。*/
    if (lower.indexOf('@header') === 0 || lower.indexOf('@footer') === 0) {
      var isHeader = lower.indexOf('@header') === 0;
      var label = isHeader ? '@header' : '@footer';
      var tail = trimSeparators(raw.slice(label.length));
      var orderValue = tail && allDigits(tail) ? Number(tail) : 9999;
      return {
        type: isHeader ? 'header' : 'footer',
        key: isHeader ? 'header' : 'footer',
        name: isHeader ? 'Header' : 'Footer',
        order: orderValue,
        raw: raw,
        resolved: false
      };
    }

    /* Tab / 二级 Tab 路径优先于普通命名容器。*/
    var tab = parseTabPath(raw);
    if (tab) {
      if (tab.level === 2) {
        return {
          type: 'subTab',
          key: 'tab:' + tab.tabIndex + '/sec:' + tab.secIndex,
          name: tab.secName || ('Sec ' + tab.secIndex),
          tab: tab,
          order: tab.secOrder || 9999,
          raw: raw,
          resolved: false
        };
      }
      return {
        type: 'tab',
        key: 'tab:' + tab.tabIndex,
        name: tab.tabName || ('Tab ' + tab.tabIndex),
        tab: tab,
        order: tab.tabOrder || 9999,
        raw: raw,
        resolved: false
      };
    }

    /* 弹窗前缀：dialog_名称-排序。*/
    if (lower.indexOf('dialog_') === 0) {
      var dialogParts = splitTrailingOrder(raw.slice(7));
      var dialogName = trimSeparators(dialogParts.name);
      return {
        type: 'dialog',
        key: 'dialog:' + dialogName.toLocaleLowerCase(),
        name: dialogName,
        order: dialogParts.order,
        raw: raw,
        resolved: false
      };
    }

    /* 显式 @box 表示前缀指向一个具名容器。*/
    var boxAt = lower.lastIndexOf('@box');
    if (boxAt >= 0 && trimSeparators(raw.slice(boxAt + 4)) === '') {
      var boxParts = splitTrailingOrder(trimSeparators(raw.slice(0, boxAt)));
      var boxName = trimSeparators(boxParts.name);
      return {
        type: 'container',
        key: 'container:' + boxName.toLocaleLowerCase(),
        name: boxName,
        order: boxParts.order,
        raw: raw,
        marker: 'box',
        resolved: false
      };
    }

    /* 其他非空前缀保留为具名父级，交由后续适配器按名称匹配；*/
    /* 不会因为当前解析器不认识它，就错误地把它当成根级组件。*/
    var namedParts = splitTrailingOrder(raw);
    var named = trimSeparators(namedParts.name) || raw;
    return {
      type: 'container',
      key: 'container:' + named.toLocaleLowerCase(),
      name: named,
      order: namedParts.order,
      raw: raw,
      unresolved: true,
      resolved: false
    };
  }

  function findPagMarker(stem) {
    var lower = String(stem || '').toLowerCase();
    var at = lower.indexOf('@pag=');
    if (at < 0) return null;

    var valueStart = at + 5;
    while (valueStart < stem.length && (stem.charAt(valueStart) === ' ' || stem.charAt(valueStart) === '\t')) valueStart++;
    var bracket = parseBracket(stem, valueStart);
    if (!bracket) return { error: 'PAG 标记缺少参数列表', start: at, prefix: stem.slice(0, at) };
    return {
      start: at,
      prefix: stem.slice(0, at),
      args: bracket.values || [],
      error: bracket.error || null,
      suffix: stem.slice(bracket.end)
    };
  }

  function parsePagName(stem, result) {
    var marker = findPagMarker(stem);
    if (!marker) return null;
    if (marker.error) result.errors.push(marker.error);

    var params = parseFields(marker.args, ['x', 'y', 'w', 'h', 'name'], result.errors);
    var pagName = params.name == null ? '' : String(params.name).trim();
    if (!pagName) result.errors.push('PAG 名称不能为空');

    var suffix = String(marker.suffix || '').trim();
    var isEntry = suffix === '-进场' || suffix === '_进场';
    if (suffix && !isEntry) {
      result.warnings.push('PAG 标记后存在未识别后缀：' + suffix);
    }

    var parentPrefix = trimSeparators(marker.prefix);
    var parent = parsePagParent(parentPrefix);
    var x = params.x == null ? 0 : params.x;
    var y = params.y == null ? 0 : params.y;
    var w = params.w == null ? 0 : params.w;
    var h = params.h == null ? 0 : params.h;
    var position = x === 0 && y === 0 ? 'relative' : 'absolute';

    result.type = 'pag';
    result.marker = 'pag';
    result.markerChain = parentPrefix ? [parent.marker || parent.type, 'pag'] : ['pag'];
    result.identity = pagName || parent.name || stem;
    result.containerName = parent.type === 'root' ? '' : parent.name;
    result.parentPrefix = parentPrefix;
    result.parent = parent;
    result.parentKey = parent.key;
    result.parentResolved = parent.type === 'root';
    result.tab = parent.tab || null;
    if (parent.type === 'dialog') result.dialogName = parent.name;
    result.order = parent.type === 'root' ? 9999 : (parent.order || 9999);
    result.params = {
      x: x,
      y: y,
      w: w,
      h: h,
      name: pagName,
      isEntry: isEntry
    };
    result.pag = {
      name: pagName,
      x: x,
      y: y,
      w: w,
      h: h,
      isEntry: isEntry,
      role: isEntry ? 'entry' : 'loop',
      position: position,
      isFloating: position === 'absolute'
    };
    result.position = position;
    result.isFloating = position === 'absolute';
    result.isContainer = false;
    result.isEmptyComponent = false;
    result.isVisualAsset = true;
    result.isNull = false;
    result.pagRole = isEntry ? 'entry' : 'loop';
    return result;
  }

  function parseName(input) {
    var fileName = basename(input);
    var parts = splitExtension(fileName);
    var stem = parts.stem;
    var ext = parts.extension;
    var result = {
      raw: fileName,
      stem: stem,
      extension: ext,
      resourceType: VIDEO_EXTENSIONS.indexOf(ext) >= 0 ? 'video' : (ext === 'pag' || ext === 'svga' ? 'animation' : (ext === 'txt' ? 'text' : (IMAGE_EXTENSIONS.indexOf(ext) >= 0 ? 'image' : 'unknown'))),
      type: 'asset',
      identity: stem,
      containerName: '',
      order: 9999,
      params: {},
      tab: null,
      state: '',
      isContainer: false,
      isEmptyComponent: ext === 'txt',
      isVisualAsset: ext !== 'txt',
      errors: [],
      warnings: []
    };
    if (!ext || COMPONENT_EXTENSIONS.indexOf(ext) < 0) {
      result.type = 'unsupported';
      result.warnings.push('不支持的文件扩展名：' + (ext || '无扩展名'));
      return result;
    }

    /* PAG 是多标记格式：@pag 是组件主体，前面的整段前缀只用于确定父级。*/
    /* 必须先扫描 @pag=，不能让前面的 @header 等标记抢先截断解析。*/
    if (ext === 'pag') {
      var pagResult = parsePagName(stem, result);
      if (pagResult) return pagResult;
    }

    var marker = parseMarker(stem);
    if (marker && marker.error) result.errors.push(marker.error);
    var prefix = marker ? trimSeparators(marker.prefix) : '';
    var pathPrefix = prefix;
    var prefixOrder = 9999;
    if (marker && (marker.name === 'btn' || marker.name === 'pag')) {
      var prefixParts = splitTrailingOrder(prefix);
      pathPrefix = trimSeparators(prefixParts.name);
      prefixOrder = prefixParts.order;
      if (prefixOrder !== 9999) result.containerOrder = prefixOrder;
    }
    var tabPath = pathPrefix ? parseTabPath(pathPrefix) : parseTabPath(stem);
    if (tabPath) { result.tab = tabPath; result.order = tabPath.order; }
    if (prefix) result.containerName = prefix;
    if (prefix.slice(0, 7).toLowerCase() === 'dialog_') {
      var dialogPrefix = splitTrailingOrder(prefix.slice(7));
      result.dialogName = dialogPrefix.name;
      if (dialogPrefix.order !== 9999) result.containerOrder = dialogPrefix.order;
    }

    if (!marker) {
      if (tabPath) {
        result.type = tabPath.level === 2 ? 'tabContent' : 'tabContent';
        result.identity = tabPath.secName || tabPath.tabName || ('Tab ' + tabPath.tabIndex);
        result.isContainer = false;
        result.isEmptyComponent = ext === 'txt';
        return result;
      }
      if (stem.slice(0, 7).toLowerCase() === 'dialog_') {
        var dialogStem = stem.slice(7);
        var dialogOrder = splitTrailingOrder(dialogStem);
        result.type = 'dialogContent'; result.identity = dialogOrder.name; result.order = dialogOrder.order;
        result.dialogName = dialogOrder.name;
        return result;
      }
      var trailing = splitTrailingOrder(stem);
      result.type = 'image'; result.identity = trimSeparators(trailing.name) || stem; result.order = trailing.order;
      return result;
    }

    /* @rich 只用于 TXT 特殊文本定义；标记前缀始终是父级路径，不作为文案。 */
    if (marker.name === 'rich') {
      if (ext !== 'txt') result.warnings.push('@rich 仅支持 TXT 文件，非 TXT 文件不会创建特殊文本组件。');
      var richStyle = parseRichStyle(marker.args, result.errors);
      var richParent = parsePagParent(prefix);
      result.type = ext === 'txt' ? 'richText' : 'unknownMarker';
      result.marker = 'rich';
      result.identity = '文本';
      result.parentPrefix = prefix;
      result.parent = richParent;
      result.parentKey = richParent.key;
      result.parentResolved = richParent.type === 'root';
      result.containerName = richParent.type === 'root' ? '' : richParent.name;
      result.dialogName = richParent.type === 'dialog' ? richParent.name : '';
      result.order = richParent.order == null ? 9999 : richParent.order;
      result.rich = richStyle;
      result.params = { rich: richStyle };
      result.position = 'absolute';
      result.isFloating = true;
      result.isContainer = false;
      result.isEmptyComponent = false;
      result.isVisualAsset = false;
      result.isNull = false;
      if (ext !== 'txt') result.warnings.push('@rich 必须使用 .txt 文件。');
      return result;
    }

    var state = parseStateSuffix(marker.suffix);
    result.marker = marker.name;
    result.state = state;
    result.identity = prefix || stem;

    if (marker.name === 'box') {
      result.type = tabPath ? 'tabContent' : 'container';
      result.isContainer = true;
      result.identity = prefix || stem;
      result.isEmptyComponent = ext === 'txt';
    } else if (marker.name === 'btn') {
      result.type = 'button';
      result.identity = marker.args && marker.args[3] != null ? marker.args[3] : prefix;
      result.params = parseFields(marker.args, ['x','y','isAnimate','name'], result.errors);
      result.params.isAnimate = parseBool01(result.params.isAnimate, 'isAnimate', result.errors);
      result.containerName = pathPrefix;
      result.state = mapButtonState(state);
    } else if (marker.name === 'pag') {
      result.type = 'pag';
      result.identity = marker.args && marker.args[4] != null ? marker.args[4] : prefix;
      result.params = parseFields(marker.args, ['x','y','w','h','name'], result.errors);
      result.containerName = pathPrefix;
      result.params.isEntry = state === '进场';
    } else if (marker.name === 'img') {
      result.type = 'floatingImage';
      result.identity = marker.args && marker.args[3] != null ? marker.args[3] : prefix;
      result.params = parseFields(marker.args, ['x','y','w','name'], result.errors);
    } else if (marker.name === 'imgcar') {
      result.type = 'carousel';
      result.identity = marker.args && marker.args[5] != null ? marker.args[5] : prefix;
      result.params = parseFields(marker.args, ['x','y','w','h','isAuto','name'], result.errors);
      result.params.isAuto = parseBool01(result.params.isAuto, 'isAuto', result.errors);
      var carOrder = parseLeadingNumber(state);
      result.params.itemOrder = carOrder == null ? 9999 : carOrder;
    } else if (marker.name === 'imgrule') {
      result.type = 'imageRule';
      result.identity = marker.args && marker.args[1] != null ? marker.args[1] : prefix;
      result.params = parseFields(marker.args, ['isClose','name'], result.errors);
      result.params.isClose = parseBool01(result.params.isClose, 'isClose', result.errors);
      result.params.ruleState = state;
    } else if (marker.name === 'video') {
      result.type = 'video';
      result.identity = marker.args && marker.args[3] != null ? marker.args[3] : prefix;
      result.params = parseFields(marker.args, ['x','y','w','name'], result.errors);
    } else if (marker.name === 'tab') {
      result.type = 'tabButton';
      result.params.tabIndex = parseNumber(marker.value, 'tabIndex', result.errors);
      result.params.selected = state === '选中';
      result.identity = 'Tab ' + (result.params.tabIndex || '');
    } else if (marker.name === 'sec') {
      result.type = 'subTabButton';
      result.tab = parseTabPath(prefix);
      result.params.secIndex = parseNumber(marker.value, 'secIndex', result.errors);
      result.params.selected = state === '选中';
      result.identity = 'Sec ' + (result.params.secIndex || '');
    } else if (marker.name === 'bg_tab') {
      result.type = 'tabBackground'; result.identity = 'Tab background';
    } else if (marker.name === 'bg_sec') {
      result.type = 'subTabBackground'; result.tab = parseTabPath(prefix); result.identity = prefix;
    } else if (marker.name === 'header' || marker.name === 'footer') {
      result.type = marker.name; var headerOrder = parseLeadingNumber(state); result.order = headerOrder == null ? 1 : headerOrder; result.identity = marker.name; result.isContainer = state.indexOf('@box') >= 0;
    } else if (marker.name === 'dialog') {
      result.type = 'dialogBackground'; result.dialogName = prefix; result.identity = prefix;
    } else {
      result.type = 'unknownMarker'; result.identity = prefix || stem;
      result.warnings.push('未识别的命名标记：@' + marker.name);
    }

    if (marker.name === 'box' && tabPath) result.order = tabPath.order;
    if (marker.name === 'bg_sec' && tabPath) result.order = tabPath.tabOrder;
    if (marker.name === 'sec' && tabPath) result.order = tabPath.secOrder || tabPath.tabOrder;
    if (result.type === 'imageRule') result.order = parseTrailingOrderFromPrefix(prefix);
    if (result.type === 'dialogBackground') result.isContainer = true;
    result.isNull = result.isEmptyComponent;
    return result;
  }
  function parseFields(args, fields, errors) {
    var out = {};
    if (!args) { errors.push('缺少参数列表'); return out; }
    if (args.length !== fields.length) errors.push('参数数量不正确：预期 ' + fields.length + ' 项，实际 ' + args.length + ' 项');
    for (var i = 0; i < fields.length; i++) {
      var key = fields[i], value = args[i];
      if (value === undefined) continue;
      if (key === 'name') out[key] = value;
      else if (key === 'isAnimate' || key === 'isAuto' || key === 'isClose') out[key] = value;
      else out[key] = parseNumber(value, key, errors);
    }
    return out;
  }

  function parseRichStyle(args, errors) {
    var out = { font: '1', color: '#000000FF', skew: 0, rotation: 0 };
    if (!args || args.length !== 4) {
      errors.push('@rich 参数格式应为 [字体编号,颜色,斜切,旋转]');
      return out;
    }
    var font = String(args[0] == null ? '' : args[0]).trim();
    if (!/^[1-9][0-9]*$/.test(font)) errors.push('@rich 字体编号必须是正整数');
    else out.font = font;
    var color = String(args[1] == null ? '' : args[1]).trim();
    if (/^#[0-9a-fA-F]{6}$/.test(color)) color += 'FF';
    if (!/^#[0-9a-fA-F]{8}$/.test(color)) errors.push('@rich 颜色应为 #RRGGBB 或 #RRGGBBAA');
    else out.color = color.toUpperCase();
    var skew = Number(args[2]), rotation = Number(args[3]);
    if (!Number.isFinite(skew)) errors.push('@rich 斜切不是有效数字');
    else out.skew = skew;
    if (!Number.isFinite(rotation)) errors.push('@rich 旋转不是有效数字');
    else out.rotation = rotation;
    return out;
  }

  function splitTrailingOrder(value) {
    var s = String(value || '');
    for (var i = s.length - 1; i >= 0; i--) {
      if (s.charAt(i) !== '-') continue;
      var tail = s.slice(i + 1);
      if (allDigits(tail)) return { name: s.slice(0, i), order: Number(tail) };
    }
    return { name: s, order: 9999 };
  }
  function stripTrailingOrder(value) { return trimSeparators(splitTrailingOrder(value).name); }
  function parseTrailingOrderFromPrefix(value) { return splitTrailingOrder(value).order; }
  function parseTrailingOrderFromStem(stem, markerStart) { return splitTrailingOrder(stem.slice(0, markerStart)).order; }
  function parseLeadingNumber(value) { var s = String(value || ''); while (s.charAt(0) === '-' || s.charAt(0) === '_') s = s.slice(1); var n = readDigits(s, 0); return n ? n.value : null; }
  function mapButtonState(state) {
    if (state === '未开启') return 'before';
    if (state === '已结束') return 'after';
    if (state === '弹窗') return 'dialogPanel';
    if (state === '关闭') return 'dialogClose';
    return state || 'default';
  }

  function safeMerge(target, source) {
    var out = isPlainObject(target) ? Object.assign({}, target) : {};
    Object.keys(source || {}).forEach(function (key) {
      if (key === '__proto__' || key === 'prototype' || key === 'constructor') return;
      var value = source[key];
      out[key] = isPlainObject(value) ? safeMerge(out[key], value) : value;
    });
    return out;
  }

  function parseTextConfig(text, fileName) {
    var source = String(text == null ? '' : text).trim();
    if (!source) return { ok: true, empty: true, version: 1, props: {}, styles: {}, metadata: {} };
    var data;
    try { data = JSON.parse(source); }
    catch (error) { return { ok: false, error: 'TXT JSON 解析失败：' + error.message, fileName: fileName || '' }; }
    if (!isPlainObject(data)) return { ok: false, error: 'TXT 正文必须是 JSON 对象', fileName: fileName || '' };
    var version = data.version == null ? 1 : data.version;
    if (version !== 1) return { ok: false, error: '不支持的 TXT JSON 版本：' + version, fileName: fileName || '' };
    var props = data.props == null ? {} : data.props;
    var styles = data.styles == null ? {} : data.styles;
    if (!isPlainObject(props)) return { ok: false, error: 'TXT JSON 的 props 必须是对象', fileName: fileName || '' };
    if (!isPlainObject(styles)) return { ok: false, error: 'TXT JSON 的 styles 必须是对象', fileName: fileName || '' };
    var metadata = data.metadata == null ? {} : data.metadata;
    if (!isPlainObject(metadata)) return { ok: false, error: 'TXT JSON 的 metadata 必须是对象', fileName: fileName || '' };
    return { ok: true, empty: false, version: 1, props: safeMerge({}, props), styles: safeMerge({}, styles), metadata: safeMerge({}, metadata) };
  }

  async function parseFiles(files) {
    var list = Array.prototype.slice.call(files || []), parsed = [], errors = [], warnings = [];
    for (var i = 0; i < list.length; i++) {
      var file = list[i];
      if (!file || !file.name || file.name.charAt(0) === '.' || String(file.webkitRelativePath || file.relativePath || '').indexOf('__MACOSX') >= 0) continue;
      var item = parseName(file.webkitRelativePath || file.relativePath || file.name);
      item.fileName = file.name;
      item.relativePath = file.webkitRelativePath || file.relativePath || file.name;
      item.file = file;
      item.sidecar = null;
      if (item.errors.length) item.errors.forEach(function (e) { errors.push(file.name + '：' + e); });
      if (item.warnings.length) item.warnings.forEach(function (w) { warnings.push(file.name + '：' + w); });
      if (item.extension === 'txt') {
        var body = '';
        try { body = typeof file.text === 'function' ? await file.text() : String(file.content || ''); }
        catch (error) { errors.push(file.name + '：无法读取 TXT 正文：' + error.message); item.txtConfig = null; }
        if (item.txtConfig === undefined) {
          var config = parseTextConfig(body, file.name);
          if (!config.ok) { errors.push(file.name + '：' + config.error); item.txtConfig = null; }
          else item.txtConfig = config;
        }
      }
      parsed.push(item);
    }

    function normalizeContainerName(value) {
      var s = String(value || '').trim();
      var boxAt = s.toLowerCase().lastIndexOf('@box');
      if (boxAt >= 0) s = s.slice(0, boxAt);
      return trimSeparators(splitTrailingOrder(s).name).toLocaleLowerCase();
    }

    function hasPagParent(parent) {
      if (!parent || parent.type === 'root') return true;
      return parsed.some(function (candidate) {
        if (candidate.type === 'pag') return false;
        if (parent.type === 'header' || parent.type === 'footer') {
          return candidate.type === parent.type &&
            (candidate.order === parent.order || candidate.isContainer || parent.order === 9999);
        }
        if (parent.type === 'tab') {
          var candidateTab = candidate.params && candidate.params.tabIndex != null
            ? candidate.params.tabIndex
            : (candidate.tab && candidate.tab.tabIndex);
          return candidateTab === parent.tab.tabIndex &&
            (candidate.type === 'tabButton' || candidate.type === 'tabContent' || candidate.type === 'tabBackground');
        }
        if (parent.type === 'subTab') {
          var candidateTabIndex = candidate.params && candidate.params.tabIndex != null
            ? candidate.params.tabIndex
            : (candidate.tab && candidate.tab.tabIndex);
          var candidateSecIndex = candidate.params && candidate.params.secIndex != null
            ? candidate.params.secIndex
            : (candidate.tab && candidate.tab.secIndex);
          return candidateTabIndex === parent.tab.tabIndex &&
            candidateSecIndex === parent.tab.secIndex &&
            (candidate.type === 'subTabButton' || candidate.type === 'subTabBackground' || candidate.type === 'tabContent');
        }
        if (parent.type === 'dialog') {
          return String(candidate.dialogName || '').toLocaleLowerCase() === String(parent.name || '').toLocaleLowerCase() ||
            (candidate.type === 'dialogBackground' && String(candidate.containerName || '').toLocaleLowerCase().indexOf(String(parent.name || '').toLocaleLowerCase()) >= 0);
        }
        if (parent.type === 'container') {
          var candidateName = normalizeContainerName(candidate.identity || candidate.containerName);
          return candidate.type === 'container' && candidateName === normalizeContainerName(parent.name);
        }
        return false;
      });
    }

    parsed.forEach(function (item) {
      if (item.type !== 'pag' || !item.parent || item.parent.type === 'root') return;
      var requestedParent = item.parent;
      if (hasPagParent(requestedParent)) {
        requestedParent.resolved = true;
        requestedParent.unresolved = false;
        item.parentResolved = true;
        return;
      }
      item.requestedParent = requestedParent;
      item.parent = {
        type: 'root',
        key: 'root',
        name: '根容器',
        order: 9999,
        raw: '',
        resolved: true,
        fallbackFrom: requestedParent
      };
      item.parentKey = 'root';
      item.containerName = '';
      item.parentResolved = false;
      warnings.push(item.fileName + '：未找到父级「' + (requestedParent.name || requestedParent.type) + '」，已放入根容器。');
    });

    function sidecarKey(item) {
      var path = String(item.relativePath || item.fileName || '').split('\\').join('/');
      var slash = path.lastIndexOf('/');
      var directory = slash >= 0 ? path.slice(0, slash) : '';
      return directory.toLocaleLowerCase() + '\u0000' + String(item.stem || '').toLocaleLowerCase();
    }
    var byStem = Object.create(null);
    parsed.forEach(function (item) {
      if (item.extension === 'txt') return;
      var key = sidecarKey(item);
      if (!byStem[key]) byStem[key] = [];
      byStem[key].push(item);
    });
    var rawOutput = [];
    parsed.forEach(function (item) {
      if (item.extension !== 'txt') { rawOutput.push(item); return; }
      if (item.type === 'richText') {
        item.isEmptyComponent = false;
        item.isNull = false;
        item.isVisualAsset = false;
        item.textProps = item.txtConfig && item.txtConfig.ok ? safeMerge({}, item.txtConfig.props) : {};
        item.textStyles = item.txtConfig && item.txtConfig.ok ? safeMerge({}, item.txtConfig.styles) : {};
        item.textContent = item.textProps && typeof item.textProps.content === 'string' ? item.textProps.content : '';
        item.rich = item.rich || (item.params && item.params.rich) || null;
        item.effectiveProps = safeMerge(safeMerge({}, item.params || {}), item.textProps || {});
        item.effectiveProps.rich = item.rich;
        rawOutput.push(item);
        return;
      }
      var matches = byStem[sidecarKey(item)] || [];
      if (matches.length) {
        matches.forEach(function (target) {
          target.sidecar = item;
          target.txtConfig = item.txtConfig;
          target.isEmptyComponent = false;
          target.isNull = false;
        });
        item.mergedInto = matches.map(function (m) { return m.fileName; });
      } else {
        item.isEmptyComponent = true;
        item.isNull = true;
        item.isVisualAsset = false;
        if (item.type === 'asset' || item.type === 'image') item.type = 'emptyComponent';
        rawOutput.push(item);
      }
    });

    /* PAG 的「循环/单文件」与「进场」是同一个组件的两份资源，按目录、父级和组件名合并。*/
    var pagGroups = Object.create(null);
    var output = [];
    rawOutput.forEach(function (item) {
      if (item.type !== 'pag') {
        output.push(item);
        return;
      }
      var path = String(item.relativePath || item.fileName || '').split('\\').join('/');
      var slash = path.lastIndexOf('/');
      var directory = slash >= 0 ? path.slice(0, slash) : '';
      var key = directory.toLocaleLowerCase() + '\u0000' +
        String(item.parentKey || 'root').toLocaleLowerCase() + '\u0000' +
        String(item.order == null ? 9999 : item.order) + '\u0000' +
        String(item.identity || '').toLocaleLowerCase();
      if (!pagGroups[key]) pagGroups[key] = [];
      pagGroups[key].push(item);
    });

    Object.keys(pagGroups).forEach(function (key) {
      var group = pagGroups[key];
      var entryItems = group.filter(function (item) { return !!(item.params && item.params.isEntry); });
      var loopItems = group.filter(function (item) { return !(item.params && item.params.isEntry); });
      var entryItem = entryItems[0] || null;
      var loopItem = loopItems[0] || null;
      var canonical = loopItem || entryItem;
      if (!canonical) return;

      if (entryItem && loopItem) {
        var geometryKeys = ['x', 'y', 'w', 'h'];
        var geometryMismatch = geometryKeys.some(function (key) {
          return Number(entryItem.params && entryItem.params[key]) !== Number(loopItem.params && loopItem.params[key]);
        });
        if (geometryMismatch) {
          warnings.push(canonical.identity + '：进场与循环 PAG 的坐标/尺寸不一致，暂时以循环文件参数为准。');
        }
      }

      if (entryItems.length > 1) {
        warnings.push(canonical.identity + '：发现多个 PAG 进场文件，暂时使用第一个：' + entryItems[0].fileName);
      }
      if (loopItems.length > 1) {
        warnings.push(canonical.identity + '：发现多个 PAG 循环文件，暂时使用第一个：' + loopItems[0].fileName);
      }

      /* 只有一份资源时，沿用插件原有规则：进场和循环属性都指向这份文件。*/
      var resolvedEntry = entryItem || loopItem;
      var resolvedLoop = loopItem || entryItem;
      canonical.entryPagFile = resolvedEntry ? resolvedEntry.file : null;
      canonical.loopPagFile = resolvedLoop ? resolvedLoop.file : null;
      canonical.entryPagFileName = resolvedEntry ? resolvedEntry.fileName : null;
      canonical.loopPagFileName = resolvedLoop ? resolvedLoop.fileName : null;
      canonical.pagFiles = {
        entry: canonical.entryPagFile,
        loop: canonical.loopPagFile
      };
      canonical.pagFileNames = {
        entry: canonical.entryPagFileName,
        loop: canonical.loopPagFileName
      };
      canonical.sourceFiles = group.map(function (item) { return item.file; }).filter(Boolean);
      canonical.fileNames = group.map(function (item) { return item.fileName; });
      canonical.pagPairState = entryItem && loopItem ? 'paired' : 'single';
      canonical.pagRole = canonical.pagPairState;
      output.push(canonical);
    });

    output.sort(function (a, b) {
      var at = a.tab ? a.tab.tabIndex : 0, bt = b.tab ? b.tab.tabIndex : 0;
      if (at !== bt) return at - bt;
      var as = a.tab ? (a.tab.secIndex || 0) : 0, bs = b.tab ? (b.tab.secIndex || 0) : 0;
      if (as !== bs) return as - bs;
      return (a.order || 9999) - (b.order || 9999);
    });
    return { version: VERSION, files: output, errors: errors, warnings: warnings, stats: {
      input: list.length, parsed: parsed.length, output: output.length,
      emptyComponents: output.filter(function (x) { return x.isEmptyComponent; }).length,
      txtMerged: parsed.filter(function (x) { return x.extension === 'txt' && x.mergedInto; }).length,
      richTexts: output.filter(function (x) { return x.type === 'richText'; }).length
    } };
  }



  function candidateNameKey(value) {
    var source = String(value || '').trim();
    var parts = splitTrailingOrder(source);
    return trimSeparators(parts.name).toLocaleLowerCase();
  }

  function buildCandidateTree(result) {
    var sourceFiles = result && Array.isArray(result.files) ? result.files : [];
    var nodes = [];
    var containers = new Map();
    var grouped = new Map();
    var unsupportedReason = {
      richText: '特殊字体需要文本渲染、PNG 生成及 @richfor 关联流程，暂不自动创建。',
      tabButton: 'Tab 按钮属于 Tabs 组件的静态参数，需要专门的 Tab 结构适配。',
      tabBackground: 'Tab 背景属于 Tabs 组件的静态参数，需要专门的 Tab 结构适配。',
      subTabButton: '二级 Tab 按钮需要专门的 Tab 结构适配。',
      subTabBackground: '二级 Tab 背景需要专门的 Tab 结构适配。',
      tabContent: 'Tab 内容需要先构建 Tabs 组件及 panel 槽位。',
      dialogBackground: '动态弹窗需要按钮与弹窗容器的关联结构。',
      dialogContent: '动态弹窗内容需要专门的弹窗容器结构。',
      emptyComponent: '独立空 TXT 暂无明确的原生组件类型。',
      unknownMarker: '存在未识别的命名标记。',
      unsupported: '文件类型不受支持。',
      asset: '未识别为可创建的组件类型。'
    };
    var componentKeys = {
      container: 'groot-div',
      image: 'liveGrootLiveImage',
      floatingImage: 'liveGrootLiveImage',
      header: 'liveGrootLiveImage',
      footer: 'liveGrootLiveImage',
      button: 'liveGrootCommonButtonTask',
      pag: 'vodGrootCommonPagPlayer',
      video: 'commonGrootVideo',
      carousel: 'commonGrootIegCarousel',
      imageRule: 'vodGrootIegImgRule'
    };

    function parentInfoOf(item) {
      if (item.type === 'container' || item.isContainer) return { name: '', order: 9999 };
      var name = '';
      var order = 9999;
      if (item.parent && item.parent.type === 'container') {
        name = item.parent.name || '';
        order = Number(item.parent.order);
      } else {
        name = item.containerName || '';
        order = Number(item.containerOrder);
      }
      var parts = splitTrailingOrder(String(name || '').trim());
      if (!Number.isFinite(order) || order === 9999) order = parts.order;
      return {
        name: trimSeparators(parts.name || name),
        order: Number.isFinite(order) ? order : 9999
      };
    }

    function makeNode(type, identity, parentInfo, items) {
      var id = 'candidate-' + nodes.length;
      var first = items[0] || {};
      var node = {
        id: id,
        type: type,
        identity: String(identity || first.identity || first.fileName || type),
        label: String(identity || first.identity || first.fileName || type),
        parentName: parentInfo && parentInfo.name || '',
        parentOrder: parentInfo && parentInfo.order != null ? parentInfo.order : 9999,
        parentId: null,
        slotName: null,
        order: Number.isFinite(Number(first.order)) && Number(first.order) !== 9999
          ? Number(first.order)
          : (splitTrailingOrder(String(identity || first.identity || '')).order || 9999),
        componentKey: componentKeys[type] || '',
        importable: !!componentKeys[type],
        warnings: [],
        errors: [],
        fileNames: [],
        assets: [],
        sourceItems: items,
        txtConfig: first.txtConfig && first.txtConfig.ok ? first.txtConfig : null,
        children: []
      };
      items.forEach(function (item) {
        if (item.fileName) node.fileNames.push(item.fileName);
        (item.errors || []).forEach(function (message) { node.errors.push(item.fileName + '：' + message); });
        (item.warnings || []).forEach(function (message) { node.warnings.push(item.fileName + '：' + message); });
      });
      if (node.importable && node.errors.length) {
        node.importable = false;
        node.reason = '命名参数存在错误，已阻止创建。';
      }
      if (!node.importable) {
        node.reason = node.reason || unsupportedReason[type] || '该类型尚未接入原生创建映射。';
        if (node.warnings.indexOf(node.reason) < 0) node.warnings.push(node.reason);
      }
      nodes.push(node);
      return node;
    }

    function addAsset(node, role, item, suffix) {
      if (!item || !item.file) return null;
      var key = node.id + ':' + role + (suffix == null ? '' : ':' + suffix);
      var asset = { key: key, role: role, file: item.file, fileName: item.fileName || item.file.name || '' };
      node.assets.push(asset);
      return asset;
    }

    function groupKey(type, item) {
      var parentInfo = parentInfoOf(item);
      return type + '\u0000' + candidateNameKey(parentInfo.name) + '\u0000' +
        String(parentInfo.order) + '\u0000' +
        String(item.identity || item.fileName || '').trim().toLocaleLowerCase();
    }

    sourceFiles.forEach(function (item, sourceIndex) {
      var parentInfo = parentInfoOf(item);
      var displayIdentity = item.type === 'image' && !item.marker
        ? (item.stem || item.identity)
        : item.identity;
      if (item.type === 'button' || item.type === 'carousel' || item.type === 'imageRule') {
        var key = groupKey(item.type, item);
        if (!grouped.has(key)) grouped.set(key, { type: item.type, identity: displayIdentity, parentInfo: parentInfo, items: [] });
        grouped.get(key).items.push(item);
      } else {
        grouped.set('single\u0000' + sourceIndex + '\u0000' + String(item.fileName || ''), {
          type: item.type,
          identity: displayIdentity,
          parentInfo: parentInfo,
          items: [item]
        });
      }
    });

    grouped.forEach(function (group) {
      var type = group.type;
      var items = group.items.slice();
      if ((type === 'header' || type === 'footer') && items[0] && items[0].isContainer) type = 'container';
      var node = makeNode(type, group.identity, group.parentInfo, items);
      if (type === 'container') {
        var item = items[0];
        if (item && item.file && item.resourceType === 'image') addAsset(node, 'background', item);
      } else if (type === 'image' || type === 'floatingImage' || type === 'header' || type === 'footer') {
        addAsset(node, 'image', items[0]);
      } else if (type === 'button') {
        var roles = ['default', 'before', 'after', 'dialogPanel', 'dialogClose'];
        var byRole = Object.create(null);
        items.forEach(function (item) {
          var role = roles.indexOf(item.state) >= 0 ? item.state : 'default';
          if (byRole[role]) {
            node.warnings.push('按钮状态「' + role + '」存在重复文件，使用第一个：' + byRole[role].fileName);
            return;
          }
          byRole[role] = item;
          addAsset(node, role, item);
        });
      } else if (type === 'pag') {
        var pagItem = items[0];
        if (pagItem && pagItem.entryPagFile) addAsset(node, 'entry', { file: pagItem.entryPagFile, fileName: pagItem.entryPagFileName || pagItem.fileName });
        if (pagItem && pagItem.loopPagFile) addAsset(node, 'loop', { file: pagItem.loopPagFile, fileName: pagItem.loopPagFileName || pagItem.fileName });
      } else if (type === 'video') {
        addAsset(node, 'video', items[0]);
      } else if (type === 'carousel') {
        items.sort(function (a, b) {
          return Number(a.params && a.params.itemOrder || a.order || 9999) -
            Number(b.params && b.params.itemOrder || b.order || 9999);
        });
        node.order = Number(items[0] && items[0].params && items[0].params.itemOrder || node.order || 9999);
        items.forEach(function (item, index) { addAsset(node, 'slide', item, index); });
      } else if (type === 'imageRule') {
        items.forEach(function (item) {
          var role = item.params && item.params.ruleState === '收起' ? 'close' : 'open';
          if (node.assets.some(function (asset) { return asset.role === role; })) {
            node.warnings.push('图片规则「' + role + '」存在重复文件，使用第一个。');
            return;
          }
          addAsset(node, role, item);
        });
      }

      if (node.importable && !node.assets.length && ['image', 'floatingImage', 'header', 'footer', 'button', 'pag', 'video', 'carousel', 'imageRule'].indexOf(type) >= 0) {
        node.importable = false;
        node.reason = '没有找到可上传的资源文件。';
        node.warnings.push(node.reason);
      }
      if (node.importable && node.sourceItems.some(function (item) {
        return (item.txtConfig && !item.txtConfig.ok) || (item.sidecar && !item.sidecar.txtConfig);
      })) {
        node.importable = false;
        node.reason = 'TXT 参数解析失败，已阻止创建。';
        node.warnings.push(node.reason);
      }
    });

    var containerNodes = nodes.filter(function (node) { return node.type === 'container'; });

    function findContainerByName(name, requestedOrder) {
      if (!name) return null;
      var rawName = trimSeparators(String(name)).toLocaleLowerCase();
      var nameParts = splitTrailingOrder(rawName);
      var baseKey = candidateNameKey(nameParts.name || rawName);
      var desiredOrder = Number(requestedOrder);
      if (!Number.isFinite(desiredOrder) || desiredOrder === 9999) desiredOrder = nameParts.order;
      var matches = containerNodes.filter(function (container) {
        return candidateNameKey(container.identity) === baseKey;
      });
      if (!matches.length) return null;
      if (Number.isFinite(desiredOrder) && desiredOrder !== 9999) {
        var ordered = matches.filter(function (container) { return Number(container.order) === desiredOrder; });
        if (ordered.length) return ordered[0];
      }
      var exact = matches.filter(function (container) {
        return trimSeparators(String(container.identity || '')).toLocaleLowerCase() === rawName;
      });
      return exact[0] || matches[0];
    }

    function inferImageContainer(node) {
      if (node.type !== 'image') return null;
      var item = node.sourceItems && node.sourceItems[0];
      var stem = String(item && (item.stem || item.fileName) || '').toLocaleLowerCase();
      if (!stem) return null;
      var matches = containerNodes.filter(function (container) {
        if (container === node) return false;
        var name = trimSeparators(String(container.identity || '')).toLocaleLowerCase();
        if (!name || stem.length <= name.length || stem.slice(0, name.length) !== name) return false;
        return isSeparator(stem.charAt(name.length));
      });
      matches.sort(function (a, b) {
        return String(b.identity || '').length - String(a.identity || '').length;
      });
      return matches[0] || null;
    }

    nodes.forEach(function (node) {
      var parent = node.parentName
        ? findContainerByName(node.parentName, node.parentOrder)
        : inferImageContainer(node);
      if (parent && parent !== node) {
        node.parentId = parent.id;
        node.parentName = parent.identity;
        node.parentOrder = parent.order;
        node.slotName = 'default';
      }
    });

    nodes.forEach(function (node) {
      if (node.parentId) {
        var parent = nodes.find(function (candidate) { return candidate.id === node.parentId; });
        if (parent) parent.children.push(node);
      }
    });

    function sortTree(list) {
      list.sort(function (a, b) {
        return a.order - b.order || a.label.localeCompare(b.label, 'zh-CN');
      });
      list.forEach(function (node) { sortTree(node.children); });
    }
    var roots = nodes.filter(function (node) { return !node.parentId; });
    sortTree(roots);

    return {
      version: '1.0.0',
      roots: roots,
      nodes: nodes,
      stats: {
        total: nodes.length,
        importable: nodes.filter(function (node) { return node.importable; }).length,
        unsupported: nodes.filter(function (node) { return !node.importable; }).length,
        errors: nodes.reduce(function (count, node) { return count + node.errors.length; }, 0),
        warnings: nodes.reduce(function (count, node) { return count + node.warnings.length; }, 0)
      },
      errors: (result && result.errors || []).slice(),
      warnings: (result && result.warnings || []).slice()
    };
  }

  function buildLayerSpec(candidateTree, uploadedUrls) {
    var tree = candidateTree || {};
    var urlMap = uploadedUrls || {};
    var selected = (tree.nodes || []).filter(function (node) {
      return node.importable;
    });
    var selectedById = new Map();
    selected.forEach(function (node) { selectedById.set(node.id, node); });
    if (!selected.length) throw new Error('没有找到可创建的组件。');

    function propsFor(node) {
      var item = node.sourceItems && node.sourceItems[0] || {};
      var params = item.params || {};
      var props = {};
      var styles = {};
      var files = node.assets || [];
      function getRole(role) {
        var asset = files.find(function (entry) { return entry.role === role; });
        return asset ? urlMap[asset.key] || '' : '';
      }

      if (node.type === 'container') {
        var background = getRole('background');
        if (background) {
          props.backgroundImage = background;
          props.autoBgHeight = true;
        }
      } else if (node.type === 'image' || node.type === 'header' || node.type === 'footer') {
        props.imgUrl = getRole('image');
      } else if (node.type === 'floatingImage') {
        var scalePercent = Math.max(1, Math.min(100, Math.round(Number(params.w || 0) / 7.5)));
        var scaledWidth = 375 * (scalePercent / 100);
        var centerX = Number(params.x || 0) / 2 + scaledWidth / 2;
        props.imgUrl = getRole('image');
        props.position = 'absolute';
        props.horizontal = 'marginLeft';
        props.vertical = 'top';
        props.horizontalVal = Math.floor(centerX - 187.5);
        props.verticalVal = Math.floor(Number(params.y || 0) / 2);
        props.deep = 2;
        props.scalePercent = scalePercent;
      } else if (node.type === 'button') {
        var fallback = getRole('default') || getRole('before') || getRole('after') || getRole('dialogPanel') || getRole('dialogClose');
        props.buttonName = node.identity;
        props.isDynamicShow = !!params.isAnimate;
        props.position = 'absolute';
        props.horizontal = 'left';
        props.vertical = 'top';
        props.horizontalVal = Math.floor(Number(params.x || 0) / 2);
        props.verticalVal = Math.floor(Number(params.y || 0) / 2);
        props.cover = getRole('default') || fallback;
        props.coverBefore = getRole('before') || props.cover;
        props.coverAfter = getRole('after') || props.cover;
        if (getRole('dialogPanel') || getRole('dialogClose')) {
          props.jumpAction = {};
          if (getRole('dialogPanel')) {
            props.jumpAction.handleType = 'HANDLE_TO_POP';
            props.jumpAction.dialogPanelCover = getRole('dialogPanel');
          }
          if (getRole('dialogClose')) props.jumpAction.dialogCloseCover = getRole('dialogClose');
        }
      } else if (node.type === 'pag') {
        var pag = item.pag || {};
        props.position = pag.position || (Number(params.x || 0) === 0 && Number(params.y || 0) === 0 ? 'relative' : 'absolute');
        props.horizontalVal = props.position === 'relative' ? 0 : Math.floor(Number(params.x || 0) / 2);
        props.verticalVal = props.position === 'relative' ? 0 : Math.floor(Number(params.y || 0) / 2);
        if (Number(params.w || 0)) props.pagWidth = Math.floor(Number(params.w) / 2);
        if (Number(params.h || 0)) props.pagHeight = Math.floor(Number(params.h) / 2);
        props.entryPagFile = getRole('entry') || getRole('loop');
        props.loopPagFile = getRole('loop') || getRole('entry');
      } else if (node.type === 'video') {
        props.src = getRole('video');
        styles.position = 'absolute';
        styles.left = Math.floor(Number(params.x || 0) / 2) + 'px';
        styles.top = Math.floor(Number(params.y || 0) / 2) + 'px';
        if (Number(params.w || 0)) styles.width = Math.floor(Number(params.w) / 2) + 'px';
      } else if (node.type === 'carousel') {
        var first = item.params || {};
        props.innerStyle = {
          width: Math.floor(Number(first.w || 0) / 2),
          height: Math.floor(Number(first.h || 0) / 2 + Number(first.y || 0) / 2),
          left: Math.floor(Number(first.x || 0) / 2),
          top: Math.floor(Number(first.y || 0) / 2),
          isUseInnerHeight: true
        };
        props.auto = !!first.isAuto;
        props.sliderList = files.filter(function (asset) { return asset.role === 'slide'; }).map(function (asset) {
          return {
            src: urlMap[asset.key] || '',
            title: '',
            url: '',
            dialogTitleCover: '',
            dialogPanelCover: '',
            dialogCloseCover: '',
            dialogHeight: '100',
            dialogIsRepeat: false
          };
        });
      } else if (node.type === 'imageRule') {
        props.openImage = getRole('open');
        props.closeImage = getRole('close');
        props.defaultOpen = !(params.isClose === true);
      }

      (node.sourceItems || []).forEach(function (sourceItem) {
        var txt = sourceItem.txtConfig;
        if (txt && txt.ok) {
          props = safeMerge(props, txt.props || {});
          styles = safeMerge(styles, txt.styles || {});
        }
      });
      return { props: props, styles: styles };
    }

    var specNodes = selected.map(function (node, index) {
      var parentSelected = node.parentId && selectedById.has(node.parentId);
      var converted = propsFor(node);
      var entry = {
        id: node.id,
        componentKey: node.componentKey,
        parentId: parentSelected ? node.parentId : null,
        slotName: parentSelected ? (node.slotName || 'default') : null,
        index: node.order === 9999 ? index : node.order,
        mode: 'sparse',
        aliasName: node.identity,
        props: converted.props
      };
      if (Object.keys(converted.styles).length) entry.overrides = { data: { styles: converted.styles } };
      return entry;
    });
    return {
      version: '1.0.0',
      mode: 'sparse',
      roots: specNodes.filter(function (node) { return node.parentId == null; }).map(function (node) { return node.id; }),
      nodes: specNodes
    };
  }

  var api = {
    version: VERSION,
    parseName: parseName,
    parseTabPath: parseTabPath,
    parseTextConfig: parseTextConfig,
    parseFiles: parseFiles,
    buildCandidateTree: buildCandidateTree,
    buildLayerSpec: buildLayerSpec
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (global) global.GrootNamingParser = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));

/* Groot Layer Instantiator Module
 * Stable path: groot/core/Groot_Layer_Instantiator_Module.js
 * Provides a store-agnostic tree instantiation engine. Editor-specific operations
 * are injected by the bookmark script through a small adapter contract.
 */
(function (global) {
  'use strict';

  var registry = global.GrootModules;
  if (!registry || typeof registry !== 'object') {
    registry = {};
    global.GrootModules = registry;
  }

  function cloneValue(value, mapping, seen) {
    if (typeof value === 'string') return mapping.get(value) || value;
    if (!value || typeof value !== 'object') return value;
    if (seen.has(value)) return seen.get(value);
    var proto = Object.getPrototypeOf(value);
    if (value instanceof Map) {
      var mapCopy = new Map();
      seen.set(value, mapCopy);
      value.forEach(function (item, key) {
        mapCopy.set(mapping.get(key) || key, cloneValue(item, mapping, seen));
      });
      return mapCopy;
    }
    if (!Array.isArray(value) && proto !== Object.prototype && proto !== null) return value;
    var output = Array.isArray(value) ? [] : {};
    seen.set(value, output);
    Object.keys(value).forEach(function (key) {
      output[mapping.get(key) || key] = cloneValue(value[key], mapping, seen);
    });
    return output;
  }

  function clearSlotChildren(record, adapter) {
    var slots = record && (record.slots || (record.data && record.data.slots));
    if (!slots) return;
    adapter.getSlotNames(record).forEach(function (name) {
      var value = adapter.getSlotValue(record, name);
      if (Array.isArray(value)) {
        if (slots instanceof Map) slots.set(name, []);
        else slots[name] = [];
      } else if (value && Array.isArray(value.children)) {
        value.children = [];
      }
    });
  }

  function cloneWithNativeIdentity(sourceRecord, nativeRecord, parentKey, mapping, clearChildren, adapter) {
    var copy = cloneValue(sourceRecord, mapping || new Map(), new WeakMap());
    if (nativeRecord && Object.prototype.hasOwnProperty.call(nativeRecord, 'instanceUUID')) {
      copy.instanceUUID = nativeRecord.instanceUUID;
    } else if (Object.prototype.hasOwnProperty.call(copy, 'instanceUUID')) {
      delete copy.instanceUUID;
    }
    copy.parentInstanceKey = parentKey;
    if (clearChildren) clearSlotChildren(copy, adapter);
    return copy;
  }

  function mergeSparseValue(target, source) {
    if (Array.isArray(source)) {
      return source.map(function (value) {
        return value && typeof value === 'object'
          ? mergeSparseValue(Array.isArray(value) ? [] : {}, value)
          : value;
      });
    }
    if (!source || typeof source !== 'object') return source;
    var output = target && typeof target === 'object' && !Array.isArray(target)
      ? Object.assign({}, target)
      : {};
    Object.keys(source).forEach(function (key) {
      output[key] = source[key] && typeof source[key] === 'object'
        ? mergeSparseValue(output[key], source[key])
        : source[key];
    });
    return output;
  }

  function applySparseSpec(nativeRecord, node, parentKey) {
    var output = cloneValue(nativeRecord, new Map(), new WeakMap());
    var protectedFields = new Set(['grootKey', 'instanceUUID', 'parentInstanceKey', 'slots', 'id', 'key']);
    var overrides = node.overrides && typeof node.overrides === 'object' ? node.overrides : {};
    Object.keys(overrides).forEach(function (field) {
      if (protectedFields.has(field)) return;
      if (field === 'data' && overrides.data && typeof overrides.data === 'object') {
        var dataPatch = Object.assign({}, overrides.data);
        delete dataPatch.slots;
        output.data = mergeSparseValue(output.data || {}, dataPatch);
      } else {
        output[field] = mergeSparseValue(output[field], overrides[field]);
      }
    });
    if (node.props && typeof node.props === 'object') {
      output.data = output.data || {};
      output.data.propsData = output.data.propsData || {};
      output.data.propsData.static = mergeSparseValue(
        output.data.propsData.static || {},
        node.props
      );
    }
    if (node.aliasName != null) {
      output.data = Object.assign({}, output.data, { aliasName: String(node.aliasName) });
    }
    output.parentInstanceKey = parentKey;
    return output;
  }

  function createLayerInstantiator(adapter) {
    var required = [
      'getCurrentRecords',
      'snapshotRecords',
      'cloneRecords',
      'getSelectedKey',
      'restoreSelection',
      'getSlotNames',
      'getSlotValue',
      'getSlotArray',
      'resolveChildDestination',
      'findComponentSetting',
      'addInstance',
      'replaceRecords'
    ];
    required.forEach(function (name) {
      if (!adapter || typeof adapter[name] !== 'function') {
        throw new Error('[Groot Layer Instantiator] Missing adapter method: ' + name);
      }
    });

    function normalizeTree(spec) {
      if (!spec || !Array.isArray(spec.roots) || !Array.isArray(spec.nodes)) {
        throw new Error('组件树数据格式无效：需要 roots 和 nodes。');
      }

      var byId = new Map();
      spec.nodes.forEach(function (node, index) {
        if (!node || node.id == null || !node.componentKey) {
          throw new Error('组件树节点缺少 id 或 componentKey，位置：' + index);
        }
        var id = String(node.id);
        if (byId.has(id)) throw new Error('组件树节点 ID 重复：' + id);
        byId.set(id, {
          id: id,
          componentKey: String(node.componentKey),
          parentId: node.parentId == null ? null : String(node.parentId),
          slotName: node.slotName == null ? null : String(node.slotName),
          index: Number.isFinite(Number(node.index)) ? Number(node.index) : index,
          mode: node.mode || spec.mode || 'sparse',
          sourceRecord: node.sourceRecord || null,
          original: node,
          inputIndex: index
        });
      });

      var roots = spec.roots.map(String);
      if (!roots.length) throw new Error('组件树没有根节点。');
      var rootSet = new Set(roots);
      if (rootSet.size !== roots.length) throw new Error('组件树根节点重复。');

      var children = new Map();
      byId.forEach(function (node) {
        if (node.parentId == null) {
          if (!rootSet.has(node.id)) throw new Error('未声明的根节点：' + node.id);
          return;
        }
        if (!byId.has(node.parentId)) throw new Error('找不到父节点：' + node.parentId);
        if (!node.slotName) throw new Error('子节点缺少槽位名称：' + node.id);
        if (!children.has(node.parentId)) children.set(node.parentId, []);
        children.get(node.parentId).push(node);
      });

      roots.forEach(function (id) {
        if (!byId.has(id)) throw new Error('找不到根节点：' + id);
        if (byId.get(id).parentId != null) throw new Error('根节点不能声明 parentId：' + id);
      });

      var ordered = [];
      var visiting = new Set();
      var visited = new Set();

      function walk(id) {
        if (visiting.has(id)) throw new Error('组件树存在循环引用：' + id);
        if (visited.has(id)) throw new Error('组件树节点被重复引用：' + id);
        var node = byId.get(id);
        if (!node) throw new Error('组件树节点不存在：' + id);
        visiting.add(id);
        ordered.push(node);
        var list = (children.get(id) || []).slice().sort(function (a, b) {
          if (a.slotName !== b.slotName) return a.slotName.localeCompare(b.slotName);
          return a.index - b.index || a.inputIndex - b.inputIndex;
        });
        list.forEach(function (child) { walk(child.id); });
        visiting.delete(id);
        visited.add(id);
      }

      roots.forEach(walk);
      if (visited.size !== byId.size) {
        var orphan = Array.from(byId.keys()).filter(function (id) { return !visited.has(id); });
        throw new Error('组件树包含无法从根节点到达的节点：' + orphan.join(', '));
      }

      return { roots: roots, nodes: ordered, source: spec };
    }

    function createNativeInstance(componentKey, destination) {
      var setting = adapter.findComponentSetting(componentKey);
      if (!setting) throw new Error('找不到组件原生定义，无法创建：' + componentKey);
      var before = adapter.getCurrentRecords();
      var beforeKeys = new Set(Object.keys(before));
      adapter.addInstance({
        componentSetting: setting,
        parentInstanceKey: destination.parentKey,
        indexPosition: destination.index,
        slotName: destination.slotName
      });
      var latest = adapter.getCurrentRecords();
      var added = Object.keys(latest).filter(function (key) {
        return !beforeKeys.has(key) && latest[key] && latest[key].grootKey === componentKey;
      });
      if (added.length !== 1) {
        throw new Error('原生创建没有返回唯一的新实例，组件：' + componentKey + '，新增：' + added.length);
      }
      return added[0];
    }

    function validateDestination(destination, nodeId) {
      if (!destination || !destination.parentKey || !destination.slotName ||
          !Number.isFinite(Number(destination.index))) {
        throw new Error('组件目标容器或槽位无效：' + nodeId);
      }
      return {
        parentKey: String(destination.parentKey),
        slotName: String(destination.slotName),
        index: Number(destination.index)
      };
    }

    function instantiate(spec, options) {
      options = options || {};
      if (typeof options.resolveRootDestination !== 'function') {
        throw new Error('缺少根节点目标解析函数 resolveRootDestination。');
      }

      var tree = normalizeTree(spec);
      var rollback = adapter.snapshotRecords(adapter.getCurrentRecords());
      var selectedBefore = adapter.getSelectedKey();
      var mapping = new Map();
      var destinations = new Map();
      var rootIndex = new Map();
      tree.roots.forEach(function (id, index) { rootIndex.set(id, index); });

      try {
        tree.nodes.forEach(function (node) {
          var destination;
          if (node.parentId == null) {
            destination = options.resolveRootDestination(
              node.original,
              rootIndex.get(node.id),
              adapter.getCurrentRecords()
            );
          } else {
            var parentKey = mapping.get(node.parentId);
            if (!parentKey) throw new Error('父节点尚未创建：' + node.parentId);
            destination = adapter.resolveChildDestination(
              parentKey,
              node.slotName,
              node.index,
              node.original,
              adapter.getCurrentRecords()
            );
          }

          destination = validateDestination(destination, node.id);
          var newKey = createNativeInstance(node.componentKey, destination);
          if (newKey == null || newKey === '') throw new Error('原生创建未返回实例 ID：' + node.id);
          newKey = String(newKey);
          mapping.set(node.id, newKey);
          destinations.set(node.id, destination);

          var preparedRecords = adapter.cloneRecords(adapter.getCurrentRecords());
          var nativeRecord = preparedRecords[newKey];
          if (!nativeRecord) throw new Error('原生新实例记录不存在：' + newKey);
          preparedRecords[newKey] = node.mode === 'clone'
            ? cloneWithNativeIdentity(node.sourceRecord, nativeRecord, destination.parentKey, new Map(), true, adapter)
            : applySparseSpec(nativeRecord, node.original, destination.parentKey);
          adapter.replaceRecords(preparedRecords);
          if (typeof adapter.afterPrepareNode === 'function') {
            adapter.afterPrepareNode(newKey, node.original, destination, {
              mode: node.mode,
              mapping: mapping,
              records: adapter.getCurrentRecords(),
              spec: tree.source
            });
          }
        });

        var finalRecords = adapter.cloneRecords(adapter.getCurrentRecords());
        tree.nodes.forEach(function (node) {
          var newKey = mapping.get(node.id);
          var destination = destinations.get(node.id);
          var parentKey = node.parentId == null
            ? destination.parentKey
            : mapping.get(node.parentId);
          var nativeRecord = finalRecords[newKey];
          if (!nativeRecord) throw new Error('最终化时找不到新实例：' + newKey);
          finalRecords[newKey] = node.mode === 'clone'
            ? cloneWithNativeIdentity(node.sourceRecord, nativeRecord, parentKey, mapping, false, adapter)
            : Object.assign({}, nativeRecord, { parentInstanceKey: parentKey });
        });

        if (typeof adapter.finalizeTree === 'function') {
          adapter.finalizeTree(finalRecords, {
            nodes: tree.nodes.map(function (node) { return node.original; }),
            roots: tree.roots.slice(),
            mapping: mapping,
            spec: tree.source
          });
        }
        adapter.replaceRecords(finalRecords);

        return {
          mapping: mapping,
          roots: tree.roots.map(function (id) { return mapping.get(id); }),
          records: finalRecords
        };
      } catch (error) {
        try {
          adapter.replaceRecords(rollback);
          adapter.restoreSelection(selectedBefore);
        } catch (rollbackError) {
          error.rollbackError = rollbackError;
        }
        throw error;
      }
    }

    function cloneSubtrees(sourceRecords, roots, resolveRootDestination) {
      var nodes = [], visited = new Set();
      function walk(key, parentId, slotName, index) {
        key = String(key);
        if (visited.has(key)) throw new Error('复制源图层树存在重复引用或循环：' + key);
        var record = sourceRecords && sourceRecords[key];
        if (!record || !record.grootKey) throw new Error('复制源图层记录不完整：' + key);
        visited.add(key);
        nodes.push({
          id: key,
          componentKey: record.grootKey,
          parentId: parentId,
          slotName: slotName,
          index: index,
          mode: 'clone',
          sourceRecord: record
        });
        adapter.getSlotNames(record).forEach(function (name) {
          var children = adapter.getSlotArray(adapter.getSlotValue(record, name)) || [];
          children.forEach(function (childKey, childIndex) {
            walk(String(childKey), key, name, childIndex);
          });
        });
      }
      (roots || []).forEach(function (key, index) { walk(key, null, null, index); });
      if (!nodes.length) throw new Error('复制源图层为空。');
      return instantiate({
        roots: roots.map(String),
        nodes: nodes,
        mode: 'clone'
      }, {
        resolveRootDestination: resolveRootDestination
      });
    }

    return {
      instantiate: instantiate,
      cloneSubtrees: cloneSubtrees,
      version: '1.0.0'
    };
  }

  createLayerInstantiator.moduleVersion = '1.0.0';
  createLayerInstantiator.moduleUrl = global.document && global.document.currentScript
    ? global.document.currentScript.src
    : '';
  registry.layerInstantiator = createLayerInstantiator;
})(window);



(function (global) {
  'use strict';
  var registry = global.GrootModules;
  if (!registry || typeof registry !== 'object') {
    registry = {};
    global.GrootModules = registry;
  }
  function registerCoreUtilities() {}
  registerCoreUtilities.moduleVersion = '1.1.1';
  registerCoreUtilities.moduleUrl = global.document && global.document.currentScript
    ? global.document.currentScript.src
    : '';
  registry.coreUtilities = registerCoreUtilities;
})(window);
