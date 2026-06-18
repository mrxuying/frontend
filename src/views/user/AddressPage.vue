<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
} from '@/api/modules/user'
import { isValidPhone } from '@/utils/validate'
import { showConfirm } from '@/utils/confirm'
import { Plus } from '@element-plus/icons-vue'
import EmptyState from '@/components/common/EmptyState.vue'
import type { UserAddressVO } from '@/api/types/user'
import type { FormInstance, FormRules } from 'element-plus'

const addresses = ref<UserAddressVO[]>([])
const loading = ref(false)
const submitting = ref(false)

// 对话框状态
const dialogVisible = ref(false)
const dialogTitle = ref('新增地址')
const editingId = ref<number | null>(null)

const formRef = ref<FormInstance>()
const form = reactive({
  receiverName: '',
  receiverPhone: '',
  province: '',
  city: '',
  district: '',
  detailAddress: '',
  isDefault: 0,
})

const rules: FormRules = {
  receiverName: [
    { required: true, message: '请输入收货人姓名', trigger: 'blur' },
  ],
  receiverPhone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    {
      validator: (_rule, value: string, callback) => {
        if (!isValidPhone(value)) {
          callback(new Error('请输入正确的手机号'))
        } else {
          callback()
        }
      },
      trigger: 'blur',
    },
  ],
  province: [
    { required: true, message: '请输入省份', trigger: 'blur' },
  ],
  city: [
    { required: true, message: '请输入城市', trigger: 'blur' },
  ],
  district: [
    { required: true, message: '请输入区/县', trigger: 'blur' },
  ],
  detailAddress: [
    { required: true, message: '请输入详细地址', trigger: 'blur' },
  ],
}

async function fetchAddresses() {
  loading.value = true
  try {
    addresses.value = await getAddresses()
  } catch {
    // 拦截器统一处理
  } finally {
    loading.value = false
  }
}

function openAddDialog() {
  editingId.value = null
  dialogTitle.value = '新增地址'
  form.receiverName = ''
  form.receiverPhone = ''
  form.province = ''
  form.city = ''
  form.district = ''
  form.detailAddress = ''
  form.isDefault = 0
  formRef.value?.resetFields()
  dialogVisible.value = true
}

function openEditDialog(addr: UserAddressVO) {
  editingId.value = addr.id
  dialogTitle.value = '编辑地址'
  form.receiverName = addr.receiverName
  form.receiverPhone = addr.receiverPhone
  form.province = addr.province
  form.city = addr.city
  form.district = addr.district
  form.detailAddress = addr.detailAddress
  form.isDefault = addr.isDefault
  formRef.value?.resetFields()
  dialogVisible.value = true
}

async function handleSubmit() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    submitting.value = true
    try {
      if (editingId.value) {
        await updateAddress(editingId.value, {
          receiverName: form.receiverName,
          receiverPhone: form.receiverPhone,
          province: form.province,
          city: form.city,
          district: form.district,
          detailAddress: form.detailAddress,
          isDefault: form.isDefault,
        })
        ElMessage.success('地址已更新')
      } else {
        await addAddress({
          receiverName: form.receiverName,
          receiverPhone: form.receiverPhone,
          province: form.province,
          city: form.city,
          district: form.district,
          detailAddress: form.detailAddress,
          isDefault: form.isDefault,
        })
        ElMessage.success('地址已添加')
      }
      dialogVisible.value = false
      await fetchAddresses()
    } catch {
      // 拦截器统一处理
    } finally {
      submitting.value = false
    }
  })
}

async function handleDelete(addr: UserAddressVO) {
  const confirmed = await showConfirm(
    `确定要删除该收货地址吗？`,
    '提示',
  )
  if (confirmed) {
    try {
      await deleteAddress(addr.id)
      ElMessage.success('地址已删除')
      await fetchAddresses()
    } catch {
      // 拦截器统一处理
    }
  }
}

async function handleSetDefault(addr: UserAddressVO) {
  if (addr.isDefault === 1) return
  try {
    await updateAddress(addr.id, {
      receiverName: addr.receiverName,
      receiverPhone: addr.receiverPhone,
      province: addr.province,
      city: addr.city,
      district: addr.district,
      detailAddress: addr.detailAddress,
      isDefault: 1,
    })
    ElMessage.success('已设为默认地址')
    await fetchAddresses()
  } catch {
    // 拦截器统一处理
  }
}

function handleDialogClose() {
  formRef.value?.resetFields()
}

onMounted(() => {
  fetchAddresses()
})
</script>

<template>
  <div class="address-page">
    <div class="address-page__header">
      <h1 class="address-page__title">收货地址</h1>
      <el-button type="primary" @click="openAddDialog">
        <el-icon><Plus /></el-icon>
        新增地址
      </el-button>
    </div>

    <!-- 地址列表 -->
    <div v-loading="loading">
      <div v-if="addresses.length > 0" class="address-list">
        <div
          v-for="addr in addresses"
          :key="addr.id"
          class="address-card"
        >
          <div class="address-card__header">
            <div class="address-card__contact">
              <strong>{{ addr.receiverName }}</strong>
              <span class="address-card__phone">{{ addr.receiverPhone }}</span>
            </div>
            <el-tag v-if="addr.isDefault === 1" type="primary" size="small">默认</el-tag>
          </div>
          <div class="address-card__body">
            {{ addr.province }}{{ addr.city }}{{ addr.district }} {{ addr.detailAddress }}
          </div>
          <div class="address-card__actions">
            <el-button
              v-if="addr.isDefault !== 1"
              text
              type="primary"
              size="small"
              @click="handleSetDefault(addr)"
            >
              设为默认
            </el-button>
            <el-button
              text
              type="primary"
              size="small"
              @click="openEditDialog(addr)"
            >
              编辑
            </el-button>
            <el-button
              text
              type="danger"
              size="small"
              @click="handleDelete(addr)"
            >
              删除
            </el-button>
          </div>
        </div>
      </div>

      <EmptyState
        v-else
        description="暂无收货地址"
        action-text="新增地址"
        @action="openAddDialog"
      />
    </div>

    <!-- 新增/编辑地址弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="520px"
      :close-on-click-modal="false"
      @closed="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="收货人" prop="receiverName">
              <el-input
                v-model="form.receiverName"
                placeholder="请输入收货人姓名"
                maxlength="20"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机号" prop="receiverPhone">
              <el-input
                v-model="form.receiverPhone"
                placeholder="请输入手机号"
                maxlength="11"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="省份" prop="province">
              <el-input
                v-model="form.province"
                placeholder="省份"
                maxlength="20"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="城市" prop="city">
              <el-input
                v-model="form.city"
                placeholder="城市"
                maxlength="20"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="区/县" prop="district">
              <el-input
                v-model="form.district"
                placeholder="区/县"
                maxlength="20"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="详细地址" prop="detailAddress">
          <el-input
            v-model="form.detailAddress"
            type="textarea"
            :rows="2"
            placeholder="街道、门牌号等"
            maxlength="120"
            show-word-limit
          />
        </el-form-item>

        <el-form-item>
          <el-checkbox v-model="form.isDefault" :true-value="1" :false-value="0">
            设为默认地址
          </el-checkbox>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button
          type="primary"
          :loading="submitting"
          @click="handleSubmit"
        >
          保存
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style lang="scss" scoped>
.address-page {
  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: var(--spacing-lg);
  }

  &__title {
    font-size: 20px;
    font-weight: 600;
    margin: 0;
  }
}

.address-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.address-card {
  border: 1px solid var(--border-color);
  border-radius: 8px;
  padding: var(--spacing-md);
  transition: border-color 0.2s;

  &:hover {
    border-color: var(--color-primary);
  }

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: var(--spacing-xs);
  }

  &__contact {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    font-size: 15px;
  }

  &__phone {
    color: var(--text-secondary);
    font-size: 13px;
  }

  &__body {
    font-size: 13px;
    color: var(--text-regular);
    line-height: 1.6;
    margin-bottom: var(--spacing-sm);
  }

  &__actions {
    display: flex;
    gap: var(--spacing-xs);
    padding-top: var(--spacing-sm);
    border-top: 1px solid #f0f0f0;
  }
}
</style>
