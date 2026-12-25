// 직원 전용 경로 가드 — 공통 인프라 (D-29, PGM_AREA_CD = STAFF)
// 화면 표시만 막습니다. 실제 차단은 BE(requireAuth + requirePgmAuth + Service 의 STAFF 확인)가 합니다.
// 막을 때의 안내도 로고가 있는 헤더(WebUserLayout) 안에 보입니다(DESIGN_SYSTEM.md §5.1).
import { useNavigate } from 'react-router-dom';
import { useAuth } from './useAuth.js';
import EmptyState from '../components/common/EmptyState.jsx';
import Button from '../components/common/Button.jsx';
import WebUserLayout from '../layouts/WebUserLayout.jsx';
import { LOGIN_PATH, STAFF_HOME_PATH } from './paths.js';

export default function StaffGuard({ children }) {
  const { ready, isLoggedIn, user } = useAuth();
  const navigate = useNavigate();
  if (!ready) return null; // 새로 고침 직후 로그인 복원 중
  if (!isLoggedIn) {
    return (
      <WebUserLayout>
        <EmptyState
          title="로그인이 필요합니다"
          description="공간다원 직원 계정으로 로그인해 주세요."
          action={(
            <Button onClick={() => navigate(LOGIN_PATH, { state: { returnTo: STAFF_HOME_PATH } })}>로그인</Button>
          )}
        />
      </WebUserLayout>
    );
  }
  if (user?.userTypeCd !== 'STAFF') {
    return (
      <WebUserLayout>
        <EmptyState symbol="noWay" title="공간다원 직원만 볼 수 있는 화면입니다" />
      </WebUserLayout>
    );
  }
  return children;
}
