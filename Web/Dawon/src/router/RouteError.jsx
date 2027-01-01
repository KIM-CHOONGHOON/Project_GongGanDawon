// 화면 오류 안내 — 공통 인프라 (2027-01-01, D-69)
// 화면을 그리다 오류가 나면 개발용 영문 화면 대신 이 안내를 보입니다. 오류 내용은 브라우저 기록(console)에만 남깁니다.
import { useEffect } from 'react';
import { useRouteError } from 'react-router-dom';
import BrandLogo from '../components/common/BrandLogo.jsx';
import Button from '../components/common/Button.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { HOME_PATH } from './paths.js';
import styles from './RouteError.module.css';

// 새 버전을 올리면 이전 화면 조각 파일이 없어져 불러오지 못함 → 한 번만 새로 고침
const CHUNK_RE = /dynamically imported module|Importing a module script failed|error loading dynamically|Unable to preload CSS/i;
const RELOAD_KEY = 'dw_chunk_reload';

export default function RouteError() {
  const error = useRouteError();
  const isChunk = CHUNK_RE.test(error?.message ?? '');
  // 방금(10초 안에) 새로 고쳤는데도 같은 오류면 안내를 보임 — 계속 새로 고치지 않게 함
  const reloading = isChunk && navigator.onLine && Date.now() - Number(sessionStorage.getItem(RELOAD_KEY) ?? 0) > 10 * 1000;
  useEffect(() => {
    if (!reloading) return;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
    window.location.reload();
  }, [reloading]);
  useEffect(() => { console.error('[화면 오류]', error); }, [error]);

  if (reloading) return null;
  return (
    <div className={styles.page}>
      <header className={styles.head}><a href={HOME_PATH}><BrandLogo /></a></header>
      <main className={styles.body} role="alert">
        <EmptyState
          symbol="noScreen"
          title="화면을 보여 주지 못했습니다"
          description="잠시 뒤 다시 시도해 주세요. 계속되면 공간다원(031-979-3457)으로 알려 주세요."
          action={(
            <div className={styles.actions}>
              <Button onClick={() => window.location.reload()}>다시 시도</Button>
              {/* 오류가 난 화면 상태를 버리도록 주소를 새로 엶 */}
              <Button variant="secondary" onClick={() => window.location.assign(HOME_PATH)}>공간다원 홈</Button>
            </div>
          )}
        />
      </main>
    </div>
  );
}
