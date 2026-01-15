<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useArticleStore } from '@/stores/article'
import { useCategoryStore } from '@/stores/category'
import { fromNow } from '@/utils'

const route = useRoute()
const router = useRouter()
const articleStore = useArticleStore()
const categoryStore = useCategoryStore()

const currentPage = ref(1)
const pageSize = ref(10)

const categoryId = computed(() => parseInt(route.params.id as string))
const category = computed(() =>
  categoryStore.categories.find(c => c.id === categoryId.value)
)

onMounted(async () => {
  await categoryStore.fetchCategories()
  await fetchArticles()
})

watch(() => route.params.id, () => {
  currentPage.value = 1
  fetchArticles()
})

async function fetchArticles() {
  await articleStore.fetchArticles({
    page: currentPage.value,
    pageSize: pageSize.value,
    categoryId: categoryId.value
  })
}

function handlePageChange(page: number) {
  currentPage.value = page
  fetchArticles()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function goToArticle(id: number) {
  router.push(`/article/${id}`)
}
</script>

<template>
  <div class="category-articles">
    <!-- 分类信息 -->
    <div class="category-header">
      <el-icon :size="40"><Folder /></el-icon>
      <div class="category-info">
        <h1 class="category-name">{{ category?.name || '分类' }}</h1>
        <p class="category-desc">{{ category?.description || '该分类下的所有文章' }}</p>
        <span class="article-count">共 {{ articleStore.total }} 篇文章</span>
      </div>
    </div>

    <!-- 文章列表 -->
    <div class="article-list" v-loading="articleStore.loading">
      <article
        v-for="article in articleStore.articles"
        :key="article.id"
        class="article-item"
        @click="goToArticle(article.id)"
      >
        <div class="article-cover" v-if="article.cover">
          <img :src="article.cover" :alt="article.title" />
        </div>

        <div class="article-info">
          <h2 class="article-title">{{ article.title }}</h2>
          <p class="article-summary text-ellipsis-2">{{ article.summary }}</p>
          <div class="article-meta">
            <span class="date">{{ fromNow(article.createdAt) }}</span>
            <span class="views"><el-icon><View /></el-icon> {{ article.viewCount }}</span>
            <span class="comments"><el-icon><ChatDotRound /></el-icon> {{ article.commentCount }}</span>
          </div>
        </div>
      </article>

      <el-empty v-if="!articleStore.loading && articleStore.articles.length === 0" description="该分类下暂无文章" />
    </div>

    <!-- 分页 -->
    <div class="pagination-wrapper" v-if="articleStore.total > pageSize">
      <el-pagination
        v-model:current-page="currentPage"
        :page-size="pageSize"
        :total="articleStore.total"
        layout="prev, pager, next"
        @current-change="handlePageChange"
      />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.category-articles {
  .category-header {
    display: flex;
    align-items: center;
    gap: $spacing-lg;
    background: $bg-white;
    border-radius: $radius-md;
    padding: $spacing-xl;
    margin-bottom: $spacing-lg;
    box-shadow: $shadow-sm;

    .el-icon {
      color: $primary-color;
    }

    .category-info {
      .category-name {
        font-size: $font-xxl;
        font-weight: 600;
        color: $text-primary;
        margin-bottom: $spacing-xs;
      }

      .category-desc {
        color: $text-secondary;
        font-size: $font-sm;
        margin-bottom: $spacing-xs;
      }

      .article-count {
        color: $text-secondary;
        font-size: $font-xs;
      }
    }
  }

  .article-list {
    display: flex;
    flex-direction: column;
    gap: $spacing-md;
  }

  .article-item {
    display: flex;
    gap: $spacing-md;
    background: $bg-white;
    border-radius: $radius-md;
    padding: $spacing-lg;
    cursor: pointer;
    transition: all 0.3s;
    box-shadow: $shadow-sm;

    &:hover {
      transform: translateY(-2px);
      box-shadow: $shadow-md;

      .article-title {
        color: $primary-color;
      }
    }

    .article-cover {
      width: 180px;
      height: 120px;
      flex-shrink: 0;
      border-radius: $radius-sm;
      overflow: hidden;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }

    .article-info {
      flex: 1;
      display: flex;
      flex-direction: column;

      .article-title {
        font-size: $font-lg;
        font-weight: 600;
        color: $text-primary;
        margin-bottom: $spacing-sm;
        transition: color 0.3s;
      }

      .article-summary {
        flex: 1;
        color: $text-regular;
        font-size: $font-sm;
        line-height: 1.6;
      }

      .article-meta {
        display: flex;
        gap: $spacing-md;
        color: $text-secondary;
        font-size: $font-xs;
        margin-top: $spacing-sm;

        span {
          display: flex;
          align-items: center;
          gap: 4px;
        }
      }
    }
  }

  .pagination-wrapper {
    display: flex;
    justify-content: center;
    margin-top: $spacing-xl;
  }
}

@media (max-width: 768px) {
  .category-articles {
    .article-item {
      flex-direction: column;

      .article-cover {
        width: 100%;
        height: 150px;
      }
    }
  }
}
</style>
