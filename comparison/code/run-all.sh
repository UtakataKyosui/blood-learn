#!/usr/bin/env bash
# 比較ノートのコードを全部動かす。必要なもの: blood 0.0.28, node 22.18以上, tsc, cargo
set -euo pipefail
cd "$(dirname "$0")"

echo "== Blood"
blood --version
(cd blood && blood check && blood lint && blood test)

echo "== TypeScript"
(cd typescript && tsc -p . && for f in types errors ownership services concurrency; do node "$f.ts"; echo "ok $f"; done)

echo "== Rust"
(cd rust && cargo test --quiet)

echo "== 断られるはずのコード"
fail=0
expect() { # 名前 期待する文字列 出力 終了コード
  if [ "$4" -ne 0 ] && grep -qF "$2" <<<"$3"; then echo "ok $1: $2"; else echo "NG $1: $2 が出ない"; fail=1; fi
}
cd blood-refused
for f in [!p]*.blood push_while_viewed.blood; do
  want=$(sed -n '1s|^// 期待: ||p' "$f")
  rc=0; out=$(blood check "$f" 2>&1) || rc=$?
  expect "$f" "$want" "$out" "$rc"
done
cd ../rust-refused
tmp=$(mktemp -d)
for f in *.rs; do
  want=$(sed -n '1s|^// \(E[0-9]*\):.*|\1|p' "$f")
  rc=0; out=$(rustc --edition 2024 --crate-type lib --emit=metadata -o "$tmp/out.rmeta" "$f" 2>&1) || rc=$?
  expect "$f" "$want" "$out" "$rc"
done
exit $fail
