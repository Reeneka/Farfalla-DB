const BASE = 'https://cdn.jsdelivr.net/pyodide/v0.28.3/full/';
importScripts(BASE + 'pyodide.js');
const ready = (async () => {
  const py = await loadPyodide({ indexURL: BASE });
  const zip = await (await fetch('/sim/engine.zip', { cache: 'no-cache' })).arrayBuffer();
  py.unpackArchive(zip, 'zip', { extractDir: '/engine' });
  py.runPython("import os, sys; os.chdir('/engine'); sys.path.insert(0, '/engine'); import bridge");
  return py.pyimport('bridge');
})();
onmessage = async e => {
  const { id, type, payload } = e.data;
  try {
    const bridge = await ready;
    postMessage({ id, type, result: JSON.parse(bridge[type](payload)) });
  } catch (err) {
    postMessage({ id, type: 'error', result: String(err.message || err) });
  }
};
