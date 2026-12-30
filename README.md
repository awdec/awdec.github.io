# awdec 个人主页

[访问主页](https://awdec.github.io/)

使用 Node.js 24，首次运行先执行 `npm ci`，然后运行 `npm run dev`。打开 [本地预览](http://127.0.0.1:4321/)，保存后自动刷新，构建失败时浏览器会显示错误。离线分享请复制构建后的整个 `dist/` 目录。

右上角的月亮与太阳按钮切换 Scholar 和 Algorithm。初次使用跟随系统外观，之后优先使用手动选择。点击 EN 或「中」切换语言。顶部导航直接打开项目或竞赛页面。首页项目条目直接打开详情。

## 本地开发

构建和单元测试使用 Node.js 24.22.1 验证。运行时可能出现 Node 内置 TypeScript 类型擦除 API 的实验性提示。

| 命令 | 用途 |
| --- | --- |
| `npm run build` | 在根目录生成全部 HTML 和 images/ |
| `npm run build:pages` | 将 GitHub Pages 版本生成到 `dist/` |
| `npm run dev` | 启动本地开发服务，默认 http://127.0.0.1:4321/ ，监听 content 和 src 目录并自动刷新 |
| `npm run test:dev` | 在临时副本中使用 Playwright 与 Chrome 测试保存、报错和自动恢复 |
| `npm test` | 检查首页链接、Markdown 渲染、双语回退和项目增删 |
| `npm run test:browser` | 使用已安装的 Playwright 与 Chrome 测试已构建页面，并刷新 docs/preview 下的截图 |

浏览器测试需要 Node 可以解析 `playwright` 包，可使用本地安装或通过 NODE_PATH 引用现有安装。测试默认使用 Chrome，环境变量 BROWSER_CHANNEL 可指定其他已安装的 Chromium 通道。

## 编辑内容

按 [内容编辑指南](content/README.md) 修改 Markdown 和 YAML。页面、标题和项目链接在构建时自动生成。直接编辑生成的 HTML 会在下次构建时丢失。

- `src/content.ts` 读取资料，`src/page.ts` 和 `src/style.css` 控制布局。
- `src/reader.ts` 控制主题与语言切换。
- `npm run check` 执行 TypeScript 检查。

## GitHub Pages

首次发布前，在仓库的 Settings → Pages → Build and deployment → Source 选择 GitHub Actions。推送到 `main` 后，工作流会用 Node.js 24 执行单元测试和静态构建，成功后仅将 `dist/` 部署到 Pages。也可以从 Actions → Deploy homepage 手动运行主分支。公开仓库中的源码、文档和提交历史仍可被访问。
