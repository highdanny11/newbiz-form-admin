# newbiz-form-admin

新創業務表單管理後台。提供表單填寫、PDF 預覽、電子簽名、多語言介面，並支援 PWA 離線使用。

## 技術棧

| 類別 | 工具 | 版本 |
|------|------|------|
| 框架 | Vue 3 (Composition API + `<script setup>`) | ^3.4.21 |
| 語言 | TypeScript (嚴格模式) | ^5.5.3 |
| 建構工具 | Vite | ^5.2.0 |
| 套件管理 | Bun | — |
| UI 元件庫 | Ant Design Vue | ^4.2.0 |
| 路由 | Vue Router + unplugin-vue-router（檔案式路由）| ^4.5.0 / ^0.12.0 |
| 狀態管理 | Pinia + pinia-plugin-persistedstate | ^3.0.0 |
| API 狀態 | TanStack Vue Query | ^5.37.1 |
| 表單驗證 | Zod | ^4.1.12 |
| 樣式 | Tailwind CSS 4 + tailwind-merge | ^4.1.4 |
| 工具庫 | lodash-es、dayjs、DOMPurify、@vueuse/core | — |
| 國際化 | vue-i18n | ^9.13.1 |
| PDF | pdfjs-dist | 4.2.67 |
| 電子簽名 | vue-signature-pad | ^3.0.2 |
| PWA | vite-plugin-pwa | ^1.0.2 |
| 測試 | Vitest + @vue/test-utils + jsdom | ^3.2.4 |
| 程式碼品質 | ESLint 8 + Prettier 3 + lint-staged | — |

## 快速開始

```bash
# 1. 複製專案
git clone <repository-url>
cd newbiz-form-admin

# 2. 安裝依賴（使用 Bun）
bun install

# 3. 啟動開發伺服器
bun run dev
# → 開啟 http://localhost:5173
```

> **注意**：必須使用 **Bun** 安裝依賴，不要使用 `npm install`，否則 bun.lock 與 package-lock.json 會產生衝突。

## 常用指令

| 指令 | 說明 |
|------|------|
| `bun run dev` | 啟動開發伺服器，支援 HMR |
| `bun run build` | 執行 TypeScript 型別檢查後建置生產版本 |
| `bun run preview` | 在本地預覽 `dist/` 建置結果 |
| `bun run test` | 執行 Vitest 單元測試 |
| `bun run format` | Prettier 格式化所有 .js/.ts/.vue |
| `bun run lint:fix` | ESLint 自動修復 src/ |
| `bun add <pkg>` | 安裝新依賴 |
| `bun add -D <pkg>` | 安裝開發依賴 |

## 文件索引

| 文件 | 說明 |
|------|------|
| [ARCHITECTURE.md](./ARCHITECTURE.md) | 目錄結構、啟動流程、插件行為、狀態/資料架構 |
| [DEVELOPMENT.md](./DEVELOPMENT.md) | 命名規則、新增頁面/Store/API 的步驟、計畫歸檔流程 |
| [FEATURES.md](./FEATURES.md) | 功能清單、完成狀態、各功能行為描述 |
| [TESTING.md](./TESTING.md) | 測試框架設定、撰寫測試的步驟與範例 |
| [CHANGELOG.md](./CHANGELOG.md) | 版本更新日誌 |
| [plans/](./plans/) | 進行中的功能開發計畫 |
| [plans/archive/](./plans/archive/) | 已完成的計畫歸檔 |

## 瀏覽器相容性

Vite 預設建置目標為現代瀏覽器（支援 ES2020 + 原生 ES modules）。

| 瀏覽器 | 最低版本 |
|--------|---------|
| Chrome / Edge | 87+ |
| Firefox | 78+ |
| Safari | 14+ |

PWA 功能需要瀏覽器支援 Service Worker（以上版本均支援）。
