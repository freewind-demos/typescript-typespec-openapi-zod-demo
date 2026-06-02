// Task 运行时结构，与 OpenAPI Task model 对齐
export type TaskRecord = {
  // 任务 id
  id: string
  // 标题
  title: string
  // 状态 enum
  status: 'todo' | 'doing' | 'done'
  // 可选 tag
  tag?: string
  // 可选 ISO 时间
  dueAt?: string
  // 优先级 1..5
  priority: number
}

// 内存 seed 数据，方便打开页面就有列表
const seedTasks: TaskRecord[] = [
  {
    id: 'task-1',
    title: '读 TypeSpec 文档',
    status: 'todo',
    tag: 'study',
    priority: 2,
  },
  {
    id: 'task-2',
    title: '跑 openapi-zod-client',
    status: 'doing',
    tag: 'demo',
    priority: 3,
  },
]

// 可变数组，模拟 DB
let tasks = [...seedTasks]

// 自增 id 计数
let nextId = tasks.length + 1

// 列出任务，支持简单 filter
export function listTasks(input: {
  limit?: number
  status?: TaskRecord['status']
  tag?: string
}) {
  // 先 copy，避免外部改内部数组
  let result = [...tasks]
  // 按 status 过滤
  if (input.status) {
    result = result.filter((item) => item.status === input.status)
  }
  // 按 tag 过滤
  if (input.tag) {
    result = result.filter((item) => item.tag === input.tag)
  }
  // 默认 limit 20
  const limit = input.limit ?? 20
  // 截断
  result = result.slice(0, limit)
  // 返回 items + total
  return {
    items: result,
    total: result.length,
  }
}

// 创建任务
export function createTask(input: {
  title: string
  status?: TaskRecord['status']
  tag?: string
  dueAt?: string
  priority?: number
}) {
  // 组装新记录
  const item: TaskRecord = {
    id: `task-${nextId++}`,
    title: input.title,
    status: input.status ?? 'todo',
    tag: input.tag,
    dueAt: input.dueAt,
    priority: input.priority ?? 3,
  }
  // 插到开头，方便 UI 看到
  tasks = [item, ...tasks]
  // 返回新对象
  return item
}

// 测试 helper：重置 store
export function resetTasksForTest() {
  tasks = [...seedTasks]
  nextId = tasks.length + 1
}
