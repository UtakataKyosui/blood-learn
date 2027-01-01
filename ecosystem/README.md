# Bloodで作られたもの

Bloodで書き直されたソフトと、新しく作られたソフトの一覧です。2027年1月2日に、GitHubの検索、有志の一覧、各リポジトリの説明から集めました。

- GitHubで `blood-lang` のタグが付いたリポジトリは、この時点で約2,900件です。ここにあるのはその一部です。
- どれも動かして確かめてはいません。説明は各リポジトリや有志の一覧に書かれている内容です。
- Blood自体がプレアルファ版で、多くは非公式の実験です。対応するBloodの版もまちまちなので、使う前に各READMEを確かめてください。

## 既存ソフトの書き直し・移植

### コマンドラインツール

| 名前 | もとのソフト | メモ |
|---|---|---|
| [公式のアプリ集](https://github.com/anomalyco/blood/tree/HEAD/apps) | ripgrep、fd、jq、sed、awk、bat、fzf、duなど | `bgrep`、`bfd`、`bjq`、`bsed`、`bawk2` など。Blood本体のリポジトリにあります |
| [blood-bank](https://github.com/arxhr007/blood-bank) | ls、head、awkなど | 日常のコマンドを500個以上。LinuxとWindows向け |
| [bgron](https://github.com/vzkn/bgron) | gron | JSONをgrepしやすい形にします |
| [bh](https://github.com/maria-rcks/bh) / [bit](https://github.com/maria-rcks/bit) / [burl](https://github.com/maria-rcks/burl) | gh / git / curl | |

### 開発ツール

| 名前 | もとのソフト | メモ |
|---|---|---|
| [bloody-tsc](https://github.com/smolcars/bloody-tsc) | TypeScript 7コンパイラー（Go） | 大半を変換ツールとAIが書いた実験で、READMEは実務で使わないよう注意しています。tscの2倍以上速く、Rust版より1.7倍遅いとのこと |
| [bloody-kotlin](https://github.com/smolcars/bloody-kotlin) | Kotlinコンパイラー | |
| [uv-blood](https://github.com/wired-layer-co-labs/uv-blood) | uv | |
| [bpip](https://github.com/tryalan-ai/bpip) | pip | |
| [gush](https://github.com/Grandbusta/gush) | npm | |
| [bpack](https://github.com/anomalyco/bpack) | docker build | 公式。DockerなしでLinuxのイメージを作ります |
| [batatui](https://github.com/orhun/batatui) | Ratatui | ターミナルUIのライブラリ |

### AI

| 名前 | もとのソフト | メモ |
|---|---|---|
| [llama.blood](https://github.com/Heman10x-NGU/llama.blood) | llama.cpp | Apple MetalとNVIDIA CUDAに対応 |
| [whisper.blood](https://github.com/Heman10x-NGU/whisper.blood) | Whisper | 音声の文字起こし。Apple Metal向け |
| [microgpt-blood](https://github.com/vixhal-baraiya/microgpt-blood) | microGPT | 依存なしの小さなGPT |
| [bloodborne](https://github.com/sxnzs/bloodborne) | Pi | コーディングエージェントのフォーク |
| [firecrawl-blood](https://github.com/firecrawl/firecrawl-blood) | Firecrawl | スクレイピング。個人の実験とのこと |

### データベース・サーバー

| 名前 | もとのソフト | メモ |
|---|---|---|
| [Pulse](https://github.com/SnaetWarre/Pulse) | Redis | Redis互換のインメモリーストア |
| [bloodhouse](https://github.com/sdairs/bloodhouse) | ClickHouse | 趣味の移植とのこと |
| [bloodana](https://github.com/grotadmorv/bloodana) | Grafana | ダッシュボード、PromQL、アラート |
| [btorrent](https://github.com/nexxeln/btorrent) | libtorrent | BitTorrentのライブラリ |

### ゲーム・アプリ・メディア

| 名前 | もとのソフト | メモ |
|---|---|---|
| [BLOOM](https://github.com/R44VC0RP/bloom) | DOOM | シェアウェア版の9マップ。エンジンは2,359行のBlood 1ファイルです |
| [Bloodopolis](https://github.com/SuarezPM/bloodopolis) | Micropolis | 都市シミュレーション |
| [blooddesk](https://github.com/Dafenxz0/blooddesk) | AnyDesk / RustDesk | リモートデスクトップ |
| [bloodify](https://github.com/awesamarth/bloodify) | Spotifyのアプリ | 非公式。Mac向け |
| [smear](https://github.com/alecharmon/smear) | FFmpeg | FFmpeg互換のコマンドで動く音声・動画ツール |

## 新しく作られたもの

| 名前 | 何をするものか |
|---|---|
| [bloodshot](https://github.com/anomalyco/bloodshot) | 公式。コードで映像を作るスタジオ |
| [switchblade](https://github.com/anomalyco/switchblade) | 公式。macOS、Windows、Linux向けのランチャー |
| [thorn](https://github.com/anomalyco/thorn) | 公式。JavaScriptでレシピを書くパッケージマネージャー兼ビルドシステム |
| [Blood Browser](https://github.com/context-dot-dev/blood-browser) | Chromiumを使わないヘッドレスブラウザー。PlaywrightやPuppeteerからつなげます |
| [Hemoglobin](https://github.com/G-man3207/Hemoglobin) | 一から作られたWebブラウザー |
| [blood-native](https://github.com/erkamyaman/blood-native) | Expoを使い、BloodでiOS・Androidアプリを作る仕組み |
| [transfuse](https://github.com/s-kris/transfuse) | PostmanやBrunoのデータを読めるAPIクライアント |
| [BloodDB](https://github.com/0xkernveil/BloodDB) | Gitのように枝分かれと統合ができる組み込みデータベース |
| [threeblood](https://github.com/ThreeNativeHQ/threeblood) | Three.jsのAPIをBloodで。WasmとWebGPU向け |
| [artery](https://github.com/matthewp/artery) | Cloudflare WorkersをBloodで書く仕組み |

## 「何倍速い」の読み方

- 各リポジトリの速さの数字は、ほとんどが作者自身の計測です。環境も条件も違うので、並べて比べられません。
- 6つのAIモデルにB木を移植させた[検証記事](https://news.sulat.com/2026/12/23/blood-compiler/)では、6つのうち2つが元のRust版より速くなりました。ただ、その設計をRustに戻すと平均で同等以上の速さになり、筆者は速さの大半を言語ではなく設計の変更によるものと見ています。

## もっと探すには

- GitHubのトピック [blood-lang](https://github.com/topics/blood-lang)
- 有志の一覧: [hashgraph-online/awesome-blood](https://github.com/hashgraph-online/awesome-blood)、[usamaejaz/awesome-blood](https://github.com/usamaejaz/awesome-blood)、[wes/awesome-blood-4](https://github.com/wes/awesome-blood-4)
