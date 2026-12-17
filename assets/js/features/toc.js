/* Phase 3 · features/toc.js — 目录交互：折叠/展开 + 滚动高亮（scrollspy）
   对**全部** .toc 生效——桌面左栏与窄屏抽屉由同一 partial 输出，两处均覆盖：
   1) 含嵌套标题的父项注入折叠按钮（默认全部折叠，标题栏按钮可批量展开/折叠全部；
      aria-expanded 控制显隐与箭头）；
   2) 监听滚动，高亮当前可见章节对应的目录链接（is-active + aria-current）；
   3) 高亮项的链接就近滚入所在可滚动容器（目录随文章位置自行滚动到相应位置）。
   需在内容可用时调用 init()；swup 内容替换后需重新调用（见 features/index.js）。 */
import { $, $$ } from '../core/dom-utils.js';

/** 语言前缀（折叠按钮无障碍文案用）。 */
const isZh = () => (document.documentElement.lang || '').toLowerCase().startsWith('zh');

/** 设置单个折叠按钮的展开状态（含无障碍文案）。 */
const setToggleState = (btn, open) => {
  btn.setAttribute('aria-expanded', String(open));
  btn.setAttribute(
    'aria-label',
    open
      ? isZh() ? '折叠子标题' : 'Collapse subsections'
      : isZh() ? '展开子标题' : 'Expand subsections'
  );
};

/** 按全部折叠按钮的实际状态同步标题栏「全部折叠/展开」按钮的图标与文案。 */
const syncAllToggleState = (toc) => {
  const btn = toc.querySelector('.toc-expand-all');
  if (!btn) return;
  const toggles = toc.querySelectorAll('.toc-toggle');
  if (!toggles.length) {
    btn.hidden = true; // 无子级目录时标题栏按钮无意义，隐藏
    return;
  }
  btn.hidden = false;
  const allOpen = [...toggles].every((b) => b.getAttribute('aria-expanded') === 'true');
  btn.setAttribute('aria-expanded', String(allOpen));
  btn.setAttribute(
    'aria-label',
    allOpen
      ? isZh() ? '折叠全部子标题' : 'Collapse all subsections'
      : isZh() ? '展开全部子标题' : 'Expand all subsections'
  );
};

/** 为每个含子列表的 <li> 注入折叠按钮（默认折叠；幂等，重复调用不重复注入），
   并绑定标题栏「全部折叠/展开」按钮。 */
const installToggles = (toc) => {
  toc.querySelectorAll('li').forEach((li) => {
    if (!li.querySelector(':scope > ul')) return;
    if (li.querySelector(':scope > button.toc-toggle')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'toc-toggle';
    btn.setAttribute('aria-expanded', 'false'); // 默认全部折叠
    btn.setAttribute('aria-label', isZh() ? '展开子标题' : 'Expand subsections');
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      setToggleState(btn, !open);
      syncAllToggleState(toc);
    });
    li.insertBefore(btn, li.firstChild);
    // 至此已完成：li 内顺序 = <button.toc-toggle> + <a> + <ul>；
    // 箭头文字槽由 .toc a 统一 padding-left 预留，无需额外类名让位。
  });
  const allBtn = toc.querySelector('.toc-expand-all');
  if (allBtn && !allBtn.dataset.bound) {
    allBtn.dataset.bound = 'true';
    allBtn.addEventListener('click', () => {
      const allOpen = allBtn.getAttribute('aria-expanded') === 'true';
      toc.querySelectorAll('.toc-toggle').forEach((b) => setToggleState(b, !allOpen));
      syncAllToggleState(toc);
    });
  }
  syncAllToggleState(toc);
};

/** 把高亮链接滚到所在滚动容器的可视区上部（对齐到头部留空，随阅读位置同向），
   而非「越界才拉回底部」——既避免被固定页脚遮挡（配合 A 让位），
   也让「正文标题在页面顶端 → 目录高亮也在可视区上部」不再错配。 */
const revealInContainer = (link) => {
  // 左右两栏已同构：滚动区统一为 .toc-frame-scroll（面包屑钉头在区外、
  // 目录标题在区内 sticky 钉顶）；独立 .toc--sticky（非栏内兜底场景）仍滚自身容器。
  const sc = link.closest('.toc-frame-scroll, .toc--sticky');
  if (!sc) return;
  const r = sc.getBoundingClientRect();
  if (!r.height || !r.width) return; // 隐藏（display:none）时 rect 全 0，跳过
  const l = link.getBoundingClientRect();
  if (!l.height) return;
  // 对齐目标：高亮项顶部落在可视区内距顶约 1/5 高（限 32px），给上方留呼吸
  const headroom = Math.min(r.height * 0.2, 32);
  const target = sc.scrollTop + (l.top - r.top) - headroom;
  sc.scrollTop = Math.max(0, Math.min(target, sc.scrollHeight - r.height));
};

/** 滚动自动展开：沿高亮链接的 li 祖先链向上，把所有含折叠按钮的父项
   逐个展开（aria-expanded 置 true），使被折叠祖先隐藏的目标目录项变为可见。
   已展开的父项（aria-expanded 已是 true）跳过，幂等、开销小。 */
const expandAncestors = (link) => {
  let li = link.closest('li');
  let changed = false;
  while (li) {
    const toggle = li.querySelector(':scope > button.toc-toggle');
    if (toggle && toggle.getAttribute('aria-expanded') !== 'true') {
      setToggleState(toggle, true);
      changed = true;
    }
    li = li.parentElement?.closest('li');
  }
  return changed;
};

/** 收集正文标题与目录链接，注入折叠；开启滚动监听。 */
export const init = (scope = document) => {
  const tocs = $$('.toc', scope);
  if (!tocs.length) return;
  const content = $('.post-content, article .content, article, main', scope);
  if (!content) return;

  const links = [];
  tocs.forEach((toc) => {
    installToggles(toc);
    links.push(...$$('a[href^="#"]', toc));
  });
  if (!links.length) return;

  const ids = [...new Set(
    links
      .map((a) => a.getAttribute('href').slice(1))
      .filter((id) => id && document.getElementById(id))
  )];

  const setActive = (id) => {
    links.forEach((a) => {
      const on = a.getAttribute('href') === `#${id}`;
      a.classList.toggle('is-active', on);
      if (on) {
        a.setAttribute('aria-current', 'true');
        // 滚动自动展开：目标项若被折叠祖先隐藏，先展开（含标题栏状态同步）再定位
        if (expandAncestors(a)) {
          const toc = a.closest('.toc');
          if (toc) syncAllToggleState(toc);
        }
        revealInContainer(a);
      } else {
        a.removeAttribute('aria-current');
      }
    });
  };

  const onScroll = () => {
    const marker = Math.min(window.innerHeight * 0.35, 200);
    let current = null;
    for (const id of ids) {
      const node = document.getElementById(id);
      if (node && node.getBoundingClientRect().top <= marker) current = id;
    }
    if (current) setActive(current);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  return {
    destroy() {
      window.removeEventListener('scroll', onScroll);
    },
    setActive,
  };
};