# BloodをTypeScript・Rustと比べる

TypeScriptかRustを知っている人が、Bloodのどこで考え方を変えるかをまとめたノートです。同じ処理を3つの言語で書き、並べています。

対象はAnomalyの[Blood](https://github.com/anomalyco/blood) v0.0.28です。プレアルファ版で、1.0までは互換性が保証されません。版を上げたら`code/run-all.sh`で確かめ直してください。

## 先に知っておきたい5つの違い

1. **失敗と依存が関数の型に出る。** `fails { E }`と`needs { S }`を戻り値の後ろに書きます。TypeScriptの例外や`Date.now()`のように、本体を読むまで分からないものが減ります。
2. **所有権はRustに近いが、ライフタイムを書かない。** 借用の関係はコンパイラが関数の本体から求めます。その代わり、シグネチャが同じでも本体を直すと呼び出し側が断られることがあります。
3. **`let`は書き換えられる。しかも要素を受けた変数への代入は元に届かない。** `let r = rows[0]`のあと`r.guests = 5`としても`rows`は変わりません。TypeScriptとは結果が逆です。
4. **並行処理は、負けた側を取り消して止まるまで待つ。** `Promise.race`は負けた側を走らせたままにします。
5. **まだない機能がある。** 値を捕まえたクロージャは保存できず、`dyn`もありません。コールバックを持ち回る設計は、書く前に見直しが要ります。

## 早見表

| 項目 | TypeScript | Rust | Blood |
|---|---|---|---|
| 値の種類分け | 判別可能なユニオン | `enum` | `enum` |
| 分岐の漏れ | `never`の検査を書けば型エラー | コンパイルエラー | コンパイルエラー |
| 範囲つきの数 | ブランド型と検査関数 | newtypeと検査関数 | `type T = u64 where ...` |
| 整数のあふれ | `number`は精度が落ちる | 標準の設定ではデバッグでパニック、リリースで折り返し | どちらのビルドでも止まる |
| 失敗 | 例外。型に出ない | `Result<T, E>` | `fails { E1, E2 }` |
| 失敗の種類をまとめる | 自分でユニオンを作る | `enum`と`From` | 並べるだけ |
| メモリの管理 | GC | 所有権とライフタイム | 所有権。ライフタイムの記法なし |
| 書き換える引数 | 印なし | `&mut` | `mut`(宣言と呼び出しの両方) |
| 依存の差し替え | 引数やモック | トレイトと引数 | `needs`と`provide` |
| 非同期 | `async` / `await` | `async` / `await`、スレッド | 専用の記法なし。`needs { std.tasks.Tasks }` |
| `race`で負けた側 | 走り続ける | 書き方による | 取り消して、止まるまで待つ |

## ノート

1. [型](01-types.md)
2. [エラー処理](02-errors.md)
3. [所有権](03-ownership.md)
4. [依存の差し替え(`needs` / `provide`)](04-services.md)
5. [並行処理](05-concurrency.md)

4はTypeScriptにもRustにも同じ仕組みがなく、標準ライブラリを使うとすぐ出会うので、独立した項目にしました。

## コードの動かし方

```sh
./code/run-all.sh
```

- `code/blood`、`code/typescript`、`code/rust`は動く例です。
- `code/blood-refused`、`code/rust-refused`は、コンパイラに断られることを確かめる例です。1行目に期待する診断を書いています。

2026-12-31に、Linux x86-64上のBlood 0.0.28、Node.js 22.24.0、TypeScript 6.0.3、Rust 1.100.1ですべて通ることを確かめました。追加のライブラリは使っていません。

## 出典

v0.0.28時点の公式資料です。

- [言語](https://github.com/anomalyco/blood/blob/v0.0.28/docs/guide/language.md)
- [所有権](https://github.com/anomalyco/blood/blob/v0.0.28/docs/guide/ownership.md)と[所有権の規則](https://github.com/anomalyco/blood/blob/v0.0.28/docs/features/ownership-spec.md)
- [サービスとエラー](https://github.com/anomalyco/blood/blob/v0.0.28/docs/guide/effects.md)
- [並行処理](https://github.com/anomalyco/blood/blob/v0.0.28/docs/guide/concurrency.md)
- [つまずきやすい点と未実装の機能](https://github.com/anomalyco/blood/blob/v0.0.28/docs/guide/traps.md)
- [セキュリティと既知の穴](https://github.com/anomalyco/blood/blob/v0.0.28/.github/SECURITY.md)
