<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useCategoryStore } from '@/stores/category'

const router = useRouter()
const userStore = useUserStore()
const categoryStore = useCategoryStore()

const searchKeyword = ref('')
const mobileMenuVisible = ref(false)

// 获取分类和标签
onMounted(() => {
  categoryStore.fetchCategories()
  categoryStore.fetchTags()
})

function handleSearch() {
  if (searchKeyword.value.trim()) {
    router.push({ name: 'Search', query: { keyword: searchKeyword.value } })
    searchKeyword.value = ''
  }
}

function goToAdmin() {
  router.push('/admin')
}

function goToLogin() {
  router.push('/login')
}
</script>

<template>
  <div class="blog-layout">
    <!-- 顶部导航 -->
    <header class="blog-header">
      <div class="header-content">
        <div class="logo" @click="router.push('/')">
          <el-icon :size="28"><EditPen /></el-icon>
          <span class="logo-text">个人博客</span>
        </div>

        <nav class="nav-menu">
          <router-link to="/" class="nav-item">首页</router-link>
          <router-link to="/archives" class="nav-item">归档</router-link>
          <router-link to="/about" class="nav-item">关于</router-link>
        </nav>

        <div class="header-right">
          <div class="search-box">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索文章..."
              :prefix-icon="Search"
              @keyup.enter="handleSearch"
              clearable
            />
          </div>

          <template v-if="userStore.isLoggedIn">
            <el-dropdown>
              <el-avatar :size="36" :src="userStore.userInfo?.avatar">
                {{ userStore.userInfo?.nickname?.charAt(0) }}
              </el-avatar>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="goToAdmin">
                    <el-icon><Setting /></el-icon>
                    管理后台
                  </el-dropdown-item>
                  <el-dropdown-item divided @click="userStore.logout()">
                    <el-icon><SwitchButton /></el-icon>
                    退出登录
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
          <template v-else>
            <el-button type="primary" @click="goToLogin">登录</el-button>
          </template>

          <el-icon class="mobile-menu-btn" @click="mobileMenuVisible = true">
            <Menu />
          </el-icon>
        </div>
      </div>
    </header>

    <!-- 主内容区 -->
    <main class="blog-main">
      <div class="main-content">
        <div class="content-area">
          <router-view v-slot="{ Component }">
            <transition name="fade" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </div>

        <!-- 侧边栏 -->
        <aside class="sidebar">
          <!-- 博主信息 -->
          <div class="sidebar-card author-card">
            <el-avatar :size="80" src="https://avatars.githubusercontent.com/u/1?v=4" />
            <h3 class="author-name">雷椒扣肉</h3>
            <p class="author-bio">热爱技术，喜欢分享</p>
            <div class="author-stats">
              <div class="stat-item">
                <span class="stat-value">{{ categoryStore.categories.length }}</span>
                <span class="stat-label">分类</span>
              </div>
              <div class="stat-item">
                <span class="stat-value">{{ categoryStore.tags.length }}</span>
                <span class="stat-label">标签</span>
              </div>
            </div>
          </div>

          <!-- 分类列表 -->
          <div class="sidebar-card">
            <h3 class="card-title">
              <el-icon><Folder /></el-icon>
              分类
            </h3>
            <ul class="category-list">
              <li
                v-for="category in categoryStore.categories"
                :key="category.id"
                class="category-item"
                @click="router.push(`/category/${category.id}`)"
              >
                <span class="category-name">{{ category.name }}</span>
                <span class="category-count">{{ category.articleCount }}</span>
              </li>
            </ul>
          </div>

          <!-- 热门标签 -->
          <div class="sidebar-card">
            <h3 class="card-title">
              <el-icon><PriceTag /></el-icon>
              标签
            </h3>
            <div class="tag-cloud">
              <el-tag
                v-for="tag in categoryStore.tags"
                :key="tag.id"
                :color="tag.color"
                class="tag-item"
                @click="router.push(`/tag/${tag.id}`)"
              >
                {{ tag.name }}
              </el-tag>
            </div>
          </div>
        </aside>
      </div>
    </main>

    <!-- 底部 -->
    <footer class="blog-footer">
      <p>© 2026 个人博客 - 基于 Vue 3 + Vite + Element Plus 构建</p>
      <p>前后端分离架构下基于 Mock 数据的前端独立开发模式研究</p>
    </footer>

    <!-- 移动端菜单 -->
    <el-drawer v-model="mobileMenuVisible" direction="rtl" size="70%">
      <div class="mobile-menu">
        <div class="mobile-search">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索文章..."
            @keyup.enter="handleSearch"
          />
        </div>
        <nav class="mobile-nav">
          <router-link to="/" @click="mobileMenuVisible = false">首页</router-link>
          <router-link to="/archives" @click="mobileMenuVisible = false">归档</router-link>
          <router-link to="/about" @click="mobileMenuVisible = false">关于</router-link>
          <template v-if="userStore.isLoggedIn">
            <router-link to="/admin" @click="mobileMenuVisible = false">管理后台</router-link>
          </template>
          <template v-else>
            <router-link to="/login" @click="mobileMenuVisible = false">登录</router-link>
          </template>
        </nav>
      </div>
    </el-drawer>
  </div>
</template>

<style lang="scss" scoped>
.blog-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: $bg-color;
}

.blog-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: $bg-white;
  box-shadow: $shadow-sm;

  .header-content {
    max-width: $content-max-width;
    margin: 0 auto;
    padding: 0 $spacing-lg;
    height: $header-height;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .logo {
    display: flex;
    align-items: center;
    gap: $spacing-sm;
    cursor: pointer;
    color: $primary-color;

    .logo-text {
      font-size: $font-xl;
      font-weight: 600;
    }
  }

  .nav-menu {
    display: flex;
    gap: $spacing-xl;

    .nav-item {
      color: $text-regular;
      font-size: $font-md;
      transition: color 0.3s;

      &:hover,
      &.router-link-active {
        color: $primary-color;
      }
    }
  }

  .header-right {
    display: flex;
    align-items: center;
    gap: $spacing-md;

    .search-box {
      width: 200px;

      :deep(.el-input__wrapper) {
        border-radius: 20px;
      }
    }

    .mobile-menu-btn {
      display: none;
      font-size: 24px;
      cursor: pointer;
    }
  }
}

.blog-main {
  flex: 1;
  padding: $spacing-xl 0;

  .main-content {
    max-width: $content-max-width;
    margin: 0 auto;
    padding: 0 $spacing-lg;
    display: grid;
    grid-template-columns: 1fr 300px;
    gap: $spacing-xl;
  }

  .content-area {
    min-width: 0;
  }
}

.sidebar {
  display: flex;
  flex-direction: column;
  gap: $spacing-lg;

  .sidebar-card {
    background: $bg-white;
    border-radius: $radius-md;
    padding: $spacing-lg;
    box-shadow: $shadow-sm;
  }

  .author-card {
    text-align: center;

    .author-name {
      margin: $spacing-md 0 $spacing-xs;
      font-size: $font-lg;
    }

    .author-bio {
      color: $text-secondary;
      font-size: $font-sm;
      margin-bottom: $spacing-md;
    }

    .author-stats {
      display: flex;
      justify-content: center;
      gap: $spacing-xl;
      padding-top: $spacing-md;
      border-top: 1px solid $border-lighter;

      .stat-item {
        text-align: center;

        .stat-value {
          display: block;
          font-size: $font-xl;
          font-weight: 600;
          color: $primary-color;
        }

        .stat-label {
          font-size: $font-xs;
          color: $text-secondary;
        }
      }
    }
  }

  .card-title {
    display: flex;
    align-items: center;
    gap: $spacing-sm;
    font-size: $font-lg;
    margin-bottom: $spacing-md;
    color: $text-primary;
  }

  .category-list {
    list-style: none;

    .category-item {
      display: flex;
      justify-content: space-between;
      padding: $spacing-sm 0;
      cursor: pointer;
      color: $text-regular;
      transition: color 0.3s;

      &:hover {
        color: $primary-color;
      }

      .category-count {
        background: $bg-color;
        padding: 2px 8px;
        border-radius: 10px;
        font-size: $font-xs;
      }
    }
  }

  .tag-cloud {
    display: flex;
    flex-wrap: wrap;
    gap: $spacing-sm;

    .tag-item {
      cursor: pointer;
      transition: transform 0.3s;
      color: #fff;
      border: none;
      
      &:hover {
        transform: scale(1.05);
      }
    }
  }
}

.blog-footer {
  background: $bg-white;
  text-align: center;
  padding: $spacing-xl;
  color: $text-secondary;
  font-size: $font-sm;

  p {
    margin: $spacing-xs 0;
  }
}

.mobile-menu {
  .mobile-search {
    margin-bottom: $spacing-lg;
  }

  .mobile-nav {
    display: flex;
    flex-direction: column;

    a {
      padding: $spacing-md;
      border-bottom: 1px solid $border-lighter;
      color: $text-regular;

      &:hover {
        color: $primary-color;
        background: $bg-light;
      }
    }
  }
}

// 过渡动画
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

// 响应式
@media (max-width: 1024px) {
  .blog-main .main-content {
    grid-template-columns: 1fr;
  }

  .sidebar {
    display: none;
  }
}

@media (max-width: 768px) {
  .blog-header {
    .nav-menu {
      display: none;
    }

    .header-right {
      .search-box {
        display: none;
      }

      .mobile-menu-btn {
        display: block;
      }
    }
  }
}
</style>
