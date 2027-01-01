// W_Dawon_DLV_CMP_REG_070000 하위 모듈 — 구성원 탭·권역 탭 (이 화면에서만 씁니다, 2026-12-26, D-35)
import { useCallback, useEffect, useState } from 'react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import Modal from '../../../components/common/Modal.jsx';
import {
  getMembers, getZones, postMember, postZone, putMember, putZone, putZoneDisable,
} from '../../../api/W_Dawon_DLV_CMP_REG_070000.api.js';
import styles from './W_Dawon_DLV_CMP_REG_070000.module.css';

const ROLE_NM = { OWNER: '사장', MANAGER: '관리자' };

function Message({ msg }) {
  return msg ? <p className={msg.ok ? styles.ok : styles.error} role={msg.ok ? 'status' : 'alert'}>{msg.text}</p> : null;
}

/** 목록 불러오기 공통 — fetcher(companyId) → { list } */
function useList(fetcher, companyId) {
  const [list, setList] = useState(null);
  const [msg, setMsg] = useState(null);
  const reload = useCallback(async () => {
    try {
      setList((await fetcher(companyId)).list);
    } catch (e) {
      setMsg({ ok: false, text: e.message || '목록을 불러오지 못했습니다.' });
    }
  }, [fetcher, companyId]);
  useEffect(() => { reload(); }, [reload]);
  return { list, msg, setMsg, reload };
}

function memberState(m) {
  if (m.joinStsCd === 'REQUESTED') return { nm: '수락 대기', cls: styles.stsPENDING };
  if (m.joinStsCd === 'REJECTED') return { nm: '거절', cls: styles.stsSUSPENDED };
  return m.activeYn === 'Y' ? { nm: '활동', cls: styles.stsACTIVE } : { nm: '해제', cls: styles.stsOff };
}

export function MemberTab({ companyId, canEdit }) {
  const { list, msg, setMsg, reload } = useList(getMembers, companyId);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [confirm, setConfirm] = useState(null); // { member, kind: 'ROLE'|'OFF'|'CANCEL', roleCd }
  const [busy, setBusy] = useState(false);

  const apply = async () => {
    const { member, kind, roleCd } = confirm;
    setBusy(true);
    setMsg(null);
    try {
      await putMember(companyId, kind === 'ROLE' ? { userId: member.userId, companyRoleCd: roleCd } : { userId: member.userId, activeYn: 'N' });
      setMsg({ ok: true, text: { ROLE: '역할을 바꿨습니다.', OFF: '활동을 해제했습니다.', CANCEL: '초대를 취소했습니다.' }[kind] });
    } catch (e) {
      setMsg({ ok: false, text: e.message || '변경하지 못했습니다.' });
    } finally {
      setBusy(false);
      setConfirm(null);
      reload();
    }
  };

  const confirmText = confirm && {
    ROLE: `${confirm.member.userNm}님의 역할을 ${ROLE_NM[confirm.roleCd]}(으)로 바꿉니다.`,
    OFF: `${confirm.member.userNm}님의 활동을 해제합니다. 업체 공지방과 거래처 대화방에서도 나가게 되고, 다시 함께하려면 초대해야 합니다.`,
    CANCEL: `${confirm.member.userNm}님에게 보낸 초대를 취소합니다.`,
  }[confirm.kind];

  return (
    <>
      <div className={styles.sectionHead}>
        <div>
          <h3 className={styles.h3}>사장·관리자</h3>
          <p className={styles.caption}>기사는 위쪽 "기사 관리"에서 따로 관리합니다(운영 중인 업체).</p>
        </div>
        {canEdit && <Button size="sm" onClick={() => setInviteOpen(true)}>+ 관리자 초대</Button>}
      </div>
      <Message msg={msg} />
      {list && (
        <Card className={styles.tableCard}>
          <table className={styles.table}>
            <thead><tr><th>이름</th><th>휴대전화</th><th>역할</th><th>상태</th><th>합류일</th>{canEdit && <th>관리</th>}</tr></thead>
            <tbody>
              {list.map((m) => {
                const st = memberState(m);
                const active = m.joinStsCd === 'ACCEPTED' && m.activeYn === 'Y';
                const editable = canEdit && m.meYn === 'N';
                return (
                  <tr key={m.userId}>
                    <td>{m.userNm}{m.meYn === 'Y' && <span className={styles.meTag}>나</span>}</td>
                    <td className={styles.muted}>{m.mobileNoMasked || '-'}</td>
                    <td>
                      {editable && active
                        ? (
                          <select className={styles.selectSm} aria-label={`${m.userNm} 역할`} value={m.companyRoleCd} onChange={(e) => setConfirm({ member: m, kind: 'ROLE', roleCd: e.target.value })}>
                            <option value="OWNER">사장</option>
                            <option value="MANAGER">관리자</option>
                          </select>
                        )
                        : ROLE_NM[m.companyRoleCd]}
                    </td>
                    <td><span className={`${styles.chip} ${st.cls}`}>{st.nm}</span></td>
                    <td className={styles.muted}>{active ? String(m.joinDt).slice(0, 10) : '-'}</td>
                    {canEdit && (
                      <td>
                        {editable && active && <button type="button" className={styles.dangerText} onClick={() => setConfirm({ member: m, kind: 'OFF' })}>활동 해제</button>}
                        {editable && m.joinStsCd === 'REQUESTED' && <button type="button" className={styles.plainText} onClick={() => setConfirm({ member: m, kind: 'CANCEL' })}>초대 취소</button>}
                        {m.meYn === 'Y' && <span className={styles.caption}>본인 역할은 바꿀 수 없습니다</span>}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}
      {inviteOpen && (
        <InviteModal companyId={companyId} onClose={() => setInviteOpen(false)}
          onDone={() => { setInviteOpen(false); setMsg({ ok: true, text: '초대했습니다. 상대방이 받은 초대에서 수락하면 구성원이 됩니다.' }); reload(); }} />
      )}
      <Modal
        open={!!confirm}
        title="구성원 변경"
        onClose={() => !busy && setConfirm(null)}
        footer={(
          <>
            <Button variant="secondary" onClick={() => setConfirm(null)} disabled={busy}>닫기</Button>
            <Button variant={confirm?.kind === 'OFF' ? 'danger' : 'primary'} onClick={apply} disabled={busy}>{{ ROLE: '역할 변경', OFF: '활동 해제', CANCEL: '초대 취소' }[confirm?.kind]}</Button>
          </>
        )}
      >
        <p className={styles.body}>{confirmText}</p>
      </Modal>
    </>
  );
}

function InviteModal({ companyId, onClose, onDone }) {
  const [mobileNo, setMobileNo] = useState('');
  const [roleCd, setRoleCd] = useState('MANAGER');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const valid = /^01\d-?\d{3,4}-?\d{4}$/.test(mobileNo.trim());

  const submit = async (e) => {
    e?.preventDefault();
    if (!valid || busy) return;
    setBusy(true);
    setError('');
    try {
      const d = await postMember(companyId, { mobileNo: mobileNo.trim(), companyRoleCd: roleCd });
      if (d.joinedYn === 'Y') { onDone(); return; }
      setError('아직 가입하지 않은 번호입니다. 상대방이 공간다원에 가입한 뒤 다시 초대해 주세요.');
    } catch (err) {
      setError(err.message || '초대하지 못했습니다.');
    }
    setBusy(false);
  };

  return (
    <Modal open title="관리자 초대" onClose={onClose}
      footer={(
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy}>취소</Button>
          <Button onClick={submit} disabled={!valid || busy}>{busy ? '초대하는 중…' : '초대하기'}</Button>
        </>
      )}
    >
      <form className={styles.section} onSubmit={submit}>
        <label className={styles.field}>
          <span>휴대전화 번호 <span className={styles.req}>*</span></span>
          <input value={mobileNo} onChange={(e) => { setMobileNo(e.target.value); setError(''); }} maxLength={13} inputMode="tel" placeholder="- 없이 입력해도 됩니다" autoComplete="off" />
        </label>
        <div className={styles.roleSeg} role="radiogroup" aria-label="역할">
          {[['MANAGER', '배송 요청·거래처·기사 관리'], ['OWNER', '업체 설정·구성원까지 모두 관리']].map(([cd, hint]) => (
            <button key={cd} type="button" role="radio" aria-checked={roleCd === cd} className={[styles.roleBtn, roleCd === cd ? styles.roleOn : ''].join(' ')} onClick={() => setRoleCd(cd)}>
              <strong>{ROLE_NM[cd]}</strong><span>{hint}</span>
            </button>
          ))}
        </div>
        <p className={styles.infoBox}>상대방이 받은 초대에서 수락해야 구성원이 됩니다.</p>
        {error && <p className={styles.error} role="alert">{error}</p>}
      </form>
    </Modal>
  );
}

const NEW_ZONE = { zoneId: null, zoneNm: '', centerAddr: '', radiusM: '2000', sortOrd: '0' };

export function ZoneTab({ companyId, canEdit }) {
  const { list, msg, setMsg, reload } = useList(getZones, companyId);
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [confirmOff, setConfirmOff] = useState(false);
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
  const radius = form?.radiusM === '' ? null : Number(form?.radiusM);
  const sort = Number(form?.sortOrd || 0);
  const radiusErr = !!form && radius !== null && (!Number.isInteger(radius) || radius < 100 || radius > 20000);
  const sortErr = !!form && (!Number.isInteger(sort) || sort < 0 || sort > 999);

  const pick = (z) => {
    setMsg(null);
    setForm({ zoneId: z.zoneId, zoneNm: z.zoneNm, centerAddr: z.centerAddr ?? '', radiusM: z.radiusM === null ? '' : String(z.radiusM), sortOrd: String(z.sortOrd) });
  };

  const run = async (fn, text) => {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
      setForm(null);
      setMsg({ ok: true, text });
      await reload();
    } catch (e) {
      setMsg({ ok: false, text: e.message || '저장하지 못했습니다.' });
    } finally {
      setBusy(false);
      setConfirmOff(false);
    }
  };
  const save = (e) => {
    e.preventDefault();
    if (busy || !form.zoneNm.trim() || radiusErr || sortErr) return;
    const body = { zoneNm: form.zoneNm, centerAddr: form.centerAddr, radiusM: radius, sortOrd: sort };
    run(() => (form.zoneId ? putZone(companyId, { zoneId: form.zoneId, ...body }) : postZone(companyId, body)), form.zoneId ? '권역을 저장했습니다.' : '권역을 추가했습니다.');
  };

  return (
    <>
      <div className={styles.sectionHead}>
        <div>
          <h3 className={styles.h3}>배송 권역</h3>
          <p className={styles.caption}>거래처를 가까운 지역끼리 묶는 기준입니다.</p>
        </div>
        {canEdit && <Button size="sm" onClick={() => { setMsg(null); setForm({ ...NEW_ZONE, sortOrd: String(Math.min(999, (list?.length ?? 0) + 1)) }); }}>+ 권역 추가</Button>}
      </div>
      <Message msg={msg} />
      <div className={form ? styles.zoneSplit : undefined}>
        {list && (
          <Card className={styles.tableCard}>
            <table className={styles.table}>
              <thead><tr><th>순서</th><th>권역명</th><th className={styles.num}>반경</th><th className={styles.num}>거래처</th><th>위치</th><th>상태</th></tr></thead>
              <tbody>
                {!list.length && <tr><td colSpan={6} className={styles.emptyRow}>등록된 권역이 없습니다.</td></tr>}
                {list.map((z) => (
                  <tr key={z.zoneId} className={[z.useYn === 'N' ? styles.rowOff : '', form?.zoneId === z.zoneId ? styles.rowOn : ''].join(' ')}>
                    <td>{z.sortOrd}</td>
                    <td>{canEdit && z.useYn === 'Y' ? <button type="button" className={styles.rowButton} onClick={() => pick(z)}>{z.zoneNm}</button> : z.zoneNm}</td>
                    <td className={styles.num}>{z.radiusM === null ? '-' : `${z.radiusM.toLocaleString()}m`}</td>
                    <td className={styles.num}>{z.partnerCnt}곳</td>
                    <td><span className={`${styles.chip} ${z.geoYn === 'Y' ? styles.stsACTIVE : styles.stsGeo}`}>{z.geoYn === 'Y' ? '확인됨' : '위치 확인 필요'}</span></td>
                    <td>{z.useYn === 'Y' ? '사용' : '사용 중지'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
        {form && (
          <Card as="form" className={styles.section} onSubmit={save}>
            <h3 className={styles.h3}>{form.zoneId ? '권역 수정' : '권역 추가'}</h3>
            <label className={styles.field}>
              <span>권역명 <span className={styles.req}>*</span></span>
              <input value={form.zoneNm} onChange={set('zoneNm')} maxLength={100} placeholder="예: 동대문권" />
            </label>
            <label className={styles.field}>
              <span>중심 주소</span>
              <input value={form.centerAddr} onChange={set('centerAddr')} maxLength={300} placeholder="도로명 주소" />
              <span className={styles.hint}>저장하면 주소로 위치를 찾습니다. 잠시 뒤에도 "위치 확인 필요"면 주소를 고쳐 주세요.</span>
            </label>
            <label className={[styles.field, radiusErr ? styles.need : ''].join(' ')}>
              <span>반경 (m)</span>
              <input type="number" value={form.radiusM} onChange={set('radiusM')} min={100} max={20000} aria-invalid={radiusErr} />
              {radiusErr && <span className={styles.error}>100~20000 사이로 입력해 주세요</span>}
            </label>
            <label className={[styles.field, sortErr ? styles.need : ''].join(' ')}>
              <span>순서</span>
              <input type="number" value={form.sortOrd} onChange={set('sortOrd')} min={0} max={999} aria-invalid={sortErr} />
              {sortErr && <span className={styles.error}>0~999 사이로 입력해 주세요</span>}
            </label>
            <div className={styles.actions}>
              <Button size="sm" variant="secondary" onClick={() => setForm(null)} disabled={busy}>닫기</Button>
              <Button size="sm" type="submit" disabled={busy || !form.zoneNm.trim() || radiusErr || sortErr}>{busy ? '저장 중…' : '저장'}</Button>
            </div>
            {form.zoneId && (
              <div className={styles.offBox}>
                <button type="button" className={styles.dangerText} onClick={() => setConfirmOff(true)} disabled={busy}>사용 중지</button>
                <p className={styles.caption}>중지해도 거래처의 권역은 그대로 남고, 자동 묶음에서만 빠집니다.</p>
              </div>
            )}
          </Card>
        )}
      </div>
      <Modal
        open={confirmOff}
        title="권역 사용 중지"
        onClose={() => !busy && setConfirmOff(false)}
        footer={(
          <>
            <Button variant="secondary" onClick={() => setConfirmOff(false)} disabled={busy}>닫기</Button>
            <Button variant="danger" onClick={() => run(() => putZoneDisable(companyId, form.zoneId), '권역 사용을 중지했습니다.')} disabled={busy}>사용 중지</Button>
          </>
        )}
      >
        <p className={styles.body}>&quot;{form?.zoneNm}&quot; 권역을 중지하면 이 화면에서 다시 켤 수 없습니다. 다시 쓰려면 새 권역을 추가해야 합니다.</p>
      </Modal>
    </>
  );
}
