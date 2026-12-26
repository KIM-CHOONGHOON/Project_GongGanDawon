// W_Dawon_DLV_CMP_REG_570000 — 배송업체 승인·정지 관리 (WEB 관리자, 2026-12-26, D-36)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_CMP_REG_570000 (배송업체 승인·정지 관리).md
// 승인 대기 업체를 먼저 보여 주고, 상세 패널에서 승인·보완 요청·정지·재개합니다(사유 10~500자, 사장 알림 + 사장 화면에 표시).
// 휴대전화는 마스킹, 회원번호는 받지 않습니다. 사이드바·로고는 WebAdminLayout, 60초마다 목록을 다시 받습니다.
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconRefresh, IconSearch } from '@tabler/icons-react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import SlidePanel from '../../../components/common/SlidePanel.jsx';
import ReasonModal from '../../../components/common/ReasonModal.jsx';
import ui from '../../../components/common/AdminPage.module.css';
import { getCompanies, getCompanyDetail, putCompanyStatus } from '../../../api/W_Dawon_DLV_CMP_REG_570000.api.js';

const STS_NM = { PENDING: '승인 대기', ACTIVE: '운영', SUSPENDED: '정지' };
const ROLE_NM = { OWNER: '사장', MANAGER: '관리자', DRIVER: '기사' };
const ACTION = {
  APPROVE: { nm: '승인', desc: '승인하면 바로 배송 업무를 시작할 수 있습니다.' },
  SUPPLEMENT: { nm: '보완 요청', desc: '승인 대기를 유지하고, 사장 화면에 사유를 보여 줍니다.' },
  SUSPEND: { nm: '정지', desc: '정지하면 새 배송 등록과 업체 설정 변경, 구성원 수락이 막힙니다.', danger: true },
  RESUME: { nm: '재개', desc: '재개하면 바로 배송 업무를 다시 할 수 있습니다.' },
};
const VERIFY_PATH = '/web/admin/dawon/mbr/prf/upd/540000'; // W_Dawon_MBR_PRF_UPD_540000 사업자 정보 확인
const POLL_MS = 60000;
const EMPTY = { companyStsCd: '', keyword: '' };
const fmtBizNo = (v) => String(v ?? '-').replace(/^(\d{3})(\d{2})(\d{5})$/, '$1-$2-$3');
const stsStyle = (cd) => ({
  PENDING: { background: 'var(--color-text-10)', color: 'var(--color-text)' },
  ACTIVE: { background: 'var(--color-success-10)', color: 'var(--color-success)' },
  SUSPENDED: { background: 'var(--color-alert-10)', color: 'var(--color-alert)' },
}[cd] ?? {});
const memberSts = (m) => {
  if (m.joinStsCd === 'REQUESTED') return '수락 대기';
  if (m.joinStsCd === 'REJECTED') return '거절';
  return m.activeYn === 'Y' ? '활동' : '해제';
};

export default function W_Dawon_DLV_CMP_REG_570000() {
  const [cond, setCond] = useState(EMPTY);
  const [query, setQuery] = useState({ ...EMPTY, page: 1, size: 20 });
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [selId, setSelId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailErr, setDetailErr] = useState('');
  const [action, setAction] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveErr, setSaveErr] = useState('');

  const load = useCallback(async () => {
    try {
      setData(await getCompanies(query));
      setError('');
    } catch (e) {
      setError(e.message || '목록을 불러오지 못했습니다.');
    }
  }, [query]);

  useEffect(() => {
    load();
    const t = setInterval(() => { if (document.visibilityState === 'visible') load(); }, POLL_MS);
    return () => clearInterval(t);
  }, [load]);

  useEffect(() => {
    setDetail(null);
    setDetailErr('');
    if (!selId) return undefined;
    let alive = true;
    getCompanyDetail(selId)
      .then((d) => { if (alive) setDetail(d); })
      .catch((e) => { if (alive) setDetailErr(e.message || '상세 정보를 불러오지 못했습니다.'); });
    return () => { alive = false; };
  }, [selId]);

  const search = (e) => {
    e.preventDefault();
    setQuery({ ...cond, keyword: cond.keyword.trim(), page: 1, size: query.size });
  };
  const reset = () => {
    setCond(EMPTY);
    setQuery({ ...EMPTY, page: 1, size: query.size });
  };

  const c = detail?.company;
  const confirm = async (reasonCn) => {
    setSaving(true);
    setSaveErr('');
    try {
      await putCompanyStatus({ companyId: c.companyId, actionCd: action, reasonCn });
      setDone(`"${c.companyNm}" ${ACTION[action].nm} 처리했습니다.`);
      setAction(null);
      setSelId(null);
      load();
    } catch (e) {
      setSaveErr(e.message || '처리하지 못했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const bizBlocked = c?.ownerBizOkYn !== 'Y';
  const footer = c && c.selfYn !== 'Y' && (
    <>
      {c.companyStsCd === 'PENDING' && (
        <>
          <Button variant="secondary" onClick={() => setAction('SUPPLEMENT')}>보완 요청</Button>
          <Button onClick={() => setAction('APPROVE')} disabled={bizBlocked}>승인</Button>
        </>
      )}
      {c.companyStsCd === 'ACTIVE' && <Button variant="danger" onClick={() => setAction('SUSPEND')}>정지</Button>}
      {c.companyStsCd === 'SUSPENDED' && <Button variant="secondary" onClick={() => setAction('RESUME')} disabled={bizBlocked}>재개</Button>}
    </>
  );

  return (
    <div className={ui.page}>
      <p className={ui.caption}>개설을 신청한 배송업체를 승인하고, 문제가 있는 업체를 정지·재개합니다. 사유는 사장에게 알림으로 가고 사장 화면에 표시됩니다.</p>
      <Card as="form" className={ui.search} onSubmit={search}>
        <label className={ui.field}>
          <span className={ui.fieldLabel}>업체 상태</span>
          <select className={ui.select} value={cond.companyStsCd} onChange={(e) => setCond({ ...cond, companyStsCd: e.target.value })}>
            <option value="">전체</option>
            {Object.entries(STS_NM).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label className={ui.field}>
          <span className={ui.fieldLabel}>업체명·사업자등록번호</span>
          <input className={ui.input} value={cond.keyword} onChange={(e) => setCond({ ...cond, keyword: e.target.value })} placeholder="검색어" maxLength={100} />
        </label>
        <div className={ui.searchButtons}>
          <Button type="submit" size="sm"><IconSearch size={16} aria-hidden="true" /> 검색</Button>
          <Button size="sm" variant="secondary" onClick={reset}><IconRefresh size={16} aria-hidden="true" /> 초기화</Button>
        </div>
      </Card>

      {done && <p className={ui.success} role="status">{done}</p>}
      {error && <p className={ui.error} role="alert">{error}</p>}
      {data && <p className={ui.caption}>승인 대기 {data.pendingCnt}곳</p>}

      <Card className={ui.tableWrap}>
        <table className={ui.table}>
          <thead>
            <tr><th>업체명</th><th>사업자등록번호</th><th>상태</th><th>사장</th><th className={ui.num}>구성원</th><th className={ui.num}>거래처</th><th className={ui.num}>이번 달 요청</th><th>개설일</th></tr>
          </thead>
          <tbody>
            {(data?.list ?? []).map((r) => (
              <tr key={r.companyId} className={selId === r.companyId ? ui.selectedRow : ''}>
                <td><button type="button" className={ui.rowButton} onClick={() => { setSelId(r.companyId); setDone(''); }}>{r.companyNm}</button></td>
                <td className={ui.mono}>{fmtBizNo(r.bizRegNo)}</td>
                <td>
                  <span className={ui.badge} style={stsStyle(r.companyStsCd)}>{STS_NM[r.companyStsCd]}</span>
                  {r.supplementYn === 'Y' && <span className={ui.caption}> 보완 요청함</span>}
                </td>
                <td>{r.ownerNm ?? '-'}</td>
                <td className={ui.num}>{r.mbrCnt}</td>
                <td className={ui.num}>{r.partnerCnt}</td>
                <td className={ui.num}>{r.monthReqCnt.toLocaleString()}</td>
                <td className={ui.muted}>{r.regDt?.slice(0, 10)}</td>
              </tr>
            ))}
            {data && !data.list.length && <tr><td colSpan={8} className={ui.empty}>조건에 맞는 배송업체가 없습니다.</td></tr>}
          </tbody>
        </table>
      </Card>
      {data && <Pagination page={query.page} size={query.size} totalCnt={data.totalCnt} onChange={({ page, size }) => setQuery({ ...query, page, size: size ?? query.size })} />}

      <SlidePanel open={!!selId} title="배송업체 상세" onClose={() => { if (!action) setSelId(null); }} footer={footer || null}>
        {detailErr && <p className={ui.error} role="alert">{detailErr}</p>}
        {c && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div>
              <h3 className={ui.h2}>{c.companyNm} <span className={ui.badge} style={stsStyle(c.companyStsCd)}>{STS_NM[c.companyStsCd]}</span></h3>
              {c.stsReasonCn && (
                <p className={ui.info} style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                  최근 처리 {c.stsChgDt?.slice(0, 16)}{c.stsChgUserNm ? ` · ${c.stsChgUserNm}` : ''}{'\n'}사유: {c.stsReasonCn}
                </p>
              )}
            </div>
            {c.selfYn === 'Y' && <p className={ui.error}>본인이 소속된 업체입니다. 다른 관리자가 처리해야 합니다.</p>}
            {bizBlocked && c.companyStsCd !== 'ACTIVE' && (
              <p className={ui.error}>
                같은 사업자등록번호로 확인 완료된 사장이 없어 {c.companyStsCd === 'PENDING' ? '승인' : '재개'}할 수 없습니다.{' '}
                <Link to={VERIFY_PATH} className={ui.rowButton}>사업자 정보 확인으로 가기</Link>
              </p>
            )}
            {c.companyStsCd === 'ACTIVE' && c.openReqCnt > 0 && <p className={ui.error}>진행 중인 배송이 {c.openReqCnt}건 있습니다. 정지하면 이 배송의 처리도 막힐 수 있습니다.</p>}
            <div className={ui.info}>
              <div><b>사업자등록번호</b> {fmtBizNo(c.bizRegNo)}</div>
              <div><b>대표 전화</b> {c.telNo ?? '-'}</div>
              <div><b>주소</b> {c.addr ?? '-'}</div>
              <div><b>개설일</b> {c.regDt?.slice(0, 16)} · <b>마지막 수정</b> {c.modDt?.slice(0, 16)}</div>
              <div><b>업체 공지방</b> {c.roomYn === 'Y' ? '있음' : '없음'}</div>
            </div>
            <div className={ui.info}>
              <div><b>마감 시각</b> {c.cutoffTm} · <b>자동 접수</b> {c.autoAcceptYn === 'Y' ? '사용' : '사용 안 함'}</div>
              <div><b>묶음 반경</b> {c.groupRadiusM.toLocaleString()}m · <b>최대 봉투</b> {c.groupMaxBag}개</div>
              <div><b>AI 문구 분석</b> {c.parseLlmYn === 'Y' ? '사용' : '사용 안 함'} · <b>파일 보관</b> {c.fileRetentionDays}일</div>
            </div>
            <div className={ui.tableWrap}>
              <table className={ui.table}>
                <thead><tr><th>이름</th><th>휴대전화</th><th>역할</th><th>상태</th><th>사업자 확인</th></tr></thead>
                <tbody>
                  {detail.members.map((m, i) => (
                    // 회원번호를 받지 않아 순번을 key 로 씁니다(패널을 열 때마다 새로 받는 고정 목록)
                    // eslint-disable-next-line react/no-array-index-key
                    <tr key={i}>
                      <td>{m.userNm}</td>
                      <td className={ui.muted}>{m.mobileNoMasked ?? '-'}</td>
                      <td>{ROLE_NM[m.companyRoleCd]}</td>
                      <td>{memberSts(m)}</td>
                      <td>{m.bizOkYn === 'Y' ? '확인 완료' : <span className={ui.muted}>-</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </SlidePanel>

      <ReasonModal
        open={!!action}
        title={action ? `배송업체 ${ACTION[action].nm}` : ''}
        description={action && c ? `${c.companyNm} · ${ACTION[action].desc}${action === 'SUSPEND' && c.openReqCnt > 0 ? ` 진행 중인 배송이 ${c.openReqCnt}건 있습니다.` : ''}` : ''}
        confirmLabel={action ? ACTION[action].nm : ''}
        danger={!!action && !!ACTION[action].danger}
        loading={saving}
        error={saveErr}
        onConfirm={confirm}
        onClose={() => { setAction(null); setSaveErr(''); }}
      />
    </div>
  );
}
