# メモ帳

同じメモ帳を、いろいろな種類のソフトにして比べるサンプルです。メモの扱いは `core` に1回だけ書き、画面やファイルの部分を種類ごとに作ります。

| 場所 | 中身 |
|---|---|
| [`core/`](core/memo.blood) | 中心のパッケージ `memo`。データ、追加、一覧、検索 |
| [`cli/`](cli/README.md) | ターミナルで使うコマンド |
| [`web/`](web/README.md) | 検索をWebAssemblyにして、TypeScriptから呼ぶ部品 |

Blood v0.0.28 で作り、Linux（x86-64）で動かして確かめました。Macでは確かめていません。

## まとめて確かめる

このフォルダー（`samples/memo`）で実行します。

```sh
blood check
blood lint
blood test
```

## 中心を分けると何がうれしいか

`core` の関数には、どれも `needs` がありません。ファイルや画面に触れない印です。触れるコードを足すと、`needs` を書くまで `blood check` が止めます。そのため、ファイルのないブラウザーでもそのまま動きます。

ほかのパッケージから使うときは、`workspace.blood` の `members` に自分を足し、`package.blood` にこう書きます。

```blood
deps: [Dep { name: "memo", caps: [] }]
```

すると `memo.Book.new()` のように、`memo.` を付けて呼べます。

1つのワークスペースで使えるBloodの版は1つだけです。別の版を使うパッケージからは、`source: .Git { .. }` でこのリポジトリを指定します。
