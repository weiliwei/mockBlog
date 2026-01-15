<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useCategoryStore } from '@/stores/category'
import type { FormInstance, FormRules } from 'element-plus'
import type { Category } from '@/types'

const categoryStore = useCategoryStore()

const dialogVisible = ref(false)
const dialogTitle = ref('新增分类')
const formRef = ref<FormInstance>()
const saving = ref(false)

const form = reactive({
  id: 0,
  name: '',
  description: '',
  sort: 0
})

const rules: FormRules = {
  name: [
    { required: true, message: '请输入分类名称', trigger: 'blur' },
    { min: 2, max: 20, message: '名称长度为 2-20 个字符', trigger: 'blur' }
  ]
}

onMounted(() => {
  categoryStore.fetchCategories()
})

function openDialog(category?: Category) {
  if (category) {
    dialogTitle.value = '编辑分类'
    form.id = category.id
    form.name = category.name
    form.description = category.description
    form.sort = category.sort
  } else {
    dialogTitle.value = '新增分类'
    form.id = 0
    form.name = ''
    form.description = ''
    form.sort = categoryStore.categories.length + 1
  }
  dialogVisible.value = true
}

async function handleSubmit() {
  const valid = await formRef.value?.validate()
  if (!valid) return

  saving.value = true
  try {
    if (form.id) {
      await categoryStore.updateCategory(form.id, {
        name: form.name,
        description: form.description,
        sort: form.sort
      })
      ElMessage.success('更新成功')
    } else {
      await categoryStore.createCategory({
        name: form.name,
        description: form.description,
        sort: form.sort
      })
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
  } finally {
    saving.value = false
  }
}

async function handleDelete(id: number) {
  await ElMessageBox.confirm('确定要删除这个分类吗？删除后该分类下的文章将变为未分类。', '提示', {
    type: 'warning'
  })

  await categoryStore.deleteCategory(id)
  ElMessage.success('删除成功')
}
</script>

<template>
  <div class="category-manage">
    <div class="page-header">
      <h1 class="page-title">分类管理</h1>
      <el-button type="primary" @click="openDialog()">
        <el-icon><Plus /></el-icon>
        新增分类
      </el-button>
    </div>

    <div class="table-card">
      <el-table :data="categoryStore.categories" v-loading="categoryStore.loading" stripe>
        <el-table-column prop="sort" label="排序" width="80" />
        <el-table-column prop="name" label="名称" width="150" />
        <el-table-column prop="description" label="描述" min-width="200" />
        <el-table-column prop="articleCount" label="文章数" width="100" />
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button text type="primary" size="small" @click="openDialog(row)">
              编辑
            </el-button>
            <el-button text type="danger" size="small" @click="handleDelete(row.id)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入分类名称" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入分类描述"
          />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="form.sort" :min="1" />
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
.category-manage {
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

  .table-card {
    background: $bg-white;
    border-radius: $radius-md;
    padding: $spacing-lg;
    box-shadow: $shadow-sm;
  }
}
</style>
