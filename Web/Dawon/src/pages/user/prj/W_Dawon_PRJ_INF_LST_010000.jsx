// W_Dawon_PRJ_INF_LST_010000 — 프로젝트 목록 (WEB 직원 전용, 2027-01-01, D-50)
// 거래별 MD: docs/Web/Dawon/W_Dawon_PRJ_INF_LST_010000 (프로젝트 목록).md
// 공간다원이 기획·개발·유지보수하는 플랫폼을 한 표로 봅니다. 사이드바·로고·색은 WebAdminLayout.
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { IconPlus, IconRefresh, IconSearch } from '@tabler/icons-react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import ui from '../../../components/common/AdminPage.module.css';
import { PROJECT_REG_PATH, PROMPT_WIZARD_PATH } from '../../../router/paths.js';
import { getProjects } from '../../../api/W_Dawon_PRJ_INF_LST_010000.api.js';

const EMPTY = { keyword: '', prjTypeCd: '', prjStsCd: '', promptStsCd: '' };
const PROMPT_STYLE = {
  DRAFT: {},
  READY: { background: 'var(--color-primary-10)', color: 'var(--color-primary)' },
  LOCKED: { background: 'var(--color-text)', color: 'var(--color-card)' },
  REJECTED: { background: 'var(--color-alert-10)', color: 'var(--color-alert)' },
};

export default function W_Dawon_PRJ_INF_LST_010000() {
  const navigate = useNavigate();
  const [cond, setCond] = useState(EMPTY);
  const [query, setQuery] = useState({ ...EMPTY, page: 1, size: 20 });
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setData(await getProjects(query));
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }, [query]);
  useEffect(() => { load(); }, [load]);

  const codes = data?.codes ?? [];
  const nameOf = (grp, cd) => codes.find((c) => c.grpCd === grp && c.dtlCd === cd)?.dtlNm ?? cd;
  const filtered = Object.keys(EMPTY).some((k) => query[k]);
  const filter = (key, label, grp) => (
    <label className={ui.field}>
      <span className={ui.fieldLabel}>{label}</span>
      <select className={ui.select} value={cond[key]} onChange={(e) => setCond({ ...cond, [key]: e.target.value })}>
        <option value="">전체</option>
        {codes.filter((c) => c.grpCd === grp).map((c) => <option key={c.dtlCd} value={c.dtlCd}>{c.dtlNm}</option>)}
      </select>
    </label>
  );

  return (
    <div className={ui.page}>
      <div className={ui.bar}>
        <p className={ui.caption} style={{ marginRight: 'auto' }}>플랫폼을 프로젝트로 등록하고, 개발 방향과 AI 개발 프롬프트를 관리합니다.</p>
        <Button size="sm" onClick={() => navigate(PROJECT_REG_PATH)}><IconPlus size={16} aria-hidden="true" /> 프로젝트 등록</Button>
      </div>

      <Card
        as="form"
        className={ui.search}
        onSubmit={(e) => { e.preventDefault(); setQuery({ ...cond, keyword: cond.keyword.trim(), page: 1, size: query.size }); }}
      >
        <label className={ui.field}>
          <span className={ui.fieldLabel}>이름·Git 스코프</span>
          <input className={ui.input} value={cond.keyword} maxLength={100} onChange={(e) => setCond({ ...cond, keyword: e.target.value })} placeholder="검색어" />
        </label>
        {filter('prjTypeCd', '유형', 'PRJ_TYPE')}
        {filter('prjStsCd', '진행 상태', 'PRJ_STS')}
        {filter('promptStsCd', '프롬프트', 'PROMPT_STS')}
        <div className={ui.searchButtons}>
          <Button type="submit" size="sm"><IconSearch size={16} aria-hidden="true" /> 검색</Button>
          <Button size="sm" variant="secondary" onClick={() => { setCond(EMPTY); setQuery({ ...EMPTY, page: 1, size: query.size }); }}>
            <IconRefresh size={16} aria-hidden="true" /> 초기화
          </Button>
        </div>
      </Card>

      {error && <p className={ui.error} role="alert">{error}</p>}
      {data && !data.list.length && !filtered && (
        <Card>
          <EmptyState
            title="등록된 프로젝트가 없습니다"
            description="플랫폼을 프로젝트로 등록하면 개발 방향을 정리하고 프롬프트를 만들 수 있습니다."
            action={<Button onClick={() => navigate(PROJECT_REG_PATH)}>프로젝트 등록</Button>}
          />
        </Card>
      )}
      {data && (data.list.length > 0 || filtered) && (
        <>
          <Card className={ui.tableWrap}>
            <table className={ui.table}>
              <thead>
                <tr><th>프로젝트</th><th>Git 스코프</th><th>유형</th><th>진행 상태</th><th>담당자</th><th>프롬프트</th><th>시험 통과</th><th>마지막 수정</th><th aria-label="작업" /></tr>
              </thead>
              <tbody>
                {data.list.map((r) => (
                  <tr key={r.prjId}>
                    <td><Link className={ui.rowButton} to={`${PROMPT_WIZARD_PATH}?prjId=${r.prjId}`}>{r.prjNm}</Link></td>
                    <td className={ui.muted}>{r.prjCd}</td>
                    <td>{nameOf('PRJ_TYPE', r.prjTypeCd)}</td>
                    <td>{nameOf('PRJ_STS', r.prjStsCd)}</td>
                    <td>{r.pmUserNm ?? '-'}</td>
                    <td><span className={ui.badge} style={PROMPT_STYLE[r.promptStsCd]}>v{r.verNo} {nameOf('PROMPT_STS', r.promptStsCd)}</span></td>
                    <td className={ui.mono}>
                      {r.passedCnt} / {r.gateCnt}
                      {r.critCnt > 0 && <span className={ui.error}> 실패 {r.critCnt}</span>}
                    </td>
                    <td className={ui.muted}>{r.modDt.slice(0, 16)}</td>
                    <td><Link className={ui.rowButton} to={`${PROJECT_REG_PATH}?prjId=${r.prjId}`}>기본정보</Link></td>
                  </tr>
                ))}
                {!data.list.length && <tr><td colSpan={9} className={ui.empty}>조건에 맞는 프로젝트가 없습니다.</td></tr>}
              </tbody>
            </table>
          </Card>
          <Pagination page={query.page} size={query.size} totalCnt={data.totalCnt} onChange={(p) => setQuery({ ...query, ...p })} />
        </>
      )}
    </div>
  );
}
