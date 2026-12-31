# 02 値、関数、くり返し

**ゴール:** 小さな関数を、自分で書いてテストできるようになる。

## 動かす

```sh
blood test
blood run
```

## 読む

[main.blood](main.blood) の順に見ていきます。

- **`let` は変えられる:** `total += i` のように、そのまま書きかえられます。`let mut` は書きません。
- **数には大きさがある:** `u64` は0以上の整数、`i64` は負も入る整数です。勝手に変換されないので、違う型を足すときは `x.to_u64()` と書きます。
- **`for i in 1..=n`:** `n` を含みます。`0..n` は含みません。
- **`if` は値になる:** `size_label` では、`if` 全体が戻り値です。条件に書けるのは `bool` だけです。
- **`[x * 2 for x in xs if x % 2 == 0]`:** 条件に合うものから、新しい `Vec`（伸び縮みするリスト）を作ります。
- **引数の `[u64]` は「借りた並び」:** `Vec` でも固定長の配列でも受け取れます。
- **文字列は `push` でつなぐ:** `+` はありません。
- **`"泡沫".len()` は6:** 文字数ではなくUTF-8のバイト数です。文字を数えるときは `chars()` を使います。

## 壊してみる

1. **`total` の行を `let mut total: u64 = 0` にして `blood check`:** `old_syntax` で止まり、`let` と書くように言われます。
2. **`out.push("- $item\n")` を `out = out + "- $item\n"` にして `blood check`:** `invalid_operator` で止まり、代わりの書き方が出ます。
3. **次をファイルの最後に足して `blood test`:** `u64` は負になれないので、実行中に `integer_overflow` で止まります。JavaScriptのように、おかしな値のまま進むことはありません。

```blood
priv fn minus(a: u64, b: u64) -> u64 { a - b }

test "0より小さくなる引き算" {
    assert minus(1, 2) == 0
}
```

`priv` は「このパッケージの中だけで使う」という印です。外に出すものには `pub` を付けます。

## 練習

[exercise.blood](exercise.blood) に3問あります。最大値、FizzBuzz、長い単語の取り出しです。

答えは [answers/02-basics.blood](../../answers/02-basics.blood) です。

## 記録とその先

- [学習記録](../../log/02-basics.md)
- 公式: `blood guide language`、`blood guide std`
- 次: [03 型と場合分け](../03-types/README.md)
