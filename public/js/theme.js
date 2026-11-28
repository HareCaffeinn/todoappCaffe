const KEY = 'theme';
const root = document.documentElement;
const toggle = document.querySelector('#theme-toggle');
const media = window.matchMedia('(prefers-color-scheme: dark)');

function save(value) {
  try {
    localStorage.setItem(KEY, value);
  } catch {
    // 保存できない環境では、今回の表示だけ切り替える
  }
}

// 手動設定があればそれ、なければOSの設定
function currentTheme() {
  return root.dataset.theme || (media.matches ? 'dark' : 'light');
}

function syncButton() {
  toggle.setAttribute('aria-pressed', currentTheme() === 'dark');
}

export function initTheme() {
  syncButton();

  toggle.addEventListener('click', () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    save(next);
    syncButton();
  });

  // 手動設定がない間は、OSの設定変更にも追従する
  media.addEventListener('change', syncButton);
}