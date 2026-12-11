export interface DesktopRuntime {
  readonly platform: string
  readonly electron: string
}

declare global {
  interface Window {
    readonly desktopRuntime?: DesktopRuntime
  }
}
