<script setup lang="ts">
import AppSidebar from '@/components/layout/AppSidebar.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppBreadcrumb from '@/components/layout/AppBreadcrumb.vue'
import { useUiStore } from '@/stores/useUiStore'

const SIDER_BG = '#014865'
const SIDER_DARK = '#012d45'

const uiStore = useUiStore()
const isMobile = useMediaQuery('(max-width: 1023px)')
const isDark = useDark()

watch(isMobile, (mobile) => {
  if (!mobile) uiStore.mobileDrawerOpen = false
})
</script>

<template>
  <!--
    外層 layout：height: 100vh + overflow: hidden
    讓 Sider 能以 height: 100% 撐滿，右欄負責捲動
  -->
  <a-layout
    :style="{
      height: '100vh',
      overflow: 'hidden',
      background: isDark ? '#141a21' : '#f2f5f8',
    }"
  >
    <!-- 桌面版側邊欄 -->
    <a-layout-sider
      v-if="!isMobile"
      v-model:collapsed="uiStore.sidebarCollapsed"
      :width="240"
      :collapsed-width="80"
      :trigger="null"
      collapsible
      :style="{ background: SIDER_BG, overflow: 'hidden', display: 'flex', flexDirection: 'column' }"
    >
      <!-- Logo -->
      <div
        class="flex h-16 shrink-0 items-center justify-center overflow-hidden font-bold tracking-wide text-white transition-all"
        :style="{ background: SIDER_DARK }"
        :class="uiStore.sidebarCollapsed ? 'text-base' : 'text-lg'"
      >
        <span v-if="uiStore.sidebarCollapsed" class="text-[#00D4F0]">NB</span>
        <span v-else>
          <span class="text-[#00D4F0]">New</span><span class="text-white">biz</span>
        </span>
      </div>

      <!-- 選單（flex-1 填滿剩餘高度） -->
      <div class="flex-1 overflow-y-auto overflow-x-hidden">
        <AppSidebar :collapsed="uiStore.sidebarCollapsed" />
      </div>
    </a-layout-sider>

    <!-- 手機版 Drawer -->
    <a-drawer
      v-model:open="uiStore.mobileDrawerOpen"
      placement="left"
      :width="240"
      :body-style="{ padding: 0, display: 'flex', flexDirection: 'column', background: SIDER_BG, height: '100%' }"
      :header-style="{ display: 'none' }"
    >
      <div
        class="flex h-16 shrink-0 items-center justify-center text-lg font-bold tracking-wide"
        :style="{ background: SIDER_DARK }"
      >
        <span class="text-[#00D4F0]">New</span><span class="text-white">biz</span>
      </div>
      <div class="flex-1 overflow-y-auto" :style="{ background: SIDER_BG }">
        <AppSidebar :collapsed="false" />
      </div>
    </a-drawer>

    <!-- 右欄：overflow-y: auto 讓內容可捲動 -->
    <a-layout class="layout-scroll" :style="{ overflow: 'hidden auto', flex: 1, minWidth: 0 }">
      <!-- Header：sticky 相對右欄捲動容器 -->
      <a-layout-header
        class="sticky top-0 z-10 shrink-0 px-0!"
        :style="{ background: '#013a52', borderBottom: `1px solid ${isDark ? 'rgba(145,158,171,0.12)' : 'rgba(255,255,255,0.08)'}`, boxShadow: '0 2px 8px rgba(0,0,0,0.2)' }"
      >
        <AppHeader
          :collapsed="uiStore.sidebarCollapsed"
          @toggle-drawer="uiStore.mobileDrawerOpen = !uiStore.mobileDrawerOpen"
          @toggle-collapse="uiStore.sidebarCollapsed = !uiStore.sidebarCollapsed"
        />
      </a-layout-header>

      <!-- 麵包屑 -->
      <div class="shrink-0 border-b border-black/6 bg-white/80 px-4 py-2 shadow-[0_1px_4px_rgba(0,0,0,0.04)] backdrop-blur-sm dark:border-[rgba(145,158,171,0.12)] dark:bg-[#1c252e]/90">
        <AppBreadcrumb />
      </div>

      <!-- 頁面內容 -->
      <a-layout-content class="p-6">
        <slot />
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>
