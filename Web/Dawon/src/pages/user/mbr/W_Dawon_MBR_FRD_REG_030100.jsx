// W_Dawon_MBR_FRD_REG_030100 — 친구 찾기·요청 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_FRD_REG_030100 (친구 찾기·요청).md · 2027-01-01 작성 (D-64)
// 번호·이메일·친구 코드로 찾거나, 대화방·그룹에서 고른 회원(location.state.target)에게 요청합니다. ?code= 는 친구 링크(/f/코드)로 들어온 경우입니다.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import LoginRequired from '../../../components/common/LoginRequired.jsx';
import MemberTabs from '../../../components/common/MemberTabs.jsx';
import { FRIEND_PATH } from '../../../router/paths.js';
import { getMyCode, requestFriend, savePhoneSearch, searchFriend } from '../../../api/W_Dawon_MBR_FRD_REG_030100.api.js';
import styles from '../../../components/common/MemberArea.module.css';

const TYPES = [['PHONE', '휴대전화 번호', '010-1234-5678', 'tel'], ['EMAIL', '이메일', 'name@example.com', 'email'], ['CODE', '친구 코드', '영문·숫자 8자리', 'text']];
const REL = { FRIEND: '이미 친구입니다.', REQUESTED: '친구 요청을 보냈습니다. 상대가 수락하면 친구가 됩니다.', BLOCKED: '내가 차단한 회원입니다. 친구 목록의 차단 탭에서 풀 수 있습니다.' };

function Page() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [params] = useSearchParams();
  const linkCode = params.get('code') ?? '';
  const [type, setType] = useState(linkCode ? 'CODE' : 'PHONE');
  const [value, setValue] = useState(linkCode);
  const [found, setFound] = useState(() => (state?.target ? { dispNm: state.target.dispNm, relationCd: 'NONE', who: state.target } : null));
  const [reqMsg, setReqMsg] = useState('');
  const [me, setMe] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');
  const started = useRef(false);

  const search = useCallback(async (typeCd, v) => {
    setBusy(true);
    setError('');
    setFound(null);
    try {
      const { user } = await searchFriend(typeCd, v);
      setFound({ ...user, who: { findToken: user.findToken } });
    } catch (e) {
      setError(e.message || '찾지 못했습니다.');
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    getMyCode().then(setMe).catch((e) => setError(e.message));
    if (linkCode && !started.current) { started.current = true; search('CODE', linkCode); }
  }, [linkCode, search]);

  const send = async () => {
    setBusy(true);
    setError('');
    const { findToken, roomId, grpId, userId } = found.who;
    try {
      const d = await requestFriend({ findToken, roomId, grpId, targetUserId: userId, reqMsg });
      setFound((f) => ({ ...f, relationCd: d.friendStsCd === 'ACCEPTED' ? 'FRIEND' : 'REQUESTED', doneText: d.friendStsCd === 'ACCEPTED' ? '상대도 친구 요청을 보내 두어 바로 친구가 되었습니다.' : '' }));
    } catch (e) {
      setError(e.message || '요청하지 못했습니다.');
    } finally {
      setBusy(false);
    }
  };
  const copy = async (text, key) => {
    try { await navigator.clipboard.writeText(text); setCopied(key); } catch { setCopied('fail'); }
  };

  const [, label, placeholder, inputType] = TYPES.find(([cd]) => cd === type);
  const link = me ? `${window.location.origin}/f/${me.friendCd}` : '';
  const canSend = found && (found.relationCd === 'NONE' || found.relationCd === 'RECEIVED');

  return (
    <div className={styles.page}>
      <MemberTabs title="친구 찾기" />
      <div className={styles.narrow}>
        <Card className={styles.panel}>
          <h2>친구 찾기</h2>
          <div className={styles.seg} role="radiogroup" aria-label="찾는 방법">
            {TYPES.map(([cd, nm]) => <button key={cd} type="button" role="radio" aria-checked={type === cd} className={type === cd ? styles.on : ''} onClick={() => { setType(cd); setValue(''); setError(''); setFound(null); }}>{nm}</button>)}
          </div>
          <form className={styles.row} onSubmit={(e) => { e.preventDefault(); if (value.trim()) search(type, value); }}>
            <input className={`${styles.input} ${styles.grow}`} type={inputType} value={value} placeholder={placeholder} aria-label={label} autoComplete="off" maxLength={200} onChange={(e) => setValue(e.target.value)} />
            <Button type="submit" disabled={busy || !value.trim()}>찾기</Button>
          </form>
          <p className={styles.caption}>전체를 정확히 입력해야 찾을 수 있습니다. 입력한 값은 저장하지 않습니다.</p>
          {error && <p className={styles.error} role="alert">{error}</p>}
          {found && (
            <div className={styles.panel} aria-live="polite">
              <div className={styles.row}>
                <span className={styles.avatar} aria-hidden="true">{[...found.dispNm][0]}</span>
                <span className={`${styles.name} ${styles.grow}`}>{found.dispNm}</span>
                {found.relationCd === 'FRIEND' && <Button size="sm" variant="secondary" onClick={() => navigate(FRIEND_PATH)}>친구 목록</Button>}
              </div>
              {found.relationCd === 'RECEIVED' && <p className={styles.ok}>이 회원이 나에게 친구 요청을 보냈습니다. 요청하면 바로 친구가 됩니다.</p>}
              {canSend ? (
                <>
                  <label className={styles.field}><span>인사말 ({[...reqMsg].length}/50)</span><input className={styles.input} value={reqMsg} maxLength={50} placeholder="누구인지 알려 주면 수락하기 쉬워요" onChange={(e) => setReqMsg(e.target.value)} /></label>
                  <Button disabled={busy} onClick={send}>친구 요청</Button>
                </>
              ) : <p className={found.relationCd === 'BLOCKED' ? styles.error : styles.ok}>{found.doneText || REL[found.relationCd]}</p>}
            </div>
          )}
        </Card>

        {me && (
          <Card className={styles.panel}>
            <h2>내 친구 코드</h2>
            <div className={styles.row}>
              <div className={styles.qr}><QRCodeSVG value={link} size={120} title="내 친구 코드 QR" /></div>
              <div className={`${styles.panel} ${styles.grow}`}>
                <span className={styles.code}>{me.friendCd}</span>
                <div className={styles.row}>
                  <Button size="sm" variant="secondary" onClick={() => copy(me.friendCd, 'code')}>코드 복사</Button>
                  <Button size="sm" variant="secondary" onClick={() => copy(link, 'link')}>링크 복사</Button>
                </div>
                <p className={copied === 'fail' ? styles.error : styles.ok} role="status">{{ code: '코드를 복사했습니다.', link: '링크를 복사했습니다.', fail: '복사하지 못했습니다. 코드를 직접 적어 주세요.' }[copied]}</p>
              </div>
            </div>
            <label className={styles.check}>
              <input type="checkbox" checked={me.phoneSearchYn === 'Y'} onChange={async (e) => {
                const yn = e.target.checked ? 'Y' : 'N';
                try { await savePhoneSearch(yn); setMe((m) => ({ ...m, phoneSearchYn: yn })); } catch (err) { setError(err.message); }
              }} />
              다른 회원이 휴대전화 번호로 나를 찾을 수 있음
            </label>
          </Card>
        )}
      </div>
    </div>
  );
}

export default function W_Dawon_MBR_FRD_REG_030100() {
  const { key } = useLocation(); // 다른 회원을 골라 다시 들어오면 처음부터
  return <LoginRequired><Page key={key} /></LoginRequired>;
}
