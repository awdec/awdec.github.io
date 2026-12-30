# awdec 个人主页

v0.1 是可离线运行的双主题首页。首次克隆后运行 `npm run build`，再用现代浏览器打开根目录的 `index.html`。所有样式、几何图形和交互脚本均已内嵌，只有主动点击 GitHub 链接时才会访问外部页面。

右上角的月亮与太阳按钮切换 Scholar 和 Algorithm。初次使用跟随系统外观，之后优先使用手动选择。点击 EN 或「中」切换语言。点击项目或竞赛条目查看详情，按 Esc 退出。粒子图支持鼠标轻微转动和暂停，开启系统减少动态效果后使用静止视图。

## 本地开发

构建和单元测试使用 Node.js 24.22.1 验证，无需安装第三方依赖。运行时可能出现 Node 内置 TypeScript 类型擦除 API 的实验性提示。

| 命令 | 用途 |
| --- | --- |
| `npm run build` | 生成可直接打开的单文件首页 |
| `npm run build:pages` | 将 GitHub Pages 版本生成到 `dist/index.html` |
| `npm run dev` | 启动本地开发服务，默认 http://127.0.0.1:4321/ ，监听 src 目录，修改后刷新浏览器 |
| `npm test` | 验证几何闭合、线稿路径和双语资料 |
| `npm run test:browser` | 使用已安装的 Playwright 与 Chrome 测试已构建页面，并刷新 docs/preview 下的截图 |

浏览器测试需要 Node 可以解析 `playwright` 包，可使用本地安装或通过 NODE_PATH 引用现有安装。测试默认使用 Chrome，环境变量 BROWSER_CHANNEL 可指定其他已安装的 Chromium 通道。

## 修改入口

- 在 `src/data/profile.ts` 更新姓名、简介、链接与代表经历。中英文内容按顺序成对维护。
- 在 `src/page.ts` 修改语义结构，在 `src/style.css` 调整两套排版与断点。
- 在 `src/lib/knot.ts` 修改纽结采样，在 `src/lib/engraving.ts` 修改浅色 SVG 的遮挡与线条。
- 在 `src/client.ts` 调整主题切换、详情弹窗和 Canvas 2D 粒子投影。
- `index.html` 为生成文件。修改源码后重新构建，避免直接编辑生成文件。

## GitHub Pages

首次发布前，在仓库的 Settings → Pages → Build and deployment → Source 选择 GitHub Actions。推送到 `main` 后，工作流会用 Node.js 24 执行单元测试和静态构建，成功后仅将 `dist/` 部署到 Pages。也可以从 Actions → Deploy homepage 手动运行主分支。公开仓库中的源码、文档和提交历史仍可被访问。

## 本轮边界

当前使用 Node 原生构建、TypeScript、SVG 和 Canvas 2D，未接入 Astro、Three.js 或 WebGL。项目详情以站内弹窗展示。正式独立页面、简历、文章和公开部署见 [执行计划](docs/implementation-plan.md)。
