---
title: "用 Markdown 列表绘制思维导图"
description: "演示 mindmap 短代码：把 Markdown 嵌套列表渲染为可交互、可折叠的思维导图"
date: 2026-12-29
published: 2026-12-29
tags: ["思维导图", "Markmap", "Markdown"]
categories: ["教程"]
---

# 用 Markdown 列表绘制思维导图

本页演示 `mindmap` 短代码：把 **Markdown 嵌套列表** 渲染为可交互思维导图（Markmap）。生成的 SVG 支持节点折叠、拖拽平移与滚轮缩放，配色随明暗主题自动切换。

## 用法

有两种写法，列表层级即思维导图的父子关系：

**写法一：短代码**（尖括号包裹，内部保留原始 Markdown）：

```text
{{</* mindmap */>}}
- 根节点
  - 子节点
    - 孙节点
{{</* /mindmap */>}}
```

**写法二：围栏代码块**（与 Mermaid 一致，语言标签为 `mindmap`）：

````text
```mindmap
- 根节点
  - 子节点
    - 孙节点
```
````

## 示例：主题能力地图

{{< mindmap >}}
- HugoMedia 主题
  - 内容
    - 文章（posts）
    - 收藏（collects）
    - 项目（projects）
  - 功能
    - KaTeX 数学公式
    - Mermaid 图表
    - Markmap 思维导图
    - 暗色主题
    - 多语言
  - 架构
    - swup SPA 换页
    - 按需加载 loader
    - 本地打包 vendor
{{< /mindmap >}}

## 示例：图表选型决策树

{{< mindmap >}}
- 选择图表工具
  - 流程图 / 时序图
    - 用 Mermaid
  - 思维导图 / 大纲
    - 用 Markmap
  - 数学公式
    - 用 KaTeX
{{< /mindmap >}}

## 示例：代码块写法

```mindmap
- 代码块写法
  - 与 Mermaid 一致
  - 同样按需加载
  - 支持折叠 / 缩放 / 拖拽
```

## 说明

> 思维导图内层保留原始 Markdown，由前端 Markmap 解析为树结构；节点内支持 `代码`、**加粗**、[链接](https://markmap.js.org/) 等内联 Markdown 语法。注意：`mindmap` 短代码内不要嵌套其它短代码。