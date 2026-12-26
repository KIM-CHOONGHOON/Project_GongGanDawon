// W_Dawon_DLV_PRT_LST_010000 — 거래처 목록 (WEB 일반 사용자, 2026-12-26, D-38)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_PRT_LST_010000 (거래처 목록).md
// 업체 사장·관리자가 소매점·도매점 거래처를 유형·권역·이름(별칭)으로 찾습니다.
// 거래처 등록·수정(W_Dawon_DLV_PRT_REG_010100)은 라우터가 이 화면 안(Outlet)에 슬라이드 패널로 띄웁니다.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Outlet, useNavigate, useSearchParams } from 'react-router-dom';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import { useAuth } from '../../../router/useAuth.js';
import { DLV_COMPANY_PATH, DLV_PARTNER_PATH, DLV_PARTNER_REG_PATH, LOGIN_PATH } from '../../../router/paths.js';
import { getCompanies, getPartners, getZones } from '../../../api/W_Dawon_DLV_PRT_LST_010000.api.js';
import styles from './W_Dawon_DLV_PRT_LST_010000.module.css';

const TYPE_NM = { RETAIL: '소매점', WHOLESALE: '도매점' };
const NOT_ACTIVE = {
  PENDING: '승인 대기 중인 업체입니다. 승인되면 거래처를 등록할 수 있습니다.',
  SUSPENDED: '정지된 업체입니다. 거래처 관리를 쓸 수 없습니다.',
};
const INIT = { partnerTypeCd: '', zoneId: '', useYn: 'Y', noGeoYn: 'N', keyword: '', page: 1, size: 20 };

export default function W_Dawon_DLV_PRT_LST_010000() {
  const { ready, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [companies, setCompanies] = useState(null);
  const [zones, setZones] = useState([]);
  const [cond, setCond] = useState(INIT);
  const [word, setWord] = useState('');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [done, setDone] = useState(null); // { text, warn }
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
      const d = await getPartners(companyId, cond);
      if (mine === seq.current) { setData(d); setError(''); }
    } catch (e) {
      if (mine === seq.current) setError(e.message || '거래처 목록을 불러오지 못했습니다.');
    }
  }, [companyId, cond]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    setData(null);
    setDone(null);
    setZones([]);
    setCond(INIT);
    setWord('');
    if (!companyId) return undefined;
    let alive = true;
    // 권역을 못 불러와도 목록은 쓸 수 있으므로 오류는 띄우지 않습니다
    getZones(companyId).then((d) => { if (alive) setZones(d.list); }).catch(() => {});
    return () => { alive = false; };
  }, [companyId]);

  if (!ready) return null;
  if (!isLoggedIn) {
    return (
      <EmptyState title="로그인이 필요합니다" description="거래처를 관리하려면 로그인해 주세요."
        action={<Button onClick={() => navigate(LOGIN_PATH, { state: { returnTo: DLV_PARTNER_PATH } })}>로그인</Button>} />
    );
  }
  if (!companies) {
    return error ? <EmptyState symbol="noWay" title={error} action={<Button variant="secondary" onClick={loadCompanies}>다시 불러오기</Button>} /> : null;
  }
  if (!companies.length) {
    return (
      <EmptyState symbol="noTalk" title="관리하는 배송업체가 없어요" description="배송업체의 사장·관리자만 거래처를 관리할 수 있습니다."
        action={<Button variant="secondary" onClick={() => navigate(DLV_COMPANY_PATH)}>배송업체로 가기</Button>} />
    );
  }
  if (!company) {
    return (
      <EmptyState symbol="noWay" title="이 배송업체의 사장·관리자가 아닙니다"
        action={<Button variant="secondary" onClick={() => navigate(DLV_PARTNER_PATH, { replace: true })}>내 업체 보기</Button>} />
    );
  }

  const search = `?companyId=${company.companyId}`;
  const change = (next) => setCond((p) => ({ ...p, ...next, page: 1 }));
  const closePanel = () => navigate(`${DLV_PARTNER_PATH}${search}`, { replace: true });
  const openPanel = (partnerId) => { setDone(null); navigate(`${DLV_PARTNER_REG_PATH}${search}`, { state: partnerId ? { partnerId } : null }); };
  const filtered = ['partnerTypeCd', 'zoneId', 'useYn', 'noGeoYn', 'keyword'].some((k) => cond[k] !== INIT[k]);
  const list = data?.list;

  return (
    <div className={styles.page}>
      <div className={styles.topRow}>
        <div>
          <h1 className={styles.title}>거래처 관리</h1>
          {companies.length === 1 && <p className={styles.caption}>{company.companyNm}</p>}
        </div>
        <div className={styles.topRight}>
          {companies.length > 1 && (
            <select className={styles.input} aria-label="배송업체 선택" value={company.companyId} onChange={(e) => navigate(`${DLV_PARTNER_PATH}?companyId=${e.target.value}`)}>
              {companies.map((c) => <option key={c.companyId} value={c.companyId}>{c.companyNm}</option>)}
            </select>
          )}
          <Button size="sm" variant="secondary" onClick={() => navigate(`${DLV_COMPANY_PATH}${search}`)}>배송업체 설정</Button>
          {companyId && <Button size="sm" onClick={() => openPanel(null)}>+ 거래처 등록</Button>}
        </div>
      </div>

      {!companyId && <p className={styles.band} role="status">{NOT_ACTIVE[company.companyStsCd]}</p>}
      {companyId && (
        <>
          <Card as="form" className={styles.search} onSubmit={(e) => { e.preventDefault(); change({ keyword: word.trim() }); }}>
            <label className={styles.field}>
              <span>유형</span>
              <select className={styles.input} value={cond.partnerTypeCd} onChange={(e) => change({ partnerTypeCd: e.target.value })}>
                <option value="">전체</option>
                <option value="RETAIL">소매점</option>
                <option value="WHOLESALE">도매점</option>
              </select>
            </label>
            <label className={styles.field}>
              <span>권역</span>
              <select className={styles.input} value={cond.zoneId} onChange={(e) => change({ zoneId: e.target.value })}>
                <option value="">전체</option>
                {zones.map((z) => <option key={z.zoneId} value={z.zoneId}>{z.zoneNm} ({z.partnerCnt})</option>)}
                <option value="NONE">권역 없음</option>
              </select>
            </label>
            <label className={styles.field}>
              <span>사용 여부</span>
              <select className={styles.input} value={cond.useYn} onChange={(e) => change({ useYn: e.target.value })}>
                <option value="Y">사용</option>
                <option value="N">사용 중지</option>
                <option value="">전체</option>
              </select>
            </label>
            <label className={`${styles.field} ${styles.grow}`}>
              <span>거래처명·별칭</span>
              <input className={styles.input} value={word} onChange={(e) => setWord(e.target.value)} maxLength={100} placeholder="예: 강남슈즈" />
            </label>
            <Button type="submit" size="sm">검색</Button>
            <label className={styles.check}>
              <input type="checkbox" checked={cond.noGeoYn === 'Y'} onChange={(e) => change({ noGeoYn: e.target.checked ? 'Y' : 'N' })} />
              위치 미확인만
            </label>
          </Card>

          {done && <p className={styles.ok} role="status">{done.text}</p>}
          {done?.warn && <p className={styles.band}>{done.warn}</p>}
          {error && <p className={styles.error} role="alert">{error}</p>}

          {list && !list.length && (
            <EmptyState symbol="noTalk" title={filtered ? '조건에 맞는 거래처가 없어요' : '아직 등록된 거래처가 없어요'}
              description={filtered ? '유형이나 검색어를 바꿔 보세요.' : '배송을 보내고 받을 소매점·도매점을 등록하세요.'} />
          )}
          {!!list?.length && (
            <>
              <Card className={styles.tableCard}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>거래처명</th><th>유형</th><th>권역</th><th>주소</th>
                      <th className={styles.num}>별칭</th><th className={styles.num}>직원</th><th>위치</th><th>대화방</th>
                    </tr>
                  </thead>
                  <tbody>
                    {list.map((p) => (
                      <tr key={p.partnerId} className={p.useYn === 'N' ? styles.rowOff : ''}>
                        <td>
                          <button type="button" className={styles.rowButton} onClick={() => openPanel(p.partnerId)}>{p.partnerNm}</button>
                          {p.useYn === 'N' && <span className={`${styles.chip} ${styles.gray} ${styles.offChip}`}>중지</span>}
                        </td>
                        <td>{TYPE_NM[p.partnerTypeCd]}</td>
                        <td>{p.zoneNm || <span className={styles.muted}>-</span>}</td>
                        <td className={styles.addr} title={[p.addr, p.addrDtl].filter(Boolean).join(' ')}>{[p.addr, p.addrDtl].filter(Boolean).join(' ')}</td>
                        <td className={styles.num}>{p.aliasCnt}</td>
                        <td className={styles.num}>{p.mbrCnt}</td>
                        <td><span className={`${styles.chip} ${p.geoYn === 'Y' ? styles.green : styles.gold}`}>{p.geoYn === 'Y' ? '확인됨' : '위치 미확인'}</span></td>
                        <td className={styles.muted}>{p.roomYn === 'Y' ? '있음' : '없음'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
              <Pagination page={cond.page} size={cond.size} totalCnt={data.totalCnt} onChange={({ page, size }) => setCond((p) => ({ ...p, page, size: size ?? p.size }))} />
            </>
          )}
          <Outlet context={{ companyId, onClose: closePanel, reload: load, onDone: (text, warn) => { closePanel(); setDone({ text, warn }); load(); } }} />
        </>
      )}
    </div>
  );
}
