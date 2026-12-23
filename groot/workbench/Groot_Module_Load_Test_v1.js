/* Groot CDN JavaScript Loader Probe v1
 * Upload this source to GitHub as: Groot_Module_Load_Test_v1.js
 * This file only registers a harmless test module. It does not modify Groot.
 */
(function (global) {
  'use strict';

  var registry = global.GrootModules;

  if (!registry || typeof registry !== 'object') {
    registry = {};
    global.GrootModules = registry;
  }

  var probe = {
    name: 'cdnProbe',
    version: '1.0.0',
    loadedAt: new Date().toISOString(),

    ping: function () {
      return {
        ok: true,
        module: 'Groot CDN JavaScript Loader Probe',
        version: this.version,
        loadedAt: this.loadedAt,
        page: global.location.href
      };
    }
  };

  registry.cdnProbe = probe;

  if (global.console && typeof global.console.log === 'function') {
    global.console.log('[Groot CDN Probe] Remote JavaScript executed.', probe.ping());
  }
})(window);
