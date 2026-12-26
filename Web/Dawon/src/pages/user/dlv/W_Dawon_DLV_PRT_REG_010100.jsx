// W_Dawon_DLV_PRT_REG_010100 — 거래처 등록·수정 (WEB 일반 사용자, 2026-12-26, D-38)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_PRT_REG_010100 (거래처 등록).md
// 거래처 목록(W_Dawon_DLV_PRT_LST_010000) 안에 라우터가 띄우는 슬라이드 패널입니다. 목록이 Outlet context 로 업체ID·닫기·완료·다시 읽기를 넘깁니다.
// 고른 거래처는 라우터 state 로 받고, 없으면 새 거래처 등록입니다. 직원·대화방·사용 중지는 등록한 뒤에 다룹니다.
import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useOutletContext } from 'react-router-dom';
import { IconX } from '@tabler/icons-react';
import Button from '../../../components/common/Button.jsx';
import Modal from '../../../components/common/Modal.jsx';
import SlidePanel from '../../../components/common/SlidePanel.jsx';
import { CHAT_PATH } from '../../../router/paths.js';
import {
  getPartner, getZones, postMember, postPartner, postRoom, putMemberRemove, putPartner,
} from '../../../api/W_Dawon_DLV_PRT_REG_010100.api.js';
import styles from './W_Dawon_DLV_PRT_REG_010100.module.css';

const TYPES = [['RETAIL', '소매점'], ['WHOLESALE', '도매점']];
const ROLE_NM = { OWNER: '대표', STAFF: '직원' };
const FIELDS = ['partnerTypeCd', 'partnerNm', 'bizRegNo', 'telNo', 'addr', 'addrDtl', 'zoneId', 'partnerMemo'];
const EMPTY = Object.fromEntries(FIELDS.map((k) => [k, k === 'partnerTypeCd' ? 'RETAIL' : '']));
const MAX_ALIAS = 20;
const fmtBizNo = (v) => String(v ?? '').replace(/^(\d{3})(\d{2})(\d{5})$/, '$1-$2-$3');
const formOf = (p) => ({ ...Object.fromEntries(FIELDS.map((k) => [k, p[k] ?? ''])), bizRegNo: fmtBizNo(p.bizRegNo) });

/** 이름·별칭이 다른 거래처와 겹칠 때 목록에 띄울 안내 */
const overlapText = (list) => (list?.length
  ? `다른 거래처와 겹치는 이름이 있습니다: ${list.map((o) => `"${o.nm}"(${o.partnerNm})`).join(', ')}. 약속어에 이 이름을 쓰면 어느 거래처인지 골라야 합니다.`
  : '');

function stateOf(m) {
  if (m.joinStsCd === 'REQUESTED') return '수락 대기';
  if (m.joinStsCd === 'REJECTED') return '거절';
  return m.activeYn === 'Y' ? '활동' : '해제';
}

export default function W_Dawon_DLV_PRT_REG_010100() {
  const ctx = useOutletContext();
  const partnerId = useLocation().state?.partnerId ?? null;
  return <PartnerPanel key={partnerId ?? 'NEW'} partnerId={partnerId} {...ctx} />;
}

function PartnerPanel({ partnerId, companyId, onClose, onDone, reload }) {
  const navigate = useNavigate();
  const [detail, setDetail] = useState(null);
  const [form, setForm] = useState(partnerId ? null : EMPTY);
  const [zones, setZones] = useState([]);
  const [added, setAdded] = useState([]); // 저장하면 추가할 별칭
  const [removed, setRemoved] = useState([]); // 저장하면 지울 별칭ID
  const [aliasText, setAliasText] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null); // { ok, text }
  const [confirm, setConfirm] = useState(null); // { title, text, label, run }

  const readDetail = useCallback(async () => {
    const d = await getPartner(companyId, partnerId);
    setDetail(d);
    return d;
  }, [companyId, partnerId]);

  useEffect(() => {
    let alive = true;
    getZones(companyId).then((d) => { if (alive) setZones(d.list); }).catch(() => {});
    if (partnerId) {
      readDetail()
        .then((d) => { if (alive) setForm(formOf(d.partner)); })
        .catch((e) => { if (alive) setMsg({ ok: false, text: e.message || '거래처 정보를 불러오지 못했습니다.' }); });
    }
    return () => { alive = false; };
  }, [companyId, partnerId, readDetail]);

  const partner = detail?.partner;
  const kept = (detail?.aliases ?? []).filter((a) => !removed.includes(a.aliasId));
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
  const pending = aliasText.trim();
  const base = partner ? formOf(partner) : EMPTY;
  const dirty = !!form && (FIELDS.some((k) => form[k].trim() !== base[k]) || added.length > 0 || removed.length > 0 || !!pending);
  const ready = !!form && !!form.partnerNm.trim() && !!form.addr.trim();

  const addAlias = () => {
    if (!pending) return true;
    const same = [...kept.map((a) => a.aliasNm), ...added].includes(pending);
    if (!same && kept.length + added.length >= MAX_ALIAS) {
      setMsg({ ok: false, text: `별칭은 ${MAX_ALIAS}개까지 등록할 수 있습니다.` });
      return false;
    }
    if (!same) setAdded((p) => [...p, pending]);
    setAliasText('');
    return true;
  };

  const save = async () => {
    if (!addAlias()) return;
    setBusy(true);
    setMsg(null);
    // 입력칸에 남아 있던 별칭도 함께 저장합니다(칩으로 만드는 것을 잊기 쉬움)
    const addAliases = pending && !added.includes(pending) && !kept.some((a) => a.aliasNm === pending) ? [...added, pending] : added;
    try {
      if (partnerId) {
        const d = await putPartner(companyId, { partnerId, ...form, addAliases, removeAliasIds: removed });
        onDone('저장했습니다.', overlapText(d.overlaps));
      } else {
        const d = await postPartner(companyId, { ...form, addAliases });
        onDone('거래처를 등록하고 거래처 대화방을 열었습니다. 거래처명을 누르면 직원을 초대할 수 있습니다.', overlapText(d.overlaps));
      }
    } catch (e) {
      setMsg({ ok: false, text: e.message || '저장하지 못했습니다.' });
      setBusy(false);
    }
  };

  /** 직원·대화방·사용 여부 — 입력 중인 거래처 정보는 그대로 두고 상세만 다시 읽습니다 */
  const act = async (fn, text) => {
    setBusy(true);
    setMsg(null);
    try {
      const d = await fn();
      await readDetail();
      reload();
      setMsg({ ok: true, text: typeof text === 'function' ? text(d) : text });
      return true;
    } catch (e) {
      setMsg({ ok: false, text: e.message || '처리하지 못했습니다.' });
      return false;
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  };
  const off = partner?.useYn === 'N';

  return (
    <>
      <SlidePanel open title={partnerId ? '거래처 정보' : '거래처 등록'} onClose={() => { if (!busy && !confirm) onClose(); }}
        footer={(
          <>
            <Button variant="secondary" onClick={onClose} disabled={busy}>{partnerId ? '닫기' : '취소'}</Button>
            {form && <Button onClick={save} disabled={busy || !ready || !dirty}>{partnerId ? '저장' : '등록'}</Button>}
          </>
        )}
      >
        <div className={styles.section}>
          {/* 아래쪽(직원·대화방)에서 처리해도 결과가 보이도록 스크롤 위쪽에 고정합니다 */}
          {msg && <p className={`${styles.msg} ${msg.ok ? styles.ok : styles.error}`} role={msg.ok ? 'status' : 'alert'}>{msg.text}</p>}
          {off && <p className={styles.band}>사용 중지된 거래처입니다. 약속어와 배송 등록에서 빠집니다.</p>}
          {form && (
            <>
              <div className={styles.field}>
                <span>유형 <span className={styles.req}>*</span></span>
                <div className={styles.seg} role="radiogroup" aria-label="거래처 유형">
                  {TYPES.map(([cd, nm]) => (
                    <button key={cd} type="button" role="radio" aria-checked={form.partnerTypeCd === cd} className={form.partnerTypeCd === cd ? styles.segOn : ''} onClick={() => setForm((p) => ({ ...p, partnerTypeCd: cd }))}>{nm}</button>
                  ))}
                </div>
              </div>
              <label className={styles.field}>
                <span>거래처명 <span className={styles.req}>*</span></span>
                <input value={form.partnerNm} onChange={set('partnerNm')} maxLength={100} />
              </label>
              <div className={styles.grid}>
                <label className={styles.field}>
                  <span>사업자등록번호</span>
                  <input value={form.bizRegNo} onChange={set('bizRegNo')} maxLength={12} inputMode="numeric" placeholder="000-00-00000" />
                </label>
                <label className={styles.field}>
                  <span>전화번호</span>
                  <input value={form.telNo} onChange={set('telNo')} maxLength={20} inputMode="tel" />
                </label>
              </div>
              <p className={styles.hint}>이 번호로 직원 확인을 마친 회원이 이 거래처로 배송을 요청할 수 있습니다. 정확히 입력해 주세요.</p>
              <label className={styles.field}>
                <span>주소 <span className={styles.req}>*</span></span>
                <input value={form.addr} onChange={set('addr')} maxLength={300} placeholder="도로명 주소" />
              </label>
              <label className={styles.field}>
                <span>상세 주소</span>
                <input value={form.addrDtl} onChange={set('addrDtl')} maxLength={200} placeholder="상가·층·호수" />
              </label>
              <label className={styles.field}>
                <span>권역</span>
                <select value={form.zoneId} onChange={set('zoneId')}>
                  <option value="">권역 없음</option>
                  {/* 쓰던 권역이 사용 중지됐으면 목록에 없으므로 따로 보여 줍니다 */}
                  {partner?.zoneId && !zones.some((z) => z.zoneId === partner.zoneId) && <option value={partner.zoneId}>{partner.zoneNm} (사용 중지)</option>}
                  {zones.map((z) => <option key={z.zoneId} value={z.zoneId}>{z.zoneNm}</option>)}
                </select>
                {!zones.length && <span className={styles.hint}>배송업체 설정의 권역 탭에서 먼저 만들 수 있습니다.</span>}
              </label>
              <label className={styles.field}>
                <span>메모</span>
                <textarea value={form.partnerMemo} onChange={set('partnerMemo')} maxLength={500} rows={3} placeholder="출입 방법 등 기사에게 필요한 내용" />
              </label>

              <div className={styles.field}>
                <span>별칭 ({kept.length + added.length}/{MAX_ALIAS})</span>
                <div className={styles.inline}>
                  <input value={aliasText} aria-label="별칭 입력" maxLength={100} placeholder="예: 강남, 강남슈즈 2층"
                    onChange={(e) => setAliasText(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); addAlias(); } }} />
                  <Button variant="secondary" size="sm" onClick={addAlias} disabled={!pending}>추가</Button>
                </div>
                <div className={styles.chips}>
                  {kept.map((a) => <AliasChip key={a.aliasId} nm={a.aliasNm} onRemove={() => setRemoved((p) => [...p, a.aliasId])} />)}
                  {added.map((nm) => <AliasChip key={nm} nm={nm} isNew onRemove={() => setAdded((p) => p.filter((x) => x !== nm))} />)}
                </div>
                <span className={styles.hint}>약속어에서 거래처를 찾을 때 씁니다. 거래처명은 따로 넣지 않아도 됩니다.</span>
              </div>
            </>
          )}

          {partner && (
            <>
              <section className={styles.block}>
                <h3 className={styles.h3}>거래처 대화방</h3>
                <div className={styles.blockRow}>
                  <span className={styles.caption}>
                    {!partner.roomId && '아직 대화방이 없습니다.'}
                    {partner.roomId && (partner.myRoomYn === 'Y' ? '참여 중입니다.' : '대화방이 있지만 아직 참여하지 않았습니다.')}
                  </span>
                  {partner.roomId && partner.myRoomYn === 'Y'
                    ? <Button size="sm" variant="secondary" onClick={() => navigate(`${CHAT_PATH}/${partner.roomId}`)} disabled={busy}>대화방 열기</Button>
                    : <Button size="sm" variant="secondary" onClick={() => act(() => postRoom(companyId, partnerId), (d) => (d.resultCd === 'CREATED' ? '거래처 대화방을 만들었습니다.' : '거래처 대화방에 참여했습니다.'))} disabled={busy}>{partner.roomId ? '대화방 참여' : '대화방 만들기'}</Button>}
                </div>
              </section>

              <MemberBlock
                members={detail.members} busy={busy} off={off}
                onInvite={(body) => act(async () => {
                  const d = await postMember(companyId, { partnerId, ...body });
                  if (d.joinedYn !== 'Y') throw new Error('아직 가입하지 않은 번호입니다. 상대방이 공간다원에 가입한 뒤 다시 초대해 주세요.');
                  return d;
                }, (d) => `${d.userNmMasked ? `${d.userNmMasked}님을 ` : '다시 '}초대했습니다. 받은 초대에서 수락하면 소속됩니다.`)}
                onRemove={(m) => {
                  const waiting = m.joinStsCd === 'REQUESTED';
                  setConfirm({
                    title: waiting ? '초대 취소' : '직원 해제',
                    label: waiting ? '초대 취소' : '해제',
                    text: waiting ? `${m.userNm}님에게 보낸 초대를 취소합니다.` : `${m.userNm}님을 이 거래처에서 해제합니다. 거래처 대화방에서도 나가게 되고, 다시 함께하려면 초대해야 합니다.`,
                    run: () => act(() => putMemberRemove(companyId, { partnerId, userId: m.userId }), waiting ? '초대를 취소했습니다.' : '직원을 해제했습니다.'),
                  });
                }}
              />

              <section className={styles.block}>
                {off
                  ? <Button size="sm" variant="secondary" onClick={() => act(() => putPartner(companyId, { partnerId, useYn: 'Y' }), '다시 사용합니다.')} disabled={busy}>다시 사용</Button>
                  : (
                    <>
                      <p className={styles.caption}>{partner.openReqCnt > 0 ? `진행 중인 배송이 ${partner.openReqCnt}건 있어 사용을 중지할 수 없습니다.` : '사용을 중지하면 목록과 배송 등록에서 빠집니다. 지난 배송 기록과 대화방은 그대로 남습니다.'}</p>
                      <button type="button" className={styles.dangerText} disabled={busy || partner.openReqCnt > 0}
                        onClick={() => setConfirm({ title: '거래처 사용 중지', label: '사용 중지', text: `"${partner.partnerNm}" 거래처의 사용을 중지합니다. 나중에 다시 사용할 수 있습니다.`, run: () => act(() => putPartner(companyId, { partnerId, useYn: 'N' }), '사용을 중지했습니다.') })}>사용 중지</button>
                    </>
                  )}
              </section>
            </>
          )}
        </div>
      </SlidePanel>
      <Modal open={!!confirm} title={confirm?.title} onClose={() => { if (!busy) setConfirm(null); }}
        footer={(
          <>
            <Button variant="secondary" onClick={() => setConfirm(null)} disabled={busy}>닫기</Button>
            <Button variant="danger" onClick={() => confirm.run()} disabled={busy}>{confirm?.label}</Button>
          </>
        )}
      >
        <p className={styles.body}>{confirm?.text}</p>
      </Modal>
    </>
  );
}

function AliasChip({ nm, isNew, onRemove }) {
  return (
    <span className={[styles.alias, isNew ? styles.aliasNew : ''].join(' ')}>
      {nm}
      <button type="button" onClick={onRemove} aria-label={`별칭 ${nm} 지우기`}><IconX size={14} aria-hidden="true" /></button>
    </span>
  );
}

/** 소속 직원 — 초대는 본인이 수락해야 확정됩니다 */
function MemberBlock({ members, busy, off, onInvite, onRemove }) {
  const [mobileNo, setMobileNo] = useState('');
  const [roleCd, setRoleCd] = useState('STAFF');
  const valid = /^01\d-?\d{3,4}-?\d{4}$/.test(mobileNo.trim());
  const invite = async (e) => {
    e.preventDefault();
    if (valid && !busy && await onInvite({ mobileNo: mobileNo.trim(), partnerRoleCd: roleCd })) setMobileNo('');
  };
  return (
    <section className={styles.block}>
      <h3 className={styles.h3}>거래처 직원</h3>
      {!members.length && <p className={styles.caption}>아직 소속된 직원이 없습니다.</p>}
      <ul className={styles.members}>
        {members.map((m) => {
          const st = stateOf(m);
          const gone = st === '해제' || st === '거절';
          return (
            <li key={m.userId}>
              <div>
                <strong>{m.userNm}</strong>
                <span className={styles.caption}>{ROLE_NM[m.partnerRoleCd]} · {m.mobileNoMasked || '-'} · {st}</span>
              </div>
              {gone
                ? !off && <button type="button" className={styles.plainText} disabled={busy} onClick={() => onInvite({ userId: m.userId })}>다시 초대</button>
                : <button type="button" className={styles.dangerText} disabled={busy} onClick={() => onRemove(m)}>{st === '수락 대기' ? '초대 취소' : '해제'}</button>}
            </li>
          );
        })}
      </ul>
      {!off && (
        <form className={styles.inline} onSubmit={invite}>
          <input value={mobileNo} onChange={(e) => setMobileNo(e.target.value)} aria-label="직원 휴대전화 번호" maxLength={13} inputMode="tel" placeholder="휴대전화 번호" autoComplete="off" />
          <select value={roleCd} onChange={(e) => setRoleCd(e.target.value)} aria-label="거래처 역할">
            <option value="STAFF">직원</option>
            <option value="OWNER">대표</option>
          </select>
          <Button type="submit" variant="secondary" size="sm" disabled={!valid || busy}>초대</Button>
        </form>
      )}
    </section>
  );
}
