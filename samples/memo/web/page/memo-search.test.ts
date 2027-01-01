import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { loadSearch, type Book } from "./memo-search.ts";

const search = await loadSearch(await readFile(new URL("dist/memo.wasm", import.meta.url)));
const book: Book = {
  memos: [
    { id: 1, text: "牛乳を買う" },
    { id: 2, text: "Bloodの所有権を復習" },
    { id: 3, text: "bloodでWasmを作る" },
  ],
};

test("Bloodのテストと同じ結果になる", () => {
  assert.deepEqual(search(book, "BLOOD").map((memo) => memo.id), [2, 3]);
  assert.deepEqual(search(book, "blood　所有権").map((memo) => memo.id), [2]);
  assert.deepEqual(search(book, "blood 牛乳"), []);
});

test("空のメモ帳と空の言葉も渡せる", () => {
  assert.deepEqual(search({ memos: [] }, "a"), []);
  assert.deepEqual(search(book, ""), book.memos);
});

test("形のちがうメモ帳は例外になり、次の検索は動く", () => {
  const broken = { memos: [{ id: "x" }] } as unknown as Book;
  assert.throws(() => search(broken, ""), /形式が読めません/);
  assert.equal(search(book, "牛乳").length, 1);
});

test("メモリが広がるほど大きくても、くり返し使える", () => {
  const big: Book = { memos: Array.from({ length: 20_000 }, (_, i) => ({ id: i + 1, text: `メモ${i} blood` })) };
  for (let i = 0; i < 20; i++) assert.equal(search(big, "BLOOD").length, 20_000);
});
