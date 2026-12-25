// W_Dawon_MBR_GRP_REG_510100 — 회원·그룹 대리 및 일괄 등록 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_GRP_REG_510100 (회원·그룹 대리 및 일괄 등록).md
// 2026-12-25 구현: "회원 구분·권한·상태" 탭(직원 등록·관리자 지정·상태 변경) + 그룹 탭 2개(하위 컴포넌트 InviteTab·GroupTab).
// 상위 목록 W_Dawon_MBR_GRP_LST_510000 에서 넘어오면 화면 내부 상태(location.state)로 선택 회원·탭을 받습니다(주소에 회원번호 없음, 2026-12-25).
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { IconAlertTriangle } from '@tabler/icons-react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import ReasonModal from '../../../components/common/ReasonModal.jsx';
import ui from '../../../components/common/AdminPage.module.css';
import InviteTab from './W_Dawon_MBR_GRP_REG_510100.InviteTab.jsx';
import GroupTab from './W_Dawon_MBR_GRP_REG_510100.GroupTab.jsx';
import { changeUserRole, changeUserStatus, changeUserType, searchUsers } from '../../../api/W_Dawon_MBR_GRP_REG_510100.api.js';
import styles from './W_Dawon_MBR_GRP_REG_510100.module.css';

const TYPE_NM = { GENERAL: '일반 회원', STAFF: '공간다원 직원', PLATFORM_PARTNER: '플랫폼 거래처' };
const ROLE_NM = { USER: '일반 사용자', ADMIN: '관리자' };
const STS_NM = { ACTIVE: '활성', INACTIVE: '비활성', INVITED: '초대' };
const TABS = [
  { id: 'member', nm: '회원 구분·권한·상태' },
  { id: 'invite', nm: '일괄 가입 요청' },
  { id: 'group', nm: '그룹 정보 수정' },
];
const EMPTY = { keyword: '', email: '', mobile: '', userTypeCd: '', userRoleCd: '', userStsCd: '' };
const POLL_MS = 60000;

export default function W_Dawon_MBR_GRP_REG_510100() {
  const { state: navState } = useLocation();
  const [tab, setTab] = useState(() => (TABS.some((t) => t.id === navState?.tab) ? navState.tab : 'member'));
  const [draft, setDraft] = useState(EMPTY);
  const [cond, setCond] = useState(EMPTY);
  const [paging, setPaging] = useState({ page: 1, size: 20 });
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  // userId → 행 (상위 목록에서 고른 회원은 미리 선택)
  const [checked, setChecked] = useState(() => new Map((navState?.users ?? []).map((u) => [u.userId, u])));

  const [modal, setModal] = useState(null); // { kind: 'TYPE'|'ROLE'|'STATUS', value }
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [notice, setNotice] = useState({ text: '', warn: false });

  const load = useCallback(async (signal) => {
    try {
      const res = await searchUsers({ ...cond, ...paging }, { signal });
      setResult(res);
      setError('');
      // 목록이 바뀌면 선택 행 정보도 최신 값으로
      setChecked((prev) => {
        if (!prev.size) return prev;
        const next = new Map(prev);
        res.list.forEach((u) => { if (next.has(u.userId)) next.set(u.userId, u); });
        return next;
      });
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

  const list = result?.list ?? [];
  const sel = useMemo(() => [...checked.values()], [checked]);
  const allChecked = list.length > 0 && list.every((u) => checked.has(u.userId));

  function toggle(u) {
    setChecked((prev) => {
      const next = new Map(prev);
      if (next.has(u.userId)) next.delete(u.userId); else next.set(u.userId, u);
      return next;
    });
  }
  function toggleAll() {
    setChecked((prev) => {
      const next = new Map(prev);
      list.forEach((u) => (allChecked ? next.delete(u.userId) : next.set(u.userId, u)));
      return next;
    });
  }
  function search(e) {
    e?.preventDefault();
    setCond({ ...draft });
    setPaging((p) => ({ ...p, page: 1 }));
    setChecked(new Map());
  }
  function open(kind, value) {
    setSaveError('');
    setModal({ kind, value });
  }

  async function confirm(reasonCn) {
    setSaving(true);
    setSaveError('');
    try {
      const userIds = sel.map((u) => u.userId);
      if (modal.kind === 'TYPE') {
        const res = await changeUserType({ userId: userIds[0], userTypeCd: modal.value, reasonCn });
        setNotice(res.adminWithoutStaffYn === 'Y'
          ? { text: `${sel[0].userNm} 님은 관리자 권한이 있지만 직원이 아니어서 관리자 화면을 쓸 수 없습니다. 필요하면 관리자 해제를 해 주세요.`, warn: true }
          : { text: `${sel[0].userNm} 님을 ${TYPE_NM[modal.value]}(으)로 바꿨습니다. 다음 요청부터 바로 반영됩니다.`, warn: false });
      } else if (modal.kind === 'ROLE') {
        const res = await changeUserRole({ userIds, userRoleCd: modal.value, reasonCn });
        setNotice(res.nonStaffAdminCnt > 0
          ? { text: `${res.updatedCnt}명을 관리자로 지정했습니다. 그중 ${res.nonStaffAdminCnt}명은 직원이 아니어서 관리자 화면을 쓰려면 직원 등록이 필요합니다.`, warn: true }
          : { text: `${res.updatedCnt}명의 권한을 ${ROLE_NM[modal.value]}(으)로 바꿨습니다${res.skippedCnt ? ` (이미 같은 권한 ${res.skippedCnt}명 제외)` : ''}.`, warn: false });
      } else {
        const res = await changeUserStatus({ userIds, userStsCd: modal.value, reasonCn });
        setNotice({ text: `${res.updatedCnt}명을 ${STS_NM[modal.value]}(으)로 바꿨습니다${res.skippedCnt ? ` (이미 같은 상태 ${res.skippedCnt}명 제외)` : ''}.`, warn: false });
      }
      setModal(null);
      load();
    } catch (e) {
      setSaveError(e.message || '변경하지 못했습니다.');
    } finally {
      setSaving(false);
    }
  }

  const one = sel.length === 1 ? sel[0] : null;
  const nonStaffSel = sel.filter((u) => u.userTypeCd !== 'STAFF').length;
  const modalInfo = modal && {
    TYPE: {
      title: modal.value === 'STAFF' ? '직원 등록' : '회원 구분 변경',
      desc: <><b>{one?.userNm}</b> 님의 회원 구분을 <b>{TYPE_NM[one?.userTypeCd]}</b>에서 <b>{TYPE_NM[modal.value]}</b>(으)로 바꿉니다.</>,
      label: '변경',
      danger: one?.userTypeCd === 'STAFF',
    },
    ROLE: {
      title: modal.value === 'ADMIN' ? '관리자 지정' : '관리자 해제',
      desc: <>선택한 <b>{sel.length}명</b>의 권한을 <b>{ROLE_NM[modal.value]}</b>(으)로 바꿉니다.</>,
      label: modal.value === 'ADMIN' ? '지정' : '해제',
      danger: modal.value === 'USER',
    },
    STATUS: {
      title: modal.value === 'INACTIVE' ? '계정 비활성' : '계정 활성',
      desc: <>선택한 <b>{sel.length}명</b>을 <b>{STS_NM[modal.value]}</b>(으)로 바꿉니다.{modal.value === 'INACTIVE' && ' 비활성 회원은 다음 요청부터 로그인이 풀립니다.'}</>,
      label: '변경',
      danger: modal.value === 'INACTIVE',
    },
  }[modal.kind];

  return (
    <div className={ui.page}>
      <div className={styles.tabs} role="tablist">
        {TABS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id}
            className={[styles.tab, tab === t.id ? styles.tabOn : ''].join(' ')} onClick={() => setTab(t.id)}>
            {t.nm}{t.soon && <span className={styles.soon}>준비 중</span>}
          </button>
        ))}
      </div>

      {tab === 'invite' && <InviteTab initialGrpId={navState?.grpId} />}
      {tab === 'group' && <GroupTab initialGrpId={navState?.grpId} />}
      {tab === 'member' && (
        <>
          <Card as="form" className={ui.search} onSubmit={search}>
            <label className={ui.field}>
              <span className={ui.fieldLabel}>이름</span>
              <input className={ui.input} value={draft.keyword} maxLength={50} onChange={(e) => setDraft({ ...draft, keyword: e.target.value })} />
            </label>
            <label className={ui.field}>
              <span className={ui.fieldLabel}>이메일 (전체 주소)</span>
              <input className={ui.input} type="email" autoComplete="off" value={draft.email} maxLength={254} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
            </label>
            <label className={ui.field}>
              <span className={ui.fieldLabel}>휴대전화 (전체 번호)</span>
              <input className={ui.input} inputMode="numeric" autoComplete="off" value={draft.mobile} maxLength={13} onChange={(e) => setDraft({ ...draft, mobile: e.target.value })} />
            </label>
            <label className={ui.field}>
              <span className={ui.fieldLabel}>회원 구분</span>
              <select className={ui.select} value={draft.userTypeCd} onChange={(e) => setDraft({ ...draft, userTypeCd: e.target.value })}>
                <option value="">전체</option>
                {Object.entries(TYPE_NM).map(([cd, nm]) => <option key={cd} value={cd}>{nm}</option>)}
              </select>
            </label>
            <label className={ui.field}>
              <span className={ui.fieldLabel}>권한</span>
              <select className={ui.select} value={draft.userRoleCd} onChange={(e) => setDraft({ ...draft, userRoleCd: e.target.value })}>
                <option value="">전체</option><option value="USER">일반 사용자</option><option value="ADMIN">관리자</option>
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
              <Button variant="secondary" size="sm" onClick={() => { setDraft(EMPTY); setCond(EMPTY); setPaging((p) => ({ ...p, page: 1 })); setChecked(new Map()); }}>초기화</Button>
            </div>
          </Card>

          <Card>
            <div className={ui.bar}>
              <span className={ui.barText}>선택 {sel.length}명</span>
              <Button size="sm" disabled={!one || one.userTypeCd === 'STAFF'} onClick={() => open('TYPE', 'STAFF')}>직원 등록</Button>
              <label className={ui.check}>
                <select className={ui.select} value="" disabled={!one} aria-label="회원 구분 변경"
                  onChange={(e) => e.target.value && open('TYPE', e.target.value)}>
                  <option value="">구분 변경…</option>
                  {Object.entries(TYPE_NM).filter(([cd]) => cd !== one?.userTypeCd).map(([cd, nm]) => <option key={cd} value={cd}>{nm}(으)로</option>)}
                </select>
              </label>
              <span className={styles.sep} aria-hidden="true" />
              <Button size="sm" variant="secondary" disabled={!sel.length || sel.length > 20} onClick={() => open('ROLE', 'ADMIN')}>관리자 지정</Button>
              <Button size="sm" variant="danger" disabled={!sel.length || sel.length > 20} onClick={() => open('ROLE', 'USER')}>관리자 해제</Button>
              <span className={styles.sep} aria-hidden="true" />
              <Button size="sm" variant="secondary" disabled={!sel.length} onClick={() => open('STATUS', 'ACTIVE')}>활성</Button>
              <Button size="sm" variant="danger" disabled={!sel.length} onClick={() => open('STATUS', 'INACTIVE')}>비활성</Button>
            </div>
            <p className={ui.caption}>직원 등록·구분 변경은 1명씩, 관리자 지정·해제는 최대 20명, 상태 변경은 최대 100명. 자기 자신은 바꿀 수 없습니다.</p>
            {notice.text && <p className={notice.warn ? ui.error : ui.success} role="status">{notice.text}</p>}
            {error && <p className={ui.error} role="alert">{error}</p>}

            <div className={ui.tableWrap}>
              <table className={ui.table}>
                <thead>
                  <tr>
                    <th className={ui.center}><input type="checkbox" aria-label="이 페이지 모두 선택" checked={allChecked} onChange={toggleAll} /></th>
                    <th>이름</th><th>이메일</th><th>휴대전화</th><th>회원 구분</th><th>권한</th><th>상태</th><th>가입일</th><th>최근 로그인</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((u) => (
                    <tr key={u.userId} className={checked.has(u.userId) ? ui.selectedRow : ''}>
                      <td className={ui.center}><input type="checkbox" aria-label={`${u.userNm} 선택`} checked={checked.has(u.userId)} onChange={() => toggle(u)} /></td>
                      <td>{u.userNm}</td>
                      <td className={ui.muted}>{u.emailMasked || '-'}</td>
                      <td className={ui.muted}>{u.mobileMasked || '-'}</td>
                      <td>{u.userTypeCd === 'STAFF' ? <span className={[ui.badge, ui.badgeDark].join(' ')}>직원</span> : TYPE_NM[u.userTypeCd]}</td>
                      <td>{u.userRoleCd === 'ADMIN' ? <span className={[ui.badge, ui.badgeDark].join(' ')}>관리자</span> : ROLE_NM[u.userRoleCd]}</td>
                      <td className={u.userStsCd === 'ACTIVE' ? '' : styles.inactive}>{STS_NM[u.userStsCd] ?? u.userStsCd}</td>
                      <td className={ui.mono}>{u.regDt?.slice(0, 10)}</td>
                      <td className={[ui.mono, ui.muted].join(' ')}>{u.lastLoginDt ? u.lastLoginDt.slice(0, 16) : '-'}</td>
                    </tr>
                  ))}
                  {result && !list.length && <tr><td colSpan={9} className={ui.empty}>조건에 맞는 회원이 없습니다</td></tr>}
                </tbody>
              </table>
            </div>
            {result && <Pagination page={paging.page} size={paging.size} totalCnt={result.totalCnt} onChange={setPaging} />}
          </Card>
        </>
      )}

      <ReasonModal
        open={!!modal}
        title={modalInfo?.title}
        description={modalInfo?.desc}
        confirmLabel={modalInfo?.label}
        danger={modalInfo?.danger}
        loading={saving}
        error={saveError}
        onConfirm={confirm}
        onClose={() => setModal(null)}
      >
        {modal?.kind === 'ROLE' && modal.value === 'ADMIN' && nonStaffSel > 0 && (
          <p className={styles.warn}><IconAlertTriangle size={18} aria-hidden="true" />
            선택한 회원 중 {nonStaffSel}명은 공간다원 직원이 아닙니다. 관리자 화면은 관리자이면서 직원인 회원만 쓸 수 있습니다.</p>
        )}
        {modal?.kind === 'TYPE' && one?.userTypeCd === 'STAFF' && one?.userRoleCd === 'ADMIN' && (
          <p className={styles.warn}><IconAlertTriangle size={18} aria-hidden="true" />
            관리자인 직원입니다. 직원에서 빼면 관리자 화면을 쓸 수 없습니다(마지막 직원 관리자는 바꿀 수 없음).</p>
        )}
      </ReasonModal>
    </div>
  );
}
