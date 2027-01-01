// W_Dawon_DLV_GRP_MNG_040000 — 배송 묶음 조정·기사 배정 (WEB 일반 사용자, 2026-12-26, D-41)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_GRP_MNG_040000 (배송 묶음 조정·기사 배정).md
// 왼쪽 미배정 칸과 묶음 칸 사이로 요청을 옮기고(끌어 놓기 또는 선택 후 옮기기), 묶음마다 기사를 정해 배차합니다.
// 최종으로 받는 곳(도착 거래처)의 권역으로 나누고 그 권역 담당 직원을 추천합니다(D-46·D-48). 배차하면 직원에게 푸시·문자로 알립니다(D-49).
// 화면이 보이는 동안 30초마다 다시 조회합니다. 끌거나 저장하는 중에는 쉽니다.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { IconArrowBackUp, IconArrowRight, IconPencil, IconTrash, IconTruck } from '@tabler/icons-react';
import Button from '../../../components/common/Button.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import Modal from '../../../components/common/Modal.jsx';
import { useAuth } from '../../../router/useAuth.js';
import { DLV_GROUP_PATH, DLV_REQUEST_DTL_PATH, DLV_REQUEST_PATH, DLV_REQUEST_REG_PATH, DLV_STATUS_PATH, LOGIN_PATH } from '../../../router/paths.js';
import { getBoard, getCompanies, postAuto, postGroup, postNoti, putDispatch, putGroup, putGroupDelete, putMove } from '../../../api/W_Dawon_DLV_GRP_MNG_040000.api.js';
import styles from './W_Dawon_DLV_GRP_MNG_040000.module.css';

const REFRESH_MS = 30000;
const UNASSIGNED = 'NONE'; // 미배정 칸
const BAG_NM = { L: '대', M: '중', S: '소' };
const TYPE_NM = { DELIVERY: '배송', PURCHASE: '매입', RETURN: '반품' };
const STS = {
  REQUESTED: ['요청', 'stsRequested'], ACCEPTED: ['접수', 'stsAccepted'], ASSIGNED: ['배차', 'stsAssigned'],
  PICKED_UP: ['수거', 'stsPicked'], DELIVERED: ['배송 완료', 'stsDelivered'],
};
const GROUP_STS = { DRAFT: ['편성 중', 'stsRequested'], DISPATCHED: ['배차 확정', 'stsAssigned'], CLOSED: ['마감', 'stsDelivered'] };
const NOTI_NM = { PUSH: '푸시로 알림', SMS: '문자로 알림' };
const NOTI_FAIL = {
  SMS_OFF: '알림 못 보냄 — 직원이 푸시를 켜지 않았고 업체 문자가 꺼져 있습니다', DAY_LIMIT: '알림 못 보냄 — 오늘 문자 한도를 다 썼습니다',
  NO_MOBILE: '알림 못 보냄 — 직원의 휴대전화가 없습니다',
};
/** 전달 결과 한 줄 — [문구, 실패 여부] */
const notiText = (n) => (n.sendStsCd === 'SENT' ? [NOTI_NM[n.channelCd], false] : [NOTI_FAIL[n.failReasonCd] ?? '알림을 보내지 못했습니다', true]);
const NOT_ACTIVE = { PENDING: '승인 대기 중인 업체입니다. 승인되면 배차할 수 있습니다.', SUSPENDED: '정지된 업체입니다. 배차할 수 없습니다.' };
const MOVABLE = ['REQUESTED', 'ACCEPTED', 'ASSIGNED'];
const isMovable = (r) => MOVABLE.includes(r.dlvStsCd);
const bagSum = (rows) => rows.reduce((n, r) => n + r.totalBagQty, 0);

export default function W_Dawon_DLV_GRP_MNG_040000() {
  const { ready, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [companies, setCompanies] = useState(null);
  const [error, setError] = useState('');

  const loadCompanies = useCallback(async () => {
    setError('');
    try {
      setCompanies((await getCompanies()).list);
    } catch (e) {
      setError(e.message || '배송업체를 불러오지 못했습니다.');
    }
  }, []);
  useEffect(() => { if (isLoggedIn) loadCompanies(); }, [isLoggedIn, loadCompanies]);

  if (!ready) return null;
  if (!isLoggedIn) {
    return (
      <EmptyState title="로그인이 필요합니다" description="배송을 묶고 배차하려면 로그인해 주세요."
        action={<Button onClick={() => navigate(LOGIN_PATH, { state: { returnTo: DLV_GROUP_PATH } })}>로그인</Button>} />
    );
  }
  if (!companies) {
    return error ? <EmptyState symbol="noWay" title={error} action={<Button variant="secondary" onClick={loadCompanies}>다시 불러오기</Button>} /> : null;
  }
  if (!companies.length) {
    return (
      <EmptyState symbol="noTalk" title="관리하는 배송업체가 없어요" description="배송업체의 사장·관리자만 배차할 수 있습니다."
        action={<Button variant="secondary" onClick={() => navigate(DLV_REQUEST_REG_PATH)}>배송 요청하기</Button>} />
    );
  }
  const wanted = params.get('companyId');
  const company = companies.find((c) => c.companyId === wanted) ?? (wanted ? null : companies[0]);
  if (!company) {
    return (
      <EmptyState symbol="noWay" title="이 배송업체의 사장·관리자가 아닙니다"
        action={<Button variant="secondary" onClick={() => navigate(DLV_GROUP_PATH, { replace: true })}>내 업체 보기</Button>} />
    );
  }
  const search = `?companyId=${company.companyId}`;
  return (
    <div className={styles.page}>
      <div className={styles.topRow}>
        <div>
          <h1 className={styles.title}>묶음·배차</h1>
          {companies.length === 1 && <p className={styles.caption}>{company.companyNm}</p>}
        </div>
        <div className={styles.inline}>
          {companies.length > 1 && (
            <select className={styles.input} aria-label="배송업체 선택" value={company.companyId} onChange={(e) => navigate(`${DLV_GROUP_PATH}?companyId=${e.target.value}`)}>
              {companies.map((c) => <option key={c.companyId} value={c.companyId}>{c.companyNm}</option>)}
            </select>
          )}
          <Button size="sm" variant="secondary" onClick={() => navigate(`${DLV_REQUEST_PATH}${search}`)}>요청 목록</Button>
          <Button size="sm" variant="secondary" onClick={() => navigate(`${DLV_STATUS_PATH}${search}`)}>배송 현황</Button>
        </div>
      </div>
      {company.companyStsCd === 'ACTIVE'
        ? <Board key={company.companyId} companyId={company.companyId} initDt={params.get('dlvDt') ?? ''} />
        : <p className={styles.band} role="status">{NOT_ACTIVE[company.companyStsCd]}</p>}
    </div>
  );
}

/** 한 업체의 묶음 보드 — 업체를 바꾸면 새로 만듭니다 */
function Board({ companyId, initDt }) {
  const [dlvDt, setDlvDt] = useState(initDt); // '' = 오늘
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [busy, setBusy] = useState(false);
  const [picked, setPicked] = useState(() => new Set());
  const [target, setTarget] = useState('');
  const [applyZone, setApplyZone] = useState(false);
  const [over, setOver] = useState(null); // 끌어온 요청이 올라온 칸
  const [asking, setAsking] = useState(false); // 추천대로 모두 배차 확인
  const [edit, setEdit] = useState(null); // { group } 이름 변경 | {} 새 묶음
  const seq = useRef(0);
  const hold = useRef(false); // 끌거나 저장하는 동안 자동 조회를 쉽니다
  const dragging = useRef([]);

  const load = useCallback(async () => {
    seq.current += 1;
    const mine = seq.current;
    try {
      const d = await getBoard(companyId, dlvDt);
      if (mine !== seq.current) return;
      setData(d);
      // 그사이 수거됐거나 없어진 요청은 선택에서 뺍니다
      setPicked((prev) => new Set(d.requests.filter((r) => isMovable(r) && prev.has(r.dlvReqId)).map((r) => r.dlvReqId)));
      setTarget((prev) => (prev === UNASSIGNED || d.groups.some((g) => g.dlvGroupId === prev) ? prev : ''));
    } catch (e) {
      if (mine === seq.current) setError(e.message || '묶음을 불러오지 못했습니다.');
    }
  }, [companyId, dlvDt]);

  useEffect(() => {
    load();
    const refresh = () => { if (!document.hidden && !hold.current) load(); };
    const timer = setInterval(refresh, REFRESH_MS);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      seq.current += 1;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [load]);

  /** 저장하고 다시 조회 — 실패해도 최신 내용을 다시 보여 줍니다. 성공하면 true */
  const run = async (work, message) => {
    if (hold.current) return false;
    hold.current = true;
    setBusy(true);
    setError('');
    setDone('');
    try {
      const d = await work();
      setDone(message(d));
      return true;
    } catch (e) {
      setError(e.message || '저장하지 못했습니다.');
      return false;
    } finally {
      await load();
      hold.current = false;
      setBusy(false);
    }
  };

  if (!data) return error ? <p className={styles.error} role="alert">{error}</p> : null;

  const { groups, requests, drivers, zones, groupMaxBag } = data;
  const rowsOf = (id) => requests.filter((r) => (r.dlvGroupId ?? UNASSIGNED) === id);
  const waiting = rowsOf(UNASSIGNED);
  const toggle = (id) => setPicked((prev) => { const n = new Set(prev); if (!n.delete(id)) n.add(id); return n; });
  const nameOf = (id) => (id === UNASSIGNED ? '미배정' : groups.find((g) => g.dlvGroupId === id)?.groupNm);

  const move = (ids, toId) => {
    const rows = requests.filter((r) => ids.includes(r.dlvReqId) && isMovable(r) && (r.dlvGroupId ?? UNASSIGNED) !== toId);
    if (!rows.length) return;
    const to = groups.find((g) => g.dlvGroupId === toId);
    run(() => putMove(companyId, {
      items: rows.map(({ dlvReqId, versionNo }) => ({ dlvReqId, versionNo })),
      toGroupId: to?.dlvGroupId ?? null, toGroupVersionNo: to?.versionNo, applyZoneYn: applyZone && to?.zoneId ? 'Y' : 'N',
    }), (d) => `${d.movedCnt}건을 ${nameOf(toId)}${to ? ' 묶음' : ''}으로 옮겼습니다.${to?.driverUserNm ? ` ${to.driverUserNm} 님에게 바로 배정했습니다.` : ''}`)
      .then((ok) => { if (ok) setPicked(new Set()); });
  };
  const dropProps = (id) => ({
    onDragOver: (e) => { if (dragging.current.length) { e.preventDefault(); setOver(id); } },
    onDragLeave: (e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(null); },
    onDrop: (e) => {
      e.preventDefault();
      const ids = dragging.current;
      dragging.current = [];
      hold.current = false;
      setOver(null);
      move(ids, id);
    },
  });
  const cardProps = (r) => ({
    r, companyId, busy, checked: picked.has(r.dlvReqId), onToggle: () => toggle(r.dlvReqId),
    onDragStart: (e) => {
      dragging.current = picked.has(r.dlvReqId) ? [...picked] : [r.dlvReqId];
      hold.current = true;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', r.slipDispNo);
    },
    onDragEnd: () => { if (dragging.current.length) { dragging.current = []; hold.current = false; } setOver(null); },
  });
  // 추천 직원이 있는 편성 중 묶음을 차례로 배차 — 한 묶음이 막히면 거기서 멈추고 이유를 보여 줍니다
  const recommended = groups.filter((g) => g.groupStsCd === 'DRAFT' && g.recommendDriverUserId && rowsOf(g.dlvGroupId).length);
  const dispatchAll = () => run(async () => {
    let n = 0;
    for (const g of recommended) {
      await putDispatch(companyId, { dlvGroupId: g.dlvGroupId, versionNo: g.versionNo, driverUserId: g.recommendDriverUserId });
      n += 1;
    }
    return n;
  }, (n) => `묶음 ${n}개를 담당 직원에게 배차했습니다.`);
  const changeDay = (v) => { setDone(''); setError(''); setPicked(new Set()); setData(null); setDlvDt(v); };
  const targetGroup = groups.find((g) => g.dlvGroupId === target);

  return (
    <>
      <div className={styles.toolbar}>
        <label className={styles.inline}>
          <span className={styles.caption}>배송일자</span>
          <input type="date" className={styles.input} value={data.dlvDt} disabled={busy} onChange={(e) => { if (e.target.value) changeDay(e.target.value === data.today ? '' : e.target.value); }} />
        </label>
        {dlvDt && <Button size="sm" variant="secondary" disabled={busy} onClick={() => changeDay('')}>오늘</Button>}
        <span className={styles.spacer} />
        <span className={styles.caption}>최종 배송지 권역별로, 묶음당 봉투 {groupMaxBag}개까지</span>
        <Button size="sm" variant="secondary" disabled={busy} onClick={() => setEdit({})}>+ 새 묶음</Button>
        <Button size="sm" disabled={busy || !waiting.length}
          onClick={() => run(() => postAuto(companyId, data.dlvDt), (d) => `${d.assignedReqCnt}건을 권역별로 묶었습니다.${d.createdCnt ? ` 새 묶음 ${d.createdCnt}개를 만들었습니다.` : ''}`)}>
          자동 묶음
        </Button>
        {recommended.length > 0 && <Button size="sm" disabled={busy} onClick={() => setAsking(true)}>추천대로 배차 {recommended.length}</Button>}
      </div>

      {/* 고를 때 칸이 밀리지 않게 막대는 항상 둡니다 */}
      <div className={styles.moveBar} role="group" aria-label="선택한 요청 옮기기">
        {!picked.size && <span className={styles.caption}>요청을 끌어서 옮기거나, 여러 건을 고른 뒤 한 번에 옮길 수 있습니다.</span>}
        {picked.size > 0 && (
        <>
          <b>{picked.size}건 선택</b>
          <select className={styles.input} aria-label="옮길 곳" value={target} disabled={busy} onChange={(e) => setTarget(e.target.value)}>
            <option value="">옮길 곳</option>
            <option value={UNASSIGNED}>미배정 (배차 해제)</option>
            {groups.map((g) => <option key={g.dlvGroupId} value={g.dlvGroupId}>{g.groupNm}{g.driverUserNm ? ` · ${g.driverUserNm}` : ''}</option>)}
          </select>
          {targetGroup?.zoneId && (
            <label className={styles.inline}>
              <input type="checkbox" checked={applyZone} disabled={busy} onChange={(e) => setApplyZone(e.target.checked)} /> 앞으로도 이 권역으로 묶기
            </label>
          )}
          <Button size="sm" disabled={busy || !target} onClick={() => move([...picked], target)}>옮기기</Button>
          <Button size="sm" variant="text" disabled={busy} onClick={() => setPicked(new Set())}>선택 취소</Button>
        </>
        )}
      </div>
      {error && <p className={styles.error} role="alert">{error}</p>}
      {done && <p className={styles.done} role="status">{done}</p>}

      <div className={styles.board}>
        <section className={`${styles.column} ${styles.waiting} ${over === UNASSIGNED ? styles.over : ''}`} aria-label="미배정" {...dropProps(UNASSIGNED)}>
          <header className={styles.colHead}>
            <h2 className={styles.h2}>미배정 <span className={styles.count}>{waiting.length}</span></h2>
            <p className={styles.caption}>봉투 {bagSum(waiting)}개</p>
          </header>
          <div className={styles.cards}>
            {waiting.map((r) => (
              <RequestCard key={r.dlvReqId} {...cardProps(r)} recommendNm={nameOf(r.recommendGroupId)} onRecommend={() => move([r.dlvReqId], r.recommendGroupId)} />
            ))}
            {!waiting.length && <p className={styles.none}>{requests.length ? '모두 묶었습니다.' : '이 날 배송 요청이 없습니다.'}</p>}
          </div>
        </section>

        {groups.map((g) => {
          const rows = rowsOf(g.dlvGroupId);
          const bag = bagSum(rows);
          const [stsNm, stsCls] = GROUP_STS[g.groupStsCd];
          return (
            <section key={g.dlvGroupId} className={`${styles.column} ${over === g.dlvGroupId ? styles.over : ''}`} aria-label={`${g.groupNm} 묶음`} {...dropProps(g.dlvGroupId)}>
              <header className={styles.colHead}>
                <div className={styles.between}>
                  <h2 className={styles.h2} title={g.groupNm}>{g.groupNm} <span className={styles.count}>{rows.length}</span></h2>
                  <span className={styles.icons}>
                    <button type="button" className={styles.iconButton} aria-label={`${g.groupNm} 이름 변경`} disabled={busy} onClick={() => setEdit({ group: g })}><IconPencil size={18} aria-hidden="true" /></button>
                    {!rows.length && (
                      <button type="button" className={styles.iconButton} aria-label={`${g.groupNm} 삭제`} disabled={busy}
                        onClick={() => run(() => putGroupDelete(companyId, { dlvGroupId: g.dlvGroupId, versionNo: g.versionNo }), () => `${g.groupNm} 묶음을 지웠습니다.`)}>
                        <IconTrash size={18} aria-hidden="true" />
                      </button>
                    )}
                  </span>
                </div>
                <div className={styles.inline}>
                  <span className={`${styles.sts} ${styles[stsCls]}`}>{stsNm}</span>
                  <span className={bag > groupMaxBag ? styles.overBag : styles.caption}>봉투 {bag}/{groupMaxBag}{bag > groupMaxBag ? ' 초과' : ''}</span>
                </div>
                <DriverForm key={`${g.driverUserId}-${g.versionNo}`} group={g} rows={rows} drivers={drivers} busy={busy}
                  onSubmit={(driverUserId) => run(() => putDispatch(companyId, { dlvGroupId: g.dlvGroupId, versionNo: g.versionNo, driverUserId }),
                    (d) => `${g.groupNm} ${d.assignedCnt}건을 ${d.driverUserNm} 님에게 배차했습니다.`)} />
                {g.groupStsCd === 'DISPATCHED' && (
                  <div className={styles.noti}>
                    <span className={g.noti && notiText(g.noti)[1] ? styles.notiFail : styles.caption}>{g.noti ? `${notiText(g.noti)[0]} · ${g.noti.regDt.slice(11, 16)}` : '아직 보낸 알림이 없습니다'}</span>
                    <button type="button" className={styles.linkButton} disabled={busy} onClick={() => run(() => postNoti(companyId, g.dlvGroupId), (d) => `${g.driverUserNm} 님: ${notiText(d.noti)[0]}`)}>다시 알리기</button>
                  </div>
                )}
              </header>
              <div className={styles.cards}>
                {rows.map((r) => <RequestCard key={r.dlvReqId} {...cardProps(r)} />)}
                {!rows.length && <p className={styles.none}>요청을 여기로 끌어오거나, 선택한 뒤 옮겨 주세요.</p>}
              </div>
            </section>
          );
        })}
        {!groups.length && <p className={styles.noGroup}>아직 묶음이 없습니다. &quot;자동 묶음&quot;을 누르면 권역별로 나누어 줍니다.</p>}
      </div>

      {asking && (
        <Modal open title="추천대로 배차" onClose={() => setAsking(false)}
          footer={<><Button variant="secondary" onClick={() => setAsking(false)}>취소</Button><Button disabled={busy || !recommended.length} onClick={() => { setAsking(false); dispatchAll(); }}>모두 배차</Button></>}>
          <ul className={styles.recList}>
            {recommended.map((g) => <li key={g.dlvGroupId}><b>{g.groupNm}</b> {rowsOf(g.dlvGroupId).length}건 → {drivers.find((d) => d.userId === g.recommendDriverUserId)?.userNm}</li>)}
          </ul>
          <p className={styles.caption}>배차하면 직원에게 푸시나 문자로 바로 알립니다. 수거 전까지 바꿀 수 있습니다.</p>
        </Modal>
      )}
      {edit && (
        <GroupModal group={edit.group} zones={zones} busy={busy} onClose={() => setEdit(null)}
          onSave={async ({ groupNm, zoneId }) => {
            const g = edit.group;
            const ok = await run(() => (g
              ? putGroup(companyId, { dlvGroupId: g.dlvGroupId, versionNo: g.versionNo, groupNm })
              : postGroup(companyId, { dlvDt: data.dlvDt, groupNm, zoneId: zoneId || null })), () => (g ? '묶음 이름을 바꿨습니다.' : `${groupNm} 묶음을 만들었습니다.`));
            setEdit(null); // 실패 이유는 보드 위에 보입니다
            return ok;
          }} />
      )}
    </>
  );
}

function RequestCard({ r, companyId, busy, checked, onToggle, onDragStart, onDragEnd, recommendNm, onRecommend }) {
  const can = isMovable(r) && !busy;
  const Icon = r.dlvTypeCd === 'RETURN' ? IconArrowBackUp : IconArrowRight;
  const [stsNm, stsCls] = STS[r.dlvStsCd];
  return (
    <article className={`${styles.card} ${checked ? styles.cardOn : ''}`} draggable={can} onDragStart={onDragStart} onDragEnd={onDragEnd}>
      <div className={styles.between}>
        <label className={styles.pick}>
          {isMovable(r) && <input type="checkbox" checked={checked} disabled={busy} onChange={onToggle} aria-label={`${r.slipDispNo} 선택`} />}
          <b>{r.basePartnerNm}</b>
        </label>
        <span className={`${styles.sts} ${styles[stsCls]}`}>{stsNm}</span>
      </div>
      <p className={styles.route}><span className={styles.badge}><Icon size={12} aria-hidden="true" /> {TYPE_NM[r.dlvTypeCd]}</span> {r.fromPartnerNm} → {r.toPartnerNm}</p>
      <div className={styles.between}>
        <span className={styles.bags}>{r.items.map((i) => <span key={i.bagSizeCd} className={styles.bag}>{BAG_NM[i.bagSizeCd]} <b>{i.qty}</b></span>)}</span>
        <Link className={styles.slip} draggable={false} to={`${DLV_REQUEST_DTL_PATH}?companyId=${companyId}&dlvReqId=${r.dlvReqId}`}>{r.slipDispNo}</Link>
      </div>
      {onRecommend && (
        <div className={styles.between}>
          <span className={styles.caption}>{r.zoneNm ? `${r.zoneNm}${r.zoneByCd === 'NEAR' ? ' (가까운 권역)' : ''}` : r.geoYn === 'Y' ? '권역 밖' : '위치 확인 필요'}</span>
          {recommendNm && <button type="button" className={styles.linkButton} disabled={busy} onClick={onRecommend}>{recommendNm}에 넣기</button>}
        </div>
      )}
    </article>
  );
}

/** 묶음의 기사 — 편성 중이면 배차 확정, 배차된 묶음은 수거 전까지 기사 변경 */
function DriverForm({ group, rows, drivers, busy, onSubmit }) {
  const [driver, setDriver] = useState(group.driverUserId ?? group.recommendDriverUserId ?? '');
  const started = rows.some((r) => !isMovable(r));
  if (group.groupStsCd === 'CLOSED' || started) {
    return <p className={styles.driver}><IconTruck size={18} aria-hidden="true" /> {group.driverUserNm ?? '-'}{group.groupStsCd !== 'CLOSED' && <span className={styles.caption}>수거 시작</span>}</p>;
  }
  const changedDriver = driver && driver !== group.driverUserId;
  return (
    <div className={styles.driverForm}>
      <select className={styles.input} aria-label={`${group.groupNm} 담당 직원`} value={driver} disabled={busy || !drivers.length} onChange={(e) => setDriver(e.target.value)}>
        <option value="">{drivers.length ? '직원 선택' : '배송 맡을 직원 없음'}</option>
        {drivers.map((d) => <option key={d.userId} value={d.userId}>{d.userNm} ({d.assignedCnt}건){d.userId === group.recommendDriverUserId ? ' · 추천' : ''}</option>)}
      </select>
      <Button size="sm" disabled={busy || !changedDriver || !rows.length} onClick={() => onSubmit(driver)}>{group.groupStsCd === 'DRAFT' ? '배차' : '변경'}</Button>
    </div>
  );
}

function GroupModal({ group, zones, busy, onClose, onSave }) {
  const [groupNm, setGroupNm] = useState(group?.groupNm ?? '');
  const [zoneId, setZoneId] = useState('');
  const name = groupNm.trim();
  const submit = (e) => { e.preventDefault(); if (name && !busy) onSave({ groupNm: name, zoneId }); };
  return (
    <Modal open title={group ? '묶음 이름 변경' : '새 묶음'} onClose={onClose}
      footer={<><Button variant="secondary" onClick={onClose}>취소</Button><Button type="submit" form="dlv-group-form" disabled={!name || busy || name === group?.groupNm}>{busy ? '저장 중…' : '저장'}</Button></>}>
      <form id="dlv-group-form" className={styles.form} onSubmit={submit}>
        <label className={styles.field}>
          <span>묶음 이름</span>
          <input className={styles.input} value={groupNm} maxLength={30} placeholder="예: 강남 오후" onChange={(e) => setGroupNm(e.target.value)} />
        </label>
        {!group && zones.length > 0 && (
          <label className={styles.field}>
            <span>권역 (선택)</span>
            <select className={styles.input} value={zoneId} onChange={(e) => setZoneId(e.target.value)}>
              <option value="">정하지 않음</option>
              {zones.map((z) => <option key={z.zoneId} value={z.zoneId}>{z.zoneNm}</option>)}
            </select>
            <span className={styles.caption}>권역을 정하면 같은 권역 요청에 이 묶음을 추천합니다.</span>
          </label>
        )}
      </form>
    </Modal>
  );
}
