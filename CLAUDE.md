# CLAUDE.md

## 專案概述

**newbiz-form-admin** — Vue 3 + TypeScript 前端管理後台，專為新創業務表單管理設計。技術棧：Vite 5、Ant Design Vue 4、Pinia、TanStack Vue Query、Tailwind CSS 4、Zod、vue-i18n、PWA。

## 常用指令

| 指令 | 說明 |
|------|------|
| `bun run dev` | 啟動開發伺服器（預設 http://localhost:5173）|
| `bun run build` | 型別檢查 + 編譯生產版本（輸出至 dist/）|
| `bun run preview` | 預覽生產建置結果 |
| `bun run format` | Prettier 格式化所有 .js/.ts/.vue 檔案 |
| `bun run lint:fix` | ESLint 自動修復 src/ 下的問題 |
| `bun run test` | 執行 Vitest 單元測試（需有 vitest.config.ts）|
| `bun install` | 安裝依賴（使用 Bun，不要用 npm）|

## 關鍵規則

- **使用 Bun**：套件管理器為 Bun（`bun install`、`bun add`），不要用 `npm install`，否則會產生 package-lock.json 與 bun.lock 衝突。
- **檔案式路由**：路由由 `unplugin-vue-router` 自動從 `src/pages/` 目錄結構生成，**不要手動修改路由表**，直接在 `src/pages/` 建立 `.vue` 檔即可。
- **自動匯入**：`unplugin-auto-import` 與 `unplugin-vue-components` 已設定自動匯入 Vue composables、Ant Design Vue 元件與 `src/composables/`，不需手動 `import`，詳見 `docs/DEVELOPMENT.md`。
- **TypeScript 嚴格模式**：`noUnusedLocals` 與 `noUnusedParameters` 均為 `true`，宣告後未使用的變數或參數會直接造成**編譯錯誤**，不是警告。
- **功能計畫歸檔**：開發新功能時在 `docs/plans/` 建立計畫文件；功能完成後移至 `docs/plans/archive/`，並同步更新 `docs/FEATURES.md` 與 `docs/CHANGELOG.md`。

## 詳細文件

- [docs/README.md](./docs/README.md) — 項目介紹、快速開始、技術棧
- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — 架構、目錄結構、資料流
- [docs/DEVELOPMENT.md](./docs/DEVELOPMENT.md) — 開發規範、命名規則、計畫歸檔流程
- [docs/FEATURES.md](./docs/FEATURES.md) — 功能列表與完成狀態
- [docs/TESTING.md](./docs/TESTING.md) — 測試規範與指南
- [docs/CHANGELOG.md](./docs/CHANGELOG.md) — 更新日誌
