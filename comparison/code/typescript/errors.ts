import { eq } from "./check.ts";

class BadNumber extends Error { text: string; constructor(text: string) { super(); this.text = text; } }
class OutOfRange extends Error { n: number; constructor(n: number) { super(); this.n = n; } }

// 何を投げるかは型に出ない。
function parseNumber(text: string): number {
  if (!/^\d+$/.test(text)) throw new BadNumber(text);
  return Number(text);
}
function checkRange(n: number): number {
  if (n < 1 || n > 8) throw new OutOfRange(n);
  return n;
}
const guests = (text: string): number => checkRange(parseNumber(text));

function message(input: string): string {
  try {
    return `${guests(input)}名`;
  } catch (e) { // e は unknown
    if (e instanceof BadNumber) return `数字ではありません: ${e.text}`;
    if (e instanceof OutOfRange) return `1〜8名で入力してください: ${e.n}`;
    throw e;
  }
}

// 失敗を型に出すなら、自分で Result を用意する。
type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };
type GuestsError = { kind: "badNumber"; text: string } | { kind: "outOfRange"; n: number };

function guestsResult(text: string): Result<number, GuestsError> {
  if (!/^\d+$/.test(text)) return { ok: false, error: { kind: "badNumber", text } };
  const n = Number(text);
  if (n < 1 || n > 8) return { ok: false, error: { kind: "outOfRange", n } };
  return { ok: true, value: n };
}

eq(message("4"), "4名");
eq(message("abc"), "数字ではありません: abc");
eq(message("12"), "1〜8名で入力してください: 12");

const r = guestsResult("abc");
eq(r.ok ? r.value : 2, 2);

// ?? が見るのは null と undefined だけ。例外は素通りする。
let thrown = false;
try { guests("abc") ?? 2; } catch { thrown = true; }
eq(thrown, true);
