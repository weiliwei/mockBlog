<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useCommentStore } from '@/stores/comment'
import { formatDate } from '@/utils'
import type { PageQuery, Comment } from '@/types'

const commentStore = useCommentStore()

const query = ref<PageQuery>({
  page: 1,
  pageSize: 10
})

const comments = ref<(Comment & { articleTitle?: string })[]>([])
const total = ref(0)
const loading = ref(false)

onMounted(() => {
  fetchComments()
})

async function fetchComments() {
  loading.value = true
  try {
    const result = await commentStore.fetchAllComments(query.value)
    comments.value = result.list as (Comment & { articleTitle?: string })[]
    total.value = result.total
  } finally {
    loading.value = false
  }
}

function handlePageChange(page: number) {
  query.value.page = page
  fetchComments()
}

async function handleReview(id: number, status: 0 | 1) {
  await commentStore.reviewComment(id, status)
  ElMessage.success(status === 1 ? '已通过审核' : '已拒绝')
  fetchComments()
}

async function handleDelete(id: number) {
  await ElMessageBox.confirm('确定要删除这条评论吗？', '提示', {
    type: 'warning'
  })

  await commentStore.deleteComment(id)
  ElMessage.success('删除成功')
  fetchComments()
}
</script>

<template>
  <div class="comment-manage">
    <div class="page-header">
      <h1 class="page-title">评论管理</h1>
    </div>

    <div class="table-card">
      <el-table :data="comments" v-loading="loading" stripe>
        <el-table-column type="index" width="60" label="#" />

        <el-table-column label="评论者" width="150">
          <template #default="{ row }">
            <div class="user-cell">
              <el-avatar :size="32" :src="row.user?.avatar">
                {{ row.user?.nickname?.charAt(0) }}
              </el-avatar>
              <span>{{ row.user?.nickname }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="content" label="内容" min-width="250">
          <template #default="{ row }">
            <div class="content-cell">
              <p class="comment-content">{{ row.content }}</p>
              <span v-if="row.articleTitle" class="article-ref">
                文章：{{ row.articleTitle }}
              </span>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="likeCount" label="点赞" width="80" />

        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'warning'" size="small">
              {{ row.status === 1 ? '已通过' : '待审核' }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="createdAt" label="评论时间" width="170">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>

        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <template v-if="row.status === 0">
              <el-button text type="success" size="small" @click="handleReview(row.id, 1)">
                通过
              </el-button>
              <el-button text type="warning" size="small" @click="handleReview(row.id, 0)">
                拒绝
              </el-button>
            </template>
            <el-button text type="danger" size="small" @click="handleDelete(row.id)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-empty v-if="!loading && comments.length === 0" description="暂无评论" />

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
.comment-manage {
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
      gap: $spacing-sm;
    }

    .content-cell {
      .comment-content {
        margin-bottom: 4px;
      }

      .article-ref {
        font-size: $font-xs;
        color: $text-secondary;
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
