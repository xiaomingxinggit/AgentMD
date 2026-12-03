export interface GlassRefraction {
  refresh(subtree?: Element): void
  setBlur(value: number): void
  dispose(): void
}

export function supportsGlassRefraction(): boolean
export function createGlassRefraction(host: HTMLElement, initialBlur?: number, componentSelector?: string): GlassRefraction
