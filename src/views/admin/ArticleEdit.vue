<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useArticleStore } from '@/stores/article'
import { useCategoryStore } from '@/stores/category'
import { MdEditor } from 'md-editor-v3'
import 'md-editor-v3/lib/style.css'
import type { FormInstance, FormRules } from 'element-plus'
import type { ArticleForm } from '@/types'

const route = useRoute()
const router = useRouter()
const articleStore = useArticleStore()
const categoryStore = useCategoryStore()

const formRef = ref<FormInstance>()
const loading = ref(false)
const saving = ref(false)

const isEdit = computed(() => !!route.params.id)
const articleId = computed(() => parseInt(route.params.id as string))

const form = reactive<ArticleForm>({
  title: '',
  content: '',
  summary: '',
  cover: '',
  categoryId: 0,
  tagIds: [],
  status: 'published',
  isTop: false
})

const rules: FormRules<ArticleForm> = {
  title: [
    { required: true, message: '请输入文章标题', trigger: 'blur' },
    { min: 2, max: 100, message: '标题长度为 2-100 个字符', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入文章内容', trigger: 'blur' }
  ],
  categoryId: [
    { required: true, message: '请选择分类', trigger: 'change' }
  ]
}

onMounted(async () => {
  await categoryStore.fetchCategories()
  await categoryStore.fetchTags()

  if (isEdit.value) {
    loading.value = true
    try {
      const article = await articleStore.fetchArticle(articleId.value)
      form.title = article.title
      form.content = article.content
      form.summary = article.summary
      form.cover = article.cover
      form.categoryId = article.categoryId
      form.tagIds = article.tags.map(t => t.id)
      form.status = article.status as 'draft' | 'published'
      form.isTop = article.isTop
    } finally {
      loading.value = false
    }
  }
})

async function handleSubmit(status: 'draft' | 'published') {
  const valid = await formRef.value?.validate()
  if (!valid) return

  form.status = status
  saving.value = true

  try {
    if (isEdit.value) {
      await articleStore.updateArticle(articleId.value, form)
      ElMessage.success('更新成功')
    } else {
      await articleStore.createArticle(form)
      ElMessage.success(status === 'published' ? '发布成功' : '保存草稿成功')
    }
    router.push('/admin/articles')
  } finally {
    saving.value = false
  }
}

async function handleSaveDraft() {
  if (!form.title.trim()) {
    ElMessage.warning('请输入文章标题')
    return
  }

  saving.value = true
  try {
    await articleStore.saveDraft(form)
    ElMessage.success('草稿保存成功')
  } finally {
    saving.value = false
  }
}

function handleUploadImage(files: File[], callback: (urls: string[]) => void) {
  // 模拟图片上传
  const urls = files.map(() => {
    const colors = ['ff6b6b', '4ecdc4', '45b7d1', 'f7dc6f', 'bb8fce']
    const color = colors[Math.floor(Math.random() * colors.length)]
    return `https://via.placeholder.com/800x400/${color}/ffffff?text=Image`
  })
  callback(urls)
}

function goBack() {
  router.back()
}
</script>

<template>
  <div class="article-edit" v-loading="loading">
    <div class="page-header">
      <h1 class="page-title">{{ isEdit ? '编辑文章' : '发布文章' }}</h1>
      <div class="header-actions">
        <el-button @click="goBack">取消</el-button>
        <el-button @click="handleSaveDraft" :loading="saving">保存草稿</el-button>
        <el-button type="primary" @click="handleSubmit('published')" :loading="saving">
          {{ isEdit ? '更新文章' : '发布文章' }}
        </el-button>
      </div>
    </div>

    <el-row :gutter="24">
      <!-- 左侧编辑区 -->
      <el-col :span="18">
        <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
          <el-form-item prop="title">
            <el-input
              v-model="form.title"
              placeholder="请输入文章标题"
              size="large"
              maxlength="100"
              show-word-limit
            />
          </el-form-item>

          <el-form-item prop="content">
            <MdEditor
              v-model="form.content"
              style="height: 600px"
              :preview="false"
              @onUploadImg="handleUploadImage"
            />
          </el-form-item>
        </el-form>
      </el-col>

      <!-- 右侧设置区 -->
      <el-col :span="6">
        <div class="settings-card">
          <h3 class="card-title">文章设置</h3>

          <el-form :model="form" label-position="top">
            <el-form-item label="分类">
              <el-select v-model="form.categoryId" placeholder="选择分类" style="width: 100%">
                <el-option
                  v-for="category in categoryStore.categories"
                  :key="category.id"
                  :label="category.name"
                  :value="category.id"
                />
              </el-select>
            </el-form-item>

            <el-form-item label="标签">
              <el-select
                v-model="form.tagIds"
                multiple
                placeholder="选择标签"
                style="width: 100%"
              >
                <el-option
                  v-for="tag in categoryStore.tags"
                  :key="tag.id"
                  :label="tag.name"
                  :value="tag.id"
                />
              </el-select>
            </el-form-item>

            <el-form-item label="摘要">
              <el-input
                v-model="form.summary"
                type="textarea"
                :rows="4"
                placeholder="文章摘要，留空将自动截取"
                maxlength="300"
                show-word-limit
              />
            </el-form-item>

            <el-form-item label="封面图">
              <el-input
                v-model="form.cover"
                placeholder="输入封面图 URL"
              />
              <div v-if="form.cover" class="cover-preview">
                <img :src="form.cover" alt="封面预览" />
              </div>
            </el-form-item>

            <el-form-item>
              <el-checkbox v-model="form.isTop">置顶文章</el-checkbox>
            </el-form-item>
          </el-form>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<style lang="scss" scoped>
.article-edit {
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: $spacing-lg;
    padding-bottom: $spacing-lg;
    border-bottom: 1px solid $border-lighter;

    .page-title {
      font-size: $font-xxl;
      font-weight: 600;
    }

    .header-actions {
      display: flex;
      gap: $spacing-sm;
    }
  }

  :deep(.el-form-item__content) {
    display: block;
  }

  .settings-card {
    background: $bg-white;
    border-radius: $radius-md;
    padding: $spacing-lg;
    box-shadow: $shadow-sm;
    position: sticky;
    top: 80px;

    .card-title {
      font-size: $font-lg;
      font-weight: 600;
      margin-bottom: $spacing-lg;
      padding-bottom: $spacing-sm;
      border-bottom: 1px solid $border-lighter;
    }

    .cover-preview {
      margin-top: $spacing-sm;
      border-radius: $radius-sm;
      overflow: hidden;

      img {
        width: 100%;
        height: auto;
      }
    }
  }
}
</style>
