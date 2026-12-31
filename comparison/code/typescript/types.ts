import { eq } from "./check.ts";

type Status =
  | { kind: "open" }
  | { kind: "held"; until: number }
  | { kind: "booked"; name: string };

function label(s: Status): string {
  switch (s.kind) {
    case "open": return "空き";
    case "held": return `仮押さえ(${s.until}まで)`;
    case "booked": return `予約済み: ${s.name}`;
    default: return s satisfies never; // 書いておくと、分岐の漏れが型エラーになる
  }
}

declare const guestsBrand: unique symbol;
type Guests = number & { readonly [guestsBrand]: true };

function parseGuests(n: number): Guests | undefined {
  return Number.isInteger(n) && n >= 1 && n <= 8 ? (n as Guests) : undefined;
}
const tables = (g: Guests): number => Math.ceil(g / 4);

eq(label({ kind: "open" }), "空き");
eq(label({ kind: "held", until: 30 }), "仮押さえ(30まで)");
eq(label({ kind: "booked", name: "Aoi" }), "予約済み: Aoi");

eq(parseGuests(9), undefined);
const five = parseGuests(5);
if (five === undefined) throw new Error("5は範囲内のはず");
eq(tables(five), 2);
eq(tables(99 as Guests), 25); // as を使えば規則をすり抜けられる

eq(Number.MAX_SAFE_INTEGER + 1 === Number.MAX_SAFE_INTEGER + 2, true); // 黙って精度が落ちる
