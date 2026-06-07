# FEATURES.md

## 功能狀態總覽

| 功能 | 狀態 | 相關依賴 |
|------|------|---------|
| 基礎 Vue 3 應用框架 | ✅ 完成 | Vue 3、Vite、TypeScript |
| 檔案式路由 | ✅ 完成 | unplugin-vue-router |
| 管理後台佈局 | ✅ 完成 | Ant Design Vue (Layout) |
| 深色模式 | ✅ 完成 | useDark (VueUse) + ConfigProvider darkAlgorithm |
| HTTP API 攔截器 | ✅ 完成 | 原生 fetch 封裝（src/api/client.ts） |
| Abort Signal 請求取消 | ✅ 完成 | AbortController + useAbortable composable |
| Token 轉導頁 | ✅ 完成 | /redirect?token=&to=（SSO / Magic Link 場景）|
| Zod Schema API 包裝器 | ✅ 完成 | Zod v4（request + response 雙向驗證） |
| 環境設定 | ✅ 完成 | Vite .env / .env.development / .env.production |
| 使用者認證 | ✅ 完成 | Pinia + sessionStorage persist + Navigation Guard |
| 登入頁 | ✅ 完成 | BlankLayout + 圖形驗證碼 Canvas |
| 攔截器 Demo 頁 | ✅ 完成 | /demo/interceptor — 管道動畫 + 程式碼範例 |
| Abort Demo 頁 | ✅ 完成 | /demo/abort — 互動式請求取消示範 |
| 後台列表 Demo 頁 | ✅ 完成 | /demo/list — 搜尋 + Table + Modal + 分頁 |
| CSS Layer（Tailwind / AntD 優先度）| ✅ 完成 | StyleProvider :layer + @layer antd |
| 路由切換動畫 | ✅ 完成 | Vue Transition + CSS translateY/opacity |
| 深色模式配色優化 | ✅ 完成 | 對齊 haze-nuxt 配色（#141a21 / #1c252e）|
| 表單列表與管理 | 🔲 計畫中 | Ant Design Vue (Table/Form)、TanStack Vue Query |
| 表單填寫與驗證 | 🔲 計畫中 | Zod、Ant Design Vue (Form) |
| PDF 預覽 | 🔲 計畫中 | pdfjs-dist |
| 電子簽名 | 🔲 計畫中 | vue-signature-pad |
| 國際化（i18n）| 🔲 計畫中 | vue-i18n |
| PWA 離線支援 | 🔲 計畫中 | vite-plugin-pwa |

---

## 功能行為描述

### ✅ 基礎 Vue 3 應用框架

**現狀**：Vite + Vue 3 + TypeScript 環境已完整設定。`src/main.ts` 建立 Vue app 並掛載至 `#app`，`src/style.css` 定義全域 CSS 自訂屬性主題系統（`--color-text-primary`、`--color-bg-base` 等），支援 `prefers-color-scheme` 媒體查詢自動切換 dark/light 主題。

**注意**：目前 `vite.config.ts` 只載入 `Vue()` 插件，其他插件（路由、自動匯入、Tailwind 等）尚未加入，需在對應功能開發時逐步設定。

---

### 🔲 檔案式路由

**計畫行為**：安裝並設定 `unplugin-vue-router` 後，在 `vite.config.ts` 加入 `VueRouter()` 插件（需在 `Vue()` 之前），在 `src/main.ts` 引入自動生成的路由實例。此後只需在 `src/pages/` 目錄建立 `.vue` 檔，路由即自動生成。

**路由對應規則**：
- `src/pages/index.vue` → `/`
- `src/pages/forms/index.vue` → `/forms`
- `src/pages/forms/[id].vue` → `/forms/:id`（動態路由，`id` 自動型別化）
- `src/pages/[...all].vue` → 404 catch-all

**型別安全**：所有 `useRoute().params.id` 均有型別推斷，`router.push({ name: 'forms-id', params: { id } })` 也有完整型別檢查。

---

### 🔲 管理後台佈局

**計畫行為**：使用 Ant Design Vue 的 `a-layout` 系列元件（`a-layout-sider`、`a-layout-header`、`a-layout-content`）建立側邊欄 + 頂部導覽的標準後台佈局。

**佈局層級**：
```
App.vue
  └─ DefaultLayout.vue（src/layouts/）
       ├─ AppSidebar.vue（導覽選單）
       ├─ AppHeader.vue（頂部：使用者資訊、通知）
       └─ <RouterView />（頁面內容區）
```

**側邊欄行為**：選單項目由設定陣列生成，支援多層巢狀。摺疊狀態存入 Pinia UI store（`useUiStore`）並持久化至 localStorage。

---

### 🔲 使用者認證

**計畫行為**：
1. 使用者輸入帳密後呼叫 API，取得 JWT token 與使用者資訊
2. token 與 user 資料存入 `useAuthStore`（Pinia），`persist: true` 確保重新整理後保持登入
3. 路由守衛（在 `src/router/guards.ts` 或 `vite.config.ts` 的 VueRouter extendRoutes）檢查 store 中是否有有效 token，無則導向登入頁
4. API 請求在 header 帶入 `Authorization: Bearer <token>`

**錯誤情境**：
- token 過期：API 回傳 401 → 清除 store → 導向 `/login?redirect=<當前路徑>`
- 無權限：API 回傳 403 → 顯示「無存取權限」提示頁

---

### 🔲 表單列表與管理

**計畫行為**：提供表單記錄的列表、搜尋、篩選、分頁與狀態管理。

**查詢參數**：
| 參數 | 型別 | 必填 | 預設值 | 說明 |
|------|------|------|--------|------|
| `page` | number | 否 | 1 | 頁碼 |
| `pageSize` | number | 否 | 20 | 每頁筆數 |
| `status` | string | 否 | — | 篩選狀態（pending/submitted/approved）|
| `keyword` | string | 否 | — | 標題關鍵字搜尋 |

**資料快取**：使用 TanStack Vue Query，`queryKey: ['forms', { page, pageSize, status, keyword }]`，`staleTime: 2 分鐘`。使用者切換頁面再回來不重新請求（除非超過 staleTime）。

**Mutation 行為**：刪除或狀態變更後執行 `queryClient.invalidateQueries(['forms'])` 使快取失效並自動重新取得最新資料。

---

### 🔲 表單填寫與驗證

**計畫行為**：使用 Ant Design Vue 的 `a-form` 元件搭配 Zod schema 進行欄位驗證。

**驗證機制**：
```ts
// 定義 Zod schema
const formSchema = z.object({
  name: z.string().min(1, '姓名為必填'),
  email: z.string().email('請輸入有效的 Email'),
  phone: z.string().regex(/^09\d{8}$/, '請輸入有效的手機號碼').optional(),
})

type FormValues = z.infer<typeof formSchema>
```

**草稿自動儲存**：使用者輸入時，透過 `watch` debounce 500ms 後將草稿存入 `useFormDraftStore`（Pinia，持久化）。離開頁面再回來時自動還原草稿，並提示使用者是否繼續編輯。

**提交行為**：
1. Zod 驗證通過 → 呼叫 API
2. API 成功 → 清除草稿、顯示成功訊息、導向確認頁
3. API 失敗 → 顯示後端回傳的錯誤訊息（Ant Design Vue `a-message.error`）

---

### 🔲 PDF 預覽

**計畫行為**：使用 `pdfjs-dist` 在瀏覽器端渲染 PDF，不依賴原生 PDF 外掛。

**實作要點**：
- `pdfjs-dist` 需要設定 worker 路徑：`pdfjsLib.GlobalWorkerOptions.workerSrc`
- 建議封裝成 `<PdfViewer url="..." />` 元件，props 接受 URL 或 ArrayBuffer
- 支援縮放、換頁控制
- PDF URL 需透過後端 API 取得（含 token），不暴露直接檔案路徑

**注意**：`pdfjs-dist` bundle 體積較大，使用動態 import（`() => import('pdfjs-dist')`）做 code splitting，避免影響首頁載入速度。

---

### 🔲 電子簽名

**計畫行為**：使用 `vue-signature-pad` 提供手寫簽名功能，使用者在畫布上簽名後轉為 Base64 圖片儲存。

**元件行為**：
- 提供「清除」按鈕重置畫布
- 提交時呼叫 `signaturePad.value.toDataURL('image/png')` 取得 Base64 字串
- 空簽名偵測：使用 `signaturePad.value.isEmpty()` 驗證使用者是否已簽名

**儲存策略**：簽名圖片 Base64 string 隨表單資料一起 POST 至 API，由後端儲存為圖片檔案或嵌入 PDF。

---

### 🔲 國際化（i18n）

**計畫行為**：使用 `vue-i18n` 管理多語言文字。

**語系檔結構**：
```
src/locales/
├── zh-TW.json    # 繁體中文（預設）
└── en.json       # 英文
```

**key 命名規則**：以 `<namespace>.<key>` 格式，避免 key 過於扁平：
```json
{
  "nav": { "home": "首頁", "forms": "表單管理" },
  "form": { "submit": "送出", "cancel": "取消" },
  "error": { "required": "此欄位為必填", "network": "網路連線錯誤" }
}
```

**語系切換**：將使用者選擇的語系存入 Pinia UI store（持久化），並在 `i18n.global.locale` 更新。

---

### 🔲 PWA 離線支援

**計畫行為**：`vite-plugin-pwa` 在生產建置時自動生成 Service Worker，快取所有靜態資源。

**快取策略**：
- 靜態資源（JS、CSS、圖片）：Cache First（優先從 cache 提供，背景更新）
- API 請求：Network First（優先從網路取得，失敗時回傳 cache）

**更新機制**：偵測到新版本時，顯示更新提示（`a-notification`）讓使用者選擇立即更新或忽略。

**離線限制**：表單**提交**需要網路，離線時禁用送出按鈕並顯示提示；表單**填寫**可離線操作並儲存草稿，待連線後再送出。
