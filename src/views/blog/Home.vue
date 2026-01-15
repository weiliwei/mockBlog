<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useArticleStore } from '@/stores/article'
import { formatDate, fromNow } from '@/utils'
import type { Article } from '@/types'

const router = useRouter()
const articleStore = useArticleStore()

const currentPage = ref(1)
const pageSize = ref(10)
const hotArticles = ref<Article[]>([])

onMounted(async () => {
  await fetchArticles()
  hotArticles.value = await articleStore.fetchHotArticles(5)
})

async function fetchArticles() {
  await articleStore.fetchArticles({
    page: currentPage.value,
    pageSize: pageSize.value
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
  <div class="home-page">
    <!-- 热门文章轮播 -->
    <div class="featured-section" v-if="hotArticles.length > 0">
      <el-carousel height="300px" :interval="5000">
        <el-carousel-item v-for="article in hotArticles" :key="article.id">
          <div class="featured-item" @click="goToArticle(article.id)">
            <img :src="article.cover" :alt="article.title" class="featured-cover" />
            <div class="featured-overlay">
              <h2 class="featured-title">{{ article.title }}</h2>
              <p class="featured-summary">{{ article.summary }}</p>
            </div>
          </div>
        </el-carousel-item>
      </el-carousel>
    </div>

    <!-- 文章列表 -->
    <div class="article-list" v-loading="articleStore.loading">
      <article
        v-for="article in articleStore.articles"
        :key="article.id"
        class="article-card"
        @click="goToArticle(article.id)"
      >
        <div class="article-cover" v-if="article.cover">
          <img :src="article.cover" :alt="article.title" />
          <el-tag v-if="article.isTop" type="danger" class="top-tag">置顶</el-tag>
        </div>

        <div class="article-content">
          <div class="article-meta">
            <el-tag size="small" type="info">{{ article.categoryName }}</el-tag>
            <span class="meta-date">{{ fromNow(article.createdAt) }}</span>
          </div>

          <h2 class="article-title">{{ article.title }}</h2>

          <p class="article-summary text-ellipsis-2">{{ article.summary }}</p>

          <div class="article-footer">
            <div class="article-tags">
              <el-tag
                v-for="tag in article.tags.slice(0, 3)"
                :key="tag.id"
                size="small"
                :color="tag.color"
                effect="plain"
              >
                {{ tag.name }}
              </el-tag>
            </div>

            <div class="article-stats">
              <span><el-icon><View /></el-icon> {{ article.viewCount }}</span>
              <span><el-icon><ChatDotRound /></el-icon> {{ article.commentCount }}</span>
              <span><el-icon><Star /></el-icon> {{ article.likeCount }}</span>
            </div>
          </div>
        </div>
      </article>

      <!-- 空状态 -->
      <el-empty v-if="!articleStore.loading && articleStore.articles.length === 0" description="暂无文章" />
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
.home-page {
  .featured-section {
    margin-bottom: $spacing-xl;
    border-radius: $radius-md;
    overflow: hidden;

    .featured-item {
      position: relative;
      height: 300px;
      cursor: pointer;

      .featured-cover {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .featured-overlay {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        padding: $spacing-lg;
        background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
        color: #fff;

        .featured-title {
          font-size: $font-xxl;
          margin-bottom: $spacing-sm;
        }

        .featured-summary {
          font-size: $font-sm;
          opacity: 0.9;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      }
    }
  }

  .article-list {
    display: flex;
    flex-direction: column;
    gap: $spacing-lg;
  }

  .article-card {
    display: flex;
    gap: $spacing-lg;
    background: $bg-white;
    border-radius: $radius-md;
    overflow: hidden;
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
      position: relative;
      width: 240px;
      min-height: 180px;
      flex-shrink: 0;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .top-tag {
        position: absolute;
        top: $spacing-sm;
        left: $spacing-sm;
      }
    }

    .article-content {
      flex: 1;
      padding: $spacing-lg;
      display: flex;
      flex-direction: column;

      .article-meta {
        display: flex;
        align-items: center;
        gap: $spacing-sm;
        margin-bottom: $spacing-sm;

        .meta-date {
          color: $text-secondary;
          font-size: $font-sm;
        }
      }

      .article-title {
        font-size: $font-xl;
        font-weight: 600;
        color: $text-primary;
        margin-bottom: $spacing-sm;
        transition: color 0.3s;
      }

      .article-summary {
        color: $text-regular;
        font-size: $font-md;
        line-height: 1.6;
        flex: 1;
      }

      .article-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: $spacing-md;

        .article-tags {
          display: flex;
          gap: $spacing-xs;

          .el-tag {
            border: none;
            border: none;
            color: #fff;
          }
        }

        .article-stats {
          display: flex;
          gap: $spacing-md;
          color: $text-secondary;
          font-size: $font-sm;

          span {
            display: flex;
            align-items: center;
            gap: 4px;
          }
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
  .home-page {
    .article-card {
      flex-direction: column;

      .article-cover {
        width: 100%;
        height: 200px;
      }
    }
  }
}
</style>
