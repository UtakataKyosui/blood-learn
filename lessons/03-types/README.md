# 03 型と場合分け

**ゴール:** `struct` と `enum` でデータの形を決め、`match` で漏れなく扱う。

## 動かす

```sh
blood test
blood run
```

## 読む

[main.blood](main.blood) は、小さな注文の話です。

- **`struct Line`:** `qty: u64 = 1` のように既定値を付けると、作るときに省けます。
- **`Line { qty: 3, ..one }`:** 残りの項目を `one` からもらいます。
- **`fn Line.total(l: Line)`:** 型の名前に続けて定義すると、`line.total()` と呼べます。
- **`enum Status`:** 「どれか1つ」を表します。`Paid` だけが時刻を持つように、場合ごとに違うデータを持てます。
- **`.Open` の先頭の点:** 型が分かっている場所では、`Status.Open` を短く書けます。
- **`match`:** 全部の場合を書く必要があります。
- **`Option<Line>`:** 「あるかもしれない」値です。`.Some(値)` か `.None` のどちらかで、`null` はありません。
- **`x is .Some(line)`:** 中身があるときだけ取り出します。ないときの値を決めるだけなら `x ?? 0` とも書けます。
- **`@derive(Eq, Show)`:** `==` で比べる機能と、`"$s"` で表示する機能を自動で付けます。

## 壊してみる

1. **`describe` から `.Open => ...` の行を消して `blood check`:** `non_exhaustive_match` で止まり、足りないのが `Open` だと教えてくれます。
2. **`main` の `price: 120, ` を消して `blood check`:** `missing_struct_field` で止まります。
3. **次を最後に足して `blood check`:** `Option` のままでは中身に触れません。`unknown_field` で止まります。

```blood
priv fn first_price(lines: [Line]) -> u64 { find_line(lines, "pen").price }
```

`Status` に新しい場合（たとえば `Shipped`）を足すと、直すべき `match` を `blood check` が全部教えてくれます。これも試してみてください。

## 練習

[exercise.blood](exercise.blood) に3問あります。図形の面積、`Option` を返す関数、ないときの代わりの値です。

答えは [answers/03-types.blood](../../answers/03-types.blood) です。

## 記録とその先

- [学習記録](../../log/03-types.md)
- 公式: `blood guide language` の Pattern matching
- 次: [04 失敗の扱い](../04-failures/README.md)
