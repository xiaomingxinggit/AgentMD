# PersonalAI 项目指南

先遵循目标项目当前目录适用的 `AGENTS.md` 或 `AGENTS.override.md`。本指南为个人工作流补充，按任务加载技能。

开始开发时先读此处的 [using-superpowers](skills/superpowers/using-superpowers/SKILL.md)，再按 [开发流程](../workflows/development.md) 选择步骤。上游技能中出现 `superpowers:<名称>` 时，打开本目录 `skills/superpowers/<名称>/SKILL.md`。仓库内的副本是本项目使用的版本。

| 任务 | 入口 |
| --- | --- |
| 规划、实现、调试、审查与交付 | [开发工作流](../workflows/development.md) |
| 布局、原型、UI 实现和验收 | [project-ui](skills/project-ui/SKILL.md) |
| Web 或桌面运行方案 | [Web 与 Electron 约定](skills/project-ui/references/web-desktop.md) |

项目采用 Liquid Glass 时，从 `project-ui` 进入材质规则。导航、工具栏和浮层可以使用玻璃，正文、列表和表单使用清晰的内容表面。交付时在目标入口检查键盘操作、焦点和项目支持的可读性模式。
