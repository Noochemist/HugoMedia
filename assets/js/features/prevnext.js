/* Phase 3 · features/prevnext.js — 文章页上下篇导航交互（电话/窄屏：命中中央区域切换 UI 显隐）
   常驻模块（body 级类 + document 委托，不依赖容器内 DOM 存活）：
   · 窄屏（≤768px）点击正文中央区域（非交互元素、非选择文本）
     → 切换 body.chrome-hidden：CSS 负责隐藏/显示 上下篇箭头 + 顶部导航 + 底部 Footer
   · 回顶部按钮（.page-totop，窄屏专属）同属本家族：点击平滑回顶，
     chrome-hidden 时 CSS 令其下移占据页脚位置；命中按钮不触发显隐切换
   · 箭头/顶栏/页脚/抽屉/链接/按钮等交互元素上的点击不触发切换
   · SPA 内容替换后重置为显示态（theme:content-replaced）
   宽屏不做任何事（上下篇按钮正常可点击，不隐藏 UI）。 */
const toggleBody = (on) => document.body.classList.toggle('chrome-hidden', on);
const NARROW = '(max-width: 768px)';

/** 交互元素：点击它们不切换显隐（自身需要维持可点性/被各自关闭逻辑接管）。 */
const INTERACTIVE =
  'a, button, [role="button"], input, select, textarea, label, ' +
  'header[data-floating-nav], footer, .page-prevnext__link, .page-totop, .xhs-sidenav';

const onClick = (e) => {
  if (!window.matchMedia(NARROW).matches) return;             // 仅窄屏交互
  // 仅文章页（上下篇导航或回顶部按钮任一在场即为文章页）切换
  const nav = document.querySelector('.page-prevnext') || document.querySelector('.page-totop');
  if (!nav) return;
  if (!(e.target instanceof Element)) return;
  if (e.target.closest(INTERACTIVE)) return;                  // 交互元素不切换
  // 拖选文本过程中不触发（选择结束时浏览器会再派发一次 null 选择点击）
  const sel = window.getSelection && window.getSelection();
  if (sel && String(sel).length) return;
  if (document.body.classList.contains('nav-drawer-open')) return; // 抽屉打开中
  if (document.body.classList.contains('search-open')) return;     // 搜索展开中
  toggleBody(!document.body.classList.contains('chrome-hidden'));
};

let bound = false;
let onReplaced = null;

/* ── 触屏按压反馈（上下篇箭头 + 回顶部 共用）──
   触屏极短点按下 :active 可能根本不绘制帧，按压「看不见」；
   pointerdown 同步加 .is-pressed 类 → CSS 立即变亮（快进 80ms、慢出 0.3s），
   pointerup/cancel 移除。用 pressedEl 显式追踪，防止指针滑出漏移除导致粘滞。 */
const PRESS_SURFACES = '.page-prevnext__link, .page-totop';
let pressedEl = null;
const pressOn = (e) => {
  if (e.button !== 0) return;                                  // 仅主键（左键/单指触摸）
  const el = e.target.closest(PRESS_SURFACES);
  if (!el) return;
  pressedEl = el;
  pressedEl.classList.add('is-pressed');
};
const pressOff = () => {
  if (!pressedEl) return;
  pressedEl.classList.remove('is-pressed');
  pressedEl = null;
};

/** 回顶部：点击 .page-totop（窄屏专属）平滑滚回顶部；尊重系统减少动效偏好。
   按钮已列入 INTERACTIVE，本命中不会触发上方显隐切换。
   指针点击后用 blur() 收掉残留在按钮上的焦点（Chrome/Android 点按会命中
   :focus-visible 描边环），确保回到未点击的半透明态；键盘激活（detail=0）保留焦点。 */
const onTotopClick = (e) => {
  const btn = e.target.closest('[data-totop]');
  if (!btn) return;
  const reduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  if (e.detail > 0) btn.blur();
};

/** 唯一入口：一次性全局绑定（幂等）；换页后由 initOnce 保持常驻。 */
export function init() {
  if (bound) return;
  bound = true;
  document.addEventListener('click', onClick);
  document.addEventListener('click', onTotopClick);
  document.addEventListener('pointerdown', pressOn);
  document.addEventListener('pointerup', pressOff);
  document.addEventListener('pointercancel', pressOff);
  document.addEventListener('pointerleave', pressOff);         // 指针滑出页面兜底移除
  onReplaced = () => {
    toggleBody(false);
    pressOff();
  };                                                           // 换页总是先显示 UI
  document.addEventListener('theme:content-replaced', onReplaced);
}

/** SPA 离开时清理（当前未接别的框架路由，保留接口位）。 */
export function destroy() {
  if (!bound) return;
  bound = false;
  document.removeEventListener('click', onClick);
  document.removeEventListener('click', onTotopClick);
  document.removeEventListener('pointerdown', pressOn);
  document.removeEventListener('pointerup', pressOff);
  document.removeEventListener('pointercancel', pressOff);
  document.removeEventListener('pointerleave', pressOff);
  if (onReplaced) document.removeEventListener('theme:content-replaced', onReplaced);
  onReplaced = null;
  pressOff();
  toggleBody(false);
}