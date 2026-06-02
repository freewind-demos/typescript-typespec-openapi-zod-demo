// vitest 断言 API
import { describe, expect, it } from 'vitest'
// 待测 schema
import {
  createTaskBodySchema,
  listTasksQuerySchema,
} from '../server/src/schemas.js'

describe('OpenAPI 生成的 Zod 约束', () => {
  it('listTasksQuerySchema 拒绝超大 limit', () => {
    // 501 超出 TypeSpec @maxValue(500)
    const result = listTasksQuerySchema.safeParse({ limit: '501' })
    // 必须失败
    expect(result.success).toBe(false)
    // snapshot 锁住错误结构
    if (!result.success) {
      expect(result.error.issues.map((issue) => issue.message)).toMatchInlineSnapshot(`
        [
          "Number must be less than or equal to 500",
        ]
      `)
    }
  })

  it('createTaskBodySchema 拒绝空 title', () => {
    // 空字符串违反 @minLength(1)
    const result = createTaskBodySchema.safeParse({ title: '' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.map((issue) => issue.path.join('.'))).toMatchInlineSnapshot(`
        [
          "title",
        ]
      `)
    }
  })

  it('createTaskBodySchema 拒绝非法 tag', () => {
    // 大写开头违反 @pattern
    const result = createTaskBodySchema.safeParse({ title: 'ok', tag: 'Bad-Tag' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0]?.message).toMatchInlineSnapshot(`"Invalid"`)
    }
  })
})
