# メモ帳（モバイル版）

[blood-native](https://github.com/erkamyaman/blood-native) で、メモの一覧画面だけを作りました。iPhoneやAndroidの本物の部品で描かれます。blood-nativeは個人が作っているもので、Bloodの公式ではありません。メモの扱いは [`samples/memo/core`](../memo/core/memo.blood) の `memo` パッケージに任せています。

Blood **v0.0.30** と、blood-nativeのコミット `a646914` に固定しています。blood-nativeは2026年12月24日に始まったばかりの初期のアルファ版です。

| ファイル | 中身 |
|---|---|
| `src/main.blood` | 画面。見本のメモを5件並べる |
| `src/main_tests.blood` | スマホなしで画面を確かめるテスト |
| `setup.sh` | blood-nativeを取ってきて、使えるようにする |
| `app.json` など | Expoの設定 |

## Macで動かす

Node.js（22.18以降の22系か、24.3以上）と、`brew install llvm lld` が必要です。このフォルダーで実行します。`setup.sh` はインターネットからblood-nativeとExpoの部品を取ってきます。

```sh
./setup.sh
npm test
npm run web       # ブラウザーの中のスマホの絵で見る
npx expo start    # iPhoneやAndroidで見る
```

実機で見るには、スマホにExpo Goを入れ、Macと同じWi-Fiにつないで、出てきたQRコードを読み取ります。Apple Developer Programへの登録は要りません。

起動したら `src/main.blood` の見本のメモを書きかえて保存し、画面がどう変わるか見てください。

## ここで見えること

- **デスクトップ版やWeb版と同じ形:** `State`、`Msg`、`on`、`draw` の4つで書きます。違うのは、`native.View` に描くことと、ノッチやホームバーの余白（`v.env.top` など）を自分で足すことです。
- **見えている行だけを作る:** `v.feed` は、画面に入る行だけを作る一覧です。長いメモは折り返して、行が伸びます。
- **スマホなしでテストできる:** `t.text("page/list/0/memo/text")` のように、場所を書いて中身を読みます。

## つまずいたこと、まだできないこと

- **npm版は使えなかった:** npmにある0.2.2はBlood 0.0.23向けでした。そのため、GitHubのソースから用意する `setup.sh` を付けました。
- **外のパッケージを足すと `blood pkg lock` が要る:** 足したあとに1度、`npm test` などで `workspace.blood` を作ってから実行します。結果の `package.lock` は入れてあります。
- **`enum` は空にできない:** 何も起きない画面でも、`Msg` に使わないものを1つ置きました。
- **デスクトップ用の確認画面では開けない:** blood-nativeにはパソコンの窓で見る機能もありますが、スクロールする一覧に対応しておらず、`Unsupported desktop view ScrollView` で止まりました。
- **追加と検索、保存はない:** 一覧だけです。

> Linux（x86-64）でテスト2件の通過と、iPhone向けのJavaScriptの書き出しを確かめました。ブラウザー版は、画面のかわりになるライブラリ（jsdom）の中で5件が並ぶところまで見ました。実機、シミュレーター、Macでは動かしていません。
