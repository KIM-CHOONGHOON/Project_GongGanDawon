// W_Dawon_MBR_GRP_LST_010000 — 회원 그룹 목록 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_GRP_LST_010000 (회원 그룹 목록).md · 2027-01-01 작성 (D-64)
// 왼쪽은 내 그룹, 오른쪽은 고른 그룹의 회원입니다. 나가기·제외·역할·그룹 삭제를 여기서 합니다.
import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import ConfirmModal from '../../../components/common/ConfirmModal.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import LoginRequired from '../../../components/common/LoginRequired.jsx';
import MemberTabs from '../../../components/common/MemberTabs.jsx';
import { FRIEND_FIND_PATH, GROUP_PATH, GROUP_REG_PATH, NEW_CHAT_PATH } from '../../../router/paths.js';
import { getSocket } from '../../../socket/socketClient.js';
import { changeRole, deleteGroup, getGroups, getMembers, leaveGroup, removeMember } from '../../../api/W_Dawon_MBR_GRP_LST_010000.api.js';
import styles from '../../../components/common/MemberArea.module.css';

const isManager = (cd) => cd === 'OWNER' || cd === 'ADMIN';

function Page() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [groups, setGroups] = useState(null);
  const [detail, setDetail] = useState(null); // { grpId, myRoleCd, members }
  const [type, setType] = useState('');
  const [types, setTypes] = useState([]);
  const [ask, setAsk] = useState(null); // { title, text, confirmText, danger, job, done }
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const shown = (groups ?? []).filter((g) => !type || g.grpTypeCd === type);
  const grpId = shown.some((g) => g.grpId === params.get('grpId')) ? params.get('grpId') : shown[0]?.grpId ?? '';
  const group = shown.find((g) => g.grpId === grpId);

  const load = useCallback(async (signal) => {
    try {
      const d = await getGroups({ signal });
      setGroups(d.groups);
      setTypes(d.types);
      setError('');
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || '그룹을 불러오지 못했습니다.');
    }
  }, []);
  const loadMembers = useCallback(async (signal) => {
    if (!grpId) { setDetail(null); return; }
    try {
      setDetail({ grpId, ...(await getMembers(grpId, { signal })) });
    } catch (e) {
      if (e.name !== 'AbortError') { setDetail(null); load(signal); }
    }
  }, [grpId, load]);

  useEffect(() => {
    const ac = new AbortController();
    load(ac.signal);
    return () => ac.abort();
  }, [load]);
  useEffect(() => {
    const ac = new AbortController();
    loadMembers(ac.signal);
    const s = getSocket();
    const again = () => { load(ac.signal); loadMembers(ac.signal); };
    const events = ['group:changed', 'notice:new', 'friend:accepted', 'friend:removed', 'friend:changed', 'connect'];
    events.forEach((e) => s.on(e, again));
    return () => { ac.abort(); events.forEach((e) => s.off(e, again)); };
  }, [load, loadMembers]);
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(''), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const run = async () => {
    setBusy(true);
    try {
      await ask.job();
      setToast(ask.done);
    } catch (e) {
      setToast(e.message || '처리하지 못했습니다.');
    } finally {
      setAsk(null);
      setBusy(false);
      load();
      loadMembers();
    }
  };
  const members = detail?.grpId === grpId ? detail.members : null;
  const role = detail?.grpId === grpId ? detail.myRoleCd : group?.myRoleCd;
  const roleAsk = (m, cd) => ({
    OWNER: { title: '그룹장 넘기기', confirmText: '넘기기', text: `${m.dispNm}님에게 그룹장을 넘길까요? 나는 관리자가 됩니다.`, done: '그룹장을 넘겼습니다.' },
    ADMIN: { title: '관리자로 지정', confirmText: '지정', danger: false, text: `${m.dispNm}님을 관리자로 지정할까요? 회원을 초대하고 내보낼 수 있게 됩니다.`, done: '관리자로 지정했습니다.' },
    MEMBER: { title: '관리자 해제', confirmText: '해제', text: `${m.dispNm}님의 관리자 역할을 해제할까요?`, done: '관리자 역할을 해제했습니다.' },
    REMOVE: { title: '그룹에서 제외', confirmText: '제외', text: `${m.dispNm}님을 그룹에서 제외할까요? 이미 열린 대화방에는 남아 있습니다.`, done: '그룹에서 제외했습니다.', job: () => removeMember(grpId, m.userId) },
  }[cd]);

  return (
    <div className={styles.page}>
      <MemberTabs title="그룹" />
      {error && <p className={styles.error} role="alert">{error}</p>}
      {groups && !groups.length && <EmptyState symbol="noTalk" title="아직 그룹이 없어요" description="회사, 친구, 동호회 그룹을 만들어 한 번에 대화하세요." action={<Button onClick={() => navigate(GROUP_REG_PATH)}>그룹 만들기</Button>} />}
      {groups?.length > 0 && (
        <div className={styles.split}>
          <Card className={styles.panel}>
            <Button onClick={() => navigate(GROUP_REG_PATH)}>그룹 만들기</Button>
            <div className={styles.seg} role="radiogroup" aria-label="그룹 유형">
              {[{ dtlCd: '', dtlNm: '전체' }, ...types].map((t) => <button key={t.dtlCd} type="button" role="radio" aria-checked={type === t.dtlCd} className={type === t.dtlCd ? styles.on : ''} onClick={() => setType(t.dtlCd)}>{t.dtlNm}</button>)}
            </div>
            {!shown.length && <p className={styles.caption}>이 유형의 그룹이 없습니다.</p>}
            <ul className={`${styles.list} ${styles.scroll}`}>
              {shown.map((g) => (
                <li key={g.grpId}>
                  <button type="button" className={`${styles.item} ${g.grpId === grpId ? styles.itemOn : ''}`} aria-pressed={g.grpId === grpId} onClick={() => setParams({ grpId: g.grpId }, { replace: true })}>
                    <span className={styles.main}>
                      <span className={styles.name}>{g.grpNm}</span>
                      <span className={styles.caption}>{g.grpTypeNm} · 회원 {g.mbrCnt}명{g.pendingCnt > 0 && ` · 수락 대기 ${g.pendingCnt}명`}</span>
                    </span>
                    {isManager(g.myRoleCd) && <span className={`${styles.chip} ${styles.chipLine}`}>{g.myRoleNm}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </Card>

          {group && (
            <Card className={styles.panel}>
              <h2>{group.grpNm}</h2>
              {group.grpDesc && <p className={styles.text}>{group.grpDesc}</p>}
              {isManager(role) && (
                <div className={styles.row}>
                  <Button size="sm" disabled={group.mbrCnt < 2} onClick={() => navigate(NEW_CHAT_PATH, { state: { returnTo: `${GROUP_PATH}?grpId=${grpId}`, group: { grpId, grpNm: group.grpNm } } })}>그룹 대화 열기</Button>
                  <Button size="sm" variant="secondary" onClick={() => navigate(`${GROUP_REG_PATH}?grpId=${grpId}`)}>회원 추가</Button>
                  <Button size="sm" variant="secondary" onClick={() => navigate(`${GROUP_REG_PATH}?grpId=${grpId}&edit=Y`)}>그룹 정보 수정</Button>
                </div>
              )}
              <ul className={styles.list}>
                {(members ?? []).map((m) => (
                  <li key={m.userId} className={styles.item}>
                    <span className={styles.avatar} aria-hidden="true">{[...m.dispNm][0]}</span>
                    <div className={styles.main}>
                      <span className={styles.name}>{m.dispNm}{m.relationCd === 'ME' && <span className={styles.chip}>나</span>}{isManager(m.grpRoleCd) && <span className={`${styles.chip} ${styles.chipLine}`}>{m.grpRoleNm}</span>}{m.joinStsCd === 'REQUESTED' && <span className={styles.chip}>수락 대기</span>}</span>
                      {m.mbrAliasNm && <span className={styles.caption}>{m.mbrAliasNm}</span>}
                    </div>
                    <div className={styles.row}>
                      {m.joinStsCd === 'REQUESTED' ? (
                        <Button size="sm" variant="text" onClick={() => setAsk({ title: '가입 요청 취소', confirmText: '요청 취소', text: `${m.dispNm}님에게 보낸 가입 요청을 취소할까요?`, done: '가입 요청을 취소했습니다.', job: () => removeMember(grpId, m.userId) })}>요청 취소</Button>
                      ) : (
                        <>
                          {m.relationCd === 'FRIEND' && <Button size="sm" variant="secondary" onClick={() => navigate(NEW_CHAT_PATH, { state: { returnTo: `${GROUP_PATH}?grpId=${grpId}`, preset: { userId: m.userId, dispNm: m.dispNm }, auto: true } })}>대화</Button>}
                          {(m.relationCd === 'NONE' || m.relationCd === 'RECEIVED') && <Button size="sm" variant="secondary" onClick={() => navigate(FRIEND_FIND_PATH, { state: { target: { grpId, userId: m.userId, dispNm: m.dispNm } } })}>친구 요청</Button>}
                          {m.relationCd === 'REQUESTED' && <span className={styles.caption}>친구 요청함</span>}
                          {m.relationCd !== 'ME' && (role === 'OWNER' || (role === 'ADMIN' && m.grpRoleCd === 'MEMBER')) && (
                            <select className={styles.input} style={{ width: 120, minHeight: 44 }} value="" aria-label={`${m.dispNm} 관리`} onChange={(e) => { const cd = e.target.value; setAsk({ job: () => changeRole(grpId, m.userId, cd), ...roleAsk(m, cd) }); }}>
                              <option value="">관리</option>
                              {role === 'OWNER' && m.grpRoleCd === 'MEMBER' && <option value="ADMIN">관리자로 지정</option>}
                              {role === 'OWNER' && m.grpRoleCd === 'ADMIN' && <option value="MEMBER">관리자 해제</option>}
                              {role === 'OWNER' && <option value="OWNER">그룹장 넘기기</option>}
                              <option value="REMOVE">그룹에서 제외</option>
                            </select>
                          )}
                        </>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
              <div className={styles.danger}>
                {role === 'OWNER' ? (
                  <>
                    <Button size="sm" variant="text" className={styles.dangerBtn} onClick={() => setAsk({ title: '그룹 삭제', confirmText: '삭제', text: `'${group.grpNm}' 그룹을 삭제할까요? 되돌릴 수 없습니다. 이미 열린 대화방과 대화 내용은 남습니다.`, done: '그룹을 삭제했습니다.', job: () => deleteGroup(grpId) })}>그룹 삭제</Button>
                    <span className={styles.caption}>그룹장은 다른 회원에게 넘긴 뒤 나갈 수 있습니다.</span>
                  </>
                ) : (
                  <Button size="sm" variant="text" className={styles.dangerBtn} onClick={() => setAsk({ title: '그룹 나가기', confirmText: '나가기', text: `'${group.grpNm}' 그룹에서 나갈까요? 이미 열린 대화방은 대화방에서 따로 나가야 합니다.`, done: '그룹에서 나갔습니다.', job: () => leaveGroup(grpId) })}>그룹 나가기</Button>
                )}
              </div>
            </Card>
          )}
        </div>
      )}
      <ConfirmModal open={Boolean(ask)} busy={busy} title={ask?.title} confirmText={ask?.confirmText} danger={ask?.danger !== false} onClose={() => setAsk(null)} onConfirm={run}><p>{ask?.text}</p></ConfirmModal>
      {toast && <div className={styles.toast} role="status">{toast}</div>}
    </div>
  );
}

export default function W_Dawon_MBR_GRP_LST_010000() {
  return <LoginRequired><Page /></LoginRequired>;
}
