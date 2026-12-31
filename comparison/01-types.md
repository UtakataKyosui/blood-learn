# 1. 型

Bloodの`enum`はRustとほぼ同じです。違いが出るのは、範囲つきの型と整数の扱いです。

## 状態を種類で分ける

予約の状態を表し、表示用の文字列にします。

**TypeScript**

```ts
type Status =
  | { kind: "open" }
  | { kind: "held"; until: number }
  | { kind: "booked"; name: string };

function label(s: Status): string {
  switch (s.kind) {
    case "open": return "空き";
    case "held": return `仮押さえ(${s.until}まで)`;
    case "booked": return `予約済み: ${s.name}`;
    default: return s satisfies never; // 書いておくと、分岐の漏れが型エラーになる
  }
}
```

**Rust**

```rust
pub enum Status {
    Open,
    Held { until: u64 },
    Booked { name: String },
}

pub fn label(s: &Status) -> String {
    match s {
        Status::Open => "空き".to_string(),
        Status::Held { until } => format!("仮押さえ({until}まで)"),
        Status::Booked { name } => format!("予約済み: {name}"),
    }
}
```

**Blood**

```blood
pub enum Status {
    Open
    Held { until: u64 }
    Booked { name: str }
}

pub fn label(s: Status) -> str {
    match s {
        .Open => "空き"
        .Held(until) => "仮押さえ(${until}まで)"
        .Booked(name) => "予約済み: $name"
    }
}
```

- 型が分かる場所では`Status`を省いて`.Open`と書けます。
- フィールドが1つだけなら`.Held(30)`のように位置で書けます。2つ以上は`.Note { tag: "ok", score: 1 }`です。
- 分岐が漏れると`non_exhaustive_match`になります([`missing_arm.blood`](code/blood-refused/missing_arm.blood))。
- 引数の`s: Status`は借用です。Rustの`&Status`にあたり、`&`は書きません。

## 1〜8だけを許す型

TypeScriptとRustでは、型を隠して検査関数を入口にします。Bloodでは規則を型に書けます。

**TypeScript**

```ts
type Guests = number & { readonly [guestsBrand]: true };

function parseGuests(n: number): Guests | undefined {
  return Number.isInteger(n) && n >= 1 && n <= 8 ? (n as Guests) : undefined;
}
```

**Rust**

```rust
pub struct Guests(u64);

impl Guests {
    pub fn new(n: u64) -> Option<Self> {
        (1..=8).contains(&n).then_some(Self(n))
    }
```

**Blood**

```blood
pub type Guests = u64 where self >= 1 && self <= 8

pub fn parse_guests(n: u64) -> Option<Guests> { Guests.check(n) }
```

- `Guests.check(n)`は`Option`を返します。`Guests(n)`は範囲外だと実行時に止まります。
- `9`のような定数を渡すと、コンパイル時に断られます([`literal_range.blood`](code/blood-refused/literal_range.blood))。
- `Guests`のまま`g + 3`と計算できます。Rustのnewtypeのように中身を取り出す必要はありません。
- Bloodには`as`がないので、TypeScriptの`99 as Guests`のような書き方はできません。

## 整数と文字列

- `+ - *`のあふれは、開発用でもリリース用でも実行を止めます。折り返したいときは`@overflow(wrap)`か`wrapping_add`を使います。
- `x.to_u8()`は検査せずに下位ビットだけを残します。300は44になります。Rustの`as`と同じなので、先に範囲を確かめます。
- `null`と`undefined`はなく、`Option<T>`を使います。
- 値を書くときは`.Some(x)`か`Option.Some(x)`です。Rustのように`Some(x)`だけでは通りません。
- 文字列は`+`でつなげません。`"$name"`、`"${u.age}"`、`s.push(t)`を使います。`"$u.age"`は`u`のあとに`.age`という文字が続く意味になります。

動くコード: [Blood](code/blood/types.blood) / [TypeScript](code/typescript/types.ts) / [Rust](code/rust/src/types.rs)
