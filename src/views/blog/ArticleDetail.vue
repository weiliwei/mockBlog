<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useArticleStore } from '@/stores/article'
import { useCommentStore } from '@/stores/comment'
import { useUserStore } from '@/stores/user'
import { formatDate, fromNow } from '@/utils'
import { MdPreview, MdCatalog } from 'md-editor-v3'
import 'md-editor-v3/lib/preview.css'
import type { Article, CommentForm } from '@/types'
import { Star } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const articleStore = useArticleStore()
const commentStore = useCommentStore()
const userStore = useUserStore()

const id = 'preview-only'
const scrollElement = document.documentElement

const article = computed(() => articleStore.currentArticle)
const recommendArticles = ref<Article[]>([])
const liked = ref(false)

const commentForm = ref<CommentForm>({
  articleId: 0,
  content: '',
  parentId: undefined,
  replyToUserId: undefined
})
const replyingTo = ref<{ id: number; nickname: string } | null>(null)
const commentSubmitting = ref(false)

onMounted(async () => {
  const articleId = parseInt(route.params.id as string)
  commentForm.value.articleId = articleId

  await articleStore.fetchArticle(articleId)
  await articleStore.incrementView(articleId)
  await commentStore.fetchComments(articleId, { page: 1, pageSize: 20 })

  recommendArticles.value = await articleStore.fetchRecommendArticles(articleId, 5)
})

async function handleLike() {
  if (!article.value) return

  if (liked.value) {
    ElMessage.warning('您已经点赞过了')
    return
  }

  await articleStore.likeArticle(article.value.id)
  liked.value = true
  ElMessage.success('点赞成功')
}

function handleReply(comment: any) {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    router.push({ name: 'Login', query: { redirect: route.fullPath } })
    return
  }

  replyingTo.value = { id: comment.id, nickname: comment.user.nickname }
  commentForm.value.parentId = comment.id
  commentForm.value.replyToUserId = comment.userId

  // 滚动到评论框
  document.querySelector('.comment-form')?.scrollIntoView({ behavior: 'smooth' })
}

function cancelReply() {
  replyingTo.value = null
  commentForm.value.parentId = undefined
  commentForm.value.replyToUserId = undefined
}

async function submitComment() {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    router.push({ name: 'Login', query: { redirect: route.fullPath } })
    return
  }

  if (!commentForm.value.content.trim()) {
    ElMessage.warning('请输入评论内容')
    return
  }

  commentSubmitting.value = true
  try {
    await commentStore.createComment(commentForm.value)
    ElMessage.success('评论成功')
    commentForm.value.content = ''
    cancelReply()
  } finally {
    commentSubmitting.value = false
  }
}

async function handleLikeComment(commentId: number) {
  await commentStore.likeComment(commentId)
}

function goToArticle(id: number) {
  router.push(`/article/${id}`)
}
</script>

<template>
  <div class="article-detail" v-loading="articleStore.loading">
    <template v-if="article">
      <!-- 文章头部 -->
      <header class="article-header">
        <h1 class="article-title">{{ article.title }}</h1>

        <div class="article-meta">
          <el-avatar :size="40" :src="article.author.avatar">
            {{ article.author.nickname?.charAt(0) }}
          </el-avatar>
          <div class="meta-info">
            <span class="author-name">{{ article.author.nickname }}</span>
            <div class="meta-stats">
              <span>{{ formatDate(article.publishedAt, 'YYYY-MM-DD') }}</span>
              <span><el-icon><View /></el-icon> {{ article.viewCount }}</span>
              <span><el-icon><ChatDotRound /></el-icon> {{ article.commentCount }}</span>
            </div>
          </div>
        </div>

        <!-- 封面图 -->
        <div class="article-cover" v-if="article.cover">
          <img :src="article.cover" :alt="article.title" />
        </div>
      </header>

      <!-- 文章内容 -->
      <div class="article-body">
        <div class="content-wrapper">
          <MdPreview :editorId="id" :modelValue="article.content" />
        </div>

        <!-- 目录 -->
        <div class="article-catalog">
          <div class="catalog-title">目录</div>
          <MdCatalog :editorId="id" :scrollElement="scrollElement" />
        </div>
      </div>

      <!-- 标签和操作 -->
      <footer class="article-footer">
        <div class="article-tags">
          <el-tag
            v-for="tag in article.tags"
            :key="tag.id"
            :color="tag.color"
            @click="router.push(`/tag/${tag.id}`)"
          >
            {{ tag.name }}
          </el-tag>
        </div>

        <div class="article-actions">
          <el-button
            :type="liked ? 'danger' : 'default'"
            :icon="Star"
            @click="handleLike"
          >
            {{ liked ? '已点赞' : '点赞' }} {{ article.likeCount }}
          </el-button>
        </div>
      </footer>

      <!-- 推荐文章 -->
      <div class="recommend-section" v-if="recommendArticles.length > 0">
        <h3 class="section-title">相关推荐</h3>
        <div class="recommend-list">
          <div
            v-for="item in recommendArticles"
            :key="item.id"
            class="recommend-item"
            @click="goToArticle(item.id)"
          >
            <img :src="item.cover" :alt="item.title" class="recommend-cover" />
            <div class="recommend-info">
              <h4 class="recommend-title text-ellipsis-2">{{ item.title }}</h4>
              <span class="recommend-date">{{ fromNow(item.createdAt) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 评论区 -->
      <div class="comment-section">
        <h3 class="section-title">
          评论 <span class="comment-count">({{ commentStore.total }})</span>
        </h3>

        <!-- 评论表单 -->
        <div class="comment-form">
          <div v-if="replyingTo" class="replying-info">
            回复 @{{ replyingTo.nickname }}
            <el-button text type="primary" @click="cancelReply">取消</el-button>
          </div>

          <el-input
            v-model="commentForm.content"
            type="textarea"
            :rows="4"
            :placeholder="userStore.isLoggedIn ? '写下你的评论...' : '请先登录后再评论'"
            :disabled="!userStore.isLoggedIn"
          />

          <div class="form-footer">
            <el-button
              type="primary"
              :loading="commentSubmitting"
              :disabled="!userStore.isLoggedIn"
              @click="submitComment"
            >
              发表评论
            </el-button>
          </div>
        </div>

        <!-- 评论列表 -->
        <div class="comment-list" v-loading="commentStore.loading">
          <div
            v-for="comment in commentStore.comments"
            :key="comment.id"
            class="comment-item"
          >
            <el-avatar :size="40" :src="comment.user.avatar">
              {{ comment.user.nickname?.charAt(0) }}
            </el-avatar>

            <div class="comment-content">
              <div class="comment-header">
                <span class="commenter-name">{{ comment.user.nickname }}</span>
                <span class="comment-time">{{ fromNow(comment.createdAt) }}</span>
              </div>

              <p class="comment-text">{{ comment.content }}</p>

              <div class="comment-actions">
                <span class="action-item" @click="handleLikeComment(comment.id)">
                  <el-icon><Star /></el-icon> {{ comment.likeCount }}
                </span>
                <span class="action-item" @click="handleReply(comment)">
                  <el-icon><ChatDotRound /></el-icon> 回复
                </span>
              </div>

              <!-- 子评论 -->
              <div class="reply-list" v-if="comment.children && comment.children.length > 0">
                <div
                  v-for="reply in comment.children"
                  :key="reply.id"
                  class="reply-item"
                >
                  <el-avatar :size="32" :src="reply.user.avatar">
                    {{ reply.user.nickname?.charAt(0) }}
                  </el-avatar>

                  <div class="reply-content">
                    <div class="reply-header">
                      <span class="replier-name">{{ reply.user.nickname }}</span>
                      <span v-if="reply.replyTo" class="reply-to">
                        回复 @{{ reply.replyTo.nickname }}
                      </span>
                      <span class="reply-time">{{ fromNow(reply.createdAt) }}</span>
                    </div>
                    <p class="reply-text">{{ reply.content }}</p>
                    <div class="reply-actions">
                      <span class="action-item" @click="handleLikeComment(reply.id)">
                        <el-icon><Star /></el-icon> {{ reply.likeCount }}
                      </span>
                      <span class="action-item" @click="handleReply(reply)">
                        <el-icon><ChatDotRound /></el-icon> 回复
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <el-empty v-if="commentStore.comments.length === 0" description="暂无评论，快来抢沙发吧~" />
        </div>
      </div>
    </template>

    <el-empty v-else-if="!articleStore.loading" description="文章不存在" />
  </div>
</template>

<style lang="scss" scoped>
.article-detail {
  background: $bg-white;
  border-radius: $radius-md;
  padding: $spacing-xl;
  box-shadow: $shadow-sm;

  .article-header {
    margin-bottom: $spacing-xl;

    .article-title {
      font-size: 28px;
      font-weight: 700;
      color: $text-primary;
      line-height: 1.4;
      margin-bottom: $spacing-lg;
    }

    .article-meta {
      display: flex;
      align-items: center;
      gap: $spacing-md;
      margin-bottom: $spacing-lg;

      .meta-info {
        .author-name {
          font-weight: 500;
          color: $text-primary;
        }

        .meta-stats {
          display: flex;
          gap: $spacing-md;
          color: $text-secondary;
          font-size: $font-sm;
          margin-top: 4px;

          span {
            display: flex;
            align-items: center;
            gap: 4px;
          }
        }
      }
    }

    .article-cover {
      border-radius: $radius-md;
      overflow: hidden;

      img {
        width: 100%;
        max-height: 400px;
        object-fit: cover;
      }
    }
  }

  .article-body {
    display: flex;
    gap: $spacing-xl;

    .content-wrapper {
      flex: 1;
      min-width: 0;
    }

    .article-catalog {
      width: 200px;
      flex-shrink: 0;
      position: sticky;
      top: 80px;
      max-height: calc(100vh - 100px);
      overflow: auto;

      .catalog-title {
        font-weight: 600;
        margin-bottom: $spacing-md;
        color: $text-primary;
      }

      :deep(.md-editor-catalog) {
        font-size: $font-sm;

        .md-editor-catalog-link {
          color: $text-regular;
          padding: 4px 4px 0;

          &:hover,
          &.md-editor-catalog-active {
            color: $primary-color;
          }
        }
      }
    }
  }

  .article-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: $spacing-lg 0;
    margin-top: $spacing-xl;
    border-top: 1px solid $border-lighter;

    .article-tags {
      display: flex;
      gap: $spacing-sm;

      .el-tag {
        cursor: pointer;
        color: #fff;
        border: none;
      }
    }
  }

  .section-title {
    font-size: $font-xl;
    font-weight: 600;
    color: $text-primary;
    margin-bottom: $spacing-lg;
    padding-bottom: $spacing-sm;
    border-bottom: 2px solid $primary-color;
    display: inline-block;

    .comment-count {
      color: $text-secondary;
      font-weight: normal;
    }
  }

  .recommend-section {
    margin-top: $spacing-xl;
    padding-top: $spacing-xl;
    border-top: 1px solid $border-lighter;

    .recommend-list {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: $spacing-md;
    }

    .recommend-item {
      cursor: pointer;
      border-radius: $radius-md;
      overflow: hidden;
      background: $bg-light;
      transition: transform 0.3s;

      &:hover {
        transform: translateY(-2px);
      }

      .recommend-cover {
        width: 100%;
        height: 120px;
        object-fit: cover;
      }

      .recommend-info {
        padding: $spacing-sm;

        .recommend-title {
          font-size: $font-md;
          color: $text-primary;
          margin-bottom: 4px;
        }

        .recommend-date {
          font-size: $font-xs;
          color: $text-secondary;
        }
      }
    }
  }

  .comment-section {
    margin-top: $spacing-xl;
    padding-top: $spacing-xl;
    border-top: 1px solid $border-lighter;

    .comment-form {
      margin-bottom: $spacing-xl;

      .replying-info {
        margin-bottom: $spacing-sm;
        color: $text-secondary;
        font-size: $font-sm;
      }

      .form-footer {
        margin-top: $spacing-md;
        text-align: right;
      }
    }

    .comment-item {
      display: flex;
      gap: $spacing-md;
      padding: $spacing-lg 0;
      border-bottom: 1px solid $border-lighter;

      .comment-content {
        flex: 1;

        .comment-header {
          display: flex;
          align-items: center;
          gap: $spacing-sm;
          margin-bottom: $spacing-sm;

          .commenter-name {
            font-weight: 500;
            color: $text-primary;
          }

          .comment-time {
            color: $text-secondary;
            font-size: $font-xs;
          }
        }

        .comment-text {
          color: $text-regular;
          line-height: 1.6;
          margin-bottom: $spacing-sm;
        }

        .comment-actions {
          display: flex;
          gap: $spacing-md;

          .action-item {
            display: flex;
            align-items: center;
            gap: 4px;
            color: $text-secondary;
            font-size: $font-sm;
            cursor: pointer;

            &:hover {
              color: $primary-color;
            }
          }
        }
      }
    }

    .reply-list {
      margin-top: $spacing-md;
      padding: $spacing-md;
      background: $bg-light;
      border-radius: $radius-md;

      .reply-item {
        display: flex;
        gap: $spacing-sm;
        padding: $spacing-sm 0;

        &:not(:last-child) {
          border-bottom: 1px solid $border-lighter;
        }

        .reply-content {
          flex: 1;

          .reply-header {
            display: flex;
            align-items: center;
            gap: $spacing-xs;
            font-size: $font-sm;
            margin-bottom: 4px;

            .replier-name {
              font-weight: 500;
              color: $text-primary;
            }

            .reply-to {
              color: $primary-color;
            }

            .reply-time {
              color: $text-secondary;
              font-size: $font-xs;
            }
          }

          .reply-text {
            color: $text-regular;
            font-size: $font-sm;
            margin-bottom: 4px;
          }

          .reply-actions {
            display: flex;
            gap: $spacing-sm;

            .action-item {
              display: flex;
              align-items: center;
              gap: 2px;
              color: $text-secondary;
              font-size: $font-xs;
              cursor: pointer;

              &:hover {
                color: $primary-color;
              }
            }
          }
        }
      }
    }
  }
}

@media (max-width: 768px) {
  .article-detail {
    padding: $spacing-md;

    .article-body {
      flex-direction: column;

      .article-catalog {
        display: none;
      }
    }
  }
}
</style>
