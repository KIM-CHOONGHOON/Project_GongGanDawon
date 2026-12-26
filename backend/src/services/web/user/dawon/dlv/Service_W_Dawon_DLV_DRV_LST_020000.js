// Service_W_Dawon_DLV_DRV_LST_020000 — 기사 목록 (WEB 일반 사용자, 2026-12-26, D-37)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_DRV_LST_020000 (기사 목록).md §3
// 자기 Query 파일만 호출합니다. 휴대전화는 복호화한 뒤 마스킹한 값만 내려 줍니다.
import { query } from '../../../../../common/db.js';
import { maskEncrypted } from '../../../../../common/crypto.js';
import * as Q from '../../../../../queries/web/user/dawon/dlv/Query_W_Dawon_DLV_DRV_LST_020000.js';

const todayKst = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);

/** 3.3 GET /companies — 내가 사장·관리자인 업체 */
export async function getCompanies({ auth }) {
  return { list: await query(Q.Query_W_Dawon_DLV_DRV_LST_020000_000003, [auth.userId]) };
}

/** 3.1 GET / — 기사 목록 + 선택 일자의 배정·수거·완료 건수 */
export async function getList({ company, dlvDt, activeYn, keyword }) {
  const date = dlvDt || todayKst();
  const [rows, counts] = await Promise.all([
    query(Q.Query_W_Dawon_DLV_DRV_LST_020000_000001, [company.companyId, activeYn, activeYn, activeYn, keyword, keyword]),
    query(Q.Query_W_Dawon_DLV_DRV_LST_020000_000002, [company.companyId, date]),
  ]);
  const byUser = new Map(counts.map((c) => [c.userId, c]));
  return {
    dlvDt: date,
    list: rows.map(({ mobileEnc, ...r }) => {
      const c = byUser.get(r.userId);
      return {
        ...r,
        mobileNoMasked: maskEncrypted(mobileEnc, 'MOBILE') || null,
        assignedCnt: Number(c?.assignedCnt ?? 0),
        pickedUpCnt: Number(c?.pickedUpCnt ?? 0),
        deliveredCnt: Number(c?.deliveredCnt ?? 0),
      };
    }),
  };
}
