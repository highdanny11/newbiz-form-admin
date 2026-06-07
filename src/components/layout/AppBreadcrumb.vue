<script setup lang="ts">
import { CloseOutlined, LeftOutlined, RightOutlined } from '@ant-design/icons-vue'

const router = useRouter()
const route = useRoute()
const uiStore = useUiStore()

const scrollEl = ref<HTMLElement | null>(null)
const canLeft = ref(false)
const canRight = ref(false)

const checkScroll = () => {
  const el = scrollEl.value
  if (!el) return
  canLeft.value = el.scrollLeft > 2
  canRight.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 2
}

const scrollLeft = () => scrollEl.value?.scrollBy({ left: -160, behavior: 'smooth' })
const scrollRight = () => scrollEl.value?.scrollBy({ left: 160, behavior: 'smooth' })

const handleClose = (path: string) => {
  const idx = uiStore.visitedRoutes.findIndex((r) => r.path === path)
  uiStore.removeVisitedRoute(path)
  if (route.path === path) {
    const remaining = uiStore.visitedRoutes
    if (remaining.length > 0) {
      router.push(remaining[Math.min(idx, remaining.length - 1)].path)
    } else {
      router.push('/')
    }
  }
}

watch(
  () => uiStore.visitedRoutes.length,
  () => nextTick(checkScroll),
)

onMounted(() => nextTick(checkScroll))
</script>

<template>
  <div class="flex items-center gap-1">
    <!-- 向左箭頭 -->
    <button
      v-show="canLeft"
      class="flex h-6 w-6 shrink-0 items-center justify-center rounded text-[#0093C1] transition-colors hover:bg-[#0093C1]/10"
      @click="scrollLeft"
    >
      <LeftOutlined style="font-size: 11px" />
    </button>

    <!-- 可水平捲動的 tag 列 -->
    <div
      ref="scrollEl"
      class="tags-scroll flex flex-1 items-center gap-1.5 overflow-x-auto"
      @scroll="checkScroll"
    >
      <button
        v-for="item in uiStore.visitedRoutes"
        :key="item.path"
        class="route-tag shrink-0 flex cursor-pointer items-center gap-1 rounded-full border px-3 py-0.5 text-xs transition-all select-none"
        :class="
          route.path === item.path
            ? 'border-[#0093C1] bg-[#0093C1] text-white!'
            : 'border-[#D7D7DA] text-[inherit] hover:border-[#0093C1] hover:text-[#0093C1] dark:border-white/20 dark:hover:border-[#0093C1]'
        "
        @click="router.push(item.path)"
      >
        {{ item.title }}
        <CloseOutlined
          class="ml-0.5 transition-opacity"
          :class="route.path === item.path ? 'opacity-80 hover:opacity-100' : 'opacity-50 hover:opacity-100'"
          style="font-size: 9px"
          @click.stop="handleClose(item.path)"
        />
      </button>
    </div>

    <!-- 向右箭頭 -->
    <button
      v-show="canRight"
      class="flex h-6 w-6 shrink-0 items-center justify-center rounded text-[#0093C1] transition-colors hover:bg-[#0093C1]/10"
      @click="scrollRight"
    >
      <RightOutlined style="font-size: 11px" />
    </button>
  </div>
</template>

<style scoped>
.tags-scroll {
  scrollbar-width: none;
}
.tags-scroll::-webkit-scrollbar {
  display: none;
}
</style>
