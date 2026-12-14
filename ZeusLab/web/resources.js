// ZeusLab WEB-003A: player-supplied game resources, imported in the browser
// and cached locally. Nothing is sent over the network: files are read from
// the folders the player selects and stored in this browser's IndexedDB.
//
// Storage areas (each separate, so one can be repaired without the others):
//   IndexedDB "zeuslab-resources"   game + runtime files (this file)
//   IndexedDB "/zeus/eZeus/Save"     saves and settings (Emscripten IDBFS)
//   IndexedDB "/zeus/eZeus/Research" research CSV logs (Emscripten IDBFS)
//   localStorage "zl.*"              page preferences
//   engine (ezeus.js/.wasm)          served by the website, cached by the browser
'use strict';

const ZLRes = (() => {
  const DB = 'zeuslab-resources', FORMAT = 1;
  // Paths are canonical engine paths below /zeus (the game root).
  const GAME_DIRS = ['DATA', 'Adventures', 'Model'];
  const RUNTIME_FILES = ['interface.e', 'i30.e', 'Zeus_Text.xml', 'Zeus_MM.xml', 'numbers.txt'];
  const RUNTIME_DIRS = ['Fonts', 'Text', 'Sanctuaries', 'Adventures'];
  const MB = n => (n / 1e6).toFixed(0) + ' MB';

  function open() {
    return new Promise((res, rej) => {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => { r.result.createObjectStore('files'); r.result.createObjectStore('meta'); };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }
  const req = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const done = tx => new Promise((res, rej) => { tx.oncomplete = res; tx.onerror = tx.onabort = () => rej(tx.error); });

  async function info() {
    const db = await open();
    try { return await req(db.transaction('meta').objectStore('meta').get('manifest')) || null; }
    finally { db.close(); }
  }
  async function clear() {   // "Change game folder": resources only, saves untouched
    const db = await open();
    const tx = db.transaction(['files', 'meta'], 'readwrite');
    tx.objectStore('files').clear(); tx.objectStore('meta').clear();
    await done(tx); db.close();
  }

  // ---- Locate the game and runtime inside one or two selected folders ----
  // entries: [{rel: 'Selected/sub/file', blob}]
  function lower(s) { return s.toLowerCase(); }
  function findPrefix(entries, test) {
    for (const e of entries) { const p = test(e.rel); if (p !== null) return p; }
    return null;
  }
  function locate(entries) {
    const has = new Set(entries.map(e => lower(e.rel)));
    const dirsUnder = prefix => {
      const s = new Set();
      for (const e of entries) if (lower(e.rel).startsWith(lower(prefix))) s.add(lower(e.rel.slice(prefix.length).split('/')[0]));
      return s;
    };
    // Game root: a folder containing DATA, Adventures and Model.
    let game = null;
    for (const e of entries) {
      const m = /^(.*?)(data)\/[^/]+$/i.exec(e.rel);
      if (!m) continue;
      const d = dirsUnder(m[1]);
      if (d.has('adventures') && d.has('model')) { game = m[1]; break; }
    }
    // Runtime root: the folder holding interface.e.
    const runtime = findPrefix(entries, rel => /(^|\/)interface\.e$/i.test(rel) ? rel.slice(0, rel.length - 'interface.e'.length) : null);
    return { game, runtime, has };
  }

  // Map selected files to engine paths. Returns {files: [[path, blob]], problems: []}.
  function plan(entries, roots) {
    const files = [], problems = [], seen = new Set();
    const add = (path, blob) => { if (!seen.has(path)) { seen.add(path); files.push([path, blob]); } };
    const under = (prefix, name) => {
      const p = lower(prefix + name + '/');
      return entries.filter(e => lower(e.rel).startsWith(p) && !/(^|\/)\.[^/]*$/.test(e.rel));
    };
    if (roots.game !== null) {
      for (const d of GAME_DIRS) {
        const list = under(roots.game, d);
        if (!list.length) problems.push(`The game folder has no ${d} folder.`);
        for (const e of list) add(d + '/' + e.rel.slice(roots.game.length + d.length + 1), e.blob);
      }
      const nData = files.filter(([p]) => p.startsWith('DATA/')).length;
      if (nData && nData < 200) problems.push(`The DATA folder looks incomplete (${nData} files; a full Zeus + Poseidon install has about 230).`);
    } else problems.push('Could not find the Zeus + Poseidon game folder (the folder that contains DATA, Adventures and Model).');
    if (roots.runtime !== null) {
      for (const f of RUNTIME_FILES) {
        const e = entries.find(x => lower(x.rel) === lower(roots.runtime + f));
        if (e) add('eZeus/' + f, e.blob);
        else if (f !== 'numbers.txt') problems.push(`The eZeus runtime folder is missing ${f}.`);
      }
      for (const d of RUNTIME_DIRS) {
        const list = under(roots.runtime, d);
        if (!list.length) problems.push(`The eZeus runtime folder has no ${d} folder.`);
        for (const e of list) add('eZeus/' + d + '/' + e.rel.slice(roots.runtime.length + d.length + 1), e.blob);
      }
    } else problems.push('Could not find the eZeus runtime folder (the folder that contains interface.e and i30.e).');
    return { files, problems };
  }

  async function checkPacks(files) {   // .e packs are images joined together: must start with PNG/JPEG
    const out = [];
    for (const [p, b] of files) {
      if (!p.endsWith('.e')) continue;
      const h = new Uint8Array(await b.slice(0, 4).arrayBuffer());
      const png = h[0] === 0x89 && h[1] === 0x50 && h[2] === 0x4e && h[3] === 0x47, jpg = h[0] === 0xff && h[1] === 0xd8;
      if (!png && !jpg) out.push(`${p.slice(6)} does not look like an eZeus graphics pack (damaged or wrong file).`);
    }
    return out;
  }

  async function checkSpace(bytes) {
    if (!navigator.storage || !navigator.storage.estimate) return null;
    const { usage = 0, quota = 0 } = await navigator.storage.estimate();
    if (quota && quota - usage < bytes * 1.1)
      return `This browser can store about ${MB(quota - usage)} more for this site, but the game needs ${MB(bytes)}. Free some disk space or use another browser.`;
    return null;
  }

  // Store the planned files. The manifest is written last, so an interrupted
  // import is never mistaken for a complete one.
  async function store(files, source, progress) {
    const total = files.reduce((a, [, b]) => a + b.size, 0);
    if (navigator.storage && navigator.storage.persist) { try { await navigator.storage.persist(); } catch (e) {} }
    const db = await open();
    try {
      let tx = db.transaction(['files', 'meta'], 'readwrite');
      tx.objectStore('files').clear(); tx.objectStore('meta').clear(); await done(tx);
      let written = 0;
      for (let i = 0; i < files.length; i += 20) {
        const batch = files.slice(i, i + 20);
        // Read in this tab first, then store: avoids keeping references to the picked files.
        const bufs = await Promise.all(batch.map(([, b]) => b.arrayBuffer()));
        tx = db.transaction('files', 'readwrite');
        batch.forEach(([p], k) => tx.objectStore('files').put(new Blob([bufs[k]]), p));
        await done(tx);
        written += batch.reduce((a, [, b]) => a + b.size, 0);
        progress && progress(written, total);
      }
      const manifest = { format: FORMAT, files: files.map(([p, b]) => [p, b.size]), bytes: total,
                         importedAt: new Date().toISOString(), source };
      tx = db.transaction('meta', 'readwrite'); tx.objectStore('meta').put(manifest, 'manifest'); await done(tx);
      return manifest;
    } finally { db.close(); }
  }

  // Copy the cached files into the engine's in-memory file system.
  async function mount(FS, progress) {
    const db = await open();
    try {
      const m = await req(db.transaction('meta').objectStore('meta').get('manifest'));
      if (!m || m.format !== FORMAT) throw new Error('No game files are prepared in this browser yet.');
      const mk = p => { let d = ''; for (const x of p.split('/').slice(0, -1)) { d += '/' + x; try { FS.mkdir(d); } catch (e) {} } };
      let i = 0, loaded = 0;
      const worker = async () => {
        while (i < m.files.length) {
          const [p, size] = m.files[i++];
          const blob = await req(db.transaction('files').objectStore('files').get(p));
          if (!blob || blob.size !== size) throw new Error(`The prepared game files are damaged (${p}). Choose "Change game folder" to prepare them again; your saves are kept.`);
          mk('/zeus/' + p); FS.writeFile('/zeus/' + p, new Uint8Array(await blob.arrayBuffer()));
          loaded += size; progress && progress(loaded, m.bytes);
        }
      };
      await Promise.all(Array.from({ length: 6 }, worker));
      return m;
    } finally { db.close(); }
  }

  // entries from <input webkitdirectory>: File.webkitRelativePath is "Folder/sub/file".
  const fromFileList = list => [...list].map(f => ({ rel: f.webkitRelativePath || f.name, blob: f }));

  return { info, clear, locate, plan, checkPacks, checkSpace, store, mount, fromFileList, MB };
})();

// WEB-012C: save portability. Saves and research logs live in Emscripten IDBFS
// databases (one per mount point, object store FILE_DATA, version 21). Export
// writes them to one local file; import merges them back. Import only runs
// before the engine starts (the engine's sync would otherwise overwrite it).
const ZLSaves = (() => {
  const DBS = ['/zeus/eZeus/Save', '/zeus/eZeus/Research'], VERSION = 21;
  function open(name) {
    return new Promise((res, rej) => {
      const r = indexedDB.open(name, VERSION);
      r.onupgradeneeded = () => {
        const st = r.result.objectStoreNames.contains('FILE_DATA') ? r.transaction.objectStore('FILE_DATA') : r.result.createObjectStore('FILE_DATA');
        if (!st.indexNames.contains('timestamp')) st.createIndex('timestamp', 'timestamp', { unique: false });
      };
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
  }
  const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function exportAll() {
    const out = { format: 'zeuslab-saves', version: 1, exportedAt: new Date().toISOString(), stores: {} };
    let n = 0;
    for (const name of DBS) {
      const db = await open(name);
      const rows = await new Promise((res, rej) => {
        const rows = [], st = db.transaction('FILE_DATA').objectStore('FILE_DATA'), c = st.openCursor();
        c.onsuccess = () => { const cur = c.result; if (!cur) return res(rows);
          const v = cur.value; rows.push([cur.key, { timestamp: +new Date(v.timestamp), mode: v.mode, contents: v.contents ? b64(new Uint8Array(v.contents)) : null }]);
          cur.continue(); };
        c.onerror = () => rej(c.error);
      });
      db.close(); out.stores[name] = rows; n += rows.filter(([, v]) => v.contents !== null).length;
    }
    return { blob: new Blob([JSON.stringify(out)], { type: 'application/json' }), files: n };
  }
  async function importAll(text) {
    const data = JSON.parse(text);
    if (data.format !== 'zeuslab-saves') throw new Error('This is not a ZeusLab saves file.');
    let n = 0;
    for (const name of DBS) {
      const rows = data.stores[name] || [];
      const db = await open(name);
      const tx = db.transaction('FILE_DATA', 'readwrite'), st = tx.objectStore('FILE_DATA');
      for (const [key, v] of rows) {
        const entry = { timestamp: new Date(v.timestamp), mode: v.mode };
        if (v.contents !== null) { entry.contents = unb64(v.contents); n++; }
        st.put(entry, key);
      }
      await new Promise((res, rej) => { tx.oncomplete = res; tx.onerror = tx.onabort = () => rej(tx.error); });
      db.close();
    }
    return n;
  }
  return { exportAll, importAll };
})();
