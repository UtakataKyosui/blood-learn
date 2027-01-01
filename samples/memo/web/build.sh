#!/usr/bin/env bash
# 検索をWasmにして、ページのTypeScriptをJavaScriptに直す。できたものは page/dist/ に入る。
# 必要なもの: blood 0.0.28, clang と wasm-ld（Macでは brew install llvm lld）, tsc
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p page/dist
blood build memo_web --emit cdylib --target wasm32-unknown-unknown -o page/dist/memo.wasm
tsc -p page
