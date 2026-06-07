import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    layout?: 'default' | 'blank'
    requiresAuth?: boolean
  }
}
