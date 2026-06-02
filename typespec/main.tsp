import "@typespec/http";
import "@typespec/rest";
import "@typespec/openapi3";

using TypeSpec.Http;
using TypeSpec.Rest;

// @rule 本 demo 演示：TypeSpec 手写约束 → OpenAPI schema → Zod runtime 校验
@service(#{ title: "TypeSpec Zod Demo" })
@server("http://127.0.0.1:3797", "本地 demo server")
namespace TaskDemo;

enum TaskStatus {
  todo: "todo",
  doing: "doing",
  done: "done",
}

model Task {
  id: string;
  title: string;
  status: TaskStatus;
  tag?: string;
  dueAt?: utcDateTime;
  priority: int32;
}

model TaskListResponse {
  items: Task[];
  total: int32;
}

model CreateTaskRequest {
  @minLength(1)
  @maxLength(80)
  title: string;

  status?: TaskStatus;

  @pattern("^[a-z][a-z0-9-]{0,31}$")
  tag?: string;

  dueAt?: utcDateTime;

  @minValue(1)
  @maxValue(5)
  priority?: int32;
}

model CreateTaskResponse {
  item: Task;
}

model ValidationErrorBody {
  message: string;
  issues: string[];
}

@route("/tasks")
interface TaskRoutes {
  @get
  listTasks(
    @query
    @minValue(1)
    @maxValue(500)
    limit?: int32,

    @query
    status?: TaskStatus,

    @query
    @pattern("^[a-z][a-z0-9-]{0,31}$")
    tag?: string,
  ): TaskListResponse;

  @post
  createTask(@body body: CreateTaskRequest):
    | {
        @statusCode statusCode: 201;
        @body body: CreateTaskResponse;
      }
    | {
        @statusCode statusCode: 400;
        @body body: ValidationErrorBody;
      };
}
