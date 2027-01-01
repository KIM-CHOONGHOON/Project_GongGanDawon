// W_Dawon_DLV_DRV_LST_020000 — 기사 목록 (WEB 일반 사용자, 2026-12-26, D-37)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_DRV_LST_020000 (기사 목록).md
// 업체 사장·관리자가 기사의 활동 상태·차량번호와 선택한 날짜의 배정·수거·완료 건수를 봅니다.
// 기사 등록·수정(W_Dawon_DLV_DRV_REG_020100)은 라우터가 이 화면 안(Outlet)에 슬라이드 패널로 띄웁니다.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Outlet, useNavigate, useSearchParams } from 'react-router-dom';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { useAuth } from '../../../router/useAuth.js';
import { DLV_COMPANY_PATH, DLV_DRIVER_PATH, DLV_DRIVER_REG_PATH, LOGIN_PATH } from '../../../router/paths.js';
import { getCompanies, getDrivers } from '../../../api/W_Dawon_DLV_DRV_LST_020000.api.js';
import styles from './W_Dawon_DLV_DRV_LST_020000.module.css';

const todayKst = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
const NOT_ACTIVE = {
  PENDING: '승인 대기 중인 업체입니다. 승인되면 기사를 등록할 수 있습니다.',
  SUSPENDED: '정지된 업체입니다. 기사 관리를 쓸 수 없습니다.',
};
const ROLE_NM = { OWNER: '사장', MANAGER: '관리자', DRIVER: '기사' };
const FILTERS = [['Y', '활동'], ['N', '해제'], ['', '전체']];

function stateOf(d) {
  if (d.joinStsCd === 'REQUESTED') return { nm: '수락 대기', cls: styles.wait, off: true };
  if (d.joinStsCd === 'REJECTED') return { nm: '거절', cls: styles.rejected, off: true };
  if (d.driveYn !== 'Y') return { nm: '배송 안 함', cls: styles.wait, off: true }; // 배송을 맡지 않는 사장·관리자 (D-46)
  return d.activeYn === 'Y' ? { nm: '활동', cls: styles.active, off: false } : { nm: '해제', cls: styles.wait, off: true };
}

/** 진행률 — 수거를 마친 비율(골드) 위에 배송 완료 비율(그린) */
function Progress({ d }) {
  if (!d.assignedCnt) return <span className={styles.muted}>-</span>;
  const pct = (n) => Math.round((n / d.assignedCnt) * 100);
  return (
    <div className={styles.progress} role="img" aria-label={`수거 ${pct(d.pickedUpCnt)}%, 배송 완료 ${pct(d.deliveredCnt)}%`}>
      <span className={styles.barPicked} style={{ width: `${pct(d.pickedUpCnt)}%` }} />
      <span className={styles.barDone} style={{ width: `${pct(d.deliveredCnt)}%` }} />
    </div>
  );
}

export default function W_Dawon_DLV_DRV_LST_020000() {
  const { ready, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [companies, setCompanies] = useState(null);
  const [cond, setCond] = useState({ dlvDt: todayKst(), activeYn: 'Y', keyword: '' });
  const [word, setWord] = useState('');
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const seq = useRef(0); // 늦게 온 이전 응답이 새 목록을 덮지 않게

  const loadCompanies = useCallback(async () => {
    setError('');
    try {
      setCompanies((await getCompanies()).list);
    } catch (e) {
      setError(e.message || '배송업체를 불러오지 못했습니다.');
    }
  }, []);
  useEffect(() => { if (isLoggedIn) loadCompanies(); }, [isLoggedIn, loadCompanies]);

  const wanted = params.get('companyId');
  const company = companies?.find((c) => c.companyId === wanted) ?? (wanted ? null : companies?.[0] ?? null);
  const companyId = company?.companyStsCd === 'ACTIVE' ? company.companyId : null;

  const load = useCallback(async () => {
    seq.current += 1;
    const mine = seq.current;
    if (!companyId) return;
    try {
      const d = await getDrivers(companyId, cond);
      if (mine === seq.current) { setList(d.list); setError(''); }
    } catch (e) {
      if (mine === seq.current) setError(e.message || '기사 목록을 불러오지 못했습니다.');
    }
  }, [companyId, cond]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { setList(null); setDone(''); }, [companyId]);

  if (!ready) return null;
  if (!isLoggedIn) {
    return (
      <EmptyState title="로그인이 필요합니다" description="기사를 관리하려면 로그인해 주세요."
        action={<Button onClick={() => navigate(LOGIN_PATH, { state: { returnTo: DLV_DRIVER_PATH } })}>로그인</Button>} />
    );
  }
  if (!companies) {
    return error ? <EmptyState symbol="noWay" title={error} action={<Button variant="secondary" onClick={loadCompanies}>다시 불러오기</Button>} /> : null;
  }
  if (!companies.length) {
    return (
      <EmptyState symbol="noTalk" title="관리하는 배송업체가 없어요" description="배송업체의 사장·관리자만 기사를 관리할 수 있습니다."
        action={<Button variant="secondary" onClick={() => navigate(DLV_COMPANY_PATH)}>배송업체로 가기</Button>} />
    );
  }
  if (!company) {
    return (
      <EmptyState symbol="noWay" title="이 배송업체의 사장·관리자가 아닙니다"
        action={<Button variant="secondary" onClick={() => navigate(DLV_DRIVER_PATH, { replace: true })}>내 업체 보기</Button>} />
    );
  }

  const search = `?companyId=${company.companyId}`;
  const closePanel = () => navigate(`${DLV_DRIVER_PATH}${search}`, { replace: true });
  const openPanel = (userId) => { setDone(''); navigate(`${DLV_DRIVER_REG_PATH}${search}`, { state: userId ? { userId } : null }); };
  const filtered = cond.keyword || cond.activeYn !== 'Y';

  return (
    <div className={styles.page}>
      <div className={styles.topRow}>
        <div>
          <h1 className={styles.title}>기사 관리</h1>
          {companies.length === 1 && <p className={styles.caption}>{company.companyNm}</p>}
        </div>
        <div className={styles.topRight}>
          {companies.length > 1 && (
            <select className={styles.input} aria-label="배송업체 선택" value={company.companyId} onChange={(e) => navigate(`${DLV_DRIVER_PATH}?companyId=${e.target.value}`)}>
              {companies.map((c) => <option key={c.companyId} value={c.companyId}>{c.companyNm}</option>)}
            </select>
          )}
          <Button size="sm" variant="secondary" onClick={() => navigate(`${DLV_COMPANY_PATH}${search}`)}>배송업체 설정</Button>
          {companyId && <Button size="sm" onClick={() => openPanel(null)}>+ 기사 등록</Button>}
        </div>
      </div>

      {!companyId && <p className={styles.band} role="status">{NOT_ACTIVE[company.companyStsCd]}</p>}
      {companyId && (
        <>
          <Card as="form" className={styles.search} onSubmit={(e) => { e.preventDefault(); setCond({ ...cond, keyword: word.trim() }); }}>
            <label className={styles.field}>
              <span>배송일자</span>
              <input className={styles.input} type="date" value={cond.dlvDt} onChange={(e) => { if (e.target.value) setCond({ ...cond, dlvDt: e.target.value }); }} />
            </label>
            <div className={styles.field}>
              <span>상태</span>
              <div className={styles.seg} role="radiogroup" aria-label="기사 상태">
                {FILTERS.map(([cd, nm]) => (
                  <button key={nm} type="button" role="radio" aria-checked={cond.activeYn === cd} className={cond.activeYn === cd ? styles.segOn : ''} onClick={() => setCond({ ...cond, activeYn: cd })}>{nm}</button>
                ))}
              </div>
            </div>
            <label className={styles.field}>
              <span>이름</span>
              <input className={styles.input} value={word} onChange={(e) => setWord(e.target.value)} maxLength={50} placeholder="기사 이름" />
            </label>
            <Button type="submit" size="sm">검색</Button>
          </Card>

          {done && <p className={styles.ok} role="status">{done}</p>}
          {error && <p className={styles.error} role="alert">{error}</p>}

          {list && !list.length && (
            <EmptyState symbol="noTalk" title={filtered ? '조건에 맞는 기사가 없어요' : '아직 등록된 기사가 없어요'}
              description={filtered ? '상태나 이름을 바꿔 보세요.' : '가입한 회원을 휴대전화 번호로 찾아 기사로 초대하세요.'} />
          )}
          {!!list?.length && (
            <Card className={styles.tableCard}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>이름</th><th>역할</th><th>담당 권역</th><th>휴대전화</th><th>차량번호</th><th>상태</th>
                    <th className={styles.num}>배정</th><th className={styles.num}>수거</th><th className={styles.num}>완료</th><th>진행률</th><th>합류일</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((d) => {
                    const st = stateOf(d);
                    return (
                      <tr key={d.userId} className={st.off ? styles.rowOff : ''}>
                        <td><button type="button" className={styles.rowButton} onClick={() => openPanel(d.userId)}>{d.userNm}</button></td>
                        <td>{ROLE_NM[d.companyRoleCd]}</td>
                        <td>{d.zoneNms || '-'}</td>
                        <td className={styles.muted}>{d.mobileNoMasked || '-'}</td>
                        <td>{d.vehicleNo || '-'}</td>
                        <td><span className={`${styles.chip} ${st.cls}`}>{st.nm}</span></td>
                        <td className={styles.num}>{d.assignedCnt}</td>
                        <td className={styles.num}>{d.pickedUpCnt}</td>
                        <td className={styles.num}>{d.deliveredCnt}</td>
                        <td><Progress d={d} /></td>
                        <td className={styles.muted}>{d.joinStsCd === 'ACCEPTED' ? String(d.joinDt).slice(0, 10) : '-'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </Card>
          )}
          <p className={styles.caption}>사장·관리자도 이름을 눌러 &quot;배송 담당&quot;을 켜면 배차받을 수 있습니다. 배정은 그날 맡은 전체 건수, 수거는 수거를 마친 건수(배송 완료 포함)입니다. 취소된 배송은 빼고 셉니다.</p>
          <Outlet context={{ companyId, onClose: closePanel, onDone: (text) => { closePanel(); setDone(text); load(); } }} />
        </>
      )}
    </div>
  );
}
