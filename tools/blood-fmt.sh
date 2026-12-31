#!/bin/sh
# 有志のフォーマッター jibone/blood-fmt を、決まった版で動かす。
# 初回だけ配布物を .tools/ に落とし、下のSHA-256と一致したときだけ使う。
# 使い方: tools/blood-fmt.sh [blood-fmtの引数...]  例: tools/blood-fmt.sh --diff .
set -eu

version=0.3.0
case "$(uname -sm)" in
  "Darwin arm64")
    asset=blood-fmt-macos-arm64
    sha256=f8931d80e452f4af3eda459bf0c6e65f71b70113c695aeb5396856ae5380fd9e ;;
  "Linux x86_64")
    asset=blood-fmt-linux-x86_64
    sha256=ef62487fe53d0f8a6554f057c40c8b0b023ed2de8323470506b5a697b304a4ec ;;
  "Linux aarch64")
    asset=blood-fmt-linux-arm64
    sha256=83a01659b262f2a4df4b816aea5e6bbad4274320c61521a1d393a4c8451822fe ;;
  *)
    echo "blood-fmtの配布物がない環境です: $(uname -sm)" >&2
    exit 2 ;;
esac

root=$(cd "$(dirname "$0")/.." && pwd)
bin="$root/.tools/$asset-$version"

digest() {
  if command -v sha256sum >/dev/null 2>&1; then sha256sum "$1"; else shasum -a 256 "$1"; fi | cut -d' ' -f1
}

if [ ! -x "$bin" ]; then
  mkdir -p "$root/.tools"
  tmp=$(mktemp "$root/.tools/download.XXXXXX")
  trap 'rm -f "$tmp"' EXIT
  curl -fsSL -o "$tmp" "https://github.com/jibone/blood-fmt/releases/download/v$version/$asset"
  if [ "$(digest "$tmp")" != "$sha256" ]; then
    echo "SHA-256が一致しないので使いません: $asset" >&2
    exit 2
  fi
  chmod 755 "$tmp"
  mv "$tmp" "$bin"
  trap - EXIT
fi

exec "$bin" "$@"
