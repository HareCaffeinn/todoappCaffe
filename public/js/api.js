export async function fetchTodos() {
  const res = await fetch('/api/todos');
  if (!res.ok) throw new Error('取得に失敗しました');
  return res.json();
}

export async function toggleTodo(id) {
  const res = await fetch(`/api/todos/${id}`, { method: 'PATCH' });
  if (!res.ok) throw new Error('更新に失敗しました');
  return res.json();
}

export async function createTodo(text) {
  const res = await fetch('/api/todos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) throw new Error('追加に失敗しました');
  return res.json();
}

export async function deleteTodo(id) {
  const res = await fetch(`/api/todos/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('削除に失敗しました');
}

export async function reorderTodos(ids) {
  const res = await fetch('/api/todos/order', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ids }),
  });
  if (!res.ok) throw new Error('並べ替えに失敗しました');
  return res.json();
}

export async function restoreTodo(todo, index) {
  const res = await fetch('/api/todos/restore', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ todo, index }),
  });
  if (!res.ok) throw new Error('元に戻せませんでした');
  return res.json();
}