# 个人主页内容编辑指南

在项目根目录运行 `npm run dev`，打开 [本地预览](http://127.0.0.1:4321/)。首次克隆需要 Node.js 24 和 `npm ci`。按 Ctrl + S 后浏览器自动刷新。构建失败时预览会显示错误，修正并保存后自动恢复。直接打开 HTML 文件和线上网站没有自动刷新功能。

## 隐藏首页内容

在 home.md 顶部两行 `---` 之间，给需要隐藏的字段加上 `# `，去掉即可恢复。

- 同时注释 `name` 和 `name_en` 可隐藏姓名。
- 同时注释 `intro` 和 `intro_en` 可隐藏简短介绍。正文独立显示，可留空。身份字段 `role` 和 `role_en` 也可以注释。
- 注释 `portrait` 后自动切换为单栏排版。注释 `github` 后隐藏对应入口。
- 注释只改变显示效果。提交到公开仓库的注释以及 images 目录内的图片仍然公开可见。

## 要改的内容在哪里

| 文件 | 影响范围 |
| --- | --- |
| [home.md](home.md) | 姓名、身份、GitHub、插画和首页简介。浅色主题显示 intro 和正文，深色主题显示 role 和正文。 |
| [projects/moku-oj.md](projects/moku-oj.md) | Moku OJ，保留原网址 oj.html |
| [projects/xcpcatlas.md](projects/xcpcatlas.md) | XCPCAtlas，保留原网址 atlas.html |
| [projects/hustoj-lite.md](projects/hustoj-lite.md) | HUSTOJ-lite |
| [projects/zstuacmwiki.md](projects/zstuacmwiki.md) | ZSTU ACM Wiki |
| [projects/rag-bot.md](projects/rag-bot.md) | RAG 知识检索 Bot（占位） |
| [projects/oier-matching.md](projects/oier-matching.md) | OIer 实体匹配（占位） |
| [projects/xcpc-oier-matching.md](projects/xcpc-oier-matching.md) | XCPCer & OIer 实体匹配（占位） |
| [competitions.md](competitions.md) | 首页竞赛入口与竞赛页正文，含部分比赛成绩表格 |
| [images/](images/) | 首页插画和文章图片 |

## 新增项目

1. 把 [project-template.md](project-template.md) 复制到 `projects/` 中，改名为 `my-project.md`。文件名使用小写英文字母、数字和连字符。
2. 修改两行 `---` 之间的字段。保留半角冒号及后面的空格，含有特殊符号的值建议加双引号。标题和副标题用纯文本。
3. 正文先写一段简介，空一行后再用 `##` 分节。第一段同时作为项目列表的摘要。支持链接、加粗、列表、表格和代码块。直接写 HTML 会显示为文字。
4. 刷新项目汇总页。新项目会自动出现，详情页默认是 `my-project.html`。

`order` 数值越小越靠前，默认为 100，同序按文件名排列。可选字段 `category` 是深色首页的短标签，默认为 Project。

首页「代表项目」展示带有 `featured: true` 的前两个项目（按 order 排序）；没有项目标记 `featured` 时回退为展示排序前两个。项目汇总页的分页不受 `featured` 影响，始终按 order 排序。

`slug` 可以固定页面地址。复制现有项目时请删除或修改它，避免重名。不要使用 index、projects、awards。未设置 slug 时，改文件名也会改变链接。删除文件会从下次构建中移除该项目。

## 中英文和图片

只写中文也可以。要补英文，可在头部添加 `title_en`、`subtitle_en`，再在中文正文后另起一行写 `<!-- en -->`，下面写英文版全文。未提供的英文字段和整段英文正文会回退到中文。两种语言的章节数量可以不同。

把图片直接放在 `content/images/`，文件名使用英文字母、数字、点、下划线或连字符。支持 PNG、JPEG、WebP、GIF 和 AVIF。项目正文写 `![界面截图](../images/demo.webp)`，竞赛页写 `![界面截图](images/demo.webp)`。替换首页插画可直接覆盖 `images/portrait.webp`，也可以改 home.md 的 portrait 字段。

## 修改竞赛成绩

成绩表格直接在 [competitions.md](competitions.md) 的“部分比赛成绩”一节中编辑，用 Markdown 表格语法增删行即可，英文版在 `<!-- en -->` 下方对应位置修改。表格下方的说明是普通段落，删除即可移除。

## 发布

在根目录运行 `npm run check`、`npm test` 和 `npm run build:pages`。确认无误后提交内容源文件。推送到 main 会触发 Pages 构建。所有项目和 images 下支持的图片都会打包发布，不要放入私人资料。
