// 로그인한 회원만 보는 화면 감싸기 — 공통 인프라 (2027-01-01, D-64). 로그인하면 지금 주소로 돌아옵니다.
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../router/useAuth.js';
import { LOGIN_PATH } from '../../router/paths.js';
import Button from './Button.jsx';
import EmptyState from './EmptyState.jsx';

export default function LoginRequired({ children }) {
  const { ready, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  if (!ready) return null;
  if (isLoggedIn) return children;
  return <EmptyState title="로그인이 필요합니다" action={<Button onClick={() => navigate(LOGIN_PATH, { state: { returnTo: `${pathname}${search}` } })}>로그인</Button>} />;
}
