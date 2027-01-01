/** Bloodで書いた検索を、TypeScriptの普通の関数として使えるようにする。 */

/** `memo` パッケージの `Memo` と `Book` を、JSONにしたときの形。 */
export type Memo = { id: number; text: string };
export type Book = { memos: Memo[] };

/** Wasmが外へ出しているもの。`[u8]` は、場所と長さの2つの数になる。 */
type Exports = {
  memory: WebAssembly.Memory;
  __wasm_call_ctors(): void;
  blood_alloc(size: number, align: number): number;
  blood_free(ptr: number, size: number): void;
  memo_search(
    book: number, bookLen: number,
    query: number, queryLen: number,
    out: number, outLen: number,
  ): number;
};

export async function loadSearch(wasm: BufferSource): Promise<(book: Book, query: string) => Memo[]> {
  const { instance } = await WebAssembly.instantiate(wasm);
  const blood = instance.exports as Exports;
  blood.__wasm_call_ctors();

  /** Wasmのメモリに場所を借りて `use` に渡し、終わったら返す。 */
  function withSpace<T>(size: number, use: (ptr: number) => T): T {
    if (size === 0) return use(0);
    const ptr = blood.blood_alloc(size, 16) >>> 0;
    if (ptr === 0) throw new Error("Wasmのメモリが足りません");
    const result = use(ptr);
    blood.blood_free(ptr, size);
    return result;
  }

  return (book, query) => {
    const bookBytes = new TextEncoder().encode(JSON.stringify(book));
    const queryBytes = new TextEncoder().encode(query);
    const room = book.memos.length;

    const ids = withSpace(bookBytes.length, (bookPtr) =>
      withSpace(queryBytes.length, (queryPtr) =>
        withSpace(room * 8, (outPtr) => {
          // メモリは途中で広がることがあり、広がると前の窓は使えない。使う直前に毎回作る。
          new Uint8Array(blood.memory.buffer, bookPtr).set(bookBytes);
          new Uint8Array(blood.memory.buffer, queryPtr).set(queryBytes);
          const hits = blood.memo_search(bookPtr, bookBytes.length, queryPtr, queryBytes.length, outPtr, room);
          // u64はBigIntで届く。メモの番号は小さいので、numberに直して使う。
          return hits < 0 ? null : Array.from(new BigUint64Array(blood.memory.buffer, outPtr, hits), Number);
        })));
    if (ids === null) throw new Error("メモ帳の形式が読めません");

    const byId = new Map(book.memos.map((memo) => [memo.id, memo]));
    return ids.map((id) => byId.get(id)!);
  };
}
