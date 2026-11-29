# React 作品集

使用 React 和 Vite，发布地址为 <https://wayneway26.github.io/portfolio/>。

在仓库根目录运行：

- `npm ci` 安装锁定版本的依赖。
- `npm run dev:portfolio` 启动开发服务，访问终端显示地址下的 `/portfolio/`。
- `npm run check` 构建作品集并检查整个网站。
- `npm run build` 构建整个网站到 `dist/`。

## 修改内容

- `src/content.json` 集中维护个人信息、实习、项目、技能、教育与成果。
- `src/App.jsx` 包含导航、首屏、内容区和联系方式等 React 组件。
- `src/styles.css` 管理样式和响应式布局。
- `public/` 存放直接复制到发布目录的图标等资源。

构建脚本预渲染完整正文，再由浏览器中的 React 接管交互。开发模式使用客户端渲染。

GitHub Pages 沿用 `main` 分支根目录发布。每次改动源码后先运行 `npm run check`，将源码、锁文件与生成的 `portfolio/` 文件一起提交并推送。直接编辑 `portfolio/` 的内容会在下次构建时被覆盖。
