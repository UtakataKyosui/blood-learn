import { eq } from "./check.ts";

type Booking = { name: string; guests: number };

function addGuest(b: Booking): void { b.guests += 1; } // 書き換えることは型に出ない
function archive(b: Readonly<Booking>): string { return b.name; }

const b: Booking = { name: "Aoi", guests: 2 };
addGuest(b);
eq(b.guests, 3);
eq(archive(b), "Aoi");
eq(b.guests, 3); // 渡したあとも使える

// 変数は参照なので、r への代入が rows に届く。Blood とは結果が違う。
const rows: Booking[] = [{ name: "Aoi", guests: 2 }];
const r = rows[0]!;
r.guests = 5;
eq(rows[0]!.guests, 5);

// Readonly の値も、別名から書き換えられる。
const frozen: Readonly<Booking> = b;
b.name = "Haruka";
eq(frozen.name, "Haruka");
