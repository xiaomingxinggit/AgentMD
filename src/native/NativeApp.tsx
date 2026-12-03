import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { createGlassRefraction, supportsGlassRefraction } from '../vendor/refraction.js';
import NativeGallery from './NativeGallery';
import './native.css';

type Settings = { dark: boolean; solid: boolean; bend: boolean; opacity: number; blur: number };
const initial: Settings = { dark: false, solid: false, bend: true, opacity: 42, blur: 10 };
const settingsKey = 'liquid-glass-native-v1';
function loadSettings(): Settings {
  try {
    const saved = JSON.parse(localStorage.getItem(settingsKey) || '{}');
    return { dark: saved.dark === true, solid: saved.solid === true, bend: saved.bend !== false,
      opacity: Number.isFinite(saved.opacity) ? Math.min(85, Math.max(20, saved.opacity)) : 42,
      blur: Number.isFinite(saved.blur) ? Math.min(24, Math.max(0, saved.blur)) : 10 };
  } catch { return initial; }
}
function usePreference(query: string) {
  const [matches, setMatches] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const media = matchMedia(query);
    const change = () => setMatches(media.matches);
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, [query]);
  return matches;
}
function Icon({ name }: { name: 'sun' | 'moon' | 'sliders' | 'arrow' | 'more' | 'check' | 'close' | 'reset' }) {
  const paths = {
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></>,
    moon: <path d="M20.5 13A8.5 8.5 0 0 1 11 3.5 8.5 8.5 0 1 0 20.5 13Z" />,
    sliders: <><path d="M4 7h4m4 0h8M4 17h8m4 0h4" /><circle cx="10" cy="7" r="2" /><circle cx="14" cy="17" r="2" /></>,
    arrow: <path d="m13 5-7 7 7 7M6 12h14" />,
    more: <><circle cx="5" cy="12" r=".8" /><circle cx="12" cy="12" r=".8" /><circle cx="19" cy="12" r=".8" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    reset: <><path d="M4 10a8 8 0 1 1 2 8M4 4v6h6" /></>,
  };
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export default function NativeApp() {
  const [settings, setSettings] = useState(loadSettings);
  const reducedMotion = usePreference('(prefers-reduced-motion: reduce)');
  const reducedTransparency = usePreference('(prefers-reduced-transparency: reduce)');
  const highContrast = usePreference('(prefers-contrast: more)');
  const solid = settings.solid || reducedTransparency || highContrast;
  const bend = settings.bend && !solid && !reducedMotion && supportsGlassRefraction();
  const panel = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = settings.dark ? 'dark' : 'light';
    root.dataset.material = solid ? 'solid' : 'glass';
    root.style.colorScheme = settings.dark ? 'dark' : 'light';
    root.style.setProperty('--ng-opacity', String(settings.opacity / 100));
    root.style.setProperty('--ng-blur', `${settings.blur}px`);
    try { localStorage.setItem(settingsKey, JSON.stringify(settings)); } catch { /* Preferences work without storage. */ }
  }, [settings, solid]);
  const engine = useRef<ReturnType<typeof createGlassRefraction> | null>(null);
  useEffect(() => { engine.current?.setBlur(settings.blur); }, [settings.blur]);
  useEffect(() => {
    if (!bend) return;
    engine.current = createGlassRefraction(document.body, settings.blur);
    return () => { engine.current?.dispose(); engine.current = null; };
  }, [bend]);
  const update = <K extends keyof Settings>(key: K, value: Settings[K]) => setSettings(previous => ({ ...previous, [key]: value }));

  return <div className="ng-app">
    <a className="ng-skip" href="#native-examples">跳到交互示例</a>
    <header className="ng-header ng-glass">
      <a className="ng-brand" href="#top"><span className="ng-mark" aria-hidden="true"><i /><i /></span><span>Liquid Glass<small>光与界面之间</small></span></a>
      <nav className="ng-scene-nav" aria-label="场景导航"><a href="#native-optics">光学实验</a><a href="#native-examples">交互示例</a></nav>
      <div className="ng-header-actions">
        <div className="ng-theme-picker" role="group" aria-label="界面主题"><button aria-label="浅色主题" aria-pressed={!settings.dark} onClick={() => update('dark', false)}><Icon name="sun" /></button><button aria-label="深色主题" aria-pressed={settings.dark} onClick={() => update('dark', true)}><Icon name="moon" /></button></div>
        <label className="ng-header-toggle"><input type="checkbox" role="switch" checked={solid} disabled={reducedTransparency || highContrast} onChange={event => update('solid', event.target.checked)} /><span className="ng-toggle-track" aria-hidden="true" /><span>减少透明度</span></label>
        <button className="ng-button ng-glass ng-material-trigger" popoverTarget="native-material" aria-label="打开材质设置"><Icon name="sliders" /><span>材质</span></button>
        <div id="native-material" className="ng-settings ng-glass" popover="auto" ref={panel} role="dialog" aria-labelledby="native-material-title" data-vitra-refract onToggle={event => { if ((event.nativeEvent as ToggleEvent).newState === 'open') (panel.current?.querySelector<HTMLElement>('input:not(:disabled)') || panel.current?.querySelector('button'))?.focus(); }}>
          <div className="ng-settings-heading"><h2 id="native-material-title">调一束光</h2><button className="ng-icon-button" aria-label="恢复默认材质" onClick={() => setSettings({ ...initial, dark: settings.dark })}><Icon name="reset" /></button></div>
          <label className="ng-range-label" htmlFor="native-opacity">玻璃底色 <output>{settings.opacity}%</output></label><input id="native-opacity" type="range" min="20" max="85" value={settings.opacity} disabled={solid} onChange={event => update('opacity', +event.target.value)} />
          <label className="ng-range-label" htmlFor="native-blur">常规玻璃模糊 <output>{settings.blur}px</output></label><input id="native-blur" type="range" min="0" max="24" value={settings.blur} disabled={solid} onChange={event => update('blur', +event.target.value)} />
          <label className="ng-setting-check"><span>边缘折射</span><input type="checkbox" role="switch" checked={settings.bend} disabled={solid || reducedMotion || !supportsGlassRefraction()} onChange={event => update('bend', event.target.checked)} /></label>
          <p className="ng-muted">透明透镜保持清晰，模糊只作用于常规玻璃。</p>
        </div>
      </div>
    </header>
    <main id="top" className="ng-main">
      <section className="ng-intro"><div><p className="ng-eyebrow">MATERIAL STUDIES / 01</p><h1>清透的表面，流动的光。</h1><p className="ng-intro-copy">让控件浮在内容之上。拖动、轻点、调节，感受玻璃与背景的关系。</p></div><span className="ng-edition"><span /> DESKTOP EDITION</span></section>
      <section id="native-optics" className="ng-hero-grid" aria-label="光学与工具栏实验">
        <LensScene bend={bend} />
        <NotesScene />
      </section>
      <section id="native-examples" className="ng-examples" aria-labelledby="native-examples-title"><div className="ng-section-heading"><div><p className="ng-eyebrow">SMALL DETAILS, REAL INTERACTIONS</p><h2 id="native-examples-title">每一次轻触，都有回应。</h2></div><a href="https://xenitv1.github.io/liquid-glass-skill/examples/glass-components.html" target="_blank" rel="noreferrer">设计参考 <span aria-hidden="true">↗</span></a></div><NativeGallery /></section>
      <footer className="ng-footer"><span>Liquid Glass / 原生交互实验</span><span>React · HTML · CSS</span><a href="https://deerflow.tech" target="_blank" rel="noreferrer">Created By Deerflow</a></footer>
    </main>
  </div>;
}

type LensKind = 'capsule' | 'circle' | 'regular';
function Lens({ kind, x, y, name, target, onSelect }: { kind: LensKind; x: number; y: number; name: string; target?: { x: number; y: number }; onSelect: (kind: LensKind) => void }) {
  const [position, setPosition] = useState({ x, y });
  const element = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const move = (left: number, top: number) => {
    const node = element.current;
    if (!node?.parentElement) return;
    setPosition({ x: Math.max(4, Math.min(node.parentElement.clientWidth - node.offsetWidth - 4, left)), y: Math.max(4, Math.min(node.parentElement.clientHeight - node.offsetHeight - 4, top)) });
  };
  useEffect(() => {
    if (target && element.current) move(target.x - element.current.offsetWidth / 2, target.y - element.current.offsetHeight / 2);
  }, [target]);
  const down = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    event.preventDefault(); event.currentTarget.focus(); event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, left: position.x, top: position.y };
  };
  const keyboard = (event: KeyboardEvent<HTMLButtonElement>) => {
    const step = event.shiftKey ? 20 : 6;
    const directions: Record<string, number[]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (!directions[event.key]) return;
    event.preventDefault(); move(position.x + directions[event.key][0], position.y + directions[event.key][1]);
  };
  return <button ref={element} className={`ng-lens ng-lens-${kind} ${kind === 'regular' ? 'ng-glass' : 'ng-clear glass-clear'}`} aria-label={name} aria-describedby="native-lens-help" data-vitra-refract="1" data-refract-dispersion="0.02" data-refract-blur={kind === 'regular' ? undefined : '.5'} style={{ left: position.x, top: position.y }} onFocus={() => onSelect(kind)} onPointerDown={down} onPointerMove={event => { if (drag.current) move(drag.current.left + event.clientX - drag.current.x, drag.current.top + event.clientY - drag.current.y); }} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }} onLostPointerCapture={() => { drag.current = null; }} onKeyDown={keyboard}>{kind === 'regular' && <><span>Regular</span><small>常规玻璃</small></>}</button>;
}
function LensScene({ bend }: { bend: boolean }) {
  const [reset, setReset] = useState(0);
  const [selected, setSelected] = useState<LensKind>('capsule');
  const [destination, setDestination] = useState<{ kind: LensKind; x: number; y: number }>();
  return <figure className="ng-specimen"><div className="ng-stage ng-optics" onClick={event => { if ((event.target as HTMLElement).closest('.ng-lens')) return; const rect = event.currentTarget.getBoundingClientRect(); setDestination({ kind: selected, x: event.clientX - rect.left, y: event.clientY - rect.top }); }}><article className="ng-optical-copy"><span className="ng-scene-label">01 / REFRACTION</span><h2>Glass that bends.</h2><p>把玻璃，移到文字上。<br />光在边缘弯曲，色彩轻轻流动。<br />中央，依然清晰。</p><div className="ng-optical-landscape" /><span className="ng-optical-footnote">A LITTLE LIGHT. A DIFFERENT PERSPECTIVE.</span></article><Lens key={`pill-${reset}`} kind="capsule" x={38} y={108} name="拖动透明胶囊" onSelect={setSelected} target={destination?.kind === 'capsule' ? destination : undefined} /><Lens key={`circle-${reset}`} kind="circle" x={345} y={137} name="拖动圆形透镜" onSelect={setSelected} target={destination?.kind === 'circle' ? destination : undefined} /><Lens key={`regular-${reset}`} kind="regular" x={72} y={227} name="拖动常规玻璃" onSelect={setSelected} target={destination?.kind === 'regular' ? destination : undefined} /></div><figcaption className="ng-caption"><div><h3>看见折射，而不只是模糊。</h3><p id="native-lens-help">拖动或用方向键移动；也可选中透镜，再点击目标位置。<span className="ng-bend-status">{bend ? '折射已开启' : '静态材质预览'}</span></p></div><button className="ng-reset-lenses" onClick={() => { setDestination(undefined); setReset(reset + 1); }} aria-label="复位所有透镜"><Icon name="reset" />复位</button></figcaption></figure>;
}
function NotesScene() {
  const [title, setTitle] = useState(() => { try { return localStorage.getItem('native-note-title') || '里斯本，第三日。'; } catch { return '里斯本，第三日。'; } });
  const [draft, setDraft] = useState(title);
  const [bold, setBold] = useState(false);
  const [italic, setItalic] = useState(false);
  const [list, setList] = useState(false);
  const [status, setStatus] = useState('');
  const modal = useRef<HTMLDialogElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const saveButton = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (!status) return; const timer = setTimeout(() => setStatus(''), 4500); return () => clearTimeout(timer); }, [status]);
  const openSave = () => { setDraft(title); modal.current?.showModal(); };
  return <figure className="ng-specimen"><div className="ng-stage ng-notes-scene">
    <div className="ng-notes-toolbar"><button className="ng-icon-button ng-glass" data-vitra-refract aria-label={list ? '打开旅行笔记' : '返回笔记列表'} onClick={() => setList(!list)}><Icon name="arrow" /></button><div className="ng-note-pill ng-glass" data-vitra-refract><strong>{list ? '全部笔记' : '旅行笔记'}</strong><span>Lisbon, Portugal</span></div><div className="ng-toolbar-spacer" /><div className="ng-format-group ng-glass" data-vitra-refract role="group" aria-label="文字格式"><button aria-label="切换粗体" aria-pressed={bold} onClick={() => setBold(!bold)}><b>B</b></button><button aria-label="切换斜体" aria-pressed={italic} onClick={() => setItalic(!italic)}><i>I</i></button><button aria-label="更多笔记操作" popoverTarget="native-note-menu"><Icon name="more" /></button></div><button className="ng-button ng-primary" ref={saveButton} onClick={openSave}>保存</button></div>
    <div id="native-note-menu" ref={menu} popover="auto" className="ng-note-menu ng-glass" data-vitra-refract onToggle={event => { if ((event.nativeEvent as ToggleEvent).newState === 'open') menu.current?.querySelector('button')?.focus(); }}><button onClick={() => { setBold(false); setItalic(false); menu.current?.hidePopover(); setStatus('已还原文字格式'); }}>还原文字格式</button><button onClick={async () => { menu.current?.hidePopover(); try { await navigator.clipboard.writeText(`${title}\n趁人群还没涌来，乘上 28 路电车。在观景台喝一杯咖啡，再沿着光，慢慢走进阿尔法玛的街巷。`); setStatus('笔记已复制'); } catch { setStatus('无法复制，请选择正文手动复制'); } }}>复制笔记文字</button></div>
    <article className="ng-note-paper">{list ? <><p className="ng-note-kicker">YOUR COLLECTION</p><h2>旅行笔记</h2><button className="ng-note-list-entry" onClick={() => setList(false)}><span className="ng-note-thumbnail" /><span><strong>{title}</strong><small>里斯本 · 今天</small></span><span aria-hidden="true">↗</span></button></> : <><p className="ng-note-kicker">A SLOW DAY IN LISBON</p><h2>{title}</h2><p className="ng-note-meta">09:41 · 天气晴</p><p className="ng-note-body" style={{ fontWeight: bold ? 650 : 400, fontStyle: italic ? 'italic' : 'normal' }}>趁人群还没涌来，乘上 28 路电车。<br />在观景台喝一杯咖啡，再沿着光，<br />慢慢走进阿尔法玛的街巷。</p><div className="ng-note-rule" /><p className="ng-note-coordinate">38°43′ N &nbsp; 9°08′ W <span>留住平凡的一刻。</span></p></>}</article>
    <div className="ng-toast-slot" role="status">{status && <span className="ng-local-toast ng-glass" data-vitra-refract><Icon name="check" />{status}</span>}</div>
    <dialog ref={modal} className="ng-save-dialog ng-glass" aria-labelledby="native-save-heading" data-vitra-refract onClose={() => saveButton.current?.focus()}><form onSubmit={event => { event.preventDefault(); const next = draft.trim(); if (!next) return; try { localStorage.setItem('native-note-title', next); setStatus('已保存到本地笔记'); } catch { setStatus('已更新当前预览，浏览器未允许持久保存'); } setTitle(next); modal.current?.close(); }}><div className="ng-dialog-heading"><h2 id="native-save-heading">保存旅行笔记</h2><button type="button" className="ng-icon-button" aria-label="关闭保存对话框" onClick={() => modal.current?.close()}><Icon name="close" /></button></div><p className="ng-muted">为这一刻留一个名字。</p><label htmlFor="native-note-title">笔记名称</label><input id="native-note-title" className="ng-field" value={draft} onChange={event => setDraft(event.target.value)} maxLength={40} required autoFocus /><div className="ng-dialog-actions"><button type="button" className="ng-button" onClick={() => modal.current?.close()}>取消</button><button type="submit" className="ng-button ng-primary" disabled={!draft.trim()}>保存到本地</button></div></form></dialog>
  </div><figcaption className="ng-caption"><div><h3>浮在内容上，恰到好处。</h3><p>切换文字格式、打开菜单，或为笔记重新命名。</p></div><span className="ng-specimen-index">02 / TOOLBAR</span></figcaption></figure>;
}
