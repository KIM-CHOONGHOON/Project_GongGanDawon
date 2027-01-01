// W_Dawon_AUT_LGN_DTL_020000 — 로그인 (WEB 일반 사용자, 모달)
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_LGN_DTL_020000 (로그인).md
// 화면: ① 로그인 폼 → (기기 한도 초과면) ② 로그아웃할 기기 고르기 → (번호가 해제된 회원이면) ③ 번호 재인증 안내
// 로고·닫기는 공통 Modal 이 그립니다. 입력 중 내용이 사라지지 않게 딤 클릭으로는 닫지 않습니다.
// 로그인 상태(Access 토큰·pgmAuth[])는 공통 인프라 router/useAuth.js 가 보관합니다.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  IconDeviceDesktop,
  IconDeviceLaptop,
  IconDeviceMobile,
  IconDeviceTablet,
  IconEye,
  IconEyeOff,
  IconInfoCircle,
} from '@tabler/icons-react';
import Modal from '../../../components/common/Modal.jsx';
import Button from '../../../components/common/Button.jsx';
import { API_CODE, ApiError } from '../../../api/http.js';
import { signIn, useAuth } from '../../../router/useAuth.js';
import { FIND_ACCOUNT_PATH, HOME_PATH, MEMBER_HOME_PATH, SIGNUP_PATH, STAFF_HOME_PATH } from '../../../router/paths.js';
import { login } from '../../../api/W_Dawon_AUT_LGN_DTL_020000.api.js';
import styles from './W_Dawon_AUT_LGN_DTL_020000.module.css';

const DEVICE_UUID_KEY = 'dawon.deviceUuid';
const DEVICE_LABEL = { PHONE: '휴대전화', TABLET: '태블릿', PC: 'PC' };
const DEVICE_ICON = { PHONE: IconDeviceMobile, TABLET: IconDeviceTablet, PC: IconDeviceLaptop };

// 기기 식별값 — 브라우저마다 한 번 만들어 보관합니다(개인정보 아님). WEB은 서버가 기기 유형을 PC로 고정합니다.
function getDevice() {
  let uuid = null;
  try {
    uuid = localStorage.getItem(DEVICE_UUID_KEY);
    if (!uuid) {
      uuid = crypto.randomUUID();
      localStorage.setItem(DEVICE_UUID_KEY, uuid);
    }
  } catch {
    uuid = crypto.randomUUID();
  }
  const ua = navigator.userAgent;
  const osNm = /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'Unknown';
  return { deviceTypeCd: 'PC', deviceUuid: uuid, deviceNm: `${osNm} 웹 브라우저`, osNm, appVer: 'web', pushToken: null };
}

function errorText(err) {
  if (err instanceof ApiError) return err.message;
  return '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.';
}

/** ① 로그인 폼 */
function LoginForm({ email, setEmail, password, setPassword, loading, error, onSubmit, returnTo }) {
  const [showPw, setShowPw] = useState(false);
  const ready = email.trim().length > 0 && password.length > 0;

  return (
    <form className={styles.section} noValidate onSubmit={onSubmit}>
      <div className={styles.field}>
        <label htmlFor="login-email" className={styles.srOnly}>이메일 주소</label>
        <input
          id="login-email"
          type="email"
          className={styles.input}
          placeholder="이메일 주소"
          autoComplete="username"
          maxLength={100}
          value={email}
          disabled={loading}
          onChange={(e) => setEmail(e.target.value)}
          autoFocus
        />
      </div>

      <div className={styles.pwWrap}>
        <label htmlFor="login-password" className={styles.srOnly}>비밀번호</label>
        <input
          id="login-password"
          type={showPw ? 'text' : 'password'}
          className={`${styles.input} ${styles.pwInput}`}
          placeholder="비밀번호"
          autoComplete="current-password"
          maxLength={128}
          value={password}
          disabled={loading}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button
          type="button"
          className={styles.eye}
          aria-label={showPw ? '비밀번호 숨기기' : '비밀번호 보기'}
          onClick={() => setShowPw((v) => !v)}
        >
          {showPw ? <IconEyeOff size={20} stroke={1.75} aria-hidden="true" /> : <IconEye size={20} stroke={1.75} aria-hidden="true" />}
        </button>
      </div>

      <p className={`${styles.caption} ${styles.muted}`}>이 브라우저에서 90일 동안 로그인이 유지됩니다</p>

      {error && <p className={styles.error} role="alert">{error}</p>}

      <Button type="submit" className={styles.block} disabled={!ready || loading}>
        {loading && <span className={styles.spinner} aria-hidden="true" />}
        {loading ? '로그인하는 중' : '로그인'}
      </Button>

      <div className={styles.findRow}>
        <Link to={`${FIND_ACCOUNT_PATH}?tab=find`} state={{ returnTo }} className={styles.textLink}>이메일 찾기</Link>
        <span className={styles.divider} aria-hidden="true" />
        <Link to={`${FIND_ACCOUNT_PATH}?tab=reset`} state={{ returnTo }} className={styles.textLink}>비밀번호 재설정</Link>
      </div>

      <div className={styles.joinBox}>
        <p className={`${styles.caption} ${styles.muted} ${styles.center}`}>아직 회원이 아닌가요?</p>
        <Link to={SIGNUP_PATH} replace state={{ returnTo }} className={styles.joinButton}>회원 가입</Link>
      </div>
    </form>
  );
}

/** ② 기기 한도 초과 — 로그아웃할 기기 고르기 */
function DeviceLimit({ deviceLimit, selectedId, setSelectedId, loading, error, onConfirm, onCancel }) {
  const typeLabel = DEVICE_LABEL[deviceLimit.deviceTypeCd] || '같은 종류의 기기';
  const Icon = DEVICE_ICON[deviceLimit.deviceTypeCd] || IconDeviceDesktop;

  return (
    <section className={styles.section} aria-labelledby="device-limit-title">
      <div className={styles.headText}>
        <h3 id="device-limit-title" className={styles.h2}>로그인할 기기를 정해 주세요</h3>
        <p className={styles.bodyMuted}>
          {typeLabel}는 {deviceLimit.limitCnt}대까지 로그인할 수 있습니다. 로그아웃할 기기를 고르면 이 브라우저로 로그인합니다.
        </p>
      </div>

      <div className={styles.deviceList} role="radiogroup" aria-label="로그아웃할 기기">
        {deviceLimit.sessions.map((s) => {
          const checked = selectedId === s.sessionId;
          return (
            <label key={s.sessionId} className={`${styles.deviceRow} ${checked ? styles.deviceRowChecked : ''}`}>
              <input
                type="radio"
                name="logout-device"
                className={styles.radio}
                value={s.sessionId}
                checked={checked}
                disabled={loading}
                onChange={() => setSelectedId(s.sessionId)}
              />
              <Icon size={24} stroke={1.75} className={styles.deviceIcon} aria-hidden="true" />
              <span className={styles.deviceText}>
                <span className={styles.strong}>{s.deviceNm || `${typeLabel} 기기`}</span>
                <span className={`${styles.caption} ${styles.muted} ${styles.nums}`}>
                  {typeLabel}
                  {s.lastUseDt ? ` · 최근 사용 ${String(s.lastUseDt).slice(0, 16)}` : ''}
                </span>
              </span>
            </label>
          );
        })}
      </div>

      {error && <p className={styles.error} role="alert">{error}</p>}

      <div className={styles.actions}>
        <Button variant="danger" className={styles.block} disabled={!selectedId || loading} onClick={onConfirm}>
          {loading && <span className={styles.spinner} aria-hidden="true" />}
          {loading ? '로그인하는 중' : '로그아웃하고 로그인'}
        </Button>
        <Button variant="text" className={`${styles.block} ${styles.goldText}`} disabled={loading} onClick={onCancel}>취소</Button>
      </div>
    </section>
  );
}

/** ③ 휴대전화 번호 재인증 안내 (다른 회원이 같은 번호로 인증해 이 계정의 번호가 해제됨) */
function Reverify({ onVerify, onLater }) {
  return (
    <section className={`${styles.section} ${styles.centerBox}`} aria-labelledby="reverify-title">
      <IconInfoCircle size={40} stroke={1.5} className={styles.infoIcon} aria-hidden="true" />
      <div className={styles.headText}>
        <h3 id="reverify-title" className={styles.h2}>휴대전화 번호를 다시 인증해 주세요</h3>
        <p className={styles.bodyMuted}>다른 회원이 같은 번호로 인증해 이 계정의 번호가 해제되었습니다.</p>
      </div>
      <div className={styles.actions}>
        <Button className={styles.block} onClick={onVerify}>번호 인증하기</Button>
        <Button variant="text" className={`${styles.block} ${styles.goldText}`} onClick={onLater}>나중에 하기</Button>
      </div>
    </section>
  );
}

export default function W_Dawon_AUT_LGN_DTL_020000() {
  const navigate = useNavigate();
  const location = useLocation();
  const auth = useAuth();
  const returnTo = typeof location.state?.returnTo === 'string' ? location.state.returnTo : null;

  const [view, setView] = useState('form'); // form | device | reverify
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [deviceLimit, setDeviceLimit] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const loggedInHere = useRef(false);

  // 로그인을 마친 뒤 이동 (2026-12-25)
  // - 공간다원 직원(USER_TYPE_CD='STAFF'): 직원 전용 홈 W_Dawon_HOM_STF_DSH_030000.
  //   단, 직원·관리자 화면이나 친구·대화·일정·프로젝트 화면에서 로그인하러 왔으면 그 화면으로 돌아갑니다 (D-65).
  // - 그 밖의 회원: 들어오기 전 화면. 공간다원 홈에서 로그인했으면 회원 홈 (2027-01-01, D-65)
  const goAfterLogin = useCallback((user) => {
    if (user?.userTypeCd === 'STAFF') {
      const backToStaffArea = returnTo && /^\/web\/(admin\/dawon|dawon\/(hom\/stf|mbr|cht|tsk|prj))\//.test(returnTo);
      navigate(backToStaffArea ? returnTo : STAFF_HOME_PATH, { replace: true });
      return;
    }
    const fromHome = !returnTo || returnTo === '/' || /^\/(#|\?)/.test(returnTo) || returnTo.startsWith(HOME_PATH);
    navigate(fromHome ? MEMBER_HOME_PATH : returnTo, { replace: true });
  }, [navigate, returnTo]);

  // 닫기(취소): 들어오기 전 화면, 주소로 바로 들어왔으면 홈
  const close = useCallback(() => {
    if (returnTo) navigate(returnTo, { replace: true });
    else if (location.key !== 'default') navigate(-1);
    else navigate(HOME_PATH, { replace: true });
  }, [location.key, navigate, returnTo]);

  // 이미 로그인한 상태로 이 주소에 들어오면 바로 돌려보냄
  useEffect(() => {
    if (auth.ready && auth.isLoggedIn && !loggedInHere.current) goAfterLogin(auth.user);
  }, [auth.ready, auth.isLoggedIn, auth.user, goAfterLogin]);

  const doLogin = async (revokeSessionId) => {
    setError('');
    setLoading(true);
    try {
      const data = await login({ email: email.trim(), password, device: getDevice(), revokeSessionId });
      loggedInHere.current = true;
      signIn(data);
      setPassword('');
      if (data.mobileVerifyRequiredYn === 'Y') setView('reverify');
      else goAfterLogin(data.user);
    } catch (err) {
      if (err instanceof ApiError && err.code === API_CODE.CONFLICT && err.data?.deviceLimit) {
        setDeviceLimit(err.data.deviceLimit);
        setSelectedId(null);
        setView('device');
      } else if (err instanceof ApiError && err.detailCd === 'REVOKE_SESSION_INVALID') {
        // 고른 기기가 그새 로그아웃된 경우 등 — 처음부터 다시
        setView('form');
        setError(err.message);
      } else {
        setError(errorText(err));
      }
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password || loading) return;
    doLogin(null);
  };

  const cancelDevice = () => {
    setView('form');
    setDeviceLimit(null);
    setSelectedId(null);
    setError('');
  };

  return (
    <Modal open title={view === 'form' ? '로그인' : undefined} onClose={close} closeOnDim={false}>
      {view === 'form' && (
        <LoginForm
          email={email}
          setEmail={setEmail}
          password={password}
          setPassword={setPassword}
          loading={loading}
          error={error}
          onSubmit={onSubmit}
          returnTo={returnTo}
        />
      )}
      {view === 'device' && deviceLimit && (
        <DeviceLimit
          deviceLimit={deviceLimit}
          selectedId={selectedId}
          setSelectedId={setSelectedId}
          loading={loading}
          error={error}
          onConfirm={() => doLogin(selectedId)}
          onCancel={cancelDevice}
        />
      )}
      {view === 'reverify' && (
        <Reverify
          onVerify={() => navigate(`${FIND_ACCOUNT_PATH}?tab=mobile`, { replace: true, state: { returnTo } })}
          onLater={() => goAfterLogin(auth.user)}
        />
      )}
    </Modal>
  );
}
