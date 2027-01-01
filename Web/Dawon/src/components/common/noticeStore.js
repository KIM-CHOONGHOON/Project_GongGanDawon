// 안 읽은 알림 수 — 공통 인프라 (2027-01-01, D-60)
// 헤더의 종 모양 알림(NoticeBell)과 알림함 화면이 같은 수를 보도록 한곳에 둡니다.
import { useSyncExternalStore } from 'react';
import { http } from '../../api/http.js';

const COUNT_API = '/api/web/dawon/mbr/ntc/lst/050000/count';
let unreadCnt = 0;
let seq = 0; // 늦게 온 옛 응답이 새 값을 덮지 않게 함
const listeners = new Set();

export function setUnreadCount(n) {
  seq += 1;
  const next = Math.max(0, Number(n) || 0);
  if (next === unreadCnt) return;
  unreadCnt = next;
  listeners.forEach((fn) => fn());
}

/** 서버에서 다시 읽기 — 실패하면 지금 값을 그대로 둡니다(배지 때문에 화면을 막지 않음) */
export async function refreshUnreadCount() {
  seq += 1;
  const mine = seq;
  try {
    const data = await http.get(COUNT_API);
    if (mine === seq) setUnreadCount(data.unreadCnt);
  } catch { /* 다음 알림·화면 전환 때 다시 읽음 */ }
}

export function useUnreadCount() {
  return useSyncExternalStore(
    (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    () => unreadCnt,
    () => unreadCnt,
  );
}
