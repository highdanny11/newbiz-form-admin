# Admin Layout 基礎架構 開發計畫

## User Story

作為後台管理系統的開發者，我希望有一套完整的後台 Layout 基礎架構，以便後續功能頁面可以直接套用，而不需要每個頁面重複建立導覽與外框。

## Spec

### 功能需求

1. **Layout 結構**
   - 左側 Sidebar（含選單，填滿視窗高度）
   - 頂部 Header（左側收合按鈕、右側功能區）
   - 中央 Content 區域（切換頁面，右欄獨立捲動）
   - Header 下方麵包屑

2. **Sidebar**
   - 可手動收合（展開 240px / 收合 80px icon-only）
   - **收合按鈕在 Header 左側**（桌面版：`MenuFoldOutlined` / `MenuUnfoldOutlined`）
   - 收合狀態持久化（重新整理後保持）
   - 顯示選單項目，根據當前路由高亮
   - 填滿整個視窗高度（`height: 100vh`，選單區 `flex-1` 自動撐滿）

3. **Header**
   - 左側：桌面版收合按鈕 / 手機版漢堡按鈕
   - 右側：深夜模式切換（`BulbOutlined` / `BulbFilled`）、使用者 Avatar + dropdown

4. **麵包屑**
   - 放在 Header 下方
   - 根據 `route.matched` 與 `meta.title` 自動生成

5. **RWD**
   - 桌面（≥1024px）：Sidebar 推動內容
   - 手機（<1024px）：Sidebar 隱藏，Header 顯示漢堡按鈕，點擊後以 Drawer overlay 展開

6. **Layout 可抽換**
   - `route.meta.layout` 控制（`'default'` / `'blank'`）
   - `blank` layout 供登入頁等無導覽頁面使用

7. **主題色**
   - 主色：`#0093C1`、`#00A59B`
   - 深色：`#014865`（Sidebar / Header 背景）
   - 輔色：`#00D4F0`、`#30DAA2`、`#FF8933`、`#FFC94F`、`#E99385`、`#854591`

### 技術方案

| 項目 | 方案 |
|------|------|
| 路由 | unplugin-vue-router（檔案式，src/pages/） |
| 自動匯入 | unplugin-auto-import + unplugin-vue-components |
| 深夜模式 | `useDark()` (VueUse) + `a-config-provider` darkAlgorithm |
| RWD 偵測 | `useMediaQuery` (VueUse) |
| 狀態持久化 | Pinia + pinia-plugin-persistedstate |
| UI | Ant Design Vue 4 |
| 樣式 | Tailwind CSS 4 |

### Layout 高度架構

```
<a-layout height: 100vh; overflow: hidden>          ← 鎖住視窗高度
  <a-layout-sider>                                   ← 自動 stretch 到 100vh
    <.ant-layout-sider-children display:flex col>    ← CSS 覆寫（style.css）
      Logo（shrink-0）
      <div flex-1 overflow-y-auto>                   ← 選單區填滿並可獨立捲動
        <AppSidebar />
      </div>
  <a-layout overflow: hidden auto>                   ← 右欄可捲動
    <a-layout-header sticky top-0>
    <breadcrumb>
    <a-layout-content>
```

## Tasks

### 基礎設定
- [x] 更新 `vite.config.ts`（加入 VueRouter、AutoImport、Components、Tailwind）
- [x] 更新 `src/main.ts`（Pinia + persisted、Router）
- [x] 更新 `tsconfig.app.json`（加入 typed-router.d.ts）
- [x] 更新 `src/style.css`（Tailwind、class-based dark mode、sidebar flex 覆寫）

### 型別與狀態
- [x] 建立 `src/types/router.d.ts`（RouteMeta 型別擴充）
- [x] 建立 `src/stores/useUiStore.ts`（sidebar 收合 + mobile drawer 狀態）

### Layout 元件
- [x] 建立 `src/components/layout/AppBreadcrumb.vue`
- [x] 建立 `src/components/layout/AppHeader.vue`（含收合按鈕 prop/emit）
- [x] 建立 `src/components/layout/AppSidebar.vue`
- [x] 建立 `src/layouts/DefaultLayout.vue`（100vh 高度架構）
- [x] 建立 `src/layouts/BlankLayout.vue`

### 主題色
- [x] 更新 `src/App.vue`（ConfigProvider 品牌色 token + dark algorithm）
- [x] Sidebar/Header 背景：`#014865`；Logo 區：`#012d45`
- [x] 深夜模式 body 背景：`#071c2b`（`style.css`）

### App 入口
- [x] 更新 `src/App.vue`（layout 切換 + ConfigProvider）
- [x] 刪除 `src/components/HelloWorld.vue`

### Demo 頁面
- [x] 建立 `src/pages/index.vue`（Dashboard）
- [x] 建立 `src/pages/forms/index.vue`（表單列表）

## 已知問題與修正記錄

| 日期 | 問題 | 修正方式 |
|------|------|---------|
| 2026-06-04 | `MoonFilled`/`SunFilled` 不存在於 `@ant-design/icons-vue` | 改用 `BulbOutlined`/`BulbFilled` |
| 2026-06-04 | `useUiStore` runtime ReferenceError | `DefaultLayout.vue` 改為明確 import；`vite.config.ts` dirs 移除 `/**` |
| 2026-06-04 | Sidebar 未填滿視窗高度 | 外層 layout 改 `height: 100vh`；`style.css` 加 `.ant-layout-sider-children` flex 覆寫 |
| 2026-06-04 | 收合按鈕在 Sidebar 底部 | 移至 AppHeader 左側，使用 `MenuFoldOutlined`/`MenuUnfoldOutlined` |
| 2026-06-04 | 頁面底部純黑漏出 | `style.css` 加 `.dark body { background-color: #071c2b }` |
