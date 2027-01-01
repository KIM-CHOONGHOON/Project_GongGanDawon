// 화면 불러오는 중 — 공통 인프라 (2027-01-01, D-69)
// 나눠 둔 화면 코드를 받는 동안 그 자리에 보입니다. 금방 끝나면 깜빡이지 않도록 0.4초 뒤부터 나타납니다.
import { Suspense } from 'react';
import EmptyState from './EmptyState.jsx';
import styles from './PageLoading.module.css';

export default function PageLoading({ children }) {
  return (
    <Suspense fallback={<div className={styles.wrap} role="status"><EmptyState description="화면을 불러오는 중입니다" /></div>}>
      {children}
    </Suspense>
  );
}
