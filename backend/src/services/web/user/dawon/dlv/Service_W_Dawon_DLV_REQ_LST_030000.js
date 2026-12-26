// Service_W_Dawon_DLV_REQ_LST_030000 — 배송 요청 통합 목록 (WEB 일반 사용자, 2026-12-26, D-40)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_REQ_LST_030000 (배송 요청 통합 목록).md §3
// 자기 Query 파일만 호출합니다. 접수는 한 트랜잭션에서 건별로 확인하고, 이미 바뀐 건은 건너뛴 뒤 결과를 돌려줍니다.
// 업체 실시간 채널이 없어 화면이 30초마다 다시 조회합니다. 취소는 이 화면에 없습니다(상세 화면 030200 개발 때).
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { AppError, CODE } from '../../../../../common/response.js';
import { emitToRoom, emitToUser } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/user/dawon/dlv/Query_W_Dawon_DLV_REQ_LST_030000.js';

const REQUEST_PGM_ID = 'W_Dawon_DLV_REQ_REG_030100';
const NOTICE_SLIPS = 20; // 알림 한 건에 적는 전표 수

const todayKst = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
const slipDispNo = (dlvDt, slipNo) => `${String(dlvDt).slice(5, 7)}${String(dlvDt).slice(8, 10)}-${slipNo}`;

/** 목록·상세 공통 행 모양 */
function toReq({ itemsTxt, productsTxt, slipNo, lateYn, ...r }) {
  return {
    ...r,
    slipDispNo: slipDispNo(r.dlvDt, slipNo),
    lateYn: Number(lateYn) ? 'Y' : 'N',
    items: String(itemsTxt ?? '').split(',').filter(Boolean).map((s) => {
      const [bagSizeCd, qty] = s.split(':');
      return { bagSizeCd, qty: Number(qty) };
    }),
    products: String(productsTxt ?? '').split(',').filter(Boolean),
  };
}

/** 3.4 GET /companies — 내가 사장·관리자인 업체 */
export async function getCompanies({ auth }) {
  return { list: await query(Q.Query_W_Dawon_DLV_REQ_LST_030000_000015, [auth.userId]) };
}

/** 3.1 GET / — 요청 목록 (새 전표부터). dlvDt 를 비우면 오늘 */
export async function getList({ company, dlvDt, viewCd, partnerId, dlvStsCd, dlvTypeCd, slipNo, page, size }) {
  const day = dlvDt ?? todayKst();
  const retailId = viewCd === 'RETAIL' ? partnerId : null;
  const wholesaleId = viewCd === 'WHOLESALE' ? partnerId : null;
  const where = [company.companyId, day, retailId, retailId, wholesaleId, wholesaleId, dlvStsCd, dlvStsCd, dlvTypeCd, dlvTypeCd, slipNo, slipNo];
  const [rows, [cnt]] = await Promise.all([
    query(Q.Query_W_Dawon_DLV_REQ_LST_030000_000001, [...where, size, (page - 1) * size]),
    query(Q.Query_W_Dawon_DLV_REQ_LST_030000_000002, where),
  ]);
  return { dlvDt: day, list: rows.map(toReq), totalCnt: Number(cnt.totalCnt) };
}

/** 3.2 GET /summary — 현황 요약 + 거래처별 집계(소매점·도매점 보기) + 지난 날짜 미접수 */
export async function getSummary({ company, dlvDt, viewCd }) {
  const day = dlvDt ?? todayKst();
  const byPartner = { RETAIL: Q.Query_W_Dawon_DLV_REQ_LST_030000_000004, WHOLESALE: Q.Query_W_Dawon_DLV_REQ_LST_030000_000005 }[viewCd];
  const [[s], partners, past] = await Promise.all([
    query(Q.Query_W_Dawon_DLV_REQ_LST_030000_000009, [company.companyId, day]),
    byPartner ? query(byPartner, [company.companyId, day]) : [],
    query(Q.Query_W_Dawon_DLV_REQ_LST_030000_000014, [company.companyId, todayKst()]),
  ]);
  const n = Object.fromEntries(Object.entries(s).map(([k, v]) => [k, Number(v)]));
  return {
    dlvDt: day,
    today: todayKst(),
    stats: {
      reqCnt: n.reqCnt, cancelCnt: n.cancelCnt, requestedCnt: n.requestedCnt, unassignedCnt: n.unassignedCnt,
      pickup: { L: n.pickL, M: n.pickM, S: n.pickS },
      delivered: { L: n.doneL, M: n.doneM, S: n.doneS },
    },
    partners: partners.map((p) => ({
      ...p, reqCnt: Number(p.reqCnt), requestedCnt: Number(p.requestedCnt), unassignedCnt: Number(p.unassignedCnt), bagQty: Number(p.bagQty),
    })),
    past: past.map((p) => ({ dlvDt: p.dlvDt, cnt: Number(p.cnt) })),
  };
}

/** 3.5 GET /detail — 요청 상세·상태 이력 */
export async function getDetail({ auth, company, dlvReqId }) {
  const [row] = await query(Q.Query_W_Dawon_DLV_REQ_LST_030000_000012, [auth.userId, dlvReqId, company.companyId]);
  if (!row) throw new AppError(CODE.NOT_FOUND, '배송 요청을 찾을 수 없습니다.');
  // 취소는 배송일자가 오늘 이후이고 끝나지 않은 요청만 (D-34)
  const cancelableYn = row.dlvDt >= todayKst() && !['CANCELED', 'DELIVERED'].includes(row.dlvStsCd) ? 'Y' : 'N';
  return { req: { ...toReq(row), cancelableYn }, logs: await query(Q.Query_W_Dawon_DLV_REQ_LST_030000_000013, [dlvReqId, company.companyId]) };
}

/** 3.3 PUT /accept — 선택 접수. 결과 OK / CONFLICT(다른 사람이 먼저 바꿈) / INVALID_STATUS(접수할 수 없는 상태) / NOT_FOUND */
export async function accept({ auth, company, items }) {
  const saved = await withTransactionRetry(async (tx) => {
    const results = [];
    const accepted = [];
    // 여러 관리자가 동시에 접수해도 서로 엇갈려 기다리지 않게 같은 순서로 잠급니다
    for (const { dlvReqId, versionNo } of [...items].sort((a, b) => a.dlvReqId.localeCompare(b.dlvReqId))) {
      const [row] = await tx.query(Q.Query_W_Dawon_DLV_REQ_LST_030000_000006, [dlvReqId, company.companyId]);
      if (!row) { results.push({ dlvReqId, resultCd: 'NOT_FOUND' }); continue; }
      const now = { dlvReqId, dlvStsCd: row.dlvStsCd, versionNo: row.versionNo };
      if (row.dlvStsCd !== 'REQUESTED') { results.push({ ...now, resultCd: 'INVALID_STATUS' }); continue; }
      if (row.versionNo !== versionNo) { results.push({ ...now, resultCd: 'CONFLICT' }); continue; }
      await tx.query(Q.Query_W_Dawon_DLV_REQ_LST_030000_000007, [auth.userId, dlvReqId, company.companyId, versionNo]);
      const logId = await nextId(tx, 'TB_DLV_STATUS_LOG');
      await tx.query(Q.Query_W_Dawon_DLV_REQ_LST_030000_000008, [logId, company.companyId, dlvReqId, auth.userId, auth.userId]);
      results.push({ dlvReqId, resultCd: 'OK', dlvStsCd: 'ACCEPTED', versionNo: versionNo + 1 });
      accepted.push(row);
    }

    // 알림은 요청자마다 하나로 묶습니다. 본인이 올린 요청은 알리지 않습니다
    const byUser = new Map();
    for (const r of accepted) {
      if (r.reqUserId && r.reqUserId !== auth.userId) byUser.set(r.reqUserId, [...(byUser.get(r.reqUserId) ?? []), r]);
    }
    const notices = [];
    for (const [userId, rows] of byUser) {
      const slips = rows.map((r) => slipDispNo(r.dlvDt, r.slipNo));
      const noticeTitle = rows.length === 1 ? `배송 요청 ${slips[0]} 접수` : `배송 요청 ${rows.length}건 접수`;
      const noticeCn = `접수된 전표: ${slips.slice(0, NOTICE_SLIPS).join(', ')}${slips.length > NOTICE_SLIPS ? ` 외 ${slips.length - NOTICE_SLIPS}건` : ''}`;
      const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
      await tx.query(Q.Query_W_Dawon_DLV_REQ_LST_030000_000010, [noticeId, userId, noticeTitle, noticeCn, REQUEST_PGM_ID, rows[0].dlvReqId, auth.userId, auth.userId]);
      notices.push({ userId, noticeId, noticeTitle });
    }
    return { results, accepted, notices };
  });

  for (const n of saved.notices) emitToUser(n.userId, 'notice:new', { noticeId: n.noticeId, noticeTitle: n.noticeTitle });
  // 대화방에서 올린 요청은 그 방의 배송 탭도 새로 고치게 합니다
  for (const r of saved.accepted) if (r.roomId) emitToRoom(r.roomId, 'dlv:changed', { roomId: r.roomId, reasonCd: 'ACCEPTED', dlvReqId: r.dlvReqId, slipDispNo: slipDispNo(r.dlvDt, r.slipNo) });
  return { results: saved.results, okCnt: saved.accepted.length };
}
