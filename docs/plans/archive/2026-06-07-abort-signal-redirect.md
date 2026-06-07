# Abort Signal 支援、Demo 畫面、Token 轉導頁

**日期**：2026-06-07  
**狀態**：進行中

## 目標

為 HTTP client 加入請求取消（abort）機制，並新增兩個功能頁面：互動式 abort demo 畫面、以及 token 轉導頁（SSO / Magic Link 場景）。

## 異動範圍

### 修改的檔案

| 檔案 | 說明 |
|------|------|
| `src/api/client.ts` | `FetchOptions` 加入 `signal?: AbortSignal`，傳入 `fetch()`；各 http 方法加 options 參數 |
| `src/api/index.ts` | `api.get/post/put/delete` 各加選用 `signal?: AbortSignal`，透傳至 `http.*` |
| `src/router.ts` | DEV 自動登入排除 `/redirect` 路徑 |

### 新增的檔案

| 檔案 | 說明 |
|------|------|
| `src/composables/useAbortable.ts` | 管理 AbortController 生命週期的 composable |
| `src/pages/demo/abort.vue` | `/demo/abort` — abort 功能互動示範頁 |
| `src/pages/redirect.vue` | `/redirect` — URL 帶 token 後自動登入並跳轉 |

## 轉導頁 URL 格式

```
/redirect?token=xxx&to=/forms/&uid=u001&username=admin&displayName=Admin&role=admin
```

`token`（必填）、`to`（必填，須以 `/` 開頭）、其餘為選填使用者資訊。
