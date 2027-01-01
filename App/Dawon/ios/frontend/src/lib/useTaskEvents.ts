import { useEffect, useRef } from 'react';
import { useSocketConnected, useSocketEvent } from '../socket/socketClient';

/** 일정·팀이 바뀌거나 다시 연결되면 0.5초 모아서 다시 읽음. roomId 를 주면 그 대화방만 */
export function useTaskEvents(reload: () => void, roomId?: string): void {
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const fn = useRef(reload);
  fn.current = reload;
  const soon = () => { clearTimeout(timer.current); timer.current = setTimeout(() => fn.current(), 500); };
  useSocketEvent<{ roomId?: string }>(['task:changed', 'team:updated'], (p) => { if (!roomId || !p?.roomId || p.roomId === roomId) soon(); });
  const connected = useSocketConnected();
  const was = useRef(connected);
  useEffect(() => { if (connected && !was.current) soon(); was.current = connected; }, [connected]);
  useEffect(() => () => clearTimeout(timer.current), []);
}
