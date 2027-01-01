# CLI

メモを足し、一覧を出し、言葉で探すコマンドです。メモは `memos.json` に残ります。

## 動かす

1つ上のフォルダー（`samples/memo`）で実行します。

```sh
blood run memo_cli.main -- add "Bloodを復習"
blood run memo_cli.main -- list
blood run memo_cli.main -- search blood
```

1つの実行ファイルにすると、Bloodなしで動きます。

```sh
blood build memo_cli.main -o memo
./memo --help
```

保存先は、今いるフォルダーの `memos.json` です。`MEMO_FILE=~/memos.json ./memo list` のように変えられます。

## ここで見えること

- **引数の読み取りは型から作れる:** `enum Command` に `@derive(cli.Command)` を付けると、`--help` も使い方の間違いの案内も付いてきます。
- **できることが書いてある:** `package.blood` の `caps` にある環境変数、ファイル、画面だけを使えます。通信するコードは書いても止められます。
- **テストは本物のファイルに触れない:** `std.sys.MemFs` などに差しかえると、保存から画面の表示まで、メモリの中だけで試せます。
- **実行ファイルは1つで、約0.7MB:** Linuxで作ったときの大きさです。

## つまずいたこと

- テスト用の補助関数から `main` は呼べませんでした。呼べるのはテストの本体だけです。中身を `start` に分けると解決しました。
- メモの削除と編集はありません。番号を「今の件数 + 1」で付けているので、削除を足すなら番号の付け方から変える必要があります。
- 2つのターミナルから同時に足すと、片方のメモが消えることがあります。
