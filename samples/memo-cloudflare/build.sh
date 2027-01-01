#!/bin/sh
# 画面をWasmにして、ページと一緒に target/site へ書き出す。
set -eu
cd "$(dirname "$0")"
mkdir -p target
blood build memo_cloudflare.bw_call -o target/memo.wasm \
  --emit cdylib --target wasm32-unknown-unknown --opt z --lto full
blood run
echo "次に: npx wrangler@4.177.0 dev"
