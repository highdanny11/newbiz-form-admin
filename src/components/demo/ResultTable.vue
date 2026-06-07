<script setup lang="ts">
import type { FormRecord, SearchParams } from '@/types/demo-list'
import { SearchOutlined } from '@ant-design/icons-vue'
import type { TablePaginationConfig } from 'ant-design-vue'

const props = defineProps<{
  data:      FormRecord[]
  total:     number
  loading?:  boolean
  page:      number
  pageSize:  number
  filters?:  { keyword?: string; status?: string }
}>()

const emit = defineEmits<{
  'page-change':   [page: number, pageSize: number]
  'filter-change': [filters: Partial<SearchParams>]
  'view':          [record: FormRecord]
  'edit':          [record: FormRecord]
  'delete':        [record: FormRecord]
}>()

const statusColor: Record<string, string> = {
  '待審核': 'orange',
  '審核中': 'blue',
  '已完成': 'green',
  '已退回': 'red',
}

const columns = computed(() => [
  {
    title:  '#',
    key:    'index',
    width:  60,
  },
  {
    title:               '表單名稱',
    dataIndex:           'title',
    key:                 'title',
    customFilterDropdown: true,
    filteredValue:       props.filters?.keyword ? [props.filters.keyword] : null,
    onFilter:            () => true,
  },
  {
    title:         '狀態',
    dataIndex:     'status',
    key:           'status',
    width:         110,
    filters: [
      { text: '待審核', value: '待審核' },
      { text: '審核中', value: '審核中' },
      { text: '已完成', value: '已完成' },
      { text: '已退回', value: '已退回' },
    ],
    filteredValue: props.filters?.status ? [props.filters.status] : null,
    onFilter:      () => true,
  },
  {
    title:     '建立人',
    dataIndex: 'creator',
    key:       'creator',
    width:     100,
  },
  {
    title:     '建立時間',
    dataIndex: 'createdAt',
    key:       'createdAt',
    width:     130,
  },
  {
    title: '操作',
    key:   'actions',
    width: 150,
    fixed: 'right' as const,
  },
])

// 欄位搜尋（customFilterDropdown）的內部輸入狀態
const columnSearchText = ref('')

function handleColumnSearch(selectedKeys: string[], confirm: () => void) {
  confirm()
  emit('filter-change', { keyword: selectedKeys[0] || undefined })
}

function handleColumnSearchReset(clearFilters: () => void) {
  columnSearchText.value = ''
  clearFilters()
  emit('filter-change', { keyword: undefined })
}

function handleTableChange(
  pag: TablePaginationConfig,
  filters: Record<string, (string | number | boolean)[] | null>,
  _sorter: unknown,
  extra: { action: string },
) {
  emit('page-change', pag.current ?? 1, pag.pageSize ?? props.pageSize)
  if (extra.action === 'filter') {
    const rawStatus = filters['status']?.[0]
    emit('filter-change', { status: typeof rawStatus === 'string' ? rawStatus : undefined })
  }
}
</script>

<template>
  <a-card
    :bordered="false"
    :style="{ borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)' }"
  >
    <template #title>
      <div class="flex items-center gap-2">
        <span class="text-sm font-medium text-gray-800">查詢結果</span>
        <a-tag color="blue" class="m-0">共 {{ total }} 筆</a-tag>
      </div>
    </template>

    <a-table
      :data-source="data"
      :columns="columns"
      :loading="loading"
      row-key="id"
      :scroll="{ x: 'max-content' }"
      :pagination="{
        total,
        current: page,
        pageSize,
        showSizeChanger: true,
        showQuickJumper: true,
        showTotal: (n: number) => `共 ${n} 筆`,
      }"
      @change="handleTableChange"
    >
      <!-- ① 自訂欄位搜尋（filterDropdown） -->
      <template #customFilterDropdown="{ setSelectedKeys, selectedKeys, confirm, clearFilters }">
        <div class="p-3" style="min-width: 220px">
          <a-input
            v-model:value="columnSearchText"
            placeholder="搜尋表單名稱"
            class="mb-3! block"
            @change="(e: Event) => setSelectedKeys((e.target as HTMLInputElement).value ? [(e.target as HTMLInputElement).value] : [])"
            @press-enter="() => handleColumnSearch(selectedKeys as string[], confirm)"
          />
          <div class="flex gap-2">
            <a-button
              type="primary"
              size="small"
              class="flex-1"
              @click="() => handleColumnSearch(selectedKeys as string[], confirm)"
            >
              <template #icon><SearchOutlined /></template>
              搜尋
            </a-button>
            <a-button
              size="small"
              class="flex-1"
              @click="() => handleColumnSearchReset(clearFilters as () => void)"
            >
              重置
            </a-button>
          </div>
        </div>
      </template>

      <!-- 搜尋中高亮圖示 -->
      <template #customFilterIcon="{ filtered }">
        <SearchOutlined :style="{ color: filtered ? '#0093C1' : '#8c8c8c' }" />
      </template>

      <!-- 自訂儲存格 -->
      <template #bodyCell="{ column, record, index }">
        <!-- 序號 -->
        <template v-if="column.key === 'index'">
          {{ (page - 1) * pageSize + (index as number) + 1 }}
        </template>

        <!-- 狀態標籤 -->
        <template v-if="column.key === 'status'">
          <a-tag :color="statusColor[record.status]">{{ record.status }}</a-tag>
        </template>

        <!-- 操作 -->
        <template v-if="column.key === 'actions'">
          <a-space :size="0">
            <a-button type="link" size="small" @click="emit('view', record as FormRecord)">查看</a-button>
            <a-divider type="vertical" />
            <a-button type="link" size="small" @click="emit('edit', record as FormRecord)">編輯</a-button>
            <a-divider type="vertical" />
            <a-button type="link" danger size="small" @click="emit('delete', record as FormRecord)">刪除</a-button>
          </a-space>
        </template>
      </template>
    </a-table>
  </a-card>
</template>
