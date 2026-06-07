<script setup lang="ts">
import { EyeInvisibleOutlined, EyeOutlined, LockOutlined, UserOutlined } from '@ant-design/icons-vue'
import type { FormInstance } from 'ant-design-vue'
import CaptchaCanvas from '@/components/common/CaptchaCanvas.vue'
import { useLoginMutation } from '@/composables/useAuth'

definePage({
  meta: {
    layout: 'blank',
    title: '登入',
  },
})

const formRef = ref<FormInstance | null>(null)
const captchaRef = ref<InstanceType<typeof CaptchaCanvas> | null>(null)

const form = reactive({
  username: '',
  password: '',
  captcha: '',
})

const showPassword = ref(false)

const rules = {
  username: [{ required: true, message: '請輸入帳號', trigger: 'blur' }],
  password: [
    { required: true, message: '請輸入密碼', trigger: 'blur' },
    { min: 6, message: '密碼至少 6 碼', trigger: 'blur' },
  ],
  captcha: [
    { required: true, message: '請輸入驗證碼', trigger: 'blur' },
    {
      validator: (_rule: unknown, value: string) => {
        if (!value) return Promise.resolve()
        if (value.toUpperCase() === captchaRef.value?.currentCode) {
          return Promise.resolve()
        }
        return Promise.reject('驗證碼不正確')
      },
      trigger: 'blur',
    },
  ],
}

const { mutate: login, isPending } = useLoginMutation()

const handleSubmit = () => {
  formRef.value?.validate().then(() => {
    login(
      { username: form.username, password: form.password },
      {
        onError: () => {
          captchaRef.value?.refresh()
          form.captcha = ''
        },
      },
    )
  }).catch(() => {
    // validation failed, do nothing
  })
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-[#f0f4f7] dark:bg-[#071c2b]">
    <div class="w-full max-w-[400px] px-4">
      <!-- Logo -->
      <div class="mb-8 text-center">
        <div class="mb-2 text-3xl font-bold">
          <span class="text-[#0093C1]">New</span><span class="text-[#014865] dark:text-white">biz</span>
        </div>
        <p class="text-sm text-gray-500 dark:text-gray-400">新創業務管理平台</p>
      </div>

      <a-card :bordered="false" class="shadow-lg dark:bg-[#0d2336]">
        <a-typography-title :level="4" class="mb-6 mt-0 text-center">
          登入帳號
        </a-typography-title>

        <a-form
          ref="formRef"
          :model="form"
          :rules="rules"
          layout="vertical"
          @finish="handleSubmit"
        >
          <!-- 帳號 -->
          <a-form-item name="username" label="帳號">
            <a-input
              v-model:value="form.username"
              size="large"
              placeholder="請輸入帳號"
              autocomplete="username"
            >
              <template #prefix><UserOutlined /></template>
            </a-input>
          </a-form-item>

          <!-- 密碼 -->
          <a-form-item name="password" label="密碼">
            <a-input
              v-model:value="form.password"
              size="large"
              :type="showPassword ? 'text' : 'password'"
              placeholder="請輸入密碼"
              autocomplete="current-password"
            >
              <template #prefix><LockOutlined /></template>
              <template #suffix>
                <a-button
                  type="text"
                  size="small"
                  class="!p-0"
                  @click="showPassword = !showPassword"
                >
                  <component :is="showPassword ? EyeInvisibleOutlined : EyeOutlined" />
                </a-button>
              </template>
            </a-input>
          </a-form-item>

          <!-- 驗證碼 -->
          <a-form-item name="captcha" label="驗證碼">
            <div class="flex items-center gap-3">
              <a-input
                v-model:value="form.captcha"
                size="large"
                placeholder="請輸入圖片中的文字"
                class="flex-1"
                autocomplete="off"
              />
              <CaptchaCanvas ref="captchaRef" :width="120" :height="40" />
            </div>
          </a-form-item>

          <a-form-item class="mb-0 mt-2">
            <a-button
              type="primary"
              size="large"
              html-type="submit"
              :loading="isPending"
              block
            >
              登入
            </a-button>
          </a-form-item>
        </a-form>
      </a-card>
    </div>
  </div>
</template>
