<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import SkeletonLoader from '@/components/common/SkeletonLoader.vue'
import { UserFilled } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import type { UserProfileVO } from '@/api/types/user'

const userStore = useUserStore()

const formRef = ref<FormInstance>()
const loading = ref(false)
const profileLoading = ref(false)
const profile = ref<UserProfileVO | null>(null)

const form = reactive({
  nickname: '',
  avatar: '',
  gender: 0,
})

const genderOptions = [
  { label: '未知', value: 0 },
  { label: '男', value: 1 },
  { label: '女', value: 2 },
]

const rules: FormRules = {
  nickname: [
    { max: 32, message: '昵称最长 32 个字符', trigger: 'blur' },
  ],
}

async function fetchProfile() {
  profileLoading.value = true
  try {
    profile.value = await userStore.fetchProfile()
    form.nickname = profile.value.nickname || ''
    form.avatar = profile.value.avatar || ''
    form.gender = profile.value.gender ?? 0
  } catch {
    // 拦截器统一处理
  } finally {
    profileLoading.value = false
  }
}

async function handleSubmit() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    loading.value = true
    try {
      await userStore.updateProfile({
        nickname: form.nickname || undefined,
        avatar: form.avatar || undefined,
        gender: form.gender,
      })
      ElMessage.success('保存成功')
    } catch {
      // 拦截器统一处理
    } finally {
      loading.value = false
    }
  })
}

onMounted(() => {
  fetchProfile()
})
</script>

<template>
  <div class="profile-page">
    <h1 class="profile-page__title">个人资料</h1>

    <SkeletonLoader v-if="profileLoading" type="detail" />

    <template v-else-if="profile">
      <!-- 头像预览 -->
      <div class="profile-avatar">
        <el-avatar
          :size="80"
          :src="form.avatar"
          :icon="UserFilled"
        />
        <div class="profile-avatar__info">
          <span class="profile-avatar__name">{{ profile.username }}</span>
          <span class="profile-avatar__meta">
            注册时间：{{ profile.createTime }}
          </span>
        </div>
      </div>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        class="profile-form"
      >
        <el-form-item label="用户名">
          <el-input
            :model-value="profile.username"
            disabled
            size="large"
          />
        </el-form-item>

        <el-form-item label="手机号">
          <el-input
            :model-value="profile.phone"
            disabled
            size="large"
          />
        </el-form-item>

        <el-form-item label="昵称" prop="nickname">
          <el-input
            v-model="form.nickname"
            placeholder="请输入昵称"
            size="large"
            maxlength="32"
          />
        </el-form-item>

        <el-form-item label="头像 URL" prop="avatar">
          <el-input
            v-model="form.avatar"
            placeholder="请输入头像图片地址"
            size="large"
          />
        </el-form-item>

        <el-form-item label="性别">
          <el-radio-group v-model="form.gender">
            <el-radio
              v-for="opt in genderOptions"
              :key="opt.value"
              :value="opt.value"
            >
              {{ opt.label }}
            </el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            size="large"
            :loading="loading"
            @click="handleSubmit"
          >
            保存修改
          </el-button>
        </el-form-item>
      </el-form>
    </template>
  </div>
</template>

<style lang="scss" scoped>
.profile-page {
  &__title {
    font-size: 20px;
    font-weight: 600;
    margin: 0 0 var(--spacing-lg);
  }
}

.profile-avatar {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-md);
  background: #f5f7fa;
  border-radius: 8px;
  margin-bottom: var(--spacing-lg);

  &__info {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  &__name {
    font-size: 16px;
    font-weight: 600;
  }

  &__meta {
    font-size: 12px;
    color: var(--text-secondary);
  }
}

.profile-form {
  max-width: 480px;
}
</style>
