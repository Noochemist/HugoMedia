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
const SEL_SIDENAV = '.xhs-sidenav';
const SEL_SIDENAV_MAIN = '#xhs-sidenav-main';
// 左滑收抽屉手势阈值：横向位移超过 SWIPE_DX 且横向显著大于纵向才判左滑（纵向滚动不触发）
const SWIPE_DX = 40;
const SWIPE_RATIO = 1.2;

let backdrop = null;
let onDocClick = null;
let onDocCaptureClick = null;
let onKeydown = null;
let onContentReplaced = null;
let onDocSwipeStart = null;
let onDocSwipeMove = null;
let onDocSwipeEnd = null;
let swipe = null; // 进行中的抽屉手势 { id, x, y }（id 为 touch.identifier）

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

/** 抽屉打开时，点击抽屉外区域应「只收抽屉、不触发跳转」（误触防护）。
    swup v4 的全局点击委托挂在 document 冒泡阶段且不检查 defaultPrevented，
    若仅 preventDefault，同一次点击仍会冒泡到 swup 触发整页 SPA 导航（误触进入
    文章页）；故在捕获阶段（document 最先命中）就地 stopPropagation 终结传播，
    使点击根本触碰不到 swup 委托与卡片链接的默认导航。
    只吞「链接」类点击：顶栏按钮（深色/语言/视图切换等）交冒泡阶段正常处理，
    不吞其自身功能；抽屉内点击亦交冒泡阶段（导航/目录锚点照常，仅收抽屉）。 */
const onClickCapture = (event) => {
  if (!bodyHas(DRAWER_OPEN)) return;
  const t = event.target;
  if (!t || typeof t.closest !== 'function') return;
  // 抽屉/搜索开关：交冒泡阶段 onClick 正常开合
  if (t.closest(SEL_DRAWER_TOGGLE) || t.closest(SEL_SEARCH_TOGGLE)) return;
  // 抽屉内：交冒泡阶段处理
  if (t.closest(SEL_SIDENAV)) return;
  // 抽屉外命中链接：吞掉本次点击、仅收抽屉（阻止误触进入文章页）
  if (t.closest('a[href]')) {
    event.preventDefault();
    event.stopPropagation();
    closeDrawer();
  }
};

/** 左滑收抽屉：页面任意位置起势的水平左滑手势（多指仅取第一根触点）。
    纵向滚动不触发（位移横向显著大于纵向才判左滑）。
    用 touch 事件而非 pointer 事件：iOS Safari 对 body 级 touch-action:pan-y
    的生效并不可靠，横向手势起势在正文区常被浏览器滚动接管并触发 pointercancel，
    起势坐标随之丢失，导致文章页只能在抽屉邻域判到左滑。touch 事件在浏览器
    竖向滚动并行发生时仍持续上报真实触点坐标，touchmove 实时读取横向位移，
    任意位置左滑均可稳定判到并收起抽屉。 */
const touchById = (event, id) => {
  // touchstart/touchmove 优先取 changedTouches（本次变化的触点），
  // 不足时回退 touches（当前仍在屏触点）；touchend/touchcancel 仅剩 changedTouches
  const list = event.changedTouches && event.changedTouches.length
    ? event.changedTouches
    : event.touches;
  if (!list) return null;
  for (let i = 0; i < list.length; i++) if (list[i].identifier === id) return list[i];
  return null;
};

const onSwipeStart = (event) => {
  if (!bodyHas(DRAWER_OPEN)) return;
  const t = event.changedTouches && event.changedTouches[0];
  if (!t) return;
  swipe = { id: t.identifier, x: t.clientX, y: t.clientY };
};

const onSwipeMove = (event) => {
  if (!swipe) return;
  const t = touchById(event, swipe.id);
  if (!t) return;
  const dx = t.clientX - swipe.x;
  const dy = t.clientY - swipe.y;
  if (dx < -SWIPE_DX && Math.abs(dx) > Math.abs(dy) * SWIPE_RATIO) {
    swipe = null;
    closeDrawer();
  }
};

const onSwipeEnd = (event) => {
  if (swipe && touchById(event, swipe.id)) swipe = null;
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
  onDocCaptureClick = onClickCapture;
  onKeydown = onKey;
  onDocSwipeStart = onSwipeStart;
  onDocSwipeMove = onSwipeMove;
  onDocSwipeEnd = onSwipeEnd;
  document.addEventListener('click', onDocClick);
  document.addEventListener('click', onDocCaptureClick, true);
  document.addEventListener('keydown', onKeydown);
  document.addEventListener('touchstart', onDocSwipeStart);
  document.addEventListener('touchmove', onDocSwipeMove, { passive: true });
  document.addEventListener('touchend', onDocSwipeEnd);
  document.addEventListener('touchcancel', onDocSwipeEnd);
  onContentReplaced = syncSidenav;
  document.addEventListener('theme:content-replaced', onContentReplaced);
  return { destroy: cleanup };
};

/** 清理：移除监听与遮罩，恢复初始状态。 */
export const cleanup = () => {
  if (!onDocClick) return;
  document.removeEventListener('click', onDocClick);
  document.removeEventListener('click', onDocCaptureClick, true);
  document.removeEventListener('keydown', onKeydown);
  document.removeEventListener('touchstart', onDocSwipeStart);
  document.removeEventListener('touchmove', onDocSwipeMove);
  document.removeEventListener('touchend', onDocSwipeEnd);
  document.removeEventListener('touchcancel', onDocSwipeEnd);
  onDocClick = null;
  onDocCaptureClick = null;
  onKeydown = null;
  onDocSwipeStart = null;
  onDocSwipeMove = null;
  onDocSwipeEnd = null;
  swipe = null;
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