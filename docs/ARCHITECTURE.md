# ARCHITECTURE.md

## 目錄結構

```
newbiz-form-admin/
├── index.html                  # HTML 入口，掛載點 <div id="app">
├── vite.config.ts              # Vite 建構設定（插件、alias、代理）
├── tsconfig.json               # TypeScript 根設定（引用 app + node 兩份設定）
├── tsconfig.app.json           # 應用程式 TS 設定（src/ 嚴格模式）
├── tsconfig.node.json          # Node 環境 TS 設定（vite.config.ts 用）
├── vitest.config.ts            # Vitest 測試設定（待建立）
├── package.json                # 依賴宣告與 scripts
├── bun.lock                    # Bun 鎖定檔（勿手動修改）
├── CLAUDE.md                   # Claude Code 操作指引
├── src/
│   ├── main.ts                 # 應用程式入口：建立 Vue app、註冊插件、掛載
│   ├── App.vue                 # 根元件：放置 <RouterView> 與全域佈局
│   ├── style.css               # 全域樣式：CSS 自訂屬性（主題色、字型、陰影）
│   ├── assets/                 # 靜態資源（圖片、SVG）；SVG icons 由 vite-plugin-svg-icons 處理
│   ├── components/             # 可複用 UI 元件（非頁面級），由 unplugin-vue-components 自動匯入
│   ├── pages/                  # 【檔案式路由】每個 .vue 對應一個路由（見下方路由說明）
│   ├── layouts/                # 頁面佈局元件（如 DefaultLayout.vue、AuthLayout.vue）
│   ├── stores/                 # Pinia stores（每個 domain 一個檔案）
│   ├── composables/            # 可複用 Composables（useXxx 命名），由 unplugin-auto-import 自動匯入
│   ├── api/                    # API 呼叫函式與 TanStack Query hooks
│   ├── types/                  # 全域 TypeScript 型別定義（.d.ts 或 interface 檔案）
│   ├── utils/                  # 純函式工具（無 Vue 響應式依賴）
│   └── locales/                # vue-i18n 語系檔（zh-TW.json、en.json 等）
└── docs/                       # 專案文件（本目錄）
    └── plans/                  # 開發計畫
        └── archive/            # 已完成計畫歸檔
```

> **注意**：`src/pages/`、`src/stores/`、`src/composables/`、`src/api/` 等目錄為**計畫中**的結構，尚未建立。開發時請依此規範建立。

## 啟動流程

```
index.html
  └─ <script type="module" src="/src/main.ts">
       └─ createApp(App)
            ├─ app.use(pinia)                    // 狀態管理
            ├─ app.use(router)                   // 由 unplugin-vue-router 生成的路由實例
            ├─ app.use(VueQueryPlugin)           // TanStack Vue Query
            ├─ app.use(i18n)                     // vue-i18n
            └─ app.mount('#app')
                 └─ App.vue
                      └─ <RouterView />          // 根據路由渲染對應的 page 元件
```

> 目前 `main.ts` 僅有 `createApp(App).mount('#app')`，上述插件需在功能開發時逐步加入。

## Vite 插件載入順序

插件在 `vite.config.ts` 的 `plugins` 陣列中**按順序執行**，順序正確性很重要：

```ts
plugins: [
  VueRouter({ /* 必須在 Vue() 之前，負責生成型別與路由模組 */ }),
  Vue(),
  VueJsx(),
  AutoImport({ /* 自動匯入 composables */ }),
  Components({ /* 自動匯入元件 */ }),
  createSvgIconsPlugin({ /* SVG sprite */ }),
  VitePWA({ /* Service Worker */ }),
  Tailwindcss(),
  eslintPlugin(),
  VueDevTools(),
]
```

> 目前 `vite.config.ts` 只有 `Vue()` 插件，其餘需依功能開發逐步加入。

## 檔案式路由（unplugin-vue-router）

路由由 `src/pages/` 目錄結構**自動生成**，對應規則如下：

| 檔案路徑 | 生成路由 |
|----------|---------|
| `src/pages/index.vue` | `/` |
| `src/pages/about.vue` | `/about` |
| `src/pages/users/index.vue` | `/users` |
| `src/pages/users/[id].vue` | `/users/:id`（動態路由）|
| `src/pages/[...all].vue` | `/:all(.*)*`（404 catch-all）|

**關鍵限制**：
- 不要手動建立 `src/router/index.ts` 或修改路由表，所有路由由目錄結構決定。
- 路由型別定義自動生成至 `typed-router.d.ts`（需加入 `tsconfig.app.json` 的 includes）。

## 自動匯入機制

專案使用兩個自動匯入插件，開發時**不需要**手動 `import`：

### unplugin-auto-import
自動匯入以下 API，直接在 `<script setup>` 中使用即可：
- **Vue**: `ref`, `reactive`, `computed`, `watch`, `onMounted` 等
- **Vue Router**: `useRouter`, `useRoute`
- **Pinia**: `storeToRefs`, `defineStore`
- **VueUse**: `useStorage`, `useDark`, `useEventListener` 等
- **自訂 composables**: `src/composables/` 下的所有 `useXxx` 函式

自動匯入的型別宣告會生成至 `auto-imports.d.ts`。

### unplugin-vue-components
自動匯入以下元件，在 template 中直接使用標籤即可：
- **Ant Design Vue**: `<a-button>`, `<a-form>`, `<a-table>` 等所有 `a-` 前綴元件
- **src/components/**: 所有自訂元件（按 PascalCase 或 kebab-case 使用）

元件型別宣告生成至 `components.d.ts`。

## 狀態管理架構

### 職責分工

| 狀態類型 | 工具 | 說明 |
|---------|------|------|
| 伺服器狀態（API 資料）| TanStack Vue Query | 自動 cache、重試、背景更新 |
| 客戶端 UI 狀態 | Pinia | 使用者偏好、當前選取項目、表單草稿 |
| 持久化狀態 | Pinia + pinia-plugin-persistedstate | 自動同步至 localStorage |

### Pinia Store 結構（計畫中）

```
src/stores/
├── auth.ts          # 使用者認證狀態（token、使用者資訊）
├── ui.ts            # UI 狀態（sidebar 展開、語言設定）
└── form-draft.ts    # 表單草稿（持久化至 localStorage）
```

### 持久化設定

需要持久化的 store 在定義時加入 `persist: true`：

```ts
export const useAuthStore = defineStore('auth', {
  state: () => ({ token: null, user: null }),
  persist: true,  // 自動同步至 localStorage，key 為 store id
})
```

## API 層架構

### TanStack Vue Query 模式

所有 API 呼叫透過 `src/api/` 中的函式，再由 `src/composables/` 中的 Query hooks 封裝：

```
src/api/forms.ts          # 純 fetch 函式（不含 Vue 響應式）
src/composables/useForms.ts  # useQuery / useMutation hooks
```

```ts
// src/api/forms.ts
export const getForms = (params) => fetch('/api/forms?' + new URLSearchParams(params))

// src/composables/useForms.ts
export function useForms(params) {
  return useQuery({
    queryKey: ['forms', params],
    queryFn: () => getForms(params),
  })
}
```

在頁面中使用：

```vue
<script setup>
const { data: forms, isLoading } = useForms({ page: 1 })
</script>
```

## 樣式架構

### Tailwind CSS 4

使用 `@tailwindcss/vite` 插件整合，在 `src/style.css` 中 `@import "tailwindcss"` 即啟用。

### CSS 自訂屬性（主題系統）

`src/style.css` 定義了全域 CSS 變數，支援 light/dark mode：

```css
:root {
  --color-text-primary: ...;
  --color-bg-base: ...;
  --color-border: ...;
  --color-accent: ...;
}
@media (prefers-color-scheme: dark) { /* 覆寫變數 */ }
```

### tailwind-merge

當需要動態合併 Tailwind class（避免衝突）時使用 `twMerge`：

```ts
import { twMerge } from 'tailwind-merge'
const classes = twMerge('px-4 py-2', props.class)
```

## PWA 設定

`vite-plugin-pwa` 在 `bun run build` 時自動生成 Service Worker。

核心行為：
- **快取策略**：預快取所有靜態資源（HTML、JS、CSS、圖片）
- **更新策略**：使用 `autoUpdate`，新版本部署後於下次訪問時自動更新
- **離線支援**：首次載入後即可在無網路環境使用

設定位置：`vite.config.ts` 中的 `VitePWA({ ... })` 選項。
