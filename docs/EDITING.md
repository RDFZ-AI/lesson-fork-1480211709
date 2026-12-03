# 改动指南

正式入口由 `honglou/src/App.tsx` 加载 `honglou/public/lesson.html`。课件交互与内容位于 `honglou/public/lesson/app.js`，反馈位于 `honglou/public/lesson/feedback.js`，图片位于 `honglou/public/assets/`，原文位于 `honglou/public/data/`。

修改院落或判词时，可在 `app.js` 中分别搜索 `沁芳亭` 或 `const UNIVERSE`。新增图片时使用相对于 `lesson.html` 的 `assets/` 路径。完成后在仓库根目录执行 `pnpm run build`，将 `dist/` 作为静态站部署。完整安装和基址设置见 [README](../README.md)。
