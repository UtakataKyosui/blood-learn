# メモ帳（Webアプリ版）

[blood-web](https://github.com/anomalyco/blood-web) で、ブラウザーからメモを読み書きします。サーバーもブラウザー側も、全部Bloodです。メモの扱いは [`samples/memo/core`](../memo/core/memo.blood) の `memo` パッケージに任せています。

Blood **v0.0.30** と、blood-webのコミット `8c85c3e` に固定しています。blood-webは「実験的でごく初期。頼らないこと」と自分で書いているので、そのうち動かなくなるかもしれません。

| ファイル | 中身 |
|---|---|
| `contract.blood` | ブラウザーとサーバーの約束。窓口の場所と、やりとりする型 |
| `app.blood` | ブラウザーで動く側。Wasmになる |
| `server.blood` | ページを返し、`/api/memos` で読み書きを受ける |
| `store.blood` | `memos.json` への保存 |

## Macで動かす

Wasmを作るために `brew install llvm lld` が必要です（Bloodの公式資料より）。このフォルダーで実行します。

```sh
blood test
mkdir -p target
blood build memo_web.bw_call -o target/memo.wasm --emit cdylib --target wasm32-unknown-unknown --dev
blood run
```

ブラウザーで `http://localhost:8080` を開き、次を試してください。

1. メモを足して、ページを読み直します。メモが残っていれば、サーバーに保存されています。
2. 何も打たずに**追加**を押します。「空のメモは追加できません」と出ます。
3. 開発者ツールのネットワークを見ながら検索します。通信は増えません。

`app.blood` を変えたら、Wasmのビルドからやり直します。

## ここで見えること

- **同じコードが両側で動く:** 追加の `book.add` はサーバーで、検索の `book.search` はブラウザーで動きます。どちらも同じ `memo` パッケージです。
- **約束がずれるとビルドが止まる:** 窓口の型は `contract.blood` に1回だけ書きます。TypeScriptで型を共有するのに似ていますが、壊れたJSONを断るところまで付いてきます。
- **JavaScriptを書かない:** 画面を動かす小さなJavaScriptはblood-webが持っていて、サーバーの中に入ります。Wasmは `--dev` で約1.4MB、`--opt z --lto full` で約195KBでした。
- **ファイルなしでテストできる:** サーバーのテストは、本物のファイルのかわりに `std.sys.MemFs` を渡します。`needs` と `provide`（レッスン06）がここで効きます。

## つまずいたこと、まだできないこと

- **改行の次の `.created(..)` が前の行につながる:** `save_book(book)?` の次の行に `.created(..)` と書くと、1つの式として読まれてエラーになります。`return` を付けて分けました。
- **`package.blood` が長い:** サーバーを使うには、ライブラリが触るもの（ネットワーク、ファイル、時計など）を1つずつ許します。
- **1人で使う前提:** ログインはなく、全員が同じメモ帳を見ます。外には公開しないでください。
- **消したり直したりはできない:** 中心の `memo` に、まだその処理がありません。

> Linux（x86-64）で本物のサーバーを動かし、配られるJavaScriptとWasmを、画面のかわりになるライブラリ（jsdom）の中で操作しました。追加、検索、空のメモ、読み直しは動きました。テストは5件通過です。ブラウザーでの見た目と、Macでの動きは見ていません。
