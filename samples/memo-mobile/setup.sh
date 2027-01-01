#!/bin/sh
# blood-native を決まった版で取ってきて、このアプリから使えるようにする。
# npmにある blood-native 0.2.2 は Blood 0.0.23 向けなので、GitHubのソースから包みを作る。
set -eu
cd "$(dirname "$0")"

rev=a646914a31dc358779a226ef25539e18e63555cb
work=$(mktemp -d)

git init -q "$work/src"
git -C "$work/src" fetch -q --depth 1 https://github.com/erkamyaman/blood-native.git "$rev"
git -C "$work/src" checkout -q FETCH_HEAD
(cd "$work/src" && npm ci)
# 新しいアプリを仮に作ると、包み(vendor/*.tgz)が手に入る。
node "$work/src/packages/blood-native/bin/blood-native.mjs" new "$work/app" --no-install
mkdir -p vendor
cp "$work"/app/vendor/*.tgz vendor/

npm install
echo "準備ができました。npm test か npx expo start を試してください。"
echo "取ってきたソースは $work に残っています。消してもかまいません。"
