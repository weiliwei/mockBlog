// 用户相关类型
export interface User {
  id: number
  username: string
  email: string
  avatar: string
  nickname: string
  role: 'admin' | 'editor' | 'user'
  status: 0 | 1
  createdAt: string
  lastLoginAt: string
}

export interface LoginForm {
  username: string
  password: string
  remember: boolean
}

export interface LoginResult {
  token: string
  user: User
}

// 文章相关类型
export interface Article {
  id: number
  title: string
  content: string
  summary: string
  cover: string
  categoryId: number
  categoryName: string
  tags: Tag[]
  author: User
  authorId: number
  viewCount: number
  likeCount: number
  commentCount: number
  status: 'draft' | 'published' | 'deleted'
  isTop: boolean
  createdAt: string
  updatedAt: string
  publishedAt: string
}

export interface ArticleForm {
  id?: number
  title: string
  content: string
  summary: string
  cover: string
  categoryId: number
  tagIds: number[]
  status: 'draft' | 'published'
  isTop: boolean
}

// 分类相关类型
export interface Category {
  id: number
  name: string
  description: string
  articleCount: number
  sort: number
  createdAt: string
}

// 标签相关类型
export interface Tag {
  id: number
  name: string
  color: string
  articleCount: number
  createdAt: string
}

// 评论相关类型
export interface Comment {
  id: number
  articleId: number
  content: string
  userId: number
  user: User
  parentId: number | null
  replyTo: User | null
  likeCount: number
  status: 0 | 1
  children: Comment[]
  createdAt: string
}

export interface CommentForm {
  articleId: number
  content: string
  parentId?: number
  replyToUserId?: number
}

// 操作日志类型
export interface OperationLog {
  id: number
  userId: number
  username: string
  module: string
  action: string
  method: string
  path: string
  ip: string
  userAgent: string
  params: string
  result: string
  duration: number
  createdAt: string
}

// 邮件通知类型
export interface EmailNotification {
  id: number
  to: string
  subject: string
  content: string
  type: 'comment' | 'reply' | 'system'
  status: 'pending' | 'sent' | 'failed'
  createdAt: string
  sentAt: string | null
}

// 分页相关
export interface PageQuery {
  page: number
  pageSize: number
  keyword?: string
  categoryId?: number
  tagId?: number
  status?: string
  startDate?: string
  endDate?: string
}

export interface PageResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

// API 响应类型
export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

// 上传结果
export interface UploadResult {
  url: string
  name: string
  size: number
}

// 统计数据
export interface Statistics {
  articleCount: number
  categoryCount: number
  tagCount: number
  commentCount: number
  viewCount: number
  todayViewCount: number
  userCount: number
}

// 访问趋势
export interface ViewTrend {
  date: string
  count: number
}
