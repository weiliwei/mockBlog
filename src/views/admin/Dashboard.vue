<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAdminStore } from '@/stores/admin'
import { useArticleStore } from '@/stores/article'
import type { Statistics, ViewTrend, Article } from '@/types'

const router = useRouter()
const adminStore = useAdminStore()
const articleStore = useArticleStore()

const statistics = ref<Statistics | null>(null)
const viewTrends = ref<ViewTrend[]>([])
const recentArticles = ref<Article[]>([])

onMounted(async () => {
  statistics.value = await adminStore.fetchStatistics()
  viewTrends.value = await adminStore.fetchViewTrends(7)
  const result = await articleStore.fetchArticles({ page: 1, pageSize: 5 })
  recentArticles.value = result.list
})

const statCards = [
  { icon: 'Document', title: '文章总数', key: 'articleCount', color: '#409eff' },
  { icon: 'Folder', title: '分类数量', key: 'categoryCount', color: '#67c23a' },
  { icon: 'PriceTag', title: '标签数量', key: 'tagCount', color: '#e6a23c' },
  { icon: 'ChatDotRound', title: '评论总数', key: 'commentCount', color: '#f56c6c' },
  { icon: 'View', title: '总访问量', key: 'viewCount', color: '#909399' },
  { icon: 'User', title: '用户数量', key: 'userCount', color: '#00d4ff' }
]

function goToArticle(id: number) {
  router.push(`/admin/articles/edit/${id}`)
}

function goToCreate() {
  router.push('/admin/articles/create')
}
</script>

<template>
  <div class="dashboard-page">
    <h1 class="page-title">控制台</h1>

    <!-- 统计卡片 -->
    <div class="stat-cards">
      <div
        v-for="card in statCards"
        :key="card.key"
        class="stat-card"
        :style="{ borderTopColor: card.color }"
      >
        <div class="stat-icon" :style="{ backgroundColor: card.color }">
          <el-icon :size="24"><component :is="card.icon" /></el-icon>
        </div>
        <div class="stat-info">
          <span class="stat-value">{{ statistics?.[card.key as keyof Statistics] || 0 }}</span>
          <span class="stat-title">{{ card.title }}</span>
        </div>
      </div>
    </div>

    <el-row :gutter="24">
      <!-- 访问趋势 -->
      <el-col :span="16">
        <div class="card">
          <div class="card-header">
            <h3>访问趋势（近7天）</h3>
          </div>
          <div class="chart-wrapper">
            <div class="simple-chart">
              <div
                v-for="(trend, index) in viewTrends"
                :key="index"
                class="chart-bar"
              >
                <div
                  class="bar"
                  :style="{
                    height: `${(trend.count / Math.max(...viewTrends.map(t => t.count))) * 150}px`
                  }"
                ></div>
                <span class="bar-label">{{ trend.date.slice(5) }}</span>
                <span class="bar-value">{{ trend.count }}</span>
              </div>
            </div>
          </div>
        </div>
      </el-col>

      <!-- 快捷操作 -->
      <el-col :span="8">
        <div class="card">
          <div class="card-header">
            <h3>快捷操作</h3>
          </div>
          <div class="quick-actions">
            <el-button type="primary" @click="goToCreate">
              <el-icon><Edit /></el-icon>
              发布文章
            </el-button>
            <el-button @click="router.push('/admin/categories')">
              <el-icon><Folder /></el-icon>
              分类管理
            </el-button>
            <el-button @click="router.push('/admin/tags')">
              <el-icon><PriceTag /></el-icon>
              标签管理
            </el-button>
            <el-button @click="router.push('/admin/comments')">
              <el-icon><ChatDotRound /></el-icon>
              评论管理
            </el-button>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 最新文章 -->
    <div class="card mt-lg">
      <div class="card-header">
        <h3>最新文章</h3>
        <el-button text type="primary" @click="router.push('/admin/articles')">
          查看更多
        </el-button>
      </div>
      <el-table :data="recentArticles" stripe>
        <el-table-column prop="title" label="标题" min-width="200">
          <template #default="{ row }">
            <a class="article-link" @click="goToArticle(row.id)">{{ row.title }}</a>
          </template>
        </el-table-column>
        <el-table-column prop="categoryName" label="分类" width="120" />
        <el-table-column prop="viewCount" label="浏览" width="100" />
        <el-table-column prop="commentCount" label="评论" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'published' ? 'success' : 'info'" size="small">
              {{ row.status === 'published' ? '已发布' : '草稿' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.dashboard-page {
  .page-title {
    font-size: $font-xxl;
    font-weight: 600;
    margin-bottom: $spacing-lg;
  }

  .stat-cards {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: $spacing-md;
    margin-bottom: $spacing-lg;

    .stat-card {
      background: $bg-white;
      border-radius: $radius-md;
      padding: $spacing-lg;
      display: flex;
      align-items: center;
      gap: $spacing-md;
      box-shadow: $shadow-sm;
      border-top: 3px solid;

      .stat-icon {
        width: 48px;
        height: 48px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #fff;
      }

      .stat-info {
        .stat-value {
          display: block;
          font-size: 24px;
          font-weight: 600;
          color: $text-primary;
        }

        .stat-title {
          font-size: $font-sm;
          color: $text-secondary;
        }
      }
    }
  }

  .card {
    background: $bg-white;
    border-radius: $radius-md;
    padding: $spacing-lg;
    box-shadow: $shadow-sm;

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: $spacing-md;

      h3 {
        font-size: $font-lg;
        font-weight: 600;
      }
    }
  }

  .chart-wrapper {
    height: 200px;
    display: flex;
    align-items: flex-end;

    .simple-chart {
      width: 100%;
      display: flex;
      justify-content: space-around;
      align-items: flex-end;
      height: 100%;
      padding-bottom: 30px;

      .chart-bar {
        display: flex;
        flex-direction: column;
        align-items: center;
        position: relative;

        .bar {
          width: 40px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 4px 4px 0 0;
          transition: height 0.3s;
        }

        .bar-label {
          position: absolute;
          bottom: -25px;
          font-size: $font-xs;
          color: $text-secondary;
        }

        .bar-value {
          position: absolute;
          top: -20px;
          font-size: $font-xs;
          color: $text-primary;
          font-weight: 500;
        }
      }
    }
  }

  .quick-actions {
    display: flex;
    flex-direction: column;
    gap: $spacing-sm;

    .el-button {
      justify-content: flex-start;
    }
  }

  .article-link {
    color: $primary-color;
    cursor: pointer;

    &:hover {
      text-decoration: underline;
    }
  }
}
</style>
