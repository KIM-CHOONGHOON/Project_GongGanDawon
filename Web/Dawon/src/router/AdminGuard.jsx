// 관리자 경로 가드 — 공통 인프라
// 화면 표시만 막습니다. 실제 차단은 BE(requireAdmin + requirePgmAuth + STAFF 확인)가 합니다(docs/Web/README.md §5).
import { useAuth } from './useAuth.js';
import EmptyState from '../components/common/EmptyState.jsx';

export default function AdminGuard({ children }) {
  const { user } = useAuth();
  const isAdmin = user && user.userRoleCd === 'ADMIN' && user.userTypeCd === 'STAFF';
  if (!isAdmin) {
    return (
      <EmptyState
        mascot="watch"
        title="관리자만 볼 수 있는 화면입니다"
        description="공간다원 직원 관리자 계정으로 로그인해 주세요."
      />
    );
  }
  return children;
}
