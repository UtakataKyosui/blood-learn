import { loadSearch, type Book } from "./memo-search.ts";

const query = document.querySelector<HTMLInputElement>("#query")!;
const file = document.querySelector<HTMLInputElement>("#file")!;
const status = document.querySelector<HTMLElement>("#status")!;
const list = document.querySelector<HTMLOListElement>("#memos")!;

let book: Book = {
  memos: [
    { id: 1, text: "牛乳を買う" },
    { id: 2, text: "Bloodの所有権を復習" },
    { id: 3, text: "bloodでWasmを作る" },
  ],
};

const wasm = await fetch(new URL("memo.wasm", import.meta.url));
if (!wasm.ok) throw new Error(`memo.wasm を読めません: ${wasm.status}`);
const search = await loadSearch(await wasm.arrayBuffer());

function show(): void {
  const hits = search(book, query.value);
  status.textContent = `${book.memos.length}件のうち${hits.length}件`;
  list.replaceChildren(...hits.map((memo) => {
    const item = document.createElement("li");
    item.value = memo.id;
    item.textContent = memo.text;
    return item;
  }));
}

query.addEventListener("input", show);
file.addEventListener("change", async () => {
  const chosen = file.files?.[0];
  if (!chosen) return;
  const before = book;
  try {
    book = JSON.parse(await chosen.text());
    show();
  } catch {
    book = before;
    show();
    status.textContent = "メモ帳として読めないファイルです";
  }
});
show();
