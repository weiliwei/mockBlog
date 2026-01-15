<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useArticleStore } from '@/stores/article'
import { formatDate } from '@/utils'
import type { Article } from '@/types'

const router = useRouter()
const articleStore = useArticleStore()

const allArticles = ref<Article[]>([])

onMounted(async () => {
  const result = await articleStore.fetchArticles({ page: 1, pageSize: 100 })
  allArticles.value = result.list
})

// 按年月分组文章
const groupedArticles = computed(() => {
  const groups: Record<string, Article[]> = {}

  allArticles.value.forEach(article => {
    const yearMonth = formatDate(article.createdAt, 'YYYY年MM月')
    if (!groups[yearMonth]) {
      groups[yearMonth] = []
    }
    groups[yearMonth].push(article)
  })

  // 按时间倒序排列
  return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]))
})

function goToArticle(id: number) {
  router.push(`/article/${id}`)
}
</script>

<template>
  <div class="archives-page">
    <div class="archives-header">
      <h1 class="page-title">文章归档</h1>
      <p class="total-count">共 {{ allArticles.length }} 篇文章</p>
    </div>

    <div class="timeline" v-loading="articleStore.loading">
      <div v-for="[yearMonth, articles] in groupedArticles" :key="yearMonth" class="timeline-group">
        <div class="timeline-header">
          <span class="year-month">{{ yearMonth }}</span>
          <span class="count">{{ articles.length }} 篇</span>
        </div>

        <ul class="article-list">
          <li
            v-for="article in articles"
            :key="article.id"
            class="article-item"
            @click="goToArticle(article.id)"
          >
            <span class="article-date">{{ formatDate(article.createdAt, 'MM-DD') }}</span>
            <span class="article-title">{{ article.title }}</span>
            <el-tag size="small" type="info">{{ article.categoryName }}</el-tag>
          </li>
        </ul>
      </div>

      <el-empty v-if="!articleStore.loading && allArticles.length === 0" description="暂无文章" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.archives-page {
  .archives-header {
    background: $bg-white;
    border-radius: $radius-md;
    padding: $spacing-xl;
    margin-bottom: $spacing-xl;
    text-align: center;
    box-shadow: $shadow-sm;

    .page-title {
      font-size: 28px;
      font-weight: 600;
      margin-bottom: $spacing-sm;
    }

    .total-count {
      color: $text-secondary;
    }
  }

  .timeline {
    background: $bg-white;
    border-radius: $radius-md;
    padding: $spacing-xl;
    box-shadow: $shadow-sm;

    .timeline-group {
      position: relative;
      padding-left: $spacing-xl;
      margin-bottom: $spacing-xl;

      &::before {
        content: '';
        position: absolute;
        left: 8px;
        top: 0;
        bottom: 0;
        width: 2px;
        background: $border-color;
      }

      &:last-child {
        margin-bottom: 0;
      }

      .timeline-header {
        display: flex;
        align-items: center;
        gap: $spacing-md;
        margin-bottom: $spacing-md;
        position: relative;

        &::before {
          content: '';
          position: absolute;
          left: -20px;
          top: 50%;
          transform: translateY(-50%);
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: $primary-color;
          border: 2px solid $bg-white;
        }

        .year-month {
          font-size: $font-xl;
          font-weight: 600;
          color: $text-primary;
        }

        .count {
          color: $text-secondary;
          font-size: $font-sm;
        }
      }

      .article-list {
        list-style: none;

        .article-item {
          display: flex;
          align-items: center;
          gap: $spacing-md;
          padding: $spacing-sm 0;
          cursor: pointer;
          transition: all 0.3s;
          position: relative;

          &::before {
            content: '';
            position: absolute;
            left: -16px;
            top: 50%;
            transform: translateY(-50%);
            width: 6px;
            height: 6px;
            border-radius: 50%;
            background: $border-color;
            transition: all 0.3s;
          }

          &:hover {
            &::before {
              background: $primary-color;
            }

            .article-title {
              color: $primary-color;
            }
          }

          .article-date {
            color: $text-secondary;
            font-size: $font-sm;
            flex-shrink: 0;
          }

          .article-title {
            flex: 1;
            color: $text-primary;
            transition: color 0.3s;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }

          .el-tag {
            flex-shrink: 0;
          }
        }
      }
    }
  }
}
</style>
