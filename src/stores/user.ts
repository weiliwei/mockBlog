import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User, LoginForm, LoginResult } from '@/types'
import { post, get } from '@/utils/request'
import { storage } from '@/utils'

export const useUserStore = defineStore('user', () => {
  const token = ref<string>(storage.get('token') || '')
  const userInfo = ref<User | null>(storage.get('userInfo'))

  const isLoggedIn = computed(() => !!token.value)
  const isAdmin = computed(() => userInfo.value?.role === 'admin')
  const isEditor = computed(() => ['admin', 'editor'].includes(userInfo.value?.role || ''))

  // 登录
  async function login(form: LoginForm): Promise<LoginResult> {
    const res = await post<{ code: number; data: LoginResult; message: string }>('/auth/login', form)
    const { token: newToken, user } = res.data

    token.value = newToken
    userInfo.value = user

    storage.set('token', newToken)
    storage.set('userInfo', user)

    if (form.remember) {
      storage.set('rememberUser', form.username)
    } else {
      storage.remove('rememberUser')
    }

    return res.data
  }

  // 登出
  function logout() {
    token.value = ''
    userInfo.value = null
    storage.remove('token')
    storage.remove('userInfo')
    // 使用 window.location 避免循环依赖
    window.location.href = '/login'
  }

  // 获取用户信息
  async function getUserInfo(): Promise<User> {
    const res = await get<{ code: number; data: User; message: string }>('/auth/userinfo')
    userInfo.value = res.data
    storage.set('userInfo', res.data)
    return res.data
  }

  // 更新用户信息
  async function updateUserInfo(data: Partial<User>): Promise<User> {
    const res = await post<{ code: number; data: User; message: string }>('/auth/update', data)
    userInfo.value = res.data
    storage.set('userInfo', res.data)
    return res.data
  }

  // 修改密码
  async function changePassword(oldPassword: string, newPassword: string): Promise<void> {
    await post('/auth/change-password', { oldPassword, newPassword })
  }

  // 检查权限
  function hasPermission(permission: string): boolean {
    if (!userInfo.value) return false

    const rolePermissions: Record<string, string[]> = {
      admin: ['*'],
      editor: ['article:read', 'article:write', 'article:delete', 'comment:read', 'comment:write'],
      user: ['article:read', 'comment:read', 'comment:write']
    }

    const permissions = rolePermissions[userInfo.value.role] || []
    return permissions.includes('*') || permissions.includes(permission)
  }

  return {
    token,
    userInfo,
    isLoggedIn,
    isAdmin,
    isEditor,
    login,
    logout,
    getUserInfo,
    updateUserInfo,
    changePassword,
    hasPermission
  }
})
