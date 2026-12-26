// Service_W_Dawon_DLV_PRT_LST_010000 — 거래처 목록 (WEB 일반 사용자, 2026-12-26, D-38)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_PRT_LST_010000 (거래처 목록).md §3. 자기 Query 파일만 호출합니다.
import { query } from '../../../../../common/db.js';
import * as Q from '../../../../../queries/web/user/dawon/dlv/Query_W_Dawon_DLV_PRT_LST_010000.js';

/** 3.4 GET /companies — 내가 사장·관리자인 업체 */
export async function getCompanies({ auth }) {
  return { list: await query(Q.Query_W_Dawon_DLV_PRT_LST_010000_000004, [auth.userId]) };
}

/** 3.1 GET / — 거래처 목록 */
export async function getList({ company, partnerTypeCd: type, zoneId: zone, keyword: word, noGeoYn, useYn, page, size }) {
  const cond = [company.companyId, type, type, useYn, useYn, noGeoYn, zone, zone, zone, word, word, word];
  const [rows, [cnt]] = await Promise.all([
    query(Q.Query_W_Dawon_DLV_PRT_LST_010000_000001, [...cond, size, (page - 1) * size]),
    query(Q.Query_W_Dawon_DLV_PRT_LST_010000_000002, cond),
  ]);
  return {
    page, size, totalCnt: Number(cnt.totalCnt),
    list: rows.map((r) => ({ ...r, aliasCnt: Number(r.aliasCnt), mbrCnt: Number(r.mbrCnt) })),
  };
}

/** 3.2 GET /zones — 권역 목록 (필터용) */
export async function getZones({ company }) {
  const rows = await query(Q.Query_W_Dawon_DLV_PRT_LST_010000_000003, [company.companyId]);
  return { list: rows.map((r) => ({ ...r, partnerCnt: Number(r.partnerCnt) })) };
}
