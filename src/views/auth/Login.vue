<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { User, Lock } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import type { LoginForm } from '@/types'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const formRef = ref<FormInstance>()
const loading = ref(false)

const form = reactive<LoginForm>({
  username: '',
  password: '',
  remember: false
})

const rules: FormRules<LoginForm> = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度为 3-20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度为 6-20 个字符', trigger: 'blur' }
  ]
}

async function handleLogin() {
  const valid = await formRef.value?.validate()
  if (!valid) return

  loading.value = true
  try {
    await userStore.login(form)
    ElMessage.success('登录成功')

    // 跳转到之前的页面或后台首页
    const redirect = route.query.redirect as string
    router.push(redirect || '/admin')
  } catch (error: any) {
    // 错误消息由请求拦截器处理
  } finally {
    loading.value = false
  }
}

function goHome() {
  router.push('/')
}
</script>

<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-left">
        <div class="brand">
          <el-icon :size="48"><EditPen /></el-icon>
          <h1>个人博客</h1>
        </div>
        <p class="tagline">前后端分离架构下基于 Mock 数据的前端独立开发模式研究</p>
        <div class="features">
          <div class="feature-item">
            <el-icon><Document /></el-icon>
            <span>文章管理</span>
          </div>
          <div class="feature-item">
            <el-icon><ChatDotRound /></el-icon>
            <span>评论互动</span>
          </div>
          <div class="feature-item">
            <el-icon><PriceTag /></el-icon>
            <span>分类标签</span>
          </div>
          <div class="feature-item">
            <el-icon><User /></el-icon>
            <span>权限管理</span>
          </div>
        </div>
      </div>

      <div class="login-right">
        <div class="login-form-wrapper">
          <h2>欢迎登录</h2>
          <p class="subtitle">登录后台管理系统</p>

          <el-form
            ref="formRef"
            :model="form"
            :rules="rules"
            size="large"
            @keyup.enter="handleLogin"
          >
            <el-form-item prop="username">
              <el-input
                v-model="form.username"
                placeholder="用户名"
                :prefix-icon="User"
              />
            </el-form-item>

            <el-form-item prop="password">
              <el-input
                v-model="form.password"
                type="password"
                placeholder="密码"
                :prefix-icon="Lock"
                show-password
              />
            </el-form-item>

            <el-form-item>
              <div class="form-options">
                <el-checkbox v-model="form.remember">记住我</el-checkbox>
              </div>
            </el-form-item>

            <el-form-item>
              <el-button
                type="primary"
                :loading="loading"
                class="login-btn"
                @click="handleLogin"
              >
                登 录
              </el-button>
            </el-form-item>
          </el-form>

          <div class="demo-accounts">
            <p>演示账号：</p>
            <div class="account-item">
              <span>管理员：admin / admin123</span>
            </div>
            <div class="account-item">
              <span>编辑：editor / editor123</span>
            </div>
          </div>

          <div class="back-home">
            <el-button text type="primary" @click="goHome">
              <el-icon><ArrowLeft /></el-icon>
              返回首页
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: $spacing-lg;
}

.login-container {
  display: flex;
  width: 100%;
  max-width: 900px;
  background: $bg-white;
  border-radius: $radius-lg;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.login-left {
  flex: 1;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: $spacing-xl * 2;
  color: #fff;
  display: flex;
  flex-direction: column;
  justify-content: center;

  .brand {
    display: flex;
    align-items: center;
    gap: $spacing-md;
    margin-bottom: $spacing-lg;

    h1 {
      font-size: 28px;
      font-weight: 600;
    }
  }

  .tagline {
    font-size: $font-md;
    opacity: 0.9;
    margin-bottom: $spacing-xl;
    line-height: 1.6;
  }

  .features {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: $spacing-md;

    .feature-item {
      display: flex;
      align-items: center;
      gap: $spacing-sm;
      padding: $spacing-sm;
      background: rgba(255, 255, 255, 0.1);
      border-radius: $radius-sm;

      .el-icon {
        font-size: 20px;
      }
    }
  }
}

.login-right {
  flex: 1;
  padding: $spacing-xl * 2;
  display: flex;
  align-items: center;
  justify-content: center;

  .login-form-wrapper {
    width: 100%;
    max-width: 360px;

    h2 {
      font-size: 24px;
      font-weight: 600;
      color: $text-primary;
      margin-bottom: $spacing-xs;
    }

    .subtitle {
      color: $text-secondary;
      margin-bottom: $spacing-xl;
    }

    .form-options {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .login-btn {
      width: 100%;
    }

    .demo-accounts {
      margin-top: $spacing-lg;
      padding: $spacing-md;
      background: $bg-light;
      border-radius: $radius-sm;
      font-size: $font-sm;

      p {
        color: $text-secondary;
        margin-bottom: $spacing-sm;
      }

      .account-item {
        color: $text-regular;
        margin-bottom: 4px;

        &:last-child {
          margin-bottom: 0;
        }
      }
    }

    .back-home {
      margin-top: $spacing-lg;
      text-align: center;
    }
  }
}

@media (max-width: 768px) {
  .login-container {
    flex-direction: column;
  }

  .login-left {
    padding: $spacing-xl;

    .features {
      display: none;
    }
  }

  .login-right {
    padding: $spacing-xl;
  }
}
</style>
