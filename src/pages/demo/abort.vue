<script setup lang="ts">
import { StopOutlined, SendOutlined, ClockCircleOutlined } from '@ant-design/icons-vue'
import { useAbortable } from '@/composables/useAbortable'

definePage({
  meta: {
    title: '請求中止 Demo',
    layout: 'default',
    requiresAuth: true,
  },
})

type RequestStatus = 'idle' | 'loading' | 'success' | 'aborted' | 'error'

interface LogEntry {
  time: string
  status: RequestStatus
  message: string
}

const status = ref<RequestStatus>('idle')
const log = ref<LogEntry[]>([])
const { createSignal, abort, done, isRunning } = useAbortable()

function mockSlowRequest(signal: AbortSignal): Promise<string> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => resolve('Request completed!'), 5000)
    signal.addEventListener('abort', () => {
      clearTimeout(t)
      reject(new DOMException('Aborted', 'AbortError'))
    })
  })
}

function timestamp(): string {
  return new Date().toLocaleTimeString('zh-TW', { hour12: false })
}

async function startRequest() {
  const signal = createSignal()
  status.value = 'loading'
  log.value.unshift({ time: timestamp(), status: 'loading', message: '請求已送出，等待回應（5 秒）…' })

  try {
    const result = await mockSlowRequest(signal)
    status.value = 'success'
    log.value.unshift({ time: timestamp(), status: 'success', message: result })
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      status.value = 'aborted'
      log.value.unshift({ time: timestamp(), status: 'aborted', message: '請求已被中止' })
    } else {
      status.value = 'error'
      log.value.unshift({ time: timestamp(), status: 'error', message: String(err) })
    }
  } finally {
    done()
  }
}

function handleAbort() {
  abort()
}

const statusConfig: Record<RequestStatus, { color: string; text: string }> = {
  idle:    { color: 'default', text: 'Idle' },
  loading: { color: 'processing', text: 'Loading...' },
  success: { color: 'success', text: '成功' },
  aborted: { color: 'warning', text: '已中止' },
  error:   { color: 'error', text: '錯誤' },
}

const logTagColor: Record<RequestStatus, string> = {
  idle:    'default',
  loading: 'blue',
  success: 'green',
  aborted: 'orange',
  error:   'red',
}

const codeExample = `import { useAbortable } from '@/composables/useAbortable'
import { http } from '@/api/client'

const { createSignal, abort, done, isRunning } = useAbortable()

async function fetchData() {
  const signal = createSignal()     // 自動中止前一次飛行中的請求
  try {
    const data = await http.get('/api/data', { signal })
    console.log(data)
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      console.log('Request aborted')
    }
  } finally {
    done()                          // 清除 controller
  }
}

// 元件卸載時自動呼叫 abort()（onUnmounted 內建）`
</script>

<template>
  <div>
    <a-typography-title :level="3" class="mb-2 mt-0">請求中止 Demo</a-typography-title>
    <a-typography-paragraph class="mb-6 text-gray-500">
      示範如何使用 <code>useAbortable</code> composable 搭配 HTTP 攔截器的 AbortSignal 機制，在請求飛行中手動取消。
    </a-typography-paragraph>

    <a-row :gutter="[24, 24]">
      <!-- 控制面板 -->
      <a-col :xs="24" :lg="10">
        <a-card title="控制面板" :style="{ border: '1px solid #D7D7DA' }">
          <div class="mb-6 flex items-center gap-3">
            <span class="text-sm text-gray-500">目前狀態：</span>
            <a-badge
              :status="statusConfig[status].color as 'default' | 'processing' | 'success' | 'warning' | 'error'"
              :text="statusConfig[status].text"
            />
          </div>

          <div class="flex gap-3">
            <a-button type="primary" :disabled="isRunning" @click="startRequest">
              <template #icon><SendOutlined /></template>
              送出請求
            </a-button>
            <a-button danger :disabled="!isRunning" @click="handleAbort">
              <template #icon><StopOutlined /></template>
              Abort
            </a-button>
          </div>

          <a-divider />

          <a-typography-title :level="5">運作原理</a-typography-title>
          <a-timeline class="mt-3">
            <a-timeline-item color="blue">
              <template #dot><SendOutlined /></template>
              點擊「送出請求」，建立 <code>AbortController</code>，取得 <code>signal</code>
            </a-timeline-item>
            <a-timeline-item color="orange">
              <template #dot><ClockCircleOutlined /></template>
              模擬 5 秒慢請求，<code>signal</code> 傳入 <code>fetch()</code>
            </a-timeline-item>
            <a-timeline-item color="red">
              <template #dot><StopOutlined /></template>
              點擊「Abort」呼叫 <code>controller.abort()</code>，fetch 立即取消
            </a-timeline-item>
          </a-timeline>
        </a-card>
      </a-col>

      <!-- 操作記錄 -->
      <a-col :xs="24" :lg="14">
        <a-card title="操作記錄" :style="{ border: '1px solid #D7D7DA' }">
          <a-empty v-if="log.length === 0" description="尚未有操作記錄" />
          <div v-else class="flex max-h-72 flex-col gap-2 overflow-y-auto">
            <div
              v-for="(entry, i) in log"
              :key="i"
              class="flex items-start gap-3 rounded-md bg-gray-50 px-3 py-2"
            >
              <a-tag :color="logTagColor[entry.status]" class="shrink-0 font-mono text-xs">
                {{ entry.time }}
              </a-tag>
              <span class="text-sm">{{ entry.message }}</span>
            </div>
          </div>
        </a-card>
      </a-col>
    </a-row>

    <!-- 程式碼說明 -->
    <a-card class="mt-6" title="使用範例" :style="{ border: '1px solid #D7D7DA' }">
      <a-typography-paragraph>
        在任何 composable 或元件中，透過 <code>useAbortable()</code> 取得控制方法：
      </a-typography-paragraph>
      <pre class="overflow-x-auto rounded-md bg-gray-900 p-4 text-sm text-green-400"><code>{{ codeExample }}</code></pre>
    </a-card>
  </div>
</template>
