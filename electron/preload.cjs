const { contextBridge, ipcRenderer } = require('electron')

console.log('[preload] loaded OK')

contextBridge.exposeInMainWorld('api', {
  pickFolder: () => ipcRenderer.invoke('pick-folder'),
  startIngest: (rootDir) => ipcRenderer.invoke('start-ingest', rootDir),
  onProgress: (cb) => {
    const handler = (_evt, msg) => cb(msg)
    ipcRenderer.on('ingest-progress', handler)
    return () => ipcRenderer.off('ingest-progress', handler)
  }
})
