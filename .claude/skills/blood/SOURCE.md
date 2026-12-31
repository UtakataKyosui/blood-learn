# このSkillの出どころ

[anomalyco/blood](https://github.com/anomalyco/blood) の公式Skillを、手を加えずに写したものです。

| 項目 | 内容 |
|---|---|
| 版 | v0.0.28 |
| 元の場所 | v0.0.28 の配布物に入っている `share/skill`（リポジトリでは [`skills/blood`](https://github.com/anomalyco/blood/tree/v0.0.28/skills/blood)） |
| ライセンス | MIT（[LICENSE](LICENSE)） |
| こちらで足したもの | `SOURCE.md` と `LICENSE` |
| 入れていないもの | `std.sig` と `pkg.sig`（合わせて約2 MBの索引。`blood map --sig` で同じことを調べられます） |

リポジトリの `skills/blood` は、版の表記が2か所だけ `0.0.27` のままです。教材の版とそろえるため、`0.0.28` と書かれている配布物のほうを使いました。

## 新しい版に上げるとき

その版のBloodを入れてから、リポジトリの一番上で実行します。`ver` は上げたい版に変えてください。

```sh
ver=0.0.28
src="$HOME/.blood/toolchains/v$ver"
dst=.claude/skills/blood
rm -r "$dst/references" "$dst/examples"
cp -R "$src/share/skill/SKILL.md" "$src/share/skill/references" "$src/share/skill/examples" "$dst/"
cp "$src/LICENSE" "$dst/LICENSE"
```

終わったら、この表の版も書きかえます。
