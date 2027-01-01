// 入力をBloodに渡し、Bloodが描いた絵を画面に写すだけ。ルールはここにはない。
const WIDTH = 160;
const HEIGHT = 100;
const FRAME_BYTES = WIDTH * HEIGHT * 4;
const TICK_MS = 1000 / 60;
const UP = 1;
const DOWN = 2;
const START = 4;
const KEYS = { ArrowUp: UP, KeyW: UP, ArrowDown: DOWN, KeyS: DOWN, Space: START, Enter: START };

const canvas = document.getElementById("screen");
const status = document.getElementById("status");
const context = canvas.getContext("2d");

// 押している間のキーと、次の1回だけ伝える「押した」を分けて持つ。
const held = new Set();
let pointer = 0;
let pressed = 0;

addEventListener("keydown", (event) => {
  const bit = KEYS[event.code];
  if (!bit || event.ctrlKey || event.metaKey || event.altKey) return;
  event.preventDefault();
  if (event.repeat) return;
  held.add(event.code);
  pressed |= bit;
});
addEventListener("keyup", (event) => held.delete(event.code));
addEventListener("blur", () => {
  held.clear();
  pointer = 0;
});

function aim(event) {
  const box = canvas.getBoundingClientRect();
  pointer = event.clientY < box.top + box.height / 2 ? UP : DOWN;
}
canvas.addEventListener("pointerdown", (event) => {
  canvas.setPointerCapture(event.pointerId);
  aim(event);
  pressed |= START;
});
canvas.addEventListener("pointermove", (event) => {
  if (pointer) aim(event);
});
for (const name of ["pointerup", "pointercancel"]) {
  canvas.addEventListener(name, () => (pointer = 0));
}

function readKeys() {
  let keys = pointer | pressed;
  for (const code of held) if (KEYS[code] !== START) keys |= KEYS[code];
  pressed = 0;
  return keys;
}

async function main() {
  const { instance } = await WebAssembly.instantiateStreaming(fetch("game.wasm"));
  const blood = instance.exports;
  blood.__wasm_call_ctors?.();

  // 絵を書いてもらう場所を、Wasmのメモリーの中に1回だけ用意する。
  const address = blood.blood_alloc(FRAME_BYTES, 16) >>> 0;
  if (!address) throw new Error("絵のためのメモリーを用意できませんでした");
  const game = blood.new_game(crypto.getRandomValues(new Uint32Array(1))[0]);

  let last = performance.now();
  let waiting = 0;
  let shown = "";

  function frame(now) {
    // 画面が毎秒120回でも60回でも、ゲームは必ず毎秒60回進む。止まっていた分は取り戻さない。
    waiting = Math.min(waiting + now - last, TICK_MS * 6);
    last = now;
    while (waiting >= TICK_MS) {
      blood.tick(game, readKeys());
      waiting -= TICK_MS;
    }

    blood.draw(game, address, FRAME_BYTES);
    // メモリーが広がると前の見え方は使えなくなるので、毎回取り直す。
    const pixels = new Uint8ClampedArray(blood.memory.buffer, address, FRAME_BYTES);
    context.putImageData(new ImageData(pixels, WIDTH, HEIGHT), 0, 0);

    const text = [
      "スペースキーか、画面を押すと始まります",
      "配達中",
      `おしまい。${blood.score(game)}点（最高${blood.best(game)}点）。もう一度押すと遊べます`,
    ][blood.phase(game)];
    if (text !== shown) status.textContent = shown = text;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

main().catch((error) => {
  console.error(error);
  status.textContent = "動かせませんでした。READMEの手順で game.wasm を作り、http:// で開いてください。";
});
