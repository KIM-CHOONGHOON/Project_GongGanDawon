// W_Dawon_MBR_PRF_UPD_540000 — 사업자 정보 확인 (WEB 관리자, 2026-12-25, D-34)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_PRF_UPD_540000 (사업자 정보 확인).md
// 회원상세구분(판매점·구매점·배송사) 회원의 사업자 정보와 사업자등록증을 보고 확인·반려합니다(사유 10~500자, 대상 회원 알림).
// 확인된 회원만 대화방에서 같은 사업자등록번호의 거래처·배송업체로 배송 주문·취소를 할 수 있습니다.
// 이메일은 마스킹, 회원번호는 표시하지 않습니다. 사이드바·로고는 WebAdminLayout, 60초마다 목록을 다시 받습니다.
import { useCallback, useEffect, useState } from 'react';
import { IconRefresh, IconSearch } from '@tabler/icons-react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import SlidePanel from '../../../components/common/SlidePanel.jsx';
import ReasonModal from '../../../components/common/ReasonModal.jsx';
import ui from '../../../components/common/AdminPage.module.css';
import { getBizUserFile, getBizUsers, putVerify } from '../../../api/W_Dawon_MBR_PRF_UPD_540000.api.js';

const TYPE_NM = { SELLER: '판매점 (도매점)', BUYER: '구매점 (소매점)', CARRIER: '배송사' };
const STS_NM = { WAIT: '확인 대기', VERIFIED: '확인 완료', REJECTED: '반려' };
const POLL_MS = 60000;
const fmtBizNo = (v) => (v && v.length === 10 ? `${v.slice(0, 3)}-${v.slice(3, 5)}-${v.slice(5)}` : v ?? '-');
const stsStyle = (cd) => ({
  WAIT: { background: 'var(--color-text-10)', color: 'var(--color-text)' },
  VERIFIED: { background: 'var(--color-success-10)', color: 'var(--color-success)' },
  REJECTED: { background: 'var(--color-alert-10)', color: 'var(--color-alert)' },
}[cd] ?? {});

export default function W_Dawon_MBR_PRF_UPD_540000() {
  const [cond, setCond] = useState({ bizVerifyStsCd: 'WAIT', userBizTypeCd: '', keyword: '' });
  const [query, setQuery] = useState({ bizVerifyStsCd: 'WAIT', userBizTypeCd: '', keyword: '', page: 1, size: 20 });
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [sel, setSel] = useState(null);
  const [fileUrl, setFileUrl] = useState(null); // { url, type }
  const [fileErr, setFileErr] = useState('');
  const [action, setAction] = useState(null); // VERIFIED | REJECTED
  const [saving, setSaving] = useState(false);
  const [saveErr, setSaveErr] = useState('');
  const [done, setDone] = useState('');

  const load = useCallback(async () => {
    try {
      setData(await getBizUsers(Object.fromEntries(Object.entries(query).filter(([, v]) => v !== ''))));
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

  // 고른 회원의 사업자등록증 미리보기 (로그인이 필요한 파일이라 Blob 으로)
  useEffect(() => {
    setFileErr('');
    if (!sel || sel.bizFileYn !== 'Y') { setFileUrl(null); return undefined; }
    let url = null;
    let alive = true;
    getBizUserFile(sel.userId)
      .then((blob) => { if (!alive) return; url = URL.createObjectURL(blob); setFileUrl({ url, type: blob.type }); })
      .catch((e) => { if (alive) setFileErr(e.message || '파일을 불러오지 못했습니다.'); });
    return () => { alive = false; if (url) URL.revokeObjectURL(url); };
  }, [sel]);

  const search = (e) => {
    e?.preventDefault();
    setQuery({ ...cond, keyword: cond.keyword.trim(), page: 1, size: query.size });
  };

  const confirm = async (reasonCn) => {
    setSaving(true);
    setSaveErr('');
    try {
      await putVerify({ userId: sel.userId, actionCd: action, reasonCn });
      setDone(`${sel.userNm} 회원의 사업자 정보를 ${action === 'VERIFIED' ? '확인' : '반려'}했습니다.`);
      setAction(null);
      setSel(null);
      load();
    } catch (e) {
      setSaveErr(e.message || '처리하지 못했습니다.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={ui.page}>
      <p className={ui.caption}>판매점·구매점·배송사로 저장한 회원의 사업자 정보를 확인합니다. 확인된 회원만 대화방에서 배송 주문·취소를 할 수 있습니다.</p>
      <Card as="form" className={ui.search} onSubmit={search}>
        <label className={ui.field}>
          <span className={ui.fieldLabel}>확인 상태</span>
          <select className={ui.select} value={cond.bizVerifyStsCd} onChange={(e) => setCond({ ...cond, bizVerifyStsCd: e.target.value })}>
            <option value="">전체</option>
            {Object.entries(STS_NM).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label className={ui.field}>
          <span className={ui.fieldLabel}>회원상세구분</span>
          <select className={ui.select} value={cond.userBizTypeCd} onChange={(e) => setCond({ ...cond, userBizTypeCd: e.target.value })}>
            <option value="">전체</option>
            {Object.entries(TYPE_NM).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label className={ui.field}>
          <span className={ui.fieldLabel}>이름·대표자·사업자등록번호</span>
          <input className={ui.input} value={cond.keyword} onChange={(e) => setCond({ ...cond, keyword: e.target.value })} placeholder="검색어" maxLength={50} />
        </label>
        <div className={ui.searchButtons}>
          <Button type="submit" size="sm"><IconSearch size={16} aria-hidden="true" /> 검색</Button>
          <Button type="button" size="sm" variant="secondary" onClick={() => { setCond({ bizVerifyStsCd: '', userBizTypeCd: '', keyword: '' }); setQuery({ bizVerifyStsCd: '', userBizTypeCd: '', keyword: '', page: 1, size: query.size }); }}>
            <IconRefresh size={16} aria-hidden="true" /> 초기화
          </Button>
        </div>
      </Card>

      {done && <p className={ui.success} role="status">{done}</p>}
      {error && <p className={ui.error} role="alert">{error}</p>}
      {data && <p className={ui.caption}>확인 대기 {data.waitCnt}건</p>}

      <Card className={ui.tableWrap}>
        <table className={ui.table}>
          <thead>
            <tr><th>이름</th><th>이메일</th><th>회원상세구분</th><th>사업자등록번호</th><th>대표자</th><th>업태·업종</th><th>등록증</th><th>상태</th><th>변경일</th></tr>
          </thead>
          <tbody>
            {(data?.users ?? []).map((u) => (
              <tr key={u.userId} className={sel?.userId === u.userId ? ui.selectedRow : ''}>
                <td><button type="button" className={ui.rowButton} onClick={() => { setSel(u); setDone(''); }}>{u.userNm}</button></td>
                <td className={ui.muted}>{u.emailMasked}</td>
                <td>{TYPE_NM[u.userBizTypeCd]}</td>
                <td className={ui.mono}>{fmtBizNo(u.bizRegNo)}</td>
                <td>{u.ceoNm ?? '-'}</td>
                <td>{[u.bizCondNm, u.bizItemNm].filter(Boolean).join(' · ') || '-'}</td>
                <td className={ui.center}>{u.bizFileYn === 'Y' ? '있음' : <span className={ui.muted}>없음</span>}</td>
                <td><span className={ui.badge} style={stsStyle(u.bizVerifyStsCd)}>{STS_NM[u.bizVerifyStsCd] ?? '-'}</span></td>
                <td className={ui.muted}>{u.modDt?.slice(0, 16)}</td>
              </tr>
            ))}
            {data && data.users.length === 0 && <tr><td colSpan={9} className={ui.empty}>조건에 맞는 회원이 없습니다.</td></tr>}
          </tbody>
        </table>
      </Card>
      {data && <Pagination page={query.page} size={query.size} totalCnt={data.totalCnt} onChange={({ page, size }) => setQuery({ ...query, page, size: size ?? query.size })} />}

      <SlidePanel
        open={!!sel}
        title="사업자 정보 확인"
        onClose={() => setSel(null)}
        footer={sel && (
          <>
            <Button variant="danger" onClick={() => setAction('REJECTED')}>반려</Button>
            <Button onClick={() => setAction('VERIFIED')}>확인 완료</Button>
          </>
        )}
      >
        {sel && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <dl className={ui.info}>
              <div><b>이름</b> {sel.userNm} · <span className={ui.muted}>{sel.emailMasked}</span></div>
              <div><b>회원상세구분</b> {TYPE_NM[sel.userBizTypeCd]} · <span className={ui.badge} style={stsStyle(sel.bizVerifyStsCd)}>{STS_NM[sel.bizVerifyStsCd] ?? '-'}</span></div>
              <div><b>사업자등록번호</b> {fmtBizNo(sel.bizRegNo)}</div>
              <div><b>대표자</b> {sel.ceoNm ?? '-'}</div>
              <div><b>업장 주소</b> {[sel.bizAddr, sel.bizAddrDtl].filter(Boolean).join(' ') || '-'}</div>
              <div><b>업태</b> {sel.bizCondNm ?? '-'} · <b>업종</b> {sel.bizItemNm ?? '-'}</div>
              {sel.bizVerifyDt && <div><b>마지막 확인·반려</b> {sel.bizVerifyDt.slice(0, 16)}</div>}
            </dl>
            <h3 className={ui.h2}>사업자등록증</h3>
            {sel.bizFileYn !== 'Y' && <p className={ui.error}>올린 사업자등록증이 없습니다. 등록증 없이 확인하지 마세요.</p>}
            {fileErr && <p className={ui.error}>{fileErr}</p>}
            {fileUrl && (fileUrl.type === 'application/pdf'
              ? <a href={fileUrl.url} target="_blank" rel="noopener noreferrer" className={ui.rowButton}>PDF 열기</a>
              : <img src={fileUrl.url} alt="사업자등록증" style={{ maxWidth: '100%', border: '1px solid var(--color-border)', borderRadius: 8 }} />)}
          </div>
        )}
      </SlidePanel>

      <ReasonModal
        open={!!action}
        title={action === 'VERIFIED' ? '사업자 정보 확인 완료' : '사업자 정보 반려'}
        description={sel ? `${sel.userNm} · ${TYPE_NM[sel.userBizTypeCd]} · ${fmtBizNo(sel.bizRegNo)}` : ''}
        confirmLabel={action === 'VERIFIED' ? '확인 완료' : '반려'}
        danger={action === 'REJECTED'}
        loading={saving}
        error={saveErr}
        onConfirm={confirm}
        onClose={() => { setAction(null); setSaveErr(''); }}
      />
    </div>
  );
}
