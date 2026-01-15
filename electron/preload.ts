import { contextBridge, ipcRenderer } from 'electron'

console.log('[preload] loaded OK')

contextBridge.exposeInMainWorld('api', {
  pickFolder: () => ipcRenderer.invoke('pick-folder'),
  startIngest: (rootDir: string) => ipcRenderer.invoke('start-ingest', rootDir),
  onProgress: (cb: (msg: any) => void) => {
    const handler = (_: any, msg: any) => cb(msg)
    ipcRenderer.on('ingest-progress', handler)
    return () => ipcRenderer.off('ingest-progress', handler)
  }
})
