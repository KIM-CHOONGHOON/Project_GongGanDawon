// Service_W_Dawon_DLV_REQ_DTL_030200 — 배송 요청 상세·취소 (WEB 일반 사용자, 2026-12-26, D-43)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_REQ_DTL_030200 (배송 요청 상세·취소).md §3
// 자기 Query 파일만 호출합니다. 볼 수 있는 사람: 업체 사장·관리자, 출발·도착 거래처의 소속(또는 확인된 사업자 회원), 배정 기사(조회만)
// - 취소는 배송일자가 오늘 이후인 요청만(D-34). 거래처는 수거 전까지, 사장·관리자는 배송 완료 전까지(수거 뒤에는 회수 메모 필수)
// - 거래처의 전화·주소는 업체 사람(사장·관리자·기사)에게만 내려 줍니다
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { AppError, CODE } from '../../../../../common/response.js';
import { notifyDelivery } from '../../../../../common/dlv/dlvNotifier.js';
import { resolveStoredFile } from '../../../../../common/storage.js';
import { emitToRoom, emitToUser } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/user/dawon/dlv/Query_W_Dawon_DLV_REQ_DTL_030200.js';

const TYPE_NM = { DELIVERY: '배송', PURCHASE: '매입', RETURN: '반품' };
const RETURN_MONTHS = 3; // 배송 완료 뒤 반품할 수 있는 기간 (D-34)
const nowKst = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 19).replace('T', ' ');
const todayKst = () => nowKst().slice(0, 10);
const slipNoOf = (dlvDt, slipNo) => `${String(dlvDt).slice(5, 7)}${String(dlvDt).slice(8, 10)}-${slipNo}`;
const slipOf = (r) => slipNoOf(r.dlvDt, r.slipNo);
function monthsAgo(n) {
  const d = new Date(`${todayKst()}T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() - n);
  return d.toISOString().slice(0, 10);
}

/** 안의 요청을 보고 묶음 상태를 맞춤 — 모두 끝났으면 마감(CLOSED), 비면 편성 중(DRAFT), 아니면 배차(DISPATCHED) */
async function settleGroup(tx, { me, companyId, dlvGroupId }) {
  const [g] = await tx.query(Q.Query_W_Dawon_DLV_REQ_DTL_030200_000016, [dlvGroupId, companyId]);
  if (!g || g.groupStsCd === 'DRAFT') return;
  const live = await tx.query(Q.Query_W_Dawon_DLV_REQ_DTL_030200_000017, [dlvGroupId, companyId]);
  const sts = !live.length ? 'DRAFT' : live.every((r) => r.dlvStsCd === 'DELIVERED') ? 'CLOSED' : 'DISPATCHED';
  await tx.query(Q.Query_W_Dawon_DLV_REQ_DTL_030200_000018, [sts, live.length ? g.driverUserId : null, me, dlvGroupId, companyId]);
}

/** 거래처 방 메시지 저장 — [{ roomId, text }] → [{ roomId, msgId, text }] */
async function postToRooms(tx, me, messages) {
  const posted = [];
  for (const { roomId, text } of messages) {
    const msgId = await nextId(tx, 'TB_CHAT_MSG');
    await tx.query(Q.Query_W_Dawon_DLV_REQ_DTL_030200_000011, [msgId, roomId, me, text, me, me]);
    await tx.query(Q.Query_W_Dawon_DLV_REQ_DTL_030200_000012, [msgId, me, roomId]);
    posted.push({ roomId, msgId, text });
  }
  return posted;
}

/** 커밋 뒤: 알림·거래처 방 새 메시지·배송 탭 갱신. 저장은 끝났으므로 발신이 실패해도 결과는 그대로 돌려줍니다 */
async function announce(me, { notices, posted, rows, reasonCd }) {
  try {
    for (const n of notices) emitToUser(n.userId, 'notice:new', { noticeId: n.noticeId, noticeTitle: n.noticeTitle });
    for (const r of rows) {
      for (const roomId of new Set([r.roomId, r.fromRoomId, r.toRoomId].filter(Boolean))) emitToRoom(roomId, 'dlv:changed', { roomId, reasonCd, dlvReqId: r.dlvReqId, slipDispNo: slipOf(r) });
    }
    for (const { roomId, msgId, text } of posted) {
      const [who] = await query(Q.Query_W_Dawon_DLV_REQ_DTL_030200_000020, [roomId, me]);
      const regDt = nowKst();
      emitToRoom(roomId, 'message:new', { msgId, roomId, sendUserId: me, sendDispNm: who?.dispNm ?? '', msgTypeCd: 'DLV', msgCn: text, regDt });
      for (const m of await query(Q.Query_W_Dawon_DLV_REQ_DTL_030200_000019, [roomId])) emitToUser(m.userId, 'room:updated', { roomId, lastMsgCn: '[배송]', lastMsgDt: regDt, unreadCnt: Number(m.unreadCnt) });
    }
  } catch (err) {
    console.error('[W_Dawon_DLV_REQ_DTL_030200] 알림 발신 실패', err?.message);
  }
}

/** 이 요청에서의 내 자격 — MANAGER / PARTNER / DRIVER. 없으면 요청이 있는지도 알려 주지 않습니다 */
async function viewerOf(run, auth, companyId, r) {
  const [c] = await run(Q.Query_W_Dawon_DLV_REQ_DTL_030200_000015, [auth.userId, companyId]);
  const mine = c && r ? await run(Q.Query_W_Dawon_DLV_REQ_DTL_030200_000005, [auth.userId, auth.userId, companyId, r.fromPartnerId, r.toPartnerId]) : [];
  const roleCd = ['OWNER', 'MANAGER'].includes(c?.companyRoleCd) ? 'MANAGER' : mine.length ? 'PARTNER' : c?.companyRoleCd === 'DRIVER' && r?.driverUserId === auth.userId ? 'DRIVER' : null;
  if (!r || !roleCd) throw new AppError(CODE.NOT_FOUND, '배송 요청을 찾을 수 없습니다.');
  return { roleCd, companyStsCd: c.companyStsCd, autoAcceptYn: c.autoAcceptYn, sellerYn: mine.some((p) => p.partnerId === r.fromPartnerId) ? 'Y' : 'N' };
}

/** 취소할 수 없는 이유 — 없으면 null */
function cancelBlock(r, { roleCd, companyStsCd }) {
  if (r.dlvStsCd === 'CANCELED') return ['CANCELED', '이미 취소된 요청입니다.'];
  if (r.dlvStsCd === 'DELIVERED') return ['DELIVERED', '배송 완료된 요청은 취소할 수 없습니다. 반품으로 요청해 주세요.'];
  if (roleCd === 'DRIVER') return ['DRIVER', '기사는 취소할 수 없습니다. 업체 관리자에게 알려 주세요.'];
  if (companyStsCd !== 'ACTIVE') return ['COMPANY_NOT_ACTIVE', '운영 중인 배송업체가 아닙니다.'];
  if (r.dlvDt < todayKst()) return ['PAST_DATE', '지난 날짜 요청은 취소할 수 없습니다.'];
  if (roleCd === 'PARTNER' && r.dlvStsCd === 'PICKED_UP') return ['PICKED_UP', '이미 수거한 요청은 배송업체만 취소할 수 있습니다.'];
  return null;
}

/** 판매점 확인을 할 수 있는지 (D-45) — 매입의 출발 거래처(판매점) 또는 업체 사장·관리자(대신 확인), 배송일자 오늘 이후만 */
const canConfirm = (r, v) => r.dlvStsCd === 'WAIT_SELLER' && v.companyStsCd === 'ACTIVE' && r.dlvDt >= todayKst() && (v.roleCd === 'MANAGER' || v.sellerYn === 'Y');

/** 3.1 GET / — 요청 상세 */
export async function getDetail({ auth, companyId, dlvReqId }) {
  const [r] = await query(Q.Query_W_Dawon_DLV_REQ_DTL_030200_000001, [dlvReqId, companyId]);
  const viewer = await viewerOf(query, auth, companyId, r);
  const logs = await query(Q.Query_W_Dawon_DLV_REQ_DTL_030200_000003, [dlvReqId, companyId]);
  const files = await query(Q.Query_W_Dawon_DLV_REQ_DTL_030200_000004, [dlvReqId, companyId]);
  const inCompany = viewer.roleCd !== 'PARTNER';
  const partner = (k) => ({
    partnerId: r[`${k}PartnerId`], partnerNm: r[`${k}PartnerNm`],
    ...(inCompany ? { addr: r[`${k}Addr`], addrDtl: r[`${k}AddrDtl`], telNo: r[`${k}TelNo`] } : {}),
  });
  const block = cancelBlock(r, viewer);
  return {
    req: {
      dlvReqId: r.dlvReqId, slipDispNo: slipOf(r), dlvDt: r.dlvDt, dlvTypeCd: r.dlvTypeCd, dlvStsCd: r.dlvStsCd, reqSideCd: r.reqSideCd,
      reqMemo: r.reqMemo, cancelReason: r.cancelReason, versionNo: r.versionNo, regDt: r.regDt, reqUserDispNm: r.reqUserDispNm,
      driverUserNm: r.driverUserNm, vehicleNo: inCompany ? r.vehicleNo : null, groupNm: inCompany ? r.groupNm : null,
      orgSlipDispNo: r.orgSlipNo ? slipNoOf(r.orgDlvDt, r.orgSlipNo) : null,
      from: partner('from'),
      to: partner('to'),
      items: String(r.itemsTxt ?? '').split(',').filter(Boolean).map((s) => ({ bagSizeCd: s.split(':')[0], qty: Number(s.split(':')[1]) })),
      products: String(r.productsTxt ?? '').split(',').filter(Boolean),
    },
    logs,
    files,
    roleCd: viewer.roleCd,
    canCancelYn: block ? 'N' : 'Y',
    canConfirmYn: canConfirm(r, viewer) ? 'Y' : 'N',
    sellerYn: viewer.sellerYn,
    cancelBlockCd: block?.[0] ?? null,
    cancelBlockNm: block?.[1] ?? null,
    canReturnYn: viewer.roleCd !== 'DRIVER' && viewer.companyStsCd === 'ACTIVE' && r.dlvTypeCd !== 'RETURN' && r.dlvStsCd === 'DELIVERED' && r.dlvDt >= monthsAgo(RETURN_MONTHS) ? 'Y' : 'N',
  };
}

/** 3.2 PUT /cancel — 요청 취소 */
export async function cancel({ auth, companyId, dlvReqId, versionNo, cancelReason, recoverMemo }) {
  const me = auth.userId;
  const saved = await withTransactionRetry(async (tx) => {
    const [r] = await tx.query(Q.Query_W_Dawon_DLV_REQ_DTL_030200_000006, [dlvReqId, companyId]);
    const viewer = await viewerOf(tx.query, auth, companyId, r);
    const block = cancelBlock(r, viewer);
    if (block) throw new AppError(r.dlvStsCd === 'CANCELED' ? CODE.CONFLICT : CODE.FORBIDDEN, block[1], { detailCd: block[0] });
    if (r.versionNo !== versionNo) throw new AppError(CODE.CONFLICT, '그사이 요청이 바뀌었습니다. 최신 내용을 확인해 주세요.', { detailCd: 'VERSION' });
    if (r.dlvStsCd === 'PICKED_UP' && !recoverMemo) throw new AppError(CODE.BAD_REQUEST, '이미 수거한 요청은 회수 메모를 2자 이상 입력해 주세요.', { detailCd: 'RECOVER_MEMO' });

    await tx.query(Q.Query_W_Dawon_DLV_REQ_DTL_030200_000007, [cancelReason, me, dlvReqId, companyId]);
    const logId = await nextId(tx, 'TB_DLV_STATUS_LOG');
    await tx.query(Q.Query_W_Dawon_DLV_REQ_DTL_030200_000008, [logId, companyId, dlvReqId, r.dlvStsCd, r.dlvGroupId, r.driverUserId, recoverMemo ? `회수 메모: ${recoverMemo}` : null, me, me]);
    if (r.dlvGroupId) await settleGroup(tx, { me, companyId, dlvGroupId: r.dlvGroupId });

    const typeNm = TYPE_NM[r.dlvTypeCd];
    const notices = [];
    for (const userId of new Set([r.driverUserId, r.reqUserId].filter((id) => id && id !== me))) {
      const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
      const noticeTitle = `${typeNm} 요청 ${slipOf(r)} 취소`;
      await tx.query(Q.Query_W_Dawon_DLV_REQ_DTL_030200_000009, [noticeId, userId, noticeTitle, `취소 사유: ${cancelReason}`, dlvReqId, me, me]);
      notices.push({ userId, noticeId, noticeTitle });
    }
    const text = `[${typeNm} 취소] ${slipOf(r)} ${r.fromPartnerNm} → ${r.toPartnerNm} · 사유: ${cancelReason}`;
    const posted = await postToRooms(tx, me, [...new Set([r.fromRoomId, r.toRoomId].filter(Boolean))].sort().map((roomId) => ({ roomId, text })));
    return { rows: [r], notices, posted, reasonCd: 'CANCELED' };
  });
  await announce(me, saved);
  const [r] = saved.rows;
  // 배차 뒤 취소는 맡은 직원에게 바로 알립니다 (D-49, 기다리지 않음)
  if (r.driverUserId && r.driverUserId !== me) notifyDelivery({ companyId, userId: r.driverUserId, dlvGroupId: null, title: `배송 ${slipOf(r)} 취소`, body: '맡은 배송 한 건이 취소되었습니다.', by: me });
  return { dlvReqId, slipDispNo: slipOf(r), dlvStsCd: 'CANCELED' };
}

/** 3.5 PUT /confirm — 매입 요청 판매점 확인 (D-45). 거절은 취소(/cancel)로 합니다 */
export async function confirmPurchase({ auth, companyId, dlvReqId, versionNo }) {
  const me = auth.userId;
  const saved = await withTransactionRetry(async (tx) => {
    const [r] = await tx.query(Q.Query_W_Dawon_DLV_REQ_DTL_030200_000006, [dlvReqId, companyId]);
    const viewer = await viewerOf(tx.query, auth, companyId, r);
    if (r.dlvStsCd !== 'WAIT_SELLER') throw new AppError(CODE.CONFLICT, '이미 확인했거나 취소된 요청입니다.', { detailCd: 'DONE' });
    if (!canConfirm(r, viewer)) throw new AppError(CODE.FORBIDDEN, '판매점이나 배송업체 사장·관리자만 오늘 이후의 매입 요청을 확인할 수 있습니다.', { detailCd: 'NOT_SELLER' });
    if (r.versionNo !== versionNo) throw new AppError(CODE.CONFLICT, '그사이 요청이 바뀌었습니다. 최신 내용을 확인해 주세요.', { detailCd: 'VERSION' });
    const stsCd = viewer.autoAcceptYn === 'Y' ? 'ACCEPTED' : 'REQUESTED';
    await tx.query(Q.Query_W_Dawon_DLV_REQ_DTL_030200_000021, [stsCd, stsCd, me, dlvReqId, companyId]);
    const logId = await nextId(tx, 'TB_DLV_STATUS_LOG');
    await tx.query(Q.Query_W_Dawon_DLV_REQ_DTL_030200_000022, [logId, companyId, dlvReqId, stsCd, viewer.sellerYn === 'Y' ? '판매점 확인' : '판매점 확인 (배송업체가 대신)', me, me]);
    const notices = [];
    if (r.reqUserId && r.reqUserId !== me) {
      const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
      const noticeTitle = `매입 요청 ${slipOf(r)} 판매점 확인 완료`;
      await tx.query(Q.Query_W_Dawon_DLV_REQ_DTL_030200_000009, [noticeId, r.reqUserId, noticeTitle, `${r.fromPartnerNm} → ${r.toPartnerNm}`, dlvReqId, me, me]);
      notices.push({ userId: r.reqUserId, noticeId, noticeTitle });
    }
    const text = `[매입 확인] ${slipOf(r)} ${r.fromPartnerNm} → ${r.toPartnerNm} · 판매점 확인 완료`;
    const posted = await postToRooms(tx, me, [...new Set([r.fromRoomId, r.toRoomId].filter(Boolean))].sort().map((roomId) => ({ roomId, text })));
    return { rows: [r], notices, posted, reasonCd: stsCd };
  });
  await announce(me, saved);
  return { dlvReqId, slipDispNo: slipOf(saved.rows[0]), dlvStsCd: saved.reasonCd };
}

/** 3.6 GET /file — 증빙 사진 한 장 (요청을 볼 수 있는 사람만, 보관 기간 안에만) — D-47 */
export async function getFile({ auth, companyId, dlvReqId, dlvFileId }) {
  const [r] = await query(Q.Query_W_Dawon_DLV_REQ_DTL_030200_000001, [dlvReqId, companyId]);
  await viewerOf(query, auth, companyId, r);
  const [file] = await query(Q.Query_W_Dawon_DLV_REQ_DTL_030200_000023, [dlvFileId, dlvReqId, companyId]);
  if (file?.usableYn === 'N') throw new AppError(CODE.NOT_FOUND, '보관 기간이 지난 사진입니다.', { detailCd: 'FILE_EXPIRED' });
  const stored = file ? await resolveStoredFile(file.savePath, file.saveFileNm) : null;
  if (!stored) throw new AppError(CODE.NOT_FOUND, '사진을 찾을 수 없습니다.');
  return stored;
}
