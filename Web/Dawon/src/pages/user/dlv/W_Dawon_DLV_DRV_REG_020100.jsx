// W_Dawon_DLV_DRV_REG_020100 — 기사 등록·수정 (WEB 일반 사용자, 2026-12-26, D-37)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_DRV_REG_020100 (기사 등록).md
// 기사 목록(W_Dawon_DLV_DRV_LST_020000) 안에 라우터가 띄우는 슬라이드 패널입니다. 목록이 Outlet context 로 업체ID·닫기·완료 처리를 넘깁니다.
// 고른 기사는 주소가 아니라 라우터 state 로 받습니다(회원번호를 화면·주소에 드러내지 않음). 없으면 새 기사 등록입니다.
import { useEffect, useState } from 'react';
import { useLocation, useOutletContext } from 'react-router-dom';
import Button from '../../../components/common/Button.jsx';
import Modal from '../../../components/common/Modal.jsx';
import SlidePanel from '../../../components/common/SlidePanel.jsx';
import { getDriver, postDriver, postLookup, putDriver, putPromote } from '../../../api/W_Dawon_DLV_DRV_REG_020100.api.js';
import styles from './W_Dawon_DLV_DRV_REG_020100.module.css';

const ROLE_NM = { OWNER: '사장', MANAGER: '관리자', DRIVER: '기사' };
const NOT_JOINED = '아직 가입하지 않은 번호입니다. 상대방이 공간다원에 가입한 뒤 다시 찾아 주세요.';

function blockText(found) {
  if (found.joinedYn !== 'Y') return NOT_JOINED;
  if (found.reasonCd === 'SELF') return '본인은 기사로 초대할 수 없습니다.';
  if (found.reasonCd === 'ALREADY_REQUESTED') return '이미 초대해 수락을 기다리는 회원입니다.';
  if (found.reasonCd === 'ALREADY_MEMBER') return `이미 이 업체의 ${ROLE_NM[found.companyRoleCd]}입니다.`;
  return '';
}

export default function W_Dawon_DLV_DRV_REG_020100() {
  const ctx = useOutletContext();
  const userId = useLocation().state?.userId;
  return userId ? <EditPanel key={userId} userId={userId} {...ctx} /> : <InvitePanel {...ctx} />;
}

/** 새 기사 — 휴대전화로 찾기 → 이름 확인 → 차량번호 → 초대 */
function InvitePanel({ companyId, onClose, onDone }) {
  const [mobileNo, setMobileNo] = useState('');
  const [vehicleNo, setVehicleNo] = useState('');
  const [found, setFound] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const valid = /^01\d-?\d{3,4}-?\d{4}$/.test(mobileNo.trim());
  const canInvite = found?.canInviteYn === 'Y';

  const find = async (e) => {
    e.preventDefault();
    if (!valid || busy) return;
    setBusy(true);
    setError('');
    setFound(null);
    try {
      const d = await postLookup(companyId, mobileNo.trim());
      setFound(d);
      setError(blockText(d));
    } catch (err) {
      setError(err.message || '회원을 찾지 못했습니다.');
    } finally {
      setBusy(false);
    }
  };
  const invite = async () => {
    setBusy(true);
    setError('');
    try {
      const d = await postDriver(companyId, { mobileNo: mobileNo.trim(), vehicleNo });
      if (d.joinedYn === 'Y') { onDone('초대했습니다. 상대방이 받은 초대에서 수락하면 기사가 됩니다.'); return; }
      setError(NOT_JOINED);
    } catch (err) {
      setError(err.message || '초대하지 못했습니다.');
    }
    setBusy(false);
  };

  return (
    <SlidePanel open title="기사 등록" onClose={() => { if (!busy) onClose(); }}
      footer={(
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy}>취소</Button>
          <Button onClick={invite} disabled={!canInvite || busy}>초대하기</Button>
        </>
      )}
    >
      <div className={styles.section}>
        <form className={styles.findRow} onSubmit={find}>
          <label className={styles.field}>
            <span>휴대전화 번호 <span className={styles.req}>*</span></span>
            {/* 번호를 고치면 찾은 결과를 지워, 확인한 사람과 다른 번호로 초대되지 않게 합니다 */}
            <input value={mobileNo} onChange={(e) => { setMobileNo(e.target.value); setFound(null); setError(''); }} disabled={busy} maxLength={13} inputMode="tel" placeholder="- 없이 입력해도 됩니다" autoComplete="off" />
          </label>
          <Button type="submit" variant="secondary" disabled={!valid || busy}>찾기</Button>
        </form>
        {error && <p className={styles.error} role="alert">{error}</p>}
        {canInvite && (
          <>
            <div className={styles.foundCard} role="status">
              <strong>{found.userNmMasked}</strong>
              <span>이 회원이 맞는지 확인해 주세요.</span>
            </div>
            <label className={styles.field}>
              <span>차량번호</span>
              <input value={vehicleNo} onChange={(e) => setVehicleNo(e.target.value)} maxLength={20} placeholder="예: 12가 3456" />
            </label>
          </>
        )}
        <p className={styles.infoBox}>상대방이 받은 초대에서 수락해야 기사로 활동할 수 있고, 업체 공지방에도 들어갑니다. 사장·관리자는 초대하지 않고 목록에서 &quot;배송 담당&quot;을 켜면 됩니다.</p>
      </div>
    </SlidePanel>
  );
}

/** 직원 수정 — 차량번호·담당 권역·배송 담당(사장·관리자), 관리자 지정(사장만), 해제·초대 취소·다시 초대 */
function EditPanel({ companyId, userId, onClose, onDone }) {
  const [d, setD] = useState(null);
  const [vehicleNo, setVehicleNo] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(null); // 'OFF' 해제·취소 | 'PROMOTE' 관리자 지정
  const [driveYn, setDriveYn] = useState('Y');
  const [zoneIds, setZoneIds] = useState([]);

  useEffect(() => {
    let alive = true;
    getDriver(companyId, userId)
      .then((r) => { if (alive) { setD(r); setVehicleNo(r.vehicleNo ?? ''); setDriveYn(r.driveYn); setZoneIds(r.zones.filter((z) => z.mineYn === 'Y').map((z) => z.zoneId)); } })
      .catch((e) => { if (alive) setError(e.message || '기사 정보를 불러오지 못했습니다.'); });
    return () => { alive = false; };
  }, [companyId, userId]);

  const run = async (fn, text) => {
    setBusy(true);
    setError('');
    try {
      await fn();
      onDone(text);
    } catch (e) {
      setError(e.message || '처리하지 못했습니다.');
      setConfirm(null);
      setBusy(false);
    }
  };
  const waiting = d?.joinStsCd === 'REQUESTED';
  const active = d?.joinStsCd === 'ACCEPTED' && d.activeYn === 'Y';
  const gone = d && !waiting && !active;
  const blocked = active && d.openAssignCnt > 0;
  const stateNm = waiting ? '수락 대기' : active ? '활동' : d?.joinStsCd === 'REJECTED' ? '초대 거절' : '해제';
  const isDriver = d?.companyRoleCd === 'DRIVER';
  const savedZones = d?.zones.filter((z) => z.mineYn === 'Y').map((z) => z.zoneId) ?? [];
  const zoneChanged = zoneIds.length !== savedZones.length || zoneIds.some((z) => !savedZones.includes(z));
  const dirty = d && (vehicleNo.trim() !== (d.vehicleNo ?? '') || driveYn !== d.driveYn || zoneChanged);
  const save = () => run(() => putDriver(companyId, { userId, vehicleNo, ...(isDriver ? {} : { driveYn }), ...(driveYn === 'Y' ? { zoneIds } : {}) }), '저장했습니다.');
  const promote = () => run(() => putPromote(companyId, userId), `${d.userNm}님을 관리자로 지정했습니다.`);
  const reinvite = () => run(() => postDriver(companyId, { userId, vehicleNo }), '다시 초대했습니다. 상대방이 수락하면 기사로 활동합니다.');
  const turnOff = () => run(() => putDriver(companyId, { userId, activeYn: 'N' }), waiting ? '초대를 취소했습니다.' : '기사를 해제했습니다.');

  return (
    <>
      <SlidePanel open title={!d || isDriver ? '기사 정보' : `${ROLE_NM[d.companyRoleCd]} 정보`} onClose={() => { if (!busy && !confirm) onClose(); }}
        footer={d && (
          <>
            <Button variant="secondary" onClick={onClose} disabled={busy}>닫기</Button>
            {gone
              ? <Button onClick={reinvite} disabled={busy}>다시 초대</Button>
              : <Button onClick={save} disabled={busy || !dirty}>저장</Button>}
          </>
        )}
      >
        <div className={styles.section}>
          {error && <p className={styles.error} role="alert">{error}</p>}
          {d && (
            <>
              <dl className={styles.info}>
                <dt>이름</dt><dd>{d.userNm}{d.meYn === 'Y' ? ' (나)' : ''}</dd>
                <dt>역할</dt><dd>{ROLE_NM[d.companyRoleCd]}</dd>
                <dt>휴대전화</dt><dd>{d.mobileNoMasked || '-'}</dd>
                <dt>상태</dt><dd>{stateNm}</dd>
                {d.joinStsCd === 'ACCEPTED' && <><dt>합류일</dt><dd>{String(d.joinDt).slice(0, 10)}</dd></>}
                {active && <><dt>남은 배송</dt><dd>{d.openAssignCnt}건</dd></>}
              </dl>
              {!isDriver && (
                <label className={styles.check}>
                  <input type="checkbox" checked={driveYn === 'Y'} disabled={busy || (d.driveYn === 'Y' && d.openAssignCnt > 0)} onChange={(e) => setDriveYn(e.target.checked ? 'Y' : 'N')} />
                  <span>배송 담당 — 배차를 받아 직접 배송합니다{d.driveYn === 'Y' && d.openAssignCnt > 0 ? ` (남은 배송 ${d.openAssignCnt}건이 끝나야 끌 수 있습니다)` : ''}</span>
                </label>
              )}
              <label className={styles.field}>
                <span>차량번호</span>
                <input value={vehicleNo} onChange={(e) => setVehicleNo(e.target.value)} disabled={busy} maxLength={20} placeholder="예: 12가 3456" />
              </label>
              {!gone && driveYn === 'Y' && (
                <fieldset className={styles.zones} disabled={busy}>
                  <legend>담당 권역</legend>
                  {d.zones.map((z) => (
                    <label key={z.zoneId} className={styles.check}>
                      <input type="checkbox" checked={zoneIds.includes(z.zoneId)} onChange={(e) => setZoneIds((p) => (e.target.checked ? [...p, z.zoneId] : p.filter((x) => x !== z.zoneId)))} />
                      <span>{z.zoneNm}</span>
                    </label>
                  ))}
                  <p className={styles.caption}>{d.zones.length ? '이 권역으로 가는 묶음에 이 직원을 먼저 추천합니다.' : '배송업체 설정에서 권역을 먼저 만들어 주세요.'}</p>
                </fieldset>
              )}
              {d.canPromoteYn === 'Y' && (
                <div className={styles.offBox}>
                  <p className={styles.caption}>관리자로 지정하면 요청 접수·묶음·배차를 할 수 있습니다. 맡은 배송은 그대로 이어집니다.</p>
                  <Button size="sm" variant="secondary" onClick={() => setConfirm('PROMOTE')} disabled={busy}>관리자로 지정</Button>
                </div>
              )}
              {gone && <p className={styles.infoBox}>다시 함께하려면 초대하고 본인이 수락해야 합니다.</p>}
              {!gone && isDriver && (
                <div className={styles.offBox}>
                  <p className={styles.caption}>
                    {waiting && '아직 수락하지 않은 초대입니다.'}
                    {active && (blocked ? `남은 배송 ${d.openAssignCnt}건이 있어 해제할 수 없습니다. 배정을 먼저 바꿔 주세요.` : '해제하면 배송을 맡을 수 없고 업체 공지방에서도 나갑니다.')}
                  </p>
                  <button type="button" className={styles.dangerText} onClick={() => setConfirm('OFF')} disabled={busy || blocked}>{waiting ? '초대 취소' : '기사 해제'}</button>
                </div>
              )}
            </>
          )}
        </div>
      </SlidePanel>
      <Modal open={confirm === 'PROMOTE'} title="관리자로 지정" onClose={() => { if (!busy) setConfirm(null); }}
        footer={<><Button variant="secondary" onClick={() => setConfirm(null)} disabled={busy}>닫기</Button><Button onClick={promote} disabled={busy}>관리자로 지정</Button></>}>
        <p className={styles.body}>{d?.userNm}님을 배송 관리자로 지정합니다. 거래처·기사·배차를 관리할 수 있게 됩니다. 되돌리려면 배송업체 설정에서 관리자를 해제한 뒤 기사로 다시 초대해야 합니다.</p>
      </Modal>
      <Modal open={confirm === 'OFF'} title={waiting ? '초대 취소' : '기사 해제'} onClose={() => { if (!busy) setConfirm(null); }}
        footer={(
          <>
            <Button variant="secondary" onClick={() => setConfirm(null)} disabled={busy}>닫기</Button>
            <Button variant="danger" onClick={turnOff} disabled={busy}>{waiting ? '초대 취소' : '기사 해제'}</Button>
          </>
        )}
      >
        <p className={styles.body}>
          {waiting
            ? `${d?.userNm}님에게 보낸 초대를 취소합니다.`
            : `${d?.userNm}님을 기사에서 해제합니다. 업체 공지방에서도 나가게 되고, 다시 함께하려면 초대해야 합니다.`}
        </p>
      </Modal>
    </>
  );
}
