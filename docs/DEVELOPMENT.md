# DEVELOPMENT.md

## 命名規則對照表

| 類型 | 規則 | 範例 |
|------|------|------|
| Vue 元件檔案 | PascalCase | `UserForm.vue`, `SignaturePad.vue` |
| 頁面元件（src/pages/）| kebab-case | `form-list.vue`, `user-profile.vue` |
| Composable | camelCase，`use` 前綴 | `useFormSubmit.ts`, `usePdfViewer.ts` |
| Pinia Store | camelCase，`use` 前綴，`Store` 後綴 | `useAuthStore.ts`, `useFormDraftStore.ts` |
| API 函式 | camelCase，動詞開頭 | `getForms`, `submitForm`, `deleteForm` |
| 工具函式 | camelCase，動詞開頭 | `formatDate`, `sanitizeHtml`, `mergeClasses` |
| TypeScript 型別/介面 | PascalCase | `FormData`, `UserProfile`, `ApiResponse<T>` |
| CSS 自訂屬性 | kebab-case，`--color-`/`--font-` 前綴 | `--color-accent`, `--font-heading` |
| 環境變數 | SCREAMING_SNAKE_CASE，`VITE_` 前綴 | `VITE_API_BASE_URL`, `VITE_APP_TITLE` |
| i18n key | dot.notation | `form.submit`, `error.required`, `nav.home` |

## 模組系統

專案使用 **ES Module**（`"type": "module"` 於 package.json）：
- 所有 import/export 使用 ESM 語法（`import`/`export`，不用 `require`）
- TypeScript 檔案 import 時**不需要**加 `.ts` 副檔名（Vite 自動解析）
- 使用 `lodash-es`（ESM 版本），不使用 `lodash`（CJS 版本），以支援 tree-shaking

## 環境變數

Vite 讀取規則：只有 `VITE_` 前綴的變數會暴露給前端程式碼（`import.meta.env.VITE_XXX`）。

| 變數 | 用途 | 必要 | 預設值 |
|------|------|------|--------|
| `VITE_API_BASE_URL` | API 伺服器基礎 URL | 是 | — |
| `VITE_APP_TITLE` | 網站標題 | 否 | `newbiz-form-admin` |
| `VITE_ENABLE_MOCK` | 啟用 MSW mock（開發用）| 否 | `false` |

**檔案優先順序**（由高至低）：
1. `.env.local`（本機覆寫，不提交）
2. `.env.development` / `.env.production`（環境別設定）
3. `.env`（所有環境的基礎設定）

建立 `.env.local` 設定本機 API：
```
VITE_API_BASE_URL=http://localhost:3000
```

## 新增頁面的步驟

1. 在 `src/pages/` 建立 `.vue` 檔（路由自動生成）：
   ```bash
   # 範例：新增表單列表頁 /forms
   touch src/pages/forms/index.vue
   ```

2. 撰寫頁面元件（使用 `<script setup>`）：
   ```vue
   <script setup lang="ts">
   // 不需要 import ref、useRouter 等，已自動匯入
   const router = useRouter()
   </script>

   <template>
     <div>表單列表</div>
   </template>
   ```

3. 如需在 layout 中顯示，確認 `App.vue` 的 `<RouterView />` 已設定正確的 layout 包裝。

4. 型別宣告：執行 `bun run dev` 後，`typed-router.d.ts` 會自動更新路由型別。

## 新增 Pinia Store 的步驟

1. 在 `src/stores/` 建立檔案（`use{Name}Store.ts`）：
   ```ts
   // src/stores/useFormDraftStore.ts
   export const useFormDraftStore = defineStore('form-draft', {
     state: () => ({
       draft: null as FormData | null,
       lastSaved: null as Date | null,
     }),
     actions: {
       saveDraft(data: FormData) {
         this.draft = data
         this.lastSaved = new Date()
       },
     },
     persist: true,  // 若需持久化至 localStorage
   })
   ```

2. 在元件中使用（`defineStore` 已自動匯入）：
   ```vue
   <script setup lang="ts">
   const formDraftStore = useFormDraftStore()
   const { draft } = storeToRefs(formDraftStore)  // 解構保持響應性
   </script>
   ```

## 新增 API Composable 的步驟

1. 在 `src/api/` 建立純 fetch 函式：
   ```ts
   // src/api/forms.ts
   export interface Form { id: string; title: string; status: string }

   export const getForms = async (): Promise<Form[]> => {
     const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/forms`)
     if (!res.ok) throw new Error('Failed to fetch forms')
     return res.json()
   }
   ```

2. 在 `src/composables/` 建立 Query hook：
   ```ts
   // src/composables/useForms.ts
   import { getForms } from '@/api/forms'

   export function useForms() {
     return useQuery({
       queryKey: ['forms'],
       queryFn: getForms,
       staleTime: 5 * 60 * 1000,  // 5 分鐘內不重新請求
     })
   }
   ```

3. 在頁面中使用（`useForms` 已自動匯入）：
   ```vue
   <script setup lang="ts">
   const { data: forms, isLoading, error } = useForms()
   </script>
   ```

## JSDoc 格式說明

只在以下情況加 JSDoc 說明：
- 函式參數或回傳值的型別**無法**從 TypeScript 型別推斷出業務意涵
- 函式有**非直覺的副作用**或**使用限制**

**格式範例**：
```ts
/**
 * 合併表單草稿與伺服器資料，草稿的欄位值優先。
 * @param serverData 從 API 取得的完整表單資料
 * @param draft 使用者尚未提交的本地修改
 */
export function mergeFormData(serverData: FormData, draft: Partial<FormData>): FormData {
  return lodashMerge({}, serverData, draft)
}
```

不需要 JSDoc 的情況：
```ts
// 函式名稱 + 型別簽名已足夠說明意圖，不需要額外說明
export function formatDate(date: Date, format: string): string {
  return dayjs(date).format(format)
}
```

## Git 工作流程

1. 從 `main` 切出 feature branch：
   ```bash
   git checkout -b feature/form-submission
   ```

2. 開發期間的 commit（小步提交）：
   ```bash
   git add src/pages/forms/
   git commit -m "feat: add form list page with pagination"
   ```

3. Pre-commit hook 自動執行（由 lint-staged 管理）：
   - 對暫存的 `.ts`/`.vue` 檔案執行 ESLint --fix
   - 對暫存的 `.ts`/`.vue`/`.js` 檔案執行 Prettier --write

4. 提交訊息格式（Conventional Commits）：
   | 前綴 | 用途 |
   |------|------|
   | `feat:` | 新功能 |
   | `fix:` | Bug 修復 |
   | `refactor:` | 重構（無功能變更）|
   | `docs:` | 文件更新 |
   | `chore:` | 設定、依賴調整 |
   | `test:` | 新增或修改測試 |

## 計畫歸檔流程

在開始任何功能開發前，先在 `docs/plans/` 建立計畫文件：

### 1. 命名格式
```
docs/plans/YYYY-MM-DD-<feature-name>.md
```
範例：`docs/plans/2026-06-15-form-submission.md`

### 2. 計畫文件結構

```markdown
# [功能名稱] 開發計畫

## User Story
作為 [角色]，我希望 [功能]，以便 [目的]。

## Spec
- 功能點 1（含驗收標準）
- 功能點 2

## Tasks
- [ ] 建立 src/pages/forms/index.vue
- [ ] 建立 src/api/forms.ts
- [ ] 建立 src/composables/useForms.ts
- [ ] 撰寫 Vitest 單元測試
```

### 3. 功能完成後

1. 移動計畫文件至 `docs/plans/archive/`
2. 更新 `docs/FEATURES.md` 中對應功能的狀態為 ✅
3. 在 `docs/CHANGELOG.md` 的 `[Unreleased]` 區塊新增變更記錄
