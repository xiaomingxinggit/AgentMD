# 开发工作流

已有项目遵循其目录规则、技术栈与验证方式。根据任务规模选择步骤。

| 阶段 | 技能与产物 |
| --- | --- |
| 明确需求 | 新功能或较大改动用 [brainstorming](../.agents/skills/superpowers/brainstorming/SKILL.md) 明确目标、边界和验收条件。涉及界面时同时通过 [project-ui](../.agents/skills/project-ui/SKILL.md) 规划布局与交互。 |
| 规划与实施 | 用 [writing-plans](../.agents/skills/superpowers/writing-plans/SKILL.md) 编排步骤，再用 [executing-plans](../.agents/skills/superpowers/executing-plans/SKILL.md) 推进。任务适合拆分且当前环境支持并行时，可使用 [subagent-driven-development](../.agents/skills/superpowers/subagent-driven-development/SKILL.md)。 |
| 排查与测试 | 缺陷先用 [systematic-debugging](../.agents/skills/superpowers/systematic-debugging/SKILL.md) 确认根因。按项目测试约定应用 [test-driven-development](../.agents/skills/superpowers/test-driven-development/SKILL.md)。 |
| 评审 | 按影响范围使用 [requesting-code-review](../.agents/skills/superpowers/requesting-code-review/SKILL.md) 和 [receiving-code-review](../.agents/skills/superpowers/receiving-code-review/SKILL.md)。UI 变更按 [界面验收](../.agents/skills/project-ui/references/acceptance.md) 检查。 |
| 交付 | 用 [verification-before-completion](../.agents/skills/superpowers/verification-before-completion/SKILL.md) 运行实际入口或项目检查，报告已经验证的结果。Web 和桌面分别验证浏览器和 Electron 入口。 |

简明改动可以在对话中确定目标与验证方式。分支、工作树、计划文档和提交遵循项目约定与任务授权。
