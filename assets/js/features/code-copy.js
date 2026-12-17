/* Phase 3 · features/code-copy.js — 代码块复制按钮
   为每个 .highlight 注入复制按钮（若尚未注入），点击复制高亮内容。
   支持 swup 内容替换后（页面重新渲染）重复调用而不会重复注入。 */
import { $, $$ } from '../core/dom-utils.js';

const HEAD_CLASS = 'codeblock-head';
const BTN_CLASS = 'code-copy';

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (_e) {
    // fallback: 旧浏览器
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_e2) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }
}

/** 为 scope 内所有未处理的代码块注入复制按钮。 */
export const init = (scope = document) => {
  const blocks = $$('div.highlight', scope);
  blocks.forEach((block) => {
    // 跳过真·内层 wrapper：Hugo highlight 输出自带 <div class="highlight">，与
    // render-codeblock 外层外壳嵌套且无 data-lang。外层因带 data-lang 永不跳过，
    // 确保单行标题栏（语言名称 + Copy）总被注入、且只有一行。
    if (!block.hasAttribute('data-lang') && block.parentElement && block.parentElement.closest('.highlight')) return;
    if (block.querySelector(`.${BTN_CLASS}`)) return;
    const pre = block.querySelector('pre');
    if (!pre) return;

    // 语言标签优先复用 render-codeblock 服务端直出的 .codeblock-head，
    // 保证其存在性不依赖 JS 注入；其它来源的代码块再动态补齐完整标题栏。
    let head = block.querySelector(`.${HEAD_CLASS}`);
    if (!head) {
      head = document.createElement('div');
      head.className = HEAD_CLASS;
      const langLabel = document.createElement('span');
      langLabel.className = 'codeblock-lang';
      langLabel.textContent = block.getAttribute('data-lang') || 'code';
      head.appendChild(langLabel);
      block.style.position = 'relative';
      block.insertBefore(head, block.firstChild);
    }

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = BTN_CLASS;
    btn.textContent = 'Copy';
    btn.setAttribute('aria-label', 'Copy code to clipboard');
    btn.addEventListener('click', async (event) => {
      btn.textContent = 'Copying…';
      const ok = await copyText(pre.textContent);
      btn.textContent = ok ? 'Copied' : 'Failed';
      btn.classList.toggle('copied', ok);
      setTimeout(() => {
        btn.textContent = 'Copy';
        btn.classList.remove('copied');
      }, 1600);
    });
    head.appendChild(btn);
  });
};