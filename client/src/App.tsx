// React hooks
import { type FC, FormEvent, useCallback, useEffect, useState } from 'react'
// OpenAPI 生成的 zodios client
import { createApiClient } from '../../generated/api.zod.js'

// zodios 实例：走 vite proxy，所以 baseUrl 留空
const api = createApiClient('')

// 列表项类型（从 UI 角度够用）
type TaskView = {
  id: string
  title: string
  status: string
  tag?: string
  priority: number
}

// 根组件
export const App: FC = () => {
  // 任务列表
  const [tasks, setTasks] = useState<TaskView[]>([])
  // 加载中
  const [loading, setLoading] = useState(false)
  // 最近一次 server 校验错误
  const [issues, setIssues] = useState<string[]>([])
  // 表单字段
  const [title, setTitle] = useState('写 README')
  const [tag, setTag] = useState('demo')
  const [priority, setPriority] = useState('3')
  const [limit, setLimit] = useState('20')

  // 拉列表
  const reload = useCallback(async () => {
    // 开始 loading
    setLoading(true)
    // 清空旧错误
    setIssues([])
    try {
      // 调 GET /tasks；query 在 server 侧 zod 校验
      const result = await api.TaskRoutes_listTasks({
        queries: {
          limit: Number(limit),
          tag: tag || undefined,
        },
      })
      // 写入 state
      setTasks(result.items)
    } catch (error) {
      // zodios 400 时 error 带 data
      const maybeIssues = (error as { data?: { issues?: string[] } }).data?.issues
      // 展示 issues
      setIssues(maybeIssues ?? [String(error)])
    } finally {
      // 结束 loading
      setLoading(false)
    }
  }, [limit, tag])

  // 首次加载
  useEffect(() => {
    void reload()
  }, [reload])

  // 提交创建
  const onSubmit = async (event: FormEvent) => {
    // 阻止表单默认跳转
    event.preventDefault()
    // loading
    setLoading(true)
    setIssues([])
    try {
      // POST /tasks；body schema 来自 TypeSpec → OpenAPI → Zod
      await api.TaskRoutes_createTask({
        title,
        tag: tag || undefined,
        priority: Number(priority),
      })
      // 成功后刷新列表
      await reload()
    } catch (error) {
      const maybeIssues = (error as { data?: { issues?: string[] } }).data?.issues
      setIssues(maybeIssues ?? [String(error)])
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <h1>TypeSpec → OpenAPI → Zod</h1>
      <p>
        契约在 <code>typespec/main.tsp</code>；约束装饰器会进 OpenAPI；server 用生成的 Zod 校验。
      </p>

      <article>
        <header>创建任务（故意试非法值看 400）</header>
        <form onSubmit={onSubmit}>
          <label>
            title（1..80）
            <input value={title} onChange={(event) => setTitle(event.target.value)} />
          </label>
          <label>
            tag（小写 slug 正则）
            <input value={tag} onChange={(event) => setTag(event.target.value)} />
          </label>
          <label>
            priority（1..5）
            <input value={priority} onChange={(event) => setPriority(event.target.value)} />
          </label>
          <label>
            list limit（1..500）
            <input value={limit} onChange={(event) => setLimit(event.target.value)} />
          </label>
          <button type="submit" disabled={loading}>
            创建并刷新
          </button>
        </form>
      </article>

      {issues.length ? (
        <article>
          <header>Server 校验错误</header>
          <ul>
            {issues.map((issue) => (
              <li key={issue}>{issue}</li>
            ))}
          </ul>
        </article>
      ) : null}

      <article>
        <header>任务列表</header>
        {loading ? <p>加载中…</p> : null}
        <ul>
          {tasks.map((task) => (
            <li key={task.id}>
              [{task.status}] {task.title} · priority={task.priority}
              {task.tag ? ` · #${task.tag}` : ''}
            </li>
          ))}
        </ul>
      </article>
    </>
  )
}
