# Webの部品

CLIと同じ検索をWebAssemblyにして、TypeScriptから呼びます。画面はTypeScript、重い処理はBlood、という分け方の小さな例です。

| ファイル | 中身 |
|---|---|
| `search.blood` | `memo` の検索を、Wasmの外から呼べる形にする |
| `page/memo-search.ts` | Wasmを読み込み、TypeScriptの普通の関数にする |
| `page/main.ts`、`page/index.html` | 検索を試すページ |

## 用意するもの

Bloodのほかに、次のものを使います。

- **Mac:** `brew install llvm lld`（公式の資料に、MacでWasmを作るときに必要とあります）
- **Linux:** Clangと `wasm-ld`（`lld` に入っています）
- **TypeScript:** `tsc` 5.8以上
- **Node.js:** 22.18以上（テストで使います）

## 動かす

このフォルダー（`samples/memo/web`）で実行します。

```sh
./build.sh
node --test page/memo-search.test.ts
python3 -m http.server 8000 -d page
```

ブラウザーで `http://localhost:8000` を開きます。「blood」と打つと、メモが絞られます。CLIで作った `memos.json` を開いて探すこともできます。

> Linuxで、ビルド、Node.jsでのテスト、ページのファイルの配信まで確かめました。ブラウザーの画面では確かめていません。

## ここで見えること

- **検索は書き直していない:** `search.blood` は、`core` の検索を呼ぶだけです。
- **受け渡しはバイト列:** 文字はUTF-8に直し、Wasmのメモリに場所を借りて渡します。`[u8]` は、TypeScriptからは場所と長さの2つの数に見えます。
- **`fails` は外に出せない:** `@export` の関数は失敗を返せないので、読めないときは `-1` を返し、TypeScript側で例外に直しています。
- **Wasmは約105KB:** `--opt z` を付けると約86KBになりました。

## つまずいたこと

- 外へ出す名前は、`@export("memo_search")` と `package.blood` の `symbols` の両方に書きます。`symbols` を書き忘れると、`blood check` は通るのに、テストとビルドで止まります。
- TypeScriptの型は手で書きました。Cのヘッダーを作る `--emit-header` はありますが、TypeScriptの型を作る機能は見つかりませんでした。
- 検索のたびにメモ帳を丸ごとJSONで渡します。件数が増えたら、メモ帳をWasmの中に置いておく形に変えるほうがよさそうです。
