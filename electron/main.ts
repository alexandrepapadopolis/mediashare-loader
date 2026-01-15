import { app, BrowserWindow, dialog, ipcMain } from 'electron'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import 'dotenv/config'
import { ingestFolder } from './worker'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

let win: BrowserWindow | null = null

function createWindow() {
  win = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  win.loadURL('http://127.0.0.1:5174')
  // win.webContents.openDevTools({ mode: 'detach' }) // opcional
}

app.whenReady().then(createWindow)

ipcMain.handle('pick-folder', async () => {
  const res = await dialog.showOpenDialog({ properties: ['openDirectory'] })
  if (res.canceled || res.filePaths.length === 0) return null
  return res.filePaths[0]
})

ipcMain.handle('start-ingest', async (_evt, rootDir: string) => {
  await ingestFolder(rootDir, (msg) => win?.webContents.send('ingest-progress', msg))
})
