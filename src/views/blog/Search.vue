<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useArticleStore } from '@/stores/article'
import { fromNow } from '@/utils'
import type { Article, PageResult } from '@/types'
import { Search } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const articleStore = useArticleStore()

const keyword = ref('')
const searchResult = ref<PageResult<Article> | null>(null)
const currentPage = ref(1)
const loading = ref(false)

onMounted(() => {
  keyword.value = (route.query.keyword as string) || ''
  if (keyword.value) {
    doSearch()
  }
})

watch(() => route.query.keyword, (newKeyword) => {
  keyword.value = (newKeyword as string) || ''
  if (keyword.value) {
    currentPage.value = 1
    doSearch()
  }
})

async function doSearch() {
  if (!keyword.value.trim()) return

  loading.value = true
  try {
    searchResult.value = await articleStore.searchArticles(keyword.value, currentPage.value)
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  if (keyword.value.trim()) {
    router.push({ name: 'Search', query: { keyword: keyword.value } })
  }
}

function handlePageChange(page: number) {
  currentPage.value = page
  doSearch()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function goToArticle(id: number) {
  router.push(`/article/${id}`)
}

function highlightKeyword(text: string): string {
  if (!keyword.value) return text
  const regex = new RegExp(`(${keyword.value})`, 'gi')
  return text.replace(regex, '<mark>$1</mark>')
}
</script>

<template>
  <div class="search-page">
    <!-- 搜索框 -->
    <div class="search-header">
      <h1 class="page-title">搜索文章</h1>
      <div class="search-input-wrapper">
        <el-input
          v-model="keyword"
          size="large"
          placeholder="输入关键词搜索..."
          @keyup.enter="handleSearch"
          clearable
        >
          <template #append>
            <el-button :icon="Search" @click="handleSearch" />
          </template>
        </el-input>
      </div>
    </div>

    <!-- 搜索结果 -->
    <div class="search-result" v-loading="loading">
      <template v-if="searchResult">
        <div class="result-header">
          <span v-if="searchResult.total > 0">
            找到 <strong>{{ searchResult.total }}</strong> 篇与 "<strong>{{ keyword }}</strong>" 相关的文章
          </span>
          <span v-else>
            没有找到与 "<strong>{{ keyword }}</strong>" 相关的文章
          </span>
        </div>

        <div class="article-list">
          <article
            v-for="article in searchResult.list"
            :key="article.id"
            class="article-item"
            @click="goToArticle(article.id)"
          >
            <div class="article-cover" v-if="article.cover">
              <img :src="article.cover" :alt="article.title" />
            </div>

            <div class="article-info">
              <h2 class="article-title" v-html="highlightKeyword(article.title)"></h2>
              <p class="article-summary" v-html="highlightKeyword(article.summary)"></p>
              <div class="article-meta">
                <span class="category">{{ article.categoryName }}</span>
                <span class="date">{{ fromNow(article.createdAt) }}</span>
                <span class="views"><el-icon><View /></el-icon> {{ article.viewCount }}</span>
              </div>
            </div>
          </article>
        </div>

        <!-- 分页 -->
        <div class="pagination-wrapper" v-if="searchResult.total > 10">
          <el-pagination
            v-model:current-page="currentPage"
            :page-size="10"
            :total="searchResult.total"
            layout="prev, pager, next"
            @current-change="handlePageChange"
          />
        </div>
      </template>

      <el-empty v-else-if="!loading && keyword" description="请输入关键词进行搜索" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.search-page {
  .search-header {
    background: $bg-white;
    border-radius: $radius-md;
    padding: $spacing-xl;
    margin-bottom: $spacing-lg;
    text-align: center;
    box-shadow: $shadow-sm;

    .page-title {
      font-size: $font-xxl;
      margin-bottom: $spacing-lg;
    }

    .search-input-wrapper {
      max-width: 600px;
      margin: 0 auto;
    }
  }

  .search-result {
    .result-header {
      padding: $spacing-md;
      background: $bg-white;
      border-radius: $radius-md;
      margin-bottom: $spacing-lg;
      color: $text-secondary;
      box-shadow: $shadow-sm;

      strong {
        color: $primary-color;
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
        transform: translateX(4px);
        box-shadow: $shadow-md;
      }

      .article-cover {
        width: 160px;
        height: 100px;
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

        .article-title {
          font-size: $font-lg;
          font-weight: 600;
          color: $text-primary;
          margin-bottom: $spacing-sm;

          :deep(mark) {
            background: #fef3cd;
            padding: 0 2px;
          }
        }

        .article-summary {
          color: $text-regular;
          font-size: $font-sm;
          line-height: 1.6;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          margin-bottom: $spacing-sm;

          :deep(mark) {
            background: #fef3cd;
            padding: 0 2px;
          }
        }

        .article-meta {
          display: flex;
          gap: $spacing-md;
          color: $text-secondary;
          font-size: $font-xs;

          .views {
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
}

@media (max-width: 768px) {
  .search-page {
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
