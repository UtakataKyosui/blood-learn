# メモ帳（Cloudflare版）

メモをブラウザーの中（LocalStorage）に保存する、サーバーのいらないメモ帳です。できあがるのは普通のファイルだけなので、Cloudflare Workersの静的ファイル配信にそのまま置けます。メモの扱いは [`samples/memo/core`](../memo/core/memo.blood) の `memo` パッケージに任せています。

Blood **v0.0.30** と、[blood-web](https://github.com/anomalyco/blood-web) のコミット `8c85c3e` に固定しています。どちらも[Webアプリ版](../memo-webapp/README.md)と同じです。

| ファイル | 中身 |
|---|---|
| `app.blood` | 画面、追加、検索、保存。Wasmになって、ブラウザーで動く |
| `site.blood` | ページ、Wasm、CSSを `target/site` に書き出す |
| `build.sh` | 上の2つを続けて実行する |
| `wrangler.jsonc` | Cloudflareの設定。配るフォルダーを書いただけ |

## メモはどこに残るか

- **そのブラウザーの中だけ:** ほかの端末や、同じMacの別のブラウザーには出ません。
- **見る人ごとに別々:** 公開しても、ほかの人に見えるのはその人自身のメモだけです。メモはCloudflareにも送りません。
- **アドレスごとに別々:** 手元の `localhost:8787` で足したメモは、公開したページには出ません。
- **消えることがある:** ブラウザーのデータを消すと、メモも消えます。Safariは、そのサイトを触らないままSafariを7日使うと、保存したデータを消すことがあります（[MDN](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria#proactive_eviction)）。大事なメモには向きません。

## Macで動かす

Wasmを作るための `brew install llvm lld` と、Node.js 22.19以上が必要です。Cloudflareのアカウントは、手元で動かすだけなら要りません。このフォルダーで実行します。

```sh
blood test
./build.sh
npx wrangler@4.177.0 dev
```

ブラウザーで `http://localhost:8787` を開き、次を試してください。

1. メモを足して、ページを読み直します。メモが残っています。
2. 開発者ツールの **Application**（Safariでは**ストレージ**）で、LocalStorageの `memo.book` を見ます。メモ帳がそのままJSONで入っています。
3. その中身を `{` だけに書きかえて、読み直します。勝手に消さずに、どうするか聞いてきます。

`app.blood` を変えたら、`./build.sh` からやり直します。

## 公開する

Cloudflareのアカウントが必要です。次のコマンドで、インターネットの誰でも開けるページになります。

```sh
./build.sh
npx wrangler@4.177.0 login    # ブラウザーが開くので、ログインして許可する
npx wrangler@4.177.0 deploy
```

- **アドレス:** `https://blood-memo.<自分のサブドメイン>.workers.dev` です。初めてのときは、サブドメインを決めるよう聞かれます。`blood-memo` は `wrangler.jsonc` の `name` で変えられますが、変えるとアドレスも変わるので、前のメモは出なくなります。
- **料金:** 静的ファイルへのアクセスと保存は、無料プランでも無料で、回数の上限もありません（[Cloudflareの資料](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)、2027年1月に確認）。
- **やめるとき:** `npx wrangler@4.177.0 delete` でページを消します。
- **ログインは付けていない:** メモは見る人のブラウザーにしか残らないので、ほかの人に読まれる心配はありません。ページそのものを自分だけに見せたいときは、[Cloudflare Access](https://developers.cloudflare.com/workers/configuration/cloudflare-access/)を使います。

Cloudflareの資料は、新しく始めるものには `cf` という新しいコマンドもすすめています。ここでは、試して動いたWranglerを使っています。

## ここで見えること

- **サーバーが丸ごとなくなる:** Webアプリ版の `server.blood`、`store.blood`、`contract.blood` は要りません。`package.blood` で許すものも、7つから、ページを書き出すときの `.Fs` と `.Stdio` の2つに減りました。
- **中心は変えていない:** 追加の `book.add`、検索の `book.search`、JSONにする `book.to_json` は、CLI版やWebアプリ版と同じものです。
- **保存は「頼んで、返事を待つ」:** Wasmから直接LocalStorageは触れません。`c.storage_get` で頼み、`sub.storage` で返事を受け取ります。何の返事を待っているかは、`Waiting` という `enum` に入れました。足し忘れた場合があると、`match` がビルドを止めます。
- **JavaScriptは書いていない:** LocalStorageを触るJavaScriptは、blood-webが持っています。
- **大きさ:** Wasmは約189KB、圧縮すると約75KBです。

## つまずいたこと、まだできないこと

- **書けなくても、何も言われない:** `storage_set` は、いっぱいでも禁止されていても、失敗を知らせません。そこで、書いたあとに読み直し、同じものが返ったときだけ「足した」ことにしています。
- **2つのタブで開くと、片方のメモが消えかねない:** 古い一覧に足して丸ごと書くと、もう片方で足したメモを上書きします。そこで、足す直前に毎回読み直しています。ほぼ同時に足した場合までは防げません。
- **もう片方のタブの一覧は、すぐには変わらない:** 次に足すか、ページを読み直したときに追いつきます。
- **保存できないブラウザーでも、最初はただの空に見える:** 読むだけでは「何もない」と「読めない」の区別がつきません。足そうとしたときに分かります。
- **テストはLocalStorageを動かさない:** `web.TestApp` は `storage_get` や `storage_set` を無視します。テストの中に、代わりに答える小さな `Page` を書きました。
- **消したり直したりはできない:** 中心の `memo` に、まだその処理がありません。

> Linux（x86-64）でテスト8件が通りました。Cloudflareの手元用の環境（`wrangler dev`）が配るページを、画面のかわりになるライブラリ（jsdom）の中で操作し、追加、検索、空のメモ、読み直し、保存できないとき、壊れたデータを確かめました。`wrangler deploy --dry-run` も通っています。本物のブラウザーでの見た目と動き、Macでの手順、実際の公開は試していません。

## 変えてみる

1. タブに戻ってきたときに読み直して、別のタブのメモが出るようにする。`listen` に `sub.visible` を足します。
2. メモを1件消せるようにする。中心の `memo` に `Book.remove` を足すところから始めます。今の `Book.add` は件数から番号を決めるので、消したあとに同じ番号が出ないか、先に考えてください。
