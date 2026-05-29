import { IpcRendererEvent } from 'electron'
import { ElectronAPI } from '@electron-toolkit/preload'

interface CustomAPI {
  minimize: () => void
  maximize: () => void
  close: () => void
  togglePin: (flag: boolean) => void
  miniaturizeWindow: (edge?: 'left' | 'right', screenYTop?: number) => void
  moveMiniWindow: (screenCenterX: number, screenCenterY: number) => void
  restoreWindow: (isPinned?: boolean) => void
  openImportFile: () => Promise<string | null>
  readFile: (filePath: string) => Promise<string>
  readZip: (filePath: string) => Promise<ArrayBuffer>
  clipboardStartWatching: () => void
  clipboardStopWatching: () => void
  onClipboardChanged: (callback: (text: string) => void) => () => void
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: CustomAPI
  }
}
