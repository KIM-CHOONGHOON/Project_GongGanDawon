// W_Dawon_MBR_PRF_DEL_040100 — 회원 탈퇴 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_PRF_DEL_040100 (회원 탈퇴).md · 2027-01-01 작성 (D-70)
// 무엇이 지워지고 무엇이 남는지 먼저 보여 주고, 막히는 조건이 있으면 해결할 화면으로 보냅니다. 되돌릴 수 없습니다.
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { signOut, useAuth } from '../../../router/useAuth.js';
import { GROUP_PATH, HOME_PATH, LOGIN_PATH, PROFILE_PATH, WITHDRAW_PATH } from '../../../router/paths.js';
import { getInfo, withdraw } from '../../../api/W_Dawon_MBR_PRF_DEL_040100.api.js';
import styles from './W_Dawon_MBR_PRF_DEL_040100.module.css';

export default function W_Dawon_MBR_PRF_DEL_040100() {
  const { ready, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [info, setInfo] = useState(null);
  const [error, setError] = useState('');
  const [password, setPassword] = useState('');
  const [reasonCd, setReasonCd] = useState('');
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const load = useCallback(async () => {
    try {
      setInfo(await getInfo());
      setError('');
    } catch (e) {
      setError(e.message || '탈퇴 정보를 불러오지 못했습니다.');
    }
  }, []);
  useEffect(() => { if (isLoggedIn) load(); }, [isLoggedIn, load]);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await withdraw({ password, confirmYn: 'Y', reasonCd });
      setDone(true);
      await signOut();
    } catch (err) {
      setError(err.message || '탈퇴하지 못했습니다. 잠시 뒤 다시 시도해 주세요.');
      setPassword('');
      if (err.code === '4090') load(); // 그사이 그룹장이 된 경우
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className={styles.page}>
        <EmptyState title="탈퇴가 끝났습니다" description="회원 정보를 모두 지웠습니다. 그동안 이용해 주셔서 고맙습니다." action={<Button onClick={() => navigate(HOME_PATH, { replace: true })}>공간다원 홈</Button>} />
      </div>
    );
  }
  if (!ready) return null;
  if (!isLoggedIn) {
    return (
      <div className={styles.page}>
        <EmptyState symbol="noWay" title="로그인이 필요합니다" description="회원 탈퇴는 로그인한 뒤에 할 수 있습니다." action={<Button onClick={() => navigate(LOGIN_PATH, { state: { returnTo: WITHDRAW_PATH } })}>로그인</Button>} />
      </div>
    );
  }
  if (!info) return <div className={styles.page}>{error && <><p className={styles.error} role="alert">{error}</p><Button variant="secondary" onClick={load}>다시 시도</Button></>}</div>;

  return (
    <div className={styles.page}>
      <div>
        <h1 className={styles.title}>회원 탈퇴</h1>
        <p className={styles.caption}>탈퇴하면 바로 처리되고 되돌릴 수 없습니다.</p>
      </div>

      {info.staffYn === 'Y' && (
        <Card className={styles.section}>
          <h2 className={styles.h2}>공간다원 직원은 바로 탈퇴할 수 없습니다</h2>
          <p className={styles.text}>다른 직원 관리자가 회원 구분을 일반 회원으로 바꾼 뒤에 탈퇴할 수 있습니다.</p>
        </Card>
      )}
      {info.groups.length > 0 && (
        <Card className={styles.section}>
          <h2 className={styles.h2}>먼저 그룹장을 넘겨 주세요</h2>
          <p className={styles.text}>다른 회원이 있는 그룹의 그룹장입니다. 그룹장을 넘기거나 그룹을 삭제한 뒤에 탈퇴할 수 있습니다.</p>
          <ul className={styles.list}>{info.groups.map((g) => <li key={g.grpNm}>{g.grpNm} <span className={styles.caption}>다른 회원 {g.otherCnt}명</span></li>)}</ul>
          <div className={styles.actions}><Button variant="secondary" onClick={() => navigate(GROUP_PATH)}>그룹으로 가기</Button></div>
        </Card>
      )}

      <div className={styles.columns}>
        <Card className={styles.section}>
          <h2 className={styles.h2}>지워집니다</h2>
          <ul className={styles.list}>
            <li>이메일, 휴대전화, 이름, 대화명, 비밀번호</li>
            <li>사업자 정보와 사업자등록증</li>
            <li>친구 {info.friendCnt}명과의 관계, 받은 알림</li>
            <li>참여 중인 대화방 {info.roomCnt}개와 그룹에서 나갑니다</li>
          </ul>
        </Card>
        <Card className={styles.section}>
          <h2 className={styles.h2}>남습니다</h2>
          <ul className={styles.list}>
            <li>내가 쓴 대화와 등록한 일정은 다른 회원에게 <strong>탈퇴한 회원</strong>으로 보입니다</li>
            <li>올린 파일은 올린 날부터 15일 뒤에 지워집니다</li>
            <li>약관 동의, 로그인, 신고 기록은 정해진 보관 기간 동안 남습니다</li>
          </ul>
          <p className={styles.caption}>지우고 싶은 대화 내용이 있으면 탈퇴하기 전에 공간다원(031-979-3457)으로 알려 주세요.</p>
        </Card>
      </div>

      {info.canYn === 'Y' ? (
        <Card as="form" className={styles.section} onSubmit={submit}>
          <h2 className={styles.h2}>탈퇴하기</h2>
          <label className={styles.field}><span>탈퇴 이유 (선택)</span>
            <select value={reasonCd} onChange={(e) => setReasonCd(e.target.value)}><option value="">고르지 않음</option>{info.reasons.map((r) => <option key={r.dtlCd} value={r.dtlCd}>{r.dtlNm}</option>)}</select>
          </label>
          <label className={styles.field}><span>현재 비밀번호 *</span><input type="password" autoComplete="current-password" maxLength={64} value={password} onChange={(e) => setPassword(e.target.value)} /></label>
          <label className={styles.agree}><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /><span>지워진 정보는 되돌릴 수 없다는 것을 확인했습니다.</span></label>
          {error && <p className={styles.error} role="alert">{error}</p>}
          <div className={styles.actions}>
            <Button variant="secondary" disabled={busy} onClick={() => navigate(PROFILE_PATH)}>취소</Button>
            <Button type="submit" variant="danger" disabled={busy || !agree || !password}>{busy ? '처리 중' : '탈퇴하기'}</Button>
          </div>
        </Card>
      ) : <p className={styles.caption}><Link to={PROFILE_PATH}>내 정보로 돌아가기</Link></p>}
    </div>
  );
}
