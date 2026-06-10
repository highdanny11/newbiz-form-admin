<script setup lang="ts">
import { message } from 'ant-design-vue'
import type { FormRecord, FormStatus, ListQuery, SearchParams } from '@/types/demo-list'
import SearchForm from '@/components/demo/SearchForm.vue'
import ResultTable from '@/components/demo/ResultTable.vue'

definePage({
  meta: {
    title: '列表 Demo',
    layout: 'default',
    requiresAuth: true,
  },
})

// ── Mock 資料 ─────────────────────────────────────────────

const STATUSES: FormStatus[] = ['待審核', '審核中', '已完成', '已退回']
const TITLES = [
  '新創申請表', '電商開店申請', '物流合作意向書', '投資評估表', '供應商開發申請',
  '市場調查問卷', '合作夥伴協議', '產品開發申請', '採購申請單', '客戶需求確認書',
]
const CREATORS = ['王小明', '李大華', '張美玲', '陳志偉', '林佳慧', '黃建國']

const allRecords: FormRecord[] = Array.from({ length: 30 }, (_, i) => ({
  id:        `F${String(i + 1).padStart(3, '0')}`,
  title:     `${TITLES[i % TITLES.length]}（${i + 1}）`,
  status:    STATUSES[i % 4],
  creator:   CREATORS[i % CREATORS.length],
  createdAt: `2026-${String(Math.floor(i / 10) + 3).padStart(2, '0')}-${String((i % 20) + 1).padStart(2, '0')}`,
}))

async function mockFetch(q: ListQuery): Promise<{ list: FormRecord[]; total: number }> {
  await new Promise((r) => setTimeout(r, 300))
  const result = allRecords
    .filter((r) => !q.keyword || r.title.includes(q.keyword) || r.creator.includes(q.keyword))
    .filter((r) => !q.status || r.status === q.status)
    .filter((r) => !q.creator || r.creator.includes(q.creator))
    .filter((r) => !q.dateStart || r.createdAt >= q.dateStart)
    .filter((r) => !q.dateEnd || r.createdAt <= q.dateEnd)
  return {
    total: result.length,
    list:  result.slice((q.page - 1) * q.pageSize, q.page * q.pageSize),
  }
}

// ── 查詢狀態 ──────────────────────────────────────────────

const searchParams = reactive<SearchParams>({})
const pagination   = reactive({ page: 1, pageSize: 10 })
const query        = computed<ListQuery>(() => ({ ...searchParams, ...pagination }))

const data      = ref<{ list: FormRecord[]; total: number } | undefined>(undefined)
const isPending = ref(false)

watchEffect(async () => {
  const q = query.value
  isPending.value = true
  data.value = await mockFetch(q).finally(() => { isPending.value = false })
})

// ── 搜尋 / 分頁事件 ────────────────────────────────────────

function clearSearch() {
  Object.keys(searchParams).forEach((k) => { delete (searchParams as Record<string, unknown>)[k] })
}

function handleSearch(params: SearchParams) {
  clearSearch()
  Object.assign(searchParams, params)
  pagination.page = 1
}

function handleReset() {
  clearSearch()
  pagination.page = 1
}

function handlePageChange(page: number, pageSize: number) {
  pagination.page     = page
  pagination.pageSize = pageSize
  document.querySelector<HTMLElement>('.layout-scroll')?.scrollTo({ top: 0, behavior: 'smooth' })
}

function handleFilterChange(filters: Partial<SearchParams>) {
  for (const [k, v] of Object.entries(filters)) {
    if (v == null) delete (searchParams as Record<string, unknown>)[k]
    else (searchParams as Record<string, unknown>)[k] = v
  }
  pagination.page = 1
}

// ── Modal 狀態 ────────────────────────────────────────────

const STATUS_COLOR: Record<string, string> = {
  '待審核': 'orange',
  '審核中': 'blue',
  '已完成': 'green',
  '已退回': 'red',
}

const STATUS_OPTIONS: { label: string; value: FormStatus }[] = [
  { label: '待審核', value: '待審核' },
  { label: '審核中', value: '審核中' },
  { label: '已完成', value: '已完成' },
  { label: '已退回', value: '已退回' },
]

// 查看
const viewOpen   = ref(false)
const viewRecord = ref<FormRecord | null>(null)

// 編輯 / 新增
const editOpen     = ref(false)
const editIsCreate = ref(false)
const editForm     = reactive({ title: '', status: undefined as FormStatus | undefined, creator: '' })

// 刪除
const deleteOpen   = ref(false)
const deleteRecord = ref<FormRecord | null>(null)

// ── Modal 操作 ────────────────────────────────────────────

function openView(record: FormRecord) {
  viewRecord.value = record
  viewOpen.value   = true
}

function openEdit(record: FormRecord) {
  editIsCreate.value   = false
  editForm.title       = record.title
  editForm.status      = record.status
  editForm.creator     = record.creator
  editOpen.value       = true
}

function openCreate() {
  editIsCreate.value = true
  editForm.title     = ''
  editForm.status    = undefined
  editForm.creator   = ''
  editOpen.value     = true
}

function openDelete(record: FormRecord) {
  deleteRecord.value = record
  deleteOpen.value   = true
}

function handleEditConfirm() {
  message.success(editIsCreate.value ? '新增成功' : '編輯成功')
  editOpen.value = false
}

function handleDeleteConfirm() {
  message.success('刪除成功')
  deleteOpen.value = false
}
</script>

<template>
  <div>
    <!-- 標題列 -->
    <div class="mb-4">
      <a-typography-title :level="3" class="m-0">列表 Demo</a-typography-title>
    </div>

    <!-- 搜尋表單（含新增按鈕） -->
    <SearchForm
      :loading="isPending"
      @search="handleSearch"
      @reset="handleReset"
      @create="openCreate"
    />

    <!-- 資料表格 -->
    <ResultTable
      :data="data?.list ?? []"
      :total="data?.total ?? 0"
      :loading="isPending"
      :page="pagination.page"
      :page-size="pagination.pageSize"
      :filters="{ keyword: searchParams.keyword, status: searchParams.status }"
      @page-change="handlePageChange"
      @filter-change="handleFilterChange"
      @view="openView"
      @edit="openEdit"
      @delete="openDelete"
    />

    <!-- ── 查看 Modal ── -->
    <a-modal
      v-model:open="viewOpen"
      title="查看表單"
      :footer="null"
      width="520"
    >
      <a-descriptions v-if="viewRecord" :column="1" bordered size="small" class="mt-4">
        <a-descriptions-item label="編號">{{ viewRecord.id }}</a-descriptions-item>
        <a-descriptions-item label="表單名稱">{{ viewRecord.title }}</a-descriptions-item>
        <a-descriptions-item label="狀態">
          <a-tag :color="STATUS_COLOR[viewRecord.status]">{{ viewRecord.status }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="建立人">{{ viewRecord.creator }}</a-descriptions-item>
        <a-descriptions-item label="建立時間">{{ viewRecord.createdAt }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>

    <!-- ── 編輯 / 新增 Modal ── -->
    <a-modal
      v-model:open="editOpen"
      :title="editIsCreate ? '新增表單' : '編輯表單'"
      ok-text="確認"
      cancel-text="取消"
      width="480"
      @ok="handleEditConfirm"
    >
      <a-form layout="vertical" class="mt-4">
        <a-form-item label="表單名稱" required>
          <a-input v-model:value="editForm.title" placeholder="請輸入表單名稱" />
        </a-form-item>
        <a-form-item label="狀態" required>
          <a-select
            v-model:value="editForm.status"
            :options="STATUS_OPTIONS"
            placeholder="請選擇狀態"
            class="w-full"
          />
        </a-form-item>
        <a-form-item label="建立人">
          <a-input v-model:value="editForm.creator" placeholder="請輸入建立人" />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- ── 刪除確認 Modal ── -->
    <a-modal
      v-model:open="deleteOpen"
      title="確認刪除"
      ok-text="確認刪除"
      cancel-text="取消"
      :ok-button-props="{ danger: true }"
      width="400"
      @ok="handleDeleteConfirm"
    >
      <div class="py-2">
        確定要刪除「<strong>{{ deleteRecord?.title }}</strong>」嗎？此操作無法復原。
      </div>
    </a-modal>
  </div>
</template>
