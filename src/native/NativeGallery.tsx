import { useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react';
import './native-gallery.css';

type IconName = 'wifi' | 'bluetooth' | 'plane' | 'moon' | 'volume' | 'play' | 'pause' | 'heart' | 'photo' | 'map' | 'palette' | 'search' | 'arrow' | 'check';
function Icon({ name }: { name: IconName }) {
  const paths: Record<IconName, ReactNode> = {
    wifi: <><path d="M3 8a14 14 0 0 1 18 0M6 12a9 9 0 0 1 12 0M9 16a4.5 4.5 0 0 1 6 0" /><circle cx="12" cy="20" r=".7" fill="currentColor" /></>,
    bluetooth: <path d="m6 6 12 12-6 4V2l6 4L6 18" />,
    plane: <path d="m3 13 8-3V4a1 1 0 0 1 2 0v6l8 3v2l-8-1v5l3 2H8l3-2v-5l-8 1z" />,
    moon: <path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z" />,
    volume: <><path d="m11 4-5 4H3v8h3l5 4zM15 8a6 6 0 0 1 0 8M18 4a11 11 0 0 1 0 16" /></>,
    play: <path d="m8 4 12 8-12 8z" fill="currentColor" stroke="none" />,
    pause: <><path d="M7 5v14M17 5v14" strokeWidth="5" /></>,
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />,
    photo: <><rect x="3" y="3" width="18" height="18" rx="4" /><path d="m3 17 6-6 4 4 3-3 5 5" /><circle cx="16" cy="8" r="1" /></>,
    map: <><path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16" /></>,
    palette: <><circle cx="12" cy="12" r="9" /><path d="m5 18 7-6V3M12 12l8 4" /></>,
    search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></>,
    arrow: <path d="M4 12h16m-6-6 6 6-6 6" />,
    check: <path d="m5 12 4 4L19 6" />,
  };
  return <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function Caption({ title, children }: { title: string; children: ReactNode }) {
  return <figcaption className="ng-caption"><h3>{title}</h3><p>{children}</p></figcaption>;
}

function ControlCenter() {
  const [enabled, setEnabled] = useState([true, true, false, false]);
  const [volume, setVolume] = useState(64);
  const [playing, setPlaying] = useState(false);
  const options: { name: string; icon: IconName }[] = [{ name: '无线网络', icon: 'wifi' }, { name: '蓝牙', icon: 'bluetooth' }, { name: '飞行模式', icon: 'plane' }, { name: '专注模式', icon: 'moon' }];
  return <figure className="ng-gallery-example">
    <div className="ng-stage ng-gallery-stage ng-gallery-controlstage">
      <div className="ng-gallery-control-layout">
        <div className="ng-glass ng-gallery-connectivity" data-vitra-refract>
          {options.map((option, index) => <button key={option.name} type="button" className={`ng-gallery-toggle ${enabled[index] ? 'is-on' : ''}`} aria-label={option.name} aria-pressed={enabled[index]} onClick={() => setEnabled(current => current.map((value, i) => i === index ? !value : value))}><Icon name={option.icon} /><span>{option.name}</span></button>)}
        </div>
        <div className="ng-glass ng-gallery-player" data-vitra-refract>
          <div className={`ng-gallery-album ${playing ? 'is-playing' : ''}`} aria-hidden="true"><span /><span /><span /></div>
          <div className="ng-gallery-track"><strong>Harbour Lights</strong><span>{playing ? '正在演示播放' : '海边的慢时光'}</span></div>
          <button type="button" className="ng-gallery-play" aria-label={playing ? '暂停播放演示' : '开始播放演示'} aria-pressed={playing} onClick={() => setPlaying(!playing)}><Icon name={playing ? 'pause' : 'play'} /></button>
        </div>
        <div className="ng-glass ng-gallery-volume" data-vitra-refract>
          <Icon name="volume" /><input type="range" min="0" max="100" value={volume} aria-label="播放音量" style={{ '--range-value': `${volume}%` } as CSSProperties} onChange={event => setVolume(Number(event.target.value))} /><output>{volume}%</output>
        </div>
      </div>
    </div>
    <Caption title="轻一点，也能控制一切。">开关、播放与音量，每一次操作都有即时回应。</Caption>
  </figure>;
}

const photoTabs = [{ name: '照片', icon: 'photo' }, { name: '地图', icon: 'map' }, { name: '色彩', icon: 'palette' }] as const;
function PhotoTabs() {
  const [tab, setTab] = useState(0);
  const [saved, setSaved] = useState(false);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  function moveTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = event.key === 'ArrowRight' ? (index + 1) % 3 : event.key === 'ArrowLeft' ? (index + 2) % 3 : event.key === 'Home' ? 0 : event.key === 'End' ? 2 : null;
    if (next === null) return;
    event.preventDefault(); setTab(next); buttons.current[next]?.focus();
  }
  return <figure className="ng-gallery-example">
    <div className={`ng-stage ng-gallery-stage ng-gallery-photo ng-gallery-photo-${tab}`}>
      {photoTabs.map((item, index) => <div key={item.name} role="tabpanel" id={`native-photo-panel-${index}`} aria-labelledby={`native-photo-tab-${index}`} className="ng-gallery-photo-content" hidden={tab !== index}>
        <span className="ng-gallery-overline">{['MOMENTS', 'EXPLORE', 'PALETTE'][index]}</span>
        <h3>{['留住这一刻。', '换一个方向。', '日落的三种颜色。'][index]}</h3>
        <p>{['群山之间，慢慢看见光。', '沿着水岸，找到下一站。', '暖杏 · 雾紫 · 深海蓝'][index]}</p>
        {index === 2 && <div className="ng-gallery-swatches" aria-label="暖杏、雾紫、深海蓝"><i /><i /><i /></div>}
      </div>)}
      <button type="button" className={`ng-icon-button ng-glass ng-gallery-save ${saved ? 'is-saved' : ''}`} data-vitra-refract aria-label={saved ? '取消收藏风景' : '收藏风景'} aria-pressed={saved} onClick={() => setSaved(!saved)}><Icon name="heart" /></button>
      <div role="tablist" aria-label="风景浏览方式" className="ng-glass ng-gallery-tabs" data-vitra-refract>
        {photoTabs.map((item, index) => <button key={item.name} ref={node => { buttons.current[index] = node; }} type="button" role="tab" id={`native-photo-tab-${index}`} aria-controls={`native-photo-panel-${index}`} aria-selected={index === tab} tabIndex={index === tab ? 0 : -1} onClick={() => setTab(index)} onKeyDown={event => moveTab(event, index)}><Icon name={item.icon} /><span>{item.name}</span></button>)}
      </div>
    </div>
    <Caption title="内容在流动，导航始终轻盈。">切换照片、地图与色彩，玻璃映出不同的背景。</Caption>
  </figure>;
}

function SearchForm() {
  const [destination, setDestination] = useState('里斯本');
  const [days, setDays] = useState('3');
  const [result, setResult] = useState('');
  return <figure className="ng-gallery-example">
    <div className="ng-stage ng-gallery-stage ng-gallery-searchstage">
      <form className="ng-glass ng-gallery-search-panel" data-vitra-refract onSubmit={event => { event.preventDefault(); if (destination.trim()) setResult(`已添加「${destination.trim()}」${days} 日行程`); }}>
        <div className="ng-gallery-form-title"><span className="ng-gallery-overline">NEXT CHAPTER</span><h3>下一站，想去哪里？</h3></div>
        <div className="ng-gallery-fields"><label>目的地<span className="ng-gallery-search-field"><Icon name="search" /><input className="ng-field" name="destination" value={destination} required maxLength={24} placeholder="输入城市" onChange={event => { setDestination(event.target.value); setResult(''); }} /></span></label><label>停留天数<select className="ng-field" value={days} onChange={event => { setDays(event.target.value); setResult(''); }}><option value="3">3 天</option><option value="5">5 天</option><option value="7">7 天</option></select></label></div>
        <div className="ng-gallery-search-footer"><span role="status">{result || '从一个灵感，开始一段旅程。'}</span><button type="submit" className="ng-button ng-primary" disabled={!destination.trim()}>添加行程 <Icon name="arrow" /></button></div>
      </form>
    </div>
    <Caption title="输入，也可以有空气感。">原生输入框与选择器，保持熟悉的键盘和表单行为。</Caption>
  </figure>;
}

const initialTasks = [{ id: 1, title: '在观景台等待日落', note: '18:30 · 圣卢西亚', done: false }, { id: 2, title: '乘坐 28 路电车', note: '沿着老城，慢慢走', done: true }, { id: 3, title: '带一张明信片回家', note: '给未来的自己', done: false }];
function TripList() {
  const [tasks, setTasks] = useState(initialTasks);
  const [remainingOnly, setRemainingOnly] = useState(false);
  const remaining = tasks.filter(task => !task.done).length;
  const visible = tasks.filter(task => !remainingOnly || !task.done);
  return <figure className="ng-gallery-example">
    <div className="ng-stage ng-gallery-stage ng-gallery-liststage">
      <div className="ng-gallery-task-sheet">
        <header className="ng-gallery-task-heading"><div><span className="ng-gallery-overline">LISBON / DAY THREE</span><h3>把今天，慢慢填满。</h3></div><span className="ng-gallery-count" role="status">{remaining} 项待办</span></header>
        <ul className="ng-gallery-task-list">{visible.map(task => <li key={task.id}><label><input type="checkbox" checked={task.done} onChange={() => setTasks(current => current.map(item => item.id === task.id ? { ...item, done: !item.done } : item))} /><span className={`ng-gallery-checkbox ${task.done ? 'is-checked' : ''}`} aria-hidden="true">{task.done && <Icon name="check" />}</span><span className={task.done ? 'ng-gallery-task-done' : ''}><strong>{task.title}</strong><small>{task.note}</small></span></label></li>)}</ul>
        {!visible.length && <p className="ng-gallery-empty">今天的心愿，都完成了。</p>}
      </div>
      <div className="ng-glass ng-gallery-listbar" data-vitra-refract><span>旅途清单</span><label><input type="checkbox" checked={remainingOnly} onChange={event => setRemainingOnly(event.target.checked)} /><span>只看待办</span><span className="ng-gallery-switch" aria-hidden="true" /></label></div>
    </div>
    <Caption title="清晰的内容，浮起的操作。">勾选心愿、筛选待办，内容与玻璃各自留在合适的位置。</Caption>
  </figure>;
}

export default function NativeGallery() {
  return <div className="ng-gallery-grid"><ControlCenter /><PhotoTabs /><SearchForm /><TripList /></div>;
}
