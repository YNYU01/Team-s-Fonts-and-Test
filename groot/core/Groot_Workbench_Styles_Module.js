(function(global){'use strict';
/* 稳定层：工作台基础样式；实验样式在书签追加，不需要改动此文件。 */
function factory(){return `\n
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
`;}
factory.moduleVersion='1.0.0';factory.moduleUrl=global.document&&global.document.currentScript&&global.document.currentScript.src||'';(global.GrootModules||(global.GrootModules={})).workbenchStyles=factory;
})(window);
