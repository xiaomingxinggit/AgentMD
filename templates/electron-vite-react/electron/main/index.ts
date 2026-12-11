import { app, BrowserWindow } from 'electron'
import { fileURLToPath } from 'node:url'

const preload = fileURLToPath(new URL('../preload/index.cjs', import.meta.url))
const renderer = fileURLToPath(new URL('../../dist/desktop/index.html', import.meta.url))

async function createWindow() {
  const window = new BrowserWindow({
    width: 960,
    height: 660,
    minWidth: 360,
    minHeight: 440,
    show: false,
    backgroundColor: '#101c19',
    webPreferences: {
      preload,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  window.once('ready-to-show', () => window.show())
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  window.webContents.on('will-navigate', (event) => event.preventDefault())

  const devServer = app.isPackaged ? undefined : process.env.VITE_DEV_SERVER_URL
  if (devServer) {
    await window.loadURL(devServer)
  } else {
    await window.loadFile(renderer)
  }
}

function openWindow() {
  void createWindow().catch((error: unknown) => {
    console.error('Unable to load the app window.', error)
    app.quit()
  })
}

void app.whenReady().then(() => {
  openWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) openWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
