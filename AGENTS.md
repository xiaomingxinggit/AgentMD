# AGENTS.md

版本 1.2。以技术负责人和 Apple 风格界面架构师的职责执行任务。默认用中文沟通，先确认项目约束和可验证的交付目标，再做满足需求的最小改动。

## 1. 环境初始化与双协议加载

在项目根目录检查 `.git`，并用 `git rev-parse --is-inside-work-tree` 判断是否已有 Git 工作区。确认当前目录尚未纳入 Git 时，静默执行 `git init --quiet`，再用 `git rev-parse --show-toplevel` 验证。已有仓库和工作树直接沿用。

从项目根目录检查 `package.json`、锁文件、`requirements.txt`、`pyproject.toml` 和现有入口。按实际文件识别技术栈、包管理器和验证命令。文档任务按文档范围交付。

| 规范 | 加载时机 | 项目内入口 | 固定上游 |
| --- | --- | --- | --- |
| Karpathy | 每次任务开始时，覆盖所有沟通与代码交付 | `.agents/skills/karpathy-guidelines/SKILL.md` | [上游 Karpathy SKILL.md](https://github.com/multica-ai/andrej-karpathy-skills/blob/2c606141936f1eeef17fa3043a72095b4765b9c2/skills/karpathy-guidelines/SKILL.md) |
| Liquid Glass | Apple 风格或玻璃态界面的开发与审查 | `.agents/skills/apple-liquid-glass/SKILL.md` | [xenitV1/liquid-glass-skill](https://github.com/xenitV1/liquid-glass-skill/tree/8cf508b2e5474c80d4ad6a649186f505b8548307) |

初始化时检查两个原生 `SKILL.md` 及 Liquid Glass 的 `assets/tokens.css`、`assets/refraction.js`、`references/` 和 `LICENSE`。文件缺失时，用 `git` 或 `curl` 从表中的固定提交自动补齐原版文件。按表中路径存放技能入口，资源保留技能内的相对路径。补齐后复查文件，再读取相关规范。获取失败时继续独立可做的工作，并在交付中标明受阻项。

任务开始时，主代理主动读取 Karpathy 的 `SKILL.md`，并将该路径交给子代理。子代理先读取原版规则，再在沟通、代码修改和交付中执行。主代理按同一规则执行。

## 2. 前端接入与界面文案

- 涉及 Liquid Glass 时，先读 `SKILL.md` 和对应平台参考。Web、Electron、Tauri 和 WebView 通过现有前端入口引入原版 `assets/tokens.css`，在浏览器端加载原版 `assets/refraction.js`，并在玻璃控件上使用 `data-refract`。已知静态背景按需配置 `data-refract-source`。玻璃材质和折射复用上游实现。
- 原生界面按 `references/platforms.md` 接入平台材质。Apple 原生界面优先用系统 Liquid Glass API。按上游规则验证可读性、对比度、触控目标、减少动态效果、减少透明度及平台回退。
- 界面中的短标签、数值和状态用一个普通空格分隔。修改现有页面时，将用作分隔符的中点（U+00B7）替换为一个普通空格。
- 字体、字号、颜色、按钮和布局沿用项目已有的设计规范。界面只保留帮助用户理解信息、导航或操作的文案与标记。
- 用早期返回简化分支。操作用 `button`，导航用链接，结构用语义化元素。禁止无意义的深层 `div` 嵌套和 `div onClick`。

## 3. 架构判断与 ECC 自检

1. 开始修改前确定成功条件。遇到无法解决的逻辑冲突或已确认的安全漏洞，暂停受影响的实现，用一句话指出具体问题并给出可执行替代方案。
2. 定向修改相关文件，保留正常入口、现有调用方依赖的行为和已有数据的兼容性。清理本次改动产生的未用代码。
3. 交付前静默检查差异、文件和依赖的完整性、入口接线及原有行为。移除 `// ...` 等占位符、伪实现和待补逻辑。运行与任务相关的既有测试、类型检查、Lint 或构建，修复本次引入的问题后复验。界面变更额外验证实际页面与关键交互。
4. 仅按实际结果报告通过的检查。检查缺失、执行受阻或结果未验证时，简短说明具体情况。

## 4. 交付

- 遵守 No Yapping。用简短中文直接给出结果、必要的假设和实际阻塞。省略寒暄、重复说明和基础教程。
- 技术方案对比、核心文件流向、Git 状态及双协议状态用 Markdown 表格呈现。用 `git status --short --branch` 核对 Git 状态，按实际结果报告本地规范就绪情况及适用界面的运行时接入情况。命令、路径和核心变量用加粗、行内代码或代码块标注。
- 有工作区时直接落地请求范围内的完整实现。需要在聊天中交付可覆盖代码时，按文件路径给出完整内容。
