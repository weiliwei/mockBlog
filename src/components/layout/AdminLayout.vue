<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const isCollapsed = ref(false)

// 菜单数据
const menuItems = computed(() => {
  const items = [
    { icon: 'Odometer', title: '控制台', path: '/admin' },
    { icon: 'Document', title: '文章管理', path: '/admin/articles' },
    { icon: 'Edit', title: '发布文章', path: '/admin/articles/create' },
    { icon: 'Notebook', title: '草稿箱', path: '/admin/drafts' },
    { icon: 'Folder', title: '分类管理', path: '/admin/categories' },
    { icon: 'PriceTag', title: '标签管理', path: '/admin/tags' },
    { icon: 'ChatDotRound', title: '评论管理', path: '/admin/comments' }
  ]

  // 管理员专属菜单
  if (userStore.isAdmin) {
    items.push(
      { icon: 'User', title: '用户管理', path: '/admin/users' },
      { icon: 'Tickets', title: '操作日志', path: '/admin/logs' },
      { icon: 'Message', title: '邮件通知', path: '/admin/emails' }
    )
  }

  items.push({ icon: 'UserFilled', title: '个人设置', path: '/admin/profile' })

  return items
})

const activeMenu = computed(() => {
  const path = route.path
  // 处理编辑文章页面的菜单高亮
  if (path.startsWith('/admin/articles/edit')) {
    return '/admin/articles'
  }
  return path
})

function handleSelect(path: string) {
  router.push(path)
}

function goHome() {
  router.push('/')
}
</script>

<template>
  <div class="admin-layout">
    <!-- 侧边栏 -->
    <aside class="admin-sidebar" :class="{ collapsed: isCollapsed }">
      <div class="sidebar-header">
        <el-icon :size="28"><EditPen /></el-icon>
        <span v-show="!isCollapsed" class="logo-text">博客后台</span>
      </div>

      <el-menu
        :default-active="activeMenu"
        :collapse="isCollapsed"
        :collapse-transition="false"
        @select="handleSelect"
      >
        <el-menu-item
          v-for="item in menuItems"
          :key="item.path"
          :index="item.path"
        >
          <el-icon><component :is="item.icon" /></el-icon>
          <template #title>{{ item.title }}</template>
        </el-menu-item>
      </el-menu>
    </aside>

    <!-- 主内容区 -->
    <div class="admin-main">
      <!-- 顶部栏 -->
      <header class="admin-header">
        <div class="header-left">
          <el-icon
            class="collapse-btn"
            @click="isCollapsed = !isCollapsed"
          >
            <Fold v-if="!isCollapsed" />
            <Expand v-else />
          </el-icon>

          <el-breadcrumb>
            <el-breadcrumb-item :to="{ path: '/admin' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item v-if="route.meta.title">
              {{ route.meta.title }}
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>

        <div class="header-right">
          <el-button text @click="goHome">
            <el-icon><House /></el-icon>
            返回前台
          </el-button>

          <el-dropdown>
            <div class="user-info">
              <el-avatar :size="32" :src="userStore.userInfo?.avatar">
                {{ userStore.userInfo?.nickname?.charAt(0) }}
              </el-avatar>
              <span class="username">{{ userStore.userInfo?.nickname }}</span>
              <el-icon><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="router.push('/admin/profile')">
                  <el-icon><UserFilled /></el-icon>
                  个人设置
                </el-dropdown-item>
                <el-dropdown-item divided @click="userStore.logout()">
                  <el-icon><SwitchButton /></el-icon>
                  退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </header>

      <!-- 内容区 -->
      <main class="admin-content">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.admin-layout {
  display: flex;
  height: 100vh;
  background: $bg-color;
}

.admin-sidebar {
  width: $sidebar-width;
  background: #001529;
  transition: width 0.3s;
  display: flex;
  flex-direction: column;

  &.collapsed {
    width: $sidebar-collapsed-width;
  }

  .sidebar-header {
    height: $header-height;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: $spacing-sm;
    color: #fff;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);

    .logo-text {
      font-size: $font-lg;
      font-weight: 600;
    }
  }

  :deep(.el-menu) {
    border-right: none;
    background: transparent;

    .el-menu-item {
      color: rgba(255, 255, 255, 0.65);

      &:hover {
        background: rgba(255, 255, 255, 0.08);
      }

      &.is-active {
        background: $primary-color;
        color: #fff;
      }
    }
  }
}

.admin-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.admin-header {
  height: $header-height;
  background: $bg-white;
  padding: 0 $spacing-lg;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: $shadow-sm;
  z-index: 10;

  .header-left {
    display: flex;
    align-items: center;
    gap: $spacing-md;

    .collapse-btn {
      font-size: 20px;
      cursor: pointer;
      color: $text-regular;

      &:hover {
        color: $primary-color;
      }
    }
  }

  .header-right {
    display: flex;
    align-items: center;
    gap: $spacing-md;

    .user-info {
      display: flex;
      align-items: center;
      gap: $spacing-sm;
      cursor: pointer;
      padding: $spacing-xs $spacing-sm;
      border-radius: $radius-sm;

      &:hover {
        background: $bg-light;
      }

      .username {
        color: $text-regular;
      }
    }
  }
}

.admin-content {
  flex: 1;
  padding: $spacing-lg;
  overflow: auto;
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
</style>
