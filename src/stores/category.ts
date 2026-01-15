import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Category, Tag } from '@/types'
import { get, post, put, del } from '@/utils/request'

export const useCategoryStore = defineStore('category', () => {
  const categories = ref<Category[]>([])
  const tags = ref<Tag[]>([])
  const loading = ref(false)

  // 获取分类列表
  async function fetchCategories(): Promise<Category[]> {
    loading.value = true
    try {
      const res = await get<{ code: number; data: Category[] }>('/categories')
      categories.value = res.data
      return res.data
    } finally {
      loading.value = false
    }
  }

  // 创建分类
  async function createCategory(data: Partial<Category>): Promise<Category> {
    const res = await post<{ code: number; data: Category }>('/categories', data)
    categories.value.push(res.data)
    return res.data
  }

  // 更新分类
  async function updateCategory(id: number, data: Partial<Category>): Promise<Category> {
    const res = await put<{ code: number; data: Category }>(`/categories/${id}`, data)
    const index = categories.value.findIndex(c => c.id === id)
    if (index !== -1) {
      categories.value[index] = res.data
    }
    return res.data
  }

  // 删除分类
  async function deleteCategory(id: number): Promise<void> {
    await del(`/categories/${id}`)
    categories.value = categories.value.filter(c => c.id !== id)
  }

  // 获取标签列表
  async function fetchTags(): Promise<Tag[]> {
    loading.value = true
    try {
      const res = await get<{ code: number; data: Tag[] }>('/tags')
      tags.value = res.data
      return res.data
    } finally {
      loading.value = false
    }
  }

  // 创建标签
  async function createTag(data: Partial<Tag>): Promise<Tag> {
    const res = await post<{ code: number; data: Tag }>('/tags', data)
    tags.value.push(res.data)
    return res.data
  }

  // 更新标签
  async function updateTag(id: number, data: Partial<Tag>): Promise<Tag> {
    const res = await put<{ code: number; data: Tag }>(`/tags/${id}`, data)
    const index = tags.value.findIndex(t => t.id === id)
    if (index !== -1) {
      tags.value[index] = res.data
    }
    return res.data
  }

  // 删除标签
  async function deleteTag(id: number): Promise<void> {
    await del(`/tags/${id}`)
    tags.value = tags.value.filter(t => t.id !== id)
  }

  // 获取热门标签
  async function fetchHotTags(limit: number = 20): Promise<Tag[]> {
    const res = await get<{ code: number; data: Tag[] }>('/tags/hot', { limit })
    return res.data
  }

  return {
    categories,
    tags,
    loading,
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    fetchTags,
    createTag,
    updateTag,
    deleteTag,
    fetchHotTags
  }
})
