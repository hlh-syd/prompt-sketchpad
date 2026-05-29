import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

const api = {
  minimize: (): void => ipcRenderer.send('window:minimize'),
  maximize: (): void => ipcRenderer.send('window:maximize'),
  close: (): void => ipcRenderer.send('window:close'),
  togglePin: (flag: boolean): void => ipcRenderer.send('window:togglePin', flag),
  miniaturizeWindow: (edge?: 'left' | 'right', screenYTop?: number): void =>
    ipcRenderer.send('window:miniaturize', edge, screenYTop),
  moveMiniWindow: (screenCenterX: number, screenCenterY: number): void =>
    ipcRenderer.send('window:moveMini', screenCenterX, screenCenterY),
  restoreWindow: (isPinned?: boolean): void => ipcRenderer.send('window:restore', isPinned),
  openImageDialog: (): Promise<string | null> => ipcRenderer.invoke('dialog:openImage'),
  openImportFile: (): Promise<string | null> => ipcRenderer.invoke('dialog:openImportFile'),
  readFile: (filePath: string): Promise<string> => ipcRenderer.invoke('fs:readFile', filePath),
  readZip: (filePath: string): Promise<ArrayBuffer> => ipcRenderer.invoke('fs:readZip', filePath),
  clipboardStartWatching: (): void => ipcRenderer.send('clipboard:startWatching'),
  clipboardStopWatching: (): void => ipcRenderer.send('clipboard:stopWatching'),
  onClipboardChanged: (callback: (text: string) => void): (() => void) => {
    const handler = (_event: Electron.IpcRendererEvent, text: string): void => callback(text)
    ipcRenderer.on('clipboard:changed', handler)
    return () => ipcRenderer.removeListener('clipboard:changed', handler)
  }
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore
  window.electron = electronAPI
  // @ts-ignore
  window.api = api
}
