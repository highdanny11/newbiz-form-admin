# 計畫：API 層、環境設定與登入功能

## 目標

為 newbiz-form-admin 建立完整的 API 串接基礎架構與認證流程：

1. 可複用的 HTTP 攔截器（自動帶 Token、統一 401 處理）
2. 環境變數切換不同 API domain（開發 / 生產）
3. Zod schema 雙向包裝器（request 驗證 + response 型別推論）
4. 登入頁（BlankLayout，含帳號 / 密碼 / 圖形驗證碼）
5. Canvas 圖形驗證碼元件

## 技術決策

| 決策 | 選擇 | 理由 |
|------|------|------|
| HTTP Client | 原生 `fetch` 封裝 | 不安裝新套件，自行實作攔截器邏輯 |
| Zod 包裝器 | `{ request?, response }` schema 物件 | 雙向型別安全，request 選填 |
| Token 儲存 | `sessionStorage` | 關閉分頁即清除，比 localStorage 更安全 |
| CAPTCHA | Canvas 自繪 | 不依賴第三方服務 |
| Auth Guard | opt-in `requiresAuth: true` | 未標記頁面不意外鎖住 |
| Router 實例 | 獨立 `src/router.ts` 匯出 | API client 的 401 redirect 無 Vue 上下文 |

## 新建 / 修改檔案

### 新建

- `.env` — 通用基礎設定
- `.env.development` — 開發 API URL
- `.env.production` — 生產 API URL
- `.env.local` — 本機覆寫（不提交）
- `src/types/env.d.ts` — ImportMetaEnv 擴充
- `src/router.ts` — 獨立 router 實例 + beforeEach guard
- `src/stores/useAuthStore.ts` — token + user，sessionStorage persist
- `src/api/client.ts` — fetch 封裝 + 攔截器
- `src/api/index.ts` — Zod 包裝器 `api.get/post/put/delete`
- `src/api/auth.ts` — 登入 API schema + 函式
- `src/composables/useAuth.ts` — useLoginMutation
- `src/components/common/CaptchaCanvas.vue` — Canvas 驗證碼
- `src/pages/login.vue` — 登入頁

### 修改

- `src/types/router.d.ts` — 加 `requiresAuth?: boolean`
- `src/main.ts` — import router from `./router`；加 VueQueryPlugin
- `src/pages/index.vue` — 加 `requiresAuth: true`
- `src/pages/forms/index.vue` — 加 `requiresAuth: true`
- `src/components/layout/AppHeader.vue` — 連結 `authStore.logout()`

## API 包裝器使用範例

```typescript
// 只驗證 response
const data = await api.get('/forms', { response: FormsListSchema })

// 同時驗證 request + response
const result = await api.post('/auth/login', {
  request: LoginCredentialsSchema,
  response: LoginResponseSchema,
}, credentials)
// credentials 型別受 z.input<LoginCredentialsSchema> 約束（編譯期）
// result 型別自動推論為 z.output<LoginResponseSchema>
```

## 完成標準

- `bun run build` 無 TypeScript 錯誤
- 未登入訪問任何 `requiresAuth: true` 頁面 → 自動跳轉 `/login`
- 登入頁：帳號 + 密碼 + 驗證碼三欄位，驗證碼圖片點擊可刷新
- 登入成功 → 跳轉 Dashboard，關閉分頁後需重新登入
- 右上角登出 → 清除 token，跳轉 `/login`
- API 回 401 → 自動登出
