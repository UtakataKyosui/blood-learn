# 06 `needs` と `provide`

**ゴール:** 時計や通知のような「外の世界」を型に出し、差しかえられるようにする。

## 考え方

登場するのは4つです。

- **`service`:** できることの一覧。中身はありません。
- **`layer`:** `service` の中身。本番用、テスト用など、いくつ作ってもかまいません。
- **`needs { S }`:** 「この関数は `S` を使う」という宣言。
- **`provide { L } { ... }`:** このブロックの中では `L` を使う、という指定。

時計を直接呼ぶ関数だけでなく、その関数を呼ぶ関数にも `needs` が要ります。引数で渡して回る必要はありません。`needs` を見れば、何に触る関数かが分かります。

## 動かす

```sh
blood test
blood run
```

`blood run` では `有効` と出ます。

## 読む

[main.blood](main.blood) は、30分でログインが切れる仕組みです。

- **`start` と `is_expired`:** 標準の `std.sys.Clock` を使います。
- **`service Notifier`:** 自分で作ったサービスです。
- **`Notifier.Console` と `Notifier.Broken`:** 画面に出すものと、必ず失敗するものです。
- **`warn_if_expired`:** `needs { Notifier, std.sys.Clock }` と書くだけで、どちらの `layer` が来るかは知りません。
- **`main`:** `provide { Notifier.Console }` で本番の中身を選びます。

`main` は `Clock` や `Stdio` を `needs` に書くだけで、本物をもらえます。これらのサービスには既定の `layer` があるからです。

次に [main_tests.blood](main_tests.blood) を開きます。

- **`std.sys.Clock.Test`:** 0から始まり、`advance` した分だけ進む時計です。30分待たずに、30分後を試せます。
- **`std.sys.Stdio.Capture`:** 画面に出したものを、あとで読み取れます。
- **`Notifier.Broken`:** 通知が失敗したときの動きを確かめます。

モック用のライブラリは使っていません。

## 壊してみる

1. **`start` の `needs { std.sys.Clock }` を消して `blood check`:** `service_wiring` で止まります。
2. **`main` の `provide { Notifier.Console } {` を `{` だけにして `blood check`:** `Notifier` の中身が決まっていない、と言われます。
3. **3つ目のテストの `provide` から `std.sys.Clock.Test` を消して `blood check`:** テストには本物の時計が勝手に入りません。

## 練習

[exercise.blood](exercise.blood) に3問あります。時刻の更新、残り時間の計算、自分の `layer` です。

答えは [answers/06-services.blood](../../answers/06-services.blood) です。

## 記録とその先

- [学習記録](../../log/06-services.md)
- 公式: `blood guide effects`、時計の中身は `blood show --docs std.sys.Clock`
- 次: [07 テスト](../07-testing/README.md)
