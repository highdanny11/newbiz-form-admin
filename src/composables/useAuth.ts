import { message } from 'ant-design-vue'
import { useAuthStore } from '@/stores/useAuthStore'
import { authApi, type LoginCredentials } from '@/api/auth'
import { ApiError } from '@/api/client'

export function useLoginMutation() {
  const authStore = useAuthStore()
  const router = useRouter()
  const route = useRoute()

  const isPending = ref(false)
  const error = ref<unknown>(null)

  async function mutateAsync(credentials: LoginCredentials) {
    isPending.value = true
    error.value = null
    try {
      const data = await authApi.login(credentials)
      authStore.setAuth(data.token, data.user)
      const redirect = (route.query.redirect as string) ?? '/'
      router.push(redirect)
    } catch (err: unknown) {
      error.value = err
      if (err instanceof ApiError) {
        if (err.status === 400 || err.status === 401) {
          message.error('帳號或密碼錯誤')
        } else {
          message.error(`登入失敗：${err.statusText}`)
        }
      } else {
        message.error('登入失敗，請稍後再試')
      }
      throw err
    } finally {
      isPending.value = false
    }
  }

  return { mutateAsync, isPending, error }
}
