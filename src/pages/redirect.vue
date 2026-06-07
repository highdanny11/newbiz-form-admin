<script setup lang="ts">
import { useAuthStore } from '@/stores/useAuthStore'

definePage({
  meta: {
    layout: 'blank',
    requiresAuth: false,
  },
})

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const errorMessage = ref<string | null>(null)

onMounted(async () => {
  const token = route.query.token as string | undefined
  const to = route.query.to as string | undefined

  if (!token || !to) {
    errorMessage.value = '缺少必要參數：token 和 to 為必填。'
    return
  }

  if (!to.startsWith('/')) {
    errorMessage.value = '非法的跳轉目標，to 參數必須以 / 開頭。'
    return
  }

  const uid = (route.query.uid as string | undefined) ?? 'guest'
  const username = (route.query.username as string | undefined) ?? 'guest'
  const displayName = (route.query.displayName as string | undefined) ?? 'Guest'
  const role = (route.query.role as string | undefined) ?? 'viewer'

  authStore.setAuth(token, { id: uid, username, displayName, role })

  await router.replace(to)
})
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-gray-50">
    <template v-if="errorMessage">
      <a-result
        status="error"
        title="轉導失敗"
        :sub-title="errorMessage"
      >
        <template #extra>
          <a-button type="primary" @click="() => router.replace('/')">
            返回首頁
          </a-button>
        </template>
      </a-result>
    </template>

    <template v-else>
      <div class="flex flex-col items-center gap-4 text-gray-500">
        <a-spin size="large" />
        <span class="text-base">正在驗證身分，即將跳轉…</span>
      </div>
    </template>
  </div>
</template>
