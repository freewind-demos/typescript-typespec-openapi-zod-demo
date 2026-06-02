// Express：HTTP server
import express from 'express'
// CORS 简单处理：允许 vite dev 直连（proxy 场景其实不需要，但 client 也可直连 3790）
import type { Request, Response } from 'express'
// 校验 schema 与错误格式化
import {
  createTaskBodySchema,
  formatZodIssues,
  listTasksQuerySchema,
} from './schemas.js'
// 内存 CRUD
import { createTask, listTasks } from './store.js'

// demo server 端口
const PORT = 3797

// 创建 express 实例
const app = express()

// 解析 JSON body
app.use(express.json())

// GET /tasks：query 参数走 Zod 校验
app.get('/tasks', (req: Request, res: Response) => {
  // safeParse 不抛错，失败时手动 400
  const parsed = listTasksQuerySchema.safeParse(req.query)
  // 校验失败
  if (!parsed.success) {
    // 返回契约里的 ValidationErrorBody 形状
    return res.status(400).json({
      message: 'invalid query',
      issues: formatZodIssues(parsed.error),
    })
  }
  // 校验通过，读内存 store
  const payload = listTasks(parsed.data)
  // 200 + TaskListResponse
  return res.status(200).json(payload)
})

// POST /tasks：body 走生成 schema 校验
app.post('/tasks', (req: Request, res: Response) => {
  // 用 OpenAPI 生成的 CreateTaskRequest zod
  const parsed = createTaskBodySchema.safeParse(req.body)
  // 失败 → 400
  if (!parsed.success) {
    return res.status(400).json({
      message: 'invalid body',
      issues: formatZodIssues(parsed.error),
    })
  }
  // 写入 store
  const item = createTask(parsed.data)
  // 201 + CreateTaskResponse
  return res.status(201).json({ item })
})

// 启动监听
app.listen(PORT, () => {
  // 控制台提示
  console.log(`demo server listening on http://127.0.0.1:${PORT}`)
})
