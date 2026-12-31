import { eq } from "./check.ts";

interface Clock { now(): number }
interface Mailer { send(to: string, body: string): boolean }

const expired = (untilMs: number, clock: Clock): boolean => clock.now() >= untilMs;

// 依存は引数で渡す。途中の関数も、値を受け取って次へ渡す。
function remind(to: string, untilMs: number, deps: { clock: Clock; mailer: Mailer }): string {
  if (expired(untilMs, deps.clock)) return "期限切れ";
  return deps.mailer.send(to, "まもなく期限です") ? "送信" : "失敗";
}

// Date.now() を直接呼んでも、型には何も出ない。
const expiredHidden = (untilMs: number): boolean => Date.now() >= untilMs;

let t = 0;
const clock: Clock = { now: () => t };
const accept: Mailer = { send: (to, body) => to !== "" && body !== "" };
const down: Mailer = { send: () => false };

eq(remind("aoi@example.com", 1000, { clock, mailer: accept }), "送信");
eq(remind("aoi@example.com", 1000, { clock, mailer: down }), "失敗");
t += 2000;
eq(remind("aoi@example.com", 1000, { clock, mailer: accept }), "期限切れ");
eq(expiredHidden(0), true);
