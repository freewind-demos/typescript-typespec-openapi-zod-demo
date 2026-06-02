// 从 OpenAPI 生成的 Zod schema 复用
import { schemas } from '../../generated/api.zod.js'
// Zod 本体，用来组合 query schema
import { z } from 'zod'

// GET /tasks 的 query 校验：Express 收到的 query 全是 string，limit 需要 coerce
export const listTasksQuerySchema = z.object({
  // limit 来自 query string，先转 number 再套 OpenAPI 里的 1..500
  limit: z.coerce.number().int().gte(1).lte(500).optional(),
  // status 只允许 enum 三个值
  status: schemas.TaskStatus.optional(),
  // tag 正则与 TypeSpec @pattern 一致
  tag: z
    .string()
    .regex(/^[a-z][a-z0-9-]{0,31}$/)
    .optional(),
})

// POST /tasks body 直接用生成文件里的 CreateTaskRequest
export const createTaskBodySchema = schemas.CreateTaskRequest

// 导出 query 类型，供 server 内存过滤使用
export type ListTasksQuery = z.infer<typeof listTasksQuerySchema>

// 导出 body 类型，供创建任务使用
export type CreateTaskBody = z.infer<typeof createTaskBodySchema>

// 把 Zod 错误 flatten 成 string[]，返回给前端
export function formatZodIssues(error: z.ZodError) {
  // 遍历每条 issue，拼 path + message
  return error.issues.map((issue) => {
    // 字段路径，如 limit / title
    const path = issue.path.length ? issue.path.join('.') : 'body'
    // 统一格式：字段: 原因
    return `${path}: ${issue.message}`
  })
}
