<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useAdminStore } from '@/stores/admin'
import { formatDate } from '@/utils'
import type { EmailNotification, PageQuery } from '@/types'
import type { FormInstance, FormRules } from 'element-plus'

const adminStore = useAdminStore()

const query = ref<PageQuery>({
  page: 1,
  pageSize: 10
})

const emails = ref<EmailNotification[]>([])
const total = ref(0)
const loading = ref(false)

const sendDialogVisible = ref(false)
const formRef = ref<FormInstance>()
const sending = ref(false)

const sendForm = reactive({
  to: '',
  subject: '',
  content: ''
})

const rules: FormRules = {
  to: [
    { required: true, message: '请输入收件人邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入有效的邮箱地址', trigger: 'blur' }
  ],
  subject: [
    { required: true, message: '请输入邮件主题', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入邮件内容', trigger: 'blur' }
  ]
}

onMounted(() => {
  fetchEmails()
})

async function fetchEmails() {
  loading.value = true
  try {
    const result = await adminStore.fetchEmailNotifications(query.value)
    emails.value = result.list
    total.value = result.total
  } finally {
    loading.value = false
  }
}

function handlePageChange(page: number) {
  query.value.page = page
  fetchEmails()
}

async function handleResend(id: number) {
  await adminStore.resendEmail(id)
  ElMessage.success('重发成功')
  fetchEmails()
}

function openSendDialog() {
  sendForm.to = ''
  sendForm.subject = ''
  sendForm.content = ''
  sendDialogVisible.value = true
}

async function handleSend() {
  const valid = await formRef.value?.validate()
  if (!valid) return

  sending.value = true
  try {
    await adminStore.sendSystemEmail(sendForm.to, sendForm.subject, sendForm.content)
    ElMessage.success('发送成功')
    sendDialogVisible.value = false
    fetchEmails()
  } finally {
    sending.value = false
  }
}

function getStatusType(status: string) {
  const types: Record<string, string> = {
    pending: 'warning',
    sent: 'success',
    failed: 'danger'
  }
  return types[status] || 'info'
}

function getStatusLabel(status: string) {
  const labels: Record<string, string> = {
    pending: '待发送',
    sent: '已发送',
    failed: '发送失败'
  }
  return labels[status] || status
}

function getTypeLabel(type: string) {
  const labels: Record<string, string> = {
    comment: '评论通知',
    reply: '回复通知',
    system: '系统通知'
  }
  return labels[type] || type
}
</script>

<template>
  <div class="email-manage">
    <div class="page-header">
      <h1 class="page-title">邮件通知</h1>
      <el-button type="primary" @click="openSendDialog">
        <el-icon><Message /></el-icon>
        发送邮件
      </el-button>
    </div>

    <div class="table-card">
      <el-table :data="emails" v-loading="loading" stripe>
        <el-table-column type="index" width="60" label="#" />

        <el-table-column prop="to" label="收件人" width="200" />

        <el-table-column prop="subject" label="主题" min-width="200" />

        <el-table-column prop="type" label="类型" width="120">
          <template #default="{ row }">
            <el-tag size="small">{{ getTypeLabel(row.type) }}</el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="createdAt" label="创建时间" width="170">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>

        <el-table-column prop="sentAt" label="发送时间" width="170">
          <template #default="{ row }">
            {{ row.sentAt ? formatDate(row.sentAt) : '-' }}
          </template>
        </el-table-column>

        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'failed'"
              text
              type="primary"
              size="small"
              @click="handleResend(row.id)"
            >
              重发
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-empty v-if="!loading && emails.length === 0" description="暂无邮件记录" />

      <div class="pagination-wrapper" v-if="total > query.pageSize">
        <el-pagination
          v-model:current-page="query.page"
          :page-size="query.pageSize"
          :total="total"
          layout="total, prev, pager, next"
          @current-change="handlePageChange"
        />
      </div>
    </div>

    <!-- 发送邮件对话框 -->
    <el-dialog v-model="sendDialogVisible" title="发送邮件" width="500px">
      <el-form ref="formRef" :model="sendForm" :rules="rules" label-width="80px">
        <el-form-item label="收件人" prop="to">
          <el-input v-model="sendForm.to" placeholder="请输入收件人邮箱" />
        </el-form-item>
        <el-form-item label="主题" prop="subject">
          <el-input v-model="sendForm.subject" placeholder="请输入邮件主题" />
        </el-form-item>
        <el-form-item label="内容" prop="content">
          <el-input
            v-model="sendForm.content"
            type="textarea"
            :rows="6"
            placeholder="请输入邮件内容"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="sendDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="sending" @click="handleSend">发送</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style lang="scss" scoped>
.email-manage {
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: $spacing-lg;

    .page-title {
      font-size: $font-xxl;
      font-weight: 600;
    }
  }

  .table-card {
    background: $bg-white;
    border-radius: $radius-md;
    padding: $spacing-lg;
    box-shadow: $shadow-sm;
  }

  .pagination-wrapper {
    display: flex;
    justify-content: flex-end;
    margin-top: $spacing-lg;
  }
}
</style>
