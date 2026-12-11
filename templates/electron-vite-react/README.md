# Web / Desktop 应用模板

运行环境为 Node.js 22.12 或更高版本及 npm。在应用目录执行 `npm ci`，再按交付目标运行命令。

| 目标 | 开发 | 构建 |
| --- | --- | --- |
| 浏览器 | `npm run dev:web` | `npm run build:web`，输出到 `dist/web` |
| 桌面 | `npm run dev:desktop` | `npm run build:desktop`，安装包输出到 `release` |

`npm run dev` 和 `npm run build` 是 Web 命令的别名。`npm run preview:web` 可在本地预览构建后的 Web 页面。`npm run typecheck` 检查两端 TypeScript 代码。

- `src/` 由浏览器和桌面窗口共用。启动页面会显示当前运行目标，在 Electron 下还会显示平台和版本。
- `electron/main/` 管理桌面窗口，`electron/preload/` 通过隔离桥接提供只读桌面信息。业务组件可以根据 `window.desktopRuntime` 是否存在选择平台实现。
- Windows 的默认产物为未签名 NSIS 安装包。分发自己的应用前，在 `package.json` 和 `electron-builder.json` 中修改项目名、产品名和应用 ID。

源自 [electron-vite/electron-vite-react](https://github.com/electron-vite/electron-vite-react/tree/18d31d5dcfe6637aa1dd6699babcab1849c83f98)，采用 MIT 许可。此版本拆分了两端的 Vite 配置与构建入口，使用 npm 锁文件，并将预加载接口限制为运行环境信息。原始版权条款见 [LICENSE](LICENSE)。
