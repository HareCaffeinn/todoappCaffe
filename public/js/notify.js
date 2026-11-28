const statusEl = document.querySelector('#status');
const errorEl = document.querySelector('#error');
const undoEl = document.querySelector('#undo');
const undoMessage = document.querySelector('#undo-message');
const undoButton = document.querySelector('#undo-button');

let errorTimer = null;
let undoTimer = null;
let undoHandler = null;

// 読み上げソフト向けの通知(画面には見えない)
export function announce(message) {
  statusEl.textContent = '';
  // 一度空にしてから入れ直すと、同じ文言でも再度読み上げられる
  setTimeout(() => {
    statusEl.textContent = message;
  }, 50);
}

// 画面に見えるエラー表示(5秒で消える)
export function showError(message) {
  errorEl.textContent = message;
  errorEl.hidden = false;
  clearTimeout(errorTimer);
  errorTimer = setTimeout(clearError, 5000);
}

export function clearError() {
  errorEl.hidden = true;
  errorEl.textContent = '';
}

// 「元に戻す」バー(8秒で消える)。onUndo は押されたときに呼ばれる関数
export function showUndo(message, onUndo) {
  undoMessage.textContent = message;
  undoHandler = onUndo;
  undoEl.hidden = false;
  clearTimeout(undoTimer);
  undoTimer = setTimeout(hideUndo, 8000);
}

export function hideUndo() {
  clearTimeout(undoTimer);
  undoEl.hidden = true;
  undoHandler = null;
}

undoButton.addEventListener('click', () => {
  const handler = undoHandler; // 先に取り出してからバーを閉じる
  hideUndo();
  handler?.();
});