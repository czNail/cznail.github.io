# 木匠钉子 · Neil Chen

个人开发者主页。Astro + TypeScript，静态输出，无需后端。

- 保留灰绿色浅色主题、深色主题、鲨鱼头像与共享导航。
- 首屏展示个人介绍与关注方向，随后为最新博客文章与工程认知地图。
- `/projects/` 收录所有公开原创 GitHub 仓库及经过核实的贡献 Fork，提供较完整的项目简介。归档与空仓库保留源码项目。小工具采用独立短简介，工程笔记不列入菜单。
- 实验台、TOTP 和 Code Mate 使用同尺寸预览图。文章区始终使用原有固定书本图案，随深浅色主题适配。
- 访客打开主页或展开工具菜单均不请求 GitHub、不探测工具地址、不轮询、不重新排列内容。
- 项目目录、RSS 文章与工程笔记在每次部署及每小时定时构建时刷新；网络异常时使用已验证静态快照。各站菜单在构建时生成，访客不会请求工具目录。
- 保留 `/my-blog/`、`/#projects`、`/#tools`、公众号入口、RSS、键盘导航、减少动效与 404 页面。禁用 JavaScript 时主要内容、工具菜单与作品链接仍可用。

## 本地运行

需要 Node.js 24；同步文章和运行测试还需要 Python 3（仅使用标准库）。

```sh
npm ci
npm run dev
```

检查与构建：

```sh
npm test
npm run check
npm run build
npm run preview
```

构建结果在 `dist/`，可部署到任意静态托管平台。

## 内容与展示维护

| 文件 | 内容 |
| --- | --- |
| `src/data/site.ts` | 个人资料、链接与目录组装 |
| `src/pages/games/index.astro` | 小游戏列表与游戏入口 |
| `src/data/showcase.ts` | 固定代表作品、作品顺序、用途文案、主要功能与界面截图 |
| `src/data/posts.json` | 从已发布 RSS 生成的最近三篇文章快照，第一篇用于推荐 |
| `scripts/refresh-posts.py` | 构建时同步 RSS，失败时保留已验证快照 |
| 各项目仓库的 `homepage.json` | 项目名称、展示信息、图标与可选在线入口 |
| `src/data/repositories.json` | GitHub 元数据与项目展示配置的静态快照 |
| `public/project-icons/` | 随快照保存的项目图标 |
| `public/images/` | 头像、公众号二维码和工具界面预览 |
| `src/lib/catalog.mjs` | 构建时仓库筛选与项目/工具目录 |
| `src/lib/works.mjs` | 合并源码与在线入口、应用固定展示顺序 |
| `src/pages/index.astro` | 首页结构 |
| `src/styles/global.css` | 站内基础样式与通用组件样式 |
| `src/pages/index.astro` 的 scoped style | 首页栅格、卡片比例、字号、留白与响应式布局 |
| `packages/site-ui` | 主页外壳、基础样式与主题脚本 |

项目目录收录本人公开原创仓库；有实际贡献的 Fork 在 `src/lib/contributions.mjs` 的静态名单中登记上游来源后收录，页面仅展示 Fork 标识、项目简介和上游链接，不维护个人贡献明细或提交记录。项目是否可在线使用单独判断。

作品以已验证仓库快照为准，删除、转私有或未登记贡献的 Fork 不会因固定文案复活。归档仓库仍可查看源码。固定展示顺序之外的项目按仓库名稳定排列。

长简介在 `showcase.ts` 维护，未指定时使用仓库公开简介；菜单短简介由 `tool-menu.mjs` 单独生成。

### 界面预览

`pg-playground-preview.webp` 展示 PostgreSQL 实验台的内置执行计划示例。`totp-preview.webp` 展示使用虚构账号的验证码列表。`code-mate-preview.svg` 概括设计评审技能的工作流程。三张预览图均采用 1106 × 563 的画幅。

文章展示固定使用 `src/components/BlogArt.astro` 的书本图案，保持约 2.35:1 比例。无需逐篇维护封面。

## 项目自行声明展示信息

每个项目在仓库根目录维护 `homepage.json`：

```json
{
  "schemaVersion": 1,
  "name": "TOTP 验证器",
  "description": "在浏览器里管理动态验证码",
  "label": "隐私与安全",
  "tags": ["TypeScript", "本地加密"],
  "icon": "./assets/homepage-icon.svg",
  "tool": {
    "url": "https://cznail.github.io/totp/",
    "features": ["多账号", "本地加密", "加密备份"],
    "status": "available"
  }
}
```

- `schemaVersion` 必须为 `1`；其他展示字段可省略。图标使用仓库内相对路径，支持独立 SVG、PNG、WebP、JPEG，最大 512 KiB；SVG 不得包含脚本或外部引用。
- `tool` 可省略。声明 HTTPS 地址或本站相对路径，且状态为 `available` 时提供在线入口；纯源码项目仍可展示。
- 小游戏可增加 `"category": "game"`；现有未分类项目维持原有行为。
- 部署在同一提交读取配置和图标，将图片复制为本地资源；无需逐个访客请求仓库配置。图标失败时使用默认图标。
- 配置或图标的 404 视为明确移除；暂时网络错误、限流或无效配置保留上次已验证内容。入口 404/410 时只隐藏在线入口，保留源码作品。
- `/tools.json`、主页工具菜单与作品按钮使用同一份目录；独立站点可在构建时读取发布的静态工具目录，失败使用共享包固定菜单。访客不请求目录。

## GitHub Pages 部署

仓库：`czNail/cznail.github.io`。站点：`https://cznail.github.io/`。

推送 `main` 或手动运行 `Deploy homepage to GitHub Pages` 工作流时：

1. 从 GitHub 读取公开项目及 `homepage.json`，刷新构建快照。
2. 从博客 RSS 同步最新文章。
3. 执行测试、类型检查和静态构建，发布 GitHub Pages。

工作流另有每小时一次的定时构建，用于自动更新博客文章；实际时间受 GitHub 调度影响，不保证即时同步。定时构建也刷新 GitHub 项目目录。项目新增、下线或调整展示信息后，手动触发部署或随下一次主页推送更新即可。工作流缓存最近成功的项目、文章快照与图标，缓存未命中时使用仓库快照；临时网络错误不会清空已验证内容。

本地刷新：

```sh
npm run refresh:repos
npm run refresh:posts
```

文章顺序沿用博客已按发布时间排列的 RSS，避免旧文章修订后因更新时间变化而被重新推荐。同步会过滤重复与无效入口；RSS 暂时不可用或没有有效文章时保留上次内容。所有请求仅发生在构建环境，访客端没有 RSS 请求或轮询。

根站点不设置仓库名 base；现有博客继续使用独立仓库与 `/my-blog/` 路径。不要在主页添加遮蔽博客的 `public/my-blog/` 目录。

## 共享外观与验证

`packages/site-ui` 提供主页的导航和页脚，以及可复用的样式变量与主题脚本。博客与工具共用页头、站点导航、页脚及主题切换；文章导航、阅读版式和工具工作区仍由各站维护。使用共享基础样式的站点保存带提交版本和 SHA-256 校验的副本，浏览器无需加载远程共享脚本。

1. 在共享包修改语义颜色、导航或主题行为，更新包版本。
2. 执行 `node scripts/sync-site-ui.mjs --manifest`、`npm test`、`npm run check`、`npm run build`。
3. `Shared site visual checks` 工作流将本次共享源码用于五个站点的构建，检查 375/1280px、浅色/深色、导航、菜单、跨站与跨标签主题，并上传截图。
4. 消费者按原有工作流生成升级 PR，合并后随各站发布；不要手工修改生成副本。

本地跨站检查需要同级的 `homepage`、`my-blog`、`totp`、`pg-playground`、`pg-internals-explorer` 五个仓库。用 `node scripts/sync-site-ui.mjs --from ../homepage` 在消费者加载本地共享源码，各自构建后在主页运行 `npm run test:visual`。截图位于 `artifacts/site-ui`。测试也覆盖主页不请求 GitHub、作品唯一、两个独立操作、静态预览图片加载和无 JavaScript 浏览。

[样式预览页](https://cznail.github.io/style-guide/) 集中展示颜色、排版和控件。

## 公众号

公众号二维码继续使用 `public/images/wechat-qrcode.jpg` 原图，不换色或裁切。原生 dialog 支持 Esc 关闭与焦点返回；禁用 JavaScript 时访问 `/wechat/` 独立关注页。


## 工程笔记

站点路径 `/engineering-notes/` 由本主页静态构建；内容源为 [engineering-notes](https://github.com/czNail/engineering-notes) 的五份 Markdown。每次部署（包括每小时定时构建）运行 `node scripts/refresh-engineering-notes.mjs`，固定同一源提交读取全部文档；失败则保留完整快照。访客不会请求 GitHub。思维地图、卡片、阅读视图从同一份 Markdown 生成，跨文档链接转换为页面内锚点。内容修改请提交源仓库，不要手工维护生成快照。

源仓库的 `homepage.json` 声明工具入口。由于页面由本主页托管，工程笔记源仓库与其他公开原创仓库一样进入作品目录，GitHub 的 size 统计不决定是否收录。只有已注册的工程笔记路径跳过源仓库 Pages 状态和部署前 URL 探测；其余项目的上下线规则不变。

## 主页与作品

主页依次展示个人介绍与关注方向、写下思考、工程认知地图。`EngineeringMap.astro` 同时用于主页和工程笔记详情页；主页节点链接进入相应主题。旧 `/#projects`、`/#tools` 锚点保留作品页链接。`/projects/` 完整列出公开原创仓库和经人工确认有实际贡献的 Fork，工具菜单及 `/tools.json` 只包含在线实用工具的短文案。

作品页按原创项目与有贡献的 Fork 分组，统一使用响应式卡片组件。所有项目由现有仓库目录生成；截图、图标和人工长简介都是可选增强，新增仓库无需增加前端布局或占位图片。需要润色项目名称、类别、长简介或特点时，在 `src/data/showcase.ts` 中维护可选展示配置即可。

共享 UI 1.3 起，博客与全部在线工具均使用 `packages/site-ui` 的静态页头和页脚，业务页面独立维护。CI 可通过 `SITE_UI_SYNC_TOOLS=1` 在构建时读取已发布的静态工具目录，失败回退到固定菜单；访客不发起目录请求。

站点维护与跨仓库变更的约束统一记录在 [AGENTS.md](AGENTS.md)，以该文件为准；本 README 保留具体开发、同步与配置操作。
