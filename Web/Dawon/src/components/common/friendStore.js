// 받은 요청 수 — 공통 인프라 (2027-01-01, D-64)
// 메뉴의 "친구" 배지와 친구·그룹 화면의 탭이 같은 수를 보도록 한곳에 둡니다. 친구 요청 + 그룹 가입 요청.
import { useEffect, useSyncExternalStore } from 'react';
import { http } from '../../api/http.js';
import { useAuth } from '../../router/useAuth.js';
import { getSocket } from '../../socket/socketClient.js';

const COUNT_API = '/api/web/dawon/mbr/frd/lst/030000/count';
const NONE = { receivedCnt: 0, groupCnt: 0 };
let value = NONE;
let seq = 0; // 늦게 온 옛 응답이 새 값을 덮지 않게 함
const listeners = new Set();

function set(next) {
  if (next.receivedCnt === value.receivedCnt && next.groupCnt === value.groupCnt) return;
  value = next;
  listeners.forEach((fn) => fn());
}

/** 서버에서 다시 읽기 — 실패하면 지금 값을 그대로 둡니다 */
export async function refreshFriendCount() {
  seq += 1;
  const mine = seq;
  try {
    const d = await http.get(COUNT_API);
    if (mine === seq) set({ receivedCnt: d.receivedCnt, groupCnt: d.groupCnt });
  } catch { /* 다음 알림·화면 전환 때 다시 읽음 */ }
}

export function useFriendCount() {
  return useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn); }, () => value, () => value);
}

/** 레이아웃에서 한 번 — 친구·그룹 요청이 오거나 처리되면 다시 셉니다 */
export function useFriendCountSync() {
  const { isLoggedIn } = useAuth();
  useEffect(() => {
    if (!isLoggedIn) { seq += 1; set(NONE); return undefined; }
    const s = getSocket();
    const events = ['friend:requested', 'friend:accepted', 'friend:removed', 'friend:changed', 'group:changed', 'notice:new', 'connect'];
    const onVisible = () => { if (document.visibilityState === 'visible') refreshFriendCount(); };
    refreshFriendCount();
    events.forEach((e) => s.on(e, refreshFriendCount));
    document.addEventListener('visibilitychange', onVisible);
    return () => { events.forEach((e) => s.off(e, refreshFriendCount)); document.removeEventListener('visibilitychange', onVisible); };
  }, [isLoggedIn]);
}
