# 4. 依存の差し替え(`needs` / `provide`)

Bloodでは、時計、ファイル、ネットワークなど外の世界に触る関数は、使うものを`needs`に書きます。差し替えは`provide`で行い、引数は増えません。

題材は、仮押さえの期限が切れていなければ催促のメールを送る処理です。

## 書き比べ

**TypeScript**

```ts
const expired = (untilMs: number, clock: Clock): boolean => clock.now() >= untilMs;

// 依存は引数で渡す。途中の関数も、値を受け取って次へ渡す。
function remind(to: string, untilMs: number, deps: { clock: Clock; mailer: Mailer }): string {
  if (expired(untilMs, deps.clock)) return "期限切れ";
  return deps.mailer.send(to, "まもなく期限です") ? "送信" : "失敗";
}
```

**Rust**

```rust
pub fn expired(until_ns: u64, clock: &impl Clock) -> bool {
    clock.now() >= until_ns
}

/// 依存は引数で渡す。途中の関数も、値を受け取って次へ渡す。
pub fn remind(to: &str, until_ns: u64, clock: &impl Clock, mailer: &impl Mailer) -> &'static str {
    if expired(until_ns, clock) {
        return "期限切れ";
    }
    if mailer.send(to, "まもなく期限です") { "送信" } else { "失敗" }
}
```

**Blood**

```blood
/// 仮押さえが切れているか。時計を使うことが型に出る。
pub fn expired(until_ns: u64) -> bool needs { std.sys.Clock } {
    std.sys.Clock.now() >= until_ns
}
```

```blood
/// 呼び出し先が要るサービスは、呼び出し元にも並ぶ。
pub fn remind(to: str, until_ns: u64) -> str needs { std.sys.Clock, Mailer } {
    if expired(until_ns) { return "期限切れ" }
    if Mailer.send(to, "まもなく期限です") { "送信" } else { "失敗" }
}
```

自分のサービスは`service`で形を決め、`layer`で中身を書きます。TypeScriptの`interface`とその実装、Rustの`trait`と`impl`の関係に近いものです。

```blood
pub service Mailer {
    fn send(to: str, body: str) -> bool;
}

pub layer Mailer.Down: Mailer {
    fn send(to: str, body: str) -> bool { false }
}
```

## テスト

```blood
test "時計を進めて期限切れを確かめる" {
    provide { std.sys.Clock.Test, Mailer.Accept } {
        assert remind("aoi@example.com", 1_000_000_000) == "送信"
        std.sys.Clock.Test.advance(std.time.seconds(2))
        assert remind("aoi@example.com", 1_000_000_000) == "期限切れ"
    }
}
```

TypeScriptの偽タイマーやモジュールのモックにあたることを、言語の機能だけで書けます。テストごとに`provide`の範囲が閉じるので、戻し忘れがありません。

## 違い

- **隠れた依存は断られる。** TypeScriptでは`Date.now()`を直接呼んでも型に出ません。Bloodで`needs`を書かずに時計を読むと`service_wiring`です([`missing_needs.blood`](code/blood-refused/missing_needs.blood))。
- **依存は呼び出し元へ伝わる。** 深いところの関数がファイルを読み始めると、途中の関数の`needs`にも足すことになります。`async`が呼び出し元へ広がるのに似ています。
- **どの実装を呼ぶかはコンパイル時に決まる。** 使う側の感覚はVueの`provide` / `inject`に近いものの、用意し忘れは実行前に分かります。
- **`main`では標準のものが入る。** `needs { std.sys.Stdio }`と書いた`main`には、本物の標準入出力が渡ります。テストでは自分で`provide`します。

動くコード: [Blood](code/blood/services.blood) / [TypeScript](code/typescript/services.ts) / [Rust](code/rust/src/services.rs)
