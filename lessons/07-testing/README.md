# 07 テスト

**ゴール:** ファイルを使うプログラムをテストし、でたらめな入力で間違いを見つける。

## 動かす

このレッスンは、学習メモをためる小さな道具です。

```sh
blood run -- "所有権を読んだ"
blood run -- "needsを試した"
blood run
blood test
```

`blood run` は、このフォルダーに `notes.txt` を作ります。`blood test` は作りません。テストではメモリの中のファイルを使うからです。

## 読む

[main_tests.blood](main_tests.blood) を中心に見ます。ファイル名を `_tests.blood` で終えると、テスト用のファイルになります。

- **`std.sys.MemFs`:** メモリの中だけのファイルです。`provide` のたびに空から始まります。
- **`main()` のテスト:** 引数、ファイル、画面を差しかえれば、プログラム全体もそのまま呼べます。
- **`(seed: u64, mut random: std.Tape)`:** この引数を付けると、入力を変えて8回動きます。`random.pick(100)` は0から99のどれかです。

最後のテストには、具体的な答えが書いてありません。代わりに「行数 × 幅は、全体のバイト数以上」のような、いつでも成り立つことを書いています。

`lines_needed` の `requires width > 0` は、呼ぶ側が守る約束です。破ると実行中に止まります。

## よく使う指定

```sh
blood test -k 足した            # 名前に「足した」を含むテストだけ
blood test --list               # 動かさずに一覧を見る
blood test --failed             # 前に失敗したものだけ
blood test --seeds 200 -k どんな # 入力を200通りに増やす
```

`blood test` は、テストが使うコードだけを調べます。テストから呼ばれない `main` の型エラーは見逃すことがあるので、最後に `blood check` も動かします。

## 壊してみる

[exercise.blood](exercise.blood) の練習2を使います。`page_count` には間違いがあります。`@skip` を消し、コードは直さずに動かしてください。

```sh
blood test -k 練習2
```

535件という入力で失敗し、Bloodがそれを最小の1件まで縮めてくれます。

```text
fail cases=1 seed=0: assertion_failed: 0 < 1
original: ..._0_535
shrink: 14/192 probes
reduced: ..._0_1
rerun: blood test --replay '...' --engine vm
```

`rerun:` の行を貼り付けると、同じ失敗をいつでも再現できます。

## 練習

3問あります。メモの削除、ページ数の間違い直し、逆順です。最後の1つは、テストのほうを自分で書きます。

答えは [answers/07-testing.blood](../../answers/07-testing.blood) です。

## 記録とその先

- [学習記録](../../log/07-testing.md)
- 公式: `blood guide testing`

ここまでで入門は終わりです。続きは次の順がおすすめです。

1. **並行処理:** `blood guide concurrency`
2. **公式の小さな例:** [skills/blood/examples](https://github.com/anomalyco/blood/tree/v0.0.28/skills/blood/examples) の `top3.blood` と `cli/main.blood`
3. **ライブラリを足す:** `blood guide packages`
