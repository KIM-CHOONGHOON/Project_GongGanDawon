// W_Dawon_SYS_PGM_MNG_510100 — 회원별 권한 예외 관리 (WEB 관리자 전용, SYS)
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_PGM_MNG_510100 (회원별 권한 예외 관리).md
// 회원 검색 → 회원 선택 시 우측 슬라이드 패널(실제 적용 권한 + 예외 목록) → 예외 지정·해제(사유 모달).
// 회원번호는 화면에 표시하지 않고 행 식별에만 씁니다. 연락처는 서버가 마스킹한 값만 받습니다.
import { useCallback, useEffect, useMemo, useState } from 'react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import AuthChip from '../../../components/common/AuthChip.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import SlidePanel from '../../../components/common/SlidePanel.jsx';
import ReasonModal from '../../../components/common/ReasonModal.jsx';
import ui from '../../../components/common/AdminPage.module.css';
import { getUserAuth, removeExceptions, searchUsers, setException } from '../../../api/W_Dawon_SYS_PGM_MNG_510100.api.js';
import styles from './W_Dawon_SYS_PGM_MNG_510100.module.css';

const TYPE_NM = { GENERAL: '일반 회원', STAFF: '공간다원 직원', PLATFORM_PARTNER: '플랫폼 거래처' };
const ROLE_NM = { USER: '일반 사용자', ADMIN: '관리자' };
const STS_NM = { ACTIVE: '활성', INACTIVE: '비활성', INVITED: '초대' };
const EXC_STS = { VALID: { nm: '유효', v: 'ALLOW' }, SCHEDULED: { nm: '예정', v: 'NONE' }, EXPIRED: { nm: '만료', v: 'NONE' }, REMOVED: { nm: '해제', v: 'NONE' } };
const EMPTY = { keyword: '', email: '', mobile: '', userTypeCd: '', userStsCd: '' };
const POLL_MS = 60000;

/** datetime-local 값 'YYYY-MM-DDTHH:mm' → 'YYYY-MM-DD HH:mm' */
const toApiDt = (v) => (v ? v.replace('T', ' ') : undefined);

export default function W_Dawon_SYS_PGM_MNG_510100() {
  const [draft, setDraft] = useState(EMPTY);
  const [cond, setCond] = useState(EMPTY);
  const [paging, setPaging] = useState({ page: 1, size: 20 });
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const [selUser, setSelUser] = useState(null); // 목록 행
  const [detail, setDetail] = useState(null);
  const [detailError, setDetailError] = useState('');
  const [effFilter, setEffFilter] = useState('');
  const [onlyException, setOnlyException] = useState(false);

  const [modal, setModal] = useState(null); // { kind: 'SET' } | { kind: 'REMOVE', pgmIds, pgmNm }
  const [form, setForm] = useState({ pgmId: '', authEffectCd: 'ALLOW', startDt: '', endDt: '' });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async (signal) => {
    try {
      const res = await searchUsers({ ...cond, ...paging }, { signal });
      setResult(res);
      setError('');
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || '회원을 불러오지 못했습니다.');
    }
  }, [cond, paging]);

  useEffect(() => {
    const ctl = new AbortController();
    load(ctl.signal);
    const timer = setInterval(() => { if (document.visibilityState === 'visible') load(); }, POLL_MS);
    return () => { ctl.abort(); clearInterval(timer); };
  }, [load]);

  const loadDetail = useCallback(async (userId) => {
    try {
      setDetail(await getUserAuth(userId));
      setDetailError('');
    } catch (e) {
      setDetailError(e.message || '권한을 불러오지 못했습니다.');
    }
  }, []);

  function openUser(u) {
    setSelUser(u);
    setDetail(null);
    setEffFilter('');
    setOnlyException(false);
    setNotice('');
    loadDetail(u.userId);
  }

  function search(e) {
    e?.preventDefault();
    setCond({ ...draft });
    setPaging((p) => ({ ...p, page: 1 }));
  }

  const effective = useMemo(() => {
    const kw = effFilter.trim().toLowerCase();
    return (detail?.effective ?? []).filter((x) => (!onlyException || x.userAuth !== 'NONE')
      && (!kw || x.pgmId.toLowerCase().includes(kw) || x.pgmNm.toLowerCase().includes(kw)));
  }, [detail, effFilter, onlyException]);

  // 자기 자신의 시스템 관리 화면 차단은 서버가 4090(SYS_SELF_LOCK)으로 막고, 그 안내를 모달에 보여 줍니다.

  async function confirm(reasonCn) {
    setSaving(true);
    setSaveError('');
    try {
      if (modal.kind === 'SET') {
        await setException({
          userId: selUser.userId, pgmId: form.pgmId, authEffectCd: form.authEffectCd,
          startDt: toApiDt(form.startDt), endDt: toApiDt(form.endDt), reasonCn,
        });
        setNotice('예외를 지정했습니다. 대상 회원은 다음 요청부터 바로 적용됩니다.');
      } else {
        const res = await removeExceptions({ userId: selUser.userId, pgmIds: modal.pgmIds, reasonCn });
        setNotice(`예외 ${res.removedCnt}건을 해제했습니다.`);
      }
      setModal(null);
      loadDetail(selUser.userId);
      load();
    } catch (e) {
      setSaveError(e.message || '처리하지 못했습니다.');
    } finally {
      setSaving(false);
    }
  }

  const list = result?.list ?? [];

  return (
    <div className={ui.page}>
      <Card as="form" className={ui.search} onSubmit={search}>
        <label className={ui.field}>
          <span className={ui.fieldLabel}>이름</span>
          <input className={ui.input} value={draft.keyword} maxLength={50} onChange={(e) => setDraft({ ...draft, keyword: e.target.value })} />
        </label>
        <label className={ui.field}>
          <span className={ui.fieldLabel}>이메일 (전체 주소)</span>
          <input className={ui.input} type="email" value={draft.email} maxLength={254} autoComplete="off"
            onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
        </label>
        <label className={ui.field}>
          <span className={ui.fieldLabel}>휴대전화 (전체 번호)</span>
          <input className={ui.input} inputMode="numeric" value={draft.mobile} maxLength={13} autoComplete="off"
            onChange={(e) => setDraft({ ...draft, mobile: e.target.value })} />
        </label>
        <label className={ui.field}>
          <span className={ui.fieldLabel}>회원 구분</span>
          <select className={ui.select} value={draft.userTypeCd} onChange={(e) => setDraft({ ...draft, userTypeCd: e.target.value })}>
            <option value="">전체</option>
            {Object.entries(TYPE_NM).map(([cd, nm]) => <option key={cd} value={cd}>{nm}</option>)}
          </select>
        </label>
        <label className={ui.field}>
          <span className={ui.fieldLabel}>상태</span>
          <select className={ui.select} value={draft.userStsCd} onChange={(e) => setDraft({ ...draft, userStsCd: e.target.value })}>
            <option value="">전체</option><option value="ACTIVE">활성</option><option value="INACTIVE">비활성</option>
          </select>
        </label>
        <div className={ui.searchButtons}>
          <Button type="submit" size="sm">검색</Button>
          <Button variant="secondary" size="sm" onClick={() => { setDraft(EMPTY); setCond(EMPTY); setPaging((p) => ({ ...p, page: 1 })); }}>초기화</Button>
        </div>
      </Card>

      <Card>
        <p className={ui.info}>회원을 누르면 실제 적용 권한과 예외 목록이 열립니다. 회원 구분 자체의 변경(직원 등록)은 회원 관리 &gt; 회원·그룹 대리 및 일괄 등록에서 합니다.</p>
        {error && <p className={ui.error} role="alert">{error}</p>}
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead>
              <tr><th>이름</th><th>이메일</th><th>휴대전화</th><th>회원 구분</th><th>권한</th><th>상태</th><th className={ui.num}>예외 수</th></tr>
            </thead>
            <tbody>
              {list.map((u) => (
                <tr key={u.userId} className={selUser?.userId === u.userId ? ui.selectedRow : ''}>
                  <td><button type="button" className={ui.rowButton} onClick={() => openUser(u)}>{u.userNm}</button></td>
                  <td className={ui.muted}>{u.emailMasked || '-'}</td>
                  <td className={ui.muted}>{u.mobileMasked || '-'}</td>
                  <td>{TYPE_NM[u.userTypeCd] ?? u.userTypeCd}</td>
                  <td>{u.userRoleCd === 'ADMIN' ? <span className={[ui.badge, ui.badgeDark].join(' ')}>관리자</span> : ROLE_NM[u.userRoleCd]}</td>
                  <td>{STS_NM[u.userStsCd] ?? u.userStsCd}</td>
                  <td className={ui.num}>{u.exceptionCnt}</td>
                </tr>
              ))}
              {result && !list.length && <tr><td colSpan={7} className={ui.empty}>조건에 맞는 회원이 없습니다</td></tr>}
            </tbody>
          </table>
        </div>
        {result && <Pagination page={paging.page} size={paging.size} totalCnt={result.totalCnt} onChange={setPaging} />}
      </Card>

      <SlidePanel
        open={!!selUser}
        title={selUser ? `${selUser.userNm} 님 권한` : ''}
        onClose={() => setSelUser(null)}
        footer={<Button onClick={() => { setForm({ pgmId: '', authEffectCd: 'ALLOW', startDt: '', endDt: '' }); setSaveError(''); setModal({ kind: 'SET' }); }} disabled={!detail}>예외 지정</Button>}
      >
        {detailError && <p className={ui.error} role="alert">{detailError}</p>}
        {notice && <p className={ui.success} role="status">{notice}</p>}
        {detail && (
          <>
            <p className={styles.summary}>
              {TYPE_NM[detail.user.userTypeCd]} · {ROLE_NM[detail.user.userRoleCd]} · {STS_NM[detail.user.userStsCd] ?? detail.user.userStsCd}
            </p>

            <h3 className={styles.h3}>예외 목록</h3>
            {detail.exceptions.length === 0 && <p className={ui.caption}>지정된 예외가 없습니다. 회원 구분 기본 권한을 따릅니다.</p>}
            <ul className={styles.excList}>
              {detail.exceptions.map((x) => (
                <li key={x.pgmId} className={styles.exc}>
                  <div className={styles.excHead}>
                    <AuthChip value={x.stsCd === 'VALID' || x.stsCd === 'SCHEDULED' ? x.authEffectCd : 'NONE'}
                      label={`${x.authEffectCd === 'ALLOW' ? '허용' : '차단'} · ${EXC_STS[x.stsCd]?.nm ?? x.stsCd}`} />
                    <span className={styles.excNm}>{x.pgmNm}</span>
                    {(x.stsCd === 'VALID' || x.stsCd === 'SCHEDULED') && (
                      <Button variant="text" size="sm" onClick={() => { setSaveError(''); setModal({ kind: 'REMOVE', pgmIds: [x.pgmId], pgmNm: x.pgmNm }); }}>해제</Button>
                    )}
                  </div>
                  <p className={ui.caption}>
                    기간 {x.startDt ? x.startDt.slice(0, 16) : '즉시'} ~ {x.endDt ? x.endDt.slice(0, 16) : '제한 없음'} · {x.modUserNm ?? '-'} · {x.modDt?.slice(0, 16)}
                  </p>
                  <p className={styles.reason}>{x.reasonCn}</p>
                </li>
              ))}
            </ul>

            <h3 className={styles.h3}>실제 적용 권한</h3>
            <div className={styles.effTools}>
              <input className={ui.input} placeholder="화면 ID·이름" value={effFilter} onChange={(e) => setEffFilter(e.target.value)} />
              <label className={ui.check}><input type="checkbox" checked={onlyException} onChange={(e) => setOnlyException(e.target.checked)} />예외만</label>
            </div>
            <table className={[ui.table, styles.effTable].join(' ')}>
              <thead><tr><th>화면</th><th className={ui.center}>구분</th><th className={ui.center}>예외</th><th className={ui.center}>결과</th></tr></thead>
              <tbody>
                {effective.map((x) => (
                  <tr key={x.pgmId}>
                    <td><span className={styles.effNm}>{x.pgmNm}</span><span className={styles.effId}>{x.pgmId}</span></td>
                    <td className={ui.center}><AuthChip value={x.typeAuth} /></td>
                    <td className={ui.center}><AuthChip value={x.userAuth} /></td>
                    <td className={ui.center}><AuthChip value={x.result} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </SlidePanel>

      <ReasonModal
        open={!!modal}
        title={modal?.kind === 'REMOVE' ? '권한 예외 해제' : '권한 예외 지정'}
        description={modal?.kind === 'REMOVE'
          ? <><b>{selUser?.userNm}</b> 님의 <b>{modal.pgmNm}</b> 예외를 해제합니다. 해제하면 회원 구분 기본 권한을 따릅니다.</>
          : <><b>{selUser?.userNm}</b> 님에게 화면 단위 예외를 지정합니다. 같은 화면에 이미 예외가 있으면 바꿉니다.</>}
        confirmLabel={modal?.kind === 'REMOVE' ? '해제' : '지정'}
        danger={modal?.kind === 'REMOVE' || form.authEffectCd === 'DENY'}
        canConfirm={modal?.kind === 'REMOVE' || !!form.pgmId}
        loading={saving}
        error={saveError}
        onConfirm={confirm}
        onClose={() => setModal(null)}
      >
        {modal?.kind === 'SET' && (
          <div className={styles.form}>
            <label className={ui.field}>
              <span className={ui.fieldLabel}>화면</span>
              <select className={ui.select} value={form.pgmId} onChange={(e) => setForm({ ...form, pgmId: e.target.value })}>
                <option value="">화면을 선택하세요</option>
                {(detail?.effective ?? []).map((x) => <option key={x.pgmId} value={x.pgmId}>{x.pgmNm} ({x.pgmId})</option>)}
              </select>
            </label>
            <div className={styles.radios} role="radiogroup" aria-label="허용·차단">
              {['ALLOW', 'DENY'].map((v) => (
                <label key={v} className={ui.check}>
                  <input type="radio" name="authEffectCd" value={v} checked={form.authEffectCd === v} onChange={() => setForm({ ...form, authEffectCd: v })} />
                  {v === 'ALLOW' ? '허용' : '차단'}
                </label>
              ))}
            </div>
            <div className={styles.period}>
              <label className={ui.field}>
                <span className={ui.fieldLabel}>시작 일시 (선택)</span>
                <input className={ui.input} type="datetime-local" value={form.startDt} onChange={(e) => setForm({ ...form, startDt: e.target.value })} />
              </label>
              <label className={ui.field}>
                <span className={ui.fieldLabel}>종료 일시 (선택, 최대 1년)</span>
                <input className={ui.input} type="datetime-local" value={form.endDt} onChange={(e) => setForm({ ...form, endDt: e.target.value })} />
              </label>
            </div>
          </div>
        )}
      </ReasonModal>
    </div>
  );
}
