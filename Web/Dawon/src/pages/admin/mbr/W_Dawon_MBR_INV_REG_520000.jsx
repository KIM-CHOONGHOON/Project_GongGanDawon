// W_Dawon_MBR_INV_REG_520000 — 초대 현황 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_INV_REG_520000 (초대 현황).md · 2027-01-01 작성 (D-68)
// 초대 코드는 받지 않습니다. 화면이 보일 때 60초마다 다시 읽습니다.
import { useCallback, useState } from 'react';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import { DayChart, KpiCards, lastDays, PeriodFields } from '../../../components/common/DayChart.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import ReasonModal from '../../../components/common/ReasonModal.jsx';
import useFetch from '../../../components/common/useFetch.js';
import ui from '../../../components/common/AdminPage.module.css';
import { cancelInvites, getInvites, getStats } from '../../../api/W_Dawon_MBR_INV_REG_520000.api.js';

const initial = () => ({ ...lastDays(30), inviteTypeCd: '', inviteStsCd: '', keyword: '' });
const OPT = { everyMs: 60 * 1000, failText: '초대 현황을 불러오지 못했습니다.' };
const TONE = { JOINED: ui.badgeOk, ISSUED: ui.badgeWarn };
const pct = (n, total) => (total ? `${Math.round((n / total) * 100)}%` : '-');

export default function W_Dawon_MBR_INV_REG_520000() {
  const [draft, setDraft] = useState(initial);
  const [cond, setCond] = useState(draft);
  const [paging, setPaging] = useState({ page: 1, size: 20 });
  const [target, setTarget] = useState(null); // { userId, nm }
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [modalError, setModalError] = useState('');
  const { fromDt, toDt } = cond;
  const { data: stats, error, reload: reloadStats } = useFetch(useCallback((signal) => getStats({ fromDt, toDt }, { signal }), [fromDt, toDt]), OPT);
  const { data, error: listError, reload } = useFetch(useCallback((signal) => getInvites({ ...cond, ...paging }, { signal }), [cond, paging]), OPT);
  const search = (next) => { setDraft(next); setCond(next); setPaging((p) => ({ ...p, page: 1 })); };
  const field = (k) => ({ value: draft[k], onChange: (e) => setDraft({ ...draft, [k]: e.target.value }) });
  const ask = (userId, nm) => { setModalError(''); setNotice(''); setTarget({ userId, nm }); };

  async function cancel(reasonCn) {
    setBusy(true);
    setModalError('');
    try {
      const d = await cancelInvites({ inviterUserId: target.userId, reasonCn });
      setNotice(`${target.nm}님의 초대 ${d.canceledCnt}건을 취소하고 알렸습니다.`);
      setTarget(null);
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
      <Card as="form" className={ui.search} onSubmit={(e) => { e.preventDefault(); search(draft); }}>
        <PeriodFields value={draft} onChange={setDraft} />
        <label className={ui.field}><span className={ui.fieldLabel}>유형 (목록만)</span><select className={ui.select} {...field('inviteTypeCd')}><option value="">전체</option>{(data?.types ?? []).map((t) => <option key={t.dtlCd} value={t.dtlCd}>{t.dtlNm}</option>)}</select></label>
        <label className={ui.field}><span className={ui.fieldLabel}>상태 (목록만)</span><select className={ui.select} {...field('inviteStsCd')}><option value="">전체</option>{(data?.statuses ?? []).map((t) => <option key={t.dtlCd} value={t.dtlCd}>{t.dtlNm}</option>)}</select></label>
        <label className={ui.field}><span className={ui.fieldLabel}>초대한 회원 (목록만)</span><input className={ui.input} maxLength={50} {...field('keyword')} /></label>
        <div className={ui.searchButtons}><Button type="submit" size="sm">조회</Button><Button variant="secondary" size="sm" onClick={() => search(initial())}>초기화</Button></div>
      </Card>
      {notice && <p className={ui.success} role="status">{notice}</p>}
      {(error || listError) && <p className={ui.error} role="alert">{error || listError}</p>}
      {stats && (
        <>
          <KpiCards items={[
            { label: '만든 초대', value: k.issueCnt, tone: 'text' }, { label: '가입 완료', value: k.joinCnt, sub: pct(k.joinCnt, k.issueCnt), tone: 'success' },
            { label: '만료', value: k.expireCnt, sub: pct(k.expireCnt, k.issueCnt), tone: 'warn' }, { label: '취소', value: k.cancelCnt, sub: pct(k.cancelCnt, k.issueCnt), tone: 'alert' },
          ]} />
          <DayChart title="일자별 초대" days={stats.days} series={[['friendCnt', '친구 초대', 'primary'], ['groupCnt', '그룹 초대', 'gray']]} />
          <Card>
            <h2 className={ui.h2}>많이 초대한 회원</h2>
            <div className={ui.tableWrap}>
              <table className={ui.table}>
                <thead><tr><th>이름</th><th className={ui.num}>만든 초대</th><th className={ui.num}>가입 완료</th><th className={ui.num}>가입 비율</th><th className={ui.num}>아직 유효</th><th>관리</th></tr></thead>
                <tbody>{stats.topInviters.map((t) => <tr key={t.inviterUserId}><td>{t.inviterNm}</td><td className={ui.num}>{t.issueCnt}</td><td className={ui.num}>{t.joinCnt}</td><td className={ui.num}>{pct(t.joinCnt, t.issueCnt)}</td><td className={ui.num}>{t.validCnt}</td><td className={ui.nowrap}>{t.validCnt > 0 && <button type="button" className={`${ui.rowButton} ${ui.dangerText}`} onClick={() => ask(t.inviterUserId, t.inviterNm)}>유효한 초대 모두 취소</button>}</td></tr>)}{!stats.topInviters.length && <tr><td colSpan={6} className={ui.empty}>이 기간에 만든 초대가 없습니다</td></tr>}</tbody>
              </table>
            </div>
          </Card>
        </>
      )}
      <Card>
        <h2 className={ui.h2}>초대 목록</h2>
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead><tr><th>만든 때</th><th>유형</th><th>상태</th><th>초대한 회원</th><th>가입한 회원</th><th>기한</th><th>관리</th></tr></thead>
            <tbody>
              {(data?.list ?? []).map((i) => <tr key={i.inviteId}><td className={ui.nowrap}>{i.regDt.slice(0, 16)}</td><td>{i.inviteTypeNm}{i.grpNm && <span className={ui.muted}> {i.grpNm}</span>}</td><td className={ui.nowrap}><span className={`${ui.badge} ${TONE[i.inviteStsCd] ?? ''}`}>{i.inviteStsNm}</span></td><td>{i.inviterNm}</td><td>{i.joinUserNm || '-'}</td><td className={ui.nowrap}>{i.expireDt.slice(0, 16)}</td><td className={ui.nowrap}>{i.inviteStsCd === 'ISSUED' && <button type="button" className={`${ui.rowButton} ${ui.dangerText}`} onClick={() => ask(i.inviterUserId, i.inviterNm)}>이 회원 초대 취소</button>}</td></tr>)}
              {data && !data.list.length && <tr><td colSpan={7} className={ui.empty}>조건에 맞는 초대가 없습니다</td></tr>}
            </tbody>
          </table>
        </div>
        <Pagination page={paging.page} size={paging.size} totalCnt={data?.totalCnt ?? 0} onChange={(p) => setPaging((v) => ({ ...v, ...p }))} />
        <p className={ui.info}>초대 코드는 누구나 가입에 쓸 수 있어 보여 주지 않습니다. 초대받은 사람의 번호는 저장하지 않습니다.</p>
      </Card>
      <ReasonModal open={Boolean(target)} danger title="유효한 초대 모두 취소" confirmLabel="모두 취소" loading={busy} error={modalError} onConfirm={cancel} onClose={() => setTarget(null)}
        description={<p>{target?.nm}님이 만든 초대 가운데 아직 쓰지 않은 것을 모두 취소합니다. 이미 보낸 초대 링크로는 친구·그룹 연결이 되지 않습니다. 새 초대는 다시 만들 수 있습니다.</p>} />
    </div>
  );
}
