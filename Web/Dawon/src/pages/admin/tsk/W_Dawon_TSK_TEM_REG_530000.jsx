// W_Dawon_TSK_TEM_REG_530000 — 전체 팀 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_TEM_REG_530000 (전체 팀 관리).md · 2027-01-01 작성 (D-67)
// 팀을 만들거나 팀원을 바꾸는 일은 방장이 하고, 관리자는 정리만 합니다.
import { useCallback, useState } from 'react';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import ReasonModal from '../../../components/common/ReasonModal.jsx';
import SlidePanel from '../../../components/common/SlidePanel.jsx';
import useFetch from '../../../components/common/useFetch.js';
import ui from '../../../components/common/AdminPage.module.css';
import { getMembers, getTeams, removeTeam } from '../../../api/W_Dawon_TSK_TEM_REG_530000.api.js';

export default function W_Dawon_TSK_TEM_REG_530000() {
  const [keyword, setKeyword] = useState('');
  const [cond, setCond] = useState({ keyword: '', page: 1, size: 20 });
  const [team, setTeam] = useState(null);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [modalError, setModalError] = useState('');
  const { data, error, reload } = useFetch(useCallback((signal) => getTeams(cond, { signal }), [cond]), { failText: '팀을 불러오지 못했습니다.' });
  const teamId = team?.teamId;
  const loadMembers = useCallback((signal) => getMembers(teamId, { signal }).then((d) => ({ teamId, ...d })), [teamId]);
  const { data: mbr, error: mbrError } = useFetch(teamId ? loadMembers : null, { failText: '팀원을 불러오지 못했습니다.' });
  const search = (v) => { setKeyword(v); setCond((c) => ({ ...c, keyword: v, page: 1 })); };

  async function remove(reasonCn) {
    setBusy(true);
    setModalError('');
    try {
      await removeTeam({ teamId, reasonCn });
      setNotice(`${team.teamNm} 팀을 정리하고 방장에게 알렸습니다.`);
      setAsking(false);
      setTeam(null);
      await reload();
    } catch (e) {
      setModalError(e.message || '정리하지 못했습니다.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={ui.page}>
      <Card as="form" className={ui.search} onSubmit={(e) => { e.preventDefault(); search(keyword); }}>
        <label className={ui.field}><span className={ui.fieldLabel}>팀 이름·대화방 이름</span><input className={ui.input} maxLength={50} value={keyword} onChange={(e) => setKeyword(e.target.value)} /></label>
        <div className={ui.searchButtons}><Button type="submit" size="sm">조회</Button><Button variant="secondary" size="sm" onClick={() => search('')}>초기화</Button></div>
      </Card>
      {notice && <p className={ui.success} role="status">{notice}</p>}
      {error && <p className={ui.error} role="alert">{error}</p>}
      <Card>
        <p className={ui.caption}>전체 {(data?.totalCnt ?? 0).toLocaleString('ko-KR')}팀</p>
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead><tr><th>팀</th><th>대화방</th><th>팀장</th><th className={ui.num}>팀원</th><th className={ui.num}>일정</th><th>만든 날</th></tr></thead>
            <tbody>{(data?.list ?? []).map((t) => <tr key={t.teamId}><td><button type="button" className={ui.rowButton} onClick={() => { setTeam(t); setNotice(''); }}>{t.teamNm}</button></td><td>{t.roomNm}</td><td>{t.leaderUserNm || '-'}</td><td className={ui.num}>{t.mbrCnt}</td><td className={ui.num}>{t.taskCnt}</td><td className={ui.nowrap}>{t.regDt.slice(0, 10)}</td></tr>)}{data && !data.list.length && <tr><td colSpan={6} className={ui.empty}>조건에 맞는 팀이 없습니다</td></tr>}</tbody>
          </table>
        </div>
        <Pagination page={cond.page} size={cond.size} totalCnt={data?.totalCnt ?? 0} onChange={(p) => setCond((c) => ({ ...c, ...p }))} />
        <p className={ui.info}>팀 이름을 누르면 팀원이 보입니다. 팀을 만들고 팀원을 바꾸는 일은 대화방 방장이 합니다.</p>
      </Card>
      <SlidePanel open={Boolean(team)} title={team?.teamNm} onClose={() => setTeam(null)} footer={<Button variant="danger" onClick={() => { setModalError(''); setAsking(true); }}>팀 정리</Button>}>
        <div className={ui.stack}>
          <p className={ui.info}>{team?.roomNm}{team?.teamDesc ? ` · ${team.teamDesc}` : ''}</p>
          {mbrError && <p className={ui.error} role="alert">{mbrError}</p>}
          <table className={ui.table}><thead><tr><th>이름</th><th>역할</th><th>대화방</th></tr></thead>
            <tbody>{(mbr && mbr.teamId === teamId ? mbr.list : []).map((m) => <tr key={m.userId}><td>{m.userNm}</td><td>{m.teamRoleNm}</td><td>{m.leftYn === 'Y' ? <span className={ui.muted}>나감</span> : '참여 중'}</td></tr>)}</tbody></table>
        </div>
      </SlidePanel>
      <ReasonModal open={asking} danger title="팀 정리" confirmLabel="정리" loading={busy} error={modalError} onConfirm={remove} onClose={() => setAsking(false)} placeholder="방장에게 알림으로 전달됩니다"
        description={<p>"{team?.teamNm}" 팀을 없앱니다. 팀 일정 {team?.taskCnt}건은 지우지 않고 대화방 전체 일정으로 바뀌며, 팀은 되돌릴 수 없습니다.</p>} />
    </div>
  );
}
