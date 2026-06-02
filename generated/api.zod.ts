import { makeApi, Zodios, type ZodiosOptions } from "@zodios/core";
import { z } from "zod";

const TaskStatus = z.enum(["todo", "doing", "done"]);
const Task = z
  .object({
    id: z.string(),
    title: z.string(),
    status: TaskStatus,
    tag: z.string().optional(),
    dueAt: z.string().datetime({ offset: true }).optional(),
    priority: z.number().int(),
  })
  .passthrough();
const TaskListResponse = z
  .object({ items: z.array(Task), total: z.number().int() })
  .passthrough();
const CreateTaskRequest = z
  .object({
    title: z.string().min(1).max(80),
    status: TaskStatus.optional(),
    tag: z
      .string()
      .regex(/^[a-z][a-z0-9-]{0,31}$/)
      .optional(),
    dueAt: z.string().datetime({ offset: true }).optional(),
    priority: z.number().int().gte(1).lte(5).optional(),
  })
  .passthrough();
const CreateTaskResponse = z.object({ item: Task }).passthrough();
const ValidationErrorBody = z
  .object({ message: z.string(), issues: z.array(z.string()) })
  .passthrough();

export const schemas = {
  TaskStatus,
  Task,
  TaskListResponse,
  CreateTaskRequest,
  CreateTaskResponse,
  ValidationErrorBody,
};

const endpoints = makeApi([
  {
    method: "get",
    path: "/tasks",
    alias: "TaskRoutes_listTasks",
    requestFormat: "json",
    parameters: [
      {
        name: "limit",
        type: "Query",
        schema: z.number().int().gte(1).lte(500).optional(),
      },
      {
        name: "status",
        type: "Query",
        schema: z.enum(["todo", "doing", "done"]).optional(),
      },
      {
        name: "tag",
        type: "Query",
        schema: z
          .string()
          .regex(/^[a-z][a-z0-9-]{0,31}$/)
          .optional(),
      },
    ],
    response: TaskListResponse,
  },
  {
    method: "post",
    path: "/tasks",
    alias: "TaskRoutes_createTask",
    requestFormat: "json",
    parameters: [
      {
        name: "body",
        type: "Body",
        schema: CreateTaskRequest,
      },
    ],
    response: CreateTaskResponse,
    errors: [
      {
        status: 400,
        description: `The server could not understand the request due to invalid syntax.`,
        schema: ValidationErrorBody,
      },
    ],
  },
]);

export const api = new Zodios(endpoints);

export function createApiClient(baseUrl: string, options?: ZodiosOptions) {
  return new Zodios(baseUrl, endpoints, options);
}
