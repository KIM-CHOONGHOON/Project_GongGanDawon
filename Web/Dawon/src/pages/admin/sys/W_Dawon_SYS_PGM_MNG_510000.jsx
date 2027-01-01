// W_Dawon_SYS_PGM_MNG_510000 — 회원 구분별 화면 권한 관리 (WEB 관리자 전용, SYS)
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_PGM_MNG_510000 (회원 구분별 화면 권한 관리).md
// 화면은 본문만 그립니다(사이드바·상단 바·로고는 WebAdminLayout). 화면이 보일 때 60초마다 갱신합니다.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { IconInfoCircle } from '@tabler/icons-react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import AuthChip from '../../../components/common/AuthChip.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import ReasonModal from '../../../components/common/ReasonModal.jsx';
import ui from '../../../components/common/AdminPage.module.css';
import { getPgmAuthList, updatePgmAuth } from '../../../api/W_Dawon_SYS_PGM_MNG_510000.api.js';
import styles from './W_Dawon_SYS_PGM_MNG_510000.module.css';

const USER_TYPES = [
  { cd: 'GENERAL', nm: '일반 회원' },
  { cd: 'STAFF', nm: '공간다원 직원' },
  { cd: 'PLATFORM_PARTNER', nm: '플랫폼 거래처' },
];
const AREA_NM = { USER: '일반 사용자', ADMIN: '관리자', STAFF: '직원 전용' };
const LRG = ['PRJ', 'HOM', 'AUT', 'SYS', 'CHT', 'TSK', 'MBR'];
const EMPTY_FILTER = { channelCd: '', areaCd: '', lrgCd: '', keyword: '', unassignedYn: '' };
const POLL_MS = 60000;

export default function W_Dawon_SYS_PGM_MNG_510000() {
  const [draft, setDraft] = useState(EMPTY_FILTER);
  const [filter, setFilter] = useState(EMPTY_FILTER);
  const [paging, setPaging] = useState({ page: 1, size: 20 });
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [checked, setChecked] = useState(() => new Set());
  const [targetType, setTargetType] = useState('GENERAL');
  const [modal, setModal] = useState(null); // { effect: 'ALLOW' | 'DENY' }
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async (signal) => {
    try {
      const res = await getPgmAuthList({ ...filter, ...paging }, { signal });
      setData(res);
      setError('');
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || '목록을 불러오지 못했습니다.');
    }
  }, [filter, paging]);

  useEffect(() => {
    const ctl = new AbortController();
    load(ctl.signal);
    const timer = setInterval(() => { if (document.visibilityState === 'visible') load(); }, POLL_MS);
    return () => { ctl.abort(); clearInterval(timer); };
  }, [load]);

  const list = data?.list ?? [];
  const allChecked = list.length > 0 && list.every((r) => checked.has(r.pgmId));
  const typeNm = USER_TYPES.find((t) => t.cd === targetType)?.nm;
  // 직원의 시스템 관리 화면은 차단할 수 없습니다(자기 잠금 방지) — 미리 알려 줍니다
  const lockedCnt = useMemo(() => (targetType === 'STAFF'
    ? [...checked].filter((id) => id.startsWith('W_Dawon_SYS_')).length : 0), [checked, targetType]);

  function search(e) {
    e?.preventDefault();
    setFilter({ ...draft, keyword: draft.keyword.trim() });
    setPaging((p) => ({ ...p, page: 1 }));
    setChecked(new Set());
  }
  function reset() {
    setDraft(EMPTY_FILTER);
    setFilter(EMPTY_FILTER);
    setPaging((p) => ({ ...p, page: 1 }));
    setChecked(new Set());
  }
  function toggle(id) {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }
  function toggleAll() {
    setChecked((prev) => {
      const next = new Set(prev);
      list.forEach((r) => (allChecked ? next.delete(r.pgmId) : next.add(r.pgmId)));
      return next;
    });
  }

  async function confirm(reasonCn) {
    setSaving(true);
    setSaveError('');
    try {
      const items = [...checked].map((pgmId) => ({ pgmId, authEffectCd: modal.effect, useYn: 'Y' }));
      const res = await updatePgmAuth({ userTypeCd: targetType, items, reasonCn });
      setNotice(`${typeNm} 권한 ${res.changedCnt}건을 ${modal.effect === 'ALLOW' ? '허용' : '차단'}으로 바꿨습니다. 대상 회원은 다음 로그인·토큰 갱신 때 반영됩니다.`);
      setModal(null);
      setChecked(new Set());
      load();
    } catch (e) {
      setSaveError(e.message || '변경하지 못했습니다.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={ui.page}>
      <Card as="form" className={ui.search} onSubmit={search}>
        <label className={ui.field}>
          <span className={ui.fieldLabel}>채널</span>
          <select className={ui.select} value={draft.channelCd} onChange={(e) => setDraft({ ...draft, channelCd: e.target.value })}>
            <option value="">전체</option><option value="WEB">WEB</option><option value="ANDROID">안드로이드</option><option value="IOS">iOS</option>
          </select>
        </label>
        <label className={ui.field}>
          <span className={ui.fieldLabel}>영역</span>
          <select className={ui.select} value={draft.areaCd} onChange={(e) => setDraft({ ...draft, areaCd: e.target.value })}>
            <option value="">전체</option>
            {Object.entries(AREA_NM).map(([cd, nm]) => <option key={cd} value={cd}>{nm}</option>)}
          </select>
        </label>
        <label className={ui.field}>
          <span className={ui.fieldLabel}>대분류</span>
          <select className={ui.select} value={draft.lrgCd} onChange={(e) => setDraft({ ...draft, lrgCd: e.target.value })}>
            <option value="">전체</option>
            {LRG.map((cd) => <option key={cd} value={cd}>{cd}</option>)}
          </select>
        </label>
        <label className={[ui.field, styles.keyword].join(' ')}>
          <span className={ui.fieldLabel}>화면 ID·이름</span>
          <input className={ui.input} value={draft.keyword} maxLength={50} placeholder="예: SYS_PGM, 화면 권한"
            onChange={(e) => setDraft({ ...draft, keyword: e.target.value })} />
        </label>
        <label className={ui.check}>
          <input type="checkbox" checked={draft.unassignedYn === 'Y'}
            onChange={(e) => setDraft({ ...draft, unassignedYn: e.target.checked ? 'Y' : '' })} />
          권한 미지정만
        </label>
        <div className={ui.searchButtons}>
          <Button type="submit" size="sm">검색</Button>
          <Button variant="secondary" size="sm" onClick={reset}>초기화</Button>
        </div>
      </Card>

      <Card className={styles.info}>
        <IconInfoCircle size={20} className={styles.infoIcon} aria-hidden="true" />
        <p className={ui.info}>
          판정 규칙: 회원별 예외(기간 안) → 회원 구분 권한 순으로 보고, <b>차단이 하나라도 있으면 차단</b>, 허용이 있으면 허용,
          아무 행도 없으면 차단합니다. 공간다원 직원의 시스템 관리 화면은 차단할 수 없습니다.
          {data && <> · 권한 미지정 화면 <b className={data.unassignedCnt ? styles.warn : ''}>{data.unassignedCnt}개</b></>}
        </p>
      </Card>

      <Card>
        <div className={ui.bar}>
          <span className={ui.barText}>선택 {checked.size}개 화면</span>
          <label className={ui.check}>
            대상 구분
            <select className={ui.select} value={targetType} onChange={(e) => setTargetType(e.target.value)}>
              {USER_TYPES.map((t) => <option key={t.cd} value={t.cd}>{t.nm}</option>)}
            </select>
          </label>
          <Button size="sm" disabled={!checked.size} onClick={() => { setSaveError(''); setModal({ effect: 'ALLOW' }); }}>허용</Button>
          <Button size="sm" variant="danger" disabled={!checked.size || lockedCnt > 0}
            onClick={() => { setSaveError(''); setModal({ effect: 'DENY' }); }}>차단</Button>
        </div>
        {lockedCnt > 0 && <p className={ui.error}>선택에 시스템 관리 화면 {lockedCnt}개가 있어 직원 구분은 차단할 수 없습니다.</p>}
        {notice && <p className={ui.success} role="status">{notice}</p>}
        {error && <p className={ui.error} role="alert">{error}</p>}

        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead>
              <tr>
                <th className={ui.center}><input type="checkbox" aria-label="이 페이지 모두 선택" checked={allChecked} onChange={toggleAll} /></th>
                <th>화면 ID</th><th>화면명</th><th>채널</th><th>영역</th><th>상태</th>
                {USER_TYPES.map((t) => <th key={t.cd} className={ui.center}>{t.nm}</th>)}
              </tr>
            </thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.pgmId} className={checked.has(r.pgmId) ? ui.selectedRow : ''}>
                  <td className={ui.center}>
                    <input type="checkbox" aria-label={`${r.pgmNm} 선택`} checked={checked.has(r.pgmId)} onChange={() => toggle(r.pgmId)} />
                  </td>
                  <td className={styles.id}>{r.pgmId}</td>
                  <td>{r.pgmNm}</td>
                  <td>{r.channelCd}</td>
                  <td>{AREA_NM[r.pgmAreaCd] ?? r.pgmAreaCd}</td>
                  <td className={ui.muted}>{r.pgmStsCd}</td>
                  {USER_TYPES.map((t) => <td key={t.cd} className={ui.center}><AuthChip value={r.auth[t.cd]} /></td>)}
                </tr>
              ))}
              {data && !list.length && <tr><td colSpan={9} className={ui.empty}>조건에 맞는 화면이 없습니다</td></tr>}
            </tbody>
          </table>
        </div>
        {data && <Pagination page={paging.page} size={paging.size} totalCnt={data.totalCnt} onChange={setPaging} />}
      </Card>

      <ReasonModal
        open={!!modal}
        title={modal?.effect === 'DENY' ? '화면 권한 차단' : '화면 권한 허용'}
        description={<>
          <b>{typeNm}</b>의 화면 <b>{checked.size}개</b>를 <b>{modal?.effect === 'DENY' ? '차단' : '허용'}</b>으로 바꿉니다.
          사유는 다른 직원 관리자에게 알림으로 남습니다.
        </>}
        confirmLabel={modal?.effect === 'DENY' ? '차단' : '허용'}
        danger={modal?.effect === 'DENY'}
        loading={saving}
        error={saveError}
        onConfirm={confirm}
        onClose={() => setModal(null)}
      />
    </div>
  );
}
