// 로그인 상태 — 공통 인프라. 앱을 켜면 보안 저장소의 갱신 토큰으로 이어서 로그인합니다.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { API_CODE, ApiError, dropSession, hasSavedSession, http, refreshSession, setAuthListeners, type User } from '../api/http';
import { closeSocket, openSocket } from '../socket/socketClient';
import { useToast } from '../components/Toast';

type Status = 'loading' | 'offline' | 'out' | 'in';
type Auth = {
  status: Status; user: User | null; pgmAuth: Set<string>; mobileVerifyRequired: boolean; online: boolean;
  can: (pgmId: string) => boolean; retry: () => void; signOut: () => Promise<void>; mobileVerified: () => void;
};
const Ctx = createContext<Auth | null>(null);
const REASON: Record<string, string> = {
  PWD_CHANGED: '비밀번호가 바뀌어 로그아웃되었습니다.',
  WITHDRAWN: '탈퇴가 끝났습니다. 그동안 이용해 주셔서 고맙습니다.',
  DEVICE_LIMIT: '다른 기기에서 로그인해 로그아웃되었습니다.',
  USER_LOGOUT: '다른 기기에서 이 기기를 로그아웃했습니다.',
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const [status, setStatus] = useState<Status>('loading');
  const [user, setUser] = useState<User | null>(null);
  const [pgmAuth, setPgmAuth] = useState<Set<string>>(new Set());
  const [mobileVerifyRequired, setMobileVerifyRequired] = useState(false);
  const [online, setOnline] = useState(true);
  const inRef = useRef(false);

  const start = useCallback(async () => {
    setStatus('loading');
    if (!(await hasSavedSession())) { setStatus('out'); return; }
    try {
      await refreshSession();
    } catch (e) {
      if (!(e instanceof ApiError) || e.code !== API_CODE.UNAUTHORIZED) setStatus('offline'); // 저장한 로그인은 그대로 둠
    }
  }, []);

  useEffect(() => {
    setAuthListeners({
      onSession: (s) => {
        inRef.current = true;
        setUser(s.user);
        setPgmAuth(new Set(s.pgmAuth));
        setMobileVerifyRequired(s.mobileVerifyRequiredYn === 'Y');
        setStatus('in');
        openSocket((cd) => toast.show(REASON[cd] ?? '로그아웃되었습니다. 다시 로그인해 주세요.'));
      },
      onLost: () => {
        inRef.current = false;
        closeSocket();
        setUser(null);
        setPgmAuth(new Set());
        setMobileVerifyRequired(false);
        setStatus('out');
      },
      onOnline: setOnline,
    });
    void start();
    // 오래 쉬었다 돌아오면 로그인과 화면 권한을 다시 확인
    let left = 0;
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active') left = Date.now();
      else if (inRef.current && left && Date.now() - left > 10 * 60 * 1000) refreshSession().catch(() => {});
    });
    return () => sub.remove();
  }, [start, toast]);

  const signOut = useCallback(async () => {
    await http.post('/aut/lgn/dtl/020000/logout').catch(() => {}); // 통신이 안 돼도 이 기기에서는 로그아웃
    await dropSession();
  }, []);

  const value = useMemo<Auth>(() => ({
    status, user, pgmAuth, mobileVerifyRequired, online, can: (id) => pgmAuth.has(id), retry: () => { void start(); }, signOut, mobileVerified: () => setMobileVerifyRequired(false),
  }), [status, user, pgmAuth, mobileVerifyRequired, online, start, signOut]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export function useAuth(): Auth {
  const v = useContext(Ctx);
  if (!v) throw new Error('AuthProvider 안에서만 씁니다');
  return v;
}
