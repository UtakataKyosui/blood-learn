# 05 所有権

**ゴール:** 値の持ち主を意識して、`mut`、`move`、`clone`、`view` を使い分ける。

ここが一番の山です。分からなくなったら、いつでも戻ってきてください。

## 考え方

Bloodにはガベージコレクターがありません。代わりに、値には持ち主が1人だけいて、持ち主がいなくなると片付けられます。片付けのタイミングをコンパイル時に決めるため、値の渡し方を書き分けます。

| 書き方 | 意味 | 呼び出し側 |
|---|---|---|
| `b: Basket` | 借りて読む | `count(basket)` |
| `mut b: Basket` | 借りて書きかえる | `add(mut basket, ...)` |
| `move b: Basket` | もらって使い切る | `checkout(move basket)` |

呼び出し側にも `mut` や `move` が出るので、読むだけで何が起こるか分かります。`basket.items.push(x)` のように点で呼ぶときは、`mut` を省きます。

## 動かす

```sh
blood test
blood run
```

## 読む

[main.blood](main.blood) は、買い物かごの話です。

- **`count`:** 読むだけなので、呼んだあとも `basket` を使えます。
- **`add`:** 呼び出し元の `basket` を直接変えます。借りた `item` を `Vec` にしまうには、自分の分が要るので `item.clone()` とします。
- **`checkout`:** `move` で受け取り、中身をばらして使います。呼んだあとの `basket` はもうありません。
- **`first_item` の `-> view str`:** コピーせず、かごの中の文字列を見せるだけです。
- **`clone()`:** 別の値を作ります。片方を変えても、もう片方は変わりません。
- **`u64` のような数:** 小さいので、渡すと自動でコピーされます。

コピーが起こる場所は `clone()` で見える、というのがBloodの方針です。ただし、`Vec.get` のように中で複製する関数もあります。

## 壊してみる

次をファイルの最後に足し、`blood check` で確かめます。1つ試すごとに消してください。

**渡したあとに使う:** `use_after_move` で止まります。どこで渡したかも出ます。

```blood
priv fn after_move() -> u64 {
    let b = Basket { owner: "a", items: [] }
    let _ = checkout(move b)
    count(b)
}
```

**見ている間に変える:** `live_view` で止まります。`first.to_owned()` を `add` より前に済ませておくと通ります。

```blood
priv fn while_viewing() -> str {
    let b = Basket { owner: "a", items: ["x"] }
    let first = first_item(b)
    add(mut b, "y")
    first.to_owned()
}
```

**なくなるものを見せる:** `view_escapes` で止まります。`b` は関数の終わりで片付けられるからです。

```blood
priv fn dangling() -> view str {
    let b = Basket { owner: "a", items: ["x"] }
    first_item(b)
}
```

**借りたものを渡してしまう:** `moved_read_param` で止まります。直し方は2つあります。引数を `move` にするか、`b.items.clone()` を返すかです。

```blood
priv fn take_items(b: Basket) -> Vec<str> { b.items }
```

最後に、`main` の `add(mut basket, "パン")` から `mut` を消してみてください。`convention_mismatch` で止まります。

## 迷ったときの順番

1. まず、何も付けずに借りる。
2. 書きかえるなら `mut`、もう使わないなら `move`。
3. どうしても2つ要るときだけ `clone()`。

## 練習

[exercise.blood](exercise.blood) に3問あります。かごを合わせる、取り除く、いちばん長い品名を `view` で返す、です。

答えは [answers/05-ownership.blood](../../answers/05-ownership.blood) です。

## 記録とその先

- [学習記録](../../log/05-ownership.md)
- 公式: `blood guide ownership`、エラーの一覧は [errors.md](https://github.com/anomalyco/blood/blob/v0.0.28/skills/blood/references/errors.md)
- 公式のREADMEは、所有権の検査にはまだ[既知の抜け](https://github.com/anomalyco/blood/blob/v0.0.28/.github/SECURITY.md#what-blood-does-and-doesnt-protect)があると書いています。
- 次: [06 `needs` と `provide`](../06-services/README.md)
