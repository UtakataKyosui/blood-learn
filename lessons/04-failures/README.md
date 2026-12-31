# 04 失敗の扱い

**ゴール:** 失敗を型に書き、`?`、`??`、`try` / `catch` を使い分ける。

## 動かす

```sh
blood test
blood run
```

## 読む

[main.blood](main.blood) は、文字列から年齢を読み取ります。

- **`fails { BadAge }`:** この関数が起こす失敗の型です。戻り値の `u64` とは分けて書きます。
- **`fail .TooYoung(age)`:** ここで関数を抜けて、失敗を返します。
- **`f()?`:** 失敗したら、そのまま呼び出し元へ渡します。渡す型は全部 `fails` に並べます。
- **`f() ?? 0`:** どんな失敗でも `0` にします。理由は捨てるので、捨ててよいときだけ使います。
- **`try { ... } catch { ... }`:** 失敗の種類ごとに答えを変えます。漏れがあれば `blood check` が止めます。
- **`try f()`:** `catch` を付けないと、`.Ok(値)` か `.Err(失敗)` という値になります。`Result` としてテストで比べるときに便利です。
- **`std.Malformed { at }` の `at`:** 何文字目かではなく、何バイト目かです。

`test` の中では `fails` を書かなくても `?` を使えます。失敗すれば、そのテストが失敗します。

## 壊してみる

1. **`parse_age` の `fails` を `{ BadAge }` だけにして `blood check`:** `unhandled_failure` で止まり、足りない型の名前が出ます。
2. **`explain` の `std.Overflow {} => ...` の行を消して `blood check`:** `non_exhaustive_match` で止まります。
3. **`check_age(n)?` の `?` を消して `blood check`:** 失敗するかもしれない関数を、何も付けずには呼べません。

TypeScriptの `throw` と違い、どんな失敗が来るかを関数の型だけで読み取れます。

## 練習

[exercise.blood](exercise.blood) に3問あります。空のリストの平均、失敗を渡す足し算、利用者向けのメッセージです。

`blood lint` を動かすと、解く前は「`Empty` が一度も使われていない」という助言が出ます。解くと消えます。

答えは [answers/04-failures.blood](../../answers/04-failures.blood) です。

## 記録とその先

- [学習記録](../../log/04-failures.md)
- 公式: `blood guide effects`
- 次: [05 所有権](../05-ownership/README.md)
