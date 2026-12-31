# 5. 並行処理

Bloodには`async`も`await`もありません。並べて走らせる関数は`needs { std.tasks.Tasks }`を持ち、あとは普通の関数と同じ書き方です。始めたタスクは、囲んだブロックを出るまでに必ず終わるか、取り消されます。

## 2つを並べて待つ

**TypeScript**

```ts
const [seats, menu] = await Promise.all([fetchName("席", 40), fetchName("メニュー", 20)]);
```

**Rust(標準ライブラリのスレッド)**

```rust
    thread::scope(|s| {
        let seats = s.spawn(|| fetch("席", 40, &cancel, &finished));
        let menu = s.spawn(|| fetch("メニュー", 20, &cancel, &finished));
```

**Blood**

```blood
/// 2つを並べて待つ。片方が失敗すると、もう片方は取り消される。
pub fn both() -> str needs { std.tasks.Tasks } fails { std.tasks.Cancelled } {
    let (seats, menu) = all { fetch("席", 40)?, fetch("メニュー", 20)? }
    "$seats+$menu"
}
```

`Promise.all`も片方の失敗をすぐ伝えますが、もう片方は走り続けます。

## 速いほうを使う

違いがいちばん出るところです。

**TypeScript**

```ts
// Promise.race は結果を選ぶだけ。負けた側は走り続ける。
finished = 0;
eq(await Promise.race([fetchName("東京", 80), fetchName("大阪", 10)]), "大阪");
eq(finished, 1);
await sleep(150);
eq(finished, 2);
```

止めるには`AbortSignal`を末端の関数まで渡し、`Promise.allSettled`で片付けを待つ必要があります。書いた例は[`concurrency.ts`](code/typescript/concurrency.ts)の`race`です。

**Blood**

```blood
/// 先に終わったほうを使う。遅いほうは取り消され、止まるまで待つ。
pub fn fastest() -> str needs { std.tasks.Tasks } fails { std.tasks.Cancelled } {
    race { fetch("東京", 2000)?, fetch("大阪", 10)? }
}
```

取り消しの合図を渡す引数はありません。最後まで走ったのが1つだけであることと、2秒待たずに戻ることを、本物のスレッドでも確かめました。

**Rust**

標準ライブラリの`thread::scope`は全員の終了を待ちますが、取り消しはありません。[`concurrency.rs`](code/rust/src/concurrency.rs)では合図を自作しました。実務ではTokioを使うことが多く、`tokio::select!`は負けた枝のFutureを破棄して取り消します。ただし`tokio::spawn`したタスクは、ハンドルを捨てても止まりません。まとめて止めるには`JoinSet`を使います。Tokioの部分は公式ドキュメントで確かめたもので、コードは動かしていません。

## 時間制限

**TypeScript**

```ts
  limited = await fetchName("遅い", 2000, AbortSignal.timeout(30));
```

**Blood**

```blood
    try {
        with_timeout(std.time.millis(30)) { fetch("遅い", 2000)? }
    } catch {
        std.tasks.Timeout => "時間切れ"
        std.tasks.Cancelled => "取り消し"
    }
```

時間切れも普通の失敗なので、`catch`か`fails`で扱わないとコンパイルできません。

## 違いと注意

- **書き込みの共有はコンパイル時に断られる。** 2つのタスクから同じ変数に足すと`worker_violation`です([`fork_mut.blood`](code/blood-refused/fork_mut.blood))。結果を返して外で足すか、`std.sync.Atomic`や`std.sync.Mutex`を使います。
- **取り消しは協調的。** `sleep`やチャネルの待ちは起こされますが、`Semaphore.acquire`のように起こされない待ちもあります。CPUを使い続けるループは、自分で`CancelToken`を見ます。
- **テストの時間を仮想にできる。** `std.tasks.Tasks.Deterministic`では、`sleep(2000)`を実際には待たずに順序だけを確かめます。`blood test`が適した実行方法を選びます。`--engine native`で強制すると、このテストは断られます。
- **本物のスレッドは`std.tasks.PoolTasks`。** `main`かテストで`provide`します。
- **WebAssemblyでは1スレッド。** `PoolTasks`でもタスクは順番に走ります。後のタスクからの受信を待つと戻ってきません。ブラウザ向けに書くときは要注意です。

動くコード: [Blood](code/blood/concurrency.blood) / [TypeScript](code/typescript/concurrency.ts) / [Rust](code/rust/src/concurrency.rs)
