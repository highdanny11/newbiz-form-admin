<script setup lang="ts">
import {
  FileTextOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  PlusCircleOutlined,
} from '@ant-design/icons-vue'

definePage({
  meta: {
    title: 'Dashboard',
    layout: 'default',
    requiresAuth: true,
  },
})

const stats = [
  {
    title: '表單總數',
    value: 128,
    icon: FileTextOutlined,
    color: '#0093C1',
    valueStyle: {},
  },
  {
    title: '待處理',
    value: 32,
    icon: ClockCircleOutlined,
    color: '#FF8933',
    valueStyle: { color: '#FF8933' },
  },
  {
    title: '已完成',
    value: 89,
    icon: CheckCircleOutlined,
    color: '#30DAA2',
    valueStyle: { color: '#30DAA2' },
  },
  {
    title: '本月新增',
    value: 7,
    icon: PlusCircleOutlined,
    color: '#00D4F0',
    valueStyle: {},
  },
]
</script>

<template>
  <div>
    <a-typography-title :level="3" class="mb-6 mt-0">Dashboard</a-typography-title>
    <a-row :gutter="[16, 16]">
      <a-col v-for="stat in stats" :key="stat.title" :xs="24" :sm="12" :lg="6">
        <a-card
          class="stat-card"
          :body-style="{ padding: '20px 24px' }"
          :style="{ border: '1px solid #D7D7DA' }"
        >
          <div class="flex items-start justify-between">
            <a-statistic
              :title="stat.title"
              :value="stat.value"
              :value-style="stat.valueStyle"
            />
            <div
              class="stat-icon-bg"
              :style="{ background: `${stat.color}18`, color: stat.color }"
            >
              <component :is="stat.icon" />
            </div>
          </div>
        </a-card>
      </a-col>
    </a-row>

    <div style="margin-top: 32px">
      <a-card title="最近活動">
        <a-empty description="尚無資料" />
      </a-card>
    </div>
  </div>
</template>
