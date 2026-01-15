import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Article, ArticleForm, PageQuery, PageResult } from '@/types'
import { get, post, put, del } from '@/utils/request'

export const useArticleStore = defineStore('article', () => {
  const articles = ref<Article[]>([])
  const currentArticle = ref<Article | null>(null)
  const total = ref(0)
  const loading = ref(false)
  const drafts = ref<Article[]>([])

  // 获取文章列表
  async function fetchArticles(query: PageQuery): Promise<PageResult<Article>> {
    loading.value = true
    try {
      const res = await get<{ code: number; data: PageResult<Article> }>('/articles', query)
      articles.value = res.data.list
      total.value = res.data.total
      return res.data
    } finally {
      loading.value = false
    }
  }

  // 获取文章详情
  async function fetchArticle(id: number): Promise<Article> {
    loading.value = true
    try {
      const res = await get<{ code: number; data: Article }>(`/articles/${id}`)
      currentArticle.value = res.data
      return res.data
    } finally {
      loading.value = false
    }
  }

  // 创建文章
  async function createArticle(form: ArticleForm): Promise<Article> {
    const res = await post<{ code: number; data: Article }>('/articles', form)
    return res.data
  }

  // 更新文章
  async function updateArticle(id: number, form: ArticleForm): Promise<Article> {
    const res = await put<{ code: number; data: Article }>(`/articles/${id}`, form)
    return res.data
  }

  // 删除文章
  async function deleteArticle(id: number): Promise<void> {
    await del(`/articles/${id}`)
    articles.value = articles.value.filter(a => a.id !== id)
  }

  // 获取草稿列表
  async function fetchDrafts(query: PageQuery): Promise<PageResult<Article>> {
    loading.value = true
    try {
      const res = await get<{ code: number; data: PageResult<Article> }>('/articles/drafts', query)
      drafts.value = res.data.list
      return res.data
    } finally {
      loading.value = false
    }
  }

  // 保存草稿
  async function saveDraft(form: ArticleForm): Promise<Article> {
    const res = await post<{ code: number; data: Article }>('/articles/draft', form)
    return res.data
  }

  // 发布草稿
  async function publishDraft(id: number): Promise<Article> {
    const res = await post<{ code: number; data: Article }>(`/articles/${id}/publish`)
    return res.data
  }

  // 置顶文章
  async function toggleTop(id: number): Promise<void> {
    await post(`/articles/${id}/toggle-top`)
    const article = articles.value.find(a => a.id === id)
    if (article) {
      article.isTop = !article.isTop
    }
  }

  // 点赞文章
  async function likeArticle(id: number): Promise<number> {
    const res = await post<{ code: number; data: { likeCount: number } }>(`/articles/${id}/like`)
    if (currentArticle.value && currentArticle.value.id === id) {
      currentArticle.value.likeCount = res.data.likeCount
    }
    return res.data.likeCount
  }

  // 增加浏览量
  async function incrementView(id: number): Promise<void> {
    await post(`/articles/${id}/view`)
    if (currentArticle.value && currentArticle.value.id === id) {
      currentArticle.value.viewCount++
    }
  }

  // 搜索文章
  async function searchArticles(keyword: string, page: number = 1): Promise<PageResult<Article>> {
    const res = await get<{ code: number; data: PageResult<Article> }>('/articles/search', {
      keyword,
      page,
      pageSize: 10
    })
    return res.data
  }

  // 获取热门文章
  async function fetchHotArticles(limit: number = 10): Promise<Article[]> {
    const res = await get<{ code: number; data: Article[] }>('/articles/hot', { limit })
    return res.data
  }

  // 获取推荐文章
  async function fetchRecommendArticles(articleId: number, limit: number = 5): Promise<Article[]> {
    const res = await get<{ code: number; data: Article[] }>(`/articles/${articleId}/recommend`, { limit })
    return res.data
  }

  return {
    articles,
    currentArticle,
    total,
    loading,
    drafts,
    fetchArticles,
    fetchArticle,
    createArticle,
    updateArticle,
    deleteArticle,
    fetchDrafts,
    saveDraft,
    publishDraft,
    toggleTop,
    likeArticle,
    incrementView,
    searchArticles,
    fetchHotArticles,
    fetchRecommendArticles
  }
})
