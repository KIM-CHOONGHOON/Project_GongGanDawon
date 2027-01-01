// 겹쳐 열린 창(모달·슬라이드 패널)의 순서 — 공통 인프라. Esc 는 맨 위 창만 닫습니다 (2027-01-01, D-61·D-63)
const stack = [];

/** 창을 열 때 부릅니다. Esc 로 닫을 때 onEscape 를 부르고, 돌려준 함수로 정리합니다 */
export function pushOverlay(onEscape) {
  const me = {};
  stack.push(me);
  const onKey = (e) => { if (e.key === 'Escape' && stack.at(-1) === me) onEscape(); };
  document.addEventListener('keydown', onKey);
  return () => {
    document.removeEventListener('keydown', onKey);
    stack.splice(stack.indexOf(me), 1);
  };
}
