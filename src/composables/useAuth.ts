import { useMutation } from '@tanstack/vue-query'
import { message } from 'ant-design-vue'
import { useAuthStore } from '@/stores/useAuthStore'
import { authApi, type LoginCredentials } from '@/api/auth'
import { ApiError } from '@/api/client'

export function useLoginMutation() {
  const authStore = useAuthStore()
  const router = useRouter()
  const route = useRoute()

  return useMutation({
    mutationFn: (credentials: LoginCredentials) => authApi.login(credentials),
    onSuccess: (data) => {
      authStore.setAuth(data.token, data.user)
      const redirect = (route.query.redirect as string) ?? '/'
      router.push(redirect)
    },
    onError: (error: unknown) => {
      if (error instanceof ApiError) {
        if (error.status === 400 || error.status === 401) {
          message.error('帳號或密碼錯誤')
        } else {
          message.error(`登入失敗：${error.statusText}`)
        }
      } else {
        message.error('登入失敗，請稍後再試')
      }
    },
  })
}
