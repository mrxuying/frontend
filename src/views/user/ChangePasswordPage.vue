<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { isValidPassword } from '@/utils/validate'
import { Lock, View, Hide } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'

const userStore = useUserStore()

const formRef = ref<FormInstance>()
const loading = ref(false)
const showOldPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)

const form = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
})

const validateConfirmPassword = (_rule: unknown, value: string, callback: (error?: Error) => void) => {
  if (value !== form.newPassword) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const rules: FormRules = {
  oldPassword: [
    { required: true, message: '请输入原密码', trigger: 'blur' },
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    {
      validator: (_rule, value: string, callback) => {
        if (!isValidPassword(value)) {
          callback(new Error('密码长度为 6-32 位'))
        } else {
          callback()
        }
      },
      trigger: 'blur',
    },
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' },
  ],
}

async function handleSubmit() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    loading.value = true
    try {
      await userStore.updatePassword({
        oldPassword: form.oldPassword,
        newPassword: form.newPassword,
      })
      ElMessage.success('密码修改成功')
      form.oldPassword = ''
      form.newPassword = ''
      form.confirmPassword = ''
      formRef.value?.resetFields()
    } catch {
      // 拦截器统一处理
    } finally {
      loading.value = false
    }
  })
}
</script>

<template>
  <div class="change-password-page">
    <h1 class="change-password-page__title">修改密码</h1>

    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-position="top"
      class="password-form"
    >
      <el-form-item label="原密码" prop="oldPassword">
        <el-input
          v-model="form.oldPassword"
          :type="showOldPassword ? 'text' : 'password'"
          placeholder="请输入原密码"
          :prefix-icon="Lock"
          size="large"
        >
          <template #suffix>
            <el-icon
              class="password-toggle"
              @click="showOldPassword = !showOldPassword"
            >
              <View v-if="!showOldPassword" />
              <Hide v-else />
            </el-icon>
          </template>
        </el-input>
      </el-form-item>

      <el-form-item label="新密码" prop="newPassword">
        <el-input
          v-model="form.newPassword"
          :type="showNewPassword ? 'text' : 'password'"
          placeholder="6-32 位新密码"
          :prefix-icon="Lock"
          size="large"
          maxlength="32"
        >
          <template #suffix>
            <el-icon
              class="password-toggle"
              @click="showNewPassword = !showNewPassword"
            >
              <View v-if="!showNewPassword" />
              <Hide v-else />
            </el-icon>
          </template>
        </el-input>
      </el-form-item>

      <el-form-item label="确认新密码" prop="confirmPassword">
        <el-input
          v-model="form.confirmPassword"
          :type="showConfirmPassword ? 'text' : 'password'"
          placeholder="请再次输入新密码"
          :prefix-icon="Lock"
          size="large"
          maxlength="32"
        >
          <template #suffix>
            <el-icon
              class="password-toggle"
              @click="showConfirmPassword = !showConfirmPassword"
            >
              <View v-if="!showConfirmPassword" />
              <Hide v-else />
            </el-icon>
          </template>
        </el-input>
      </el-form-item>

      <el-form-item>
        <el-button
          type="primary"
          size="large"
          :loading="loading"
          @click="handleSubmit"
        >
          修改密码
        </el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<style lang="scss" scoped>
.change-password-page {
  &__title {
    font-size: 20px;
    font-weight: 600;
    margin: 0 0 var(--spacing-lg);
  }
}

.password-form {
  max-width: 420px;
}

.password-toggle {
  cursor: pointer;
  color: var(--text-secondary);
  font-size: 16px;

  &:hover {
    color: var(--text-primary);
  }
}
</style>
