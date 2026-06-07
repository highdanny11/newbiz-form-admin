import { defineStore } from 'pinia'

export interface VisitedRoute {
  path: string
  title: string
}

export const useUiStore = defineStore('ui', {
  state: () => ({
    sidebarCollapsed: false,
    mobileDrawerOpen: false,
    visitedRoutes: [] as VisitedRoute[],
  }),
  actions: {
    addVisitedRoute(route: VisitedRoute) {
      if (!this.visitedRoutes.find((r) => r.path === route.path)) {
        this.visitedRoutes.push(route)
      }
    },
    removeVisitedRoute(path: string) {
      const idx = this.visitedRoutes.findIndex((r) => r.path === path)
      if (idx !== -1) this.visitedRoutes.splice(idx, 1)
    },
  },
  persist: {
    pick: ['sidebarCollapsed'],
  },
})
