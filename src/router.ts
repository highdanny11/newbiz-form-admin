import { createRouter, createWebHistory } from 'vue-router'
import { routes } from 'vue-router/auto-routes'
import { useAuthStore } from './stores/useAuthStore'
import { useUiStore } from './stores/useUiStore'

export const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to) => {
  const authStore = useAuthStore()

  // DEV 模式自動登入，登出時導向 /login 不觸發
  if (import.meta.env.DEV && !authStore.isAuthenticated && to.path !== '/login' && to.path !== '/redirect') {
    authStore.setAuth('dev-token', {
      id: 'dev-001',
      username: 'admin',
      displayName: 'Dev Admin',
      role: 'admin',
    })
  }

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }

  if (to.path === '/login' && authStore.isAuthenticated) {
    return { path: '/' }
  }
})

router.afterEach((to) => {
  if (to.meta?.title && to.path !== '/login') {
    const uiStore = useUiStore()
    uiStore.addVisitedRoute({ path: to.path, title: to.meta.title as string })
  }
})
