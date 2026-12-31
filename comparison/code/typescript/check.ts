/** 依存なしで動かすための小さな検査関数。 */
export function eq<T>(got: T, want: T): void {
  const [g, w] = [JSON.stringify(got), JSON.stringify(want)];
  if (g !== w) throw new Error(`${g} != ${w}`);
}
