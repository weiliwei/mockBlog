<script setup lang="ts">
</script>

<template>
  <div class="about-page">
    <div class="about-card">
      <div class="profile-section">
        <el-avatar :size="120" src="https://avatars.githubusercontent.com/u/1?v=4" />
        <h1 class="name">雷椒扣肉</h1>
        <p class="bio">热爱技术，喜欢分享，专注于前端开发与全栈技术探索</p>

        <div class="social-links">
          <a href="#" target="_blank" class="social-link">
            <el-icon :size="24"><Link /></el-icon>
          </a>
        </div>
      </div>

      <el-divider />

      <div class="intro-section">
        <h2>关于我</h2>
        <p>
          欢迎来到我的个人博客！这是一个基于 <strong>Vue 3 + Vite + Element Plus</strong> 构建的前端项目，
          采用前后端分离架构，通过 <strong>Mock.js</strong> 模拟后端接口，实现完整的博客功能演示。
        </p>

        <h2>技术栈</h2>
        <div class="tech-stack">
          <el-tag v-for="tech in ['Vue 3', 'Vite', 'TypeScript', 'Pinia', 'Vue Router', 'Element Plus', 'Mock.js', 'SCSS']" :key="tech">
            {{ tech }}
          </el-tag>
        </div>

        <h2>项目特点</h2>
        <ul>
          <li>基于 Vue 3 Composition API 开发，代码简洁高效</li>
          <li>使用 TypeScript 进行类型约束，提高代码质量</li>
          <li>Pinia 状态管理，数据流清晰可追溯</li>
          <li>vite-plugin-mock 实现接口模拟，无需后端即可运行</li>
          <li>Element Plus 组件库，美观大方的 UI 设计</li>
          <li>Markdown 编辑器支持，富文本内容创作</li>
          <li>响应式设计，适配各种屏幕尺寸</li>
        </ul>

        <h2>功能模块</h2>
        <el-row :gutter="16">
          <el-col :span="8" v-for="feature in features" :key="feature.title">
            <div class="feature-card">
              <el-icon :size="32"><component :is="feature.icon" /></el-icon>
              <h3>{{ feature.title }}</h3>
              <p>{{ feature.desc }}</p>
            </div>
          </el-col>
        </el-row>

        <h2>研究背景</h2>
        <p>
          本项目是《前后端分离架构下基于 Mock 数据的前端独立开发模式研究》的实践案例，
          旨在探索前端独立开发的可行方法与实现路径，为前端工程化开发提供参考。
        </p>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
const features = [
  { icon: 'Document', title: '文章管理', desc: '支持文章发布、编辑、删除，Markdown 编辑器' },
  { icon: 'Folder', title: '分类标签', desc: '文章分类和标签管理，便于内容组织' },
  { icon: 'ChatDotRound', title: '评论系统', desc: '支持评论、回复、点赞等互动功能' },
  { icon: 'Search', title: '全文搜索', desc: '支持文章标题和内容的全文搜索' },
  { icon: 'User', title: '用户权限', desc: '支持管理员、编辑、普通用户角色' },
  { icon: 'Tickets', title: '操作日志', desc: '记录系统操作日志，便于追溯' }
]

export default {
  data() {
    return { features }
  }
}
</script>

<style lang="scss" scoped>
.about-page {
  .about-card {
    background: $bg-white;
    border-radius: $radius-md;
    padding: $spacing-xl;
    box-shadow: $shadow-sm;
  }

  .profile-section {
    text-align: center;
    padding: $spacing-xl 0;

    .name {
      font-size: 28px;
      font-weight: 600;
      margin: $spacing-lg 0 $spacing-sm;
    }

    .bio {
      color: $text-secondary;
      max-width: 500px;
      margin: 0 auto $spacing-lg;
    }

    .social-links {
      display: flex;
      justify-content: center;
      gap: $spacing-md;

      .social-link {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        background: $bg-light;
        display: flex;
        align-items: center;
        justify-content: center;
        color: $text-regular;
        transition: all 0.3s;

        &:hover {
          background: $primary-color;
          color: #fff;
        }
      }
    }
  }

  .intro-section {
    h2 {
      font-size: $font-xl;
      font-weight: 600;
      margin: $spacing-xl 0 $spacing-md;
      color: $text-primary;

      &:first-child {
        margin-top: 0;
      }
    }

    p {
      color: $text-regular;
      line-height: 1.8;
      margin-bottom: $spacing-md;
    }

    ul {
      color: $text-regular;
      line-height: 2;
      padding-left: $spacing-lg;
    }

    .tech-stack {
      display: flex;
      flex-wrap: wrap;
      gap: $spacing-sm;

      .el-tag {
        font-size: $font-md;
      }
    }

    .feature-card {
      background: $bg-light;
      border-radius: $radius-md;
      padding: $spacing-lg;
      text-align: center;
      margin-bottom: $spacing-md;
      transition: all 0.3s;

      &:hover {
        transform: translateY(-4px);
        box-shadow: $shadow-md;
      }

      .el-icon {
        color: $primary-color;
        margin-bottom: $spacing-sm;
      }

      h3 {
        font-size: $font-lg;
        margin-bottom: $spacing-xs;
      }

      p {
        font-size: $font-sm;
        color: $text-secondary;
        margin: 0;
      }
    }
  }
}

@media (max-width: 768px) {
  .about-page {
    .intro-section {
      .el-col {
        span: 24;
      }
    }
  }
}
</style>
