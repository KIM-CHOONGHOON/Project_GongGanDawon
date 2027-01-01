// 아래 탭의 숫자 — 친구(받은 요청)·대화(안 읽은 방). 소켓 이벤트를 받으면 다시 셉니다.
import { useCallback, useEffect, useRef, useState } from 'react';
import { http } from '../api/http';
import { useSocketConnected, useSocketEvent } from '../socket/socketClient';

export function useBadges(): { friends: number; chats: number } {
  const [n, setN] = useState({ friends: 0, chats: 0 });
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const connected = useSocketConnected();
  const read = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      void http.get<{ receivedCnt: number; groupCnt: number }>('/mbr/frd/lst/030000/count').then((r) => setN((p) => ({ ...p, friends: r.receivedCnt + r.groupCnt }))).catch(() => {});
      void http.get<{ tabUnread: { ALL: number } }>('/cht/rom/lst/010000', { tabCd: 'ALL' }).then((r) => setN((p) => ({ ...p, chats: r.tabUnread.ALL }))).catch(() => {});
    }, 400); // 한꺼번에 오는 이벤트를 묶음
  }, []);
  useEffect(() => { read(); return () => clearTimeout(timer.current); }, [read, connected]);
  useSocketEvent(['friend:requested', 'friend:accepted', 'friend:removed', 'friend:changed', 'group:changed', 'room:updated', 'room:created', 'room:member-left', 'notice:new'], read);
  return n;
}
