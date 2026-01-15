import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Comment, CommentForm, PageQuery, PageResult } from '@/types'
import { get, post, del } from '@/utils/request'

export const useCommentStore = defineStore('comment', () => {
  const comments = ref<Comment[]>([])
  const total = ref(0)
  const loading = ref(false)

  // 获取文章评论列表
  async function fetchComments(articleId: number, query?: PageQuery): Promise<PageResult<Comment>> {
    loading.value = true
    try {
      const res = await get<{ code: number; data: PageResult<Comment> }>(`/comments/article/${articleId}`, query)
      comments.value = res.data.list
      total.value = res.data.total
      return res.data
    } finally {
      loading.value = false
    }
  }

  // 发表评论
  async function createComment(form: CommentForm): Promise<Comment> {
    const res = await post<{ code: number; data: Comment }>('/comments', form)
    // 如果是回复，添加到对应父评论的 children 中
    if (form.parentId) {
      const parent = findComment(comments.value, form.parentId)
      if (parent) {
        if (!parent.children) parent.children = []
        parent.children.push(res.data)
      }
    } else {
      comments.value.unshift(res.data)
    }
    total.value++
    return res.data
  }

  // 删除评论
  async function deleteComment(id: number): Promise<void> {
    await del(`/comments/${id}`)
    removeComment(comments.value, id)
    total.value--
  }

  // 点赞评论
  async function likeComment(id: number): Promise<number> {
    const res = await post<{ code: number; data: { likeCount: number } }>(`/comments/${id}/like`)
    const comment = findComment(comments.value, id)
    if (comment) {
      comment.likeCount = res.data.likeCount
    }
    return res.data.likeCount
  }

  // 获取所有评论（管理后台）
  async function fetchAllComments(query: PageQuery): Promise<PageResult<Comment>> {
    loading.value = true
    try {
      const res = await get<{ code: number; data: PageResult<Comment> }>('/comments', query)
      return res.data
    } finally {
      loading.value = false
    }
  }

  // 审核评论
  async function reviewComment(id: number, status: 0 | 1): Promise<void> {
    await post(`/comments/${id}/review`, { status })
  }

  // 递归查找评论
  function findComment(list: Comment[], id: number): Comment | null {
    for (const comment of list) {
      if (comment.id === id) return comment
      if (comment.children && comment.children.length > 0) {
        const found = findComment(comment.children, id)
        if (found) return found
      }
    }
    return null
  }

  // 递归删除评论
  function removeComment(list: Comment[], id: number): boolean {
    for (let i = 0; i < list.length; i++) {
      if (list[i].id === id) {
        list.splice(i, 1)
        return true
      }
      if (list[i].children && list[i].children.length > 0) {
        if (removeComment(list[i].children, id)) return true
      }
    }
    return false
  }

  // 清空评论
  function clearComments() {
    comments.value = []
    total.value = 0
  }

  return {
    comments,
    total,
    loading,
    fetchComments,
    createComment,
    deleteComment,
    likeComment,
    fetchAllComments,
    reviewComment,
    clearComments
  }
})
