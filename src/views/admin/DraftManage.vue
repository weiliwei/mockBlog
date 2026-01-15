<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useArticleStore } from '@/stores/article'
import { formatDate } from '@/utils'
import type { PageQuery } from '@/types'

const router = useRouter()
const articleStore = useArticleStore()

const query = ref<PageQuery>({
  page: 1,
  pageSize: 10
})

onMounted(() => {
  fetchDrafts()
})

async function fetchDrafts() {
  await articleStore.fetchDrafts(query.value)
}

function handlePageChange(page: number) {
  query.value.page = page
  fetchDrafts()
}

function goToEdit(id: number) {
  router.push(`/admin/articles/edit/${id}`)
}

async function handlePublish(id: number) {
  await articleStore.publishDraft(id)
  ElMessage.success('发布成功')
  fetchDrafts()
}

async function handleDelete(id: number) {
  await ElMessageBox.confirm('确定要删除这篇草稿吗？', '提示', {
    type: 'warning'
  })

  await articleStore.deleteArticle(id)
  ElMessage.success('删除成功')
  fetchDrafts()
}
</script>

<template>
  <div class="draft-manage">
    <div class="page-header">
      <h1 class="page-title">草稿箱</h1>
      <el-button type="primary" @click="router.push('/admin/articles/create')">
        <el-icon><Plus /></el-icon>
        新建草稿
      </el-button>
    </div>

    <div class="table-card">
      <el-table :data="articleStore.drafts" v-loading="articleStore.loading" stripe>
        <el-table-column type="index" width="60" label="#" />

        <el-table-column prop="title" label="标题" min-width="300">
          <template #default="{ row }">
            <a class="article-link" @click="goToEdit(row.id)">{{ row.title }}</a>
          </template>
        </el-table-column>

        <el-table-column prop="categoryName" label="分类" width="120" />

        <el-table-column prop="createdAt" label="创建时间" width="170">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>

        <el-table-column prop="updatedAt" label="更新时间" width="170">
          <template #default="{ row }">
            {{ formatDate(row.updatedAt) }}
          </template>
        </el-table-column>

        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button text type="primary" size="small" @click="goToEdit(row.id)">
              编辑
            </el-button>
            <el-button text type="success" size="small" @click="handlePublish(row.id)">
              发布
            </el-button>
            <el-button text type="danger" size="small" @click="handleDelete(row.id)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-empty v-if="!articleStore.loading && articleStore.drafts.length === 0" description="暂无草稿" />

      <div class="pagination-wrapper" v-if="articleStore.total > query.pageSize">
        <el-pagination
          v-model:current-page="query.page"
          :page-size="query.pageSize"
          :total="articleStore.total"
          layout="total, prev, pager, next"
          @current-change="handlePageChange"
        />
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.draft-manage {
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

    .article-link {
      color: $primary-color;
      cursor: pointer;

      &:hover {
        text-decoration: underline;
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
