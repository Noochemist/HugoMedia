# HugoMedia

> **HugoMedia = Hugo + Social Media**：以「社交平台视觉」为核心的 Hugo 主题。内置中英日韩越五语，提供 `xhs` / `zhihu` / `wechat` / `medium` / `quora` 五种社交风格，切换仅改 `params.style` 一个参数。

> HugoMedia = Hugo + Social Media: a Hugo theme centred on social-platform visual languages — five languages (zh-hans / en / ja / ko / vi) out of the box, and five switchable platform styles: `xhs`, `zhihu`, `wechat`, `medium`, `quora`. Switching styles is a one-parameter change.

> **状态 / Status**：`xhs` 风格与全部功能模块已实现（多语言、SPA、暗黑、目录、阅读时间、语法高亮/复制、KaTeX、Mermaid、Pagefind 搜索与高亮、评论、社交、分享、分页 + 双向无限滚动、文章置顶 pin / pin_all、强制 front matter、无障碍、打印）。`zhihu` / `wechat` / `medium` / `quora` 为骨架——配置与 CSS 已预置，模板待接线。

> Status: the `xhs` style and all feature modules are implemented (multilingual, SPA, dark mode, TOC, reading time, syntax highlighting/copy, KaTeX, Mermaid, Pagefind search & hit highlighting, comments, social, share, pagination + bidirectional infinite scroll, article pinning via pin / pin_all, require front matter, accessible, print). The other four styles are scaffolds — config & CSS pre-loaded, templates pending.

---

## 目录 / TOC
- [安装 / Installation](#安装--installation)
- [快速开始 / Quick Start](#快速开始--quick-start)
- [特性与配置 / Features & Configuration](#特性与配置--features--configuration)
- [规划 / Roadmap](#规划--roadmap)
- [许可证 / License](#许可证--license)

## 安装 / Installation

两种方式：以 Git Submodule 引入（便于跟随更新，推荐），或直接克隆主题目录。

Two ways: pull HugoMedia in as a Git submodule (easy to track updates, recommended), or clone the theme directory directly.

```bash
# 方式一：Git Submodule（推荐）/ recommended
cd your-hugo-site
git submodule add https://github.com/Noochemist/HugoMedia.git themes/HugoMedia
git submodule update --init --recursive

# 方式二：Git Clone
git clone --depth 1 https://github.com/Noochemist/HugoMedia.git themes/HugoMedia
```

拉取主题后，在**你的站点根目录**（`hugo.toml` 所在目录，而非主题目录）安装前端构建依赖——`swup` SPA 及其插件、KaTeX、Mermaid 由 Hugo `js.Build` 打包，Pagefind 用于生成搜索索引。可直接复制主题自带的 `exampleSite/package.json` 到站点根后 `npm install`，或手动安装：

After pulling the theme, install the front-end build dependencies at your **site root** (the directory containing `hugo.toml`, not the theme directory) — swup SPA and its plugins, KaTeX and Mermaid are bundled by Hugo's `js.Build`, and Pagefind builds the search index. Copy the bundled `exampleSite/package.json` to your site root and run `npm install`, or install manually:

```bash
cd your-hugo-site
npm install swup @swup/preload-plugin @swup/scroll-plugin katex mermaid
npm install --save-dev pagefind
```

> **依赖必须装在站点根目录**：Hugo 的 `js.Build` 只从站点工作目录向上查找 `node_modules`，主题目录内的 `node_modules` 不会被解析。
>
> Dependencies must live at the **site root**: Hugo's `js.Build` resolves `node_modules` upwards from the site's working directory only.

## 快速开始 / Quick Start

站点根 `hugo.toml` 引入主题并设定风格即可：

```toml
baseURL        = 'https://example.org/'
title          = 'My Blog'
defaultContentLanguage = 'zh-hans'
theme          = 'HugoMedia'

[params]
  style = 'xhs'   # 可选：xhs | zhihu | wechat | medium | quora
```

随后进入主题的 `exampleSite` 安装依赖并启动预览：

Then install dependencies and start the preview inside the theme's `exampleSite`:

```bash
cd themes/HugoMedia/exampleSite
npm install
npm run dev    # 等价 hugo server --disableFastRender
```

## 特性与配置 / Features & Configuration

### 风格切换 / Style Switching
核心能力。`params.style` 一键切换整站风格；`xhs` 已完整实现，其余四个为骨架（未实现时回退 `xhs` 渲染，不会报错）。

The core feature — switch the whole site's look via `params.style`. `xhs` is fully implemented; the other four are scaffolds (unknown styles fall back to `xhs` rather than erroring).

### 多语言 / Multilingual
基于 Hugo 原生多语言，每语独立 `contentDir` 隔离内容，同构对译；可扩充任意语言。语言切换器使用简称（`shortLabel`）+ 国旗图标，下拉显示全称。

5 languages with dedicated `contentDir` each; any language can be added. The language switcher shows a short label + flag, with full names in the dropdown.

```toml
defaultContentLanguage = 'zh-hans'

[languages]
  [languages.zh-hans]
    title = 'My Blog'
    contentDir = 'content/zh-hans'
    weight = 1
  [languages.en]
    title = 'My Blog EN'
    contentDir = 'content/en'
    weight = 2
```

### 字体配置 / Fonts
`[params.fonts]` 配置 title / body / nav / code 四个字体栈；按 拉丁→简→繁→日→韩 回退顺序写进同一栈，一套变量覆盖中英日韩混排。

Configure four font stacks; the latin → Simplified → Traditional → Japanese → Korean fallback order lives in one stack, covering mixed-script text with a single set of variables.

### 菜单导航 / Menus
Hugo 原生 `[[menu.main]]`：增删菜单项自动反映到导航；`pageRef` 指向对应 Section；当前页高亮由内部 partial 处理，图标按风格/菜单项自动加载。

### 短代码 / Shortcodes
`audio` / `video`（可选 `poster`）/ `bilibili`（可选 `height`）/ `callout` / `code-fold` / `figure` / `image`，覆盖常见媒体嵌入与排版场景。

### 文章封面 / Cover Image
Leaf Bundle 中放置 `cover.*`（如 `cover.jpg`）即自动成为列表卡片封面，无需配置；无封面时回退「大标题 + 居中节选」的文字排版封面。

Drop a `cover.*` file into a post's leaf bundle and it is picked up automatically; without one, the card falls back to a text-composed cover (large title + centered excerpt).

### 作者与社交 / Author & Social
`[params.author]` 配置名称/头像/简介/邮箱；`[params.social]` 覆盖国内外主流平台，留空即不显示对应图标。

### 站内搜索 / Site Search
站内搜索基于 [Pagefind](https://pagefind.app)，支持多关键字模糊匹配、多语言分词与命中高亮，离线生成索引，无需外部服务。构建时手动执行一次命令即可完成搜索索引的生成（搜索框与结果页由主题自动接入，无需其他配置）。

**1. 运行主题自带的示例站点**

进入主题的 `exampleSite` 目录执行：

```bash
cd themes/HugoMedia/exampleSite
npm run build
```

该命令会先构建示例站点，再自动生成搜索索引（索引产物位于 `exampleSite/public/pagefind/`）。构建完成后直接在浏览器打开示例站点即可使用站内搜索。

**2. 在你自己用本主题搭建的站点中使用**

先安装 Pagefind（构建时生成索引的工具，可作为 devDependency），再执行 Hugo 构建并生成索引：

```bash
npm install --save-dev pagefind
hugo
npx pagefind --site public
```

执行前请确认：

- Hugo 产物默认输出在 `public/` 目录；如果你的 `hugo.toml` 配置了其他 `publishDir`（发布目录），把 `--site` 改为该目录名，例如 `npx pagefind --site dist`。
- 命令需要在站点根目录（即与 `hugo.toml` 同级的目录）下执行。
- 执行环境需要 Node.js（[安装说明](https://nodejs.org/)）；`npx` 会自动调用 Pagefind，无需提前下载。

### 分享 / Share
文章页顶栏分享卡片：`[params.share].platforms` 配置平台列表（默认启用 weibo / qq / x / reddit / mastodon / facebook / telegram / linkedin / whatsapp），点击跳转对应分享端点；「下载」按钮调用浏览器原生打印（`window.print()`），在打印对话框选择「另存为 PDF」即可将文章保存为文字形式 PDF。

### 分页 / Pagination & Infinite Scroll
列表页内置**双向无限滚动 + 页码直达**：上滑加载下一页、回拉加载上一页、分页条直接跳转；无 JS / SEO 抓取时退回传统静态分页链接。

```toml
[pagination]
  pagerSize = 3     # 每页条目数 / items per page
  path = 'page'     # 分页 URL 段 / paged URL segment

[params.features]
  infiniteScroll = true
```

### 文章置顶 / Article Pinning

文章 Front Matter 声明数字变量 `pin`（如 `pin: 1`），值越小排序越靠前；声明 `pin` 的文章整体排在未声明文章之前，未声明者维持默认日期降序。`pin_all` 让该文章在各语言下的关联文章一并置顶——有效置顶值取本页 `pin` 与本页及各语言关联文章 `pin_all` 中的最小值。置顶文章在卡片右上角显示 pinned 徽标，无需开关、文章声明即生效。

Declare a numeric `pin` in front matter (smaller value ranks higher) to pin an article above unpinned ones; unpinned posts keep the default date-descending order. `pin_all` extends the pinning to the article's translations across all languages — the effective pin value is the minimum of the page's own `pin` and the `pin_all` of the page and its translations. Pinned articles show a pinned badge at the card's top-right corner. No switch needed — just declare it in front matter.

```yaml
# front matter
title: "置顶文章"
pin: 1       # 本语言置顶 / pin in this language
pin_all: 1   # 各语言关联文章一并置顶 / also pin translations
```

### 强制 front matter / Require Front Matter

`[params.features]` 的 `requireFrontMatter` 开关：为 `true` 时，列表页与 RSS 忽略所有不含 front matter 的 Markdown 文章（以文章是否声明 `title` 为准）。默认 `false`。

The `requireFrontMatter` switch under `[params.features]`: when `true`, list pages and RSS ignore all Markdown posts without front matter (a post counts as having front matter when it declares a `title`). Defaults to `false`.

```toml
[params.features]
  requireFrontMatter = true
```

## 规划 / Roadmap
- 其余 4 种风格模板接线（zhihu / wechat / medium / quora）。
- 打磨验证：风格切换、断点、Lighthouse、无障碍、截图。
- 统计 analytics（开关已预留，默认关）。

Remaining: wire up the other four styles' templates; polish/validation (style switching, breakpoints, Lighthouse, accessibility, screenshots); analytics module (switch reserved, off by default).

## 许可证 / License

HugoMedia 以 [MIT](LICENCE.md) 发布，可自由使用、修改与分发，副本需保留版权与许可声明。

HugoMedia is released under the [MIT](LICENCE.md) license. You are free to use, modify and distribute it, provided the copyright and permission notice is retained in all copies.

---

Copyright (c) 2026, dustandrain.