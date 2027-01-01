// 친구 관계 규칙 — 공통 인프라 (DB 를 쓰지 않는 순수 함수, 2027-01-01, D-64, docs/Design/11_FRIEND_CHAT.md §11)
// 한 관계 = 두 행(내 행 my, 상대 행 peer). 값은 상태 코드이고 행이 없거나 지워졌으면 null 입니다.
// 상대가 나를 차단·거절한 사실은 어떤 화면에서도 알 수 없게 합니다.

/** 내게 보이는 관계 — NONE | REQUESTED | RECEIVED | FRIEND | BLOCKED(내가 차단) */
export function relationOf(my, peer) {
  if (my === 'BLOCKED') return 'BLOCKED';
  if (my === 'ACCEPTED' && (peer === 'ACCEPTED' || peer === 'BLOCKED')) return 'FRIEND';
  if (my === 'REQUESTED') return 'REQUESTED';
  if (my === 'RECEIVED' && peer === 'REQUESTED') return 'RECEIVED';
  return 'NONE';
}

/** 실제로 대화할 수 있는 친구인지 */
export const isFriend = (my, peer) => my === 'ACCEPTED' && peer === 'ACCEPTED';

/**
 * 친구 요청을 보낼 때 할 일
 *  BLOCKED·FRIEND·REQUESTED: 보낼 수 없음 / ACCEPT: 상대가 먼저 요청함 → 바로 친구
 *  QUIET: 내 쪽에만 "요청함"으로 남김(상대가 나를 차단했거나 거절한 지 30일이 안 됨) / SEND: 요청
 */
export function requestPlan(my, peer, { rejectExpired = false } = {}) {
  const rel = relationOf(my, peer);
  if (rel === 'BLOCKED' || rel === 'FRIEND' || rel === 'REQUESTED') return rel;
  if (peer === 'REQUESTED') return 'ACCEPT';
  if (peer === 'BLOCKED' || (peer === 'REJECTED' && !rejectExpired)) return 'QUIET';
  return 'SEND';
}

/**
 * 관계 바꾸기 → { my, peer } (새 상태, 'DEL' 은 지움, undefined 는 그대로) 또는 null(지금 상태에서 할 수 없음)
 * 상대의 차단·거절 기록은 내가 지울 수 없습니다.
 */
export function changePlan(actionCd, my, peer) {
  const clear = (ok) => (ok ? 'DEL' : undefined);
  switch (actionCd) {
    case 'ACCEPT': return my === 'RECEIVED' && peer === 'REQUESTED' ? { my: 'ACCEPTED', peer: 'ACCEPTED' } : null;
    case 'REJECT': return my === 'RECEIVED' ? { my: 'REJECTED', peer: undefined } : null;
    case 'CANCEL': return my === 'REQUESTED' ? { my: 'DEL', peer: clear(peer === 'RECEIVED') } : null;
    case 'DELETE': return my === 'ACCEPTED' ? { my: 'DEL', peer: clear(peer === 'ACCEPTED') } : null;
    case 'BLOCK': return my && my !== 'BLOCKED' ? { my: 'BLOCKED', peer: clear(peer === 'RECEIVED') } : null;
    case 'UNBLOCK': return my === 'BLOCKED' ? { my: 'DEL', peer: clear(Boolean(peer) && peer !== 'BLOCKED') } : null;
    default: return null;
  }
}
