<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAdminStore } from '@/stores/admin'
import { formatDate } from '@/utils'
import type { User, PageQuery } from '@/types'

const adminStore = useAdminStore()

const query = ref<PageQuery>({
  page: 1,
  pageSize: 10
})

const users = ref<User[]>([])
const total = ref(0)
const loading = ref(false)

const roleOptions = [
  { label: '管理员', value: 'admin' },
  { label: '编辑', value: 'editor' },
  { label: '普通用户', value: 'user' }
]

onMounted(() => {
  fetchUsers()
})

async function fetchUsers() {
  loading.value = true
  try {
    const result = await adminStore.fetchUsers(query.value)
    users.value = result.list
    total.value = result.total
  } finally {
    loading.value = false
  }
}

function handlePageChange(page: number) {
  query.value.page = page
  fetchUsers()
}

async function handleStatusChange(user: User) {
  const newStatus = user.status === 1 ? 0 : 1
  await adminStore.updateUserStatus(user.id, newStatus as 0 | 1)
  user.status = newStatus as 0 | 1
  ElMessage.success(newStatus === 1 ? '已启用' : '已禁用')
}

async function handleRoleChange(user: User, role: string) {
  await adminStore.updateUserRole(user.id, role)
  user.role = role as 'admin' | 'editor' | 'user'
  ElMessage.success('角色更新成功')
}

async function handleDelete(id: number) {
  await ElMessageBox.confirm('确定要删除这个用户吗？', '提示', {
    type: 'warning'
  })

  await adminStore.deleteUser(id)
  ElMessage.success('删除成功')
  fetchUsers()
}

function getRoleType(role: string) {
  const types: Record<string, string> = {
    admin: 'danger',
    editor: 'warning',
    user: 'info'
  }
  return types[role] || 'info'
}

function getRoleLabel(role: string) {
  const labels: Record<string, string> = {
    admin: '管理员',
    editor: '编辑',
    user: '普通用户'
  }
  return labels[role] || role
}
</script>

<template>
  <div class="user-manage">
    <div class="page-header">
      <h1 class="page-title">用户管理</h1>
    </div>

    <div class="table-card">
      <el-table :data="users" v-loading="loading" stripe>
        <el-table-column type="index" width="60" label="#" />

        <el-table-column label="用户" min-width="200">
          <template #default="{ row }">
            <div class="user-cell">
              <el-avatar :size="40" :src="row.avatar">
                {{ row.nickname?.charAt(0) }}
              </el-avatar>
              <div class="user-info">
                <span class="nickname">{{ row.nickname }}</span>
                <span class="username">@{{ row.username }}</span>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="email" label="邮箱" width="200" />

        <el-table-column prop="role" label="角色" width="120">
          <template #default="{ row }">
            <el-dropdown @command="(role: string) => handleRoleChange(row, role)">
              <el-tag :type="getRoleType(row.role)" class="role-tag">
                {{ getRoleLabel(row.role) }}
                <el-icon><ArrowDown /></el-icon>
              </el-tag>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item
                    v-for="option in roleOptions"
                    :key="option.value"
                    :command="option.value"
                    :disabled="row.role === option.value"
                  >
                    {{ option.label }}
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </el-table-column>

        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-switch
              :model-value="row.status === 1"
              @change="handleStatusChange(row)"
              :disabled="row.role === 'admin'"
            />
          </template>
        </el-table-column>

        <el-table-column prop="lastLoginAt" label="最后登录" width="170">
          <template #default="{ row }">
            {{ formatDate(row.lastLoginAt) }}
          </template>
        </el-table-column>

        <el-table-column prop="createdAt" label="注册时间" width="170">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>

        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button
              text
              type="danger"
              size="small"
              :disabled="row.role === 'admin'"
              @click="handleDelete(row.id)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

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
  </div>
</template>

<style lang="scss" scoped>
.user-manage {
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

    .user-cell {
      display: flex;
      align-items: center;
      gap: $spacing-md;

      .user-info {
        display: flex;
        flex-direction: column;

        .nickname {
          font-weight: 500;
        }

        .username {
          font-size: $font-xs;
          color: $text-secondary;
        }
      }
    }

    .role-tag {
      cursor: pointer;

      .el-icon {
        margin-left: 4px;
      }
    }
  }

  .pagination-wrapper {
    display: flex;
    justify-content: flex-end;
    margin-top: $spacing-lg;
  }
}
</style>
