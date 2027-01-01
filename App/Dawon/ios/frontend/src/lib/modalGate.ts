// 창 순서 지키기 (iOS) — 앞 창이 다 닫힌 뒤에 다음 창을 엽니다. 그러지 않으면 iOS 가 새 창을 띄우지 않고 무시합니다.
// 아래 창(Sheet), 사진 크게 보기, 카메라·사진·파일 고르기, 보내기 창이 모두 이 차례를 따릅니다.
type Waiter = () => void;
let holder: symbol | null = null;
const line: { id: symbol; go: Waiter }[] = [];
const next = () => { if (!holder) { const w = line.shift(); if (w) { holder = w.id; w.go(); } } };

/** 차례를 기다림 — 차례가 오면 go. 기다리는 동안 그만두려면 돌려받은 함수를 부름 */
export function takeTurn(id: symbol, go: Waiter): () => void {
  line.push({ id, go });
  next();
  return () => { const i = line.findIndex((w) => w.id === id); if (i >= 0) line.splice(i, 1); };
}
/** 창이 다 닫혔음 */
export function endTurn(id: symbol): void { if (holder === id) { holder = null; next(); } }
/** 시스템 창(카메라·고르기·보내기)을 차례에 맞춰 엶 */
export async function inTurn<T>(job: () => Promise<T>): Promise<T> {
  const id = Symbol('system');
  await new Promise<void>((resolve) => { takeTurn(id, resolve); });
  try { return await job(); } finally { endTurn(id); }
}
