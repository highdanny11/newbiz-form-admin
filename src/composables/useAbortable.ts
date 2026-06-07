export function useAbortable() {
  const controller = ref<AbortController | null>(null)
  const isRunning = computed(() => controller.value !== null)

  function createSignal(): AbortSignal {
    controller.value?.abort()
    controller.value = new AbortController()
    return controller.value.signal
  }

  function abort() {
    controller.value?.abort()
    controller.value = null
  }

  function done() {
    controller.value = null
  }

  onUnmounted(() => controller.value?.abort())

  return { createSignal, abort, done, isRunning }
}
