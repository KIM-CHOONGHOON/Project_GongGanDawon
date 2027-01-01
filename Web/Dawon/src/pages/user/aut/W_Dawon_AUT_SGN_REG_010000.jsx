// W_Dawon_AUT_SGN_REG_010000 — 회원 가입 (WEB 일반 사용자, 모달)
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_SGN_REG_010000 (회원 가입).md
// 단계: 1 약관 동의 → 2 휴대전화 인증 → 3 계정 정보 → 완료
// 로고·제목·닫기는 공통 Modal 이 그립니다. 입력 중 내용이 사라지지 않게 딤 클릭으로는 닫지 않습니다.
// 가입이 끝나면 refreshSession() 으로 로그인 상태와 허용 화면(pgmAuth[])을 바로 받습니다 (2027-01-01, D-61).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { IconCheck, IconCircleCheck, IconConfetti, IconEye, IconEyeOff } from '@tabler/icons-react';
import Modal from '../../../components/common/Modal.jsx';
import Button from '../../../components/common/Button.jsx';
import TermsDoc from '../../../components/common/TermsDoc.jsx';
import { API_CODE, refreshSession } from '../../../api/http.js';
import { HOME_PATH, LOGIN_PATH, MEMBER_HOME_PATH } from '../../../router/paths.js';
import { checkEmail, fetchInvite, fetchTerms, fetchTermsView, join, sendSmsCode, verifySmsCode } from '../../../api/W_Dawon_AUT_SGN_REG_010000.api.js';
import styles from './W_Dawon_AUT_SGN_REG_010000.module.css';

const STEPS = [
  { num: 1, label: '약관 동의' },
  { num: 2, label: '휴대전화 인증' },
  { num: 3, label: '계정 정보' },
];

// 약관 항목 (AGREE_TYPE). 버전과 본문은 서버가 지금 시행 중인 약관으로 내려 줍니다. AGE14 는 문서가 없는 확인 문구입니다.
const TERMS = [
  { cd: 'TERMS', label: '서비스 이용약관', required: true },
  { cd: 'PRIVACY', label: '개인정보 수집·이용', required: true },
  { cd: 'AGE14', label: '만 14세 이상입니다', required: true },
  { cd: 'MARKETING', label: '마케팅 정보 수신', required: false },
];

const CODE_LEN = 6;
const MOBILE_RE = /^01[016789]\d{7,8}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DEVICE_UUID_KEY = 'dawon.deviceUuid';

const onlyDigits = (v) => v.replace(/\D/g, '');

function formatMmSs(sec) {
  const s = Math.max(0, sec);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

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

/** 비밀번호 규칙: 8~64자, 영문·숫자 포함, 이메일·휴대전화와 같은 문자열 금지 (MD §1) */
function checkPassword(pw, email, mobile) {
  if (pw.length < 8 || pw.length > 64) return false;
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return false;
  if (email && pw.toLowerCase() === email.toLowerCase()) return false;
  if (mobile && pw === mobile) return false;
  return true;
}

function StepIndicator({ current }) {
  return (
    <ol className={styles.steps} aria-label="회원 가입 단계">
      {STEPS.map((s, idx) => {
        const done = current > s.num;
        const active = current === s.num;
        return (
          <li key={s.num} className={styles.stepItem} aria-current={active ? 'step' : undefined}>
            <span className={`${styles.stepNum} ${done ? styles.stepDone : active ? styles.stepActive : ''}`}>
              {done ? <IconCheck size={14} stroke={3} aria-hidden="true" /> : s.num}
            </span>
            <span className={`${styles.stepLabel} ${done ? styles.stepLabelDone : active ? styles.stepLabelActive : ''}`}>
              {s.label}
            </span>
            {idx < STEPS.length - 1 && <span className={styles.stepLine} aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}

/* ---------------- 1. 약관 동의 ---------------- */
function StepTerms({ docs, agrees, setAgrees, notice, onNext }) {
  const [view, setView] = useState(null); // 보고 있는 항목
  const items = TERMS.filter((t) => t.cd === 'AGE14' || t.required || docs?.terms.some((d) => d.agreeTypeCd === t.cd)); // 게시하지 않은 선택 약관은 뺌
  const open = docs?.joinOpenYn === 'Y';
  const allChecked = items.every((t) => agrees[t.cd]);
  const requiredOk = TERMS.filter((t) => t.required).every((t) => agrees[t.cd]);
  const toggleAll = () => {
    const next = !allChecked;
    setAgrees((prev) => ({ ...prev, ...Object.fromEntries(items.map((t) => [t.cd, next])) }));
  };

  return (
    <section className={styles.section}>
      {notice && <p className={styles.error} role="alert">{notice}</p>}
      {docs && !open && <p className={styles.error} role="alert">약관을 준비하고 있어 지금은 가입할 수 없습니다.</p>}
      <label className={`${styles.checkRow} ${styles.checkAll}`}>
        <input type="checkbox" className={styles.checkbox} checked={allChecked} onChange={toggleAll} />
        <span>전체 동의</span>
      </label>
      <div className={styles.divider} />
      <ul className={styles.termList}>
        {items.map((t) => (
          <li key={t.cd} className={styles.termRow}>
            <label className={styles.checkRow}>
              <input
                type="checkbox"
                className={styles.checkbox}
                checked={agrees[t.cd]}
                onChange={(e) => setAgrees((prev) => ({ ...prev, [t.cd]: e.target.checked }))}
              />
              <span className={t.required ? '' : styles.optional}>
                [{t.required ? '필수' : '선택'}] {t.label}
              </span>
            </label>
            {docs?.terms.some((d) => d.agreeTypeCd === t.cd) && (
              <button type="button" className={styles.viewLink} aria-label={`${t.label} 보기`} onClick={() => setView(t)}>보기</button>
            )}
          </li>
        ))}
      </ul>
      <Button className={styles.block} disabled={!requiredOk || !open} onClick={onNext}>다음</Button>
      {view && (
        <TermsModal
          item={view}
          onClose={() => setView(null)}
          onAgree={() => { setAgrees((prev) => ({ ...prev, [view.cd]: true })); setView(null); }}
        />
      )}
    </section>
  );
}

/** 약관 보기 창 — 가입 창 위에 겹쳐 열어 입력하던 내용을 그대로 둡니다 */
function TermsModal({ item, onClose, onAgree }) {
  const [doc, setDoc] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    const ac = new AbortController();
    fetchTermsView({ agreeTypeCd: item.cd, signal: ac.signal })
      .then(setDoc)
      .catch((err) => { if (err.name !== 'AbortError') setError(err.message || '약관을 불러오지 못했습니다.'); });
    return () => ac.abort();
  }, [item.cd]);
  return (
    <Modal
      open
      width={720}
      title={item.label}
      onClose={onClose}
      footer={(
        <>
          <Button variant="secondary" onClick={onClose}>닫기</Button>
          <Button disabled={!doc} onClick={onAgree}>동의하기</Button>
        </>
      )}
    >
      {error && <p className={styles.error} role="alert">{error}</p>}
      {doc && <TermsDoc html={doc.html} draft={doc.draftYn === 'Y'} />}
    </Modal>
  );
}

/* ---------------- 2. 휴대전화 인증 ---------------- */
function StepMobile({ mobile, setMobile, verifyToken, setVerifyToken, notice, onNext }) {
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
      const data = await sendSmsCode({ mobileNo: mobile });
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
      const data = await verifySmsCode({ smsAuthId, code: fullCode });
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
    <section className={styles.section}>
      {notice && !verified && !smsAuthId && <p className={styles.error} role="alert">{notice}</p>}
      <div className={styles.inline}>
        <label htmlFor="sgn-mobile" className="sr-only">휴대전화 번호</label>
        <input
          id="sgn-mobile"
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
              <span className={styles.caption}>인증번호를 보냈습니다</span>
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

      <Button className={styles.block} disabled={!verified} onClick={onNext}>다음</Button>
    </section>
  );
}

/* ---------------- 3. 계정 정보 ---------------- */
function StepAccount({ mobile, verifyToken, docs, agrees, invite, inviteCd, onDone, onTermsChanged, onVerifyExpired }) {
  const [email, setEmail] = useState('');
  const [emailState, setEmailState] = useState({ checked: '', status: '', message: '' });
  const [checking, setChecking] = useState(false);
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [confirm, setConfirm] = useState('');
  const [userNm, setUserNm] = useState('');
  const [inviteFriend, setInviteFriend] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const normEmail = email.trim().toLowerCase();
  const emailOk = emailState.status === 'ok' && emailState.checked === normEmail;
  const pwValid = checkPassword(password, normEmail, mobile);
  const mismatch = confirm.length > 0 && confirm !== password;
  const canSubmit = emailOk && pwValid && confirm === password && userNm.trim().length > 0 && !submitting;

  const onCheckEmail = async () => {
    if (!EMAIL_RE.test(normEmail)) {
      setEmailState({ checked: normEmail, status: 'error', message: '이메일 형식을 확인해 주세요' });
      return;
    }
    setChecking(true);
    try {
      const data = await checkEmail({ email: normEmail });
      setEmailState(
        data.availableYn === 'Y'
          ? { checked: normEmail, status: 'ok', message: '사용할 수 있는 이메일입니다' }
          : { checked: normEmail, status: 'error', message: '이미 가입된 이메일입니다' },
      );
    } catch (err) {
      setEmailState({ checked: normEmail, status: 'error', message: err.message || '확인하지 못했습니다' });
    } finally {
      setChecking(false);
    }
  };

  const onSubmit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      const data = await join({
        verifyToken,
        mobileNo: mobile, // 서버가 인증 토큰의 번호 해시와 같은지 확인한 뒤 암호화해 저장
        email: normEmail,
        password,
        userNm: userNm.trim(),
        agrees: TERMS.map((t) => ({ agreeTypeCd: t.cd, agreeVer: docs.terms.find((d) => d.agreeTypeCd === t.cd)?.agreeVer, agreeYn: agrees[t.cd] ? 'Y' : 'N' })),
        inviteCd: invite ? inviteCd : undefined,
        inviteFriendYn: invite?.inviteTypeCd === 'FRIEND' ? (inviteFriend ? 'Y' : 'N') : undefined,
        device: getDevice(),
      });
      await refreshSession().catch(() => {}); // 쿠키로 로그인 상태를 바로 반영 (실패해도 가입은 끝난 상태)
      onDone(data?.user?.userNm || userNm.trim());
    } catch (err) {
      if (err.detailCd === 'AUT_E_0019' || err.detailCd === 'AUT_E_0020') { onTermsChanged(err.message); return; }
      if (err.code === API_CODE.UNAUTHORIZED) { onVerifyExpired(err.message); return; }
      if (err.detailCd === 'AUT_E_0017') {
        setEmailState({ checked: normEmail, status: 'error', message: '이미 가입된 이메일입니다' });
      }
      setSubmitError(err.message || '가입하지 못했습니다. 잠시 후 다시 시도해 주세요.');
      setSubmitting(false);
    }
  };

  return (
    <section className={styles.section}>
      <div className={styles.field}>
        <div className={styles.inline}>
          <label htmlFor="sgn-email" className="sr-only">이메일</label>
          <input
            id="sgn-email"
            type="email"
            autoComplete="email"
            maxLength={100}
            placeholder="이메일 주소 (로그인 ID)"
            className={styles.input}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button variant="secondary" className={styles.inlineButton} disabled={!normEmail || checking} onClick={onCheckEmail}>
            중복 확인
          </Button>
        </div>
        {emailState.status && emailState.checked === normEmail && (
          <p className={emailState.status === 'ok' ? styles.success : styles.error}>{emailState.message}</p>
        )}
      </div>

      <div className={styles.field}>
        <div className={styles.pwWrap}>
          <label htmlFor="sgn-pw" className="sr-only">비밀번호</label>
          <input
            id="sgn-pw"
            type={showPw ? 'text' : 'password'}
            autoComplete="new-password"
            maxLength={64}
            placeholder="비밀번호"
            className={`${styles.input} ${styles.pwInput}`}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            className={styles.eye}
            aria-label={showPw ? '비밀번호 숨기기' : '비밀번호 보기'}
            onClick={() => setShowPw((v) => !v)}
          >
            {showPw ? <IconEyeOff size={20} aria-hidden="true" /> : <IconEye size={20} aria-hidden="true" />}
          </button>
        </div>
        <p className={pwValid ? styles.success : `${styles.caption} ${styles.muted}`}>
          8~64자, 영문과 숫자를 함께 사용 (이메일·휴대전화 번호와 같으면 안 됩니다)
        </p>
      </div>

      <div className={styles.field}>
        <label htmlFor="sgn-pw2" className="sr-only">비밀번호 확인</label>
        <input
          id="sgn-pw2"
          type="password"
          autoComplete="new-password"
          maxLength={64}
          placeholder="비밀번호 확인"
          className={styles.input}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        {mismatch && <p className={styles.error}>비밀번호가 일치하지 않습니다</p>}
      </div>

      <div className={styles.field}>
        <label htmlFor="sgn-name" className="sr-only">이름</label>
        <input
          id="sgn-name"
          type="text"
          autoComplete="name"
          maxLength={50}
          placeholder="이름 (최대 50자)"
          className={styles.input}
          value={userNm}
          onChange={(e) => setUserNm(e.target.value)}
        />
      </div>

      {invite && (
        <div className={styles.inviteCard}>
          <p className={styles.strong}>{invite.inviterNm}님의 초대로 가입합니다</p>
          {invite.inviteTypeCd === 'GROUP' && invite.grpNm && <p>가입하면 &lsquo;{invite.grpNm}&rsquo; 그룹 가입 요청을 받습니다. 친구 메뉴의 받은 초대에서 수락할 수 있습니다.</p>}
          {invite.inviteTypeCd === 'FRIEND' && (
            <label className={styles.checkRow}>
              <input
                type="checkbox"
                className={styles.checkbox}
                checked={inviteFriend}
                onChange={(e) => setInviteFriend(e.target.checked)}
              />
              <span>{invite.inviterNm}님과 친구 되기</span>
            </label>
          )}
        </div>
      )}

      {submitError && <p className={styles.error} role="alert">{submitError}</p>}
      <Button className={styles.block} disabled={!canSubmit} onClick={onSubmit}>
        {submitting ? '가입하는 중' : '가입하기'}
      </Button>
    </section>
  );
}

/* ---------------- 완료 ---------------- */
function StepComplete({ userNm, onStart }) {
  return (
    <section className={`${styles.section} ${styles.complete}`}>
      {/* 마스코트(축하) 이미지가 정해지면 바꿉니다 */}
      <div className={styles.mascot} aria-hidden="true">
        <IconConfetti size={44} stroke={1.5} />
      </div>
      <div>
        <h3 className={styles.completeTitle}>가입을 환영합니다</h3>
        <p className={styles.muted}>{userNm}님, 공간다원 회원이 되었습니다</p>
      </div>
      <Button className={styles.block} onClick={onStart}>시작하기</Button>
    </section>
  );
}

export default function W_Dawon_AUT_SGN_REG_010000() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const inviteCd = searchParams.get('inviteCd') || '';

  const [step, setStep] = useState(1);
  const [agrees, setAgrees] = useState(() => Object.fromEntries(TERMS.map((t) => [t.cd, false])));
  const [mobile, setMobile] = useState('');
  const [verifyToken, setVerifyToken] = useState('');
  const [invite, setInvite] = useState(null);
  const [joinedNm, setJoinedNm] = useState('');
  const [docs, setDocs] = useState(null); // 지금 동의받는 약관 { joinOpenYn, terms[] }
  const [notice, setNotice] = useState('');

  const loadTerms = useCallback((signal) => fetchTerms({ signal })
    .then(setDocs)
    .catch((err) => { if (err.name !== 'AbortError') setNotice(err.message || '약관을 불러오지 못했습니다.'); }), []);
  useEffect(() => { const ac = new AbortController(); loadTerms(ac.signal); return () => ac.abort(); }, [loadTerms]);

  const backTo = (next, message) => { setNotice(message); setStep(next); };
  // 가입하는 사이 약관이 바뀜 → 새 버전을 읽고 다시 동의 (휴대전화 인증은 그대로 둠)
  const onTermsChanged = (message) => {
    setAgrees((prev) => ({ ...prev, TERMS: false, PRIVACY: false, MARKETING: false }));
    backTo(1, message);
    loadTerms();
  };
  // 휴대전화 인증 시간(10분)이 지남 → 다시 인증
  const onVerifyExpired = (message) => { setVerifyToken(''); backTo(2, message); };

  // 초대 코드가 있으면 확인 (없음·만료·사용됨이면 초대 없이 가입)
  useEffect(() => {
    if (!/^[A-Za-z0-9]{8}$/.test(inviteCd)) return undefined;
    const ac = new AbortController();
    fetchInvite({ inviteCd, signal: ac.signal })
      .then((data) => setInvite(data))
      .catch(() => setInvite(null));
    return () => ac.abort();
  }, [inviteCd]);

  // 닫기: 앱 안에서 들어왔으면 이전 화면, 주소로 바로 들어왔으면 홈
  const close = useCallback(() => {
    if (location.key !== 'default') navigate(-1);
    else navigate(HOME_PATH, { replace: true });
  }, [location.key, navigate]);

  const footer = useMemo(() => (
    <div className={styles.loginRow}>
      <span className={`${styles.caption} ${styles.muted}`}>이미 계정이 있나요?</span>
      <Link to={LOGIN_PATH} className={styles.loginLink}>로그인</Link>
    </div>
  ), []);

  return (
    <Modal open title="회원 가입" onClose={close} closeOnDim={false}>
      <div className={styles.wrap}>
        {step <= 3 && <StepIndicator current={step} />}
        {step === 1 && <StepTerms docs={docs} agrees={agrees} setAgrees={setAgrees} notice={notice} onNext={() => { setNotice(''); setStep(verifyToken ? 3 : 2); }} />}
        {step === 2 && (
          <StepMobile
            mobile={mobile}
            setMobile={setMobile}
            verifyToken={verifyToken}
            setVerifyToken={setVerifyToken}
            notice={notice}
            onNext={() => { setNotice(''); setStep(3); }}
          />
        )}
        {step === 3 && (
          <StepAccount
            mobile={mobile}
            verifyToken={verifyToken}
            docs={docs}
            agrees={agrees}
            invite={invite}
            inviteCd={inviteCd}
            onDone={(nm) => { setJoinedNm(nm); setStep(4); }}
            onTermsChanged={onTermsChanged}
            onVerifyExpired={onVerifyExpired}
          />
        )}
        {step === 4 && <StepComplete userNm={joinedNm} onStart={() => navigate(MEMBER_HOME_PATH, { replace: true })} />}
        {step <= 3 && footer}
      </div>
    </Modal>
  );
}
