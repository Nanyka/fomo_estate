// Runs inside the Emscripten module scope, before main(). The page sets
// globalThis.zlEnv (environment for getenv) and globalThis.zlPrepare (async:
// load game files into FS, mount IDBFS) before injecting this script.
Module.preRun = (Module.preRun || []).concat([function () {
  Object.assign(ENV, globalThis.zlEnv || {});
  if (globalThis.zlPrepare) {
    addRunDependency('zl-prepare');
    globalThis.zlPrepare(FS, typeof IDBFS !== 'undefined' ? IDBFS : undefined)
      .then(() => removeRunDependency('zl-prepare'),
            e => { console.log('Setup failed: ' + (e.stack || e)); });
  }
}]);
