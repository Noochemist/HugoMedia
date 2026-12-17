---
categories:
- Web 开发
date: 2026-11-29
description: 介绍 Swup 的工作原理、核心概念、基础用法以及如何将 Swup 4
  集成到 Hugo 主题中，实现流畅的页面切换体验。
draft: false
slug: swup-hugo
tags:
- Hugo
- Swup
- JavaScript
- CSS
title: Swup 原理与用法：为 Hugo 网站实现 SPA 式页面切换
---

# Swup 原理与用法：为 Hugo 网站实现 SPA 式页面切换

传统 Hugo 网站采用多页面架构（MPA，Multi-Page
Application）。用户点击链接时，浏览器请求新的 HTML
页面，并重新加载页面。虽然这种方式简单、可靠且有利于
SEO，但页面切换可能显得不够流畅。

[Swup](https://swup.js.org/)
是一个专门为传统多页面网站设计的页面切换增强库。它可以在不把网站改造成
React、Vue 等 SPA 框架的前提下，实现类似单页应用（SPA，Single-Page
Application）的导航体验。

本文介绍 Swup 的工作原理、基本概念、简单使用方法，以及如何将 Swup 4
集成到 Hugo 主题中。

## 一、Swup 是什么？

Swup 的核心思路是：**拦截页面导航，通过后台获取目标页面的
HTML，并替换当前页面的指定内容区域，而不是让浏览器重新加载整个页面。**

使用 Swup 后，页面切换大致会经历以下过程：

1.  用户点击站内链接。
2.  Swup 拦截正常的导航行为。
3.  Swup 在后台请求目标页面。
4.  解析目标 HTML，提取指定内容容器。
5.  执行当前页面的离场动画。
6.  替换当前页面容器中的 DOM 内容。
7.  执行新页面的入场动画。
8.  更新 URL 和浏览器历史记录。

用户感受到的是应用内部的页面切换，但网站仍然由 Hugo 生成独立的 HTML
页面。

### 1. 传统网站的导航过程

``` mermaid
flowchart TD
    A[当前页面：首页] -->|点击链接| B[浏览器发起请求]
    B --> C[服务器返回完整 HTML]
    C --> D[浏览器重新解析页面]
    D --> E[新页面展示]
```

传统方式每次导航都由浏览器完成整页加载。

### 2. Swup 的导航过程

``` mermaid
flowchart TD
    A[点击站内链接] --> B[Swup 拦截导航]
    B --> C[后台请求目标 URL]
    C --> D[获取目标 HTML]
    D --> E[解析目标 HTML]
    E --> F[提取目标页面容器]
    F --> G[执行离场动画]
    G --> H[替换当前 DOM]
    H --> I[执行入场动画]
    I --> J[更新 URL 和历史记录]
```

Swup 管理页面访问、请求、内容替换、动画及浏览器历史等过程。

## 二、Swup 与真正的 SPA 有什么区别？

Swup 并不是 SPA 框架，而是传统多页面网站的导航增强工具。

| 特征 | Hugo + Swup | Vue / React SPA |
| :--- | :--- | :--- |
| 页面生成 | Hugo 预生成 HTML | 通常由 JS 框架构建或渲染 |
| 页面路由 | 原始 URL + Swup 拦截 | JS Router |
| 页面请求 | 请求新的 HTML | 通常请求 API 数据 |
| DOM 更新 | 替换指定容器 | 框架管理组件与 DOM |
| 页面刷新 | 保留原生页面机制 | 需要处理 SPA 路由刷新 |
| SEO | 保留独立 HTML 页面 | 需考虑 SSR 等方案 |
| JS 依赖 | 相对轻量 | 通常更复杂 |
| 页面动画 | CSS、JS 或原生过渡 API | 框架或动画库等 |



Swup 的优势是保留 Hugo 的静态生成方式，同时改善页面导航体验。

## 三、Swup 的核心概念

### 1. Content Container：内容容器

Swup 默认不会替换整个 `<body>`，而是替换指定的内容容器。

例如：

``` html
<body>
  <header>
    <nav>导航栏</nav>
  </header>

  <main id="swup" class="transition-fade">
    <h1>首页</h1>
    <p>这里是页面内容。</p>
  </main>

  <footer>
    页脚
  </footer>
</body>
```

这里的 `main#swup` 就是 Swup 默认识别的内容容器。

``` html
<main id="swup">
```

页面切换时，Swup 会从目标 HTML
中提取相应容器，并替换当前容器的内容。Header、Footer
等位于容器外的区域通常保持不变。

所有参与 Swup 导航的页面都应具有兼容的容器结构。默认情况下，Swup
需要在目标页面中找到对应的容器。

### 2. Transition Class：动画标识

``` html
<main id="swup" class="transition-fade">
```

`transition-fade` 并不是 Swup
固定要求的类名，而是开发者自行定义的动画标识。它用于让 CSS
针对指定容器设置页面切换效果。

也可以根据需要使用其他名称：

``` html
<main id="swup" class="transition-slide">
```

动画效果由 CSS 或 JS 定义。

### 3. Swup 的状态类

Swup 在页面切换过程中会在 HTML
根元素上动态添加和移除状态类，以便控制动画及页面生命周期。

| 状态类 | 作用 |
|---|---|
| `is-changing` | 页面导航及过渡过程正在进行 |
| `is-animating` | 处于动画阶段，常用于控制离场效果 |
| `is-leaving` | 当前页面正在离场 |
| `is-rendering` | 内容替换及新页面渲染阶段 |
| `to-[name]` | 与指定的动画名称相关的状态标识 |

这些类由 Swup 动态管理，而不是由开发者手动添加。

### 4. Hooks：生命周期钩子

Hooks（钩子）允许开发者在页面切换的不同阶段执行自定义代码。

例如：

-   页面访问开始时执行操作。
-   页面内容替换前执行操作。
-   页面内容替换后重新初始化组件。
-   页面切换完成后执行清理或更新操作。

Swup 4 使用新的 Hooks API。对于 Hugo 主题，这尤其重要，因为 DOM
被替换后，原有 JS 初始化代码不会自动重新执行。

## 四、最简单的 Swup 实现

先通过普通 HTML 页面了解 Swup 的基本用法，再将其集成到 Hugo。

### 1. 页面 HTML 结构

页面 A：

``` html
<main id="swup" class="transition-fade">
  <h1>首页</h1>
  <p>这是首页内容。</p>

  <a href="/about/">关于我们</a>
</main>
```

页面 B：

``` html
<main id="swup" class="transition-fade">
  <h1>关于我们</h1>
  <p>这是关于页面的内容。</p>

  <a href="/">返回首页</a>
</main>
```

两张页面都需要具有兼容的容器结构，例如：

``` html
<main id="swup" class="transition-fade">
```

### 2. CSS 页面过渡动画

创建一个简单的淡出效果：

``` css
html.is-changing .transition-fade {
  transition: opacity 0.25s ease;
}

html.is-animating .transition-fade {
  opacity: 0;
}
```

第一段：

``` css
html.is-changing .transition-fade {
  transition: opacity 0.25s ease;
}
```

表示当 HTML 根元素具有 `is-changing` 类时，指定容器启用 opacity
的过渡效果。

其中：

-   `opacity`：动画属性。
-   `0.25s`：动画时间。
-   `ease`：动画曲线。

第二段：

``` css
html.is-animating .transition-fade {
  opacity: 0;
}
```

当 HTML 根元素处于动画状态时，内容容器的透明度变为 0。

Swup 根据页面切换过程中的状态类及动画时序，配合 DOM
替换，实现页面离场和入场效果。

### 3. 引入 Swup

最简单的方式是使用 CDN：

``` html
<script type="module">
  import Swup from 'https://unpkg.com/swup@4?module';

  const swup = new Swup();
</script>
```

这里使用 ES Module 的方式加载 Swup 4。

``` js
const swup = new Swup();
```

这行代码创建 Swup 实例并启动导航增强。默认情况下，Swup 使用 `#swup`
作为内容容器选择器。

### 4. 完整的最小示例

``` html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>Swup Demo</title>

  <style>
    html.is-changing .transition-fade {
      transition: opacity 0.25s ease;
    }

    html.is-animating .transition-fade {
      opacity: 0;
    }
  </style>
</head>

<body>

  <main id="swup" class="transition-fade">
    <h1>首页</h1>
    <p>这是首页内容。</p>

    <a href="/about/">关于我们</a>
  </main>

  <script type="module">
    import Swup from 'https://unpkg.com/swup@4?module';

    const swup = new Swup();
  </script>

</body>
</html>
```

这个示例包含最基础的页面切换功能：

1.  设置内容容器。
2.  定义动画 CSS。
3.  引入 Swup。
4.  创建 Swup 实例。

## 五、在 Hugo 主题中集成 Swup

### 1. 在基础模板中设置容器

假设 Hugo 主题的模板结构类似：

``` text
layouts/
├── _default/
│   ├── baseof.html
│   ├── single.html
│   └── list.html
└── partials/
    ├── header.html
    └── footer.html
```

可以在 `baseof.html` 中设置统一的页面容器：

``` go-html-template
<!DOCTYPE html>
<html lang="{{ site.Language.Lang }}">
<head>
  {{ partial "head.html" . }}
</head>

<body>

  {{ partial "header.html" . }}

  <main id="swup" class="transition-fade">
    {{ block "main" . }}{{ end }}
  </main>

  {{ partial "footer.html" . }}

  {{ partial "scripts.html" . }}

</body>
</html>
```

这样，所有使用该 Base Template 的页面都共享同一个 Swup 容器。

建议将容器放在 Hugo 的基础模板中，而不是在各页面模板中重复定义。

### 2. 使用 Hugo Pipes 管理 JS

如果主题采用 Hugo Pipes 管理 CSS 和 JS，可以通过 npm 安装 Swup 依赖。

在主题或站点的 npm 项目目录中执行：

``` bash
npm install swup
```

例如，项目可以采用这样的结构：

``` text
assets/
├── js/
│   ├── main.js
│   └── swup.js
└── css/
    └── swup.css
```

在 JS 文件中导入 Swup：

``` js
import Swup from 'swup';

const swup = new Swup();
```

然后通过 Hugo Pipes 构建 JS：

``` go-html-template
{{- $js := resources.Get "js/main.js" -}}
{{- $js = $js | js.Build -}}
{{- if hugo.IsProduction -}}
  {{- $js = $js | minify | fingerprint -}}
{{- end -}}

<script src="{{ $js.RelPermalink }}" defer></script>
```

该示例假设项目已配置 npm 依赖及 Hugo Pipes 的 JS
构建环境。实际项目应根据现有的构建流程调整入口文件和资源路径。

### 3. 管理 CSS

在 `assets/css/swup.css` 中定义过渡效果：

``` css
html.is-changing .transition-fade {
  transition: opacity 0.25s ease;
}

html.is-animating .transition-fade {
  opacity: 0;
}
```

然后在主题现有的 CSS 资源管线中引入：

``` css
@import "swup.css";
```

也可以直接将这些样式整合到主题已有的 CSS 文件中。

## 六、Swup 页面切换后的 JS 初始化

这是 Swup 集成中需要重点关注的问题。

### 1. 为什么需要重新初始化？

传统页面刷新时，浏览器会重新加载 HTML、JS，并执行初始化代码。

``` mermaid
flowchart TD
    A[浏览器加载页面] --> B[加载 HTML]
    B --> C[加载 JS]
    C --> D[初始化组件]
    D --> E[用户操作]
```

使用 Swup 时，页面切换并不会重新加载整个文档：

``` mermaid
flowchart TD
    A[页面初次加载] --> B[初始化 JS]
    B --> C[点击链接]
    C --> D[Swup 替换 DOM]
    D --> E[新页面 DOM 已存在]
    E --> F[重新初始化组件]
```

假设页面有代码复制按钮，初始 JS 是：

``` js
document.querySelectorAll('.copy-button').forEach(button => {
  button.addEventListener('click', () => {
    // 复制代码
  });
});
```

如果新页面中的按钮是通过 Swup 替换 DOM
后才出现的，那么之前执行的代码并不会自动为这些新按钮绑定事件。

### 2. 把初始化逻辑抽象为函数

``` js
function initCopyButtons() {
  document.querySelectorAll('.copy-button').forEach(button => {
    // 初始化按钮
  });
}
```

将页面初始化逻辑统一管理：

``` js
function initPage() {
  initCopyButtons();
  initImageViewer();
  initToc();
  initOtherComponents();
}
```

### 3. 使用 Swup Hooks

Swup 4 可以通过 Hooks 监听页面生命周期：

``` js
import Swup from 'swup';

const swup = new Swup();

function initPage() {
  initCopyButtons();
  initImageViewer();
  initToc();
  initOtherComponents();
}

initPage();

swup.hooks.on('page:view', () => {
  initPage();
});
```

这里：

``` js
swup.hooks.on('page:view', callback);
```

表示注册一个生命周期钩子：

-   `page:view`：页面已经进入可视状态的生命周期节点。
-   `callback`：在这个节点执行的函数。

这样，在初次加载以及 Swup 完成页面切换后，都可以初始化页面功能。

注意：如果初始化函数重复绑定事件，可能导致一个按钮响应多次。因此初始化函数应具备幂等性，或者先清理旧实例、旧事件，再重新初始化。

### 4. 使用事件委托减少重复绑定

对于普通按钮事件，可以考虑事件委托：

``` js
document.addEventListener('click', event => {
  const button = event.target.closest('.copy-button');

  if (!button) return;

  // 处理复制操作
});
```

事件绑定在不会被 Swup 替换的 `document`
上。即使新页面中出现新的按钮，也可以响应点击事件。

这种方式通常适合页面切换环境，但复杂组件仍需要管理实例、状态和清理过程。

## 七、哪些功能需要特别注意？

| 功能 | 集成注意事项 |
|---|---|
| 普通站内链接 | Swup 通常自动处理 |
| 浏览器前进、后退 | Swup 管理历史记录 |
| 页面滚动 | Swup 管理基本滚动行为 |
| 目录 TOC | 需要重新计算或初始化 |
| 图片灯箱 | 需要重新绑定或更新实例 |
| Mermaid | 需要重新渲染新页面图表 |
| 数学公式 | 需要重新处理新页面中的公式 |
| 代码高亮 | 需要对新内容重新执行高亮 |
| 代码复制 | 推荐事件委托或重新初始化 |
| 评论系统 | 可能需要重新初始化第三方组件 |
| 搜索 | 如果搜索框不被替换，通常无需重新初始化 |
| 页面标题 | 确保新页面标题正确更新 |
| Meta 信息 | 确保目标页面 SEO 信息更新 |
| 语言切换 | 需要适配跨页面切换 |
| 表单 | 注意提交行为及特殊表单跳转 |
| 外部链接 | 通常应保留浏览器原生行为 |

对于包含数学公式、Mermaid、图片组件等功能的主题，建议建立统一的页面初始化管理器，而不是让每个功能的
JS 文件分别监听 Swup。

例如：

``` js
function initPageFeatures() {
  initCodeHighlight();
  initMath();
  initMermaid();
  initImageViewer();
  initToc();
}

initPageFeatures();

swup.hooks.on('page:view', initPageFeatures);
```

这是简化的架构示例。实际使用时，需要根据各组件的初始化方式设计清理、重复执行和错误处理机制。

## 八、Swup 的插件体系

Swup
的核心功能相对精简，很多功能可以通过插件扩展。官方提供了多种插件，用于扩展导航、动画和页面生命周期相关能力。

| 插件 / 功能 | 用途 |
|---|---|
| Progress Plugin | 页面切换时显示进度条，提供视觉反馈 |
| Scroll Plugin | 增强滚动行为，例如平滑滚动、锚点处理等 |
| 动画相关插件 | 扩展页面切换动画的控制方式 |
| Preload Plugin | 提前加载用户可能访问的页面，减少等待时间 |
| Head Plugin | 更新页面切换后的相关 Head 信息，例如标题、Meta 等 |

对于 Hugo 博客或主题，值得优先考虑：

-   **Preload Plugin**：改善导航时的等待体验。
-   **Head Plugin**：确保页面切换后标题及相关 Head 信息更新。
-   **Progress Plugin**：在请求较慢时提供反馈。
-   **Scroll Plugin**：需要高级滚动行为时使用。

具体插件名称、配置参数及版本兼容性请以 [Swup
官方插件文档](https://swup.js.org/plugins/)为准。

## 九、Swup 与 View Transitions API

View Transitions API 是浏览器提供的原生视觉过渡机制。Swup 4 支持使用原生
View Transitions API 实现页面过渡。

传统方式通常通过 Swup 的状态类配合 CSS：

``` css
html.is-changing .transition-fade {
  transition: opacity 0.3s;
}

html.is-animating .transition-fade {
  opacity: 0;
}
```

在支持的 Swup 4 版本中，可以配置原生过渡模式：

``` js
const swup = new Swup({
  native: true
});
```

然后使用 View Transitions 的 CSS 伪元素控制动画：

``` css
::view-transition-old(root) {
  animation: fade-out 0.3s ease-in-out both;
}

::view-transition-new(root) {
  animation: fade-in 0.3s ease-in-out both;
}

@keyframes fade-out {
  to {
    opacity: 0;
  }
}

@keyframes fade-in {
  from {
    opacity: 0;
  }
}
```

原生 View Transitions API 由浏览器参与管理视觉变化。其支持情况及 Swup
配置细节应以官方文档为准，并为不支持的浏览器考虑回退方案。

## 十、Swup 的优缺点

### 优点

-   保留 Hugo 静态生成架构。
-   无需使用 React、Vue 等框架重构网站。
-   保留独立 HTML 页面，有利于 SEO。
-   页面切换更加流畅。
-   支持淡入、滑动、覆盖等动画。
-   支持浏览器历史记录。
-   可以改善页面导航体验。
-   插件体系灵活。
-   适合博客、文档站点及内容型网站。

### 缺点

-   需要维护页面切换后的 JS 生命周期。
-   DOM 替换后，一些组件需要重新初始化。
-   第三方 JS 插件可能需要适配。
-   特殊链接、表单和导航行为可能需要额外配置。
-   复杂动画增加 CSS 维护成本。
-   容器结构设计不合理可能导致布局或功能问题。
-   不适合所有页面都依赖复杂 JS 状态的场景。

## 十一、对 Hugo 多风格主题的架构建议

对于支持小红书、知乎、Medium、Quora 等多种风格的 Hugo 主题，Swup
可以作为一个独立、可选的导航增强层。

建议将导航切换逻辑与主题风格逻辑分离：

``` mermaid
flowchart TD
    A[Hugo Theme] --> B[Template Layer]
    A --> C[Style Layer]
    A --> D[JS Layer]

    B --> E[Baseof + Main Container]
    C --> F[XHS / Zhihu / Medium / Quora]
    D --> G[Core JS]
    D --> H[Optional Swup]

    H --> I[Navigation Lifecycle]
    I --> J[Page Initialization Manager]
    J --> K[TOC / Math / Mermaid / Images]
```

Swup 不应该参与小红书、知乎、Medium、Quora
等风格的判断。它应该属于独立的导航层，各个风格共享同一个页面切换机制。

### 1. 设计可选配置

例如在 Hugo 配置文件中：

``` yaml
params:
  swup: true
```

这样用户可以选择：

-   普通模式：原生浏览器页面加载。
-   增强模式：Swup 页面切换体验。

### 2. 根据配置加载 Swup

例如在模板中：

``` go-html-template
{{ if site.Params.swup }}
  {{ partial "swup.html" . }}
{{ end }}
```

在 `swup.html` 中放置 Swup 的加载逻辑，或加载经过 Hugo Pipes 构建的 JS
入口。

这样可以避免未启用 Swup 时加载额外的 JS 资源。

## 十二、总结

Swup 是传统多页面网站的导航增强库。它通过拦截站内导航、后台请求目标
HTML、替换指定 DOM 容器以及执行页面过渡动画，让 Hugo
等静态网站生成器获得类似 SPA 的浏览体验。

对于 Hugo 主题开发，Swup 的核心价值在于：

1.  **保留静态生成**：Hugo 继续生成独立 HTML 页面。
2.  **改善导航体验**：页面切换不再必须整页刷新。
3.  **保持主题架构清晰**：导航层可以与样式层分离。
4.  **需要管理 JS 生命周期**：页面替换后，部分功能需要重新初始化。
5.  **可选而非强制**：可以通过配置决定是否启用。

对于多风格 Hugo 主题，推荐将 Swup
设计为独立的可选增强模块，并建立统一的页面初始化管理器，负责目录、数学公式、Mermaid、图片等组件的初始化与维护。

## 官方资料

-   [Swup 官方网站](https://swup.js.org/)
-   [Getting Started](https://swup.js.org/getting-started/)
-   [How It Works](https://swup.js.org/getting-started/how-it-works/)
-   [Example](https://swup.js.org/getting-started/example/)
-   [Animations](https://swup.js.org/getting-started/animations/)
-   [Lifecycle / Hooks](https://swup.js.org/lifecycle/)
-   [Plugins](https://swup.js.org/plugins/)
