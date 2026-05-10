import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'path'
import { HermesManager } from './hermes-manager'

let mainWindow: BrowserWindow | null = null
const hermes = new HermesManager()

const isDev = !app.isPackaged

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    frame: false, // 无边框窗口，使用自定义标题栏
    backgroundColor: '#101A2C',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
    show: false,
  })

  // 开发模式加载 Vite dev server，生产模式加载打包后的文件
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

// ═══════════ IPC Handlers ═══════════

// 窗口控制
ipcMain.on('window:minimize', () => mainWindow?.minimize())
ipcMain.on('window:maximize', () => {
  if (mainWindow?.isMaximized()) {
    mainWindow.unmaximize()
  } else {
    mainWindow?.maximize()
  }
})
ipcMain.on('window:close', () => mainWindow?.close())

// Hermes 管理
ipcMain.handle('hermes:status', async () => {
  return hermes.getStatus()
})

ipcMain.handle('hermes:start', async () => {
  try {
    await hermes.start()
    return { ok: true }
  } catch (e: any) {
    return { ok: false, error: e.message }
  }
})

ipcMain.handle('hermes:stop', async () => {
  await hermes.stop()
  return { ok: true }
})

ipcMain.handle('hermes:chat', async (_event, message: string) => {
  try {
    const response = await hermes.chat(message)
    return { ok: true, data: response }
  } catch (e: any) {
    return { ok: false, error: e.message }
  }
})

ipcMain.handle('hermes:chat-stream', async (_event, message: string) => {
  // 流式对话通过 webContents.send 回传 token
  const win = mainWindow
  if (!win) return { ok: false, error: 'no window' }

  try {
    await hermes.chatStream(message, (token: string) => {
      win.webContents.send('hermes:token', token)
    })
    win.webContents.send('hermes:stream-end')
    return { ok: true }
  } catch (e: any) {
    return { ok: false, error: e.message }
  }
})

ipcMain.handle('hermes:config:get', async () => {
  return hermes.getConfig()
})

ipcMain.handle('hermes:config:set', async (_event, key: string, value: string) => {
  return hermes.setConfig(key, value)
})

ipcMain.handle('hermes:models', async () => {
  return hermes.listModels()
})

ipcMain.handle('hermes:exec', async (_event, command: string) => {
  return hermes.execCommand(command)
})

// ═══════════ App Lifecycle ═══════════

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', async () => {
  await hermes.stop()
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
