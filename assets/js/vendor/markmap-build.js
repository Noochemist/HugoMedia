/* vendor/markmap-build.js — 由 js.Build 打包 Markmap 到本地，替代 unpkg CDN。
   暴露 window.markmap（含 Transformer / Markmap），供 features/mindmap.html loader 使用。 */
import { Transformer } from 'markmap-lib';
import { Markmap } from 'markmap-view';

window.markmap = { Transformer, Markmap };