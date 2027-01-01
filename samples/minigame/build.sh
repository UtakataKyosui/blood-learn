#!/bin/sh
# ルールと描画をWasmにして、web/ に置く。
set -eu
cd "$(dirname "$0")"
blood build sanso --emit cdylib --target wasm32-unknown-unknown -o web/game.wasm
echo "次に: python3 -m http.server 8000 --directory web"
echo "開く: http://localhost:8000"
