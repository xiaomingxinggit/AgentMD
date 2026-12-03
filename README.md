# AgentMD · 个人 AI 技能与工作流库

集中维护个人使用的 AI 协作约定、技能、工作流和示例，按实际需求持续扩充。能力可以覆盖开发、设计、图解、文档、研究、数据处理和日常自动化；具体可用能力以仓库中已收录的内容为准。

## 如何组织

| 层级 | 位置 | 职责 |
| --- | --- | --- |
| 通用协作约定 | [AGENTS.md](AGENTS.md) | 回答偏好、工作原则与按需调用入口 |
| Skill | [.agents/skills/](.agents/skills/) | 解决某一类任务的能力；入口为 `SKILL.md`，详细参考、脚本和素材随技能保存 |
| Workflow | [workflows/](workflows/README.md) | 编排一项完整任务的步骤、输入输出与验收，可按步骤调用多个技能 |
| 示例与验证材料 | [示例说明](docs/examples/liquid-glass.md)、对应代码与素材 | 展示或验证具体技能的效果，运行要求由该示例定义 |

日常使用先匹配任务，再读取所需入口及参考资料。普通回复遵循简明中文和 Markdown 表格偏好；专业规则仅作用于对应任务。将能力用于其他已有项目时，优先遵循目标项目的 `AGENTS.md`。

## 已收录技能

| 能力 | 技能入口 | 用途 |
| --- | --- | --- |
| 通用交付 | [project-delivery](.agents/skills/project-delivery/SKILL.md) | 简洁中文、表格、方案比较与变更说明 |
| 项目与技能维护 | [project-setup](.agents/skills/project-setup/SKILL.md) | Git 仓库边界、缺失技能恢复与来源记录 |
| 编码 | [karpathy-guidelines](.agents/skills/karpathy-guidelines/SKILL.md) | 编写、审查和重构代码时保持改动清晰、精简、可验证 |
| 图解 | [diagram-design](.agents/skills/diagram-design/SKILL.md) | 架构图、流程图、关系图等独立图解与格式导出 |
| 界面开发 | [project-ui](.agents/skills/project-ui/SKILL.md) | 按油猴、Web、桌面任务路由技术实现与界面验收 |
| 界面规划与审查 | [apple-hig-review](.agents/skills/apple-hig-review/SKILL.md) | 布局、线框原型、可访问性与 HIG 验收 |
| 交互与动效 | [apple-design](.agents/skills/apple-design/SKILL.md) | 手势、弹簧动画、操作反馈与过渡 |
| 视觉材质 | [apple-liquid-glass](.agents/skills/apple-liquid-glass/SKILL.md) | Liquid Glass 材质、折射、高光与可读性回退 |

各技能保持独立；界面任务通过 `project-ui` 组合所需设计能力。外部技能的固定版本、许可和本地适配见[技能来源与恢复方法](.agents/skills/project-setup/references/skill-sources.md)。

## 工作流与扩展

[工作流索引](workflows/README.md)用于收录需要重复执行的完整流程，目前尚未登记具体工作流。新增一项能力时，根据实际用途选择位置：可复用的专业方法放进 skill，多步骤任务的组合放进 workflow，详细资料留在对应目录并按需读取。

## 现有示例

[Liquid Glass 原生组件实验室](docs/examples/liquid-glass.md)用于验证界面与材质技能，包含运行命令、交互说明和素材来源。其 React、TypeScript、npm 运行要求适用于该示例。
