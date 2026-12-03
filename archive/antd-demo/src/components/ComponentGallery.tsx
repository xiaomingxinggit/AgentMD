import { useRef, useState } from 'react'
import type { Key, ReactNode } from 'react'
import {
  Affix, Alert, Anchor, App, AutoComplete, Avatar, Badge, Breadcrumb, Button,
  Calendar, Card, Carousel, Cascader, Checkbox, Col, Collapse, ColorPicker,
  DatePicker, Descriptions, Divider, Drawer, Dropdown, Empty, Flex, FloatButton,
  Form, Image, Input, InputNumber, Layout, List, Mentions, Menu, Modal,
  Pagination, Popconfirm, Popover, Progress, QRCode, Radio, Rate, Result, Row,
  Segmented, Select, Skeleton, Slider, Space, Spin, Splitter, Statistic, Steps,
  Switch, Table, Tabs, Tag, Timeline, TimePicker, Tooltip, Tour, Transfer, Tree,
  TreeSelect, Typography, Upload, Watermark,
} from 'antd'
import {
  CheckOutlined, CopyOutlined, DownOutlined, EyeOutlined,
  HeartOutlined, PlusOutlined, SearchOutlined, SettingOutlined, StarOutlined,
  UploadOutlined,
} from '@ant-design/icons'

export const categories = [
  { key: 'all', label: '全部组件' },
  { key: 'general', label: '基础' },
  { key: 'layout', label: '布局' },
  { key: 'navigation', label: '导航' },
  { key: 'entry', label: '数据录入' },
  { key: 'display', label: '数据展示' },
  { key: 'feedback', label: '反馈' },
  { key: 'other', label: '其他' },
]

const layers = ['底色', '折射', '高光']
const tones = ['雾蓝', '青瓷', '琥珀']
const toneOptions = tones.map(value => ({ value, label: value }))
const swatches = ['#48678d', '#35766e', '#896044']
const treeData = [
  { key: 'glass', value: 'glass', label: '玻璃', title: '玻璃', children: [
    { key: 'frost', value: 'frost', label: '磨砂', title: '磨砂' },
    { key: 'clear', value: 'clear', label: '透明', title: '透明' },
  ] },
  { key: 'metal', value: 'metal', label: '金属', title: '金属' },
]
const layersWithIndex = layers.map((title, index) => ({ key: String(index), title }))
const fullWidth = { width: '100%', minWidth: 0 }

function Status({ children }: { children: ReactNode }) {
  return <span className="demo-status" role="status">{children}</span>
}

function ButtonDemo() {
  const [saved, setSaved] = useState(false)
  return <Space wrap>
    <Popover trigger="click" title="雾面玻璃" content="柔和磨砂表面，透光率 72%。">
      <Button shape="circle" size="large" aria-label="预览材质" icon={<EyeOutlined />} />
    </Popover>
    <Button type="primary" shape="round" size="large" aria-pressed={saved} icon={saved ? <CheckOutlined /> : <PlusOutlined />} onClick={() => setSaved(!saved)}>
      {saved ? '已收藏' : '收藏'}
    </Button>
    <Button shape="round" onClick={() => setSaved(false)} disabled={!saved}>重置</Button>
  </Space>
}

function TypographyDemo() {
  const [text, setText] = useState('光线穿过玻璃')
  return <Typography.Text strong editable={{ onChange: setText, tooltip: '编辑文字' }}>{text}</Typography.Text>
}

function FloatButtonDemo() {
  const [count, setCount] = useState(0)
  return <Space><FloatButton style={{ position: 'relative', inset: 'auto' }} type="primary" icon={<PlusOutlined />}
    aria-label="添加色样" tooltip="添加色样" onClick={() => setCount(count + 1)} /><Status>{count} 枚色样</Status></Space>
}

function LayoutBlock({ children, color = '#d6e6f4' }: { children: ReactNode; color?: string }) {
  return <span style={{ display: 'block', padding: '5px 9px', textAlign: 'center', color: '#253b51', borderRadius: 6, background: color }}>{children}</span>
}

function AnchorDemo() {
  const container = useRef<HTMLDivElement>(null)
  return <div className="field-stack" style={fullWidth}>
    <Anchor affix={false} direction="horizontal" getContainer={() => container.current ?? window}
      items={[{ key: 'surface', href: '#gallery-anchor-surface', title: '表面' }, { key: 'edge', href: '#gallery-anchor-edge', title: '边缘' }]}
      onClick={(event, link) => {
        event.preventDefault()
        const section = container.current?.querySelector<HTMLElement>(link.href)
        if (section && container.current) container.current.scrollTop = section.offsetTop
      }} />
    <div ref={container} tabIndex={0} aria-label="示例锚点内容" style={{ height: 46, overflowY: 'auto', position: 'relative' }}>
      <div id="gallery-anchor-surface" style={{ minHeight: 46 }}>表面 · 柔和磨砂</div>
      <div id="gallery-anchor-edge" style={{ minHeight: 46 }}>边缘 · 清晰高光</div>
    </div>
  </div>
}

function BreadcrumbDemo() {
  const [depth, setDepth] = useState(2)
  const items = ['工作室', '材质库', '玻璃'].slice(0, depth + 1).map((title, index) => ({
    title: index === depth ? title : <Button size="small" type="link" onClick={() => setDepth(index)}>{title}</Button>,
  }))
  return <Space wrap><Breadcrumb items={items} />
    {depth < 2 && <Button size="small" onClick={() => setDepth(depth + 1)}>下一级</Button>}</Space>
}

function DropdownDemo() {
  const [tone, setTone] = useState(tones[0])
  return <Dropdown trigger={['click']} menu={{ selectable: true, selectedKeys: [tone],
    items: tones.map(label => ({ key: label, label })), onClick: ({ key }) => setTone(key) }}>
    <Button shape="round" size="large">{tone} <DownOutlined /></Button>
  </Dropdown>
}

function StepsDemo() {
  const [current, setCurrent] = useState(0)
  return <Steps size="small" current={current} onChange={setCurrent} responsive={false} direction="vertical"
    items={['选材', '调色', '完成'].map(title => ({ title }))} />
}

function AutoCompleteDemo() {
  const [value, setValue] = useState('')
  return <AutoComplete style={fullWidth} aria-label="搜索色彩" value={value} onChange={setValue}
    options={toneOptions.filter(option => option.label.includes(value))} placeholder="输入色彩名称" allowClear />
}

function FormDemo() {
  const { message } = App.useApp()
  return <Form layout="vertical" style={fullWidth} onFinish={(values: { name: string }) => message.success('已保存「' + values.name + '」')}>
    <Form.Item name="name" label="材质名称" rules={[{ required: true, whitespace: true, message: '请输入材质名称' }]}>
      <Input placeholder="例如：晨雾" maxLength={30} />
    </Form.Item>
    <Button type="primary" htmlType="submit">保存材质</Button>
  </Form>
}

function SearchInputDemo() {
  const [value, setValue] = useState('')
  return <Input style={fullWidth} prefix={<SearchOutlined aria-hidden />} value={value} onChange={event => setValue(event.target.value)}
    aria-label="搜索材质" placeholder="搜索材质…" allowClear />
}

function ColorPickerDemo() {
  const [color, setColor] = useState('#728FBB')
  return <ColorPicker value={color} onChange={value => setColor(value.toHexString().toUpperCase())}>
    <Button aria-label={'选择颜色，当前 ' + color}><span aria-hidden style={{ width: 14, height: 14, borderRadius: 4, background: color }} />{color}</Button>
  </ColorPicker>
}

function SliderDemo() {
  const [opacity, setOpacity] = useState(65)
  return <div className="field-stack" style={fullWidth}>
    <div className="demo-row" style={{ display: 'flex', justifyContent: 'space-between' }}><span>透明度</span><output>{opacity}%</output></div>
    <Slider value={opacity} onChange={setOpacity} ariaLabelForHandle="透明度" tooltip={{ formatter: value => value + '%' }} />
  </div>
}

function SwitchDemo() {
  const [enabled, setEnabled] = useState(true)
  return <Flex align="center" gap={12}><Switch aria-label="开启折射" checked={enabled} onChange={setEnabled} /><Status>折射{enabled ? '已开启' : '已关闭'}</Status></Flex>
}

function TransferDemo() {
  const [selected, setSelected] = useState<Key[]>(['0'])
  return <Transfer style={fullWidth} listStyle={{ width: '42%', minWidth: 0, height: 148 }}
    titles={['可选', '已选']} dataSource={layersWithIndex} targetKeys={selected}
    onChange={setSelected} render={item => item.title} />
}

function UploadDemo() {
  return <Upload accept="image/*" beforeUpload={() => false} maxCount={1} listType="picture"
    previewFile={file => new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(reader.error)
      reader.readAsDataURL(file)
    })}>
    <Button icon={<UploadOutlined />}>选择本地图片</Button>
  </Upload>
}

function BadgeDemo() {
  const [count, setCount] = useState(3)
  return <Space size={18}><Badge count={count}><Avatar shape="square" icon={<StarOutlined />} /></Badge>
    <Button size="small" onClick={() => setCount(count ? 0 : 3)}>{count ? '标为已读' : '恢复未读'}</Button></Space>
}

function CarouselDemo() {
  const carousel = useRef<React.ComponentRef<typeof Carousel>>(null)
  return <div className="field-stack" style={fullWidth}>
    <Carousel ref={carousel} dots={false} draggable>
      {tones.map((tone, index) => <div key={tone}><div style={{ background: swatches[index], color: '#fff', padding: '16px', textAlign: 'center', borderRadius: 8, textShadow: '0 1px 3px #222' }}>{tone}</div></div>)}
    </Carousel>
    <Space><Button size="small" onClick={() => carousel.current?.prev()}>上一张</Button><Button size="small" onClick={() => carousel.current?.next()}>下一张</Button></Space>
  </div>
}

function TagDemo() {
  const [selected, setSelected] = useState<string[]>(['雾蓝'])
  return <Space wrap size={5}>{tones.map(tone => <Button size="small" key={tone} type="text" aria-pressed={selected.includes(tone)}
    onClick={() => setSelected(selected.includes(tone) ? selected.filter(value => value !== tone) : [...selected, tone])}>
    <Tag color={selected.includes(tone) ? 'blue' : undefined} style={{ margin: 0 }}>{tone}</Tag>
  </Button>)}</Space>
}

function TourDemo() {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState(0)
  const target = useRef<HTMLSpanElement>(null)
  return <Space wrap><span ref={target}><Tag color="geekblue">材质样本</Tag></span>
    <Button onClick={() => { setCurrent(0); setOpen(true) }}>开始导览</Button>
    <Tour open={open} current={current} onChange={setCurrent} onClose={() => setOpen(false)} onFinish={() => setOpen(false)}
      steps={[{ title: '查看材质', description: '标签显示当前正在浏览的材质。', target: target.current }]} />
  </Space>
}

function DrawerDemo() {
  const [open, setOpen] = useState(false)
  return <><Button icon={<SettingOutlined />} onClick={() => setOpen(true)}>打开设置</Button>
    <Drawer title="材质设置" open={open} onClose={() => setOpen(false)} width="min(360px, 92vw)">
      <Space direction="vertical"><Typography.Text>边缘表现</Typography.Text>
        <Radio.Group aria-label="边缘表现" defaultValue="柔和" options={['柔和', '清晰']} /></Space>
    </Drawer></>
}

function ModalDemo() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('晨雾')
  const [draft, setDraft] = useState(name)
  return <><Button onClick={() => { setDraft(name); setOpen(true) }}>编辑「{name}」</Button>
    <Modal open={open} onCancel={() => setOpen(false)} title="编辑材质名称" okText="保存" cancelText="取消"
      okButtonProps={{ disabled: !draft.trim() }} onOk={() => { setName(draft.trim()); setOpen(false) }}>
      <label htmlFor="gallery-edit-name">名称</label>
      <Input id="gallery-edit-name" maxLength={20} value={draft} onChange={event => setDraft(event.target.value)} />
    </Modal></>
}

function MessageDemo({ notification = false }: { notification?: boolean }) {
  const api = App.useApp()
  return <Button onClick={() => notification
    ? api.notification.success({ message: '导出完成', description: '你的材质样本已经准备好。', placement: 'topRight' })
    : api.message.success('材质已保存')}>{notification ? '显示通知' : '显示消息'}</Button>
}

function PopconfirmDemo() {
  const [removed, setRemoved] = useState(false)
  if (removed) return <Button onClick={() => setRemoved(false)}>恢复样本</Button>
  return <Popconfirm title="移除这个样本？" description="可以在此恢复。" okText="移除" cancelText="取消" onConfirm={() => setRemoved(true)}>
    <Button danger>移除样本</Button>
  </Popconfirm>
}

function ProgressDemo() {
  const [percent, setPercent] = useState(68)
  return <div className="field-stack" style={fullWidth}><Progress percent={percent} size="small" />
    <Button size="small" onClick={() => setPercent(percent === 100 ? 0 : Math.min(100, percent + 16))}>{percent === 100 ? '重新开始' : '推进进度'}</Button></div>
}

function LoadingDemo({ skeleton = false }: { skeleton?: boolean }) {
  const [loading, setLoading] = useState(skeleton)
  const preview = <Typography.Text>柔和磨砂 · 材质预览</Typography.Text>
  return <div className="field-stack" style={fullWidth}>
    {skeleton ? <Skeleton loading={loading} title={false} paragraph={{ rows: 2 }}>{preview}</Skeleton>
      : <Spin spinning={loading}>{preview}</Spin>}
    <Button size="small" onClick={() => setLoading(!loading)}>{loading ? '显示内容' : '显示加载'}</Button>
  </div>
}

function AffixDemo() {
  const viewport = useRef<HTMLDivElement>(null)
  return <div ref={viewport} tabIndex={0} aria-label="滚动检查固钉效果" style={{ width: '100%', height: 82, overflowY: 'auto', padding: 4 }}>
    <Affix target={() => viewport.current} offsetTop={0}><Tag color="blue">当前材质</Tag></Affix>
    {['底色与明暗', '边缘与高光', '折射与深度', '组合完成'].map(line => <div key={line} style={{ paddingBlock: 5 }}>{line}</div>)}
  </div>
}

type CatalogItem = {
  key: string
  name: string
  category: string
  description: string
  featured: boolean
  render: () => ReactNode
}

function item(key: string, name: string, category: string, description: string, render: () => ReactNode, featured = false): CatalogItem {
  return { key, name, category, description, render, featured }
}

export const catalog: CatalogItem[] = [
  item('Button', '按钮', 'general', '切换收藏状态，或重置当前选择。', () => <ButtonDemo />, true),
  item('FloatButton', '悬浮按钮', 'general', '通过圆形快捷入口添加色样。', () => <FloatButtonDemo />),
  item('Icon', '图标', 'general', '同一笔画风格的轮廓图标。', () => <Space size="large" style={{ fontSize: 21 }}>
    <SearchOutlined aria-label="搜索" /><HeartOutlined aria-label="收藏" /><CopyOutlined aria-label="复制" /><SettingOutlined aria-label="设置" />
  </Space>),
  item('Typography', '排版', 'general', '使用编辑按钮修改这段文字。', () => <TypographyDemo />),
  item('Divider', '分割线', 'layout', '用带标题的线条划分内容。', () => <Divider orientation="left" plain>材质参数</Divider>),
  item('Flex', '弹性布局', 'layout', '排列一组样本并在窄屏自动换行。', () => <Flex gap={7} align="center" wrap>
    {tones.map(tone => <LayoutBlock key={tone}>{tone}</LayoutBlock>)}</Flex>),
  item('Grid', '栅格', 'layout', '在同一行展示两种列宽。', () => <Row gutter={6} style={fullWidth}>
    <Col span={16}><LayoutBlock>16</LayoutBlock></Col><Col span={8}><LayoutBlock color="#e3ddd6">8</LayoutBlock></Col></Row>),
  item('Layout', '布局容器', 'layout', '内容区与侧栏共用同一布局。', () => <Layout style={{ ...fullWidth, borderRadius: 8, overflow: 'hidden' }}>
    <Layout.Sider width="32%" style={{ background: '#d4e1ef', padding: 8, color: '#233b50' }}>侧栏</Layout.Sider>
    <Layout.Content style={{ background: '#e4ece8', padding: 8, color: '#2d493c' }}>内容</Layout.Content></Layout>),
  item('Space', '间距', 'layout', '用一致的间距组织同级标签。', () => <Space size={8} wrap>{tones.map(tone => <Tag key={tone} style={{ margin: 0 }}>{tone}</Tag>)}</Space>),
  item('Splitter', '分隔面板', 'layout', '拖动中央分隔条调整两侧宽度。', () => <Splitter style={{ ...fullWidth, height: 64 }}>
    <Splitter.Panel min="20%"><LayoutBlock>预览</LayoutBlock></Splitter.Panel>
    <Splitter.Panel min="20%"><LayoutBlock color="#dce9e3">参数</LayoutBlock></Splitter.Panel></Splitter>),
  item('Anchor', '锚点', 'navigation', '在示例内部定位材质章节。', () => <AnchorDemo />),
  item('Breadcrumb', '面包屑', 'navigation', '点击上级路径返回对应层级。', () => <BreadcrumbDemo />),
  item('Dropdown', '下拉菜单', 'navigation', '在菜单中切换色系。', () => <DropdownDemo />, true),
  item('Menu', '导航菜单', 'navigation', '在不同资源视图之间切换。', () => <Menu style={fullWidth} mode="inline" defaultSelectedKeys={['samples']}
    items={[{ key: 'samples', icon: <EyeOutlined />, label: '全部样本' }, { key: 'saved', icon: <HeartOutlined />, label: '我的收藏' }]} />),
  item('Pagination', '分页', 'navigation', '切换页码查看样本分页。', () => <Pagination size="small" total={40} defaultPageSize={10} showSizeChanger={false} showLessItems />),
  item('Steps', '步骤条', 'navigation', '点选步骤调整当前进度。', () => <StepsDemo />),
  item('Tabs', '标签页', 'navigation', '切换材质档案的不同内容。', () => <Tabs size="small" style={fullWidth}
    items={[{ key: 'look', label: '外观', children: '半透明的磨砂表面' }, { key: 'spec', label: '参数', children: '折射率 1.52' }]} />),
  item('AutoComplete', '自动完成', 'entry', '按已输入的文字筛选颜色。', () => <AutoCompleteDemo />),
  item('Cascader', '级联选择', 'entry', '按材料与表面逐级选择。', () => <Cascader options={treeData} style={fullWidth} placeholder="选择材质分类" aria-label="选择材质分类" />),
  item('Checkbox', '复选框', 'entry', '自由组合需要显示的图层。', () => <Checkbox.Group aria-label="显示图层" options={layers} defaultValue={['底色', '高光']} />),
  item('ColorPicker', '颜色选择器', 'entry', '打开色盘后调整样本颜色。', () => <ColorPickerDemo />),
  item('DatePicker', '日期选择器', 'entry', '从日历中选择归档日期。', () => <DatePicker style={fullWidth} placeholder="选择归档日期" aria-label="归档日期" />),
  item('Form', '表单', 'entry', '提交前检查材质名称是否为空。', () => <FormDemo />),
  item('Input', '输入框', 'entry', '输入文字后可一键清空。', () => <SearchInputDemo />, true),
  item('InputNumber', '数字输入框', 'entry', '以 0.1 为步长调节折射系数。', () => <InputNumber style={fullWidth} aria-label="折射系数" min={1} max={3} step={0.1} defaultValue={1.5} />),
  item('Mentions', '提及', 'entry', '输入 @ 选择一位协作者。', () => <Mentions style={fullWidth} aria-label="提及协作者" placeholder="@ 协作者"
    options={['林舟', '阿青'].map(value => ({ value, label: value }))} />),
  item('Radio', '单选框', 'entry', '一次选择一种表面处理。', () => <Radio.Group aria-label="表面处理" defaultValue="磨砂"
    options={['透明', '磨砂', '纹理']} />),
  item('Rate', '评分', 'entry', '为材质效果评分，支持半星。', () => <Rate aria-label="材质评分" allowHalf defaultValue={3.5} />),
  item('Select', '选择器', 'entry', '展开列表选择色彩方案。', () => <Select aria-label="色彩方案" style={fullWidth} options={toneOptions} defaultValue={tones[0]} />, true),
  item('Slider', '滑动条', 'entry', '拖动滑块或用方向键微调透明度。', () => <SliderDemo />),
  item('Switch', '开关', 'entry', '切换开关，查看示例状态的即时反馈。', () => <SwitchDemo />),
  item('TimePicker', '时间选择器', 'entry', '通过时间面板选择预览时间。', () => <TimePicker aria-label="预览时间" style={fullWidth} format="HH:mm" placeholder="选择时间" />),
  item('Transfer', '穿梭框', 'entry', '勾选图层后在两个列表间移动。', () => <TransferDemo />),
  item('TreeSelect', '树选择', 'entry', '按树形结构查找材质。', () => <TreeSelect aria-label="选择材质" placeholder="选择材质" treeData={treeData} treeDefaultExpandAll style={fullWidth} allowClear />),
  item('Upload', '上传', 'entry', '选择图片后在本地预览缩略图。', () => <UploadDemo />),
  item('Avatar', '头像', 'display', '以叠放头像展示项目协作者。', () => <Avatar.Group size={38}>
    {['林', '周', '乔'].map((name, index) => <Avatar key={name} style={{ background: swatches[index], color: '#fff' }}>{name}</Avatar>)}</Avatar.Group>),
  item('Badge', '徽标', 'display', '通过数量标记查看未读状态。', () => <BadgeDemo />),
  item('Calendar', '日历', 'display', '浏览月份并选择某个日期。', () => <Calendar fullscreen={false} style={fullWidth} />),
  item('Card', '卡片', 'display', '将名称、分类与材质属性放在一起。', () => <Card size="small" title="雾面玻璃" extra={<Tag>样本</Tag>} style={fullWidth}>透光率 72%</Card>, true),
  item('Carousel', '走马灯', 'display', '逐张浏览三种色彩样本。', () => <CarouselDemo />),
  item('Collapse', '折叠面板', 'display', '展开条目查看对应材质参数。', () => <Collapse style={fullWidth} size="small" items={[
    { key: 'light', label: '透光表现', children: '漫射光，弱反射。' }, { key: 'curve', label: '边缘曲率', children: '半径 12 毫米。' },
  ]} />),
  item('Descriptions', '描述列表', 'display', '以键值对展示材质属性。', () => <Descriptions size="small" column={1} items={[
    { key: 'material', label: '材质', children: '磨砂玻璃' }, { key: 'thick', label: '厚度', children: '3.2 mm' },
  ]} />),
  item('Empty', '空状态', 'display', '在内容为空时说明当前状态。', () => <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无收藏的色板" />),
  item('Image', '图片', 'display', '点击图像预览工作室标识。', () => <Image src="/favicon.svg" width={66} height={66} alt="Vitra 工作室标识" />),
  item('List', '列表', 'display', '显示色板中的色样和顺序。', () => <List size="small" style={fullWidth} dataSource={tones} renderItem={(tone, index) =>
    <List.Item><Space><Badge color={swatches[index]} /><span>{tone}</span></Space><Typography.Text type="secondary">0{index + 1}</Typography.Text></List.Item>} />),
  item('Popover', '气泡卡片', 'display', '打开浮层查看样本细节。', () => <Popover trigger="click" title="雾蓝" content="色温偏冷，适合柔和背景。"><Button>查看色样</Button></Popover>),
  item('QRCode', '二维码', 'display', '扫描二维码读取色样参数。', () => <QRCode value="Vitra | Frosted Glass | Opacity 65%" size={96} bordered={false} />),
  item('Segmented', '分段控制器', 'display', '在三种表面之间单选切换。', () => <Segmented aria-label="预览表面" options={['磨砂', '透明', '纹理']} />, true),
  item('Statistic', '统计数值', 'display', '用明确的单位展示透光率。', () => <Statistic title="可见光透过率" value={72.8} suffix="%" precision={1} />),
  item('Table', '表格', 'display', '点击透光率表头可排序。', () => <Table size="small" pagination={false} style={fullWidth}
    dataSource={[{ key: 'a', name: '磨砂', light: 72 }, { key: 'b', name: '透明', light: 91 }, { key: 'c', name: '纹理', light: 64 }]}
    columns={[{ title: '材质', dataIndex: 'name' }, { title: '透光率', dataIndex: 'light', sorter: (a, b) => a.light - b.light, render: (value: number) => value + '%' }]} />, true),
  item('Tag', '标签', 'display', '点击色系标签组合筛选条件。', () => <TagDemo />),
  item('Timeline', '时间轴', 'display', '按顺序呈现材质加工记录。', () => <Timeline style={{ paddingTop: 8 }}
    items={[{ color: 'green', children: '样本已归档' }, { color: 'blue', children: '已完成折射测试' }]} />),
  item('Tooltip', '文字提示', 'display', '悬停或聚焦图标查看操作提示。', () => <TooltipFavorite />),
  item('Tour', '漫游式引导', 'display', '在目标控件旁展示操作指引。', () => <TourDemo />),
  item('Tree', '树形控件', 'display', '展开层级，勾选需要的材质。', () => <Tree checkable defaultExpandAll treeData={treeData} />),
  item('Alert', '警告提示', 'feedback', '展示可关闭、可重新显示的提示。', () => <AlertDemo />),
  item('Drawer', '抽屉', 'feedback', '在侧边面板调整材质设置。', () => <DrawerDemo />),
  item('Message', '全局提示', 'feedback', '通过短暂消息反馈操作结果。', () => <MessageDemo />),
  item('Modal', '对话框', 'feedback', '在对话框中编辑并保存名称。', () => <ModalDemo />, true),
  item('Notification', '通知提醒', 'feedback', '在屏幕角落显示导出结果。', () => <MessageDemo notification />),
  item('Popconfirm', '气泡确认框', 'feedback', '确认移除样本，随后可以恢复。', () => <PopconfirmDemo />),
  item('Progress', '进度条', 'feedback', '逐步推进并查看当前百分比。', () => <ProgressDemo />),
  item('Result', '结果', 'feedback', '显示完成状态和归档结果。', () => <Result status="success" title="归档成功" subTitle="色板已加入材质库。" />),
  item('Skeleton', '骨架屏', 'feedback', '切换预览内容与加载占位。', () => <LoadingDemo skeleton />),
  item('Spin', '加载中', 'feedback', '为预览内容切换加载状态。', () => <LoadingDemo />),
  item('Watermark', '水印', 'feedback', '在样本内容上叠加工作室水印。', () => <Watermark content="VITRA" font={{ fontSize: 12 }} gap={[18, 14]}>
    <div style={{ minWidth: 125, minHeight: 76, padding: 10 }}>材质档案</div></Watermark>),
  item('Affix', '固钉', 'other', '滚动样例内容，标签保持在顶部。', () => <AffixDemo />),
]

function TooltipFavorite() {
  const [saved, setSaved] = useState(false)
  return <Tooltip title={saved ? '取消收藏' : '收藏此材质'} trigger={['hover', 'focus']}>
    <Button aria-label={saved ? '取消收藏' : '收藏此材质'} aria-pressed={saved} icon={saved ? <CheckOutlined /> : <HeartOutlined />}
      onClick={() => setSaved(!saved)} /></Tooltip>
}

function AlertDemo() {
  const [visible, setVisible] = useState(true)
  if (!visible) return <Button onClick={() => setVisible(true)}>重新显示</Button>
  return <Alert style={fullWidth} showIcon closable type="info" message="预览使用本地色板。" onClose={() => setVisible(false)} />
}

export function filterCatalog(category: string, query: string) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return catalog.filter(component => {
    if (category === 'featured' && !component.featured) return false
    if (category !== 'all' && category !== 'featured' && category !== component.category) return false
    const categoryName = categories.find(group => group.key === component.category)?.label ?? ''
    const searchable = [component.key, component.name, component.description, component.category, categoryName].join(' ').toLowerCase()
    return terms.every(term => searchable.includes(term))
  })
}

const landscapeStages = new Set([
  'Button', 'FloatButton', 'Dropdown', 'AutoComplete', 'Cascader', 'ColorPicker',
  'DatePicker', 'Input', 'InputNumber', 'Mentions', 'Select', 'TimePicker',
  'TreeSelect', 'Upload', 'Avatar', 'Popover', 'Segmented', 'Tooltip',
])
const paperStages = new Set([
  'Typography', 'Anchor', 'Breadcrumb', 'Menu', 'Steps', 'Tabs', 'Form', 'Transfer',
  'Calendar', 'Collapse', 'Descriptions', 'Empty', 'List', 'QRCode', 'Statistic',
  'Table', 'Timeline', 'Tree', 'Alert', 'Result', 'Skeleton', 'Spin', 'Watermark', 'Affix',
])

function stageClass(key: string) {
  if (landscapeStages.has(key)) return 'scene-landscape'
  if (paperStages.has(key)) return 'scene-paper'
  return 'scene-gradient'
}

export function ComponentGallery({ category, query }: { category: string; query: string }) {
  const matches = filterCatalog(category, query)
  if (matches.length === 0) return <Empty className="gallery-empty" description="没有找到匹配的组件" image={Empty.PRESENTED_IMAGE_SIMPLE} />
  return <div className="component-grid" role="region" aria-label={'显示 ' + matches.length + ' 项，共 ' + catalog.length + ' 个可视组件'}>
    {matches.map(component => <article key={component.key} className="component-card" data-component={component.key}>
      <div className="component-card-header"><h3>{component.key}</h3><span>{component.name}</span></div>
      <div className={'component-demo ' + stageClass(component.key)}>{component.render()}</div>
      <p className="component-description">{component.description}</p>
    </article>)}
  </div>
}
