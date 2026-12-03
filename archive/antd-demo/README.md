# Ant Design 演示归档

这里保存旧版桌面实验室的 67 个组件示例、分类搜索、主题调校和玻璃材质接入。它是原项目的源码快照，复用项目根目录的 React、TypeScript、Vite、`src/vendor/` 折射引擎和 `public/` 素材。当前首页与构建均使用原生版。

## 手动恢复旧版入口

1. 将本目录中的 `antd.html` 和 `src/` 内各文件按相对路径复制回项目根目录，保留根目录已有的 `src/main.tsx`、`src/native/` 和 `src/vendor/`。
2. 在项目根目录恢复旧版专用依赖并锁定原版本。

   ```powershell
   npm install --save-exact antd@5.29.3 "@ant-design/icons@6.3.4" "@ant-design/v5-patch-for-react-19@1.0.3" liquid-glass-react@1.1.1
   ```

3. 在 `vite.config.ts` 将 `optimizeDeps.entries` 和 `build.rolldownOptions.input` 分别设为 `['index.html', 'antd.html']`。运行 `npm run build`，启动 `npm run preview`，在终端显示的地址打开 `/antd.html`。
