// W_Dawon_TSK_TEM_REG_030000 — 대화방 팀 등록 (WEB 일반 사용자, 모달 640px)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_TEM_REG_030000 (대화방 팀 등록).md · 2027-01-01 작성 (D-63)
// 방장은 팀을 만들고 고치며, 다른 참여자는 보기만 합니다. 라우터가 지금 화면 위에 겹쳐 그립니다.
import { useCallback, useEffect, useState } from 'react';
import Button from '../../../components/common/Button.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import Modal from '../../../components/common/Modal.jsx';
import { getSocket } from '../../../socket/socketClient.js';
import { deleteTeam, getTeams, saveTeam } from '../../../api/W_Dawon_TSK_TEM_REG_030000.api.js';
import styles from './W_Dawon_TSK_TEM_REG_030000.module.css';

export default function W_Dawon_TSK_TEM_REG_030000({ roomId, onClose }) {
  const [data, setData] = useState(null);
  const [edit, setEdit] = useState(null); // { teamId, teamNm, teamDesc, roles: { userId: 'LEADER'|'MEMBER' } }
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setData(await getTeams(roomId));
    } catch (e) {
      setError(e.message || '팀을 불러오지 못했습니다.');
    }
  }, [roomId]);
  useEffect(() => {
    load();
    const s = getSocket();
    const onUpdated = (p) => { if (p.roomId === roomId) load(); };
    s.on('team:updated', onUpdated);
    return () => s.off('team:updated', onUpdated);
  }, [load, roomId]);

  const run = async (job) => {
    setBusy(true);
    setError('');
    try {
      await job();
      setEdit(null);
      await load();
    } catch (e) {
      setError(e.message || '저장하지 못했습니다.');
    } finally {
      setRemoving(null);
      setBusy(false);
    }
  };
  const startEdit = (t) => {
    setError('');
    setEdit({ teamId: t?.teamId, teamNm: t?.teamNm ?? '', teamDesc: t?.teamDesc ?? '', roles: Object.fromEntries((t?.members ?? []).map((m) => [m.userId, m.teamRoleCd])) });
  };
  const toggle = (userId) => setEdit((e) => {
    const roles = { ...e.roles };
    if (roles[userId]) delete roles[userId];
    else roles[userId] = Object.values(roles).includes('LEADER') ? 'MEMBER' : 'LEADER';
    return { ...e, roles };
  });
  const setLeader = (userId) => setEdit((e) => ({ ...e, roles: Object.fromEntries([...Object.keys(e.roles), userId].map((id) => [id, id === userId ? 'LEADER' : 'MEMBER'])) }));
  const ready = edit?.teamNm.trim() && Object.values(edit.roles).includes('LEADER');

  return (
    <Modal
      open
      width={640}
      title={edit ? (edit.teamId ? '팀 수정' : '새 팀') : '팀'}
      onClose={edit ? () => setEdit(null) : onClose}
      closeOnDim={!edit}
      footer={edit ? (
        <>
          <Button variant="secondary" disabled={busy} onClick={() => setEdit(null)}>취소</Button>
          <Button disabled={!ready || busy} onClick={() => run(() => saveTeam({ roomId, teamId: edit.teamId, teamNm: edit.teamNm, teamDesc: edit.teamDesc, members: Object.entries(edit.roles).map(([userId, teamRoleCd]) => ({ userId, teamRoleCd })) }))}>저장</Button>
        </>
      ) : data?.canEditYn === 'Y' && <Button onClick={() => startEdit(null)}>새 팀 만들기</Button>}
    >
      {error && <p className={styles.error} role="alert">{error}</p>}
      {data && !edit && (
        data.teams.length ? (
          <ul className={styles.teams}>
            {data.teams.map((t) => (
              <li key={t.teamId}>
                <div className={styles.main}>
                  <strong>{t.teamNm}</strong>
                  {t.teamDesc && <p>{t.teamDesc}</p>}
                  <p>{t.members.map((m) => (m.teamRoleCd === 'LEADER' ? `${m.dispNm}(팀장)` : m.dispNm)).join(', ') || '팀원이 없습니다'}</p>
                </div>
                {data.canEditYn === 'Y' && (
                  <>
                    <Button size="sm" variant="secondary" onClick={() => startEdit(t)}>수정</Button>
                    <Button size="sm" variant="text" className={styles.remove} onClick={() => setRemoving(t)}>삭제</Button>
                  </>
                )}
              </li>
            ))}
          </ul>
        ) : <EmptyState symbol="noTalk" title="아직 팀이 없어요" description={data.canEditYn === 'Y' ? '팀을 만들면 팀별로 일정을 나눌 수 있습니다.' : '팀은 방장이 만들 수 있습니다.'} />
      )}
      {edit && (
        <div className={styles.form}>
          <label className={styles.field}><span>팀 이름 *</span><input value={edit.teamNm} maxLength={100} onChange={(e) => setEdit({ ...edit, teamNm: e.target.value })} /></label>
          <label className={styles.field}><span>설명</span><input value={edit.teamDesc} maxLength={500} onChange={(e) => setEdit({ ...edit, teamDesc: e.target.value })} /></label>
          <div className={styles.field}>
            <span>팀원 * ({Object.keys(edit.roles).length}명)</span>
            <ul className={styles.members}>
              {data.roomMembers.map((m) => (
                <li key={m.userId}>
                  <label><input type="checkbox" checked={Boolean(edit.roles[m.userId])} onChange={() => toggle(m.userId)} />{m.dispNm}</label>
                  {edit.roles[m.userId] && <label className={styles.leader}><input type="radio" name="leader" checked={edit.roles[m.userId] === 'LEADER'} onChange={() => setLeader(m.userId)} />팀장</label>}
                </li>
              ))}
            </ul>
            {Object.keys(edit.roles).length > 0 && !Object.values(edit.roles).includes('LEADER') && <p className={styles.error}>팀장을 정해 주세요.</p>}
          </div>
        </div>
      )}
      <Modal open={Boolean(removing)} title="팀 삭제" onClose={() => setRemoving(null)}
        footer={(
          <>
            <Button variant="secondary" disabled={busy} onClick={() => setRemoving(null)}>취소</Button>
            <Button variant="danger" disabled={busy} onClick={() => run(() => deleteTeam(roomId, removing.teamId))}>삭제</Button>
          </>
        )}>
        <p className={styles.text}>&lsquo;{removing?.teamNm}&rsquo; 팀을 삭제할까요? 이 팀의 일정은 대화방 전체 일정으로 남습니다.</p>
      </Modal>
    </Modal>
  );
}
