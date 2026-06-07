# TESTING.md

## 測試框架

| 工具 | 版本 | 用途 |
|------|------|------|
| Vitest | ^3.2.4 | 測試執行器與斷言庫（Jest 相容 API）|
| @vue/test-utils | ^2.4.0-alpha.2 | Vue 元件掛載與互動工具 |
| jsdom | ^26.1.0 | 模擬瀏覽器 DOM 環境 |

## 設定（待建立）

`package.json` 的 `test` script 參照 `./vitest.config.ts`，但此檔案**尚未建立**。需先建立此檔案才能執行測試。

**必要的 `vitest.config.ts` 最小設定**：

```ts
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'jsdom',   // 模擬瀏覽器 DOM
    globals: true,          // 使用 describe/it/expect 不需 import
    root: fileURLToPath(new URL('./', import.meta.url)),
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
```

> **注意**：`vitest.config.ts` 中不需要引入 unplugin-auto-import 或 unplugin-vue-components，測試中應明確 import 需要的 composables 與元件。

## 測試檔案命名與位置

**規則**：測試檔案放在與被測試檔案**相同目錄**，命名加上 `.test.ts` 或 `.spec.ts` 後綴。

```
src/
├── components/
│   ├── UserForm.vue
│   └── UserForm.test.ts       # UserForm 的元件測試
├── composables/
│   ├── useForms.ts
│   └── useForms.test.ts       # composable 單元測試
└── utils/
    ├── formatDate.ts
    └── formatDate.test.ts     # 純函式單元測試
```

## 執行測試

```bash
# 執行所有測試（單次）
bun run test

# 監視模式（檔案變更時自動重跑）
bun run vitest

# 只跑特定檔案
bun run vitest src/utils/formatDate.test.ts

# 顯示覆蓋率報告
bun run vitest --coverage
```

## 撰寫測試的步驟與範例

### 純函式測試

```ts
// src/utils/formatDate.test.ts
import { describe, it, expect } from 'vitest'
import { formatDate } from './formatDate'

describe('formatDate', () => {
  it('formats date to YYYY-MM-DD', () => {
    const date = new Date('2026-06-04T00:00:00Z')
    expect(formatDate(date, 'YYYY-MM-DD')).toBe('2026-06-04')
  })

  it('returns empty string for invalid date', () => {
    expect(formatDate(new Date('invalid'), 'YYYY-MM-DD')).toBe('')
  })
})
```

### Vue 元件測試

```ts
// src/components/SubmitButton.test.ts
import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SubmitButton from './SubmitButton.vue'

describe('SubmitButton', () => {
  it('emits click event when not loading', async () => {
    const wrapper = mount(SubmitButton, {
      props: { loading: false, label: '送出' },
    })
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('disables button when loading is true', () => {
    const wrapper = mount(SubmitButton, {
      props: { loading: true, label: '送出' },
    })
    expect(wrapper.find('button').attributes('disabled')).toBeDefined()
  })
})
```

### Composable 測試（with Pinia）

```ts
// src/composables/useFormDraft.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useFormDraft } from './useFormDraft'

describe('useFormDraft', () => {
  beforeEach(() => {
    setActivePinia(createPinia())  // 每個測試使用乾淨的 Pinia 實例
  })

  it('saves draft and marks as dirty', () => {
    const { draft, isDirty, saveDraft } = useFormDraft()
    saveDraft({ name: 'Test', email: 'test@example.com' })
    expect(draft.value?.name).toBe('Test')
    expect(isDirty.value).toBe(true)
  })
})
```

### API Composable 測試（mock fetch）

```ts
// src/composables/useForms.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'
import { VueQueryPlugin } from '@tanstack/vue-query'
import { mount } from '@vue/test-utils'

// 使用 vi.mock 攔截 fetch
vi.mock('@/api/forms', () => ({
  getForms: vi.fn().mockResolvedValue([
    { id: '1', title: '測試表單', status: 'pending' },
  ]),
}))

// 通常透過包裝元件測試 composable 的 Query 行為
```

## 測試依賴關係與執行順序

Vitest 預設**平行**執行所有測試檔案（worker per file），因此：
- 每個測試檔案的 Pinia 實例必須隔離（使用 `setActivePinia(createPinia())` 於 `beforeEach`）
- 不要依賴其他測試檔案的執行結果
- mock 使用 `vi.mock` 在模組層級宣告，Vitest 會自動 hoist 到檔案頂部

## 常見陷阱

### Pinia 未初始化

**錯誤**：`getActivePinia was called with no active Pinia`

**原因**：在測試中直接呼叫 `useXxxStore()` 前未初始化 Pinia。

**解法**：在 `beforeEach` 中呼叫 `setActivePinia(createPinia())`。

---

### 自動匯入在測試中不可用

**錯誤**：`ref is not defined`（或其他 Vue API）

**原因**：`unplugin-auto-import` 是 Vite 插件，在 Vitest 中不生效（除非在 `vitest.config.ts` 中也加入）。

**解法**：在測試檔案中明確 `import { ref, computed } from 'vue'`。或在 `vitest.config.ts` 中加入 AutoImport 插件（但這會降低測試的顯式性，不推薦）。

---

### 非同步測試未等待完成

**錯誤**：斷言在 Promise 解析前執行，永遠為初始狀態。

**解法**：使用 `await flushPromises()` 等待所有 Promise 完成後再斷言。

---

### jsdom 不支援的 Web API

**原因**：`pdfjs-dist`、`vue-signature-pad` 等依賴 Canvas、Worker 等 jsdom 不支援的 API。

**解法**：對依賴這些 API 的元件，使用 `vi.mock` 模擬整個模組，或使用 Vitest 的 `browser` 模式進行 e2e 測試。
