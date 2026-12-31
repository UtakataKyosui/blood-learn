import { eq } from "./check.ts";

let finished = 0;

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);
    const onAbort = () => { clearTimeout(timer); reject(signal!.reason); };
    const timer = setTimeout(() => { signal?.removeEventListener("abort", onAbort); resolve(); }, ms);
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

async function fetchName(name: string, ms: number, signal?: AbortSignal): Promise<string> {
  await sleep(ms, signal);
  finished += 1;
  return name;
}

const [seats, menu] = await Promise.all([fetchName("席", 40), fetchName("メニュー", 20)]);
eq(`${seats}+${menu}`, "席+メニュー");

// Promise.race は結果を選ぶだけ。負けた側は走り続ける。
finished = 0;
eq(await Promise.race([fetchName("東京", 80), fetchName("大阪", 10)]), "大阪");
eq(finished, 1);
await sleep(150);
eq(finished, 2);

// 止めるには AbortSignal を末端まで渡し、片付くのを自分で待つ。
async function race<T>(...jobs: ((s: AbortSignal) => Promise<T>)[]): Promise<T> {
  const ctl = new AbortController();
  const running = jobs.map((job) => job(ctl.signal));
  try {
    return await Promise.race(running);
  } finally {
    ctl.abort();
    await Promise.allSettled(running);
  }
}
finished = 0;
eq(await race((s) => fetchName("東京", 2000, s), (s) => fetchName("大阪", 10, s)), "大阪");
eq(finished, 1);

let limited: string;
try {
  limited = await fetchName("遅い", 2000, AbortSignal.timeout(30));
} catch (e) {
  if (!(e instanceof DOMException && e.name === "TimeoutError")) throw e;
  limited = "時間切れ";
}
eq(limited, "時間切れ");
