import {
  state, setTodos, replaceTodo, appendTodo, removeTodo,
  getMovedIds, getReorderedIds,
} from './state.js';
import {
  fetchTodos, toggleTodo, createTodo, deleteTodo, reorderTodos, restoreTodo,
} from './api.js';
import { render } from './render.js';
import { announce, showError, clearError, showUndo } from './notify.js';
import { initTheme } from './theme.js';

const viewList = document.querySelector('#view-list');
const editList = document.querySelector('#edit-list');
const addForm = document.querySelector('#add-form');
const addInput = document.querySelector('#add-input');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// 失敗時の共通処理:コンソールに記録し、画面にも表示する
function fail(err) {
  console.error(err);
  showError(
    err instanceof TypeError
      ? '通信に失敗しました。サーバーが起動しているか確認してください。'
      : err.message
  );
}

// ---- アニメーション ----

// 消えるアニメーションを再生し、終わったら解決する Promise を返す
function animateOut(el) {
  if (!el || reduceMotion.matches) return Promise.resolve();
  return new Promise((resolve) => {
    el.classList.add('is-removing');
    el.addEventListener('animationend', resolve, { once: true });
    setTimeout(resolve, 400); // animationend が来なかった場合の保険
  });
}

// 現れるアニメーションを再生し、終わったらクラスを外す
function animateIn(el) {
  if (!el || reduceMotion.matches) return;
  el.classList.add('is-new');
  el.addEventListener('animationend', () => el.classList.remove('is-new'), { once: true });
}

// ---- タブ切替 ----
const tabs = document.querySelectorAll('.tab');
const panels = document.querySelectorAll('.panel');

tabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    clearError();
    tabs.forEach((t) => {
      const active = t === tab;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', active);
    });
    panels.forEach((p) => {
      p.classList.toggle('is-active', p.id === `panel-${tab.dataset.tab}`);
    });
  });
});

// ---- マスのクリック(表示タブ) ----
viewList.addEventListener('click', async (e) => {
  const cell = e.target.closest('.cell');
  if (!cell) return;

  const id = cell.dataset.id;
  try {
    clearError();
    const updated = await toggleTodo(id);
    replaceTodo(updated);
    render();
    announce(`${updated.text}を${updated.colored ? '完了' : '未完了'}にしました`);
    viewList.querySelector(`.cell[data-id="${id}"]`)?.focus();
  } catch (err) {
    fail(err);
  }
});

// ---- 追加(編集タブ) ----
addForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = addInput.value.trim();
  if (!text) return;

  try {
    clearError();
    const created = await createTodo(text);
    appendTodo(created);
    render();
    animateIn(editList.querySelector(`.todo-item[data-id="${created.id}"]`));
    announce(`${created.text}を追加しました`);
    addInput.value = '';
    addInput.focus();
  } catch (err) {
    fail(err);
  }
});

// ---- 削除とUndo ----
async function undoDelete(todo, index) {
  try {
    clearError();
    const list = await restoreTodo(todo, index);
    setTodos(list);
    render();
    animateIn(editList.querySelector(`.todo-item[data-id="${todo.id}"]`));
    announce(`${todo.text}を元に戻しました`);
    editList.querySelector(`[data-action="delete"][data-id="${todo.id}"]`)?.focus();
  } catch (err) {
    fail(err);
  }
}

async function handleDelete(id) {
  const index = state.todos.findIndex((t) => t.id === id);
  const removed = state.todos[index];
  const li = editList.querySelector(`.todo-item[data-id="${id}"]`);

  await deleteTodo(id);   // サーバーで削除できてから
  await animateOut(li);   // 消えるアニメーション
  removeTodo(id);
  render();

  announce(`${removed.text}を削除しました。元に戻すボタンで取り消せます`);
  // この関数は removed と index を覚えている(クロージャ)
  showUndo(`「${removed.text}」を削除しました`, () => undoDelete(removed, index));

  // 削除した行にいたフォーカスを、同じ位置の次の行(なければ追加欄)へ移す
  const next = state.todos[Math.min(index, state.todos.length - 1)];
  const target = next
    ? editList.querySelector(`[data-action="delete"][data-id="${next.id}"]`)
    : addInput;
  target?.focus();
}

// ---- 並べ替え(↑↓ボタンとドラッグで共用) ----
async function applyOrder(ids, id) {
  const ordered = await reorderTodos(ids);
  setTodos(ordered);
  render();

  const position = state.todos.findIndex((t) => t.id === id) + 1;
  const todo = state.todos[position - 1];
  announce(`${todo.text}を${position}番目に移動しました`);
}

async function handleMove(id, action) {
  const ids = getMovedIds(id, action === 'up' ? -1 : 1);
  if (!ids) return;

  await applyOrder(ids, id);

  // 同じ予定のボタンにフォーカスを戻す。端で無効になったら反対側へ
  const other = action === 'up' ? 'down' : 'up';
  const same = editList.querySelector(`[data-action="${action}"][data-id="${id}"]`);
  const target = same && !same.disabled
    ? same
    : editList.querySelector(`[data-action="${other}"][data-id="${id}"]`);
  target?.focus();
}

editList.addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn || btn.disabled) return;

  const { id, action } = btn.dataset;
  try {
    clearError();
    if (action === 'delete') await handleDelete(id);
    else if (action === 'up' || action === 'down') await handleMove(id, action);
  } catch (err) {
    fail(err);
  }
});

// ---- ドラッグ&ドロップ(編集タブ) ----
let draggedId = null;

function findItem(e) {
  return e.target.closest('.todo-item[data-id]');
}

function endDrag() {
  draggedId = null;
  editList
    .querySelectorAll('.is-dragging, .is-drag-over')
    .forEach((el) => el.classList.remove('is-dragging', 'is-drag-over'));
}

editList.addEventListener('dragstart', (e) => {
  const li = findItem(e);
  if (!li) return;

  draggedId = li.dataset.id;
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', draggedId); // Firefoxで必須
  li.classList.add('is-dragging');
});

editList.addEventListener('dragover', (e) => {
  if (!draggedId) return;
  const li = findItem(e);
  if (!li) return;

  e.preventDefault(); // 「ここに置いてよい」の合図
  e.dataTransfer.dropEffect = 'move';
  editList.querySelectorAll('.is-drag-over').forEach((el) => el.classList.remove('is-drag-over'));
  if (li.dataset.id !== draggedId) li.classList.add('is-drag-over');
});

editList.addEventListener('drop', async (e) => {
  if (!draggedId) return;
  e.preventDefault();

  const li = findItem(e);
  const fromId = draggedId;
  endDrag();
  if (!li || li.dataset.id === fromId) return;

  const ids = getReorderedIds(fromId, li.dataset.id);
  if (!ids) return;

  try {
    clearError();
    await applyOrder(ids, fromId);
  } catch (err) {
    fail(err);
  }
});

editList.addEventListener('dragend', endDrag);

// ---- 初期化 ----
async function init() {
  initTheme();
  try {
    setTodos(await fetchTodos());
    render();
  } catch (err) {
    fail(err);
  }
}

init();