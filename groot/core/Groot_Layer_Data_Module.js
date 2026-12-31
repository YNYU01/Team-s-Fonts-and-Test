(function(global){'use strict';
/* 稳定层：仅操作传入的记录和槽位，不读取 Vuex 或 DOM。 */
function factory(){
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

return {recordSlots:recordSlots,slotNames:slotNames,slotValueFor:slotValueFor,isContainerRecord:isContainerRecord,slotArray:slotArray,findParentSlot:findParentSlot,findParentLocation:findParentLocation,isDescendantKey:isDescendantKey,cloneStructure:cloneStructure};}
factory.moduleVersion='1.0.0';factory.moduleUrl=global.document&&global.document.currentScript&&global.document.currentScript.src||'';(global.GrootModules||(global.GrootModules={})).layerData=factory;
})(window);
