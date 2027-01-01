// W_Dawon_MBR_INV_REG_020000 — 회원 초대 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_INV_REG_020000 (회원 초대).md · 2027-01-01 작성 (D-64)
// 초대 링크를 만들고 회원이 직접 복사해 보냅니다. 서버는 문자를 보내지 않고 받는 사람의 번호도 받지 않습니다.
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import ConfirmModal from '../../../components/common/ConfirmModal.jsx';
import LoginRequired from '../../../components/common/LoginRequired.jsx';
import MemberTabs from '../../../components/common/MemberTabs.jsx';
import { cancelInvite, createInvite, getMyInvites } from '../../../api/W_Dawon_MBR_INV_REG_020000.api.js';
import styles from '../../../components/common/MemberArea.module.css';

const linkOf = (cd) => `${window.location.origin}/i/${cd}`;

function Page() {
  const [params] = useSearchParams();
  const [data, setData] = useState(null);
  const [type, setType] = useState(params.get('grpId') ? 'GROUP' : 'FRIEND');
  const [refId, setRefId] = useState(params.get('grpId') ?? '');
  const [made, setMade] = useState(null); // { inviteCd, shareText }
  const [asking, setAsking] = useState(null);
  const [copied, setCopied] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try { setData(await getMyInvites()); } catch (e) { setError(e.message || '초대 목록을 불러오지 못했습니다.'); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const run = async (job) => {
    setBusy(true);
    setError('');
    setCopied('');
    try { await job(); } catch (e) { setError(e.message || '처리하지 못했습니다.'); } finally { setBusy(false); setAsking(null); load(); }
  };
  const copy = async (text, key) => {
    try { await navigator.clipboard.writeText(text); setCopied(key); } catch { setCopied('fail'); }
  };
  const groups = data?.groups ?? [];
  const validRef = groups.some((g) => g.grpId === refId);
  const shareText = made && `${made.shareText}\n${linkOf(made.inviteCd)}`;

  return (
    <div className={styles.page}>
      <MemberTabs title="초대하기" />
      <div className={styles.narrow}>
        <Card className={styles.panel}>
          <h2>초대 링크 만들기</h2>
          <p className={styles.caption}>아직 가입하지 않은 사람에게 보냅니다. 링크 하나로 한 명이 7일 안에 가입할 수 있습니다.</p>
          <div className={styles.seg} role="radiogroup" aria-label="초대 유형">
            {[['FRIEND', '친구로 초대'], ['GROUP', '그룹으로 초대']].map(([cd, nm]) => <button key={cd} type="button" role="radio" aria-checked={type === cd} className={type === cd ? styles.on : ''} onClick={() => setType(cd)}>{nm}</button>)}
          </div>
          {type === 'GROUP' && data && (groups.length ? (
            <label className={styles.field}><span>그룹 *</span>
              <select className={styles.input} value={validRef ? refId : ''} onChange={(e) => setRefId(e.target.value)}>
                <option value="">골라 주세요</option>
                {groups.map((g) => <option key={g.grpId} value={g.grpId}>{g.grpNm}</option>)}
              </select>
            </label>
          ) : <p className={styles.caption}>그룹장이나 관리자인 그룹이 없습니다.</p>)}
          <p className={styles.caption}>{type === 'FRIEND' ? '가입하면서 "친구 되기"를 고르면 바로 친구가 됩니다.' : '가입하면 그룹 가입 요청이 함께 전달되고, 수락하면 그룹 회원이 됩니다.'}</p>
          <div className={styles.row}>
            <Button disabled={busy || !data || data.leftCnt === 0 || (type === 'GROUP' && !validRef)} onClick={() => run(async () => setMade(await createInvite({ inviteTypeCd: type, refId: type === 'GROUP' ? refId : undefined })))}>초대 링크 만들기</Button>
            {data && <span className={styles.caption}>오늘 {data.leftCnt}번 더 만들 수 있습니다.</span>}
          </div>
          {error && <p className={styles.error} role="alert">{error}</p>}
          {made && (
            <>
              <div className={styles.share}>{shareText}</div>
              <div className={styles.row}>
                <Button variant="secondary" onClick={() => copy(shareText, 'text')}>글 전체 복사</Button>
                <Button variant="secondary" onClick={() => copy(linkOf(made.inviteCd), 'link')}>링크만 복사</Button>
              </div>
            </>
          )}
          <p className={copied === 'fail' ? styles.error : styles.ok} role="status">{{ text: '복사했습니다. 문자나 메신저에 붙여 넣어 보내세요.', link: '링크를 복사했습니다.', fail: '복사하지 못했습니다. 글을 직접 골라 복사해 주세요.' }[copied]}</p>
        </Card>

        <Card className={styles.panel}>
          <h2>내가 만든 초대</h2>
          {data && !data.list.length && <p className={styles.caption}>아직 만든 초대가 없습니다.</p>}
          {data?.list.length > 0 && (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead><tr><th>유형</th><th>상태</th><th>가입한 사람</th><th>만든 날</th><th>기한</th><th aria-label="동작" /></tr></thead>
                <tbody>
                  {data.list.map((i) => (
                    <tr key={i.inviteId}>
                      <td>{i.inviteTypeNm}{i.refNm && ` · ${i.refNm}`}</td>
                      <td><span className={`${styles.chip} ${i.inviteStsCd === 'JOINED' ? styles.chipOk : ''}`}>{i.inviteStsNm}</span></td>
                      <td>{i.joinDispNm ?? '-'}</td>
                      <td>{i.regDt.slice(0, 10)}</td>
                      <td>{i.expireDt.slice(0, 10)}</td>
                      <td>{i.inviteStsCd === 'ISSUED' && (
                        <div className={styles.row}>
                          <Button size="sm" variant="text" onClick={() => copy(linkOf(i.inviteCd), 'link')}>링크 복사</Button>
                          <Button size="sm" variant="text" className={styles.dangerBtn} onClick={() => setAsking(i)}>취소</Button>
                        </div>
                      )}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
      <ConfirmModal open={Boolean(asking)} busy={busy} title="초대 취소" confirmText="초대 취소" onClose={() => setAsking(null)} onConfirm={() => run(async () => { await cancelInvite(asking.inviteId); if (asking.inviteCd === made?.inviteCd) setMade(null); })}>
        <p>이 초대 링크를 더 이상 쓸 수 없게 됩니다. 취소할까요?</p>
      </ConfirmModal>
    </div>
  );
}

export default function W_Dawon_MBR_INV_REG_020000() {
  return <LoginRequired><Page /></LoginRequired>;
}
