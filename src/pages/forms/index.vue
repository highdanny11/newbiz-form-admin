<script setup lang="ts">
definePage({
  meta: {
    title: '表單管理',
    layout: 'default',
    requiresAuth: true,
  },
})

const columns = [
  { title: '表單名稱', dataIndex: 'title', key: 'title' },
  { title: '狀態', dataIndex: 'status', key: 'status' },
  { title: '建立時間', dataIndex: 'createdAt', key: 'createdAt' },
]

const dataSource = [
  { key: '1', title: '新創申請表', status: '待審核', createdAt: '2026-06-01' },
  { key: '2', title: '電商開店申請', status: '已完成', createdAt: '2026-05-28' },
  { key: '3', title: '物流合作意向書', status: '待審核', createdAt: '2026-05-25' },
]
</script>

<template>
  <div>
    <div class="mb-4 flex items-center justify-between">
      <a-typography-title :level="3" class="m-0">表單管理</a-typography-title>
      <a-button type="primary">新增表單</a-button>
    </div>
    <a-card>
      <a-table :columns="columns" :data-source="dataSource" :pagination="{ pageSize: 20 }" />
    </a-card>
  </div>
</template>
