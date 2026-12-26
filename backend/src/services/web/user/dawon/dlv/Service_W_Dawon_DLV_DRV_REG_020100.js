// Service_W_Dawon_DLV_DRV_REG_020100 — 기사 등록 (WEB 일반 사용자, 2026-12-26, D-37)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_DRV_REG_020100 (기사 등록).md §3
// 자기 Query 파일만 호출합니다. 변경은 트랜잭션, 소켓 발신은 커밋 뒤에 합니다.
// - 기사는 초대(REQUESTED)로 등록하고 본인이 받은 초대에서 수락해야 활동합니다. 사장·관리자는 기사를 겸할 수 없습니다.
// - 해제하면 업체 공지방에서도 나가고, 다시 함께하려면 재초대와 본인 수락이 필요합니다(D-35 와 같은 규칙).
// - 배차·수거 상태의 배송이 남은 기사는 해제할 수 없습니다.
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { AppError, CODE } from '../../../../../common/response.js';
import { maskEncrypted, maskName, mobileHash, normalizeMobile } from '../../../../../common/crypto.js';
import { emitToRoom, emitToUser, removeUserFromRoom } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/user/dawon/dlv/Query_W_Dawon_DLV_DRV_REG_020100.js';

const ROLE_NM = { OWNER: '사장', MANAGER: '관리자', DRIVER: '기사' };
const INBOX_PGM_ID = 'W_Dawon_MBR_INV_LST_020100';

const nowKst = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 19).replace('T', ' ');
const isActive = (m) => m?.joinStsCd === 'ACCEPTED' && m.activeYn === 'Y';
const findByMobile = async (mobileNo) => (await query(Q.Query_W_Dawon_DLV_DRV_REG_020100_000001, [mobileHash(normalizeMobile(mobileNo))]))[0];
const openCount = async (run, companyId, userId) => Number((await run(Q.Query_W_Dawon_DLV_DRV_REG_020100_000007, [companyId, userId]))[0].openAssignCnt);

/** 3.1 POST /lookup — 휴대전화로 회원 찾기 (이름은 마스킹, 회원번호는 내려 주지 않음) */
export async function lookup({ auth, company, mobileNo }) {
  const user = await findByMobile(mobileNo);
  if (!user) return { joinedYn: 'N' };
  const base = { joinedYn: 'Y', userNmMasked: maskName(user.userNm) };
  if (user.userId === auth.userId) return { ...base, canInviteYn: 'N', reasonCd: 'SELF' };
  const [cur] = await query(Q.Query_W_Dawon_DLV_DRV_REG_020100_000006, [company.companyId, user.userId]);
  if (isActive(cur)) return { ...base, canInviteYn: 'N', reasonCd: 'ALREADY_MEMBER', companyRoleCd: cur.companyRoleCd };
  if (cur?.joinStsCd === 'REQUESTED') return { ...base, canInviteYn: 'N', reasonCd: 'ALREADY_REQUESTED', companyRoleCd: cur.companyRoleCd };
  return { ...base, canInviteYn: 'Y', reasonCd: null };
}

/** 3.2 GET / — 기사 상세 */
export async function getDetail({ company, userId }) {
  const [row] = await query(Q.Query_W_Dawon_DLV_DRV_REG_020100_000006, [company.companyId, userId]);
  if (!row || row.companyRoleCd !== 'DRIVER' || row.joinStsCd === 'CANCELED') throw new AppError(CODE.NOT_FOUND, '이 업체의 기사가 아닙니다.');
  const { mobileEnc, companyRoleCd, ...driver } = row;
  return { ...driver, mobileNoMasked: maskEncrypted(mobileEnc, 'MOBILE') || null, openAssignCnt: await openCount(query, company.companyId, userId) };
}

/** 업체·처리자·대상 행 잠금 — 그사이 권한을 잃은 처리자는 막습니다 */
async function lockRows(tx, { companyId, me, userId }) {
  const rows = await tx.query(Q.Query_W_Dawon_DLV_DRV_REG_020100_000002, [me, userId, companyId]);
  const actor = rows.find((r) => r.userId === me);
  if (!isActive(actor) || !['OWNER', 'MANAGER'].includes(actor.companyRoleCd)) {
    throw new AppError(CODE.FORBIDDEN, '이 배송업체에서 할 수 없는 작업입니다.', { detailCd: 'COMPANY_FORBIDDEN' });
  }
  return { companyNm: actor.companyNm, roomId: actor.roomId, cur: rows.find((r) => r.userId === userId) };
}

/** 알림 등록 (트랜잭션 안) → 커밋 뒤 보낼 소켓 정보 */
async function addNotice(tx, { userId, title, cn, linkPgmId, refId, by }) {
  const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
  await tx.query(Q.Query_W_Dawon_DLV_DRV_REG_020100_000005, [noticeId, userId, title, cn, linkPgmId, refId, by, by]);
  return { userId, noticeId, noticeTitle: title };
}
const emitNotice = (n) => { if (n) emitToUser(n.userId, 'notice:new', { noticeId: n.noticeId, noticeTitle: n.noticeTitle }); };

/** 3.3 POST / — 기사 초대. mobileNo(새 초대) 또는 userId(해제·거절한 기사 다시 초대, 차량번호는 안 보내면 유지) */
export async function invite({ auth, company, mobileNo, userId: driverId, vehicleNo }) {
  const me = auth.userId;
  let userId = driverId;
  if (!userId) {
    const user = await findByMobile(mobileNo);
    if (!user) return { joinedYn: 'N' };
    userId = user.userId;
  }
  if (userId === me) throw new AppError(CODE.CONFLICT, '본인은 기사로 초대할 수 없습니다.', { detailCd: 'SELF' });
  const notice = await withTransactionRetry(async (tx) => {
    const { companyNm, cur } = await lockRows(tx, { companyId: company.companyId, me, userId });
    if (driverId && (!cur || cur.companyRoleCd !== 'DRIVER' || cur.joinStsCd === 'CANCELED' || cur.userStsCd !== 'ACTIVE')) {
      throw new AppError(CODE.NOT_FOUND, '다시 초대할 수 있는 기사가 아닙니다.');
    }
    if (cur?.joinStsCd === 'REQUESTED') throw new AppError(CODE.CONFLICT, '이미 초대해 수락을 기다리는 회원입니다.', { detailCd: 'ALREADY_REQUESTED' });
    if (isActive(cur)) throw new AppError(CODE.CONFLICT, `이미 이 업체의 ${ROLE_NM[cur.companyRoleCd]}입니다.`, { detailCd: 'ALREADY_MEMBER' });
    const car = vehicleNo === undefined ? cur?.vehicleNo ?? null : vehicleNo;
    await tx.query(Q.Query_W_Dawon_DLV_DRV_REG_020100_000003, [company.companyId, userId, car, me, me]);
    return addNotice(tx, {
      userId, title: '배송업체 기사 초대', cn: `"${companyNm}"에서 기사로 초대했습니다. 받은 초대에서 수락해 주세요.`,
      linkPgmId: INBOX_PGM_ID, refId: company.companyId, by: me,
    });
  });
  emitNotice(notice);
  return { joinedYn: 'Y' };
}

/** 3.4 PUT / — 차량번호 수정, 또는 activeYn='N' 으로 해제(활동 기사)·초대 취소(수락 대기) */
export async function update({ auth, company, userId, vehicleNo, off }) {
  const me = auth.userId;
  const saved = await withTransactionRetry(async (tx) => {
    const { companyNm, roomId, cur } = await lockRows(tx, { companyId: company.companyId, me, userId });
    if (!cur || cur.companyRoleCd !== 'DRIVER') throw new AppError(CODE.NOT_FOUND, '이 업체의 기사가 아닙니다.');
    const waiting = cur.joinStsCd === 'REQUESTED';
    if (!waiting && !isActive(cur)) throw new AppError(CODE.CONFLICT, '활동 중인 기사가 아닙니다. 다시 초대해 주세요.', { detailCd: 'NOT_ACTIVE' });
    const write = (car, active, sts) => tx.query(Q.Query_W_Dawon_DLV_DRV_REG_020100_000004, [car, active, sts, me, company.companyId, userId]);

    if (!off) {
      await write(vehicleNo, cur.activeYn, cur.joinStsCd);
      return { resultCd: 'SAVED' };
    }
    if (waiting) {
      await write(cur.vehicleNo, 'N', 'CANCELED');
      return { resultCd: 'CANCELED' };
    }
    const openAssignCnt = await openCount(tx.query, company.companyId, userId);
    if (openAssignCnt > 0) {
      throw new AppError(CODE.CONFLICT, `남은 배송이 ${openAssignCnt}건 있어 해제할 수 없습니다. 배정을 먼저 바꿔 주세요.`, { detailCd: 'OPEN_ASSIGN', data: { openAssignCnt } });
    }
    await write(cur.vehicleNo, 'N', 'ACCEPTED');
    let room = null;
    if (roomId) {
      const left = await tx.query(Q.Query_W_Dawon_DLV_DRV_REG_020100_000008, [me, roomId, userId]);
      if (left.affectedRows) {
        const msgId = await nextId(tx, 'TB_CHAT_MSG');
        const text = `${cur.userNm}님이 업체 구성원에서 제외되었습니다.`;
        await tx.query(Q.Query_W_Dawon_DLV_DRV_REG_020100_000009, [msgId, roomId, me, text, me, me]);
        await tx.query(Q.Query_W_Dawon_DLV_DRV_REG_020100_000010, [msgId, me, roomId]);
        room = { roomId, msgId, text };
      }
    }
    const notice = await addNotice(tx, { userId, title: '배송업체 기사 해제', cn: `"${companyNm}" 기사에서 해제되었습니다.`, linkPgmId: null, refId: company.companyId, by: me });
    return { resultCd: 'DEACTIVATED', room, notice };
  });

  // 커밋 뒤 발신
  if (saved.room) {
    const { roomId, msgId, text } = saved.room;
    removeUserFromRoom(userId, roomId);
    const left = { roomId, userIds: [userId], newOwnerUserId: null };
    emitToRoom(roomId, 'message:new', { msgId, roomId, sendUserId: me, sendDispNm: '', msgTypeCd: 'SYSTEM', msgCn: text, regDt: nowKst() });
    emitToRoom(roomId, 'room:member-left', left);
    emitToUser(userId, 'room:member-left', left);
  }
  emitNotice(saved.notice);
  return { resultCd: saved.resultCd };
}
