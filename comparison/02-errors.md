# 2. エラー処理

Bloodの失敗は、TypeScriptの例外のように書けて、Rustの`Result`のように型に出ます。

題材は、文字列を人数として読み、1〜8名に収まるかを確かめる処理です。失敗は「数字ではない」と「範囲外」の2種類あります。

## 2種類の失敗をまとめて返す

**TypeScript**

```ts
// 何を投げるかは型に出ない。
function parseNumber(text: string): number {
  if (!/^\d+$/.test(text)) throw new BadNumber(text);
  return Number(text);
}
function checkRange(n: number): number {
  if (n < 1 || n > 8) throw new OutOfRange(n);
  return n;
}
const guests = (text: string): number => checkRange(parseNumber(text));
```

**Rust**

```rust
pub enum GuestsError {
    BadNumber(BadNumber),
    OutOfRange(OutOfRange),
}

impl From<BadNumber> for GuestsError {
    fn from(e: BadNumber) -> Self {
        Self::BadNumber(e)
    }
}
```

```rust
pub fn guests(text: &str) -> Result<u64, GuestsError> {
    let n = parse_number(text)?;
    Ok(check_range(n)?)
}
```

`OutOfRange`にも同じ`From`が要ります。`thiserror`のようなクレートで短くするのが普通です。

**Blood**

```blood
/// 失敗の種類は集合として並べる。包み直す型も変換も要らない。
pub fn guests(text: str) -> u64 fails { BadNumber, OutOfRange } {
    let n = parse_number(text)?
    check_range(n)?
}
```

- 戻り値の型は`u64`のままで、`Ok(...)`で包みません。
- 失敗させるときは`fail OutOfRange { n }`と書きます。
- `?`の意味はRustとほぼ同じです。書かずに放っておくことはできません。
- `fails`に書き忘れると`unhandled_failure`になり、足すべき内容が表示されます([`undeclared_failure.blood`](code/blood-refused/undeclared_failure.blood))。

## 受け取る側

**TypeScript**

```ts
function message(input: string): string {
  try {
    return `${guests(input)}名`;
  } catch (e) { // e は unknown
    if (e instanceof BadNumber) return `数字ではありません: ${e.text}`;
    if (e instanceof OutOfRange) return `1〜8名で入力してください: ${e.n}`;
    throw e;
  }
}
```

**Rust**

```rust
pub fn message(input: &str) -> String {
    match guests(input) {
        Ok(n) => format!("{n}名"),
        Err(GuestsError::BadNumber(BadNumber { text })) => format!("数字ではありません: {text}"),
        Err(GuestsError::OutOfRange(OutOfRange { n })) => format!("1〜8名で入力してください: {n}"),
    }
}
```

**Blood**

```blood
pub fn message(input: str) -> str {
    try {
        let n = guests(input)?
        "${n}名"
    } catch {
        BadNumber { text } => "数字ではありません: $text"
        OutOfRange { n } => "1〜8名で入力してください: $n"
    }
}
```

- 見た目はTypeScriptの`try` / `catch`ですが、`catch`の漏れはコンパイルエラーです([`missing_catch.blood`](code/blood-refused/missing_catch.blood))。
- 残りをそのまま上へ渡すなら、最後に`_ => ?`と書きます。

## つまずきやすい点

- **`??`の意味が広い。** TypeScriptの`??`は`null`と`undefined`だけを見ます。Bloodの`guests(text) ?? 2`は、`.None`だけでなくどの失敗も`2`にします。原因を区別したいなら`catch`を使います。
- **`Result`も使える。** `try check_range(9)`のように`catch`を付けないと、`Result<u64, OutOfRange>`になります。
- **止まる失敗は別にある。** 配列の範囲外、整数のあふれ、`assert`の失敗は「トラップ」で、`catch`できません。`defer`も走りません。Rustのパニックに近いものです。範囲外かもしれないときは`v[i]`ではなく`v.get_view(i)`を使います。

動くコード: [Blood](code/blood/errors.blood) / [TypeScript](code/typescript/errors.ts) / [Rust](code/rust/src/errors.rs)
