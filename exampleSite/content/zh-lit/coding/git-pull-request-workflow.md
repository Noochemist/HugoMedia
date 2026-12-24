---
title: "Git Pull Request 實戰：從建立至合併"
date: 2026-11-25
author: Noo alchemist
slug: "git-pull-request-workflow"
tags: ["Git", "GitHub", "Pull Request", "程式碼審查"]
categories: ["開發"]
description: "面向初學者介紹 Pull Request 之概念、建立、審查、合併策略、衝突處理，及個人開發者如何於同一倉庫使用 PR。"
---

# Git Pull Request 實戰：從建立至合併

## 日常命令速查

設吾等以 GitHub 為主要 PR 平台，功能分支為 `feature/my-feature`。

```bash
# 1. 更新主分支
git switch main
git pull github main

# 2. 建立功能分支
git switch -c feature/my-feature

# 3. 開發並提交
git add .
git commit -m "feat: implement my feature"

# 4. 推送功能分支
git push -u github feature/my-feature

# 5. 於 GitHub 建立 PR
#    Base: main
#    Compare: feature/my-feature

# 6. PR 合併完成後更新本地 main
git switch main
git pull github main

# 7. 同步其他遠端
git push gitee main
git push gitcode main

# 8. 刪除本地功能分支
git branch -d feature/my-feature

# 9. 刪除遠端功能分支（可選）
git push github --delete feature/my-feature
```

> 本文設 `github` 為主要 PR 與合併平台，`gitee`、`gitcode` 為用於同步之其他遠端倉庫。

---

## 1. 何謂 Pull Request？

Pull Request，通常簡稱 PR，乃 GitHub 等程式碼託管平台所提供之一種程式碼審查與整合機制。

當吾等於一分支上完成開發，冀將此諸修改整合入另一分支時，可建立 Pull Request。

例如：

```text
main
  |
  +-- feature/my-feature
```

吾等於 `feature/my-feature` 中完成功能開發，冀將其合併入 `main`。

此時可建立 PR：

```text
feature/my-feature
       |
       v
   Pull Request
       |
       v
      main
```

PR 之主要作用：

- 展示兩分支間之差異。
- 俾其他開發者審查程式碼。
- 討論程式碼之實作。
- 檢查提交記錄。
- 執行自動化測試。
- 將修改整合入目標分支。

### PR 為 Git 命令否？

非也。

Git 本身提供分支、提交、合併等功能。

Pull Request 則為 GitHub、GitCode 等平台所提供之協作流程。

Git 中之基礎操作包括：

```bash
git branch
git switch
git commit
git merge
git push
```

PR 通常於 GitHub 網站上完成建立、審查與合併。

---

## 2. Pull Request 之基本原理

PR 通常涉及兩分支：

- Base：目標分支。
- Compare / Head：來源分支。

例如：

```text
Base:      main
Compare:   feature/my-feature
```

此表吾等冀將 `feature/my-feature` 中之修改整合入 `main`。

### PR 之方向

```mermaid
flowchart LR
    A["main：目標分支"] --> C["Pull Request"]
    B["feature/my-feature：來源分支"] --> C
    C --> D["合併至 main"]
```

純文本：

```text
feature/my-feature
        |
        |
        v
   Pull Request
        |
        v
       main
```

PR 非徒將程式碼上傳至伺服器，乃提供一專門之整合過程。

PR 合併之前，來源分支與目標分支仍為獨立之分支。

---

## 3. 何以使用 Pull Request？

縱為個人開發者，亦可使用 PR。

PR 不徒為多人協作之工具，亦可作一開發檢查之環節。

### 3.1 檢查程式碼變更

開發過程中，吾等或會：

- 改錯檔案。
- 遺漏某些修改。
- 不慎刪除內容。
- 引入不必要之程式碼。
- 改動與當前任務無關之部分。

PR 可使吾等於合併之前檢查完整之變更。

### 3.2 檢視程式碼差異

PR 通常展示：

```text
檔案名稱
   |
   +-- 新增之程式碼
   +-- 刪除之程式碼
   +-- 修改之程式碼
```

吾等可逐檔檢查。

### 3.3 記錄開發過程

PR 可保存：

- 功能說明。
- 修改目的。
- 討論記錄。
- 測試結果。
- 程式碼審查意見。
- 合併記錄。

此使 PR 成為一種項目記錄。

### 3.4 自動化測試

GitHub 可藉 Actions 等 CI 工具自動執行測試。

例如：

```mermaid
flowchart TD
    A["建立 PR"] --> B["觸發自動化檢查"]
    B --> C["執行測試"]
    C --> D["檢查結果"]
    D --> E["允許合併或繼續修復"]
```

PR 可於合併前發現部分問題。

---

## 4. 個人開發者如何建立 PR？

PR 不要求必有多名開發者，亦不要求使用 Fork。

個人開發者完全可於自己之同一倉庫中建立 PR。

例如：

```text
GitHub 倉庫：my-project

分支：
├── main
└── feature/my-feature
```

吾等於 `feature/my-feature` 上開發，完成後建立 PR：

```text
feature/my-feature
        |
        v
  建立 Pull Request
        |
        v
  Base: main
  Compare: feature/my-feature
        |
        v
  檢查變更
        |
        v
      Merge
        |
        v
       main
```

### 同一倉庫中之 PR

```mermaid
flowchart TD
    R["同一 GitHub 倉庫"] --> M["main"]
    R --> F["feature/my-feature"]
    F --> P["建立 PR"]
    M --> P
    P --> C["檢查變更"]
    C --> I["合併至 main"]
```

純文本：

```text
同一倉庫

main
  |
  +--------------------------+
                             |
feature/my-feature           |
  |                          |
  +---- Pull Request ---------+
               |
               v
             Merge
               |
               v
              main
```

此乃極適合個人開發之方式。

---

## 5. 建立 Pull Request 之完整過程

### 第一步：更新主分支

建立新功能之前，先更新主分支：

```bash
git switch main
git pull github main
```

此可減少基於過舊主分支開發之風險。

### 第二步：建立功能分支

```bash
git switch -c feature/my-feature
```

### 第三步：開發並提交

修改項目檔案：

```bash
git add .
git commit -m "feat: implement my feature"
```

若有多個開發階段，可作多次提交：

```bash
git add .
git commit -m "feat: add initial implementation"

git add .
git commit -m "fix: correct implementation"

git add .
git commit -m "docs: update documentation"
```

### 第四步：推送功能分支

```bash
git push -u github feature/my-feature
```

此步將本地功能分支上傳至 GitHub。

若為首次推送，`-u` 會建立本地分支與遠端分支間之跟蹤關係。

### 第五步：建立 PR

開啟 GitHub 倉庫。

通常可於倉庫頁面見到：

- Pull requests
- New pull request

點擊 New pull request。

選擇：

```text
Base:      main
Compare:   feature/my-feature
```

確認方向無誤。

### 第六步：填寫 PR 資訊

PR 通常包含：

- 標題。
- 描述。
- 修改內容。
- 測試情況。
- 關聯 Issue（若有）。

例如：

```text
Title:

Add dark mode support

Description:

This PR adds dark mode support to the theme.

Changes:
- Add dark mode styles
- Add theme toggle
- Update settings

Testing:
- Tested in Chrome
- Tested on mobile layout
```

### 第七步：檢查 Diff

建立 PR 後，重點檢查：

- 修改了哪些檔案？
- 新增了哪些內容？
- 刪除了哪些內容？
- 是否有意外修改？
- 是否有明顯錯誤？
- 是否完成測試？

### 第八步：合併 PR

確認修改符合預期後，選擇合併方式並執行 Merge。

合併後，目標分支 `main` 即包含功能分支之修改。

---

## 6. PR 中之 Base 與 Compare

於 GitHub 建立 PR 時，最要者為理解 Base 與 Compare。

### Base

Base 為目標分支。

即冀將修改合併入何分支。

例如：

```text
Base: main
```

### Compare

Compare 為來源分支。

其包含吾等冀整合入 Base 中之修改。

例如：

```text
Compare: feature/my-feature
```

### 正確之方向

```text
Base:      main
Compare:   feature/my-feature
```

意即：

```text
feature/my-feature
          |
          v
         main
```

### 若選反當如何？

例如：

```text
Base:      feature/my-feature
Compare:   main
```

此表平台將比較 `main` 相對 `feature/my-feature` 之差異，並擬將 `main` 之修改合入功能分支。

此通常非吾等所欲之方向。

建立 PR 時，務必檢查 Base 與 Compare。

---

## 7. PR 合併策略

GitHub 通常提供數種合併方式。

### 7.1 Merge commit

保留功能分支之提交歷史，並建立一合併提交。

```text
main:      A---B-------M
               \      /
feature:        C---D
```

合併提交 `M` 記錄兩條歷史之整合。

優點：

- 保留分支開發過程。
- 可清楚見到合併節點。
- 歷史結構較為完整。

缺點：

- 提交歷史或更為複雜。
- 合併提交數量或較多。

### 7.2 Squash and merge

將功能分支之多個提交壓縮成一提交，再合入主分支。

```text
feature:   C---D---E
             |
          多個提交

main:      A---B---S
                  |
               一個提交
```

此處 `S` 為壓縮後之提交。

優點：

- 主分支歷史簡潔。
- 功能通常對應一主線提交。
- 不保留功能分支上之每個獨立提交。

缺點：

- 功能分支上之原始提交結構不會以原樣現於主分支歷史中。
- 之後繼續復用已 Squash 合併之分支時，需注意歷史關係。

### 7.3 Rebase and merge

將功能分支之提交重新應用到目標分支之最新提交之後。

示意：

```text
原始歷史：

main:      A---B
               \
feature:        C---D
```

Rebase 後：

```text
main:      A---B---C'---D'
```

`C'`、`D'` 為重新生成之提交，通常與原始 `C`、`D` 之提交 ID 不同。

優點：

- 主線歷史較為直線。
- 無需保留傳統之合併節點。

缺點：

- 會改變提交歷史。
- 對已共享之提交歷史進行 Rebase 需謹慎。

### 三種策略比較

| 合併方式 | 主線歷史 | 是否保留分支合併節點 |
|---|---|---|
| Merge commit | 保留分叉與整合結構 | 是 |
| Squash and merge | 功能通常壓縮為一提交 | 否 |
| Rebase and merge | 重排為較直線之歷史 | 通常否 |

於個人項目：

- 欲保留完整之分支開發過程，可用 Merge commit。
- 欲使主分支歷史簡潔，可用 Squash and merge。
- 欲使提交歷史更直線，可考慮 Rebase and merge。

---

## 8. PR 中之衝突如何處理？

PR 或現衝突。

例如：

```text
main:      A---B---X
               \
feature:        C---Y
```

若主分支與功能分支修改了相同內容，Git 或無法自動合併。

GitHub 會顯示類似：

```text
This branch has conflicts that must be resolved.
```

### 8.1 於本地解決衝突

先切換至功能分支：

```bash
git switch feature/my-feature
```

取得遠端最新資訊：

```bash
git fetch github
```

將遠端主分支合併至功能分支：

```bash
git merge github/main
```

若發生衝突，Git 會提示需處理之檔案。

### 8.2 檢視衝突

```bash
git status
```

開啟衝突檔案，或見：

```text
<<<<<<< HEAD
功能分支當前內容
=======
main 分支中之內容
>>>>>>> github/main
```

此處 `HEAD` 為當前所在分支之版本。

於此例中，當前所在為 `feature/my-feature`，故 `HEAD` 對應功能分支。

### 8.3 解決衝突

人工編輯檔案：

- 保留功能分支內容。
- 保留主分支內容。
- 或將兩部分內容結合。

然後刪除衝突標記。

### 8.4 提交解決結果

```bash
git add .
git commit
```

### 8.5 推送更新

```bash
git push github feature/my-feature
```

GitHub 上之 PR 會更新。

### 衝突解決流程

```mermaid
flowchart TD
    A["PR 出現衝突"] --> B["切換至 feature"]
    B --> C["取得 github 最新資訊"]
    C --> D["合併 github/main"]
    D --> E["解決衝突"]
    E --> F["git add"]
    F --> G["git commit"]
    G --> H["git push"]
    H --> I["更新 PR"]
```

純文本：

```text
PR 衝突
   |
   v
切換 feature
   |
   v
fetch 遠端
   |
   v
merge 遠端 main
   |
   v
解決衝突
   |
   v
add + commit
   |
   v
push feature
   |
   v
PR 更新
```

---

## 9. PR 合併之後，如何同步其他遠端倉庫？

設吾等使用三個遠端倉庫：

```text
github
gitee
gitcode
```

GitHub 為主要之 PR 平台。

Gitee 與 GitCode 用於同步。

### 9.1 PR 合併僅會更新 GitHub

當吾等於 GitHub 上合併 PR 時：

```text
GitHub main
```

會更新。

但：

```text
Gitee main
GitCode main
```

不會自動更新。

### 9.2 同步流程

```mermaid
flowchart TD
    A["本地 feature"] --> B["Push 至 GitHub"]
    B --> C["建立 PR"]
    C --> D["GitHub 合併"]
    D --> E["GitHub main 更新"]
    E --> F["Pull 至本地 main"]
    F --> G["Push 至 Gitee"]
    F --> H["Push 至 GitCode"]
```

純文本：

```text
本地 feature
      |
      v
  Push GitHub
      |
      v
  建立 PR
      |
      v
 GitHub Merge
      |
      v
GitHub main 更新
      |
      v
本地 main pull
      |
      +----> Push Gitee
      |
      +----> Push GitCode
```

### 9.3 同步命令

PR 合併完成後：

```bash
git switch main
git pull github main
```

將 GitHub 上已合併之主分支同步至本地。

然後：

```bash
git push gitee main
git push gitcode main
```

如此即將主分支更新同步至其他遠端倉庫。

### 9.4 何以不逕將功能分支推送至其他遠端之 main？

若 PR 尚未合併，吾等不應隨意將未經整合之功能分支直接推送至其他遠端之主分支。

此或導致：

- 主分支內容不一致。
- 提交歷史不一致。
- 其他遠端主分支提前包含未完成內容。
- 後續同步產生複雜問題。

更簡之方式為：

```text
GitHub PR 合併
       |
       v
GitHub main
       |
       v
同步至本地 main
       |
       v
同步至其他遠端 main
```

以 GitHub 為主要整合平台，其他遠端為同步副本。

---

## 10. 合併後刪除功能分支

PR 合併完成後，通常可刪除功能分支。

### 10.1 刪除本地分支

```bash
git branch -d feature/my-feature
```

### 10.2 刪除遠端分支

```bash
git push github --delete feature/my-feature
```

若其他遠端亦存在該功能分支：

```bash
git push gitee --delete feature/my-feature
git push gitcode --delete feature/my-feature
```

### 10.3 GitHub 上刪除來源分支

GitHub 於 PR 合併完成後，通常提供刪除來源分支之操作。

若用該選項，GitHub 上之功能分支即被刪除。

然本地分支仍需單獨清理：

```bash
git branch -d feature/my-feature
```

---

## 11. 個人開發者之完整 PR 工作流

設吾等有：

```text
main
feature/my-feature
```

並且：

```text
github：主要 PR 平台
gitee：同步遠端
gitcode：同步遠端
```

### 完整流程

```mermaid
flowchart TD
    A["更新 main"] --> B["建立 feature"]
    B --> C["開發與提交"]
    C --> D["Push feature 至 GitHub"]
    D --> E["建立 PR"]
    E --> F["檢查 Diff"]
    F --> G["測試與審查"]
    G --> H["合併 PR"]
    H --> I["Pull GitHub main"]
    I --> J["Push Gitee main"]
    I --> K["Push GitCode main"]
    J --> L["清理 feature"]
    K --> L
```

純文本：

```text
更新 main
   |
   v
建立 feature
   |
   v
開發、提交
   |
   v
Push GitHub
   |
   v
建立 PR
   |
   v
檢查 Diff
   |
   v
測試與審查
   |
   v
Merge
   |
   v
Pull GitHub main
   |
   +----> Push Gitee
   |
   +----> Push GitCode
   |
   v
清理 feature
```

### 命令彙總

```bash
# 更新主分支
git switch main
git pull github main

# 建立功能分支
git switch -c feature/my-feature

# 開發並提交
git add .
git commit -m "feat: implement my feature"

# 推送功能分支
git push -u github feature/my-feature

# 於 GitHub 建立 PR
# Base: main
# Compare: feature/my-feature

# PR 合併完成後
git switch main
git pull github main

# 同步其他遠端
git push gitee main
git push gitcode main

# 刪除本地功能分支
git branch -d feature/my-feature

# 刪除遠端功能分支
git push github --delete feature/my-feature
```

---

## 總結

Pull Request 乃整合、審查與記錄程式碼之一種工作流程。

於個人開發者，PR 同具價值。

其可助吾等：

1. 分開發與整合。
2. 合併前檢查修改。
3. 檢視程式碼差異。
4. 記錄開發過程。
5. 執行自動化測試。
6. 保持主分支相對穩定。

個人項目無需複雜之協作結構，亦無需 Fork 或第二帳號。

一倉庫、一 `main` 分支、一功能分支，即可完整使用 PR 工作流。

於同時維護 GitHub、Gitee 與 GitCode 之個人開發者，可採：

- GitHub：主要開發與 PR 合併平台。
- Gitee：同步倉庫。
- GitCode：同步倉庫。

PR 合併後，先更新本地 `main`，再推送至其他遠端倉庫。

此乃一種簡單、清晰且易於維護之個人開發流程。