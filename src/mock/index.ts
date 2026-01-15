import type { MockMethod } from 'vite-plugin-mock'
import Mock from 'mockjs'

const Random = Mock.Random

// 生成用户数据
function generateUser(id: number, role: 'admin' | 'editor' | 'user' = 'user') {
  return {
    id,
    username: role === 'admin' ? 'admin' : Random.word(5, 10),
    email: Random.email(),
    avatar: Random.image('100x100', Random.color(), '#fff', 'png', Random.first()),
    nickname: Random.cname(),
    role,
    status: 1,
    createdAt: Random.datetime(),
    lastLoginAt: Random.datetime()
  }
}

// 生成分类数据
const categories = Array.from({ length: 8 }, (_, i) => ({
  id: i + 1,
  name: ['前端开发', 'Vue.js', 'React', 'Node.js', '数据库', 'DevOps', '算法', '随笔'][i],
  description: Random.sentence(10, 20),
  articleCount: Random.integer(5, 30),
  sort: i + 1,
  createdAt: Random.datetime()
}))

// 生成标签数据
const tags = Array.from({ length: 15 }, (_, i) => ({
  id: i + 1,
  name: ['JavaScript', 'TypeScript', 'Vue3', 'React', 'Node.js', 'CSS', 'HTML', 'Webpack', 'Vite', 'Git', 'Docker', 'MySQL', 'MongoDB', 'Redis', 'Linux'][i],
  color: Random.color(),
  articleCount: Random.integer(3, 20),
  createdAt: Random.datetime()
}))

// 生成文章数据
const adminUser = generateUser(1, 'admin')
const articles = Array.from({ length: 50 }, (_, i) => {
  const category = categories[Random.integer(0, categories.length - 1)]
  const articleTags = tags.slice(0, Random.integer(1, 4))
  return {
    id: i + 1,
    title: Random.ctitle(10, 30),
    content: `# ${Random.ctitle()}\n\n${Random.cparagraph(20, 50)}\n\n## 简介\n\n${Random.cparagraph(10, 20)}\n\n\`\`\`javascript\nconst hello = 'world';\nconsole.log(hello);\n\`\`\`\n\n## 详细内容\n\n${Random.cparagraph(30, 60)}\n\n### 小节一\n\n${Random.cparagraph(15, 30)}\n\n### 小节二\n\n${Random.cparagraph(15, 30)}\n\n## 总结\n\n${Random.cparagraph(10, 20)}`,
    summary: Random.cparagraph(2, 4),
    cover: Random.image('800x400', Random.color(), '#fff', 'png', 'Blog'),
    categoryId: category.id,
    categoryName: category.name,
    tags: articleTags,
    author: adminUser,
    authorId: 1,
    viewCount: Random.integer(100, 10000),
    likeCount: Random.integer(10, 500),
    commentCount: Random.integer(0, 100),
    status: i < 45 ? 'published' : 'draft',
    isTop: i < 3,
    createdAt: Random.datetime(),
    updatedAt: Random.datetime(),
    publishedAt: Random.datetime()
  }
})

// 生成评论数据
function generateComments(articleId: number, count: number) {
  const comments: any[] = []
  for (let i = 0; i < count; i++) {
    const user = generateUser(Random.integer(2, 100), 'user')
    const comment: any = {
      id: articleId * 100 + i + 1,
      articleId,
      content: Random.cparagraph(1, 3),
      userId: user.id,
      user,
      parentId: null,
      replyTo: null,
      likeCount: Random.integer(0, 50),
      status: 1,
      children: [],
      createdAt: Random.datetime()
    }

    // 添加子评论
    if (Random.boolean()) {
      const replyCount = Random.integer(1, 3)
      for (let j = 0; j < replyCount; j++) {
        const replyUser = generateUser(Random.integer(2, 100), 'user')
        comment.children.push({
          id: articleId * 1000 + i * 10 + j + 1,
          articleId,
          content: Random.cparagraph(1, 2),
          userId: replyUser.id,
          user: replyUser,
          parentId: comment.id,
          replyTo: user,
          likeCount: Random.integer(0, 20),
          status: 1,
          children: [],
          createdAt: Random.datetime()
        })
      }
    }

    comments.push(comment)
  }
  return comments
}

// 生成操作日志
const operationLogs = Array.from({ length: 100 }, (_, i) => ({
  id: i + 1,
  userId: 1,
  username: 'admin',
  module: ['文章', '分类', '标签', '评论', '用户'][Random.integer(0, 4)],
  action: ['创建', '更新', '删除', '查询'][Random.integer(0, 3)],
  method: ['POST', 'PUT', 'DELETE', 'GET'][Random.integer(0, 3)],
  path: '/api/' + Random.word(5, 10),
  ip: Random.ip(),
  userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
  params: JSON.stringify({ id: Random.integer(1, 100) }),
  result: 'success',
  duration: Random.integer(10, 500),
  createdAt: Random.datetime()
}))

// 生成邮件通知
const emailNotifications = Array.from({ length: 30 }, (_, i) => ({
  id: i + 1,
  to: Random.email(),
  subject: Random.ctitle(5, 15),
  content: Random.cparagraph(3, 5),
  type: ['comment', 'reply', 'system'][Random.integer(0, 2)],
  status: ['pending', 'sent', 'failed'][Random.integer(0, 2)],
  createdAt: Random.datetime(),
  sentAt: Random.boolean() ? Random.datetime() : null
}))

// 用户列表
const users = [
  generateUser(1, 'admin'),
  generateUser(2, 'editor'),
  ...Array.from({ length: 20 }, (_, i) => generateUser(i + 3, 'user'))
]

// 分页处理函数
function paginate<T>(list: T[], page: number, pageSize: number) {
  const start = (page - 1) * pageSize
  const end = start + pageSize
  return {
    list: list.slice(start, end),
    total: list.length,
    page,
    pageSize,
    totalPages: Math.ceil(list.length / pageSize)
  }
}

export default [
  // ===================== 认证相关 =====================
  {
    url: '/api/auth/login',
    method: 'post',
    response: ({ body }: { body: { username: string; password: string } }) => {
      if (body.username === 'admin' && body.password === 'admin123') {
        return {
          code: 200,
          message: '登录成功',
          data: {
            token: 'mock-token-' + Random.guid(),
            user: users[0]
          }
        }
      }
      if (body.username === 'editor' && body.password === 'editor123') {
        return {
          code: 200,
          message: '登录成功',
          data: {
            token: 'mock-token-' + Random.guid(),
            user: users[1]
          }
        }
      }
      return {
        code: 401,
        message: '用户名或密码错误'
      }
    }
  },
  {
    url: '/api/auth/userinfo',
    method: 'get',
    response: () => ({
      code: 200,
      data: users[0]
    })
  },
  {
    url: '/api/auth/update',
    method: 'post',
    response: ({ body }: { body: any }) => ({
      code: 200,
      message: '更新成功',
      data: { ...users[0], ...body }
    })
  },
  {
    url: '/api/auth/change-password',
    method: 'post',
    response: () => ({
      code: 200,
      message: '密码修改成功'
    })
  },

  // ===================== 文章相关 =====================
  {
    url: '/api/articles',
    method: 'get',
    response: ({ query }: { query: any }) => {
      const page = parseInt(query.page) || 1
      const pageSize = parseInt(query.pageSize) || 10
      let list = articles.filter(a => a.status === 'published')

      // 分类筛选
      if (query.categoryId) {
        list = list.filter(a => a.categoryId === parseInt(query.categoryId))
      }

      // 标签筛选
      if (query.tagId) {
        list = list.filter(a => a.tags.some((t: any) => t.id === parseInt(query.tagId)))
      }

      // 关键词搜索
      if (query.keyword) {
        const keyword = query.keyword.toLowerCase()
        list = list.filter(a =>
          a.title.toLowerCase().includes(keyword) ||
          a.content.toLowerCase().includes(keyword)
        )
      }

      // 排序：置顶优先，然后按时间倒序
      list.sort((a, b) => {
        if (a.isTop !== b.isTop) return b.isTop ? 1 : -1
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      })

      return {
        code: 200,
        data: paginate(list, page, pageSize)
      }
    }
  },
  {
    url: '/api/articles/search',
    method: 'get',
    response: ({ query }: { query: any }) => {
      const page = parseInt(query.page) || 1
      const pageSize = parseInt(query.pageSize) || 10
      const keyword = (query.keyword || '').toLowerCase()

      const list = articles
        .filter(a => a.status === 'published')
        .filter(a =>
          a.title.toLowerCase().includes(keyword) ||
          a.content.toLowerCase().includes(keyword) ||
          a.summary.toLowerCase().includes(keyword)
        )

      return {
        code: 200,
        data: paginate(list, page, pageSize)
      }
    }
  },
  {
    url: '/api/articles/hot',
    method: 'get',
    response: ({ query }: { query: any }) => {
      const limit = parseInt(query.limit) || 10
      const list = [...articles]
        .filter(a => a.status === 'published')
        .sort((a, b) => b.viewCount - a.viewCount)
        .slice(0, limit)

      return {
        code: 200,
        data: list
      }
    }
  },
  {
    url: '/api/articles/drafts',
    method: 'get',
    response: ({ query }: { query: any }) => {
      const page = parseInt(query.page) || 1
      const pageSize = parseInt(query.pageSize) || 10
      const list = articles.filter(a => a.status === 'draft')

      return {
        code: 200,
        data: paginate(list, page, pageSize)
      }
    }
  },
  {
    url: '/api/articles/draft',
    method: 'post',
    response: ({ body }: { body: any }) => {
      const newArticle = {
        id: articles.length + 1,
        ...body,
        status: 'draft',
        author: users[0],
        authorId: 1,
        viewCount: 0,
        likeCount: 0,
        commentCount: 0,
        isTop: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        publishedAt: ''
      }
      articles.push(newArticle)
      return {
        code: 200,
        message: '草稿保存成功',
        data: newArticle
      }
    }
  },
  {
    url: /\/api\/articles\/(\d+)$/,
    method: 'get',
    response: ({ url }: { url: string }) => {
      const id = parseInt(url.match(/\/api\/articles\/(\d+)$/)?.[1] || '0')
      const article = articles.find(a => a.id === id)

      if (article) {
        return {
          code: 200,
          data: article
        }
      }
      return {
        code: 404,
        message: '文章不存在'
      }
    }
  },
  {
    url: /\/api\/articles\/(\d+)\/recommend/,
    method: 'get',
    response: ({ url, query }: { url: string; query: any }) => {
      const id = parseInt(url.match(/\/api\/articles\/(\d+)\/recommend/)?.[1] || '0')
      const limit = parseInt(query.limit) || 5
      const article = articles.find(a => a.id === id)

      if (article) {
        const recommended = articles
          .filter(a => a.id !== id && a.status === 'published' && a.categoryId === article.categoryId)
          .slice(0, limit)

        return {
          code: 200,
          data: recommended
        }
      }
      return {
        code: 200,
        data: []
      }
    }
  },
  {
    url: '/api/articles',
    method: 'post',
    response: ({ body }: { body: any }) => {
      const category = categories.find(c => c.id === body.categoryId)
      const articleTags = tags.filter(t => body.tagIds?.includes(t.id))

      const newArticle = {
        id: articles.length + 1,
        ...body,
        categoryName: category?.name || '',
        tags: articleTags,
        author: users[0],
        authorId: 1,
        viewCount: 0,
        likeCount: 0,
        commentCount: 0,
        isTop: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        publishedAt: body.status === 'published' ? new Date().toISOString() : ''
      }
      articles.push(newArticle)
      return {
        code: 200,
        message: '发布成功',
        data: newArticle
      }
    }
  },
  {
    url: /\/api\/articles\/(\d+)$/,
    method: 'put',
    response: ({ url, body }: { url: string; body: any }) => {
      const id = parseInt(url.match(/\/api\/articles\/(\d+)$/)?.[1] || '0')
      const index = articles.findIndex(a => a.id === id)

      if (index !== -1) {
        const category = categories.find(c => c.id === body.categoryId)
        const articleTags = tags.filter(t => body.tagIds?.includes(t.id))

        articles[index] = {
          ...articles[index],
          ...body,
          categoryName: category?.name || articles[index].categoryName,
          tags: articleTags.length > 0 ? articleTags : articles[index].tags,
          updatedAt: new Date().toISOString()
        }
        return {
          code: 200,
          message: '更新成功',
          data: articles[index]
        }
      }
      return {
        code: 404,
        message: '文章不存在'
      }
    }
  },
  {
    url: /\/api\/articles\/(\d+)$/,
    method: 'delete',
    response: ({ url }: { url: string }) => {
      const id = parseInt(url.match(/\/api\/articles\/(\d+)$/)?.[1] || '0')
      const index = articles.findIndex(a => a.id === id)

      if (index !== -1) {
        articles.splice(index, 1)
        return {
          code: 200,
          message: '删除成功'
        }
      }
      return {
        code: 404,
        message: '文章不存在'
      }
    }
  },
  {
    url: /\/api\/articles\/(\d+)\/publish/,
    method: 'post',
    response: ({ url }: { url: string }) => {
      const id = parseInt(url.match(/\/api\/articles\/(\d+)\/publish/)?.[1] || '0')
      const article = articles.find(a => a.id === id)

      if (article) {
        article.status = 'published'
        article.publishedAt = new Date().toISOString()
        return {
          code: 200,
          message: '发布成功',
          data: article
        }
      }
      return {
        code: 404,
        message: '文章不存在'
      }
    }
  },
  {
    url: /\/api\/articles\/(\d+)\/toggle-top/,
    method: 'post',
    response: ({ url }: { url: string }) => {
      const id = parseInt(url.match(/\/api\/articles\/(\d+)\/toggle-top/)?.[1] || '0')
      const article = articles.find(a => a.id === id)

      if (article) {
        article.isTop = !article.isTop
        return {
          code: 200,
          message: article.isTop ? '已置顶' : '已取消置顶'
        }
      }
      return {
        code: 404,
        message: '文章不存在'
      }
    }
  },
  {
    url: /\/api\/articles\/(\d+)\/like/,
    method: 'post',
    response: ({ url }: { url: string }) => {
      const id = parseInt(url.match(/\/api\/articles\/(\d+)\/like/)?.[1] || '0')
      const article = articles.find(a => a.id === id)

      if (article) {
        article.likeCount++
        return {
          code: 200,
          data: { likeCount: article.likeCount }
        }
      }
      return {
        code: 404,
        message: '文章不存在'
      }
    }
  },
  {
    url: /\/api\/articles\/(\d+)\/view/,
    method: 'post',
    response: ({ url }: { url: string }) => {
      const id = parseInt(url.match(/\/api\/articles\/(\d+)\/view/)?.[1] || '0')
      const article = articles.find(a => a.id === id)

      if (article) {
        article.viewCount++
        return {
          code: 200,
          message: 'ok'
        }
      }
      return {
        code: 404,
        message: '文章不存在'
      }
    }
  },

  // ===================== 分类相关 =====================
  {
    url: '/api/categories',
    method: 'get',
    response: () => ({
      code: 200,
      data: categories
    })
  },
  {
    url: '/api/categories',
    method: 'post',
    response: ({ body }: { body: any }) => {
      const newCategory = {
        id: categories.length + 1,
        ...body,
        articleCount: 0,
        sort: categories.length + 1,
        createdAt: new Date().toISOString()
      }
      categories.push(newCategory)
      return {
        code: 200,
        message: '创建成功',
        data: newCategory
      }
    }
  },
  {
    url: /\/api\/categories\/(\d+)$/,
    method: 'put',
    response: ({ url, body }: { url: string; body: any }) => {
      const id = parseInt(url.match(/\/api\/categories\/(\d+)$/)?.[1] || '0')
      const index = categories.findIndex(c => c.id === id)

      if (index !== -1) {
        categories[index] = { ...categories[index], ...body }
        return {
          code: 200,
          message: '更新成功',
          data: categories[index]
        }
      }
      return {
        code: 404,
        message: '分类不存在'
      }
    }
  },
  {
    url: /\/api\/categories\/(\d+)$/,
    method: 'delete',
    response: ({ url }: { url: string }) => {
      const id = parseInt(url.match(/\/api\/categories\/(\d+)$/)?.[1] || '0')
      const index = categories.findIndex(c => c.id === id)

      if (index !== -1) {
        categories.splice(index, 1)
        return {
          code: 200,
          message: '删除成功'
        }
      }
      return {
        code: 404,
        message: '分类不存在'
      }
    }
  },

  // ===================== 标签相关 =====================
  {
    url: '/api/tags',
    method: 'get',
    response: () => ({
      code: 200,
      data: tags
    })
  },
  {
    url: '/api/tags/hot',
    method: 'get',
    response: ({ query }: { query: any }) => {
      const limit = parseInt(query.limit) || 20
      const hotTags = [...tags].sort((a, b) => b.articleCount - a.articleCount).slice(0, limit)
      return {
        code: 200,
        data: hotTags
      }
    }
  },
  {
    url: '/api/tags',
    method: 'post',
    response: ({ body }: { body: any }) => {
      const newTag = {
        id: tags.length + 1,
        ...body,
        color: body.color || Random.color(),
        articleCount: 0,
        createdAt: new Date().toISOString()
      }
      tags.push(newTag)
      return {
        code: 200,
        message: '创建成功',
        data: newTag
      }
    }
  },
  {
    url: /\/api\/tags\/(\d+)$/,
    method: 'put',
    response: ({ url, body }: { url: string; body: any }) => {
      const id = parseInt(url.match(/\/api\/tags\/(\d+)$/)?.[1] || '0')
      const index = tags.findIndex(t => t.id === id)

      if (index !== -1) {
        tags[index] = { ...tags[index], ...body }
        return {
          code: 200,
          message: '更新成功',
          data: tags[index]
        }
      }
      return {
        code: 404,
        message: '标签不存在'
      }
    }
  },
  {
    url: /\/api\/tags\/(\d+)$/,
    method: 'delete',
    response: ({ url }: { url: string }) => {
      const id = parseInt(url.match(/\/api\/tags\/(\d+)$/)?.[1] || '0')
      const index = tags.findIndex(t => t.id === id)

      if (index !== -1) {
        tags.splice(index, 1)
        return {
          code: 200,
          message: '删除成功'
        }
      }
      return {
        code: 404,
        message: '标签不存在'
      }
    }
  },

  // ===================== 评论相关 =====================
  {
    url: /\/api\/comments\/article\/(\d+)/,
    method: 'get',
    response: ({ url, query }: { url: string; query: any }) => {
      const articleId = parseInt(url.match(/\/api\/comments\/article\/(\d+)/)?.[1] || '0')
      const page = parseInt(query.page) || 1
      const pageSize = parseInt(query.pageSize) || 10

      const comments = generateComments(articleId, Random.integer(5, 15))

      return {
        code: 200,
        data: paginate(comments, page, pageSize)
      }
    }
  },
  {
    url: '/api/comments',
    method: 'get',
    response: ({ query }: { query: any }) => {
      const page = parseInt(query.page) || 1
      const pageSize = parseInt(query.pageSize) || 10

      const allComments: any[] = []
      articles.slice(0, 10).forEach(article => {
        const comments = generateComments(article.id, Random.integer(1, 5))
        comments.forEach(c => {
          allComments.push({
            ...c,
            articleTitle: article.title
          })
        })
      })

      return {
        code: 200,
        data: paginate(allComments, page, pageSize)
      }
    }
  },
  {
    url: '/api/comments',
    method: 'post',
    response: ({ body }: { body: any }) => {
      const user = users[0]
      const newComment = {
        id: Date.now(),
        ...body,
        userId: user.id,
        user,
        likeCount: 0,
        status: 1,
        children: [],
        createdAt: new Date().toISOString()
      }
      return {
        code: 200,
        message: '评论成功',
        data: newComment
      }
    }
  },
  {
    url: /\/api\/comments\/(\d+)$/,
    method: 'delete',
    response: () => ({
      code: 200,
      message: '删除成功'
    })
  },
  {
    url: /\/api\/comments\/(\d+)\/like/,
    method: 'post',
    response: () => ({
      code: 200,
      data: { likeCount: Random.integer(1, 100) }
    })
  },
  {
    url: /\/api\/comments\/(\d+)\/review/,
    method: 'post',
    response: () => ({
      code: 200,
      message: '审核成功'
    })
  },

  // ===================== 管理后台相关 =====================
  {
    url: '/api/admin/statistics',
    method: 'get',
    response: () => ({
      code: 200,
      data: {
        articleCount: articles.filter(a => a.status === 'published').length,
        categoryCount: categories.length,
        tagCount: tags.length,
        commentCount: Random.integer(500, 2000),
        viewCount: Random.integer(50000, 200000),
        todayViewCount: Random.integer(100, 1000),
        userCount: users.length
      }
    })
  },
  {
    url: '/api/admin/view-trends',
    method: 'get',
    response: ({ query }: { query: any }) => {
      const days = parseInt(query.days) || 7
      const trends = Array.from({ length: days }, (_, i) => ({
        date: new Date(Date.now() - (days - 1 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        count: Random.integer(100, 1000)
      }))
      return {
        code: 200,
        data: trends
      }
    }
  },
  {
    url: '/api/admin/logs',
    method: 'get',
    response: ({ query }: { query: any }) => {
      const page = parseInt(query.page) || 1
      const pageSize = parseInt(query.pageSize) || 10
      return {
        code: 200,
        data: paginate(operationLogs, page, pageSize)
      }
    }
  },
  {
    url: '/api/admin/logs',
    method: 'delete',
    response: () => ({
      code: 200,
      message: '清空成功'
    })
  },
  {
    url: '/api/admin/emails',
    method: 'get',
    response: ({ query }: { query: any }) => {
      const page = parseInt(query.page) || 1
      const pageSize = parseInt(query.pageSize) || 10
      return {
        code: 200,
        data: paginate(emailNotifications, page, pageSize)
      }
    }
  },
  {
    url: /\/api\/admin\/emails\/(\d+)\/resend/,
    method: 'post',
    response: () => ({
      code: 200,
      message: '重发成功'
    })
  },
  {
    url: '/api/admin/emails/send',
    method: 'post',
    response: () => ({
      code: 200,
      message: '发送成功'
    })
  },
  {
    url: '/api/admin/users',
    method: 'get',
    response: ({ query }: { query: any }) => {
      const page = parseInt(query.page) || 1
      const pageSize = parseInt(query.pageSize) || 10
      return {
        code: 200,
        data: paginate(users, page, pageSize)
      }
    }
  },
  {
    url: /\/api\/admin\/users\/(\d+)\/status/,
    method: 'put',
    response: ({ url, body }: { url: string; body: any }) => {
      const id = parseInt(url.match(/\/api\/admin\/users\/(\d+)\/status/)?.[1] || '0')
      const user = users.find(u => u.id === id)

      if (user) {
        user.status = body.status
        return {
          code: 200,
          message: '更新成功'
        }
      }
      return {
        code: 404,
        message: '用户不存在'
      }
    }
  },
  {
    url: /\/api\/admin\/users\/(\d+)\/role/,
    method: 'put',
    response: ({ url, body }: { url: string; body: any }) => {
      const id = parseInt(url.match(/\/api\/admin\/users\/(\d+)\/role/)?.[1] || '0')
      const user = users.find(u => u.id === id)

      if (user) {
        user.role = body.role
        return {
          code: 200,
          message: '更新成功'
        }
      }
      return {
        code: 404,
        message: '用户不存在'
      }
    }
  },
  {
    url: /\/api\/admin\/users\/(\d+)$/,
    method: 'delete',
    response: ({ url }: { url: string }) => {
      const id = parseInt(url.match(/\/api\/admin\/users\/(\d+)$/)?.[1] || '0')
      const index = users.findIndex(u => u.id === id)

      if (index !== -1) {
        users.splice(index, 1)
        return {
          code: 200,
          message: '删除成功'
        }
      }
      return {
        code: 404,
        message: '用户不存在'
      }
    }
  },

  // ===================== 文件上传 =====================
  {
    url: '/api/upload',
    method: 'post',
    response: () => ({
      code: 200,
      message: '上传成功',
      data: {
        url: Random.image('800x600', Random.color(), '#fff', 'png', 'Upload'),
        name: Random.word(5, 10) + '.png',
        size: Random.integer(10000, 500000)
      }
    })
  }
] as MockMethod[]
