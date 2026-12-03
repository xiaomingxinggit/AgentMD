import { useEffect, useRef } from 'react'
import { createGlassRefraction, supportsGlassRefraction, type GlassRefraction } from './vendor/refraction.js'

// Choose one paint surface per control. Ant Design portals live outside #root.
const controls = [
  '.ant-btn:not(.ant-btn-text,.ant-btn-link)', '.ant-input-affix-wrapper',
  '.ant-input:not(.ant-input-affix-wrapper > .ant-input, .ant-select-selection-search-input)',
  '.ant-input-number', '.ant-select-selector', '.ant-picker', '.ant-segmented',
  '.ant-switch', '.ant-color-picker-trigger', '.ant-card', '.ant-table',
  '.ant-collapse', '.ant-alert', '.ant-menu-root',
]
const surfaces = [
  ':is(.component-demo,.reference-scenes) :is(' + controls.join(',') + ')',
  '.ant-modal-content', '.ant-drawer-content', '.ant-select-dropdown',
  '.ant-dropdown-menu', '.ant-picker-dropdown .ant-picker-panel-container',
  '.ant-popover-inner', '.ant-tooltip-inner', '.ant-notification-notice', '.ant-message-notice-content',
].join(',')

export function useGlassRefraction(enabled: boolean, blur: number): void {
  const active = useRef<GlassRefraction | null>(null)
  const latestBlur = useRef(blur)

  useEffect(() => {
    latestBlur.current = blur
    active.current?.setBlur(blur)
  }, [blur])

  useEffect(() => {
    const host = document.body
    if (!enabled || !supportsGlassRefraction()) return
    const prefs = window.matchMedia(
      '(prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce), (prefers-contrast: more)',
    )

    function synchronize() {
      if (prefs.matches || document.documentElement.dataset.material === 'solid') {
        active.current?.dispose()
        active.current = null
      } else if (!active.current) {
        active.current = createGlassRefraction(host, latestBlur.current, surfaces)
      }
    }

    const materialChanges = new MutationObserver(synchronize)
    materialChanges.observe(document.documentElement, { attributes: true, attributeFilter: ['data-material'] })
    prefs.addEventListener('change', synchronize)
    synchronize()
    return () => {
      materialChanges.disconnect()
      prefs.removeEventListener('change', synchronize)
      active.current?.dispose()
      active.current = null
    }
  }, [enabled])
}
