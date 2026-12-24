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
