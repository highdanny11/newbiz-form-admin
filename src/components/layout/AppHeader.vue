<script setup lang="ts">
import {
  MenuOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  BulbOutlined,
  BulbFilled,
  UserOutlined,
  LogoutOutlined,
  UserSwitchOutlined,
} from '@ant-design/icons-vue'
import { useAuthStore } from '@/stores/useAuthStore'

interface Props {
  collapsed?: boolean
}
const props = withDefaults(defineProps<Props>(), { collapsed: false })

const emit = defineEmits<{
  'toggle-drawer': []
  'toggle-collapse': []
}>()

const isDark = useDark()
const isMobile = useMediaQuery('(max-width: 1023px)')
const authStore = useAuthStore()

const userMenuItems = [
  { key: 'profile', icon: UserSwitchOutlined, label: '個人資料' },
  { key: 'logout', icon: LogoutOutlined, label: '登出', danger: true },
]

const btnStyle = { color: 'rgba(255,255,255,0.75)' }

const handleUserMenuClick = ({ key }: { key: string }) => {
  if (key === 'logout') {
    authStore.logout()
  }
}
</script>

<template>
  <div class="flex h-full items-center justify-between px-4">
    <!-- 左側：桌面收合按鈕 / 手機漢堡按鈕 -->
    <div>
      <!-- 桌面版收合按鈕 -->
      <a-tooltip v-if="!isMobile" :title="props.collapsed ? '展開側欄' : '收合側欄'">
        <a-button
          type="text"
          size="large"
          :style="btnStyle"
          @click="emit('toggle-collapse')"
        >
          <template #icon>
            <MenuUnfoldOutlined v-if="props.collapsed" />
            <MenuFoldOutlined v-else />
          </template>
        </a-button>
      </a-tooltip>

      <!-- 手機版 Drawer 觸發 -->
      <a-button
        v-if="isMobile"
        type="text"
        size="large"
        :style="btnStyle"
        @click="emit('toggle-drawer')"
      >
        <template #icon><MenuOutlined /></template>
      </a-button>
    </div>

    <!-- 右側：深夜模式 + 使用者頭像 -->
    <div class="flex items-center gap-2">
      <a-tooltip :title="isDark ? '切換亮色' : '切換深夜'">
        <a-button
          type="text"
          size="large"
          :style="btnStyle"
          @click="isDark = !isDark"
        >
          <template #icon>
            <BulbFilled v-if="isDark" />
            <BulbOutlined v-else />
          </template>
        </a-button>
      </a-tooltip>

      <a-dropdown placement="bottomRight">
        <a-avatar class="cursor-pointer select-none" style="background-color: #0093C1">
          <template #icon><UserOutlined /></template>
        </a-avatar>

        <template #overlay>
          <a-menu @click="handleUserMenuClick">
            <template v-for="item in userMenuItems" :key="item.key">
              <a-menu-divider v-if="item.key === 'logout'" />
              <a-menu-item :danger="item.key === 'logout'">
                <component :is="item.icon" class="mr-2" />
                {{ item.label }}
              </a-menu-item>
            </template>
          </a-menu>
        </template>
      </a-dropdown>
    </div>
  </div>
</template>
