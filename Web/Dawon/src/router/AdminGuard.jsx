// 관리자 경로 가드 — 공통 인프라
// 화면 표시만 막습니다. 실제 차단은 BE(requireAdmin + requirePgmAuth + STAFF 확인)가 합니다(docs/Web/README.md §5).
// 2026-12-25: 로그인 복원 전에는 아무것도 그리지 않고, 막을 때의 안내는 로고가 있는 헤더(WebUserLayout) 안에 보입니다.
import { useAuth } from './useAuth.js';
import EmptyState from '../components/common/EmptyState.jsx';
import WebUserLayout from '../layouts/WebUserLayout.jsx';

export default function AdminGuard({ children }) {
  const { ready, user } = useAuth();
  if (!ready) return null;
  const isAdmin = user && user.userRoleCd === 'ADMIN' && user.userTypeCd === 'STAFF';
  if (!isAdmin) {
    return (
      <WebUserLayout>
        <EmptyState
          symbol="noWay"
          title="관리자만 볼 수 있는 화면입니다"
          description="공간다원 직원 관리자 계정으로 로그인해 주세요."
        />
      </WebUserLayout>
    );
  }
  return children;
}
