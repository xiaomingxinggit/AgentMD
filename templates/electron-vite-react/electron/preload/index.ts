import { contextBridge } from 'electron'
import type { DesktopRuntime } from '../../src/runtime'

const runtime: DesktopRuntime = {
  platform: process.platform,
  electron: process.versions.electron,
}

contextBridge.exposeInMainWorld('desktopRuntime', runtime)
