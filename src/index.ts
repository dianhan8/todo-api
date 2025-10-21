import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import * as z from "zod";

const app = new Hono()

enum TodoStatus {
  Pending = "pending",
  Done = "done"
}

interface Todo {
  id: string;
  title: string;
  status: "pending" | "done";
}

let todos: Todo[] = [];

app.use(async (c, next) => {
  console.log(`[${c.req.method}] ${c.req.url}`);
  return next()
})

app.post('/todos', async (c) => {
  const payload = await c.req.json();
  const schema = z.object({
    title: z.string(),
    status: z.enum(TodoStatus)
  })

  const { error, data } = await schema.safeParseAsync(payload);

  if (error) {
    return c.json({ success: false, data: z.treeifyError(error).properties, message: "invalid argument" }, 400);
  }

  const newTodo: Todo = {
    id: new Date().getTime().toString(),
    title: data.title,
    status: data.status
  };

  await todos.push(newTodo);

  return c.json({ success: true, data: newTodo, message: "success" }, 201)
})

app.get('/todos', async (c) => {
  const { status } = c.req.query()

  if (status) {
    const { error } = await z.enum(TodoStatus).safeParseAsync(status)

    if (error) return c.json({ success: false, data: error, message: 'invalid argument' }, 400);
  }

  let results = todos;

  if (status) {
    results = todos.filter((x) => x.status === status);
  }

  return c.json({ success: true, data: results, message: "success" });
})

app.patch('/todos/:todoId', async (c) => {
  const { todoId } = await c.req.param();
  const payload = await c.req.json();

  const schema = z.object({
    status: z.enum(TodoStatus)
  });

  const { error, data } = await schema.safeParseAsync(payload);
  
  if (error) return c.json({ success: false, data: z.treeifyError(error).properties, message: 'invalid argument' }, 400);

  let todo = todos.find((x) => x.id === todoId);

  if (!todo) return c.json({ success: false, data: null, message: 'todo not found' }, 400);

  todo.status = data.status;

  todos.map((t) => {
    if (t.id === todo.id) todo;
    return t;
  })

  return c.json({ success: true, data: todo, message: "success update todo" }, 200);
})

app.delete('/todos/:todoId', async (c) => {
  const { todoId } = await c.req.param()

  let todo = todos.find((x) => x.id === todoId);

  if (!todo) return c.json({ success: false, data: null, message: 'todo not found' }, 400);

  todos = todos.filter((x) => x.id !== todoId);

  return c.json({ success: true, data: null, message: "success delete todo" });
})

app.notFound((c) => {
  return c.json({ success: false, data: null, message: 'route not found' }, 404)
})

app.onError((err, c) => {
  return c.json({ success: false, data: null, message: err.message }, 500);
})

serve({
  fetch: app.fetch,
  port: 3000
}, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`)
})

export default app;