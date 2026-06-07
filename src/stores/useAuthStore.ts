import { defineStore } from 'pinia'

export interface AuthUser {
  id: string
  username: string
  displayName: string
  role: string
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: null as string | null,
    user: null as AuthUser | null,
  }),
  getters: {
    isAuthenticated: (state): boolean => !!state.token,
    displayName: (state): string => state.user?.displayName ?? state.user?.username ?? '',
  },
  actions: {
    setAuth(token: string, user: AuthUser) {
      this.token = token
      this.user = user
    },
    clearAuth() {
      this.token = null
      this.user = null
    },
    async logout() {
      this.clearAuth()
      const { router } = await import('@/router')
      await router.push('/login')
    },
  },
  persist: {
    pick: ['token', 'user'],
    storage: sessionStorage,
  },
})
