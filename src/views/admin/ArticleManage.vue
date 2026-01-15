<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useArticleStore } from '@/stores/article'
import { useCategoryStore } from '@/stores/category'
import { formatDate } from '@/utils'
import type { Article, PageQuery } from '@/types'

const router = useRouter()
const articleStore = useArticleStore()
const categoryStore = useCategoryStore()

const query = ref<PageQuery>({
  page: 1,
  pageSize: 10,
  keyword: '',
  categoryId: undefined,
  status: ''
})

onMounted(async () => {
  await categoryStore.fetchCategories()
  await fetchArticles()
})

async function fetchArticles() {
  await articleStore.fetchArticles(query.value)
}

function handleSearch() {
  query.value.page = 1
  fetchArticles()
}

function handleReset() {
  query.value = {
    page: 1,
    pageSize: 10,
    keyword: '',
    categoryId: undefined,
    status: ''
  }
  fetchArticles()
}

function handlePageChange(page: number) {
  query.value.page = page
  fetchArticles()
}

function goToCreate() {
  router.push('/admin/articles/create')
}

function goToEdit(id: number) {
  router.push(`/admin/articles/edit/${id}`)
}

async function handleToggleTop(article: Article) {
  await articleStore.toggleTop(article.id)
  ElMessage.success(article.isTop ? '已取消置顶' : '已置顶')
}

async function handleDelete(id: number) {
  await ElMessageBox.confirm('确定要删除这篇文章吗？', '提示', {
    type: 'warning'
  })

  await articleStore.deleteArticle(id)
  ElMessage.success('删除成功')
  fetchArticles()
}
</script>

<template>
  <div class="article-manage">
    <div class="page-header">
      <h1 class="page-title">文章管理</h1>
      <el-button type="primary" @click="goToCreate">
        <el-icon><Plus /></el-icon>
        发布文章
      </el-button>
    </div>

    <!-- 搜索筛选 -->
    <div class="filter-card">
      <el-form :inline="true" :model="query">
        <el-form-item label="关键词">
          <el-input
            v-model="query.keyword"
            placeholder="搜索标题"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="query.categoryId" placeholder="全部分类" clearable style="width: 200px;">
            <el-option
              v-for="category in categoryStore.categories"
              :key="category.id"
              :label="category.name"
              :value="category.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.status" placeholder="全部状态" clearable style="width: 200px;">
            <el-option label="已发布" value="published" />
            <el-option label="草稿" value="draft" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 文章列表 -->
    <div class="table-card">
      <el-table :data="articleStore.articles" v-loading="articleStore.loading" stripe>
        <el-table-column type="index" width="60" label="#" />

        <el-table-column prop="title" label="标题" min-width="250">
          <template #default="{ row }">
            <div class="article-title-cell">
              <el-tag v-if="row.isTop" type="danger" size="small">置顶</el-tag>
              <span class="title-text">{{ row.title }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="categoryName" label="分类" width="120" />

        <el-table-column label="标签" width="180">
          <template #default="{ row }">
            <el-tag
              v-for="tag in row.tags.slice(0, 2)"
              :key="tag.id"
              size="small"
              :color="tag.color"
              class="tag-item"
            >
              {{ tag.name }}
            </el-tag>
            <span v-if="row.tags.length > 2" class="more-tags">+{{ row.tags.length - 2 }}</span>
          </template>
        </el-table-column>

        <el-table-column prop="viewCount" label="浏览" width="80" />
        <el-table-column prop="commentCount" label="评论" width="80" />
        <el-table-column prop="likeCount" label="点赞" width="80" />

        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'published' ? 'success' : 'info'" size="small">
              {{ row.status === 'published' ? '已发布' : '草稿' }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="createdAt" label="创建时间" width="170">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>

        <el-table-column label="操作" width="210" fixed="right">
          <template #default="{ row }">
            <el-button text type="primary" size="small" @click="goToEdit(row.id)">
              编辑
            </el-button>
            <el-button
              text
              :type="row.isTop ? 'warning' : 'success'"
              size="small"
              @click="handleToggleTop(row)"
            >
              {{ row.isTop ? '取消置顶' : '置顶' }}
            </el-button>
            <el-button text type="danger" size="small" @click="handleDelete(row.id)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="query.page"
          :page-size="query.pageSize"
          :total="articleStore.total"
          layout="total, prev, pager, next, jumper"
          @current-change="handlePageChange"
        />
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.article-manage {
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

  .filter-card {
    background: $bg-white;
    border-radius: $radius-md;
    padding: $spacing-lg;
    margin-bottom: $spacing-lg;
    box-shadow: $shadow-sm;
  }

  .table-card {
    background: $bg-white;
    border-radius: $radius-md;
    padding: $spacing-lg;
    box-shadow: $shadow-sm;

    .article-title-cell {
      display: flex;
      align-items: center;
      gap: $spacing-sm;

      .title-text {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }

    .tag-item {
      margin-right: 4px;
    }

    .more-tags {
      color: $text-secondary;
      font-size: $font-xs;
    }
  }

  .pagination-wrapper {
    display: flex;
    justify-content: flex-end;
    margin-top: $spacing-lg;
  }
}
</style>
