// 안 읽은 알림 수 — 종 모양 배지와 알림함이 함께 씁니다. 새 알림이 오면 수를 다시 읽고 제목을 잠깐 보여 줍니다.
import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { http } from '../api/http';
import { useToast } from '../components/Toast';
import { useSocketConnected, useSocketEvent } from '../socket/socketClient';

let unread = 0;
let quiet = false; // 알림함을 보고 있으면 목록이 바로 바뀌므로 띄우지 않음
const watchers = new Set<() => void>();
export function setUnread(n: number): void { if (n !== unread) { unread = n; watchers.forEach((f) => f()); } }
export const useUnread = () => useSyncExternalStore((f) => { watchers.add(f); return () => { watchers.delete(f); }; }, () => unread, () => unread);
export const useQuietNotices = () => useFocusEffect(useCallback(() => { quiet = true; return () => { quiet = false; }; }, []));

/** 로그인한 동안 한 번만 (MainTabs) */
export function useNoticeWatch(): void {
  const toast = useToast();
  const connected = useSocketConnected();
  const read = useCallback(() => { http.get<{ unreadCnt: number }>('/mbr/ntc/lst/050000/count').then((r) => setUnread(r.unreadCnt)).catch(() => {}); }, []);
  useEffect(() => { setUnread(0); }, []);
  useEffect(read, [read, connected]);
  useSocketEvent<{ noticeTitle?: string }>('notice:new', (p) => { read(); if (!quiet) toast.show(p?.noticeTitle || '새 알림이 왔습니다'); });
  useSocketEvent<{ unreadCnt: number }>('notice:read', (p) => setUnread(p.unreadCnt));
}
