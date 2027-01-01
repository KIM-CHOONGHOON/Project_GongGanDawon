// Service_W_Dawon_CHT_ROM_LST_510000 — 전체 대화방 목록 (WEB 관리자, 조회만)
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_LST_510000 (전체 대화방 목록).md §3 · 2027-01-01 작성 (D-67)
import { query } from '../../../../../common/db.js';
import { codeNamer, codesOf } from '../../../../../common/code.js';
import { assertStaff, limitOf } from '../../../../../common/adminInput.js';
import * as Q from '../../../../../queries/web/admin/dawon/cht/Query_W_Dawon_CHT_ROM_LST_510000.js';

const TYPES = ['DIRECT', 'GROUP', 'STAFF']; // 배송 방 종류는 쓰지 않음 (D-53)

/** 3.1 대화방 목록 */
export async function getList({ auth, roomTypeCd, closedYn, fromDt, toDt, keyword, sort, ...paging }) {
  await assertStaff(auth);
  const like = keyword ? `%${keyword}%` : null;
  const p = [closedYn, roomTypeCd, roomTypeCd, fromDt, fromDt, toDt, toDt, like, like, like];
  const [rows, [cnt], codes] = await Promise.all([
    query(Q.Query_W_Dawon_CHT_ROM_LST_510000_000001, [...p, sort, sort, ...limitOf(paging)]), query(Q.Query_W_Dawon_CHT_ROM_LST_510000_000002, p), codesOf('ROOM_TYPE'),
  ]);
  const roomTypes = codes.filter((c) => TYPES.includes(c.dtlCd));
  const typeNm = (cd) => roomTypes.find((c) => c.dtlCd === cd)?.dtlNm ?? cd;
  return { ...paging, roomTypes, totalCnt: Number(cnt.totalCnt), rooms: rows.map((r) => ({ ...r, roomTypeNm: typeNm(r.roomTypeCd), mbrCnt: Number(r.mbrCnt), msgCnt: Number(r.msgCnt), openTaskCnt: Number(r.openTaskCnt) })) };
}

/** 3.2 참여자 */
export async function getMembers({ auth, roomId }) {
  await assertStaff(auth);
  const [rows, roleNm] = await Promise.all([query(Q.Query_W_Dawon_CHT_ROM_LST_510000_000003, [roomId]), codeNamer('ROOM_ROLE')]);
  return { members: rows.map((m) => ({ ...m, roomRoleNm: roleNm(m.roomRoleCd) })) };
}
