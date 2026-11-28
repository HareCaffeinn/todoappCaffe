import { state } from './state.js';

const viewList = document.querySelector('#view-list');
const editList = document.querySelector('#edit-list');

function createEmpty() {
  const li = document.createElement('li');
  li.className = 'empty';
  li.textContent = '予定がありません';
  return li;
}

function renderView() {
  viewList.innerHTML = '';
  if (state.todos.length === 0) {
    viewList.append(createEmpty());
    return;
  }

  for (const todo of state.todos) {
    const li = document.createElement('li');
    li.className = 'todo-item';

    const cell = document.createElement('button');
    cell.className = 'cell' + (todo.colored ? ' is-colored' : '');
    cell.dataset.id = todo.id;
    cell.setAttribute('aria-pressed', todo.colored);
    cell.setAttribute('aria-label', `${todo.text}を${todo.colored ? '未完了' : '完了'}にする`);

    const text = document.createElement('span');
    text.className = 'todo-text';
    text.textContent = todo.text;

    li.append(cell, text);
    viewList.append(li);
  }
}

function createMoveButton(todo, action, label, disabled) {
  const btn = document.createElement('button');
  btn.className = 'btn btn-icon';
  btn.textContent = action === 'up' ? '↑' : '↓';
  btn.dataset.id = todo.id;
  btn.dataset.action = action;
  btn.disabled = disabled;
  btn.setAttribute('aria-label', `${todo.text}を${label}`);
  return btn;
}

function renderEdit() {
  editList.innerHTML = '';
  if (state.todos.length === 0) {
    editList.append(createEmpty());
    return;
  }

  const last = state.todos.length - 1;

  state.todos.forEach((todo, index) => {
    const li = document.createElement('li');
    li.className = 'todo-item';
    li.draggable = true;
    li.dataset.id = todo.id;

    const handle = document.createElement('span');
    handle.className = 'drag-handle';
    handle.setAttribute('aria-hidden', 'true');
    handle.textContent = '⋮⋮';

    const text = document.createElement('span');
    text.className = 'todo-text';
    text.textContent = todo.text;

    const up = createMoveButton(todo, 'up', '上へ', index === 0);
    const down = createMoveButton(todo, 'down', '下へ', index === last);

    const del = document.createElement('button');
    del.className = 'btn btn-danger';
    del.textContent = '削除';
    del.dataset.id = todo.id;
    del.dataset.action = 'delete';
    del.setAttribute('aria-label', `${todo.text}を削除`);

    li.append(handle, text, up, down, del);
    editList.append(li);
  });
}

export function render() {
  renderView();
  renderEdit();
}