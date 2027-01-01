// W_Dawon_AUT_LGN_UPD_020100 — 이메일 찾기·비밀번호 변경 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_LGN_UPD_020100 (이메일 찾기·비밀번호 변경).md · 2027-01-01 작성 (D-62)
// 탭: 로그인 전 = 이메일 찾기·비밀번호 재설정 / 로그인 후 = 비밀번호 변경·휴대전화 변경·비밀번호 재설정. 주소 ?tab=find|reset|change|mobile
// 찾기·재설정은 가입하지 않은 번호에도 같은 안내를 보여 줍니다(가입 여부를 알리지 않음).
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { IconCircleCheck, IconEye, IconEyeOff } from '@tabler/icons-react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import { API_CODE, refreshSession } from '../../../api/http.js';
import { useAuth } from '../../../router/useAuth.js';
import { DEVICE_PATH, LOGIN_PATH, PROFILE_PATH } from '../../../router/paths.js';
import {
  changeMobile, changePassword, findEmail, resetPassword, sendSmsCode, verifySmsCode,
} from '../../../api/W_Dawon_AUT_LGN_UPD_020100.api.js';
import styles from './W_Dawon_AUT_LGN_UPD_020100.module.css';

const TAB_NM = { find: '이메일 찾기', reset: '비밀번호 재설정', change: '비밀번호 변경', mobile: '휴대전화 변경' };
const SENT_ANY = '가입한 번호라면 인증번호가 도착합니다';
const TOKEN_EXPIRED = 'AUT_E_0016';
const CODE_LEN = 6;
const MOBILE_RE = /^01[016789]\d{7,8}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const onlyDigits = (v) => v.replace(/\D/g, '');
const pwRuleOk = (pw) => pw.length >= 8 && pw.length <= 64 && /[A-Za-z]/.test(pw) && /\d/.test(pw);

function formatMmSs(sec) {
  const s = Math.max(0, sec);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

/** 비밀번호 이력에 남길 기기 이름 */
function getDevice() {
  const ua = navigator.userAgent;
  const osNm = /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'Unknown';
  return { deviceNm: `${osNm} 웹 브라우저`, osNm, appVer: 'web' };
}

/** 휴대전화 인증 — 번호 입력 → 인증번호 6자리 → 인증 토큰 */
function MobileVerify({ purposeCd, sentText, mobile, setMobile, verifyToken, setVerifyToken }) {
  const [smsAuthId, setSmsAuthId] = useState(null);
  const [expireAt, setExpireAt] = useState(0);
  const [resendAt, setResendAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [code, setCode] = useState(Array(CODE_LEN).fill(''));
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [sendError, setSendError] = useState('');
  const [codeError, setCodeError] = useState('');
  const boxRefs = useRef([]);

  const verified = Boolean(verifyToken);
  const remainSec = Math.ceil((expireAt - now) / 1000);
  const resendSec = Math.ceil((resendAt - now) / 1000);
  const expired = Boolean(smsAuthId) && !verified && remainSec <= 0;
  const mobileValid = MOBILE_RE.test(mobile);

  // 남은 시간·재발송 대기 카운트다운
  useEffect(() => {
    if (!smsAuthId || verified) return undefined;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [smsAuthId, verified]);

  const send = async () => {
    if (!mobileValid || sending) return;
    setSending(true);
    setSendError('');
    setCodeError('');
    try {
      const data = await sendSmsCode({ purposeCd, mobileNo: mobile });
      const t = Date.now();
      setSmsAuthId(data.smsAuthId);
      setExpireAt(t + (data.expireSec ?? 180) * 1000);
      setResendAt(t + (data.resendAfterSec ?? 60) * 1000);
      setNow(t);
      setCode(Array(CODE_LEN).fill(''));
      setTimeout(() => boxRefs.current[0]?.focus(), 0);
    } catch (err) {
      setSendError(err.message || '잠시 후 다시 시도해 주세요.');
    } finally {
      setSending(false);
    }
  };

  const verify = async (fullCode) => {
    if (verifying || expired) return;
    setVerifying(true);
    setCodeError('');
    try {
      const data = await verifySmsCode({ purposeCd, smsAuthId, code: fullCode });
      setVerifyToken(data.verifyToken);
    } catch (err) {
      if (err.code === API_CODE.BAD_REQUEST && err.data?.remainCnt != null) {
        setCodeError(`인증번호가 맞지 않습니다 (남은 횟수 ${err.data.remainCnt}회)`);
      } else if (err.code === API_CODE.FORBIDDEN || err.code === API_CODE.NOT_FOUND) {
        setCodeError(`${err.message || '인증번호를 사용할 수 없습니다.'} 다시 받기를 눌러 주세요.`);
      } else {
        setCodeError(err.message || '인증번호를 확인하지 못했습니다.');
      }
      setCode(Array(CODE_LEN).fill(''));
      setTimeout(() => boxRefs.current[0]?.focus(), 0);
    } finally {
      setVerifying(false);
    }
  };

  const setDigits = (startIdx, digits) => {
    const next = [...code];
    digits.split('').slice(0, CODE_LEN - startIdx).forEach((d, i) => { next[startIdx + i] = d; });
    setCode(next);
    const filled = next.join('');
    const focusIdx = Math.min(startIdx + digits.length, CODE_LEN - 1);
    boxRefs.current[focusIdx]?.focus();
    if (filled.length === CODE_LEN && next.every((d) => d !== '')) verify(filled);
  };

  const onBoxChange = (idx, value) => {
    const digits = onlyDigits(value);
    if (!digits) {
      const next = [...code];
      next[idx] = '';
      setCode(next);
      return;
    }
    setDigits(idx, digits);
  };

  const onBoxKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !code[idx] && idx > 0) boxRefs.current[idx - 1]?.focus();
  };

  return (
    <div className={styles.section}>
      <div className={styles.inline}>
        <label htmlFor="upd-mobile" className="sr-only">휴대전화 번호</label>
        <input
          id="upd-mobile"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          maxLength={11}
          placeholder="휴대전화 번호 (- 없이 입력)"
          className={styles.input}
          value={mobile}
          readOnly={verified}
          onChange={(e) => setMobile(onlyDigits(e.target.value))}
        />
        {!verified && (
          <Button
            variant="secondary"
            className={styles.inlineButton}
            disabled={!mobileValid || sending || (Boolean(smsAuthId) && resendSec > 0)}
            onClick={send}
          >
            {smsAuthId ? '다시 받기' : '인증번호 받기'}
          </Button>
        )}
      </div>
      {sendError && <p className={styles.error} role="alert">{sendError}</p>}

      {smsAuthId && (
        <div className={styles.codeArea}>
          {!verified && (
            <div className={styles.codeHead}>
              <span className={styles.caption}>{sentText}</span>
              <span className={`${styles.caption} ${styles.timer} ${remainSec < 60 ? styles.timerUrgent : ''}`}>
                남은 시간 {formatMmSs(remainSec)}
              </span>
            </div>
          )}
          <div className={styles.codeBoxes} role="group" aria-label="인증번호 6자리 입력">
            {code.map((d, idx) => (
              <input
                // eslint-disable-next-line react/no-array-index-key
                key={idx}
                ref={(el) => { boxRefs.current[idx] = el; }}
                type="text"
                inputMode="numeric"
                autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                maxLength={CODE_LEN}
                aria-label={`인증번호 ${idx + 1}번째 자리`}
                className={styles.codeBox}
                value={d}
                disabled={verified || expired || verifying}
                onChange={(e) => onBoxChange(idx, e.target.value)}
                onKeyDown={(e) => onBoxKeyDown(idx, e)}
                onFocus={(e) => e.target.select()}
              />
            ))}
          </div>
          <div className={styles.codeFoot}>
            {verified ? (
              <p className={styles.success}>
                <IconCircleCheck size={16} aria-hidden="true" /> 인증되었습니다
              </p>
            ) : expired ? (
              <p className={styles.error} role="alert">인증 시간이 지났습니다. 다시 받기를 눌러 주세요.</p>
            ) : codeError ? (
              <p className={styles.error} role="alert">{codeError}</p>
            ) : (
              <span />
            )}
            {!verified && resendSec > 0 && (
              <span className={`${styles.caption} ${styles.muted}`}>다시 받기 ({resendSec}초)</span>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

function PasswordField({ id, label, value, onChange, autoComplete, disabled }) {
  const [show, setShow] = useState(false);
  const Eye = show ? IconEyeOff : IconEye;
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.caption}>{label}</label>
      <div className={styles.pwWrap}>
        <input id={id} type={show ? 'text' : 'password'} className={`${styles.input} ${styles.pwInput}`} maxLength={128}
          autoComplete={autoComplete} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} />
        <button type="button" className={styles.eye} aria-label={`${label} ${show ? '숨기기' : '보기'}`} onClick={() => setShow((v) => !v)}>
          <Eye size={20} stroke={1.75} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/** 새 비밀번호 + 확인 */
function NewPassword({ pw, setPw, confirm, setConfirm, disabled }) {
  return (
    <>
      <PasswordField id="upd-new" label="새 비밀번호" autoComplete="new-password" value={pw} onChange={setPw} disabled={disabled} />
      <p className={pwRuleOk(pw) ? styles.success : `${styles.hint} ${styles.muted}`}>8~64자, 영문과 숫자를 함께 사용</p>
      <PasswordField id="upd-confirm" label="새 비밀번호 확인" autoComplete="new-password" value={confirm} onChange={setConfirm} disabled={disabled} />
      {confirm && confirm !== pw && <p className={styles.error} role="alert">비밀번호가 서로 다릅니다</p>}
    </>
  );
}

function Done({ title, children, action }) {
  return (
    <div className={`${styles.section} ${styles.done}`} role="status">
      <IconCircleCheck size={48} stroke={1.5} className={styles.doneIcon} aria-hidden="true" />
      <h2 className={styles.h2}>{title}</h2>
      <p className={styles.body}>{children}</p>
      {action}
    </div>
  );
}

/** 저장 요청 공통 — 인증 시간이 지났으면 휴대전화 인증부터 다시 */
function useSubmit(resetVerify) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run = async (job) => {
    setBusy(true);
    setError('');
    try {
      await job();
    } catch (err) {
      if (err.detailCd === TOKEN_EXPIRED) resetVerify?.();
      setError(err.message || '잠시 후 다시 시도해 주세요.');
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, run };
}

/** 인증 상태 — again 이 바뀌면 인증 입력을 처음부터 다시 그립니다 */
function useMobileVerify() {
  const [mobile, setMobile] = useState('');
  const [verifyToken, setVerifyToken] = useState('');
  const [again, setAgain] = useState(0);
  const reset = () => { setVerifyToken(''); setAgain((n) => n + 1); };
  return { mobile, verifyToken, reset, props: { key: again, mobile, setMobile, verifyToken, setVerifyToken } };
}

function FindEmail({ loginState }) {
  const v = useMobileVerify();
  const [email, setEmail] = useState('');
  const { busy, error, run } = useSubmit(v.reset);
  const { key, ...props } = v.props;
  if (email) {
    return (
      <Done title="가입한 이메일을 찾았습니다" action={<Link to={LOGIN_PATH} state={loginState} className={styles.linkButton}>로그인</Link>}>
        <strong className={styles.found}>{email}</strong>
      </Done>
    );
  }
  return (
    <div className={styles.section}>
      <p className={styles.body}>가입할 때 인증한 휴대전화 번호로 이메일을 찾습니다.</p>
      <MobileVerify key={key} purposeCd="FIND_EMAIL" sentText={SENT_ANY} {...props} />
      {error && <p className={styles.error} role="alert">{error}</p>}
      <Button className={styles.block} disabled={!v.verifyToken || busy}
        onClick={() => run(async () => setEmail((await findEmail({ verifyToken: v.verifyToken })).emailMasked))}>이메일 찾기</Button>
    </div>
  );
}

function ResetPassword({ loginState }) {
  const v = useMobileVerify();
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [done, setDone] = useState(false);
  const { busy, error, run } = useSubmit(v.reset);
  const { key, ...props } = v.props;
  if (done) {
    return (
      <Done title="비밀번호를 바꿨습니다" action={<Link to={LOGIN_PATH} state={loginState} className={styles.linkButton}>로그인</Link>}>
        모든 기기에서 로그아웃했습니다. 새 비밀번호로 로그인해 주세요.
      </Done>
    );
  }
  const ready = v.verifyToken && EMAIL_RE.test(email.trim()) && pwRuleOk(pw) && confirm === pw;
  const submit = (e) => {
    e.preventDefault();
    if (!ready || busy) return;
    run(async () => {
      await resetPassword({ verifyToken: v.verifyToken, email: email.trim(), newPassword: pw, device: getDevice() });
      setDone(true);
      await refreshSession().catch(() => {}); // 로그인한 채로 재설정했으면 이 기기도 로그인 전으로
    });
  };
  return (
    <form className={styles.section} noValidate onSubmit={submit}>
      <div className={styles.field}>
        <label htmlFor="upd-email" className={styles.caption}>이메일 (로그인 ID)</label>
        <input id="upd-email" type="email" className={styles.input} autoComplete="username" maxLength={100} value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <MobileVerify key={key} purposeCd="RESET_PWD" sentText={SENT_ANY} {...props} />
      {v.verifyToken && <NewPassword pw={pw} setPw={setPw} confirm={confirm} setConfirm={setConfirm} disabled={busy} />}
      {error && <p className={styles.error} role="alert">{error}</p>}
      <Button type="submit" className={styles.block} disabled={!ready || busy}>비밀번호 재설정</Button>
    </form>
  );
}

function ChangePassword() {
  const [cur, setCur] = useState('');
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [done, setDone] = useState(null);
  const { busy, error, run } = useSubmit();
  if (done) {
    return (
      <Done title="비밀번호를 바꿨습니다" action={<Link to={DEVICE_PATH} className={styles.linkButton}>로그인 기기 보기</Link>}>
        {done.revokedCnt ? `이 기기를 뺀 ${done.revokedCnt}대에서 로그아웃했습니다.` : '다음 로그인부터 새 비밀번호를 사용해 주세요.'}
      </Done>
    );
  }
  const ready = cur && pwRuleOk(pw) && confirm === pw;
  const submit = (e) => {
    e.preventDefault();
    if (ready && !busy) run(async () => setDone(await changePassword({ currentPassword: cur, newPassword: pw })));
  };
  return (
    <form className={styles.section} noValidate onSubmit={submit}>
      <p className={styles.body}>바꾸면 이 기기를 뺀 다른 기기에서 모두 로그아웃됩니다.</p>
      <PasswordField id="upd-current" label="현재 비밀번호" autoComplete="current-password" value={cur} onChange={setCur} disabled={busy} />
      <NewPassword pw={pw} setPw={setPw} confirm={confirm} setConfirm={setConfirm} disabled={busy} />
      {error && <p className={styles.error} role="alert">{error}</p>}
      <Button type="submit" className={styles.block} disabled={!ready || busy}>비밀번호 변경</Button>
    </form>
  );
}

function ChangeMobile({ required }) {
  const v = useMobileVerify();
  const [cur, setCur] = useState('');
  const [done, setDone] = useState('');
  const { busy, error, run } = useSubmit(v.reset);
  const { key, ...props } = v.props;
  if (done) {
    return (
      <Done title="휴대전화 번호를 저장했습니다" action={<Link to={PROFILE_PATH} className={styles.linkButton}>내 정보 보기</Link>}>{done}</Done>
    );
  }
  const ready = v.verifyToken && cur;
  const submit = (e) => {
    e.preventDefault();
    if (!ready || busy) return;
    run(async () => {
      setDone((await changeMobile({ verifyToken: v.verifyToken, mobileNo: v.mobile, currentPassword: cur })).mobileMasked);
      await refreshSession().catch(() => {}); // 번호 재인증이 필요하다는 표시를 지움
    });
  };
  return (
    <form className={styles.section} noValidate onSubmit={submit}>
      <p className={styles.body}>{required ? '다른 회원이 같은 번호로 인증해 이 계정의 번호가 해제되었습니다. 휴대전화 번호를 다시 인증해 주세요.' : '새 휴대전화 번호를 인증해 주세요.'}</p>
      <MobileVerify key={key} purposeCd="CHANGE_MOBILE" sentText="인증번호를 보냈습니다" {...props} />
      {v.verifyToken && <PasswordField id="upd-current" label="현재 비밀번호" autoComplete="current-password" value={cur} onChange={setCur} disabled={busy} />}
      {error && <p className={styles.error} role="alert">{error}</p>}
      <Button type="submit" className={styles.block} disabled={!ready || busy}>휴대전화 번호 저장</Button>
    </form>
  );
}

export default function W_Dawon_AUT_LGN_UPD_020100() {
  const { ready, isLoggedIn, mobileVerifyRequiredYn } = useAuth();
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  if (!ready) return null;

  const want = params.get('tab');
  const needLogin = !isLoggedIn && ['change', 'mobile'].includes(want);
  const tabs = isLoggedIn ? ['change', 'mobile', 'reset'] : ['find', 'reset'];
  // 재설정을 마치면 로그인이 끝나 탭 목록이 바뀌어도 완료 화면(reset)은 그대로 남습니다
  const first = isLoggedIn && mobileVerifyRequiredYn === 'Y' ? 'mobile' : tabs[0];
  const tab = tabs.includes(want) ? want : first;
  const loginState = { returnTo: location.state?.returnTo };

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>{isLoggedIn ? '비밀번호·휴대전화 변경' : '이메일 찾기·비밀번호 재설정'}</h1>
      <Card className={styles.card}>
        <div className={styles.tabs} role="tablist" aria-label="기능 선택">
          {tabs.map((cd) => (
            <button key={cd} type="button" role="tab" aria-selected={tab === cd} className={`${styles.tab} ${tab === cd ? styles.tabOn : ''}`}
              onClick={() => setParams({ tab: cd }, { replace: true, state: location.state })}>{TAB_NM[cd]}</button>
          ))}
        </div>
        {needLogin && (
          <p className={styles.error} role="alert">
            {TAB_NM[want]}은 로그인한 뒤에 할 수 있습니다.{' '}
            <Link to={LOGIN_PATH} state={{ returnTo: `${location.pathname}${location.search}` }} className={styles.textLink}>로그인</Link>
          </p>
        )}
        {tab === 'find' && <FindEmail loginState={loginState} />}
        {tab === 'reset' && <ResetPassword loginState={loginState} />}
        {tab === 'change' && <ChangePassword />}
        {tab === 'mobile' && <ChangeMobile required={mobileVerifyRequiredYn === 'Y'} />}
      </Card>
    </div>
  );
}
