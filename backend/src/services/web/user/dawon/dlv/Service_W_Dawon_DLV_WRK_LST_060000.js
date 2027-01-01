// Service_W_Dawon_DLV_WRK_LST_060000 — 기사 배차 목록 (WEB 일반 사용자, 2026-12-26, D-42)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_WRK_LST_060000 (기사 배차 목록).md §3
// 자기 Query 파일만 호출합니다. 기사는 본인이 맡은 요청만, 사장·관리자는 고른 직원의 요청을 봅니다(확인은 본인이 맡은 것만, D-46).
// 거래처 전화·상세 주소는 업무에 필요해 그대로 내려 줍니다(본인 배정 건, 업체 관리자).
import { query, withTransaction } from '../../../../../common/db.js';
import { pushPublicKey, serializeSubscription } from '../../../../../common/push/webPush.js';
import { AppError, CODE } from '../../../../../common/response.js';
import * as Q from '../../../../../queries/web/user/dawon/dlv/Query_W_Dawon_DLV_WRK_LST_060000.js';

const todayKst = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
const slipDispNo = (dlvDt, slipNo) => `${String(dlvDt).slice(5, 7)}${String(dlvDt).slice(8, 10)}-${slipNo}`;

/** 3.3 GET /companies — 내가 속한 업체와 역할 */
export async function getCompanies({ auth }) {
  return { list: await query(Q.Query_W_Dawon_DLV_WRK_LST_060000_000007, [auth.userId]) };
}

/** 3.1 GET / — 그날 맡은 요청. 거래처별로 묶는 것은 화면이 단계(수거·배송)에 맞춰 합니다 */
export async function getList({ auth, company, dlvDt, driverUserId }) {
  const isDriver = company.companyRoleCd === 'DRIVER';
  const drivers = isDriver ? [] : await query(Q.Query_W_Dawon_DLV_WRK_LST_060000_000006, [company.companyId]);
  if (isDriver && driverUserId && driverUserId !== auth.userId) throw new AppError(CODE.FORBIDDEN, '본인이 맡은 배송만 볼 수 있습니다.');
  const driver = isDriver ? auth.userId : driverUserId ?? drivers.find((d) => d.userId === auth.userId)?.userId ?? drivers[0]?.userId ?? null;
  const isMine = driver === auth.userId;
  const day = dlvDt ?? todayKst();
  const base = { dlvDt: day, today: todayKst(), canConfirmYn: isMine ? 'Y' : 'N', drivers, driverUserId: isDriver ? null : driver };
  if (!driver) return { ...base, requests: [], past: [] };
  const [rows, past] = await Promise.all([
    query(Q.Query_W_Dawon_DLV_WRK_LST_060000_000002, [company.companyId, day, driver]),
    query(Q.Query_W_Dawon_DLV_WRK_LST_060000_000008, [company.companyId, driver, todayKst()]),
  ]);
  return {
    ...base,
    requests: rows.map((r) => ({
      dlvReqId: r.dlvReqId, slipDispNo: slipDispNo(r.dlvDt, r.slipNo), dlvTypeCd: r.dlvTypeCd, dlvStsCd: r.dlvStsCd, reqMemo: r.reqMemo, versionNo: r.versionNo,
      dlvGroupId: r.dlvGroupId, groupNm: r.groupNm, undoLogId: isMine ? r.undoLogId : null, photoCnt: Number(r.photoCnt),
      from: { partnerId: r.fromPartnerId, partnerNm: r.fromPartnerNm, addr: r.fromAddr, addrDtl: r.fromAddrDtl, telNo: r.fromTelNo, partnerMemo: r.fromMemo },
      to: { partnerId: r.toPartnerId, partnerNm: r.toPartnerNm, addr: r.toAddr, addrDtl: r.toAddrDtl, telNo: r.toTelNo, partnerMemo: r.toMemo },
      items: String(r.itemsTxt ?? '').split(',').filter(Boolean).map((s) => ({ bagSizeCd: s.split(':')[0], qty: Number(s.split(':')[1]) })),
      products: String(r.productsTxt ?? '').split(',').filter(Boolean),
    })),
    past: past.map((p) => ({ dlvDt: p.dlvDt, cnt: Number(p.cnt) })),
  };
}

/** 3.4 GET /push — 이 기기의 배송 알림 상태와 공개 키. 서버에 키가 없으면 publicKey 가 null */
export async function getPush({ auth }) {
  const [row] = await query(Q.Query_W_Dawon_DLV_WRK_LST_060000_000009, [auth.sessionId, auth.userId]);
  return { publicKey: pushPublicKey(), pushYn: row?.pushYn ?? 'N' };
}

/** 3.5 PUT /push — 이 기기에서 배송 알림 받기(구독)·끄기(null) */
export async function savePush({ auth, subscription }) {
  const token = subscription === null ? null : serializeSubscription(subscription);
  if (subscription !== null && !token) throw new AppError(CODE.BAD_REQUEST, '이 브라우저에서는 배송 알림을 받을 수 없습니다.', { detailCd: 'BAD_SUBSCRIPTION' });
  await withTransaction(async (tx) => {
    if (token) await tx.query(Q.Query_W_Dawon_DLV_WRK_LST_060000_000011, [token, auth.sessionId]);
    await tx.query(Q.Query_W_Dawon_DLV_WRK_LST_060000_000010, [token, auth.userId, auth.sessionId, auth.userId]);
  });
  return { pushYn: token ? 'Y' : 'N' };
}
