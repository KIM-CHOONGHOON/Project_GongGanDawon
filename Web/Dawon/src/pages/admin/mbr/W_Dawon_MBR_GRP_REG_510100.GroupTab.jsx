// W_Dawon_MBR_GRP_REG_510100 — 탭 "그룹 정보 수정" (이 화면 전용 하위 컴포넌트, 다른 화면과 공유하지 않음)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_GRP_REG_510100 (회원·그룹 대리 및 일괄 등록).md §3.5·§3.6·§3.10
// 그룹명·유형·설명 수정(사유 필수, 그룹장 알림), 회원 제외(그룹장 제외 불가, 제외 회원 알림).
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import ReasonModal from '../../../components/common/ReasonModal.jsx';
import ui from '../../../components/common/AdminPage.module.css';
import { getGroup, removeGroupMembers, updateGroup } from '../../../api/W_Dawon_MBR_GRP_REG_510100.api.js';
import styles from './W_Dawon_MBR_GRP_REG_510100.module.css';

const LIST_PATH = '/web/admin/dawon/mbr/grp/lst/510000';
const GRP_TYPE_NM = { COMPANY: '회사', FRIEND: '친구', CLUB: '동호회' };
const GRP_ROLE_NM = { OWNER: '그룹장', ADMIN: '관리자', MEMBER: '회원' };
const JOIN_NM = { ACCEPTED: '수락', REQUESTED: '수락 대기', REJECTED: '거절', CANCELED: '요청 취소' };
const STS_NM = { ACTIVE: '활성', INACTIVE: '비활성' };

export default function GroupTab({ initialGrpId }) {
  const [grpIdInput, setGrpIdInput] = useState(initialGrpId || '');
  const [data, setData] = useState(null);
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [checked, setChecked] = useState(() => new Set());
  const [modal, setModal] = useState(null); // 'UPDATE' | 'REMOVE'
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [notice, setNotice] = useState('');

  async function load(id) {
    setError('');
    setChecked(new Set());
    if (!/^G\d{9}$/.test(id || '')) { setError('그룹ID는 G와 숫자 9자리입니다.'); setData(null); return; }
    try {
      const res = await getGroup(id);
      setData(res);
      setForm({ grpNm: res.group.grpNm, grpTypeCd: res.group.grpTypeCd, grpDesc: res.group.grpDesc || '' });
    } catch (e) {
      setData(null);
      setError(e.message || '그룹을 불러오지 못했습니다.');
    }
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (initialGrpId) load(initialGrpId); }, [initialGrpId]);

  const g = data?.group;
  const deleted = g?.delYn === 'Y';
  const changed = g && form && (form.grpNm.trim() !== g.grpNm || form.grpTypeCd !== g.grpTypeCd || form.grpDesc.trim() !== (g.grpDesc || ''));
  const removable = (m) => m.delYn === 'N' && m.grpRoleCd !== 'OWNER';
  const selNames = (data?.members ?? []).filter((m) => checked.has(m.userId)).map((m) => m.userNm);

  function toggle(id) {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  async function confirm(reasonCn) {
    setSaving(true);
    setSaveError('');
    try {
      if (modal === 'UPDATE') {
        await updateGroup({ grpId: g.grpId, grpNm: form.grpNm.trim(), grpTypeCd: form.grpTypeCd, grpDesc: form.grpDesc.trim(), reasonCn });
        setNotice('그룹 정보를 수정했습니다. 그룹장에게 알림을 남겼습니다.');
      } else {
        const res = await removeGroupMembers({ grpId: g.grpId, userIds: [...checked], reasonCn });
        setNotice(`${res.removedCnt}명을 그룹에서 제외했습니다.`);
      }
      setModal(null);
      load(g.grpId);
    } catch (e) {
      setSaveError(e.message || '처리하지 못했습니다.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Card className={ui.search}>
        <label className={ui.field}>
          <span className={ui.fieldLabel}>그룹ID</span>
          <input className={ui.input} value={grpIdInput} maxLength={10} placeholder="G000000001" onChange={(e) => setGrpIdInput(e.target.value.trim())} />
        </label>
        <Button size="sm" variant="secondary" onClick={() => load(grpIdInput)}>불러오기</Button>
        <Link className={styles.link} to={LIST_PATH}>전체 그룹·회원 관리 목록에서 고르기</Link>
        {error && <p className={ui.error} role="alert">{error}</p>}
      </Card>

      {!data && !error && (
        <Card><p className={ui.info}>수정할 그룹을 불러오세요. 목록 화면의 그룹 상세 패널에서 "그룹 정보 수정"을 누르면 자동으로 열립니다.</p></Card>
      )}

      {data && (
        <>
          <Card className={styles.section}>
            <h3 className={styles.h3}>그룹 정보 <span className={ui.muted}>({g.grpId})</span>{deleted && <span className={ui.badge}>삭제</span>}</h3>
            <div className={ui.search}>
              <label className={[ui.field, styles.grow].join(' ')}>
                <span className={ui.fieldLabel}>그룹명 (2~100자)</span>
                <input className={ui.input} value={form.grpNm} maxLength={100} disabled={deleted} onChange={(e) => setForm({ ...form, grpNm: e.target.value })} />
              </label>
              <label className={ui.field}>
                <span className={ui.fieldLabel}>유형</span>
                <select className={ui.select} value={form.grpTypeCd} disabled={deleted} onChange={(e) => setForm({ ...form, grpTypeCd: e.target.value })}>
                  {Object.entries(GRP_TYPE_NM).map(([cd, nm]) => <option key={cd} value={cd}>{nm}</option>)}
                </select>
              </label>
              <label className={[ui.field, styles.grow].join(' ')}>
                <span className={ui.fieldLabel}>설명</span>
                <input className={ui.input} value={form.grpDesc} maxLength={500} disabled={deleted} onChange={(e) => setForm({ ...form, grpDesc: e.target.value })} />
              </label>
              <div className={ui.searchButtons}>
                <Button size="sm" disabled={deleted || !changed || form.grpNm.trim().length < 2} onClick={() => { setSaveError(''); setModal('UPDATE'); }}>저장</Button>
              </div>
            </div>
            {notice && <p className={ui.success} role="status">{notice}</p>}
          </Card>

          <Card>
            <div className={ui.bar}>
              <span className={ui.barText}>회원 {data.members.filter((m) => m.delYn === 'N').length}명 · 선택 {checked.size}명</span>
              <Button size="sm" variant="danger" disabled={deleted || !checked.size} onClick={() => { setSaveError(''); setModal('REMOVE'); }}>그룹에서 제외</Button>
            </div>
            <div className={ui.tableWrap}>
              <table className={ui.table}>
                <thead>
                  <tr><th className={ui.center} aria-label="선택" /><th>이름</th><th>표시명</th><th>역할</th><th>가입</th><th>계정</th><th>휴대전화</th><th>이메일</th><th>등록일</th></tr>
                </thead>
                <tbody>
                  {data.members.map((m) => (
                    <tr key={m.userId} className={[checked.has(m.userId) ? ui.selectedRow : '', m.delYn === 'Y' ? styles.deletedRow : ''].join(' ')}>
                      <td className={ui.center}>
                        <input type="checkbox" aria-label={`${m.userNm} 선택`} disabled={!removable(m) || deleted} checked={checked.has(m.userId)} onChange={() => toggle(m.userId)} />
                      </td>
                      <td>{m.userNm}{m.delYn === 'Y' && <span className={[ui.badge, styles.gap].join(' ')}>제외됨</span>}</td>
                      <td className={ui.muted}>{m.mbrAliasNm || '-'}</td>
                      <td>{GRP_ROLE_NM[m.grpRoleCd] ?? m.grpRoleCd}</td>
                      <td><span className={[styles.chip, m.joinStsCd === 'ACCEPTED' ? styles.chip_ok : styles.chip_muted].join(' ')}>{JOIN_NM[m.joinStsCd] ?? m.joinStsCd}</span></td>
                      <td className={m.userStsCd === 'ACTIVE' ? '' : styles.inactive}>{STS_NM[m.userStsCd] ?? m.userStsCd}</td>
                      <td className={ui.muted}>{m.mobileNoMasked || '-'}</td>
                      <td className={ui.muted}>{m.emailMasked || '-'}</td>
                      <td className={ui.mono}>{m.joinDt?.slice(0, 10)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className={ui.caption}>그룹장은 제외할 수 없습니다. 제외는 논리 삭제이며, 다시 가입 요청을 보낼 수 있습니다.</p>
          </Card>
        </>
      )}

      <ReasonModal
        open={!!modal}
        title={modal === 'REMOVE' ? '그룹 회원 제외' : '그룹 정보 수정'}
        description={modal === 'REMOVE'
          ? <><b>{g?.grpNm}</b>에서 <b>{selNames.join(', ')}</b> 님을 제외합니다. 제외된 회원에게 사유가 알림으로 전달됩니다.</>
          : <><b>{g?.grpNm}</b> 그룹 정보를 바꿉니다{form && form.grpNm.trim() !== g?.grpNm ? <> (그룹명 → <b>{form.grpNm.trim()}</b>)</> : ''}. 그룹장에게 사유가 알림으로 전달됩니다.</>}
        confirmLabel={modal === 'REMOVE' ? '제외' : '저장'}
        danger={modal === 'REMOVE'}
        loading={saving}
        error={saveError}
        onConfirm={confirm}
        onClose={() => setModal(null)}
      />
    </>
  );
}
