// W_Dawon_TSK_CAL_LST_540000 — 전체 팀 일정 현황 (WEB 관리자, 조회만)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_CAL_LST_540000 (전체 팀 일정 현황).md · 2027-01-01 작성 (D-67)
import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import { kstDay, PeriodFields } from '../../../components/common/DayChart.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import SlidePanel from '../../../components/common/SlidePanel.jsx';
import TaskStatusChip from '../../../components/common/TaskStatusChip.jsx';
import useFetch from '../../../components/common/useFetch.js';
import { periodText } from '../../../components/common/taskFormat.js';
import ui from '../../../components/common/AdminPage.module.css';
import { pgmPath } from '../../../router/paths.js';
import { getTasks, getTeams } from '../../../api/W_Dawon_TSK_CAL_LST_540000.api.js';

const TASKS = pgmPath('W_Dawon_TSK_STS_REG_510200');
const pct = (v) => (v === null ? '-' : `${v}%`);
const initial = () => ({ fromDt: kstDay(), toDt: kstDay(6), keyword: '' });

export default function W_Dawon_TSK_CAL_LST_540000() {
  const [draft, setDraft] = useState(initial);
  const [cond, setCond] = useState(() => ({ ...draft, page: 1, size: 20 }));
  const [team, setTeam] = useState(null);
  const { data, error } = useFetch(useCallback((signal) => getTeams(cond, { signal }), [cond]), { failText: '팀 일정을 불러오지 못했습니다.' });
  const teamId = team?.teamId;
  const { fromDt, toDt } = cond;
  const loadTasks = useCallback((signal) => getTasks({ teamId, fromDt, toDt }, { signal }).then((d) => ({ teamId, ...d })), [teamId, fromDt, toDt]);
  const { data: got, error: taskError } = useFetch(teamId ? loadTasks : null, { failText: '일정을 불러오지 못했습니다.' });
  const tasks = got && got.teamId === teamId ? got.list : null;
  const search = (next) => { setDraft(next); setCond((c) => ({ ...next, page: 1, size: c.size })); };

  return (
    <div className={ui.page}>
      <Card as="form" className={ui.search} onSubmit={(e) => { e.preventDefault(); search(draft); }}>
        <PeriodFields value={draft} onChange={setDraft} maxDays={31} />
        <label className={ui.field}><span className={ui.fieldLabel}>팀 이름·대화방 이름</span><input className={ui.input} maxLength={50} value={draft.keyword} onChange={(e) => setDraft({ ...draft, keyword: e.target.value })} /></label>
        <div className={ui.searchButtons}><Button type="submit" size="sm">조회</Button><Button variant="secondary" size="sm" onClick={() => search(initial())}>앞으로 7일</Button></div>
      </Card>
      {error && <p className={ui.error} role="alert">{error}</p>}
      <Card>
        <p className={ui.caption}>일정이 있는 팀 {(data?.totalCnt ?? 0).toLocaleString('ko-KR')}개</p>
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead><tr><th>팀</th><th>대화방</th><th className={ui.num}>일정</th><th className={ui.num}>참석자</th><th className={ui.num}>참석 확인</th><th className={ui.num}>완료</th><th className={ui.num}>미완료</th></tr></thead>
            <tbody>{(data?.list ?? []).map((t) => <tr key={t.teamId}><td><button type="button" className={ui.rowButton} onClick={() => setTeam(t)}>{t.teamNm}</button></td><td>{t.roomNm}</td><td className={ui.num}>{t.taskCnt}</td><td className={ui.num}>{t.mbrCnt}</td><td className={ui.num}>{pct(t.confirmRate)}</td><td className={ui.num}>{pct(t.doneRate)}</td><td className={ui.num}>{t.incompleteCnt ? <span className={`${ui.badge} ${ui.badgeAlert}`}>{t.incompleteCnt}</span> : 0}</td></tr>)}{data && !data.list.length && <tr><td colSpan={7} className={ui.empty}>이 기간에 팀 일정이 없습니다</td></tr>}</tbody>
          </table>
        </div>
        <Pagination page={cond.page} size={cond.size} totalCnt={data?.totalCnt ?? 0} onChange={(p) => setCond((c) => ({ ...c, ...p }))} />
        <p className={ui.info}>기간에 하루라도 걸친 일정을 셉니다. 참석자는 일정마다 더한 수이고, 대화방을 나간 사람은 뺍니다.</p>
      </Card>
      <SlidePanel open={Boolean(team)} title={team ? `${team.teamNm} 일정` : ''} onClose={() => setTeam(null)}>
        <div className={ui.stack}>
          <p className={ui.info}>{team?.roomNm} · {fromDt} ~ {toDt}</p>
          {taskError && <p className={ui.error} role="alert">{taskError}</p>}
          {(tasks ?? []).map((t) => (
            <Card key={t.taskId}>
              <div className={ui.bar}><Link className={`${ui.rowButton} ${ui.barText}`} to={`${TASKS}?taskId=${t.taskId}`}>{t.taskTitle}</Link><TaskStatusChip cd={t.taskStsCd} /></div>
              <p className={ui.info}>{periodText(t)}<br />참석 {t.acceptCnt} / {t.mbrCnt}명 · 완료 {t.doneCnt} / {t.mbrCnt}명</p>
            </Card>
          ))}
          {tasks?.length === 200 && <p className={ui.info}>처음 200건만 보입니다. 기간을 줄여 주세요.</p>}
        </div>
      </SlidePanel>
    </div>
  );
}
