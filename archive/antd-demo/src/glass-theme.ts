import { theme, type ThemeConfig } from 'antd'

export function createGlassTheme(dark: boolean): ThemeConfig {
  const ink = dark ? '#f5f5f7' : '#1d1d1f'
  const secondary = dark ? '#b1b1b8' : '#626269'
  const accent = dark ? '#4da3ff' : '#006dde'
  const accentInk = dark ? '#06213f' : '#ffffff'
  const surface = dark ? 'rgba(38, 38, 43, 0.72)' : 'rgba(252, 252, 254, 0.72)'
  const elevated = dark ? 'rgba(38, 38, 43, 0.86)' : 'rgba(252, 252, 254, 0.86)'
  const tint = dark ? 'rgba(77, 163, 255, 0.16)' : 'rgba(0, 109, 222, 0.10)'
  const line = dark ? 'rgba(245, 245, 247, 0.27)' : 'rgba(60, 60, 67, 0.23)'
  const subtleLine = dark ? 'rgba(255, 255, 255, 0.11)' : 'rgba(60, 60, 67, 0.13)'

  return {
    algorithm: dark
      ? (seed) => ({ ...theme.darkAlgorithm(seed), colorPrimary: seed.colorPrimary })
      : theme.defaultAlgorithm,
    cssVar: { key: 'glass' },
    token: {
      colorPrimary: accent,
      colorPrimaryHover: dark ? '#7cbbff' : '#005fc4',
      colorPrimaryActive: dark ? '#3896ff' : '#004d9f',
      colorInfo: accent,
      colorLink: dark ? '#7cbbff' : '#005ebf',
      colorBgBase: dark ? '#1d1d20' : '#ffffff',
      colorBgLayout: dark ? '#131316' : '#f2f2f7',
      colorBgContainer: surface,
      colorBgElevated: elevated,
      colorBgSpotlight: dark ? '#f5f5f7' : '#28282c',
      colorTextBase: ink,
      colorText: ink,
      colorTextSecondary: secondary,
      colorTextPlaceholder: secondary,
      colorTextLightSolid: accentInk,
      colorBorder: line,
      colorBorderSecondary: subtleLine,
      controlItemBgActive: tint,
      controlOutline: dark ? 'rgba(77, 163, 255, 0.34)' : 'rgba(0, 109, 222, 0.24)',
      borderRadius: 10,
      borderRadiusLG: 16,
      borderRadiusSM: 7,
      fontFamily: '-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI Variable Text", "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif',
      boxShadowSecondary: dark
        ? '0 10px 34px rgba(0, 0, 0, 0.55), 0 1px 3px rgba(0, 0, 0, 0.40)'
        : '0 8px 26px rgba(0, 0, 0, 0.10), 0 1px 3px rgba(0, 0, 0, 0.06)',
    },
    components: {
      Button: {
        primaryColor: accentInk,
        primaryShadow: 'none',
        defaultBg: surface,
        defaultShadow: 'none',
        defaultBorderColor: line,
      },
      Card: { headerBg: 'transparent' },
      Collapse: { headerBg: 'transparent', contentBg: 'transparent' },
      Descriptions: { labelBg: tint },
      Drawer: { colorBgElevated: elevated },
      Input: { activeBorderColor: accent, hoverBorderColor: accent },
      InputNumber: { activeBorderColor: accent, hoverBorderColor: accent },
      DatePicker: { activeBorderColor: accent, hoverBorderColor: accent },
      Select: { optionSelectedBg: tint, selectorBg: surface },
      Modal: { contentBg: elevated, headerBg: 'transparent', footerBg: 'transparent' },
      Menu: { itemBg: 'transparent', subMenuItemBg: 'transparent', itemSelectedBg: tint },
      Table: {
        headerBg: dark ? 'rgba(120, 120, 128, 0.17)' : 'rgba(120, 120, 128, 0.08)',
        headerColor: secondary,
        rowHoverBg: tint,
        rowSelectedBg: tint,
        borderColor: subtleLine,
      },
      Segmented: {
        trackBg: dark ? 'rgba(120, 120, 128, 0.24)' : 'rgba(120, 120, 128, 0.12)',
        itemSelectedBg: elevated,
        itemSelectedColor: ink,
      },
      Tabs: { itemSelectedColor: accent, inkBarColor: accent },
      Slider: { trackBg: accent, trackHoverBg: accent, handleColor: accent, handleActiveColor: accent },
      Layout: { headerBg: surface, siderBg: surface, bodyBg: 'transparent' },
    },
  }
}
