export const state = {
  todos: [],
  activeTab: 'view',
};

export function setTodos(todos) {
  state.todos = todos;
}

export function replaceTodo(updated) {
  state.todos = state.todos.map((t) => (t.id === updated.id ? updated : t));
}

export function appendTodo(todo) {
  state.todos = [...state.todos, todo];
}

export function removeTodo(id) {
  state.todos = state.todos.filter((t) => t.id !== id);
}

// fromId の予定を、toId の予定がある位置へ移動した新しいid配列を返す。動かせなければ null
export function getReorderedIds(fromId, toId) {
  const ids = state.todos.map((t) => t.id);
  const from = ids.indexOf(fromId);
  const to = ids.indexOf(toId);
  if (from === -1 || to === -1 || from === to) return null;

  const [moved] = ids.splice(from, 1); // 抜く
  ids.splice(to, 0, moved);            // 挿す
  return ids;
}

// 指定idを delta(-1 で上、+1 で下)だけ動かした新しいid配列を返す。動かせなければ null
export function getMovedIds(id, delta) {
  const index = state.todos.findIndex((t) => t.id === id);
  const target = state.todos[index + delta];
  if (index === -1 || !target) return null;
  return getReorderedIds(id, target.id);
}