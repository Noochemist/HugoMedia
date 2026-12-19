/* Phase 3 · features/topbar.js — 顶栏窄屏交互（纯功能层，只认 data-* 契约）
   · data-nav-drawer-toggle  → 开合左侧导航抽屉（body.nav-drawer-open）
   · data-search-toggle      → 窄屏搜索折叠/展开（body.search-open）
   按钮只在对应断点下由 CSS 显示，本模块不关心屏幕宽度；
   具体视觉（抽屉/遮罩/折叠布局）由风格层 styles/{style}.css 负责。 */
const DRAWER_OPEN = 'nav-drawer-open';
const SEARCH_OPEN = 'search-open';
const SEL_DRAWER_TOGGLE = '[data-nav-drawer-toggle]';
const SEL_SEARCH_TOGGLE = '[data-search-toggle]';
const SEL_SEARCH_UI = '[data-search]';
const SEL_SIDENAV_MAIN = '#xhs-sidenav-main';

let backdrop = null;
let onDocClick = null;
let onKeydown = null;
let onContentReplaced = null;

const bodyHas = (cls) => document.body.classList.contains(cls);
const bodySet = (cls, on) => document.body.classList.toggle(cls, on);

const syncDrawerAria = () => {
  const btn = document.querySelector(SEL_DRAWER_TOGGLE);
  if (btn) btn.setAttribute('aria-expanded', String(bodyHas(DRAWER_OPEN)));
};

const closeDrawer = () => { bodySet(DRAWER_OPEN, false); syncDrawerAria(); };
const closeSearch = () => bodySet(SEARCH_OPEN, false);

const toggleDrawer = () => {
  bodySet(DRAWER_OPEN, !bodyHas(DRAWER_OPEN));
  syncDrawerAria();
};

const toggleSearch = () => {
  const open = !bodyHas(SEARCH_OPEN);
  bodySet(SEARCH_OPEN, open);
  if (open) {
    const input = document.querySelector('[data-search-input]');
    // 下一帧再聚焦：等 CSS 切换到展开态（input 由 display:none 恢复可见）
    if (input) requestAnimationFrame(() => input.focus());
  }
};

const onClick = (event) => {
  // 汉堡开关
  if (event.target.closest(SEL_DRAWER_TOGGLE)) { toggleDrawer(); return; }
  // 放大镜开关：本身位于 [data-search] 内，须先于下面的“区域内不收起”判断
  if (event.target.closest(SEL_SEARCH_TOGGLE)) { toggleSearch(); return; }
  // 抽屉内点击链接 → 收抽屉（SPA 切页后不残留侧栏悬浮态）
  if (bodyHas(DRAWER_OPEN) && event.target.closest('.xhs-sidenav a')) {
    closeDrawer();
    return;
  }
  // 抽屉打开时点击抽屉外任意处 → 收抽屉。抽屉遮罩为纯视觉层
  // （pointer-events:none，不让全屏 fixed 层占用触摸滚动链），关闭判定只能
  // 由 document 级点击承担；点击其它顶栏按钮（如搜索）也属“抽屉外”，一并收起
  if (bodyHas(DRAWER_OPEN) && !event.target.closest('.xhs-sidenav')) {
    closeDrawer();
    return;
  }
  // 点击搜索区外任意处 → 收起展开的搜索
  if (bodyHas(SEARCH_OPEN) && !event.target.closest(SEL_SEARCH_UI)) closeSearch();
};

const onKey = (event) => {
  if (event.key !== 'Escape') return;
  if (bodyHas(DRAWER_OPEN)) closeDrawer();
  if (bodyHas(SEARCH_OPEN)) closeSearch();
};

const ensureBackdrop = () => {
  if (backdrop) return;
  backdrop = document.createElement('div');
  backdrop.className = 'xhs-nav-backdrop';
  backdrop.setAttribute('aria-hidden', 'true');
  // 遮罩为纯视觉层（CSS 侧 pointer-events:none），不挂任何事件；
  // 点击抽屉外关闭由 document 级 onClick 判定
  document.body.appendChild(backdrop);
};

/** 换页后同步左侧主导航常驻状态（§7.17 常驻模式）：
   · body.is-page / is-list：主导航显隐由风格层用这两个类控制（文章页隐藏、列表页显示），
     body 不随 swup 替换，须在此按新主体内容刷新；
   · 主导航 active 高亮：swup 只换 #main-content，侧栏保持旧页渲染的 active，按新 URL 重算。 */
const syncSidenav = () => {
  const main = document.querySelector('#main-content');
  // 文章主体判定用通用语义标签，不绑定具体风格类
  const isPage = !!(main && main.querySelector('article'));
  bodySet('is-page', isPage);
  bodySet('is-list', !isPage);
  const sidenav = document.querySelector(SEL_SIDENAV_MAIN);
  if (!sidenav) return;
  const current = window.location.pathname.replace(/\/+$/, '') || '/';
  sidenav.querySelectorAll('nav a[href]').forEach((a) => {
    // 仅比较同源 pathname：忽略协议/域名/hash/查询串
    const target = a.pathname.replace(/\/+$/, '') || '/';
    const on = target === current ? 'page' : false;
    a.classList.toggle('active', Boolean(on));
    if (on) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
};

/** 初始化：幂等（顶栏常驻 DOM，'theme:content-replaced' 由 swup 换页后派发，
    在此常驻监听而非随容器重建）；返回 { destroy }。 */
export const init = () => {
  ensureBackdrop();
  if (onContentReplaced) return { destroy: cleanup };
  onDocClick = onClick;
  onKeydown = onKey;
  document.addEventListener('click', onDocClick);
  document.addEventListener('keydown', onKeydown);
  onContentReplaced = syncSidenav;
  document.addEventListener('theme:content-replaced', onContentReplaced);
  return { destroy: cleanup };
};

/** 清理：移除监听与遮罩，恢复初始状态。 */
export const cleanup = () => {
  if (!onDocClick) return;
  document.removeEventListener('click', onDocClick);
  document.removeEventListener('keydown', onKeydown);
  onDocClick = null;
  onKeydown = null;
  if (onContentReplaced) {
    document.removeEventListener('theme:content-replaced', onContentReplaced);
    onContentReplaced = null;
  }
  if (backdrop) {
    backdrop.remove();
    backdrop = null;
  }
  bodySet(DRAWER_OPEN, false);
  bodySet(SEARCH_OPEN, false);
  syncDrawerAria();
};