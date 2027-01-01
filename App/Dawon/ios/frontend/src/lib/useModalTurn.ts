import { useCallback, useEffect, useRef, useState } from 'react';
import { endTurn, takeTurn } from './modalGate';

const CLOSED_MS = 700; // onDismiss 가 오지 않는 경우에도 다음 창이 막히지 않게
/** 창 하나의 차례 — shown 이 참일 때만 Modal 을 띄우고, 다 닫히면(onDismiss) 다음 창에 넘김 */
export function useModalTurn(open: boolean): { shown: boolean; onDismiss: () => void } {
  const id = useRef(Symbol('modal')).current;
  const [shown, setShown] = useState(false);
  const has = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const release = useCallback(() => { clearTimeout(timer.current); if (has.current) { has.current = false; endTurn(id); } }, [id]);
  useEffect(() => {
    if (!open) return undefined;
    release(); // 닫히는 중에 다시 열면 차례를 새로 받음
    const leave = takeTurn(id, () => { has.current = true; setShown(true); });
    return () => {
      leave();
      setShown(false);
      if (has.current) timer.current = setTimeout(release, CLOSED_MS);
    };
  }, [open, id, release]);
  return { shown: shown && open, onDismiss: release };
}
