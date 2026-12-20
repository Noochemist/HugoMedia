/* Phase 2 · spa/swup-loader.js — swup SPA 初始化
   拦截同源 <a> 点击 → fetch 目标页 HTML → 替换 #main-content，
   保留 <header>/<footer> 与 <head>；swup v4 会自动更新 <title>。
   预加载与滚动还原分别由 preload / scroll 插件负责。 */
import Swup from 'swup';
import SwupPreloadPlugin from '@swup/preload-plugin';
import SwupScrollPlugin from '@swup/scroll-plugin';
import params from '@params';

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// 语言切换容器 [data-lang-switch] 仅在 i18n 开启且站点语言数 > 1 时由
// lang-switch.html 渲染。i18n=false 时该容器全程缺失，若 containers 仍固定
// 包含此选择器，swup 的 replaceContent 会因「容器不匹配」返回 false、renderPage
// 随即 throw 判导航失败，前进/后退退化为原生导航兜底、DOM 半替换，出现
// 「停留在文章页 + 上一页残片若隐若现」的异常。
// hasLangSwitch 由 js.html 经 js.Build params 注入，与 lang-switch.html 渲染条件严格一致。
const containers = params.hasLangSwitch
  ? ['#main-content', '[data-lang-switch]']
  : ['#main-content'];

/** swup v4 构造函数即会调用 enable()，注册链接拦截与 popstate 监听。 */
const swup = new Swup({
  // 替换主内容容器；语言切换块必须一并通过容器随换页刷新——
  // 其链接由服务端按「当前页」渲染，若 header 常驻不换页，会停留在上一次
  // 整页加载时的旧上下文（如首页残留的 /en/、/ja/ 首页链接），导致切换误跳首页。
  containers,
  // 语言切换等涉及整页语言态(header/Hugo i18n)的链接走整页导航，跳过 SPA。
  // data-no-swup 是 swup v4 内置约定，双保险再显式声明。
  ignore: ['[data-no-swup]', '.lang-switch__item'],
  // 让满足该选择器的元素在内容替换期间执行 CSS 过渡（html 会获得 is-changing 类）；
  // 系统偏好“减少动效”时跳过动画，直接替换
  animationSelector: prefersReducedMotion ? false : '[class*="swup-transition"]',
  plugins: [
    // 悬停 / 触摸 / 焦点时预加载链接，加速切换
    new SwupPreloadPlugin(),
    // 前进导航滚回顶部，后退/前进还原历史滚动位置；尊重系统减少动效偏好
    new SwupScrollPlugin({ animateScroll: !prefersReducedMotion }),
  ],
});

// 内容替换完成后广播主题级事件，供后续 Phase 的 features 重挂载（如 TOC、代码复制）
swup.hooks.on('content:replace', () => {
  // 焦点交接：SPA 只替换容器，header/侧栏等常驻元素上可能残留「引发本次导航」的链接焦点。
  // 整页刷新后的首次指针点击导航时，浏览器 :focus-visible 首交启发式会误判为键盘焦点，
  // 给常驻 logo/导航链接套上红色焦点环（accessible.css 全局描边），且换页后不消失。
  // 若焦点仍在容器外常驻可聚焦元素上则释放回 body（输入控件例外，保留键入焦点）。
  const active = document.activeElement;
  if (active && active !== document.body && active !== document.documentElement) {
    const tag = active.tagName;
    if ((tag === 'A' || tag === 'BUTTON') && !active.closest('#main-content')) {
      active.blur();
    }
  }
  document.dispatchEvent(new CustomEvent('theme:content-replaced'));
});

// 暴露实例，便于后续模块与开发调试
if (typeof window !== 'undefined') {
  window.__HUGO_THEME__ = window.__HUGO_THEME__ || {};
  window.__HUGO_THEME__.swup = swup;
}

export default swup;