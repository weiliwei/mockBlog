import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { OperationLog, EmailNotification, Statistics, ViewTrend, PageQuery, PageResult, User } from '@/types'
import { get, post, put, del } from '@/utils/request'

export const useAdminStore = defineStore('admin', () => {
  const statistics = ref<Statistics | null>(null)
  const viewTrends = ref<ViewTrend[]>([])
  const loading = ref(false)

  // 获取统计数据
  async function fetchStatistics(): Promise<Statistics> {
    const res = await get<{ code: number; data: Statistics }>('/admin/statistics')
    statistics.value = res.data
    return res.data
  }

  // 获取访问趋势
  async function fetchViewTrends(days: number = 7): Promise<ViewTrend[]> {
    const res = await get<{ code: number; data: ViewTrend[] }>('/admin/view-trends', { days })
    viewTrends.value = res.data
    return res.data
  }

  // 获取操作日志
  async function fetchOperationLogs(query: PageQuery): Promise<PageResult<OperationLog>> {
    loading.value = true
    try {
      const res = await get<{ code: number; data: PageResult<OperationLog> }>('/admin/logs', query)
      return res.data
    } finally {
      loading.value = false
    }
  }

  // 清空操作日志
  async function clearOperationLogs(): Promise<void> {
    await del('/admin/logs')
  }

  // 获取邮件通知列表
  async function fetchEmailNotifications(query: PageQuery): Promise<PageResult<EmailNotification>> {
    loading.value = true
    try {
      const res = await get<{ code: number; data: PageResult<EmailNotification> }>('/admin/emails', query)
      return res.data
    } finally {
      loading.value = false
    }
  }

  // 重发邮件
  async function resendEmail(id: number): Promise<void> {
    await post(`/admin/emails/${id}/resend`)
  }

  // 获取用户列表
  async function fetchUsers(query: PageQuery): Promise<PageResult<User>> {
    loading.value = true
    try {
      const res = await get<{ code: number; data: PageResult<User> }>('/admin/users', query)
      return res.data
    } finally {
      loading.value = false
    }
  }

  // 更新用户状态
  async function updateUserStatus(id: number, status: 0 | 1): Promise<void> {
    await put(`/admin/users/${id}/status`, { status })
  }

  // 更新用户角色
  async function updateUserRole(id: number, role: string): Promise<void> {
    await put(`/admin/users/${id}/role`, { role })
  }

  // 删除用户
  async function deleteUser(id: number): Promise<void> {
    await del(`/admin/users/${id}`)
  }

  // 发送系统邮件
  async function sendSystemEmail(to: string, subject: string, content: string): Promise<void> {
    await post('/admin/emails/send', { to, subject, content })
  }

  return {
    statistics,
    viewTrends,
    loading,
    fetchStatistics,
    fetchViewTrends,
    fetchOperationLogs,
    clearOperationLogs,
    fetchEmailNotifications,
    resendEmail,
    fetchUsers,
    updateUserStatus,
    updateUserRole,
    deleteUser,
    sendSystemEmail
  }
})
