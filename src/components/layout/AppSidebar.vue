<script setup lang="ts">
import {
  DashboardOutlined,
  FileTextOutlined,
  ApiOutlined,
  ExperimentOutlined,
  StopOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons-vue'

interface Props {
  collapsed?: boolean
}
const props = withDefaults(defineProps<Props>(), { collapsed: false })

const router = useRouter()
const route = useRoute()

const selectedKeys = computed(() => [route.path])

const openKeys = ref(route.path.startsWith('/demo') ? ['/demo'] : [])

watch(
  () => route.path,
  (path) => {
    if (path.startsWith('/demo') && !openKeys.value.includes('/demo')) {
      openKeys.value = ['/demo']
    }
  },
)
</script>

<template>
  <a-menu
    v-model:open-keys="openKeys"
    :selected-keys="selectedKeys"
    mode="inline"
    theme="dark"
    :inline-collapsed="props.collapsed"
    style="background: transparent; border: none"
    @click="({ key }) => router.push(key as string)"
  >
    <a-menu-item key="/">
      <template #icon><DashboardOutlined /></template>
      Dashboard
    </a-menu-item>

    <a-menu-item key="/forms">
      <template #icon><FileTextOutlined /></template>
      表單管理
    </a-menu-item>

    <a-sub-menu key="/demo">
      <template #icon><ExperimentOutlined /></template>
      <template #title>開發 Demo</template>

      <a-menu-item key="/demo/interceptor">
        <template #icon><ApiOutlined /></template>
        攔截器
      </a-menu-item>

      <a-menu-item key="/demo/abort">
        <template #icon><StopOutlined /></template>
        Abort
      </a-menu-item>

      <a-menu-item key="/demo/list">
        <template #icon><UnorderedListOutlined /></template>
        列表
      </a-menu-item>
    </a-sub-menu>
  </a-menu>
</template>
