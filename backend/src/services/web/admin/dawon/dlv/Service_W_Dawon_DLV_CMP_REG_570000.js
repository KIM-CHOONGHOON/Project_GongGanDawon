// Service_W_Dawon_DLV_CMP_REG_570000 — 배송업체 승인·정지 관리 (WEB 관리자, 2026-12-26, D-36)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_CMP_REG_570000 (배송업체 승인·정지 관리).md §3
// 공간다원 직원 관리자가 배송업체를 승인·정지·재개하거나, 승인 대기를 유지한 채 보완을 요청합니다. 자기 Query 파일만 호출합니다.
// - 사유는 업체(STS_REASON_CN)와 사장 알림에 남기고, 사장의 업체 설정 화면에 보입니다.
// - 본인이 소속된 업체는 처리할 수 없습니다(다른 관리자가 처리).
// - 승인·재개는 같은 사업자등록번호로 확인 완료된 배송사 회원이 활동 중인 사장일 때만 합니다.
import { query, withTransaction } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { AppError, CODE } from '../../../../../common/response.js';
import { maskEncrypted } from '../../../../../common/crypto.js';
import { emitToUser } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/admin/dawon/dlv/Query_W_Dawon_DLV_CMP_REG_570000.js';

/** 작업별 상태 전이 — SUPPLEMENT(보완 요청)는 승인 대기를 유지 */
export const ACTIONS = {
  APPROVE: { from: 'PENDING', to: 'ACTIVE', nm: '승인', needBiz: true },
  SUPPLEMENT: { from: 'PENDING', to: 'PENDING', nm: '보완 요청', needBiz: false },
  SUSPEND: { from: 'ACTIVE', to: 'SUSPENDED', nm: '정지', needBiz: false },
  RESUME: { from: 'SUSPENDED', to: 'ACTIVE', nm: '재개', needBiz: true },
};

/** 3.1 GET / — 업체 목록 */
export async function getList({ companyStsCd, keyword, page, size }) {
  const digits = keyword && /^[\d-]+$/.test(keyword) ? keyword.replace(/-/g, '') || null : null;
  const cond = [companyStsCd, companyStsCd, keyword, keyword, digits, digits];
  const [rows, [cnt]] = await Promise.all([
    query(Q.Query_W_Dawon_DLV_CMP_REG_570000_000001, [...cond, size, (page - 1) * size]),
    query(Q.Query_W_Dawon_DLV_CMP_REG_570000_000002, cond),
  ]);
  return {
    page,
    size,
    totalCnt: Number(cnt.totalCnt),
    pendingCnt: Number(cnt.pendingCnt),
    list: rows.map((r) => ({ ...r, mbrCnt: Number(r.mbrCnt), partnerCnt: Number(r.partnerCnt), monthReqCnt: Number(r.monthReqCnt) })),
  };
}

const MEMBER_KEYS = ['userId', 'userNm', 'mobileEnc', 'companyRoleCd', 'activeYn', 'joinStsCd', 'bizOkYn'];

/** 3.2 GET /detail — 업체 상세·구성원 (회원번호는 내려 주지 않음) */
export async function getDetail({ auth, companyId }) {
  const rows = await query(Q.Query_W_Dawon_DLV_CMP_REG_570000_000003, [companyId]);
  if (!rows.length) throw new AppError(CODE.NOT_FOUND, '배송업체를 찾을 수 없습니다.');
  const [extra] = await query(Q.Query_W_Dawon_DLV_CMP_REG_570000_000008, [auth.userId, companyId]);
  const company = Object.fromEntries(Object.entries(rows[0]).filter(([k]) => !MEMBER_KEYS.includes(k)));
  const members = rows.filter((r) => r.userId);
  return {
    company: {
      ...company,
      openReqCnt: Number(extra.openReqCnt),
      selfYn: extra.selfYn,
      ownerBizOkYn: members.some((m) => m.companyRoleCd === 'OWNER' && m.activeYn === 'Y' && m.joinStsCd === 'ACCEPTED' && m.bizOkYn === 'Y') ? 'Y' : 'N',
    },
    members: members.map((m) => ({
      userNm: m.userNm, mobileNoMasked: maskEncrypted(m.mobileEnc, 'MOBILE') || null, companyRoleCd: m.companyRoleCd,
      activeYn: m.activeYn, joinStsCd: m.joinStsCd, bizOkYn: m.bizOkYn,
    })),
  };
}

/** 3.3 PUT /status — 승인·보완 요청·정지·재개 (사유 필수, 사장 알림) */
export async function changeStatus({ auth, companyId, actionCd, reasonCn }) {
  const act = ACTIONS[actionCd];
  const saved = await withTransaction(async (tx) => {
    const [c] = await tx.query(Q.Query_W_Dawon_DLV_CMP_REG_570000_000004, [companyId]);
    if (!c) throw new AppError(CODE.NOT_FOUND, '배송업체를 찾을 수 없습니다.');
    if (c.companyStsCd !== act.from) {
      throw new AppError(CODE.CONFLICT, `지금 상태에서는 ${act.nm}할 수 없습니다. 목록을 새로 고쳐 주세요.`, { detailCd: 'BAD_STATUS', data: { companyStsCd: c.companyStsCd } });
    }
    const [extra] = await tx.query(Q.Query_W_Dawon_DLV_CMP_REG_570000_000008, [auth.userId, companyId]);
    if (extra.selfYn === 'Y') throw new AppError(CODE.FORBIDDEN, '본인이 소속된 업체는 다른 관리자가 처리해야 합니다.', { detailCd: 'SELF' });
    const owners = await tx.query(Q.Query_W_Dawon_DLV_CMP_REG_570000_000006, [companyId]);
    if (act.needBiz && !owners.some((o) => o.bizOkYn === 'Y')) {
      throw new AppError(CODE.CONFLICT, '같은 사업자등록번호로 확인 완료된 배송사 회원이 사장이어야 합니다. 사업자 정보 확인을 먼저 해 주세요.', { detailCd: 'OWNER_BIZ_NOT_VERIFIED' });
    }
    await tx.query(Q.Query_W_Dawon_DLV_CMP_REG_570000_000005, [act.to, reasonCn, auth.userId, auth.userId, companyId]);

    // 알림 대상: 활동 중인 사장, 없으면 개설자
    const targets = owners.length ? owners.map((o) => o.userId) : [c.regUserId].filter((id) => /^\d{15}$/.test(id));
    const title = `배송업체 ${act.nm}`;
    const notices = [];
    for (const userId of targets) {
      const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
      await tx.query(Q.Query_W_Dawon_DLV_CMP_REG_570000_000007, [noticeId, userId, title, `"${c.companyNm}" ${act.nm}. 사유: ${reasonCn}`, companyId, auth.userId, auth.userId]);
      notices.push({ userId, noticeId, noticeTitle: title });
    }
    return { notices };
  });
  saved.notices.forEach((n) => emitToUser(n.userId, 'notice:new', { noticeId: n.noticeId, noticeTitle: n.noticeTitle }));
  return { companyId, companyStsCd: act.to };
}
