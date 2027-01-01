// Service_W_Dawon_DLV_CMP_REG_070000 — 배송업체 개설·설정 (WEB 일반 사용자, 2026-12-26, D-35)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_CMP_REG_070000 (배송업체 개설·설정).md §3
// 자기 Query 파일만 호출합니다. 변경은 트랜잭션, 소켓 발신은 커밋 뒤에 합니다.
// - 개설은 공간다원 직원이 확인(VERIFIED)한 배송사(CARRIER) 회원만, 사업자등록번호는 회원 정보에서 가져옵니다(입력받지 않음).
// - 구성원 변경은 사장·관리자만 대상(기사는 기사 메뉴). 활동을 해제하면 업체 공지방에서도 나가게 합니다.
// - 권역 주소를 저장하면 batch/geoFillBatch.js 가 좌표를 채웁니다(좌표 서비스 키가 없으면 주소만, D-48).
import { query, withTransaction, withTransactionRetry } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { AppError, CODE } from '../../../../../common/response.js';
import { maskEncrypted, mobileHash, normalizeMobile } from '../../../../../common/crypto.js';
import { emitToRoom, emitToUser, removeUserFromRoom } from '../../../../../socket/socketServer.js';
import { kickGeoFill } from '../../../../../batch/geoFillBatch.js';
import * as Q from '../../../../../queries/web/user/dawon/dlv/Query_W_Dawon_DLV_CMP_REG_070000.js';

const ROLE_NM = { OWNER: '사장', MANAGER: '관리자', DRIVER: '기사' };
const INBOX_PGM_ID = 'W_Dawon_MBR_INV_LST_020100';
const MY_PGM_ID = 'W_Dawon_DLV_CMP_REG_070000';
const APPROVE_PGM_ID = 'W_Dawon_DLV_CMP_REG_570000';

const nowKst = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 19).replace('T', ' ');

/** 개설 자격 — 확인된 배송사 회원이고 같은 사업자등록번호의 업체가 없을 때 */
async function openInfo(run, userId) {
  const [biz] = await run(Q.Query_W_Dawon_DLV_CMP_REG_070000_000022, [userId]);
  if (!biz || biz.userBizTypeCd !== 'CARRIER') return { canOpenYn: 'N', reasonCd: 'NOT_CARRIER' };
  if (biz.bizVerifyStsCd !== 'VERIFIED' || !biz.bizRegNo) return { canOpenYn: 'N', reasonCd: 'NOT_VERIFIED' };
  const [dup] = await run(Q.Query_W_Dawon_DLV_CMP_REG_070000_000003, [biz.bizRegNo]);
  const base = { bizRegNo: biz.bizRegNo, addr: [biz.bizAddr, biz.bizAddrDtl].filter(Boolean).join(' ') || null };
  return dup ? { ...base, canOpenYn: 'N', reasonCd: 'DUP_BIZ' } : { ...base, canOpenYn: 'Y', reasonCd: null };
}

const OPEN_MSG = {
  NOT_CARRIER: '회원상세구분이 배송사인 회원만 배송업체를 개설할 수 있습니다.',
  NOT_VERIFIED: '사업자 정보 확인이 끝난 뒤 배송업체를 개설할 수 있습니다.',
  DUP_BIZ: '같은 사업자등록번호의 배송업체가 이미 있습니다.',
};

/** 3.1 GET / — 내 업체 목록 + 개설 자격 + (companyId 지정 시) 상세 */
export async function getInfo({ auth, companyId }) {
  const myCompanies = await query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000001, [auth.userId]);
  const open = await openInfo(query, auth.userId);
  if (!companyId) return { myCompanies, open, company: null };
  const mine = myCompanies.find((c) => c.companyId === companyId);
  if (!mine) throw new AppError(CODE.FORBIDDEN, '이 배송업체의 사장·관리자가 아닙니다.', { detailCd: 'COMPANY_FORBIDDEN' });
  const [company] = await query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000002, [companyId]);
  return { myCompanies, open, company: { ...company, companyRoleCd: mine.companyRoleCd } };
}

/** 알림 등록 (트랜잭션 안) → 커밋 뒤 보낼 소켓 정보 */
async function addNotice(tx, { userId, title, cn, linkPgmId, refId, by }) {
  const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
  await tx.query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000015, [noticeId, userId, title, cn, linkPgmId, refId, by, by]);
  return { userId, noticeId, noticeTitle: title };
}
const emitNotices = (list) => list.forEach((n) => emitToUser(n.userId, 'notice:new', { noticeId: n.noticeId, noticeTitle: n.noticeTitle }));

/** 공지방 만들기 (트랜잭션 안) — members: [{ userId, roomRoleCd }] */
async function createCompanyRoom(tx, { companyId, companyNm, members, by }) {
  const roomId = await nextId(tx, 'TB_CHAT_ROOM');
  await tx.query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000017, [roomId, companyNm, by, by]);
  for (const m of members) await tx.query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000018, [roomId, m.userId, m.roomRoleCd, by, by]);
  const msgId = await nextId(tx, 'TB_CHAT_MSG');
  await tx.query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000019, [msgId, roomId, by, `${companyNm} 공지방이 열렸습니다.`, by, by]);
  await tx.query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000020, [msgId, by, roomId]);
  const upd = await tx.query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000021, [roomId, by, companyId]);
  if (!upd.affectedRows) throw new AppError(CODE.CONFLICT, '업체 공지방이 이미 있습니다.', { detailCd: 'ROOM_EXISTS' });
  return roomId;
}
const emitRoomCreated = (roomId, roomNm, userIds) => userIds.forEach((id) => emitToUser(id, 'room:created', { roomId, roomTypeCd: 'COMPANY', roomNm }));

/** 3.3 POST / — 업체 개설 (승인 대기) + 공지방 + 승인 요청 알림 */
export async function openCompany({ auth, companyNm, telNo, addr }) {
  const me = auth.userId;
  const saved = await withTransaction(async (tx) => {
    // 채번 잠금을 먼저 잡아 동시 개설을 한 줄로 세운 뒤 자격·중복을 확인합니다
    const companyId = await nextId(tx, 'TB_DLV_COMPANY');
    const open = await openInfo(tx.query, me);
    if (open.canOpenYn !== 'Y') {
      throw new AppError(open.reasonCd === 'DUP_BIZ' ? CODE.CONFLICT : CODE.FORBIDDEN, OPEN_MSG[open.reasonCd], { detailCd: open.reasonCd });
    }
    await tx.query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000004, [companyId, companyNm, open.bizRegNo, telNo, addr, me, me]);
    await tx.query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000005, [companyId, me, me, me]);
    const roomId = await createCompanyRoom(tx, { companyId, companyNm, members: [{ userId: me, roomRoleCd: 'OWNER' }], by: me });
    const notices = [];
    for (const a of await tx.query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000016, [])) {
      if (a.userId === me) continue;
      notices.push(await addNotice(tx, { userId: a.userId, title: '배송업체 승인 요청', cn: `"${companyNm}" 배송업체가 개설되어 승인을 기다립니다.`, linkPgmId: APPROVE_PGM_ID, refId: companyId, by: me }));
    }
    return { companyId, roomId, notices };
  });
  emitRoomCreated(saved.roomId, companyNm, [me]);
  emitNotices(saved.notices);
  return { companyId: saved.companyId, companyStsCd: 'PENDING', roomId: saved.roomId };
}

/** 3.4 PUT /setting — 보낸 항목만 수정 (undefined = 유지, telNo·addr 의 null = 지움) */
export async function updateSetting({ auth, company, input: v }) {
  const has = (k) => (v[k] === undefined ? 'N' : 'Y');
  const opt = (k) => v[k] ?? null;
  const upd = await query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000006, [
    opt('companyNm'), has('telNo'), opt('telNo'), has('addr'), opt('addr'), opt('cutoffTm'), opt('autoAcceptYn'),
    opt('groupRadiusM'), opt('groupMaxBag'), opt('fileRetentionDays'), opt('parseLlmYn'), opt('smsNotiYn'), opt('smsDayLimit'), auth.userId, company.companyId,
  ]);
  if (!upd.affectedRows) throw new AppError(CODE.NOT_FOUND, '배송업체를 찾을 수 없습니다.');
  const [row] = await query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000002, [company.companyId]);
  return { company: { ...row, companyRoleCd: company.companyRoleCd } };
}

/** 3.13 POST /room — 공지방이 없는 업체에 공지방 만들기 (활동 구성원 모두 참여) */
export async function createRoom({ auth, company }) {
  const me = auth.userId;
  const saved = await withTransaction(async (tx) => {
    const members = await tx.query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000023, [company.companyId]);
    assertActiveOwner(members, me);
    const [row] = await tx.query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000002, [company.companyId]);
    if (row.roomId) throw new AppError(CODE.CONFLICT, '업체 공지방이 이미 있습니다.', { detailCd: 'ROOM_EXISTS' });
    const active = members.filter((m) => m.activeYn === 'Y' && m.joinStsCd === 'ACCEPTED');
    const roomId = await createCompanyRoom(tx, {
      companyId: company.companyId,
      companyNm: row.companyNm,
      members: active.map((m) => ({ userId: m.userId, roomRoleCd: m.userId === me ? 'OWNER' : 'MEMBER' })),
      by: me,
    });
    return { roomId, roomNm: row.companyNm, userIds: active.map((m) => m.userId) };
  });
  emitRoomCreated(saved.roomId, saved.roomNm, saved.userIds);
  return { roomId: saved.roomId };
}

/** 3.5 GET /members — 사장·관리자 목록 */
export async function getMembers({ auth, company }) {
  const rows = await query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000007, [company.companyId]);
  return {
    list: rows.map(({ mobileEnc, ...r }) => ({ ...r, mobileNoMasked: maskEncrypted(mobileEnc, 'MOBILE') || null, meYn: r.userId === auth.userId ? 'Y' : 'N' })),
  };
}

/** 잠근 구성원 목록에서 내가 아직 활동 중인 사장인지 — 두 사장이 서로를 동시에 해제하는 경우를 막습니다 */
function assertActiveOwner(members, userId) {
  const me = members.find((m) => m.userId === userId);
  if (!me || me.companyRoleCd !== 'OWNER' || me.activeYn !== 'Y' || me.joinStsCd !== 'ACCEPTED') {
    throw new AppError(CODE.FORBIDDEN, '사장만 할 수 있는 작업입니다.', { detailCd: 'COMPANY_FORBIDDEN' });
  }
}

/** 3.6 POST /members — 사장·관리자 초대 (본인이 받은 초대에서 수락해야 확정) */
export async function inviteMember({ auth, company, mobileNo, companyRoleCd }) {
  const me = auth.userId;
  const [user] = await query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000008, [mobileHash(normalizeMobile(mobileNo))]);
  if (!user) return { joinedYn: 'N' };
  if (user.userId === me) throw new AppError(CODE.CONFLICT, '본인은 초대할 수 없습니다.', { detailCd: 'SELF' });
  const notice = await withTransaction(async (tx) => {
    const members = await tx.query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000023, [company.companyId]);
    assertActiveOwner(members, me);
    const cur = members.find((m) => m.userId === user.userId);
    if (cur?.joinStsCd === 'REQUESTED') throw new AppError(CODE.CONFLICT, '이미 초대해 수락을 기다리는 회원입니다.', { detailCd: 'ALREADY_REQUESTED' });
    if (cur?.joinStsCd === 'ACCEPTED' && cur.activeYn === 'Y') {
      throw new AppError(CODE.CONFLICT, `이미 이 업체의 ${ROLE_NM[cur.companyRoleCd]}입니다.`, { detailCd: 'ALREADY_MEMBER' });
    }
    await tx.query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000009, [company.companyId, user.userId, companyRoleCd, me, me]);
    const [row] = await tx.query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000002, [company.companyId]);
    return addNotice(tx, {
      userId: user.userId, title: '배송업체 구성원 초대', cn: `"${row.companyNm}"에서 ${ROLE_NM[companyRoleCd]}(으)로 초대했습니다. 받은 초대에서 수락해 주세요.`,
      linkPgmId: INBOX_PGM_ID, refId: company.companyId, by: me,
    });
  });
  emitNotices([notice]);
  return { joinedYn: 'Y' };
}

/** 3.7 PUT /members — 역할 변경 · 활동 해제 · 초대 취소 (사장·관리자 행만) */
export async function updateMember({ auth, company, userId, companyRoleCd, activeYn }) {
  const me = auth.userId;
  if (userId === me) throw new AppError(CODE.FORBIDDEN, '본인의 역할과 활동은 바꿀 수 없습니다.', { detailCd: 'SELF' });
  const saved = await withTransactionRetry(async (tx) => {
    const members = await tx.query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000023, [company.companyId]);
    assertActiveOwner(members, me);
    const cur = members.find((m) => m.userId === userId);
    if (!cur || cur.companyRoleCd === 'DRIVER') throw new AppError(CODE.NOT_FOUND, '사장·관리자 구성원이 아닙니다.');
    const write = (role, active, sts) => tx.query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000010, [role, active, sts, me, company.companyId, userId]);

    // 수락 대기 → 초대 취소만
    if (cur.joinStsCd === 'REQUESTED') {
      if (activeYn !== 'N') throw new AppError(CODE.CONFLICT, '상대방이 수락한 뒤 바꿀 수 있습니다.', { detailCd: 'NOT_ACCEPTED' });
      await write(cur.companyRoleCd, 'N', 'CANCELED');
      return { resultCd: 'CANCELED', notices: [] };
    }
    if (cur.joinStsCd !== 'ACCEPTED' || cur.activeYn !== 'Y') {
      throw new AppError(CODE.CONFLICT, '활동 중인 구성원이 아닙니다. 다시 초대해 주세요.', { detailCd: 'NOT_ACTIVE' });
    }
    const [row] = await tx.query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000002, [company.companyId]);
    const notify = (title, cn, linkPgmId) => addNotice(tx, { userId, title, cn, linkPgmId, refId: company.companyId, by: me });

    if (activeYn === 'N') {
      const [{ openAssignCnt }] = await tx.query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000026, [company.companyId, userId]);
      if (Number(openAssignCnt)) throw new AppError(CODE.CONFLICT, `맡은 배송이 ${openAssignCnt}건 남아 해제할 수 없습니다. 배정을 먼저 바꿔 주세요.`, { detailCd: 'OPEN_ASSIGN' });
      await write(cur.companyRoleCd, 'N', 'ACCEPTED');
      await tx.query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000027, [company.companyId, userId]);
      await tx.query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000028, [me, company.companyId, userId]);
      // 업체 공지방과 이 업체의 거래처 방에서 함께 퇴장 (D-35·D-38)
      const partnerRooms = await tx.query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000025, [userId, userId, company.companyId]);
      const text = `${cur.userNm}님이 업체 구성원에서 제외되었습니다.`;
      const rooms = [];
      for (const roomId of [row.roomId, ...partnerRooms.map((p) => p.roomId)].filter(Boolean)) {
        const left = await tx.query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000024, [me, roomId, userId]);
        if (!left.affectedRows) continue;
        const msgId = await nextId(tx, 'TB_CHAT_MSG');
        await tx.query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000019, [msgId, roomId, me, text, me, me]);
        await tx.query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000020, [msgId, me, roomId]);
        rooms.push({ roomId, msgId, text });
      }
      return { resultCd: 'DEACTIVATED', rooms, notices: [await notify('배송업체 구성원 해제', `"${row.companyNm}" 구성원에서 해제되었습니다.`, null)] };
    }
    if (companyRoleCd === cur.companyRoleCd) return { resultCd: 'NO_CHANGE', notices: [] };
    await write(companyRoleCd, 'Y', 'ACCEPTED');
    return { resultCd: 'ROLE_CHANGED', notices: [await notify('배송업체 역할 변경', `"${row.companyNm}"에서 ${ROLE_NM[companyRoleCd]}(으)로 바뀌었습니다.`, MY_PGM_ID)] };
  });

  // 커밋 뒤 발신
  for (const { roomId, msgId, text } of saved.rooms ?? []) {
    removeUserFromRoom(userId, roomId);
    const left = { roomId, userIds: [userId], newOwnerUserId: null };
    emitToRoom(roomId, 'message:new', { msgId, roomId, sendUserId: me, sendDispNm: '', msgTypeCd: 'SYSTEM', msgCn: text, regDt: nowKst() });
    emitToRoom(roomId, 'room:member-left', left);
    emitToUser(userId, 'room:member-left', left);
  }
  emitNotices(saved.notices);
  return { resultCd: saved.resultCd };
}

/** 3.8 GET /zones — 권역 목록 */
export async function getZones({ company }) {
  const rows = await query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000011, [company.companyId]);
  return { list: rows.map((r) => ({ ...r, partnerCnt: Number(r.partnerCnt) })) };
}

/** 3.9 POST /zones — 권역 추가 */
export async function addZone({ auth, company, input: v }) {
  const zoneId = await withTransaction(async (tx) => {
    const id = await nextId(tx, 'TB_DLV_ZONE');
    await tx.query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000012, [id, company.companyId, v.zoneNm, v.centerAddr, v.radiusM, v.sortOrd, auth.userId, auth.userId]);
    return id;
  });
  kickGeoFill();
  return { zoneId };
}

/** 3.10 PUT /zones — 권역 수정 (사용 중인 권역만) */
export async function updateZone({ auth, company, zoneId, input: v }) {
  const upd = await query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000013, [
    v.centerAddr, v.centerAddr, v.zoneNm, v.centerAddr, v.radiusM, v.sortOrd, auth.userId, company.companyId, zoneId,
  ]);
  if (!upd.affectedRows) throw new AppError(CODE.NOT_FOUND, '사용 중인 권역이 아닙니다.');
  kickGeoFill();
  return { zoneId };
}

/** 3.11 PUT /zones/disable — 권역 사용 중지 (거래처의 기본 권역은 그대로) */
export async function disableZone({ auth, company, zoneId }) {
  const upd = await query(Q.Query_W_Dawon_DLV_CMP_REG_070000_000014, [auth.userId, company.companyId, zoneId]);
  if (!upd.affectedRows) throw new AppError(CODE.NOT_FOUND, '사용 중인 권역이 아닙니다.');
  return { zoneId };
}
