// W_Dawon_MBR_INV_LST_520100 — 소속 수락 현황 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_INV_LST_520100 (소속 수락 현황).md · 2027-01-01 작성 (D-68)
// 그룹 가입 요청만 다룹니다. 관리자는 대신 수락하지 않습니다. 화면이 보일 때 60초마다 다시 읽습니다.
import { useCallback, useState } from 'react';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import { KpiCards, lastDays, PeriodFields } from '../../../components/common/DayChart.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import ReasonModal from '../../../components/common/ReasonModal.jsx';
import useFetch from '../../../components/common/useFetch.js';
import ui from '../../../components/common/AdminPage.module.css';
import { cancelOld, getStats, getWaits } from '../../../api/W_Dawon_MBR_INV_LST_520100.api.js';

const OPT = { everyMs: 60 * 1000, failText: '소속 요청을 불러오지 못했습니다.' };
const EMPTY = { overDays: '0', keyword: '' };
const pct = (n, total) => (total ? `${Math.round((n / total) * 100)}%` : '-');

export default function W_Dawon_MBR_INV_LST_520100() {
  const [periodDraft, setPeriodDraft] = useState(() => lastDays(30));
  const [period, setPeriod] = useState(periodDraft);
  const [draft, setDraft] = useState(EMPTY);
  const [cond, setCond] = useState({ ...EMPTY, page: 1, size: 20 });
  const [asking, setAsking] = useState(false);
  const [overDays, setOverDays] = useState('30');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [modalError, setModalError] = useState('');
  const { data: stats, error, reload: reloadStats } = useFetch(useCallback((signal) => getStats(period, { signal }), [period]), OPT);
  const { data, error: listError, reload } = useFetch(useCallback((signal) => getWaits(cond, { signal }), [cond]), OPT);
  const search = (next) => { setDraft(next); setCond((c) => ({ ...next, page: 1, size: c.size })); };

  async function cancel(reasonCn) {
    setBusy(true);
    setModalError('');
    try {
      const d = await cancelOld({ overDays: Number(overDays), reasonCn });
      setNotice(`가입 요청 ${d.canceledCnt}건을 취소하고 알렸습니다.${d.moreYn === 'Y' ? ' 아직 남은 요청이 있으면 한 번 더 취소해 주세요.' : ''}`);
      setAsking(false);
      await Promise.all([reload(), reloadStats()]);
    } catch (e) {
      setModalError(e.message || '취소하지 못했습니다.');
    } finally {
      setBusy(false);
    }
  }

  const k = stats?.kpi;
  return (
    <div className={ui.page}>
      <Card as="form" className={ui.search} onSubmit={(e) => { e.preventDefault(); setPeriod(periodDraft); }}>
        <PeriodFields value={periodDraft} onChange={setPeriodDraft} />
        <div className={ui.searchButtons}><Button type="submit" size="sm">조회</Button></div>
      </Card>
      {notice && <p className={ui.success} role="status">{notice}</p>}
      {(error || listError) && <p className={ui.error} role="alert">{error || listError}</p>}
      {stats && (
        <KpiCards items={[
          { label: '그룹 가입 요청', value: k.requestCnt, sub: '처음 요청한 날 기준', tone: 'text' }, { label: '수락', value: k.acceptCnt, sub: pct(k.acceptCnt, k.requestCnt), tone: 'success' },
          { label: '대기', value: k.waitCnt, sub: pct(k.waitCnt, k.requestCnt), tone: 'warn' }, { label: '거절·취소', value: k.rejectCnt + k.cancelCnt, sub: `거절 ${k.rejectCnt} · 취소 ${k.cancelCnt}`, tone: 'alert' },
        ]} />
      )}
      <Card>
        <h2 className={ui.h2}>수락을 기다리는 요청</h2>
        <form className={ui.search} onSubmit={(e) => { e.preventDefault(); search(draft); }}>
          <label className={ui.field}><span className={ui.fieldLabel}>기다린 기간</span><select className={ui.select} value={draft.overDays} onChange={(e) => setDraft({ ...draft, overDays: e.target.value })}><option value="0">전체</option><option value="7">7일 이상</option><option value="30">30일 이상</option><option value="60">60일 이상</option><option value="90">90일 이상</option></select></label>
          <label className={ui.field}><span className={ui.fieldLabel}>그룹 이름</span><input className={ui.input} maxLength={50} value={draft.keyword} onChange={(e) => setDraft({ ...draft, keyword: e.target.value })} /></label>
          <div className={ui.searchButtons}><Button type="submit" size="sm">찾기</Button><Button variant="secondary" size="sm" onClick={() => search(EMPTY)}>초기화</Button></div>
        </form>
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead><tr><th>그룹</th><th>유형</th><th>요청받은 회원</th><th>요청한 회원</th><th>마지막 요청</th><th className={ui.num}>기다린 날</th></tr></thead>
            <tbody>{(data?.list ?? []).map((g) => <tr key={`${g.grpId}-${g.userId}`}><td>{g.grpNm}</td><td>{g.grpTypeNm}</td><td>{g.userNm}</td><td>{g.reqUserNm || '-'}</td><td className={ui.nowrap}>{g.reqDt.slice(0, 16)}</td><td className={ui.num}>{g.waitDays >= 30 ? <span className={`${ui.badge} ${ui.badgeWarn}`}>{g.waitDays}일</span> : `${g.waitDays}일`}</td></tr>)}{data && !data.list.length && <tr><td colSpan={6} className={ui.empty}>수락을 기다리는 요청이 없습니다</td></tr>}</tbody>
          </table>
        </div>
        <Pagination page={cond.page} size={cond.size} totalCnt={data?.totalCnt ?? 0} onChange={(p) => setCond((c) => ({ ...c, ...p }))} />
        <p className={ui.info}>가입은 요청받은 회원만 수락할 수 있습니다. 관리자가 대신 수락하거나 회원을 넣을 수 없습니다.</p>
      </Card>
      <Card className={ui.danger}>
        <div className={ui.bar}>
          <div className={ui.barText}><h2 className={ui.h2}>오래된 요청 일괄 취소</h2><p className={ui.info}>마지막으로 요청한 지 30일이 넘도록 답이 없는 요청을 한꺼번에 취소합니다. 그룹 이름 조건과 관계없이 모든 그룹이 대상입니다.</p></div>
          <Button variant="danger" onClick={() => { setModalError(''); setNotice(''); setAsking(true); }}>오래된 요청 취소</Button>
        </div>
      </Card>
      <ReasonModal open={asking} danger title="오래된 가입 요청 취소" confirmLabel="모두 취소" loading={busy} error={modalError} onConfirm={cancel} onClose={() => setAsking(false)}
        description={<p>고른 기간보다 오래 기다린 모든 그룹의 가입 요청을 취소합니다(한 번에 500건). 요청받은 회원과 요청한 회원에게 사유를 알립니다. 그룹장은 다시 요청할 수 있습니다.</p>}>
        <label className={ui.field}><span className={ui.fieldLabel}>기다린 기간</span><select className={ui.select} value={overDays} onChange={(e) => setOverDays(e.target.value)}><option value="30">30일 이상</option><option value="60">60일 이상</option><option value="90">90일 이상</option></select></label>
      </ReasonModal>
    </div>
  );
}
