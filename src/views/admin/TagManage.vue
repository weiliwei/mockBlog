<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useCategoryStore } from '@/stores/category'
import { randomColor } from '@/utils'
import type { FormInstance, FormRules } from 'element-plus'
import type { Tag } from '@/types'

const categoryStore = useCategoryStore()

const dialogVisible = ref(false)
const dialogTitle = ref('新增标签')
const formRef = ref<FormInstance>()
const saving = ref(false)

const form = reactive({
  id: 0,
  name: '',
  color: ''
})

const rules: FormRules = {
  name: [
    { required: true, message: '请输入标签名称', trigger: 'blur' },
    { min: 1, max: 20, message: '名称长度为 1-20 个字符', trigger: 'blur' }
  ]
}

const presetColors = [
  '#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399',
  '#00d4ff', '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4',
  '#ffeaa7', '#fd79a8', '#a29bfe', '#6c5ce7', '#00b894'
]

onMounted(() => {
  categoryStore.fetchTags()
})

function openDialog(tag?: Tag) {
  if (tag) {
    dialogTitle.value = '编辑标签'
    form.id = tag.id
    form.name = tag.name
    form.color = tag.color
  } else {
    dialogTitle.value = '新增标签'
    form.id = 0
    form.name = ''
    form.color = randomColor()
  }
  dialogVisible.value = true
}

async function handleSubmit() {
  const valid = await formRef.value?.validate()
  if (!valid) return

  saving.value = true
  try {
    if (form.id) {
      await categoryStore.updateTag(form.id, {
        name: form.name,
        color: form.color
      })
      ElMessage.success('更新成功')
    } else {
      await categoryStore.createTag({
        name: form.name,
        color: form.color
      })
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
  } finally {
    saving.value = false
  }
}

async function handleDelete(id: number) {
  await ElMessageBox.confirm('确定要删除这个标签吗？', '提示', {
    type: 'warning'
  })

  await categoryStore.deleteTag(id)
  ElMessage.success('删除成功')
}
</script>

<template>
  <div class="tag-manage">
    <div class="page-header">
      <h1 class="page-title">标签管理</h1>
      <el-button type="primary" @click="openDialog()">
        <el-icon><Plus /></el-icon>
        新增标签
      </el-button>
    </div>

    <div class="tag-card">
      <div class="tag-list" v-loading="categoryStore.loading">
        <div
          v-for="tag in categoryStore.tags"
          :key="tag.id"
          class="tag-item"
        >
          <el-tag :color="tag.color" size="large">
            {{ tag.name }}
          </el-tag>
          <span class="tag-count">{{ tag.articleCount }} 篇文章</span>
          <div class="tag-actions">
            <el-button text type="primary" size="small" @click="openDialog(tag)">
              <el-icon><Edit /></el-icon>
            </el-button>
            <el-button text type="danger" size="small" @click="handleDelete(tag.id)">
              <el-icon><Delete /></el-icon>
            </el-button>
          </div>
        </div>

        <el-empty v-if="!categoryStore.loading && categoryStore.tags.length === 0" description="暂无标签" />
      </div>
    </div>

    <!-- 编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="400px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入标签名称" />
        </el-form-item>
        <el-form-item label="颜色" prop="color">
          <div class="color-picker">
            <el-color-picker v-model="form.color" />
            <div class="preset-colors">
              <span
                v-for="color in presetColors"
                :key="color"
                class="color-block"
                :style="{ backgroundColor: color }"
                :class="{ active: form.color === color }"
                @click="form.color = color"
              ></span>
            </div>
          </div>
        </el-form-item>
        <el-form-item label="预览">
          <el-tag :color="form.color" size="large">{{ form.name || '标签名称' }}</el-tag>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style lang="scss" scoped>
.tag-manage {
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: $spacing-lg;

    .page-title {
      font-size: $font-xxl;
      font-weight: 600;
    }
  }

  .tag-card {
    background: $bg-white;
    border-radius: $radius-md;
    padding: $spacing-lg;
    box-shadow: $shadow-sm;

    .tag-list {
      display: flex;
      flex-wrap: wrap;
      gap: $spacing-md;
    }

    .tag-item {
      display: flex;
      align-items: center;
      gap: $spacing-sm;
      padding: $spacing-sm $spacing-md;
      background: $bg-light;
      border-radius: $radius-sm;
      .tag-count {
        color: $text-secondary;
        font-size: $font-xs;
      }

      .tag-actions {
        display: flex;
        gap: 2px;
      }
    }
    :deep(.el-tag.el-tag--primary){
      color: #fff;
      border: none;
    }
  }

  .color-picker {
    display: flex;
    flex-direction: column;
    gap: $spacing-sm;

    .preset-colors {
      display: flex;
      flex-wrap: wrap;
      gap: $spacing-xs;

      .color-block {
        width: 24px;
        height: 24px;
        border-radius: 4px;
        cursor: pointer;
        border: 2px solid transparent;
        transition: all 0.3s;

        &:hover,
        &.active {
          border-color: $text-primary;
          transform: scale(1.1);
        }
      }
    }
  }
}
</style>
