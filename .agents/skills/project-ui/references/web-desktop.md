# Web 与 Electron

新建 Web 或 Desktop 项目时，PersonalAI 提供基于 [electron-vite/electron-vite-react](https://github.com/electron-vite/electron-vite-react) 的模板。两端共享 [React、TypeScript 和 HTML/CSS 渲染层](react.md)，按目标平台分别运行和构建。已有项目优先遵循其 `AGENTS.md` 和现有技术栈。

| 交付目标 | 模板入口和验证 |
| --- | --- |
| Web | `npm run dev:web` 在浏览器中运行，`npm run build:web` 生成 Web 产物。实际预览构建后的页面，检查资源路径和约定视口。 |
| Desktop | `npm run dev:desktop` 启动 Electron，`npm run build:desktop` 构建桌面产物。使用目标系统上的应用窗口及打包产物验证文件、窗口、菜单和快捷键等实际功能。 |

渲染层使用浏览器可用的 API 和组件。桌面系统能力放在 Electron 主进程，经 preload 向渲染层暴露范围明确的接口。具有桌面调用的共享组件应在浏览器中提供合适的替代行为。项目需要服务端 API、鉴权或数据库时，按项目需求单独选型和验证。
