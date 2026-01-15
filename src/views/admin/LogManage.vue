<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAdminStore } from '@/stores/admin'
import { formatDate } from '@/utils'
import type { OperationLog, PageQuery } from '@/types'

const adminStore = useAdminStore()

const query = ref<PageQuery>({
  page: 1,
  pageSize: 15
})

const logs = ref<OperationLog[]>([])
const total = ref(0)
const loading = ref(false)

onMounted(() => {
  fetchLogs()
})

async function fetchLogs() {
  loading.value = true
  try {
    const result = await adminStore.fetchOperationLogs(query.value)
    logs.value = result.list
    total.value = result.total
  } finally {
    loading.value = false
  }
}

function handlePageChange(page: number) {
  query.value.page = page
  fetchLogs()
}

async function handleClear() {
  await ElMessageBox.confirm('确定要清空所有操作日志吗？此操作不可恢复。', '警告', {
    type: 'warning'
  })

  await adminStore.clearOperationLogs()
  ElMessage.success('清空成功')
  fetchLogs()
}

function getMethodType(method: string) {
  const types: Record<string, string> = {
    GET: 'info',
    POST: 'success',
    PUT: 'warning',
    DELETE: 'danger'
  }
  return types[method] || 'info'
}
</script>

<template>
  <div class="log-manage">
    <div class="page-header">
      <h1 class="page-title">操作日志</h1>
      <el-button type="danger" @click="handleClear">
        <el-icon><Delete /></el-icon>
        清空日志
      </el-button>
    </div>

    <div class="table-card">
      <el-table :data="logs" v-loading="loading" stripe>
        <el-table-column type="index" width="60" label="#" />

        <el-table-column prop="username" label="操作人" width="100" />

        <el-table-column prop="module" label="模块" width="100" />

        <el-table-column prop="action" label="操作" width="80" />

        <el-table-column prop="method" label="方法" width="100">
          <template #default="{ row }">
            <el-tag :type="getMethodType(row.method)" size="small">
              {{ row.method }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="path" label="路径" min-width="200" />

        <el-table-column prop="ip" label="IP 地址" width="130" />

        <el-table-column prop="duration" label="耗时" width="100">
          <template #default="{ row }">
            {{ row.duration }}ms
          </template>
        </el-table-column>

        <el-table-column prop="result" label="结果" width="80">
          <template #default="{ row }">
            <el-tag :type="row.result === 'success' ? 'success' : 'danger'" size="small">
              {{ row.result === 'success' ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="createdAt" label="时间" width="170">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
      </el-table>

      <el-empty v-if="!loading && logs.length === 0" description="暂无日志" />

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
.log-manage {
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
