// Service_W_Dawon_DLV_WRK_REG_060100 — 수거·배송 확인 등록 (WEB 일반 사용자, 2026-12-26, D-42)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_WRK_REG_060100 (수거·배송 확인 등록).md §3
// 자기 Query 파일만 호출합니다. 배송을 맡은 본인(기사, 배송 담당인 사장·관리자)의 요청만 수거(배차 → 수거)·배송 완료(수거 → 완료)로 바꿉니다.
// - 여러 건을 한 트랜잭션에서 건별로 판정하고, 이미 바뀐 건은 건너뛴 뒤 결과를 돌려줍니다
// - 확인하고 5분 안에는 본인이 되돌릴 수 있습니다(이력은 남김)
// - 요청자 알림과 출발·도착 거래처 방 메시지는 한 번 확인할 때마다 하나로 묶습니다
// - 증빙 사진(최대 5장)은 배송일자 폴더에 한 번만 저장하고 함께 확인한 요청들이 같은 파일을 가리킵니다. 저장이 되돌려지면 파일도 지웁니다(D-47)
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { AppError, CODE } from '../../../../../common/response.js';
import { emitToRoom, emitToUser } from '../../../../../socket/socketServer.js';
import { discardPhotos, preparePhotos, savePhotos } from '../../../../../common/dlv/photo.js';
import * as Q from '../../../../../queries/web/user/dawon/dlv/Query_W_Dawon_DLV_WRK_REG_060100.js';

const ACTION = {
  PICKUP: { from: 'ASSIGNED', to: 'PICKED_UP', nm: '수거', fileTypeCd: 'PICKUP_PROOF' },
  DELIVER: { from: 'PICKED_UP', to: 'DELIVERED', nm: '배송 완료', fileTypeCd: 'DELIVERY_PROOF' },
};
const nowKst = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 19).replace('T', ' ');
const slipOf = (r) => `${String(r.dlvDt).slice(5, 7)}${String(r.dlvDt).slice(8, 10)}-${r.slipNo}`;
const slipsText = (rows) => `${rows.slice(0, 20).map(slipOf).join(', ')}${rows.length > 20 ? ` 외 ${rows.length - 20}건` : ''}`;

/** 안의 요청을 보고 묶음 상태를 맞춤 — 모두 끝났으면 마감(CLOSED), 비면 편성 중(DRAFT), 아니면 배차(DISPATCHED) */
async function settleGroup(tx, { me, companyId, dlvGroupId }) {
  const [g] = await tx.query(Q.Query_W_Dawon_DLV_WRK_REG_060100_000014, [dlvGroupId, companyId]);
  if (!g || g.groupStsCd === 'DRAFT') return;
  const live = await tx.query(Q.Query_W_Dawon_DLV_WRK_REG_060100_000008, [dlvGroupId, companyId]);
  const sts = !live.length ? 'DRAFT' : live.every((r) => r.dlvStsCd === 'DELIVERED') ? 'CLOSED' : 'DISPATCHED';
  await tx.query(Q.Query_W_Dawon_DLV_WRK_REG_060100_000009, [sts, live.length ? g.driverUserId : null, me, dlvGroupId, companyId]);
}

/** 거래처 방 메시지 저장 — [{ roomId, text }] → [{ roomId, msgId, text }] */
async function postToRooms(tx, me, messages) {
  const posted = [];
  for (const { roomId, text } of messages) {
    const msgId = await nextId(tx, 'TB_CHAT_MSG');
    await tx.query(Q.Query_W_Dawon_DLV_WRK_REG_060100_000012, [msgId, roomId, me, text, me, me]);
    await tx.query(Q.Query_W_Dawon_DLV_WRK_REG_060100_000013, [msgId, me, roomId]);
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
      const [who] = await query(Q.Query_W_Dawon_DLV_WRK_REG_060100_000016, [roomId, me]);
      const regDt = nowKst();
      emitToRoom(roomId, 'message:new', { msgId, roomId, sendUserId: me, sendDispNm: who?.dispNm ?? '', msgTypeCd: 'DLV', msgCn: text, regDt });
      for (const m of await query(Q.Query_W_Dawon_DLV_WRK_REG_060100_000015, [roomId])) emitToUser(m.userId, 'room:updated', { roomId, lastMsgCn: '[배송]', lastMsgDt: regDt, unreadCnt: Number(m.unreadCnt) });
    }
  } catch (err) {
    console.error('[W_Dawon_DLV_WRK_REG_060100] 알림 발신 실패', err?.message);
  }
}

/** 요청자 알림 — 요청자마다 하나, 본인 제외 */
async function notifyRequesters(tx, me, rows, titleOf) {
  const byUser = new Map();
  for (const r of rows) if (r.reqUserId && r.reqUserId !== me) byUser.set(r.reqUserId, [...(byUser.get(r.reqUserId) ?? []), r]);
  const notices = [];
  for (const [userId, list] of byUser) {
    const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
    const noticeTitle = titleOf(list);
    await tx.query(Q.Query_W_Dawon_DLV_WRK_REG_060100_000010, [noticeId, userId, noticeTitle, `전표: ${slipsText(list)}`, list[0].dlvReqId, me, me]);
    notices.push({ userId, noticeId, noticeTitle });
  }
  return notices;
}
/** 방마다 관련 전표를 모아 한 메시지로 */
function roomMessages(rows, textOf) {
  const byRoom = new Map();
  for (const r of rows) for (const roomId of new Set([r.fromRoomId, r.toRoomId].filter(Boolean))) byRoom.set(roomId, [...(byRoom.get(roomId) ?? []), r]);
  return [...byRoom.keys()].sort().map((roomId) => ({ roomId, text: textOf(byRoom.get(roomId)) }));
}

/** 3.2 POST /confirm — 수거·배송 확인 */
export async function confirm({ auth, company, actionCd, items, memo, files = [] }) {
  const me = auth.userId;
  const { companyId } = company;
  const act = ACTION[actionCd];
  const photos = await preparePhotos(files);
  const written = []; // 이번에 디스크에 쓴 파일 — 되돌리거나 다시 실행하면 지웁니다
  const saved = await withTransactionRetry(async (tx) => {
    await discardPhotos(written.splice(0));
    const results = [];
    const rows = [];
    for (const { dlvReqId, versionNo } of [...items].sort((a, b) => a.dlvReqId.localeCompare(b.dlvReqId))) {
      const [r] = await tx.query(Q.Query_W_Dawon_DLV_WRK_REG_060100_000002, [dlvReqId, companyId, me]);
      if (!r) { results.push({ dlvReqId, resultCd: 'NOT_FOUND' }); continue; }
      const now = { dlvReqId, slipDispNo: slipOf(r), dlvStsCd: r.dlvStsCd };
      if (r.dlvStsCd !== act.from) { results.push({ ...now, resultCd: 'INVALID_STATUS' }); continue; }
      if (r.versionNo !== versionNo) { results.push({ ...now, resultCd: 'CONFLICT' }); continue; }
      await tx.query(Q.Query_W_Dawon_DLV_WRK_REG_060100_000003, [act.to, act.to, act.to, me, dlvReqId, companyId]);
      const dlvStsLogId = await nextId(tx, 'TB_DLV_STATUS_LOG');
      await tx.query(Q.Query_W_Dawon_DLV_WRK_REG_060100_000004, [dlvStsLogId, companyId, dlvReqId, act.from, act.to, r.dlvGroupId, me, memo, me, me]);
      results.push({ ...now, resultCd: 'OK', dlvStsCd: act.to, dlvStsLogId });
      rows.push({ ...r, dlvStsLogId });
    }
    if (photos.length && rows.length) {
      const [{ fileRetentionDays }] = await tx.query(Q.Query_W_Dawon_DLV_WRK_REG_060100_000001, [companyId]);
      for (const dlvDt of new Set(rows.map((r) => r.dlvDt))) {
        const stored = await savePhotos({ companyId, dlvDt, photos });
        written.push(...stored);
        for (const r of rows.filter((x) => x.dlvDt === dlvDt)) {
          for (const s of stored) {
            const fileId = await nextId(tx, 'TB_DLV_FILE');
            await tx.query(Q.Query_W_Dawon_DLV_WRK_REG_060100_000005, [fileId, companyId, r.dlvReqId, r.dlvStsLogId, act.fileTypeCd, s.orgFileNm, s.savePath, s.saveFileNm, s.size, fileRetentionDays, me, me]);
          }
        }
      }
    }
    for (const dlvGroupId of [...new Set(rows.map((r) => r.dlvGroupId).filter(Boolean))].sort()) await settleGroup(tx, { me, companyId, dlvGroupId });
    const notices = await notifyRequesters(tx, me, rows, (l) => (l.length === 1 ? `배송 요청 ${slipOf(l[0])} ${act.nm}` : `배송 요청 ${l.length}건 ${act.nm}`));
    const posted = await postToRooms(tx, me, roomMessages(rows, (l) => `[${act.nm}] ${l.map((r) => `${slipOf(r)} ${r.fromPartnerNm} → ${r.toPartnerNm}`).slice(0, 20).join(', ')}${l.length > 20 ? ` 외 ${l.length - 20}건` : ''}`));
    return { results, rows, notices, posted, reasonCd: act.to };
  }).catch(async (err) => { await discardPhotos(written); throw err; });
  await announce(me, saved);
  return { results: saved.results, okCnt: saved.rows.length, photoCnt: saved.rows.length ? photos.length : 0 };
}

/** 3.3 PUT /undo — 확인 되돌리기 (본인, 5분 이내, 마지막 처리만) */
export async function undo({ auth, company, dlvStsLogId }) {
  const me = auth.userId;
  const { companyId } = company;
  const saved = await withTransactionRetry(async (tx) => {
    const [log] = await tx.query(Q.Query_W_Dawon_DLV_WRK_REG_060100_000006, [dlvStsLogId, companyId, me]);
    const act = Object.values(ACTION).find((a) => a.from === log?.beforeStsCd && a.to === log?.afterStsCd);
    if (!act) throw new AppError(CODE.NOT_FOUND, '되돌릴 처리를 찾을 수 없습니다.');
    if (!Number(log.inTimeYn)) throw new AppError(CODE.FORBIDDEN, '확인하고 5분이 지나 되돌릴 수 없습니다. 업체 관리자에게 문의해 주세요.', { detailCd: 'UNDO_EXPIRED' });
    const [r] = await tx.query(Q.Query_W_Dawon_DLV_WRK_REG_060100_000002, [log.dlvReqId, companyId, me]);
    if (!r || !Number(log.lastYn) || r.dlvStsCd !== act.to) throw new AppError(CODE.CONFLICT, '그사이 상태가 바뀌어 되돌릴 수 없습니다.', { detailCd: 'CHANGED' });
    await tx.query(Q.Query_W_Dawon_DLV_WRK_REG_060100_000007, [act.from, act.from, me, r.dlvReqId, companyId]);
    await tx.query(Q.Query_W_Dawon_DLV_WRK_REG_060100_000017, [me, dlvStsLogId, companyId]);
    const logId = await nextId(tx, 'TB_DLV_STATUS_LOG');
    await tx.query(Q.Query_W_Dawon_DLV_WRK_REG_060100_000004, [logId, companyId, r.dlvReqId, act.to, act.from, r.dlvGroupId, me, `${act.nm} 확인 되돌림`, me, me]);
    if (r.dlvGroupId) await settleGroup(tx, { me, companyId, dlvGroupId: r.dlvGroupId });
    const notices = await notifyRequesters(tx, me, [r], () => `배송 요청 ${slipOf(r)} ${act.nm} 확인 취소`);
    const posted = await postToRooms(tx, me, roomMessages([r], () => `[${act.nm} 확인 취소] ${slipOf(r)} ${r.fromPartnerNm} → ${r.toPartnerNm}`));
    return { rows: [r], notices, posted, reasonCd: act.from };
  });
  await announce(me, saved);
  return { dlvReqId: saved.rows[0].dlvReqId, slipDispNo: slipOf(saved.rows[0]), dlvStsCd: saved.reasonCd };
}
