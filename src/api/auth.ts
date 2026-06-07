import { z } from 'zod'
import { api } from './index'

export const LoginCredentialsSchema = z.object({
  username: z.string().min(1, '請輸入帳號'),
  password: z.string().min(6, '密碼至少 6 碼'),
})
export type LoginCredentials = z.infer<typeof LoginCredentialsSchema>

export const LoginResponseSchema = z.object({
  token: z.string(),
  user: z.object({
    id: z.string(),
    username: z.string(),
    displayName: z.string(),
    role: z.string(),
  }),
})
export type LoginResponse = z.infer<typeof LoginResponseSchema>

export const authApi = {
  login: (credentials: LoginCredentials) =>
    api.post('/auth/login', {
      request: LoginCredentialsSchema,
      response: LoginResponseSchema,
    }, credentials),
}
