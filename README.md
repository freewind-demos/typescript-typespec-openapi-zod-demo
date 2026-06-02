# typescript-typespec-openapi-zod-demo

## 简介

演示 **TypeSpec 写 HTTP 契约 + 约束装饰器 → OpenAPI → Zod runtime 校验** 的完整链路。server 收到非法 query/body 会返回 400 和 `issues[]`。

## 快速开始

### 环境要求

- Node.js 20+
- pnpm

### 运行

```bash
cd /Users/peng.li/workspace/freewind-demos/typescript-typespec-openapi-zod-demo
pnpm install
pnpm generate
pnpm start
```

另开终端：

```bash
pnpm dev
```

单测：

```bash
pnpm test
```

类型检查：

```bash
pnpm check
```

## 注意事项

- server 端口 `3797`；前端 Vite 默认 `5173`，`/tasks` 已 proxy 到 server
- 改 `typespec/main.tsp` 后必须 `pnpm generate` 再重启 server
- 内存 mock，重启 server 数据重置

## 教程

### 1. TypeSpec 会自动带验证吗？

**不会自动。** TypeSpec 只提供可选装饰器；你不写就没有对应 OpenAPI constraint。

| 你写什么 | OpenAPI 产出 | 是否自动 |
|----------|--------------|----------|
| `title: string` | `type: string` | 仅类型 |
| `title?: string` | optional | 仅 optional |
| `@minLength(1) title: string` | `minLength: 1` | 需手写装饰器 |
| `@minValue(1) @maxValue(500) limit?: int32` | `minimum/maximum` | 需手写装饰器 |
| `@pattern("...") tag?: string` | `pattern` | 需手写装饰器 |
| `dueAt?: utcDateTime` | `format: date-time` | `utcDateTime` 自带 format |
| `enum TaskStatus` | `enum: [...]` | enum 定义即约束 |

本 demo 的契约见 `typespec/main.tsp`，编译后可在 `typespec/generated/openapi.yaml` 看到 `minimum`、`minLength`、`pattern` 等字段。

**重点：** TypeSpec / OpenAPI 都只描述「什么是合法」；**真正拦截请求的是 server 侧 runtime 校验**（本 demo 用 Zod）。

### 2. demo 原理

```
typespec/main.tsp
  │  @minValue / @minLength / @pattern / utcDateTime
  ▼
typespec/generated/openapi.yaml
  │  openapi-zod-client --export-schemas
  ▼
generated/api.zod.ts   ← schemas.CreateTaskRequest 等
  │
  ├─ server/src/schemas.ts  → safeParse(req.query / req.body)
  └─ client App.tsx         → zodios client 调 API
```

生成命令：

- `pnpm generate:openapi` → `tsp compile typespec`
- `pnpm generate:zod` → `openapi-zod-client ... --export-schemas`

### 3. 为什么不用 typed-openapi？

`typed-openapi -r zod` 偏「轻量 TS client」，**常不把 OpenAPI 的 regex/min/max 带进 Zod**（项目 README 也写明非目标）。  
要完整还原 TypeSpec 约束，本 demo 用 **openapi-zod-client**，生成的 `CreateTaskRequest` 含 `.min(1).max(80)`、`.gte(1).lte(5)`、`.regex(...)` 等。

### 4. 关键代码

**契约（手写约束）** — `typespec/main.tsp`：

- `CreateTaskRequest.title`：`@minLength(1) @maxLength(80)`
- `CreateTaskRequest.priority`：`@minValue(1) @maxValue(5)`
- `listTasks.limit`：`@minValue(1) @maxValue(500)`
- `tag`：`@pattern("^[a-z][a-z0-9-]{0,31}$")`

**server 校验** — `server/src/index.ts`：

- `listTasksQuerySchema.safeParse(req.query)` → 失败 400
- `createTaskBodySchema.safeParse(req.body)` → 失败 400

**client** — `client/src/App.tsx`：

- `createApiClient('')` 使用同一份 `generated/api.zod.ts`

### 5. 操作实验

1. 前端把 `title` 清空 → POST 400，`title: String must contain at least 1 character(s)`
2. `tag` 填 `Bad-Tag` → regex 失败
3. `priority` 填 `9` → 超过 `@maxValue(5)`
4. `limit` 填 `999` → GET 400，超过 500

## 操作

创建与提交已在本地完成；如需推送 demo 仓库：

```bash
push-demo
```
