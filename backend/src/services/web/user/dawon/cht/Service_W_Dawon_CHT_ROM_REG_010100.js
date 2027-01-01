// Service_W_Dawon_CHT_ROM_REG_010100 — 1대1 및 N대N 대화방 개설 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_REG_010100 (1대1 및 N대N 대화방 개설).md §3
// 자기 Query 파일만 호출합니다. 개설은 한 트랜잭션, 소켓 발신(room:created)은 커밋 뒤에 합니다.
// 방 종류는 서버가 정합니다(F-11, D-32):
//   - 공간다원 직원이 회원을 고르면 STAFF(직원 상담방) — 친구 조건 없음, 1명이면 1:1(방 이름 없음)
//   - 그 밖에는 친구만: 1명 DIRECT, 2명 이상 GROUP / 그룹 전체(grpId)는 GROUP(그룹장·관리자가 열고 수락 회원만 참여)
import { query, withTransaction } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { AppError, CODE } from '../../../../../common/response.js';
import { msgError } from '../../../../../common/message.js';
import { emailHash, maskEncrypted, mobileHash, normalizeEmail, normalizeMobile } from '../../../../../common/crypto.js';
import { emitToUser } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/user/dawon/cht/Query_W_Dawon_CHT_ROM_REG_010100.js';

const isStaff = (auth) => auth.userTypeCd === 'STAFF';

/** GET /candidates — 대화 상대 후보(내 친구). 직원이면 회원 검색을 함께 쓸 수 있다고 알려 줍니다 */
export async function getCandidates({ auth }) {
  const rows = await query(Q.Query_W_Dawon_CHT_ROM_REG_010100_000009, [auth.userId]);
  return {
    staffYn: isStaff(auth) ? 'Y' : 'N',
    friends: rows.map((r) => ({ userId: r.userId, dispNm: r.dispNm, favoriteYn: r.favoriteYn })),
  };
}

/** POST /users/search — 직원 회원 검색 (이름·대화명 2자 이상 부분 일치 / 이메일·휴대전화 전체 일치) */
export async function searchUsers({ auth, keyword }) {
  if (!isStaff(auth)) throw new AppError(CODE.FORBIDDEN, '공간다원 직원만 회원을 검색할 수 있습니다.', { detailCd: 'STAFF_ONLY' });
  const kw = keyword.trim();
  let like = null;
  let eHash = null;
  let mHash = null;
  const digits = normalizeMobile(kw);
  if (kw.includes('@')) eHash = emailHash(normalizeEmail(kw));
  else if (/^[0-9\-\s]+$/.test(kw) && /^01\d{8,9}$/.test(digits)) mHash = mobileHash(digits);
  else if ([...kw].length >= 2) like = `%${kw.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
  else throw new AppError(CODE.BAD_REQUEST, '이름은 2자 이상, 이메일·휴대전화는 전체를 입력해 주세요.');

  const rows = await query(Q.Query_W_Dawon_CHT_ROM_REG_010100_000008, [auth.userId, like, like, like, eHash, eHash, mHash, mHash]);
  return {
    users: rows.map((r) => ({
      userId: r.userId, // 화면에는 표시하지 않음 (개설 요청에만 씀)
      userNm: r.userNm,
      nickNm: r.nickNm,
      userTypeCd: r.userTypeCd,
      emailMasked: maskEncrypted(r.emailEnc, 'EMAIL'),
    })),
  };
}

/** 1:1 중복 방지 키 — 작은 회원번호_큰 회원번호 */
function directKeyOf(a, b) {
  return a < b ? `${a}_${b}` : `${b}_${a}`;
}

/** 여러 명 방 기본 이름 — 내 이름 + 상대 이름들, 100자 이내 */
function defaultRoomNm(names) {
  let s = names.join(', ');
  if ([...s].length > 100) s = `${[...s].slice(0, 97).join('')}...`;
  return s;
}

/**
 * POST / — 대화방 개설
 * input: { userIds[] | grpId, roomNm, myRoomNickNm }
 * output: { roomId, roomTypeCd, isExisting }
 */
export async function create({ auth, userIds, grpId, roomNm, myRoomNickNm }) {
  const me = auth.userId;
  const created = await withTransaction(async (tx) => {
    let roomTypeCd;
    let memberIds;
    let directKey = null;
    let grpIdVal = null;
    let grpNm = null;

    if (grpId) {
      // 그룹 전체 — 내가 수락 회원이어야 하고, 수락 회원만 참여자
      const rows = await tx.query(Q.Query_W_Dawon_CHT_ROM_REG_010100_000004, [grpId]);
      const mine = rows.find((r) => r.userId === me);
      if (!mine) {
        throw new AppError(CODE.FORBIDDEN, '내가 수락한 그룹만 대화방을 열 수 있습니다.', { detailCd: 'NOT_GROUP_MEMBER' });
      }
      // 그룹 전체 대화방은 그룹장·관리자만 (2027-01-01, D-64)
      if (!['OWNER', 'ADMIN'].includes(mine.grpRoleCd)) throw await msgError(CODE.FORBIDDEN, 'MBR_E_0016');
      memberIds = rows.map((r) => r.userId).filter((id) => id !== me);
      if (!memberIds.length) throw new AppError(CODE.BAD_REQUEST, '그룹에 대화할 회원이 없습니다.');
      roomTypeCd = 'GROUP';
      grpIdVal = grpId;
      grpNm = rows[0].grpNm;
    } else {
      memberIds = [...new Set(userIds)].filter((id) => id !== me);
      if (!memberIds.length) throw new AppError(CODE.BAD_REQUEST, '대화할 회원을 골라 주세요.');
      if (isStaff(auth)) {
        roomTypeCd = 'STAFF';
      } else {
        const friends = await tx.query(Q.Query_W_Dawon_CHT_ROM_REG_010100_000007, [me, memberIds.join(',')]);
        const ok = new Set(friends.map((r) => r.friendUserId));
        const notFriendUserIds = memberIds.filter((id) => !ok.has(id));
        if (notFriendUserIds.length) {
          throw new AppError(CODE.FORBIDDEN, '친구인 회원과만 대화방을 열 수 있습니다.', { detailCd: 'NOT_FRIEND', data: { notFriendUserIds } });
        }
        roomTypeCd = memberIds.length === 1 ? 'DIRECT' : 'GROUP';
      }
    }

    // 대상·본인 확인 (ACTIVE)
    const users = await tx.query(Q.Query_W_Dawon_CHT_ROM_REG_010100_000011, [[me, ...memberIds].join(',')]);
    const byId = new Map(users.map((u) => [u.userId, u]));
    const missing = memberIds.filter((id) => !byId.has(id));
    if (missing.length || !byId.has(me)) {
      throw new AppError(CODE.NOT_FOUND, '대화할 수 없는 회원이 있습니다.', { detailCd: 'USER_NOT_FOUND' });
    }
    const myNm = myRoomNickNm || byId.get(me).dispNm;
    const oneToOne = (roomTypeCd === 'DIRECT' || roomTypeCd === 'STAFF') && memberIds.length === 1;

    // 1:1 기존 방이면 그 방으로 (퇴장한 참여자는 다시 입장)
    let existingId = null;
    if (roomTypeCd === 'DIRECT') {
      directKey = directKeyOf(me, memberIds[0]);
      const [hit] = await tx.query(Q.Query_W_Dawon_CHT_ROM_REG_010100_000001, [directKey]);
      if (hit && hit.delYn === 'Y') {
        throw new AppError(CODE.CONFLICT, '운영이 종료된 1:1 대화방이 있어 새로 열 수 없습니다.', { detailCd: 'ROOM_CLOSED' });
      }
      existingId = hit?.roomId ?? null;
    } else if (roomTypeCd === 'STAFF' && oneToOne) {
      const [hit] = await tx.query(Q.Query_W_Dawon_CHT_ROM_REG_010100_000010, [me, memberIds[0]]);
      existingId = hit?.roomId ?? null;
    }
    if (existingId) {
      await tx.query(Q.Query_W_Dawon_CHT_ROM_REG_010100_000003, [existingId, me, 'MEMBER', myRoomNickNm || null, me, me]);
      await tx.query(Q.Query_W_Dawon_CHT_ROM_REG_010100_000003, [existingId, memberIds[0], 'MEMBER', null, me, me]);
      return { roomId: existingId, roomTypeCd, isExisting: true, memberIds };
    }

    // 새 방
    const roomId = await nextId(tx, 'TB_CHAT_ROOM');
    let nm = null;
    if (!oneToOne) nm = roomNm || grpNm || defaultRoomNm([byId.get(me).dispNm, ...memberIds.map((id) => byId.get(id).dispNm)]);
    await tx.query(Q.Query_W_Dawon_CHT_ROM_REG_010100_000002, [roomId, roomTypeCd, nm, directKey, grpIdVal, me, me]);
    await tx.query(Q.Query_W_Dawon_CHT_ROM_REG_010100_000003, [roomId, me, 'OWNER', myRoomNickNm || null, me, me]);
    for (const id of memberIds) {
      await tx.query(Q.Query_W_Dawon_CHT_ROM_REG_010100_000003, [roomId, id, 'MEMBER', null, me, me]);
    }
    const msgId = await nextId(tx, 'TB_CHAT_MSG');
    const text = roomTypeCd === 'STAFF' ? `${myNm}님이 공간다원 상담 대화방을 열었습니다.` : `${myNm}님이 대화방을 열었습니다.`;
    await tx.query(Q.Query_W_Dawon_CHT_ROM_REG_010100_000005, [msgId, roomId, me, text, me, me]);
    await tx.query(Q.Query_W_Dawon_CHT_ROM_REG_010100_000006, [msgId, me, roomId]);
    return { roomId, roomTypeCd, isExisting: false, memberIds };
  });

  // 커밋 뒤 발신 — 새 방만
  if (!created.isExisting) {
    for (const id of [me, ...created.memberIds]) {
      emitToUser(id, 'room:created', { roomId: created.roomId, roomTypeCd: created.roomTypeCd });
    }
  }
  return { roomId: created.roomId, roomTypeCd: created.roomTypeCd, isExisting: created.isExisting };
}
