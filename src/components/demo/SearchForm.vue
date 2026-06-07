<script setup lang="ts">
import type { SearchParams } from '@/types/demo-list'
import {
  SearchOutlined,
  ReloadOutlined,
  DownOutlined,
  UpOutlined,
  PlusOutlined,
} from '@ant-design/icons-vue'

withDefaults(defineProps<{ loading?: boolean }>(), { loading: false })

const emit = defineEmits<{
  search: [params: SearchParams]
  reset:  []
  create: []
}>()

const collapsed = ref(true)

const form = reactive({
  keyword:   '',
  status:    null as string | null,
  creator:   '',
  dateStart: null as string | null,
  dateEnd:   null as string | null,
})

const statusOptions = [
  { label: '待審核', value: '待審核' },
  { label: '審核中', value: '審核中' },
  { label: '已完成', value: '已完成' },
  { label: '已退回', value: '已退回' },
]

function onSearch() {
  emit('search', {
    keyword:   form.keyword   || undefined,
    status:    form.status    ?? undefined,
    creator:   form.creator   || undefined,
    dateStart: form.dateStart ?? undefined,
    dateEnd:   form.dateEnd   ?? undefined,
  })
}

function onReset() {
  form.keyword   = ''
  form.status    = null
  form.creator   = ''
  form.dateStart = null
  form.dateEnd   = null
  emit('reset')
}
</script>

<template>
  <a-card
    :bordered="false"
    :style="{
      marginBottom: '16px',
      borderRadius: '8px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)',
    }"
  >
    <a-form layout="vertical">
      <!-- 常駐欄位 -->
      <a-row :gutter="[16, 0]">
        <a-col :xs="24" :sm="12" :lg="8" :xl="6">
          <a-form-item label="表單名稱">
            <a-input v-model:value="form.keyword" placeholder="請輸入關鍵字" allow-clear />
          </a-form-item>
        </a-col>

        <a-col :xs="24" :sm="12" :lg="8" :xl="6">
          <a-form-item label="狀態">
            <a-select
              v-model:value="form.status"
              placeholder="全部"
              :options="statusOptions"
              allow-clear
              class="w-full"
            />
          </a-form-item>
        </a-col>

        <a-col :xs="24" :sm="12" :lg="8" :xl="6">
          <a-form-item label="建立人">
            <a-input v-model:value="form.creator" placeholder="請輸入建立人" allow-clear />
          </a-form-item>
        </a-col>
      </a-row>

      <!-- 可收合欄位（grid-template-rows 高度動畫） -->
      <div
        class="grid overflow-hidden"
        :style="{
          gridTemplateRows: collapsed ? '0fr' : '1fr',
          transition: 'grid-template-rows 0.3s ease',
        }"
      >
        <div class="min-h-0">
          <a-row :gutter="[16, 0]">
            <a-col :xs="24" :sm="12" :lg="8" :xl="6">
              <a-form-item label="建立時間（起）">
                <a-date-picker
                  v-model:value="form.dateStart"
                  value-format="YYYY-MM-DD"
                  placeholder="選擇開始日期"
                  class="w-full"
                />
              </a-form-item>
            </a-col>

            <a-col :xs="24" :sm="12" :lg="8" :xl="6">
              <a-form-item label="建立時間（迄）">
                <a-date-picker
                  v-model:value="form.dateEnd"
                  value-format="YYYY-MM-DD"
                  placeholder="選擇結束日期"
                  class="w-full"
                />
              </a-form-item>
            </a-col>
          </a-row>
        </div>
      </div>

      <!-- 操作按鈕列 -->
      <a-form-item :style="{ marginBottom: 0 }">
        <div class="flex items-center justify-between">
          <!-- 左：展開/收合 -->
          <a-button type="link" class="px-0" @click="collapsed = !collapsed">
            <template #icon>
              <UpOutlined v-if="!collapsed" />
              <DownOutlined v-else />
            </template>
            {{ collapsed ? '展開更多條件' : '收合' }}
          </a-button>

          <!-- 右：查詢、重置、新增 -->
          <a-space>
            <a-button :loading="loading" @click="onSearch">
              <template #icon><SearchOutlined /></template>
              查詢
            </a-button>
            <a-button @click="onReset">
              <template #icon><ReloadOutlined /></template>
              重置
            </a-button>
            <a-divider type="vertical" class="mx-1" />
            <a-button type="primary" @click="emit('create')">
              <template #icon><PlusOutlined /></template>
              新增
            </a-button>
          </a-space>
        </div>
      </a-form-item>
    </a-form>
  </a-card>
</template>

<style scoped>
/* ── Input：統一邊框樣式 ─────────────────────── */
:deep(.ant-input-affix-wrapper) {
  border-radius: 8px !important;
  border: 1px solid #d9d9d9 !important;
  transition: border-color 0.2s, box-shadow 0.2s;
}

:deep(.ant-input-affix-wrapper:hover) {
  border-color: #0093C1 !important;
}

:deep(.ant-input-affix-wrapper-focused) {
  border-color: #0093C1 !important;
  box-shadow: 0 0 0 2px rgba(0, 147, 193, 0.15) !important;
}

/* ── Select：補回被 Tailwind @layer 覆蓋的 border ── */
:deep(.ant-select-selector) {
  border-radius: 8px !important;
  border: 1px solid #d9d9d9 !important;
  transition: border-color 0.2s, box-shadow 0.2s;
}

:deep(.ant-select:hover .ant-select-selector) {
  border-color: #0093C1 !important;
}

:deep(.ant-select-focused .ant-select-selector),
:deep(.ant-select-open .ant-select-selector) {
  border-color: #0093C1 !important;
  box-shadow: 0 0 0 2px rgba(0, 147, 193, 0.15) !important;
}

/* ── DatePicker：同步邊框圓角 ──────────────────── */
:deep(.ant-picker) {
  border-radius: 8px !important;
  border: 1px solid #d9d9d9 !important;
  transition: border-color 0.2s, box-shadow 0.2s;
}

:deep(.ant-picker:hover) {
  border-color: #0093C1 !important;
}

:deep(.ant-picker-focused) {
  border-color: #0093C1 !important;
  box-shadow: 0 0 0 2px rgba(0, 147, 193, 0.15) !important;
}

/* ── 按鈕陰影（亮色模式下更明顯） ──────────────── */
:deep(.ant-btn-default) {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06);
}

:deep(.ant-btn-default:not(:disabled):hover) {
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
}

:deep(.ant-btn-primary) {
  box-shadow: 0 2px 6px rgba(0, 147, 193, 0.35);
}

:deep(.ant-btn-primary:not(:disabled):hover) {
  box-shadow: 0 4px 10px rgba(0, 147, 193, 0.45);
}
</style>
