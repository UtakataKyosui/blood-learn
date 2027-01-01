# blood-learn

プログラミング言語 [Blood](https://github.com/anomalyco/blood) を、手を動かして学ぶための教材と学習記録です。

教材は **Blood v0.0.28** に固定しています。Bloodはまだプレアルファ版で、1.0までは互換性が保証されません。新しい版では書き方が変わることがあります。

## 進め方

1. `lessons/` の番号順に、README を読みながらコードを動かします。
2. 「壊してみる」で、わざとエラーを出します。結果を予想してから試すと、頭に残りやすくなります。
3. `exercise.blood` の練習を解きます。テストの上の `@skip(...)` を消すと、そのテストが動き始めます。
4. 試したことと気づいたことを `log/` に書いて、コミットします。

答えは `answers/` にあります。全部の答えが v0.0.28 でテストに通ることを確かめています。

## レッスン

- [ ] [01 導入と最初のプログラム](lessons/01-hello/README.md)（[記録](log/01-hello.md)）
- [ ] [02 値、関数、くり返し](lessons/02-basics/README.md)（[記録](log/02-basics.md)）
- [ ] [03 型と場合分け](lessons/03-types/README.md)（[記録](log/03-types.md)）
- [ ] [04 失敗の扱い](lessons/04-failures/README.md)（[記録](log/04-failures.md)）
- [ ] [05 所有権](lessons/05-ownership/README.md)（[記録](log/05-ownership.md)）
- [ ] [06 `needs` と `provide`](lessons/06-services/README.md)（[記録](log/06-services.md)）
- [ ] [07 テスト](lessons/07-testing/README.md)（[記録](log/07-testing.md)）

TypeScript・Rustとの違いは [comparison/](comparison/) にまとめています。

Bloodで書いたミニゲーム [さんそ便](samples/minigame/README.md) は、Wasmにしてブラウザーで遊べます。

Bloodで作られたソフトの一覧は [ecosystem/](ecosystem/) にあります。

## フォルダー

| 場所 | 中身 |
|---|---|
| `lessons/` | レッスン。1つずつ独立したBloodのパッケージです |
| `answers/` | 練習の答え。レッスンの `exercise.blood` と置きかえても動きます |
| `log/` | 学習記録 |
| `comparison/` | TypeScript・Rustとの比較 |
| `samples/memo/` | 作るものの種類ごとの比較。[メモ帳のCLIとWeb部品](samples/memo/README.md) |
| `samples/memo-*/` | メモ帳を[デスクトップ](samples/memo-desktop/README.md)、[Webアプリ](samples/memo-webapp/README.md)、[モバイル](samples/memo-mobile/README.md)、[Cloudflareに置ける静的ページ](samples/memo-cloudflare/README.md)で作った例（Blood v0.0.30） |
| `ecosystem/` | Bloodで作られたソフトの一覧 |
| `.claude/skills/blood/` | Claude Code用の公式Skill |

## よく使うコマンド

レッスンのフォルダーの中で動かします。

```sh
blood check   # 型、所有権、失敗、needsを全部調べる
blood test    # テストを動かす
blood run     # プログラムを動かす
blood lint    # 書き方の助言を出す
blood guide   # 手元で読める公式の早見表
```

全部のレッスンをまとめて確かめるときは、リポジトリの一番上で次を実行します。

```sh
for d in lessons/*/; do (cd "$d" && blood check && blood test); done
```

## Claude Codeと使う

Bloodの公式Skillを `.claude/skills/blood/` に入れてあります。このフォルダーでClaude Codeを開くと、`.blood` のファイルを扱うときに自動で読まれます。`/blood` と打って呼び出すこともできます。

版は教材と同じ v0.0.28 です。出どころと上げ方は [SOURCE.md](.claude/skills/blood/SOURCE.md) にあります。

## 新しい版に上げるとき

各レッスンの `package.blood` に `toolchain: "0.0.28"` と書いてあります。別の版が入っていても、Bloodはこの版を使おうとし、手元になければダウンロードしてよいか聞きます。

上げる手順は `blood guide upgrading` にあります。上げたら、上のコマンドで全部のレッスンを確かめてください。Skillも同じ版にそろえます。
