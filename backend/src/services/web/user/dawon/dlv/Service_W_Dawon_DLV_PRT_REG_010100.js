// Service_W_Dawon_DLV_PRT_REG_010100 — 거래처 등록 (WEB 일반 사용자, 2026-12-26, D-38)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_PRT_REG_010100 (거래처 등록).md §3
// 자기 Query 파일만 호출합니다. 변경은 업체 행부터 잠근 트랜잭션, 소켓 발신은 커밋 뒤에 합니다.
// - 거래처를 등록하면 거래처 방(PARTNER)이 함께 열리고 업체 사장·관리자가 참여합니다. 소속 사용자는 본인이 수락하면 들어옵니다.
// - 소속을 해제하면 거래처 방에서도 나가고, 다시 함께하려면 재초대와 본인 수락이 필요합니다(D-35·D-37 과 같은 규칙).
// - 좌표는 지오코딩 어댑터(common/geo)가 없어 비워 두고 주소만 저장합니다. 권역은 직접 고릅니다.
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { AppError, CODE } from '../../../../../common/response.js';
import { maskEncrypted, maskName, mobileHash, normalizeMobile } from '../../../../../common/crypto.js';
import { normalizeName } from '../../../../../common/dlv/promiseParser.js';
import { emitToRoom, emitToUser, removeUserFromRoom } from '../../../../../socket/socketServer.js';
import { kickGeoFill } from '../../../../../batch/geoFillBatch.js';
import * as Q from '../../../../../queries/web/user/dawon/dlv/Query_W_Dawon_DLV_PRT_REG_010100.js';

const ROLE_NM = { OWNER: '대표', STAFF: '직원' };
const TYPE_NM = { RETAIL: '소매점', WHOLESALE: '도매점' };
const INBOX_PGM_ID = 'W_Dawon_MBR_INV_LST_020100';
const MAX_ALIAS = 20;

const nowKst = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 19).replace('T', ' ');
const digitsOf = (v) => String(v ?? '').replace(/\D/g, '');
const isActive = (m) => m?.joinStsCd === 'ACCEPTED' && m.activeYn === 'Y';

/** 사업자등록번호 검증 (국세청 체크 숫자) */
function validBizRegNo(no) {
  if (!/^\d{10}$/.test(no)) return false;
  const n = [...no].map(Number);
  const sum = [1, 3, 7, 1, 3, 7, 1, 3, 5].reduce((s, w, i) => s + n[i] * w, 0) + Math.floor((n[8] * 5) / 10);
  return (10 - (sum % 10)) % 10 === n[9];
}

/** 3.3 GET /zones — 고를 수 있는 권역 */
export async function getZones({ company }) {
  return { list: await query(Q.Query_W_Dawon_DLV_PRT_REG_010100_000003, [company.companyId]) };
}

/** 거래처 상세 행 묶음 → { partner, aliases, members } (members 는 원본 행) */
async function readDetail(run, companyId, partnerId, me) {
  const rows = await run(Q.Query_W_Dawon_DLV_PRT_REG_010100_000002, [me, companyId, partnerId]);
  if (!rows.length) throw new AppError(CODE.NOT_FOUND, '거래처를 찾을 수 없습니다.');
  const { aliasesJson, userId, userNm, mobileEnc, partnerRoleCd, activeYn, joinStsCd, ...partner } = rows[0];
  const aliases = typeof aliasesJson === 'string' ? JSON.parse(aliasesJson) : aliasesJson;
  return { partner, aliases: (aliases ?? []).sort((a, b) => a.aliasNm.localeCompare(b.aliasNm, 'ko')), members: rows.filter((r) => r.userId) };
}

/** 3.2 GET / — 거래처 상세 */
export async function getDetail({ auth, company, partnerId }) {
  const { partner, aliases, members } = await readDetail(query, company.companyId, partnerId, auth.userId);
  const [cnt] = await query(Q.Query_W_Dawon_DLV_PRT_REG_010100_000021, [company.companyId, partnerId, partnerId]);
  return {
    partner: { ...partner, openReqCnt: Number(cnt.openReqCnt) },
    aliases,
    members: members.map((m) => ({
      userId: m.userId, userNm: m.userNm, mobileNoMasked: maskEncrypted(m.mobileEnc, 'MOBILE') || null,
      partnerRoleCd: m.partnerRoleCd, activeYn: m.activeYn, joinStsCd: m.joinStsCd,
    })),
  };
}

/** 업체·거래처 잠금 + 처리자가 아직 사장·관리자인지 확인. partnerId 가 없으면 업체만 잠급니다(신규) */
async function lock(tx, { company, me, partnerId = null }) {
  const [row] = await tx.query(Q.Query_W_Dawon_DLV_PRT_REG_010100_000018, [partnerId ?? '', company.companyId]);
  if (partnerId && !row?.partnerId) throw new AppError(CODE.NOT_FOUND, '거래처를 찾을 수 없습니다.');
  const managers = await tx.query(Q.Query_W_Dawon_DLV_PRT_REG_010100_000016, [company.companyId]);
  const actor = managers.find((m) => m.userId === me);
  if (!actor) throw new AppError(CODE.FORBIDDEN, '이 배송업체에서 할 수 없는 작업입니다.', { detailCd: 'COMPANY_FORBIDDEN' });
  return { row, managers, actor };
}

async function assertNoDup(tx, companyId, v, partnerId) {
  const [dup] = await tx.query(Q.Query_W_Dawon_DLV_PRT_REG_010100_000001, [
    v.bizRegNo, v.bizRegNo, companyId, v.partnerTypeCd, partnerId ?? '', v.partnerNm, v.bizRegNo, v.bizRegNo,
  ]);
  if (!dup) return;
  const what = dup.dupCd === 'BIZ' ? '사업자등록번호' : '이름';
  throw new AppError(CODE.CONFLICT, `같은 ${what}의 ${TYPE_NM[v.partnerTypeCd]} "${dup.partnerNm}"이(가) 이미 있습니다${dup.useYn === 'N' ? '(사용 중지)' : ''}.`, { detailCd: `DUP_${dup.dupCd}` });
}

async function assertZone(tx, companyId, zoneId, currentZoneId) {
  if (!zoneId || zoneId === currentZoneId) return; // 쓰던 권역이 중지됐어도 그대로 두는 것은 허용
  const zones = await tx.query(Q.Query_W_Dawon_DLV_PRT_REG_010100_000003, [companyId]);
  if (!zones.some((z) => z.zoneId === zoneId)) throw new AppError(CODE.BAD_REQUEST, '사용 중인 권역을 골라 주세요.');
}

function assertBizNo(next, current) {
  if (next && next !== digitsOf(current) && !validBizRegNo(next)) {
    throw new AppError(CODE.BAD_REQUEST, '사업자등록번호가 올바르지 않습니다. 숫자 10자리를 확인해 주세요.', { detailCd: 'BAD_BIZ_NO' });
  }
}

/** 별칭 추가 — 거래처명과 같거나 이미 있는 별칭은 건너뜁니다. 비교 기준은 약속어 분석기와 같습니다 */
async function addAliases(tx, { companyId, partnerId, partnerNm, names, current, me }) {
  const seen = new Set([partnerNm, ...current].map(normalizeName));
  let count = current.length;
  for (const nm of names) {
    const norm = normalizeName(nm);
    if (!norm) throw new AppError(CODE.BAD_REQUEST, `별칭 "${nm}"에는 글자나 숫자가 있어야 합니다.`);
    if (seen.has(norm)) continue;
    seen.add(norm);
    count += 1;
    if (count > MAX_ALIAS) throw new AppError(CODE.BAD_REQUEST, `별칭은 ${MAX_ALIAS}개까지 등록할 수 있습니다.`);
    const aliasId = await nextId(tx, 'TB_DLV_PARTNER_ALIAS');
    await tx.query(Q.Query_W_Dawon_DLV_PRT_REG_010100_000006, [aliasId, companyId, partnerId, nm, norm, me, me]);
  }
}

/** 이름·별칭이 다른 거래처와 겹치면 알려 줍니다(막지 않음 — 약속어에서 후보 칩으로 고르게 됨) */
async function findOverlaps(companyId, partnerId, me) {
  const { partner, aliases } = await readDetail(query, companyId, partnerId, me);
  const mine = new Map([partner.partnerNm, ...aliases.map((a) => a.aliasNm)].map((nm) => [normalizeName(nm), nm]));
  const hits = new Map();
  for (const o of await query(Q.Query_W_Dawon_DLV_PRT_REG_010100_000022, [companyId, partnerId])) {
    for (const nm of [o.partnerNm, o.aliasNm]) {
      const key = nm && normalizeName(nm);
      if (key && mine.has(key)) hits.set(`${key}|${o.partnerNm}`, { nm: mine.get(key), partnerNm: o.partnerNm });
    }
  }
  return [...hits.values()];
}

/** 시스템 메시지 + 최근 메시지 갱신 (트랜잭션 안) → 커밋 뒤 보낼 값 */
async function systemMsg(tx, { roomId, me, text }) {
  const msgId = await nextId(tx, 'TB_CHAT_MSG');
  await tx.query(Q.Query_W_Dawon_DLV_PRT_REG_010100_000013, [msgId, roomId, me, text, me, me]);
  await tx.query(Q.Query_W_Dawon_DLV_PRT_REG_010100_000015, [msgId, me, roomId]);
  return { roomId, msgId, text };
}
const emitMsg = (m, me) => emitToRoom(m.roomId, 'message:new', { msgId: m.msgId, roomId: m.roomId, sendUserId: me, sendDispNm: '', msgTypeCd: 'SYSTEM', msgCn: m.text, regDt: nowKst() });

/** 거래처 방 개설 (트랜잭션 안) — 개설자가 방장 */
async function openRoom(tx, { companyId, partnerId, partnerNm, userIds, me }) {
  const roomId = await nextId(tx, 'TB_CHAT_ROOM');
  await tx.query(Q.Query_W_Dawon_DLV_PRT_REG_010100_000011, [roomId, partnerNm, me, me]);
  const ids = [...new Set(userIds)];
  for (const id of ids) await tx.query(Q.Query_W_Dawon_DLV_PRT_REG_010100_000012, [roomId, id, id === me ? 'OWNER' : 'MEMBER', me, me]);
  await systemMsg(tx, { roomId, me, text: `${partnerNm} 거래처 대화방이 열렸습니다.` });
  await tx.query(Q.Query_W_Dawon_DLV_PRT_REG_010100_000014, [roomId, me, companyId, partnerId]);
  return { roomId, roomNm: partnerNm, userIds: ids };
}
const emitRoomCreated = (r) => r.userIds.forEach((id) => emitToUser(id, 'room:created', { roomId: r.roomId, roomTypeCd: 'PARTNER', roomNm: r.roomNm }));

/** 3.4 POST / — 거래처 등록 + 별칭 + 거래처 방 */
export async function create({ auth, company, input: v }) {
  const me = auth.userId;
  const { companyId } = company;
  assertBizNo(v.bizRegNo, null);
  const saved = await withTransactionRetry(async (tx) => {
    const { managers } = await lock(tx, { company, me });
    await assertNoDup(tx, companyId, v, null);
    await assertZone(tx, companyId, v.zoneId, null);
    const partnerId = await nextId(tx, 'TB_DLV_PARTNER');
    await tx.query(Q.Query_W_Dawon_DLV_PRT_REG_010100_000004, [
      partnerId, companyId, v.partnerTypeCd, v.partnerNm, v.bizRegNo, v.telNo, v.addr, v.addrDtl, v.zoneId, v.partnerMemo, me, me,
    ]);
    await addAliases(tx, { companyId, partnerId, partnerNm: v.partnerNm, names: v.addAliases, current: [], me });
    const room = await openRoom(tx, { companyId, partnerId, partnerNm: v.partnerNm, userIds: managers.map((m) => m.userId), me });
    return { partnerId, room };
  });
  emitRoomCreated(saved.room);
  kickGeoFill();
  return { partnerId: saved.partnerId, roomId: saved.room.roomId, geoYn: 'N', overlaps: await findOverlaps(companyId, saved.partnerId, me) };
}

/** 진행 중 배송이 있으면 막습니다 (사용 중지·유형 변경) */
async function assertNoOpenReq(tx, companyId, partnerId, what) {
  const [cnt] = await tx.query(Q.Query_W_Dawon_DLV_PRT_REG_010100_000021, [companyId, partnerId, partnerId]);
  const openReqCnt = Number(cnt.openReqCnt);
  if (openReqCnt > 0) {
    throw new AppError(CODE.CONFLICT, `진행 중인 배송이 ${openReqCnt}건 있어 ${what} 수 없습니다.`, { detailCd: 'OPEN_REQ', data: { openReqCnt } });
  }
}

/** 3.5 PUT / — 거래처 정보·별칭 수정, 또는 useYn 만 바꾸기 */
export async function update({ auth, company, partnerId, input, useYn }) {
  const me = auth.userId;
  const { companyId } = company;
  await withTransactionRetry(async (tx) => {
    const { row } = await lock(tx, { company, me, partnerId });
    const v = input ?? row;
    const nextUse = useYn ?? row.useYn;
    if (input) {
      assertBizNo(v.bizRegNo, row.bizRegNo);
      await assertNoDup(tx, companyId, v, partnerId);
      await assertZone(tx, companyId, v.zoneId, row.zoneId);
      if (v.partnerTypeCd !== row.partnerTypeCd) await assertNoOpenReq(tx, companyId, partnerId, '유형을 바꿀');
    }
    if (nextUse === 'N' && row.useYn === 'Y') await assertNoOpenReq(tx, companyId, partnerId, '사용을 중지할');
    await tx.query(Q.Query_W_Dawon_DLV_PRT_REG_010100_000005, [
      v.addr, v.addr, v.partnerTypeCd, v.partnerNm, v.bizRegNo, v.telNo, v.addr, v.addrDtl, v.zoneId, v.partnerMemo, nextUse, me, companyId, partnerId,
    ]);
    if (input) {
      for (const id of v.removeAliasIds) await tx.query(Q.Query_W_Dawon_DLV_PRT_REG_010100_000007, [me, companyId, partnerId, id]);
      if (v.addAliases.length) {
        const { aliases } = await readDetail(tx.query, companyId, partnerId, me);
        await addAliases(tx, { companyId, partnerId, partnerNm: v.partnerNm, names: v.addAliases, current: aliases.map((a) => a.aliasNm), me });
      }
    }
  });
  if (input) kickGeoFill();
  return { partnerId, overlaps: input ? await findOverlaps(companyId, partnerId, me) : [] };
}

async function addNotice(tx, { userId, title, cn, linkPgmId, refId, by }) {
  const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
  await tx.query(Q.Query_W_Dawon_DLV_PRT_REG_010100_000017, [noticeId, userId, title, cn, linkPgmId, refId, by, by]);
  return { userId, noticeId, noticeTitle: title };
}
const emitNotice = (n) => { if (n) emitToUser(n.userId, 'notice:new', { noticeId: n.noticeId, noticeTitle: n.noticeTitle }); };

/** 3.6 POST /members — 소속 사용자 초대. mobileNo(새 초대) 또는 userId(해제·거절한 사람 다시 초대, 역할 유지) */
export async function inviteMember({ auth, company, partnerId, mobileNo, userId: memberId, partnerRoleCd }) {
  const me = auth.userId;
  let userId = memberId;
  let userNmMasked = null;
  if (!userId) {
    const [user] = await query(Q.Query_W_Dawon_DLV_PRT_REG_010100_000008, [mobileHash(normalizeMobile(mobileNo))]);
    if (!user) return { joinedYn: 'N' };
    userId = user.userId;
    userNmMasked = maskName(user.userNm);
  }
  if (userId === me) throw new AppError(CODE.CONFLICT, '본인은 거래처 직원으로 초대할 수 없습니다.', { detailCd: 'SELF' });
  const notice = await withTransactionRetry(async (tx) => {
    const { row } = await lock(tx, { company, me, partnerId });
    if (row.useYn !== 'Y') throw new AppError(CODE.CONFLICT, '사용 중지된 거래처입니다.', { detailCd: 'NOT_USED' });
    const [cur] = await tx.query(Q.Query_W_Dawon_DLV_PRT_REG_010100_000019, [company.companyId, partnerId, userId]);
    if (memberId && (!cur || cur.joinStsCd === 'CANCELED' || cur.userStsCd !== 'ACTIVE')) throw new AppError(CODE.NOT_FOUND, '다시 초대할 수 있는 직원이 아닙니다.');
    if (cur?.joinStsCd === 'REQUESTED') throw new AppError(CODE.CONFLICT, '이미 초대해 수락을 기다리는 회원입니다.', { detailCd: 'ALREADY_REQUESTED' });
    if (isActive(cur)) throw new AppError(CODE.CONFLICT, '이미 이 거래처의 소속 직원입니다.', { detailCd: 'ALREADY_MEMBER' });
    const role = partnerRoleCd ?? cur.partnerRoleCd;
    await tx.query(Q.Query_W_Dawon_DLV_PRT_REG_010100_000009, [partnerId, userId, company.companyId, role, me, me]);
    return addNotice(tx, {
      userId, title: '거래처 소속 초대', cn: `"${row.companyNm}"에서 거래처 "${row.partnerNm}"의 ${ROLE_NM[role]}(으)로 초대했습니다. 받은 초대에서 수락해 주세요.`,
      linkPgmId: INBOX_PGM_ID, refId: partnerId, by: me,
    });
  });
  emitNotice(notice);
  return { joinedYn: 'Y', userNmMasked };
}

/** 3.7 PUT /members/remove — 소속 해제(거래처 방 퇴장) · 초대 취소 */
export async function removeMember({ auth, company, partnerId, userId }) {
  const me = auth.userId;
  const saved = await withTransactionRetry(async (tx) => {
    const { row, managers } = await lock(tx, { company, me, partnerId });
    const [cur] = await tx.query(Q.Query_W_Dawon_DLV_PRT_REG_010100_000019, [company.companyId, partnerId, userId]);
    if (!cur) throw new AppError(CODE.NOT_FOUND, '이 거래처의 소속 직원이 아닙니다.');
    const write = (sts) => tx.query(Q.Query_W_Dawon_DLV_PRT_REG_010100_000010, [sts, me, company.companyId, partnerId, userId]);
    if (cur.joinStsCd === 'REQUESTED') {
      await write('CANCELED');
      return { resultCd: 'CANCELED' };
    }
    if (!isActive(cur)) throw new AppError(CODE.CONFLICT, '이미 해제된 직원입니다.', { detailCd: 'NOT_ACTIVE' });
    await write('ACCEPTED');
    // 업체 사장·관리자를 겸하면 업체 쪽 참여자로 방에 남습니다
    let msg = null;
    if (row.roomId && !managers.some((m) => m.userId === userId)) {
      const left = await tx.query(Q.Query_W_Dawon_DLV_PRT_REG_010100_000020, [me, row.roomId, userId]);
      if (left.affectedRows) msg = await systemMsg(tx, { roomId: row.roomId, me, text: `${cur.userNm}님이 거래처 소속에서 제외되었습니다.` });
    }
    const notice = await addNotice(tx, { userId, title: '거래처 소속 해제', cn: `"${row.companyNm}"의 거래처 "${row.partnerNm}" 소속에서 해제되었습니다.`, linkPgmId: null, refId: partnerId, by: me });
    return { resultCd: 'DEACTIVATED', msg, notice };
  });
  if (saved.msg) {
    const { roomId } = saved.msg;
    const left = { roomId, userIds: [userId], newOwnerUserId: null };
    removeUserFromRoom(userId, roomId);
    emitMsg(saved.msg, me);
    emitToRoom(roomId, 'room:member-left', left);
    emitToUser(userId, 'room:member-left', left);
  }
  emitNotice(saved.notice);
  return { resultCd: saved.resultCd };
}

/** 3.8 POST /room — 거래처 방이 없으면 만들고, 있으면 내가(나중에 합류한 사장·관리자) 참여 */
export async function openOrJoinRoom({ auth, company, partnerId }) {
  const me = auth.userId;
  const saved = await withTransactionRetry(async (tx) => {
    const { row, managers, actor } = await lock(tx, { company, me, partnerId });
    const { partner, members } = await readDetail(tx.query, company.companyId, partnerId, me);
    if (!row.roomId) {
      const userIds = [...managers, ...members.filter(isActive)].map((m) => m.userId);
      return { resultCd: 'CREATED', room: await openRoom(tx, { companyId: company.companyId, partnerId, partnerNm: row.partnerNm, userIds, me }) };
    }
    if (partner.myRoomYn === 'Y') return { resultCd: 'ALREADY', room: { roomId: row.roomId } };
    await tx.query(Q.Query_W_Dawon_DLV_PRT_REG_010100_000012, [row.roomId, me, 'MEMBER', me, me]);
    const msg = await systemMsg(tx, { roomId: row.roomId, me, text: `${actor.userNm}님이 들어왔습니다.` });
    return { resultCd: 'JOINED', room: { roomId: row.roomId, roomNm: row.partnerNm, userIds: [me] }, msg };
  });
  if (saved.resultCd !== 'ALREADY') emitRoomCreated(saved.room);
  if (saved.msg) emitMsg(saved.msg, me);
  return { resultCd: saved.resultCd, roomId: saved.room.roomId };
}
