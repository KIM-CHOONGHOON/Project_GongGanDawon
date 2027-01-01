// W_Dawon_AUT_LGN_UPD_520100 — 비밀번호 변경 이력 조회 (WEB 관리자, 조회만)
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_LGN_UPD_520100 (비밀번호 변경 이력 조회).md · 2027-01-01 작성 (D-66)
// 회원은 로그인 이력 화면에서 화면 내부 상태로 넘겨받습니다(회원번호를 주소에 남기지 않음).
import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import { DayChart, lastDays, PeriodFields } from '../../../components/common/DayChart.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import ui from '../../../components/common/AdminPage.module.css';
import { pgmPath } from '../../../router/paths.js';
import { getPwdHists, getPwdTrend } from '../../../api/W_Dawon_AUT_LGN_UPD_520100.api.js';

const TONE = { JOIN: 'success', CHANGE: 'primary', RESET: 'warn', REHASH: 'gray' };
const initial = () => ({ ...lastDays(30), pwdChgTypeCd: '' });

export default function W_Dawon_AUT_LGN_UPD_520100() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const userId = state?.userId ?? '';
  const [draft, setDraft] = useState(initial);
  const [cond, setCond] = useState(draft);
  const [paging, setPaging] = useState({ page: 1, size: 20 });
  const [data, setData] = useState(null);
  const [trend, setTrend] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async (signal) => {
    try {
      const [l, t] = await Promise.all([getPwdHists({ ...cond, userId, ...paging }, { signal }), getPwdTrend({ ...cond, userId }, { signal })]);
      setData(l);
      setTrend(t);
      setError('');
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || '이력을 불러오지 못했습니다.');
    }
  }, [cond, userId, paging]);
  useEffect(() => { const ac = new AbortController(); load(ac.signal); return () => ac.abort(); }, [load]);
  const search = (next) => { setDraft(next); setCond(next); setPaging((p) => ({ ...p, page: 1 })); };

  return (
    <div className={ui.page}>
      <Card as="form" className={ui.search} onSubmit={(e) => { e.preventDefault(); search(draft); }}>
        <PeriodFields value={draft} onChange={setDraft} />
        <label className={ui.field}><span className={ui.fieldLabel}>유형</span><select className={ui.select} value={draft.pwdChgTypeCd} onChange={(e) => setDraft({ ...draft, pwdChgTypeCd: e.target.value })}><option value="">전체</option>{(trend?.types ?? []).map((t) => <option key={t.dtlCd} value={t.dtlCd}>{t.dtlNm}</option>)}</select></label>
        <div className={ui.searchButtons}><Button type="submit" size="sm">조회</Button><Button variant="secondary" size="sm" onClick={() => search(initial())}>초기화</Button></div>
      </Card>
      <div className={ui.bar}>
        <p className={ui.barText}>{userId ? `${state.userNm}님의 이력만 보고 있습니다` : '모든 회원의 이력입니다'}</p>
        {userId && <Button size="sm" variant="secondary" onClick={() => { setPaging((p) => ({ ...p, page: 1 })); navigate('.', { replace: true, state: null }); }}>모든 회원 보기</Button>}
        <Button size="sm" variant="secondary" onClick={() => navigate(pgmPath('W_Dawon_AUT_LGN_DTL_520000'))}>회원 고르기</Button>
      </div>
      {error && <p className={ui.error} role="alert">{error}</p>}
      {trend && <DayChart title="일자별 변경" days={trend.days} series={trend.types.map((t) => [t.dtlCd, t.dtlNm, TONE[t.dtlCd] ?? 'text'])} />}
      {data && (
        <Card>
          <h2 className={ui.h2}>변경 이력</h2>
          <div className={ui.tableWrap}>
            <table className={ui.table}><thead><tr><th>일시</th><th>회원</th><th>유형</th><th>기기</th><th>운영체제·브라우저</th><th>접속 주소</th></tr></thead>
              <tbody>{data.list.map((h) => <tr key={h.pwdHistId}><td className={ui.nowrap}>{h.chgDt.slice(0, 16)}</td><td>{h.userNm}</td><td>{h.pwdChgTypeNm}</td><td>{h.deviceNm || h.deviceTypeNm || '-'}</td><td>{h.osNm || '-'}</td><td className={ui.mono}>{h.ipMasked || '-'}</td></tr>)}{!data.list.length && <tr><td colSpan={6} className={ui.empty}>조건에 맞는 이력이 없습니다</td></tr>}</tbody></table>
          </div>
          <Pagination page={paging.page} size={paging.size} totalCnt={data.totalCnt} onChange={(p) => setPaging((v) => ({ ...v, ...p }))} />
          <p className={ui.info}>비밀번호는 어떤 형태로도 보이지 않습니다. 이력은 3년 뒤 자동으로 삭제됩니다.</p>
        </Card>
      )}
    </div>
  );
}
