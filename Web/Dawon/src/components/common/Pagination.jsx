// 페이지네이션 — 공통 인프라 (DESIGN_SYSTEM.md §7.2: 현재 페이지 #D99B52 배경 + 흰 글자, 페이지 크기 20/50/100)
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import styles from './Pagination.module.css';

export const PAGE_SIZES = [20, 50, 100];

export default function Pagination({ page, size, totalCnt, onChange }) {
  const last = Math.max(1, Math.ceil((totalCnt || 0) / size));
  const start = Math.max(1, Math.min(page - 2, last - 4));
  const pages = [];
  for (let p = start; p <= Math.min(last, start + 4); p += 1) pages.push(p);
  return (
    <div className={styles.wrap}>
      <span className={styles.total}>총 {Number(totalCnt || 0).toLocaleString('ko-KR')}건</span>
      <div className={styles.pages}>
        <button type="button" className={styles.btn} disabled={page <= 1} onClick={() => onChange({ page: page - 1, size })} aria-label="이전 페이지">
          <IconChevronLeft size={18} />
        </button>
        {pages.map((p) => (
          <button
            key={p}
            type="button"
            className={[styles.btn, p === page ? styles.current : ''].join(' ')}
            aria-current={p === page ? 'page' : undefined}
            onClick={() => onChange({ page: p, size })}
          >
            {p}
          </button>
        ))}
        <button type="button" className={styles.btn} disabled={page >= last} onClick={() => onChange({ page: page + 1, size })} aria-label="다음 페이지">
          <IconChevronRight size={18} />
        </button>
      </div>
      <select className={styles.size} value={size} onChange={(e) => onChange({ page: 1, size: Number(e.target.value) })} aria-label="페이지 크기">
        {PAGE_SIZES.map((s) => <option key={s} value={s}>{s}건</option>)}
      </select>
    </div>
  );
}
