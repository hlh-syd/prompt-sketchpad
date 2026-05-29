import {
  app,
  shell,
  BrowserWindow,
  ipcMain,
  dialog,
  clipboard,
  screen,
  nativeImage,
  Menu,
  Tray
} from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import { readFileSync } from 'fs'

let mainWindow: BrowserWindow | null = null
let appTray: Tray | null = null
let clipboardWatchInterval: ReturnType<typeof setInterval> | null = null
let lastClipboardText = ''
let preMiniaturizeBounds: { width: number; height: number; x: number; y: number } | null = null
let preMiniaturizeMinSize: [number, number] = [800, 600]

const ORB_WINDOW_SIZE = 80

function resolveStatusBarIconPath(): string {
  // 开发态从项目 resources 读取；打包后从 process.resourcesPath 读取
  return app.isPackaged
    ? join(process.resourcesPath, 'icon.svg')
    : join(process.cwd(), 'resources', 'icon.svg')
}

function createStatusBarIcon() {
  const iconPath = resolveStatusBarIconPath()
  const icon = nativeImage.createFromPath(iconPath)
  if (icon.isEmpty()) return undefined
  return icon
}

function createTray(): void {
  const icon = createStatusBarIcon()
  if (!icon || appTray) return

  const trayIcon = icon.resize({ width: 18, height: 18 })
  appTray = new Tray(trayIcon)
  appTray.setToolTip('PromptTrae')

  const menu = Menu.buildFromTemplate([
    {
      label: '显示主窗口',
      click: () => {
        if (!mainWindow) return
        if (!mainWindow.isVisible()) mainWindow.show()
        if (mainWindow.isMinimized()) mainWindow.restore()
        mainWindow.focus()
      }
    },
    {
      label: '退出',
      click: () => app.quit()
    }
  ])
  appTray.setContextMenu(menu)
  appTray.on('click', () => {
    if (!mainWindow) return
    if (mainWindow.isVisible()) {
      mainWindow.hide()
    } else {
      mainWindow.show()
      mainWindow.focus()
    }
  })
}

function getWorkAreaForY(screenY: number) {
  return screen.getDisplayNearestPoint({ x: 0, y: screenY }).workArea
}

function clampMiniWindowY(screenYTop: number, workArea: Electron.Rectangle): number {
  return Math.round(
    Math.max(workArea.y, Math.min(workArea.y + workArea.height - ORB_WINDOW_SIZE, screenYTop))
  )
}

function applyMiniWindowAtEdge(edge: 'left' | 'right', screenYTop: number): void {
  if (!mainWindow) return
  const workArea = getWorkAreaForY(screenYTop)
  const y = clampMiniWindowY(screenYTop, workArea)
  const x =
    edge === 'left'
      ? workArea.x
      : workArea.x + workArea.width - ORB_WINDOW_SIZE

  if (!preMiniaturizeBounds) {
    preMiniaturizeBounds = mainWindow.getBounds()
    const [minW, minH] = mainWindow.getMinimumSize()
    preMiniaturizeMinSize = [minW, minH]
  }

  mainWindow.setMinimumSize(0, 0)
  mainWindow.setBackgroundColor('#00000000')
  mainWindow.setHasShadow(false)
  mainWindow.setAlwaysOnTop(true)
  mainWindow.setBounds({
    x: Math.round(x),
    y,
    width: ORB_WINDOW_SIZE,
    height: ORB_WINDOW_SIZE
  })
}

function createWindow(): void {
  const appIcon = createStatusBarIcon()
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    show: false,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    icon: appIcon,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.prompt-trae')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  ipcMain.on('window:minimize', () => mainWindow?.minimize())
  ipcMain.on('window:maximize', () => {
    if (mainWindow?.isMaximized()) {
      mainWindow.unmaximize()
    } else {
      mainWindow?.maximize()
    }
  })
  ipcMain.on('window:close', () => mainWindow?.close())
  ipcMain.on('window:togglePin', (_event, flag: boolean) => {
    mainWindow?.setAlwaysOnTop(flag)
  })

  ipcMain.on('window:miniaturize', (_event, edge?: 'left' | 'right', screenYTop?: number) => {
    if (!mainWindow) return
    if (edge === 'left' || edge === 'right') {
      applyMiniWindowAtEdge(edge, screenYTop ?? screen.getPrimaryDisplay().workArea.y + 80)
    }
  })

  ipcMain.on('window:moveMini', (_event, screenCenterX: number, screenCenterY: number) => {
    if (!mainWindow) return
    mainWindow.setBackgroundColor('#00000000')
    mainWindow.setHasShadow(false)
    mainWindow.setPosition(
      Math.round(screenCenterX - ORB_WINDOW_SIZE / 2),
      Math.round(screenCenterY - ORB_WINDOW_SIZE / 2)
    )
  })

  ipcMain.on('window:restore', (_event, isPinned?: boolean) => {
    if (!mainWindow) return
    mainWindow.setBackgroundColor('#f2ece4')
    mainWindow.setHasShadow(true)
    mainWindow.setMinimumSize(preMiniaturizeMinSize[0], preMiniaturizeMinSize[1])
    if (preMiniaturizeBounds) {
      mainWindow.setBounds(preMiniaturizeBounds)
      preMiniaturizeBounds = null
    } else {
      mainWindow.setSize(1200, 800)
      mainWindow.center()
    }
    mainWindow.setAlwaysOnTop(!!isPinned)
  })

  ipcMain.on('clipboard:startWatching', () => {
    if (clipboardWatchInterval) return
    lastClipboardText = clipboard.readText()
    clipboardWatchInterval = setInterval(() => {
      const currentText = clipboard.readText()
      if (currentText !== lastClipboardText && currentText !== '') {
        lastClipboardText = currentText
        mainWindow?.webContents.send('clipboard:changed', currentText)
      }
    }, 500)
  })

  ipcMain.on('clipboard:stopWatching', () => {
    if (clipboardWatchInterval) {
      clearInterval(clipboardWatchInterval)
      clipboardWatchInterval = null
    }
  })

  createWindow()
  createTray()

  ipcMain.handle('dialog:openImage', async () => {
    const result = await dialog.showOpenDialog(mainWindow!, {
      properties: ['openFile'],
      filters: [{ name: 'Images', extensions: ['jpg', 'png'] }]
    })
    if (result.canceled || result.filePaths.length === 0) return null
    const buffer = readFileSync(result.filePaths[0])
    const ext = result.filePaths[0].toLowerCase().endsWith('.png') ? 'png' : 'jpeg'
    return `data:image/${ext};base64,${buffer.toString('base64')}`
  })

  ipcMain.handle('dialog:openImportFile', async () => {
    const result = await dialog.showOpenDialog(mainWindow!, {
      properties: ['openFile'],
      filters: [{ name: 'Prompt Files', extensions: ['txt', 'md', 'zip'] }]
    })
    if (result.canceled || result.filePaths.length === 0) return null
    return result.filePaths[0]
  })

  ipcMain.handle('fs:readFile', async (_event, filePath: string) => {
    const content = readFileSync(filePath, 'utf-8')
    return content
  })

  ipcMain.handle('fs:readZip', async (_event, filePath: string) => {
    const buffer = readFileSync(filePath)
    return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength)
  })

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
