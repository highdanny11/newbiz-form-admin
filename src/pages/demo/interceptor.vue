<script setup lang="ts">
import {
  PlayCircleOutlined,
  CheckCircleOutlined,
  LoadingOutlined,
  LockOutlined,
  StopOutlined,
  ApiOutlined,
  SafetyCertificateOutlined,
  CodeOutlined,
} from '@ant-design/icons-vue'

definePage({
  meta: {
    title: '攔截器 Demo',
    layout: 'default',
    requiresAuth: true,
  },
})

// ── 互動追蹤 ──────────────────────────────────────────────

interface TraceStep {
  key: string
  label: string
  description: string
  status: 'wait' | 'process' | 'finish' | 'error'
}

const pipelineSteps: TraceStep[] = [
  { key: 'build',  label: '組建請求',    description: 'method、url、body、params', status: 'wait' },
  { key: 'token',  label: 'Token 注入',  description: 'Authorization: Bearer …',  status: 'wait' },
  { key: 'signal', label: 'Abort Signal', description: 'AbortController.signal',  status: 'wait' },
  { key: 'fetch',  label: 'fetch()',      description: '發送至伺服器',              status: 'wait' },
  { key: 'status', label: '狀態攔截',    description: '401 → clearAuth + redirect', status: 'wait' },
  { key: 'zod',    label: 'Zod 驗證',    description: '回應結構型別安全檢查',       status: 'wait' },
  { key: 'done',   label: '回傳結果',    description: '呼叫端拿到型別安全的資料',   status: 'wait' },
]

const steps = ref<TraceStep[]>(pipelineSteps.map((s) => ({ ...s })))
const isPlaying = ref(false)
const currentStep = ref(-1)
const abortAt = ref<string | null>(null)

function resetSteps() {
  steps.value = pipelineSteps.map((s) => ({ ...s }))
  currentStep.value = -1
  abortAt.value = null
}

async function runTrace(abortKey?: string) {
  if (isPlaying.value) return
  isPlaying.value = true
  resetSteps()
  abortAt.value = abortKey ?? null

  for (let i = 0; i < steps.value.length; i++) {
    currentStep.value = i
    steps.value[i].status = 'process'
    await delay(600)

    if (abortKey && steps.value[i].key === abortKey) {
      steps.value[i].status = 'error'
      steps.value[i].description = '⛔ 請求被 abort 取消'
      break
    }
    steps.value[i].status = 'finish'
  }

  isPlaying.value = false
}

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms))
}

// ── 程式碼範例 ────────────────────────────────────────────

const codeClient = `// src/api/client.ts
// ① 組建 URL
let url = \`\${import.meta.env.VITE_API_BASE_URL}\${path}\`

// ② Token 注入攔截器
const token = useAuthStore().token
if (token) headers['Authorization'] = \`Bearer \${token}\`

// ③ Abort Signal 攔截器（新增）
const response = await fetch(url, {
  method, headers, body,
  signal: options.signal,   // ← AbortController 傳入
})

// ④ 狀態碼攔截器
if (response.status === 401) {
  useAuthStore().clearAuth()
  router.push('/login')
  throw new ApiError(401, 'Unauthorized')
}
if (!response.ok) {
  throw new ApiError(response.status, response.statusText)
}`

const codeZod = `// src/api/index.ts
// ⑤ Zod 驗證攔截器 — 包裝在 http.* 外層
export const api = {
  async get(path, schemas, params, signal) {
    // 驗證 request params
    const validated = schemas.request
      ? await parseWith(schemas.request, params, label)
      : params

    // 呼叫底層 http（已有 token / abort 攔截）
    const raw = await http.get(path, { params: validated, signal })

    // 驗證 response 結構
    return parseWith(schemas.response, raw, label)
  },
}`

const codeWrap = `// src/composables/useAbortable.ts
// 重新包裝：將 AbortController 生命週期綁定元件
export function useAbortable() {
  const controller = ref<AbortController | null>(null)

  function createSignal(): AbortSignal {
    controller.value?.abort()          // 中止前一個飛行中請求
    controller.value = new AbortController()
    return controller.value.signal
  }

  function abort()  { controller.value?.abort(); controller.value = null }
  function done()   { controller.value = null }

  onUnmounted(() => controller.value?.abort())  // 元件卸載自動取消

  return { createSignal, abort, done, isRunning: computed(() => !!controller.value) }
}`

const codeCustom = `// 自訂攔截器範例：為每個請求加上 X-Request-ID
// 只需在 client.ts 的 headers 組建區段加入即可

import { v4 as uuid } from 'uuid'

const headers: Record<string, string> = {
  'Content-Type': 'application/json',
  'X-Request-ID': uuid(),              // ← 自訂攔截邏輯
}

// 同理可加：
// 'X-App-Version': import.meta.env.VITE_APP_VERSION
// 'Accept-Language': i18n.global.locale.value`
</script>

<template>
  <div>
    <a-typography-title :level="3" class="mb-2 mt-0">攔截器（Interceptor）</a-typography-title>
    <a-typography-paragraph class="mb-6 text-gray-500">
      本專案以純 <code>fetch</code> 實作 HTTP 攔截器，分層職責清晰：token 注入、abort 取消、狀態碼處理、Zod 型別驗證。
    </a-typography-paragraph>

    <a-row :gutter="[24, 24]">
      <!-- ── 攔截器管道圖 ── -->
      <a-col :span="24">
        <a-card :style="{ border: '1px solid #D7D7DA' }">
          <template #title>
            <ApiOutlined class="mr-2" />攔截器管道（Pipeline）
          </template>

          <a-steps
            :current="currentStep"
            :status="steps[currentStep]?.status === 'error' ? 'error' : 'process'"
            size="small"
            class="mb-6"
          >
            <a-step
              v-for="step in steps"
              :key="step.key"
              :title="step.label"
              :description="step.description"
              :status="step.status"
            >
              <template v-if="step.status === 'process'" #icon>
                <LoadingOutlined />
              </template>
              <template v-else-if="step.status === 'finish'" #icon>
                <CheckCircleOutlined style="color: #30DAA2" />
              </template>
            </a-step>
          </a-steps>

          <div class="flex flex-wrap gap-3">
            <a-button type="primary" :loading="isPlaying" @click="runTrace()">
              <template #icon><PlayCircleOutlined /></template>
              模擬正常請求
            </a-button>
            <a-button :disabled="isPlaying" @click="runTrace('signal')">
              <template #icon><StopOutlined /></template>
              模擬 Abort（signal 層）
            </a-button>
            <a-button :disabled="isPlaying" @click="runTrace('status')">
              <template #icon><LockOutlined /></template>
              模擬 401（status 層）
            </a-button>
            <a-button :disabled="isPlaying" @click="runTrace('zod')">
              <template #icon><SafetyCertificateOutlined /></template>
              模擬 Schema 錯誤（Zod 層）
            </a-button>
            <a-button :disabled="isPlaying" @click="resetSteps">
              重置
            </a-button>
          </div>
        </a-card>
      </a-col>

      <!-- ── 程式碼範例 ── -->
      <a-col :span="24">
        <a-card :style="{ border: '1px solid #D7D7DA' }">
          <template #title>
            <CodeOutlined class="mr-2" />如何定義與重新包裝
          </template>

          <a-tabs>
            <a-tab-pane key="client" tab="① client.ts — 核心攔截層">
              <a-typography-paragraph class="text-gray-500">
                所有攔截邏輯集中在 <code>request()</code> 函式內，依序執行：組建 URL → 注入 Token → 傳入 Signal → 攔截狀態碼。
              </a-typography-paragraph>
              <pre class="overflow-x-auto rounded-md bg-gray-900 p-4 text-sm text-green-400"><code>{{ codeClient }}</code></pre>
            </a-tab-pane>

            <a-tab-pane key="zod" tab="② index.ts — Zod 驗證包裝">
              <a-typography-paragraph class="text-gray-500">
                <code>api.*</code> 在 <code>http.*</code> 外層再套一層 Zod 驗證，請求前驗 params，回應後驗 schema。
              </a-typography-paragraph>
              <pre class="overflow-x-auto rounded-md bg-gray-900 p-4 text-sm text-green-400"><code>{{ codeZod }}</code></pre>
            </a-tab-pane>

            <a-tab-pane key="wrap" tab="③ useAbortable — Composable 包裝">
              <a-typography-paragraph class="text-gray-500">
                將 <code>AbortController</code> 的建立、傳遞、清除封裝成 composable，讓呼叫端只需 <code>createSignal()</code> 一行。
              </a-typography-paragraph>
              <pre class="overflow-x-auto rounded-md bg-gray-900 p-4 text-sm text-green-400"><code>{{ codeWrap }}</code></pre>
            </a-tab-pane>

            <a-tab-pane key="custom" tab="④ 自訂攔截器擴充">
              <a-typography-paragraph class="text-gray-500">
                擴充攔截邏輯只需在 <code>client.ts</code> 的對應區段加一行，無需框架或 plugin。
              </a-typography-paragraph>
              <pre class="overflow-x-auto rounded-md bg-gray-900 p-4 text-sm text-green-400"><code>{{ codeCustom }}</code></pre>
            </a-tab-pane>
          </a-tabs>
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>
