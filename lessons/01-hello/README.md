# 01 導入と最初のプログラム

**ゴール:** Bloodを入れて、プログラムとテストを1つずつ動かす。

## 入れる

必要なものは次のとおりです。

- **Mac:** Apple Silicon、macOS 15以上、Xcode Command Line Tools（`xcode-select --install`）
- **Linux:** glibc 2.27以上、Clang 16以上

教材と同じ v0.0.28 を入れます。中身を読んでから動かせるように、先にファイルへ保存します。

```sh
curl -fsSLO https://raw.githubusercontent.com/anomalyco/blood/v0.0.28/tools/install/install.sh
less install.sh
sh install.sh --version 0.0.28
export PATH="$HOME/.blood/bin:$PATH"
blood --version
```

`blood 0.0.28` で始まる行が出れば成功です。`export` の行は `~/.zshrc` などに書いておくと、次からも `blood` が使えます。Blood本体は `~/.blood`、作業用のキャッシュは `~/.cache/blood` に入ります。

> v0.0.28 のインストーラーと教材のコードは、Linux（x86-64）で動かして確かめました。Macでは確かめていません。

## 動かす

このフォルダー（`lessons/01-hello`）で実行します。

```sh
blood check
blood test
blood run
```

`blood run` で `hello, blood` と出ます。`blood test` は最後に、通った数と飛ばした数を1行で出します。

```text
ok listed=0 picked=1 executed=1 passed=1 failed=0 skipped=2 refused=0
```

もう一度 `blood test` をすると `executed=0` と `cached=1` になります。結果が変わるはずのないテストは、動かし直しません。

## 読む

[main.blood](main.blood) を開いてください。

- **`namespace hello`:** このファイルの名前の住所です。`import` はなく、別の場所のものは `std.sys.Stdio` のように住所を全部書きます。
- **最後の式が戻り値:** `greet` には `return` がありません。
- **`"hello, $name"`:** 文字列に値を入れます。長い式は `"${...}"` と書きます。
- **`needs { std.sys.Stdio }`:** 画面に書くことを、関数の型で宣言します。
- **`fails { std.sys.IoError }`:** 書き込みに失敗するかもしれない、という宣言です。`?` は、失敗を呼び出し元へ渡します。
- **`test "..."`:** テストはコードの隣に書けます。

`needs` は06、`fails` は04でくわしく見ます。今は「関数の型を見れば、外に触るか、失敗するかが分かる」とだけ覚えておけば十分です。

## 壊してみる

1つずつ試し、終わったら元に戻します。

1. **`main` から `needs { std.sys.Stdio }` を消して `blood check`:** `service_wiring` で止まります。画面に書く権限を宣言していないからです。
2. **`write_out(...)?` の `?` を消して `blood check`:** `unhandled_failure` で止まります。失敗を黙って捨てられません。
3. **テストの `"hello, blood"` を `"hello, Blood"` に変えて `blood test`:** 両方の値が並んで出ます。

```text
"hello, blood" != "hello, Blood"
```

エラーには `hint:` が付くことが多く、直し方がそのまま書いてあります。

## 練習

[exercise.blood](exercise.blood) に2問あります。`@skip(...)` の行を消すとテストが失敗するので、通るまで直します。

答えは [answers/01-hello.blood](../../answers/01-hello.blood) です。

## 自分でプロジェクトを作るとき

```sh
blood new myapp
cd myapp
blood test
```

`main.blood`、`package.blood`、`.gitignore` などができます。

## 記録とその先

- [学習記録](../../log/01-hello.md)
- 公式: [Get started](https://github.com/anomalyco/blood/blob/v0.0.28/README.md#get-started)、エディターの設定は [editors](https://github.com/anomalyco/blood/blob/v0.0.28/editors/README.md)
- 次: [02 値、関数、くり返し](../02-basics/README.md)
