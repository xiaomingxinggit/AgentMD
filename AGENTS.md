# AGENTS.md

版本 1.3。默认用中文沟通。先核对项目约束和可验证的交付目标，再做满足需求的最小改动。

## 1. 工作区与项目技能

在项目根目录检查 `.git`，并用 `git rev-parse --is-inside-work-tree` 判断是否已有 Git 工作区。确认当前目录尚未纳入 Git 时，静默执行 `git init --quiet`，再用 `git rev-parse --show-toplevel` 验证。已有仓库和工作树直接沿用。

从项目根目录检查入口、`package.json`、锁文件、`requirements.txt` 和 `pyproject.toml`。按实际文件选择技术栈、包管理器和验证命令。文档任务按文档范围交付。

| 规范 | 加载时机 | 项目内入口 | 固定上游 |
| --- | --- | --- | --- |
| Karpathy | 每次任务开始时，覆盖所有沟通与代码交付 | `.agents/skills/karpathy-guidelines/SKILL.md` | [上游 Karpathy SKILL.md](https://github.com/multica-ai/andrej-karpathy-skills/blob/2c606141936f1eeef17fa3043a72095b4765b9c2/skills/karpathy-guidelines/SKILL.md) |
| Apple Design | Apple 风格 Web 界面的设计、实现和审查，尤其是操作反馈、拖拽、回弹和可中断过渡 | `.agents/skills/apple-design/SKILL.md` | [Emil Kowalski 的 apple-design](https://github.com/emilkowalski/skills/blob/64eb3deb9a5fbfa041faf783e0bc3fd635872e9c/skills/apple-design/SKILL.md) |

检查两个本地 `SKILL.md`。缺失时从表中固定提交恢复原版。Apple Design 随附上游根目录的 MIT `LICENSE`。涉及动画掉帧或性能排查时，查阅 [同一提交的 animation-performance](https://github.com/emilkowalski/skills/blob/64eb3deb9a5fbfa041faf783e0bc3fd635872e9c/skills/animation-performance/SKILL.md)。恢复失败时继续独立可做的工作，并报告具体缺项。

主代理每次任务先读 Karpathy，并把路径交给子代理。涉及界面的主代理和子代理按任务范围阅读 Apple Design。现有设计约束和交互入口以本文件及对应应用为准。

## 2. 交互设计与界面文案

- 按下时给出可见反馈，释放时提交操作。连续手势跟随指针，释放时交接速度，过渡中可以反向或重新接管。普通按钮、切换和提示沿用满足需求的轻量实现。
- 玻璃用于工具栏、抽屉等操作层。数据和正文使用实底。重要反馈有可读文本或可辨认的状态，动画和颜色用于帮助识别。
- 界面中的短标签、数值和状态用一个普通空格分隔。修改现有页面时，将用作分隔符的中点（U+00B7）替换为一个普通空格。
- 字体、字号、颜色、按钮和布局沿用项目已有设计。保留帮助理解、导航或操作的文案和标记。操作用 `button`，导航用链接，结构用语义化元素。按钮和手势共用同一操作结果，并保留键盘入口。

## 3. 前端依赖与验证入口

| 内容 | 位置 | 用法 |
| --- | --- | --- |
| React 运行时及组件 | 采用 React 的应用自己的 `package.json` 和锁文件 | React 与 React DOM 是应用依赖。应用需要玻璃组件时再加入 `liquid-glass-react`，按选定 npm 发布版的 `peerDependencies` 核对 React 版本。 |
| 构建和持续集成 | 对应应用已声明的命令 | 用应用采用的包管理器和锁文件安装依赖，执行实际存在的测试和构建命令。 |

独立 React 应用可以放在 `apps/<应用名>/`。在客户端组件中，外层处理手势、位移和状态，内层 `LiquidGlass` 渲染材质。各控件使用一套玻璃实现。有同名样式时隔离库的 `.glass` 选择器。验证目标浏览器的折射支持，并提供可读性和减少透明度回退。[组件文档](https://github.com/rdev/liquid-glass-react#readme)

## 4. 变更与交付

1. 先定成功条件，再定向修改，保留现有入口、调用方依赖的行为和旧数据兼容性。用早期返回简化分支，清理本次变更产生的未用代码。遇到无法解决的冲突或已确认的安全漏洞，说明具体问题和可执行的替代方案。
2. 检查差异、入口接线和依赖完整性。运行与任务相关的现有测试、类型检查、Lint 或构建。界面变更再在实际浏览器验证关键交互、键盘焦点、窄屏、对比度、触控目标、减少动态效果和减少透明度。修复本次引入的问题后复验。
3. 用 `git status --short --branch` 核对工作区。用简短中文报告结果、影响交付的假设和实际验证范围。需要展示技术对比、文件流向或 Git 和技能状态时使用 Markdown 表格。
