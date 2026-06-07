<script setup lang="ts">
import { theme, StyleProvider } from 'ant-design-vue'
import type { Component } from 'vue'
import DefaultLayout from '@/layouts/DefaultLayout.vue'
import BlankLayout from '@/layouts/BlankLayout.vue'

const BRAND = {
  primary: '#0093C1',
  secondary: '#00A59B',
  dark: '#014865',
  siderDark: '#012d45',
  accent1: '#00D4F0',
  accent2: '#30DAA2',
  warning: '#FF8933',
  yellow: '#FFC94F',
  pink: '#E99385',
  purple: '#854591',
} as const

const layoutMap: Record<string, Component> = {
  default: DefaultLayout,
  blank: BlankLayout,
}

const route = useRoute()
const isDark = useDark()

const currentLayout = computed(
  () => layoutMap[(route.meta.layout as string) ?? 'default'] ?? DefaultLayout,
)

const antTheme = computed(() => ({
  algorithm: isDark.value ? theme.darkAlgorithm : theme.defaultAlgorithm,
  token: {
    colorPrimary: BRAND.primary,
    colorSuccess: BRAND.accent2,
    colorWarning: BRAND.warning,
    colorError: BRAND.pink,
    colorInfo: BRAND.accent1,
    colorBgLayout:      isDark.value ? '#141a21' : '#f2f5f8',
    colorBgContainer:  isDark.value ? '#1c252e' : '#ffffff',
    colorBgElevated:   isDark.value ? '#242f3d' : '#ffffff',
    colorBorder:       isDark.value ? 'rgba(145,158,171,0.16)' : undefined,
    colorBorderSecondary: isDark.value ? 'rgba(145,158,171,0.08)' : undefined,
    colorTextSecondary: isDark.value ? '#919eab' : undefined,
    ...(isDark.value ? {} : { colorText: '#0C0E1F' }),
    borderRadius: 12,
    borderRadiusLG: 12,
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    fontFamily: "'Inter', system-ui, 'Segoe UI', sans-serif",
  },
  components: {
    Layout: {
      siderBg: BRAND.dark,
      headerBg: BRAND.dark,
      triggerBg: BRAND.siderDark,
      triggerColor: 'rgba(255,255,255,0.65)',
      bodyBg: isDark.value ? '#141a21' : '#f0f4f7',
    },
    Menu: {
      darkItemBg: BRAND.dark,
      darkSubMenuItemBg: '#1c252e',
      darkItemSelectedBg: BRAND.primary,
      darkItemColor: 'rgba(255,255,255,0.7)',
      darkItemSelectedColor: '#ffffff',
      darkItemHoverColor: '#ffffff',
      darkGroupTitleColor: 'rgba(255,255,255,0.45)',
    },
  },
}))
</script>

<template>
  <a-config-provider :theme="antTheme">
    <!-- StyleProvider :layer="true" 讓 antd 樣式注入 @layer antd
         style.css 中 @layer antd 宣告在 tailwindcss 之前
         → Tailwind utilities（無 layer）優先度高於 antd，不需再加 ! -->
    <StyleProvider :layer="true">
      <RouterView v-slot="{ Component: PageComponent }">
        <component :is="currentLayout">
          <Transition name="page" mode="out-in">
            <component :is="PageComponent" :key="route.path" />
          </Transition>
        </component>
      </RouterView>
    </StyleProvider>
  </a-config-provider>
</template>
