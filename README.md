# 予定表アプリ

マスをクリックして予定を色づけできる、シンプルな予定表Webアプリです。
Node.js + Express のサーバーと、ライブラリを使わないブラウザ側のJavaScript(Vanilla JS)で作りました。

| 表示タブ(ライト) | 編集タブ(ダーク) |
|---|---|
| ![表示タブ](docs/screenshot.png) | ![編集タブ・ダークモード](docs/screenshot-dark.png) |

## 機能

**表示タブ**
- 予定を `□ 予定名` の形式で一覧表示
- マスのクリックで色づけ / 解除

**編集タブ**
- 予定の追加(空文字・100文字超は拒否)
- 予定の削除と「元に戻す」(8秒間)
- 並べ替え(ドラッグ&ドロップ / ↑↓ボタン)

**共通**
- ダークモード(OSの設定に追従、手動切替も可。設定は保存)
- キーボード操作とスクリーンリーダーに配慮(`aria-live`、フォーカス管理)
- 通信エラーの画面表示

## 使用技術

- Node.js / Express
- HTML / CSS / JavaScript(ES Modules、ブラウザ側は外部ライブラリなし)
- データ保存: JSONファイル(`todos.json`)

## 動かし方

[Node.js](https://nodejs.org/)(LTS)が必要です。

```bash
git clone https://github.com/HareCaffeinn/todoappCaffe.git
cd todoappCaffe
npm install
npm start
```

`http://localhost:3000` を開きます。開発時は `npm run dev` で、ファイル保存時に自動再起動します。

## 設計

```
サーバー(todos.json) → state → render() → 画面
```

サーバーのデータを正とし、操作が成功してから `state` を更新して再描画します。

| ファイル | 役割 |
|---|---|
| `server.js` | REST API とデータの読み書き |
| `public/js/api.js` | サーバーとの通信 |
| `public/js/state.js` | 状態の保持と更新 |
| `public/js/render.js` | 状態から画面を生成 |
| `public/js/main.js` | イベント処理と全体の接続 |
| `public/js/notify.js` | エラー表示・読み上げ通知・元に戻すバー |
| `public/js/theme.js` | ダークモード切替 |

## API

| メソッド | パス | 内容 |
|---|---|---|
| GET | `/api/todos` | 一覧取得 |
| POST | `/api/todos` | 追加 |
| POST | `/api/todos/restore` | 削除の取り消し |
| PUT | `/api/todos/order` | 並べ替え(id配列) |
| PATCH | `/api/todos/:id` | 色づけ切替 |
| DELETE | `/api/todos/:id` | 削除 |

## 制限と今後の課題

- ローカルで使う前提で、認証はありません
- 保存先がJSONファイルのため、複数人での同時利用には向きません(データベースへの移行が課題)
- ドラッグ&ドロップはタッチ操作に未対応(↑↓ボタンで代用可)
- テストコードは未作成