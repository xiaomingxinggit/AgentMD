import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { App as AntApp, Button, ConfigProvider, Dropdown, Input, Popover, Segmented, Slider, Space, Switch, Tooltip } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { ArrowLeftOutlined, ArrowRightOutlined, BoldOutlined, CheckOutlined, DownOutlined, DownloadOutlined, EllipsisOutlined, HeartFilled, HeartOutlined, ItalicOutlined, LinkOutlined, ReloadOutlined, SearchOutlined, SettingOutlined, ShareAltOutlined, UnorderedListOutlined } from '@ant-design/icons';
import LiquidGlass from 'liquid-glass-react';
import { ComponentGallery, catalog, categories, filterCatalog } from './components/ComponentGallery';
import { createGlassTheme } from './glass-theme';
import { useGlassRefraction } from './useGlassRefraction';
import { supportsGlassRefraction } from './vendor/refraction.js';

type Settings = { dark: boolean; material: 'glass' | 'solid'; opacity: number; blur: number; refraction: boolean };
const defaults: Settings = { dark: false, material: 'glass', opacity: 42, blur: 10, refraction: true };
const storageKey = 'vitra-reference-settings-v2';
function readSettings(): Settings {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null') as Partial<Settings> | null;
    return { ...defaults, ...saved, opacity: Math.max(10, Math.min(90, Number(saved?.opacity) || 42)), blur: Math.max(0, Math.min(28, Number(saved?.blur ?? 10))) };
  } catch { return defaults; }
}
function usePreference(query: string) {
  const [matches, setMatches] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const media = matchMedia(query);
    const update = () => setMatches(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);
  return matches;
}

export default function App() {
  const [settings, setSettings] = useState(readSettings);
  const reducedMotion = usePreference('(prefers-reduced-motion: reduce)');
  const reducedTransparency = usePreference('(prefers-reduced-transparency: reduce)');
  const highContrast = usePreference('(prefers-contrast: more)');
  const solid = settings.material === 'solid' || reducedTransparency || highContrast;
  useGlassRefraction(settings.refraction && !solid && !reducedMotion, settings.blur);
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = settings.dark ? 'dark' : 'light';
    root.dataset.material = solid ? 'solid' : 'glass';
    root.style.setProperty('--glass-opacity', String(settings.opacity / 100));
    root.style.setProperty('--glass-blur', `${settings.blur}px`);
    root.style.colorScheme = settings.dark ? 'dark' : 'light';
    try { localStorage.setItem(storageKey, JSON.stringify(settings)); } catch { /* Settings remain usable without storage. */ }
  }, [settings, solid]);
  const theme = useMemo(() => {
    const base = createGlassTheme(settings.dark);
    return { ...base, token: { ...base.token, motion: !reducedMotion } };
  }, [settings.dark, reducedMotion]);
  return <ConfigProvider locale={zhCN} theme={theme}><AntApp><DesktopWorkbench settings={settings} setSettings={setSettings} solid={solid} reducedMotion={reducedMotion} /></AntApp></ConfigProvider>;
}

function DesktopWorkbench({ settings, setSettings, solid, reducedMotion }: {
  settings: Settings; setSettings: React.Dispatch<React.SetStateAction<Settings>>; solid: boolean; reducedMotion: boolean;
}) {
  const [category, setCategory] = useState('featured');
  const [query, setQuery] = useState('');
  const [materialOpen, setMaterialOpen] = useState(false);
  const materialTrigger = useRef<React.ComponentRef<typeof Button>>(null);
  const materialPanel = useRef<HTMLDivElement>(null);
  const searchRef = useRef<React.ComponentRef<typeof Input>>(null);
  const { message } = AntApp.useApp();
  const update = <K extends keyof Settings>(key: K, value: Settings[K]) => setSettings(previous => ({ ...previous, [key]: value }));
  const activeCategory = query.trim() ? 'all' : category;
  const count = filterCatalog(activeCategory, query).length;
  useEffect(() => {
    if (!materialOpen) return;
    const closeOnEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault(); setMaterialOpen(false); materialTrigger.current?.focus();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [materialOpen]);
  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !document.querySelector('.ant-modal-wrap:not([style*="display: none"]),.ant-drawer-open')) {
        event.preventDefault(); searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
  const exportTheme = () => {
    const base = createGlassTheme(settings.dark);
    const data = { settings, antd: { token: base.token, components: base.components, cssVar: true }, cssVariables: { '--glass-opacity': settings.opacity / 100, '--glass-blur': `${settings.blur}px` } };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a'); link.href = url; link.download = 'vitra-theme.json'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    void message.success('主题参数已导出');
  };
  const materialControls = <div className="material-controls" ref={materialPanel}>
    <div className="settings-heading"><strong>玻璃材质</strong><Button type="text" size="small" icon={<ReloadOutlined />} aria-label="恢复参考材质参数" onClick={() => setSettings({ ...defaults, dark: settings.dark })} /></div>
    <div className="control-label"><label id="opacity-label">底色浓度</label><output>{settings.opacity}%</output></div>
    <Slider ariaLabelledByForHandle="opacity-label" min={10} max={90} value={settings.opacity} onChange={value => update('opacity', value)} disabled={solid} />
    <div className="control-label"><label id="blur-label">常规玻璃模糊</label><output>{settings.blur}px</output></div>
    <Slider ariaLabelledByForHandle="blur-label" min={0} max={28} value={settings.blur} onChange={value => update('blur', value)} disabled={solid} />
    <div className="switch-field"><label htmlFor="refraction-switch">边缘折射</label><Switch id="refraction-switch" checked={settings.refraction} disabled={solid || reducedMotion} onChange={value => update('refraction', value)} /></div>
    <Button block icon={<DownloadOutlined />} onClick={exportTheme}>导出主题参数</Button>
  </div>;

  return <div className="desktop-app">
    <a className="skip-link" href="#components">跳到组件展示</a>
    <header className="workbench-header glass-regular">
      <a className="brand" href="#top"><span className="brand-symbol">◈</span><span>Liquid Glass<small>Ant Design 实验室</small></span></a>
      <nav className="header-nav" aria-label="页面导航"><a href="#optics" className="header-link">光学实验</a><a href="#components" className="header-link">组件库 <span>{catalog.length}</span></a><a href="/" className="header-link">原生版</a><a className="header-link reference-link" href="https://xenitv1.github.io/liquid-glass-skill/examples/glass-components.html" target="_blank" rel="noreferrer">原始示例 <LinkOutlined /></a></nav>
      <div className="header-actions"><Segmented aria-label="界面主题" options={[{ label: '浅色', value: false }, { label: '深色', value: true }]} value={settings.dark} onChange={value => update('dark', value as boolean)} /><Tooltip title="减少透明度"><Switch aria-label="减少透明度" checked={solid} onChange={value => update('material', value ? 'solid' : 'glass')} checkedChildren="实底" unCheckedChildren="玻璃" /></Tooltip><Popover trigger="click" placement="bottomRight" content={materialControls} open={materialOpen} onOpenChange={setMaterialOpen} getPopupContainer={trigger => trigger.parentElement!} afterOpenChange={open => { if (open) materialPanel.current?.querySelector<HTMLElement>('[role="slider"]:not([aria-disabled="true"]), button')?.focus(); }}><Button ref={materialTrigger} icon={<SettingOutlined />} aria-label="打开材质设置" aria-expanded={materialOpen}>材质 <DownOutlined /></Button></Popover></div>
    </header>

    <main className="workbench-page" id="top">
      <section className="page-intro"><div><div className="eyebrow">ANT DESIGN × LIQUID GLASS</div><h1>让玻璃，真正透出内容。</h1><p>把组件放回图像与文字之上。拖动透镜，观察边缘折射；展开控件，感受同一种材质。</p></div><div className="desktop-label"><span className="live-dot" />桌面交互预览 <span>／ {catalog.length} 个组件</span></div></section>
      <section className="reference-scenes" id="optics" aria-label="液态玻璃光学实验">
        <RefractionPlayground enabled={settings.refraction && !solid && !reducedMotion && supportsGlassRefraction()} />
        <ToolbarScene dark={settings.dark} solid={solid} reducedMotion={reducedMotion} refraction={settings.refraction} />
      </section>

      <section id="components" className="collection-section" aria-labelledby="collection-title" tabIndex={-1}>
        <div className="collection-heading"><div><h2 id="collection-title">熟悉的组件，同一种玻璃。</h2><p>保留 Ant Design 的交互，重新看见表面的光。</p></div><Input className="global-search" ref={searchRef} prefix={<SearchOutlined />} value={query} allowClear onChange={event => setQuery(event.target.value)} placeholder="搜索组件名称…" aria-label="搜索组件" suffix={<kbd>Ctrl K</kbd>} /></div>
        <div className="category-bar"><nav aria-label="组件分类">{[{ key: 'featured', label: '精选' }, ...categories].map(item => <button key={item.key} className={activeCategory === item.key ? 'active' : ''} aria-current={activeCategory === item.key ? 'page' : undefined} onClick={() => { setCategory(item.key); setQuery(''); }}>{item.label}</button>)}</nav><span className="result-count" role="status">{count} 个组件</span></div>
        <ComponentGallery category={activeCategory} query={query} />
        {category === 'featured' && !query && <button className="browse-all" onClick={() => setCategory('all')}>查看全部 {catalog.length} 个组件 <ArrowRightOutlined /></button>}
      </section>
      <footer className="page-footer"><span>基于 Ant Design 5 · Xenit Liquid Glass · React</span><div><a href="https://xenitv1.github.io/liquid-glass-skill/examples/glass-components.html" target="_blank" rel="noreferrer">参考原始示例 ↗</a><a href="https://deerflow.tech" target="_blank" rel="noreferrer">Created By Deerflow</a></div></footer>
    </main>
  </div>;
}

function DraggableLens({ kind, label, initialX, initialY, children }: { kind: 'pill' | 'circle' | 'regular'; label: string; initialX: number; initialY: number; children?: React.ReactNode }) {
  const [position, setPosition] = useState({ x: initialX, y: initialY });
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const element = useRef<HTMLButtonElement>(null);
  const move = (x: number, y: number) => {
    const node = element.current;
    if (!node?.parentElement) return;
    setPosition({ x: Math.max(4, Math.min(node.parentElement.clientWidth - node.offsetWidth - 4, x)), y: Math.max(4, Math.min(node.parentElement.clientHeight - node.offsetHeight - 4, y)) });
  };
  const down = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    event.preventDefault(); event.currentTarget.focus(); event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, left: position.x, top: position.y };
  };
  const pointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (drag.current) move(drag.current.left + event.clientX - drag.current.x, drag.current.top + event.clientY - drag.current.y);
  };
  const keyboardMove = (event: KeyboardEvent<HTMLButtonElement>) => {
    const delta = event.shiftKey ? 20 : 6;
    const directions: Record<string, [number, number]> = { ArrowLeft: [-delta, 0], ArrowRight: [delta, 0], ArrowUp: [0, -delta], ArrowDown: [0, delta] };
    if (!directions[event.key]) return;
    event.preventDefault(); const [x, y] = directions[event.key]; move(position.x + x, position.y + y);
  };
  return <button ref={element} className={`optical-lens lens-${kind} ${kind === 'regular' ? 'glass-regular' : 'glass-clear'}`} aria-label={label} aria-describedby="lens-instructions" style={{ left: position.x, top: position.y }} data-vitra-refract="1" data-refract-dispersion="0.02" data-refract-blur={kind === 'regular' ? undefined : '0.5'} onPointerDown={down} onPointerMove={pointerMove} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }} onLostPointerCapture={() => { drag.current = null; }} onKeyDown={keyboardMove}>{children}</button>;
}

function RefractionPlayground({ enabled }: { enabled: boolean }) {
  return <figure className="reference-example"><div className="refraction-stage stage"><article className="optical-article"><h2>Glass that bends.</h2><p>拖动玻璃，让它穿过这些文字。<br />靠近边缘的字形会弯曲、拉伸，<br />而中央依然清楚、自然。</p><div className="optical-landscape" /><span className="article-caption">LIGHT · REFRACTION · MATERIAL</span></article><DraggableLens kind="pill" label="拖动透明胶囊透镜" initialX={40} initialY={65} /><DraggableLens kind="circle" label="拖动圆形透镜" initialX={355} initialY={137} /><DraggableLens kind="regular" label="拖动常规玻璃透镜" initialX={74} initialY={214}>Regular <span>常规玻璃</span></DraggableLens></div><figcaption><h3>折射，不只是模糊。</h3><p id="lens-instructions">拖动三块玻璃观察边缘，或聚焦后用方向键移动。</p><span className="caption-status"><span className="live-dot" />{enabled ? '折射已开启 · 透明与常规材质对照' : '当前为材质回退预览'}</span></figcaption></figure>;
}

function ToolbarScene({ dark, solid, reducedMotion, refraction }: { dark: boolean; solid: boolean; reducedMotion: boolean; refraction: boolean }) {
  const [bold, setBold] = useState(false);
  const [italic, setItalic] = useState(false);
  const [saved, setSaved] = useState(false);
  const { message } = AntApp.useApp();
  return <figure className="reference-example"><div className="toolbar-stage stage">
    <div className="scene-toolbar"><Button className="scene-round-button" shape="circle" icon={<ArrowLeftOutlined />} aria-label="返回笔记列表" onClick={() => message.info('已返回笔记列表（演示）')} /><div className="scene-title glass-regular glass-text" data-vitra-refract><strong>旅行笔记</strong><span>12 篇记录</span></div><div className="toolbar-spacer" /><Space.Compact className="toolbar-group glass-regular" data-vitra-refract><Button type="text" icon={<BoldOutlined />} aria-label="切换粗体" aria-pressed={bold} onClick={() => setBold(!bold)} /><Button type="text" icon={<ItalicOutlined />} aria-label="切换斜体" aria-pressed={italic} onClick={() => setItalic(!italic)} /><Dropdown trigger={['click']} menu={{ items: [{ key: 'copy', label: '复制笔记', icon: <UnorderedListOutlined /> }, { key: 'share', label: '分享笔记', icon: <ShareAltOutlined /> }], onClick: ({ key }) => message.info(key === 'copy' ? '已选择复制（演示）' : '已选择分享（演示）') }}><Button type="text" icon={<EllipsisOutlined />} aria-label="更多笔记操作" /></Dropdown></Space.Compact><Button type="primary" className="publish-button" onClick={() => message.success('演示笔记已发布')}>发布</Button></div>
    <article className="note-paper"><div className="note-eyebrow">TRAVEL JOURNAL</div><h2>里斯本，第三日。</h2><p className="note-meta">今天 09:41 编辑</p><p className="note-body" style={{ fontWeight: bold ? 700 : 400, fontStyle: italic ? 'italic' : 'normal' }}>趁人群还没涌来，乘上 28 路电车。<br />在观景台喝一杯咖啡，再沿着光，<br />慢慢走进阿尔法玛的街巷。</p><div className="note-rule" /><p className="note-location">LISBON, PORTUGAL <span>38°43′ N · 9°08′ W</span></p></article>
    <div className="react-glass-dock" data-no-xenit>{!solid && refraction && !reducedMotion ? <LiquidGlass className="react-glass-sample" style={{ position: 'absolute', top: '50%', left: '50%' }} cornerRadius={999} padding="0" overLight={!dark} displacementScale={60} blurAmount={0.06} saturation={150} elasticity={0}><button className="save-note" onClick={() => setSaved(!saved)}>{saved ? <HeartFilled /> : <HeartOutlined />}{saved ? '已收藏笔记' : '收藏这段光'}</button></LiquidGlass> : <button className="save-note glass-regular" onClick={() => setSaved(!saved)}>{saved ? <CheckOutlined /> : <HeartOutlined />}{saved ? '已收藏笔记' : '收藏这段光'}</button>}</div>
  </div><figcaption><h3>浮在内容之上的控件。</h3><p>真实 AntD 按钮、操作菜单与文字反馈。点击工具栏，试试它们。</p><span className="caption-meta">Button · Dropdown · Space · liquid-glass-react</span></figcaption></figure>;
}
