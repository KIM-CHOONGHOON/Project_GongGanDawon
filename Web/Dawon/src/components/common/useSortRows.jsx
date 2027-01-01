// 표 행 순서 바꾸기 — 공통 인프라 (관리 화면, 2027-01-01, D-65)
// 위·아래 버튼으로 옮기고 "순서 저장"을 눌러야 저장됩니다. 키보드로도 쓸 수 있게 끌어 놓기 대신 버튼을 씁니다.
import { useEffect, useState } from 'react';
import { IconArrowDown, IconArrowUp } from '@tabler/icons-react';
import ui from './AdminPage.module.css';

/** rows: 서버 목록(새로 읽으면 순서도 되돌아감), idOf: 행 → ID */
export function useSortRows(rows, idOf) {
  const [order, setOrder] = useState(rows);
  useEffect(() => setOrder(rows), [rows]);
  const move = (i, d) => setOrder((prev) => { const next = [...prev]; [next[i], next[i + d]] = [next[i + d], next[i]]; return next; });
  const changed = order.length === rows.length && order.some((r, i) => idOf(r) !== idOf(rows[i]));
  return { order, changed, move, reset: () => setOrder(rows), ids: order.map(idOf) };
}

export function MoveButtons({ index, count, name, onMove }) {
  return (
    <span className={ui.nowrap}>
      <button type="button" className={ui.moveBtn} disabled={index === 0} aria-label={`${name} 위로`} onClick={() => onMove(index, -1)}><IconArrowUp size={18} /></button>
      <button type="button" className={ui.moveBtn} disabled={index === count - 1} aria-label={`${name} 아래로`} onClick={() => onMove(index, 1)}><IconArrowDown size={18} /></button>
    </span>
  );
}
