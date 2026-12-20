/* Phase 3 · features/pagination-jump.js — 分页跳转·通用兜底绑定
   常驻挂载（不随 infiniteScroll 开关生效/失效）：无论无限滚动开或关，
   输入页码「跳转」都应可用。

   - infiniteScroll=true：infinite.js 的 bindJump 在目标表单上直接监听
     submit（事件目标阶段先于文档冒泡阶段执行），并将表单标记为
     data-jump-handled="infinite"；本模块据此跳过，避免「就地平移 + 整页
     导航」双处理；
   - infiniteScroll=false：infinite.js 不加载，跳转表单无任何 JS 接管，
     原生提交会原地刷新当前页。本模块在此接管：读取页码 → 计算 URL →
     原生导航（与上一页/下一页链接 data-no-swup 的原生导航语义一致）。 */

let attached = false;

function onSubmit(event) {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const form = target.closest('[data-infinite-jump]');
  // 懒判断：仅当事件来源是该表单（submit 的目标恒为 form 本身）
  if (!form || form !== target) return;
  // 无限滚动在位接管该表单（infinite.js bindJump）：让位，防止双处理
  if (form.dataset.jumpHandled === 'infinite') return;

  // 通用兜底路径（infiniteScroll=false 等）：
  // 表单无 action，原生提交无导航效果，这里接管为「页码 → URL」原生跳转
  event.preventDefault();

  const nav = form.closest('[data-infinite-pagination]');
  const input = form.querySelector('[data-infinite-page-input]');
  const total = Number(nav && nav.getAttribute('data-total-pages')) || 1;
  const current = Number(nav && nav.getAttribute('data-current-page')) || 1;
  const targetPage = Math.min(
    Math.max(1, Math.round(Number((input && input.value) || current))),
    total
  );
  if (input) input.value = String(targetPage); // 规范化用户输入（越界截断）
  if (!nav || targetPage === current) return; // 无容器或已在目标页：无需导航

  const urls = (nav.getAttribute('data-page-urls') || '').trim().split(/\s+/);
  const url = urls[targetPage - 1];
  if (!url) return;
  window.location.assign(url);
}

/** 挂载：文档级委托事件，一次绑定全局生效（SPA 换页后无需重挂）。 */
export const init = () => {
  if (!attached) {
    attached = true;
    document.addEventListener('submit', onSubmit);
  }
  return { destroy: () => {} };
};