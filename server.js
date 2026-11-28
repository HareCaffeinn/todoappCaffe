import express from 'express';
import path from 'node:path';
import fs from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, 'todos.json');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

async function readTodos() {
  try {
    return JSON.parse(await fs.readFile(DATA_FILE, 'utf-8'));
  } catch {
    return [];
  }
}

async function writeTodos(todos) {
  await fs.writeFile(DATA_FILE, JSON.stringify(todos, null, 2));
}

// 一覧取得
app.get('/api/todos', async (req, res) => {
  res.json(await readTodos());
});

// 追加
app.post('/api/todos', async (req, res) => {
  const text = typeof req.body.text === 'string' ? req.body.text.trim() : '';
  if (!text) return res.status(400).json({ error: 'text is required' });
  if (text.length > 100) return res.status(400).json({ error: 'text is too long' });

  const todos = await readTodos();
  const todo = { id: randomUUID(), text, colored: false };
  todos.push(todo);
  await writeTodos(todos);
  res.status(201).json(todo);
});

// 削除の取り消し(元の位置に戻す)
app.post('/api/todos/restore', async (req, res) => {
  const { todo, index } = req.body;
  const text = typeof todo?.text === 'string' ? todo.text.trim() : '';
  const valid =
    typeof todo?.id === 'string' && todo.id.length > 0 && todo.id.length <= 100 &&
    text && text.length <= 100 &&
    typeof todo.colored === 'boolean' &&
    Number.isInteger(index);
  if (!valid) return res.status(400).json({ error: 'invalid todo' });

  const todos = await readTodos();
  if (todos.some((t) => t.id === todo.id)) {
    return res.status(409).json({ error: 'already exists' });
  }

  const at = Math.min(Math.max(index, 0), todos.length); // 範囲内に収める
  todos.splice(at, 0, { id: todo.id, text, colored: todo.colored });
  await writeTodos(todos);
  res.status(201).json(todos);
});

// 並べ替え(id配列で順序を置き換える)
app.put('/api/todos/order', async (req, res) => {
  const ids = req.body.ids;
  const todos = await readTodos();

  if (!Array.isArray(ids) || ids.length !== todos.length || new Set(ids).size !== ids.length) {
    return res.status(400).json({ error: 'invalid ids' });
  }
  const byId = new Map(todos.map((t) => [t.id, t]));
  if (!ids.every((id) => byId.has(id))) {
    return res.status(400).json({ error: 'unknown id' });
  }

  const ordered = ids.map((id) => byId.get(id));
  await writeTodos(ordered);
  res.json(ordered);
});

// 色づけ切替
app.patch('/api/todos/:id', async (req, res) => {
  const todos = await readTodos();
  const todo = todos.find((t) => t.id === req.params.id);
  if (!todo) return res.status(404).json({ error: 'not found' });

  todo.colored = !todo.colored;
  await writeTodos(todos);
  res.json(todo);
});

// 削除
app.delete('/api/todos/:id', async (req, res) => {
  const todos = await readTodos();
  const next = todos.filter((t) => t.id !== req.params.id);
  if (next.length === todos.length) return res.status(404).json({ error: 'not found' });

  await writeTodos(next);
  res.status(204).end();
});

app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}`);
});