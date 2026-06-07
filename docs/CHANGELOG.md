# CHANGELOG

所有版本變更記錄於此。格式遵循 [Keep a Changelog](https://keepachangelog.com/zh-TW/1.0.0/)，版本號遵循 [Semantic Versioning](https://semver.org/lang/zh-TW/)。

## [Unreleased]

---

## [0.3.0] - 2026-06-07

### Added
- **Abort Signal 支援**：`src/api/client.ts` FetchOptions 加入 `signal?: AbortSignal`，`http.get/post/put/delete` 及 `api.*` 方法全面支援請求取消
- **`useAbortable` composable**（`src/composables/useAbortable.ts`）：封裝 AbortController 生命週期，元件卸載時自動取消飛行中請求
- **Token 轉導頁**（`/redirect`）：URL 帶入 `?token=&to=` 完成自動登入後跳轉，支援 SSO / Magic Link 場景；非法 `to` 參數（非 `/` 開頭）顯示錯誤防止 Open Redirect
- **攔截器 Demo 頁**（`/demo/interceptor`）：7 步管道動畫（可模擬正常 / Abort / 401 / Zod 錯誤四種情境）+ 4 個程式碼範例 tab
- **Abort Demo 頁**（`/demo/abort`）：互動式示範，Start / Abort 按鈕 + 操作記錄 + 使用範例
- **後台列表 Demo 頁**（`/demo/list`）：Container / Presentational 元件分層架構
  - `SearchForm`：RWD 響應式、可展開/收合（CSS grid-template-rows 動畫）、新增按鈕整合
  - `ResultTable`：`customFilterDropdown`（自訂欄位搜尋）+ `filters`（Ant 內建狀態篩選）、server-side 分頁、切換頁自動 scroll-to-top
  - 查看 / 編輯 / 刪除 / 新增四種 Modal
  - `SearchParams + PaginationParams` 合併為單一 `ListQuery`，無重複定義
- **CSS Layer 解決方案**：`StyleProvider :layer="true"` + `style.css` 宣告 `@layer antd`，Tailwind utilities 自動優先於 Ant Design 樣式，不需再加 `!`
- **路由切換動畫**：`<Transition name="page" mode="out-in">` + CSS opacity/translateY，頁面切換 0.18s 淡入淡出
- **開發 Demo 子選單**：側邊欄新增「開發 Demo」`a-sub-menu`，包含攔截器、Abort、列表三個入口

### Changed
- **深色模式配色全面更新**（對齊 haze-nuxt.dashboardpack.com 配色）：
  - 主背景 `#071c2b` → `#141a21`
  - Card surface → `#1c252e`
  - Elevated (modal/dropdown) → `#242f3d`
  - Border → `rgba(145,158,171,0.16)`
  - Sub-menu 背景 `#012d45` → `#1c252e`
- **SearchForm** 改用 `a-form layout="vertical"` + `a-form-item`，label 樣式與 Ant Design 一致
- **ResultTable** 加入 Card 標題列顯示查詢結果筆數
- **DEV 自動登入** 排除 `/redirect` 路由，避免覆蓋 URL 帶入的 token

---

## [0.2.0] - 2026-06-04

### Added
- HTTP API 攔截器（`src/api/client.ts`）：原生 fetch 封裝，自動帶入 Authorization header，401 自動登出跳轉
- 環境變數設定（`.env.development` / `.env.production`）：`VITE_API_BASE_URL` 切換不同 API domain
- Zod Schema API 包裝器（`src/api/index.ts`）：`api.get/post/put/delete` 支援 `{ request?, response }` 雙向驗證，回傳型別自動推論
- Auth Store（`src/stores/useAuthStore.ts`）：token + user 狀態，`sessionStorage` 持久化，提供 `setAuth / clearAuth / logout`
- Navigation Guard（`src/router.ts`）：`requiresAuth: true` 頁面保護，未登入自動跳轉 `/login`
- 登入頁（`src/pages/login.vue`）：帳號 / 密碼 / 圖形驗證碼，密碼顯示切換
- Canvas 圖形驗證碼元件（`src/components/common/CaptchaCanvas.vue`）：5 碼隨機字元、干擾線、噪點，點擊刷新
- `useLoginMutation` composable（`src/composables/useAuth.ts`）：TanStack useMutation 封裝，成功後跳轉，失敗顯示錯誤
- 登出功能：右上角 Avatar 選單「登出」連結至 `useAuthStore.logout()`
- VueQueryPlugin 已加入 `src/main.ts`
- `src/types/env.d.ts`：ImportMetaEnv 擴充，VITE_* 型別安全

---

## [0.1.0] - 2026-06-04

### Added
- 建立完整文件框架（CLAUDE.md、docs/ 目錄）
- 設定全套 Vite 插件（unplugin-vue-router、unplugin-auto-import、unplugin-vue-components、Tailwind CSS 4）
- 檔案式路由（`src/pages/`，unplugin-vue-router）
- 管理後台 DefaultLayout：左側 Sidebar + 頂部 Header + 麵包屑 + Content 區域
- Sidebar：填滿視窗高度（`height: 100vh` + flex 架構）、可收合（80px icon-only / 240px）、狀態持久化
- Header：左側收合按鈕（桌面）/ 漢堡按鈕（手機）、右側深夜模式切換 + 使用者 Avatar
- 深夜模式：`useDark()` + Ant Design Vue `ConfigProvider` dark algorithm，全局切換
- 品牌主題色：主色 `#0093C1`、深色 `#014865`、輔色 6 色
- RWD：手機版（<1024px）Sidebar 改為 Drawer overlay
- BlankLayout（供登入頁等無導覽頁面使用）
- 可抽換 Layout 機制（`route.meta.layout`）
- Demo 頁面：Dashboard（`/`）、表單管理（`/forms`）

---

## [0.0.0] - 2026-06-04

### Added
- 初始化 Vue 3 + TypeScript + Vite 專案
- 設定 Pinia 狀態管理（含 pinia-plugin-persistedstate）
- 設定 Vue Router 4 + unplugin-vue-router（檔案式路由）
- 設定 TanStack Vue Query 5（API 狀態管理）
- 設定 Ant Design Vue 4（UI 元件庫）
- 設定 Tailwind CSS 4 + tailwind-merge（樣式）
- 設定 vue-i18n 9（國際化）
- 設定 pdfjs-dist（PDF 渲染）
- 設定 vue-signature-pad（電子簽名）
- 設定 vite-plugin-pwa（PWA 支援）
- 設定 vite-plugin-svg-icons（SVG sprite）
- 設定 ESLint 8 + Prettier 3 + lint-staged（程式碼品質）
- 設定 Vitest 3 + @vue/test-utils（測試框架）
- 設定 unplugin-auto-import + unplugin-vue-components（自動匯入）
- 全域 CSS 自訂屬性主題系統（light/dark mode）
