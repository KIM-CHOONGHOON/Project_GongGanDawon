// W_Dawon_TSK_STS_DSH_520000 — 전체 업무 현황 대시보드 (WEB 관리자, 조회만)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_STS_DSH_520000 (전체 업무 현황 대시보드).md · 2027-01-01 작성 (D-67)
// 화면이 보일 때 60초마다 다시 읽습니다.
import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import { DayChart, kstDay, KpiCards, lastDays, PeriodFields } from '../../../components/common/DayChart.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import TaskStatusChip from '../../../components/common/TaskStatusChip.jsx';
import useFetch from '../../../components/common/useFetch.js';
import { dtText } from '../../../components/common/taskFormat.js';
import ui from '../../../components/common/AdminPage.module.css';
import { pgmPath } from '../../../router/paths.js';
import { getAlerts, getStats } from '../../../api/W_Dawon_TSK_STS_DSH_520000.api.js';

const TASKS = pgmPath('W_Dawon_TSK_STS_REG_510200');
const pct = (v) => (v === null ? '-' : `${v}%`);
const QUICK = [['오늘', () => lastDays(1)], ['최근 7일', () => lastDays(7)], ['최근 30일', () => lastDays(30)], ['앞으로 7일', () => ({ fromDt: kstDay(), toDt: kstDay(6) })]];

/** 미완료·지연이 많은 곳 표 */
function RankTable({ title, head, rows, name, rowKey, empty }) {
  return (
    <Card>
      <h2 className={ui.h2}>{title}</h2>
      <div className={ui.tableWrap}>
        <table className={ui.table}>
          <thead><tr><th>{head}</th><th className={ui.num}>미완료</th><th className={ui.num}>지연</th><th className={ui.num}>전체</th><th className={ui.num}>완료율</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r[rowKey]}><td>{name(r)}</td><td className={ui.num}>{r.incompleteCnt}</td><td className={ui.num}>{r.delayedCnt}</td><td className={ui.num}>{r.totalCnt}</td><td className={ui.num}>{pct(r.doneRate)}</td></tr>)}{!rows.length && <tr><td colSpan={5} className={ui.empty}>{empty}</td></tr>}</tbody>
        </table>
      </div>
    </Card>
  );
}

export default function W_Dawon_TSK_STS_DSH_520000() {
  const [draft, setDraft] = useState(() => ({ ...lastDays(30), taskTypeCd: '' }));
  const [cond, setCond] = useState(draft);
  const [list, setList] = useState({ taskStsCd: '', page: 1, size: 20 });
  const opt = { everyMs: 60 * 1000, failText: '현황을 불러오지 못했습니다.' };
  const { data, error } = useFetch(useCallback((signal) => getStats(cond, { signal }), [cond]), opt);
  const { data: alerts, error: alertError } = useFetch(useCallback((signal) => getAlerts({ ...cond, ...list }, { signal }), [cond, list]), opt);
  const search = (next) => { setDraft(next); setCond(next); setList((v) => ({ ...v, page: 1 })); };
  const s = data?.summary;
  const share = (n) => (s.totalCnt ? `${Math.round((n / s.totalCnt) * 100)}%` : '-');

  return (
    <div className={ui.page}>
      <Card as="form" className={ui.search} onSubmit={(e) => { e.preventDefault(); search(draft); }}>
        <PeriodFields value={draft} onChange={setDraft} maxDays={366} />
        <label className={ui.field}><span className={ui.fieldLabel}>유형</span><select className={ui.select} value={draft.taskTypeCd} onChange={(e) => setDraft({ ...draft, taskTypeCd: e.target.value })}><option value="">전체</option>{(data?.taskTypes ?? []).map((t) => <option key={t.dtlCd} value={t.dtlCd}>{t.dtlNm}</option>)}</select></label>
        <div className={ui.searchButtons}><Button type="submit" size="sm">조회</Button></div>
        <div className={ui.bar} style={{ width: '100%' }}>{QUICK.map(([nm, f]) => <Button key={nm} size="sm" variant="secondary" onClick={() => search({ ...draft, ...f() })}>{nm}</Button>)}<span className={ui.caption}>마감일 기준 · 60초마다 새로 읽음</span></div>
      </Card>
      {(error || alertError) && <p className={ui.error} role="alert">{error || alertError}</p>}
      {data && (
        <>
          <KpiCards items={[
            { label: '미완료', value: s.incompleteCnt, sub: share(s.incompleteCnt), tone: 'alert' }, { label: '지연', value: s.delayedCnt, sub: share(s.delayedCnt), tone: 'warn' },
            { label: '대기', value: s.pendingCnt, sub: share(s.pendingCnt), tone: 'text' }, { label: '완료', value: s.doneCnt, sub: share(s.doneCnt), tone: 'success' },
          ]} />
          <DayChart title="일자별 상태 변경 (최근 30일)" days={data.dailyTrend} series={[['doneCnt', '완료', 'success'], ['delayedCnt', '지연', 'warn'], ['incompleteCnt', '미완료', 'alert']]} />
          <div className={ui.two}>
            <RankTable title="살펴볼 대화방" head="대화방" rows={data.topRooms} rowKey="roomId" name={(r) => <Link className={ui.rowButton} to={`${TASKS}?roomId=${r.roomId}`}>{r.roomNm}</Link>} empty="미완료·지연이 있는 대화방이 없습니다" />
            <RankTable title="살펴볼 담당자" head="이름" rows={data.topAssignees} rowKey="userId" name={(r) => r.userNm} empty="미완료·지연이 있는 담당자가 없습니다" />
            <RankTable title="살펴볼 팀" head="팀" rows={data.topTeams} rowKey="teamId" name={(r) => <>{r.teamNm} <span className={ui.muted}>{r.roomNm}</span></>} empty="미완료·지연이 있는 팀이 없습니다" />
            <Card>
              <h2 className={ui.h2}>지연·미완료 사유</h2>
              <table className={ui.table}><thead><tr><th>사유</th><th className={ui.num}>미완료</th><th className={ui.num}>지연</th></tr></thead>
                <tbody>{data.reasons.map((r) => <tr key={r.reasonCd}><td>{r.reasonNm}</td><td className={ui.num}>{r.incompleteCnt}</td><td className={ui.num}>{r.delayedCnt}</td></tr>)}{!data.reasons.length && <tr><td colSpan={3} className={ui.empty}>없음</td></tr>}</tbody></table>
            </Card>
          </div>
          <Card>
            <div className={ui.bar}>
              <h2 className={`${ui.h2} ${ui.barText}`}>지연·미완료 업무</h2>
              <select className={ui.select} aria-label="상태 고르기" value={list.taskStsCd} onChange={(e) => setList((v) => ({ ...v, taskStsCd: e.target.value, page: 1 }))}><option value="">지연과 미완료</option><option value="INCOMPLETE">미완료만</option><option value="DELAYED">지연만</option></select>
            </div>
            <div className={ui.tableWrap}>
              <table className={ui.table}>
                <thead><tr><th>상태</th><th>제목</th><th>대화방</th><th>담당자</th><th>마감</th><th className={ui.num}>지난 날</th><th>사유</th></tr></thead>
                <tbody>
                  {(alerts?.tasks ?? []).map((t) => <tr key={t.taskId}><td className={ui.nowrap}><TaskStatusChip cd={t.taskStsCd} /></td><td><Link className={ui.rowButton} to={`${TASKS}?taskId=${t.taskId}`}>{t.taskTitle}</Link></td><td>{t.roomNm}</td><td>{t.assigneeUserNm}</td><td className={ui.nowrap}>{dtText(t.dueDt, t.allDayYn)}{t.changedDueDt && <><br /><span className={ui.muted}>예정 {dtText(t.changedDueDt, t.allDayYn)}</span></>}</td><td className={ui.num}>{t.elapsedDays ? `${t.elapsedDays}일` : '-'}</td><td>{[t.reasonNm, t.reasonCn].filter(Boolean).join(' · ') || '-'}</td></tr>)}
                  {alerts && !alerts.tasks.length && <tr><td colSpan={7} className={ui.empty}>지연되거나 미완료인 업무가 없습니다</td></tr>}
                </tbody>
              </table>
            </div>
            <Pagination page={list.page} size={list.size} totalCnt={alerts?.totalCnt ?? 0} onChange={(p) => setList((v) => ({ ...v, ...p }))} />
            <p className={ui.info}>취소한 업무와 종료된 대화방의 업무는 빼고 셉니다.</p>
          </Card>
        </>
      )}
    </div>
  );
}
