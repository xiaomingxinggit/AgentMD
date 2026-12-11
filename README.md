# PersonalAI

这是一份按项目启用的个人 AI 脚手架。下载或克隆本仓库即可获得固定版本的 Superpowers、UI 技能和 Web／Desktop 源码模板。

## 从这里创建新项目

运行环境为 Node.js 22.12 或更高版本及 npm。在 PersonalAI 根目录执行以下命令。`new` 接受空目录或尚未创建的目录。

```powershell
node .\scripts\setup.mjs new 'D:\code\ExampleApp'
Set-Location 'D:\code\ExampleApp'
npm ci
npm run dev:web
```

在新项目根目录打开 Codex，即可从项目自己的 `AGENTS.md` 使用工作流。应用以 [electron-vite-react 模板](templates/electron-vite-react/) 为基础，Web 和桌面共享同一套 React + TypeScript 界面。

| 命令 | 用途 |
| --- | --- |
| `npm run dev:web` | 启动浏览器版开发服务 |
| `npm run build:web` | 构建可静态部署的 Web 产物 |
| `npm run dev:desktop` | 打开 Electron 开发窗口 |
| `npm run build:desktop` | 构建并打包当前目标系统的桌面应用 |
| `npm run typecheck` | 检查 TypeScript |

## 接入已有项目

```powershell
node .\scripts\setup.mjs import 'D:\code\ExistingApp'
```

`import` 接入项目级技能和工作流。已有 `AGENTS.md` 或 `AGENTS.override.md` 时，保留原有内容并补充一条 PersonalAI 入口。项目自己的技术栈、约定和验收方式优先。导入可以重复运行。遇到同路径但内容不同的文件时，脚本会列出冲突并停止。

## 工作流与技术约定

- [PersonalAI 项目指南](.agents/PERSONALAI.md) 是项目级入口。
- [开发工作流](workflows/development.md) 使用 Superpowers `v7.0.2` 组织需求、计划、实施、调试、评审和验证。
- [project-ui](.agents/skills/project-ui/SKILL.md) 组合 Apple HIG、交互动效和材质技能。Liquid Glass 由项目按需选用。
- [Web 与 Electron 约定](.agents/skills/project-ui/references/web-desktop.md) 描述双端入口、系统能力边界和验收。服务端 API、鉴权与数据库由具体项目选型。
