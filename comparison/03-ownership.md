# 3. 所有権

基本の規則はRustと同じです。値の持ち主は1つで、書き手が1人か、読み手が何人かのどちらかです。違うのは、ライフタイムを書かないことと、検査の細かさです。

## 引数の渡し方

| すること | TypeScript | Rust | Blood |
|---|---|---|---|
| 読む | `f(b)` | `f(&b)` | `f(b)` |
| 書き換える | `f(b)` | `f(&mut b)` | `f(mut b)` |
| 渡しきる | なし | `f(b)` | `f(move b)` |
| 複製する | `structuredClone(b)`など | `b.clone()` | `b.clone()` |

Rustでは何も付けないと所有権が移り、Bloodでは借用になります。Rustに慣れた人ほど読み違えやすいところです。

```blood
pub fn add_guest(mut b: Booking) { b.guests += 1 }

pub fn archive(move b: Booking) -> str { b.name }
```

渡しきった値を使うと`use_after_move`です([`use_after_move.blood`](code/blood-refused/use_after_move.blood))。

## 借用を返す

長いほうの文字列を、コピーせずに返します。TypeScriptではGCが面倒を見るので、この問題自体がありません。

**Rust**

```rust
/// 戻り値がどちらの引数を借りるかを 'a で書く。
pub fn longer<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}
```

**Blood**

```blood
/// 長いほうを借りたまま返す。ライフタイムは書かない。
pub fn longer(a: view str, b: view str) -> view str {
    if a.len() >= b.len() { a } else { b }
}
```

Rustで`'a`を消すと`E0106`になります。Bloodは本体を読んで「結果は`a`か`b`を指す」と求め、呼び出し側をその結果で検査します。

## Rustが断り、Bloodが通す例

### 触らないフィールドの借用

```blood
/// add_guest は guests しか変えないので、name を借りたまま呼べる。
pub fn name_len_after_add(mut b: Booking) -> u64 {
    let name = b.name
    add_guest(mut b)
    name.len()
}
```

Rustで同じ順に書くと`E0502`です([`field_borrow_across_call.rs`](code/rust-refused/field_borrow_across_call.rs))。`add_guest(&mut b)`が`b`全体を借りるとみなされます。

### 片方の分岐だけで借用を返す

```blood
/// 片方の分岐で借用を返し、もう片方で書き換える。
pub fn Names.first_or_add(mut n: Names) -> view str {
    if n.vals.get_view(0) is .Some(v) { return v }
    n.vals.push("none")
    n.vals[0]
}
```

これもRustでは`E0502`です([`conditional_return.rs`](code/rust-refused/conditional_return.rs))。

## その代わりに起きること

`add_guest`と`rename`のシグネチャは、どちらも`(mut b: Booking)`です。ところが`rename`は`name`を書き換えるので、同じ呼び方が`live_view`で断られます。

```blood
/// 型は ownership.blood の add_guest と同じ。本体が name を変える。
pub fn rename(mut b: Booking) { b.name = "x" }

pub fn run(mut b: Booking) -> u64 {
    let name = b.name
    rename(mut b)
    name.len()
}
```

つまり、関数の本体を直しただけで、離れた呼び出し側が通らなくなることがあります。Rustではシグネチャが約束なので、こうなりません。公開する関数では`-> view str from { a, b }`と書いて、借りる元の上限を示せます。

## つまずきやすい点

### 要素を受けた変数への代入は、元に届かない

```blood
    let rows: Vec<Booking> = [Booking { name: "Aoi", guests: 2 }]
    let r = rows[0]
    r.guests = 5
    assert r.guests == 5
    assert rows[0].guests == 2
```

TypeScriptで同じように書くと、`rows[0].guests`は5になります。Rustでは`&mut rows[0]`と書いて元を変えます。Bloodでは手元の値だけが変わり、エラーも出ません。元を変えるときは`rows[0].guests = 7`と直接書くか、`for x in mut rows`を使います。

### 捕まえるクロージャは保存できない

「上限を覚えた関数」を返す書き方は、TypeScriptでもRustでも普通ですが、Bloodではまだ断られます([`stored_closure.blood`](code/blood-refused/stored_closure.blood))。`v.filter { n => n <= max }`のように、その場で渡すのは問題ありません。コールバックを溜めておく設計は、データとして持って`match`する形に置き換えます。

### 検査はまだ完全ではない

公式の[SECURITY.md](https://github.com/anomalyco/blood/blob/v0.0.28/.github/SECURITY.md)は、所有権の検査がプレアルファで、安全でないプログラムを一部受け入れてしまうと明記しています。「コンパイルが通ったからメモリ安全」とは、まだRustほどには言えません。本番では使わないよう、READMEにも書かれています。

動くコード: [Blood](code/blood/ownership.blood) / [TypeScript](code/typescript/ownership.ts) / [Rust](code/rust/src/ownership.rs)
