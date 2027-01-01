// 통합 시험 자료 — 시험 DB 안에만 만듭니다 (2027-01-01, D-69)
// 회원 t40~t44@example.test: 0 가방장 · 1 나담당 · 2 다참석 · 3 라외부(6단계부터 직원) · 4 마추가(6단계부터 직원 관리자)
import { C, PW, query } from './lib.mjs';
export const ids = [1, 2, 3, 4, 5].map((i) => '90000000000000' + i);
export const R = 'R900000001',
  R2 = 'R900000002',
  R3 = 'R900000003',
  G = 'G900000001',
  G2 = 'G900000002',
  G3 = 'G900000003';
/** 회원 5명과 그룹 대화방 1개 */
export async function makeMembers() {
  const h = await C.hashPassword(PW);
  const nm = ['가방장', '나담당', '다참석', '라외부', '마추가'],
    nick = [null, '나나', null, null, null];
  for (let i = 0; i < 5; i++)
    await query(
      `INSERT INTO TB_USER (USER_ID,EMAIL_ENC,EMAIL_HASH,MOBILE_ENC,MOBILE_HASH,PWD_HASH,USER_NM,NICK_NM,FRIEND_CD,REG_USER_ID,MOD_USER_ID) VALUES (?,?,?,?,?,?,?,?,?,'SYSTEM','SYSTEM')`,
      [ids[i], C.encrypt(`t4${i}@example.test`), C.emailHash(`t4${i}@example.test`), C.encrypt('0100000910' + i), C.mobileHash('0100000910' + i), h, nm[i], nick[i], 'TST4000' + i],
    );
  await query(`INSERT INTO TB_CHAT_ROOM (ROOM_ID,ROOM_NM,ROOM_TYPE_CD,REG_USER_ID,MOD_USER_ID) VALUES (?,'시험 대화방','GROUP','SYSTEM','SYSTEM')`, [R]);
  for (const [u, o] of [
    [0, 'OWNER'],
    [1, 'MEMBER'],
    [2, 'MEMBER'],
  ])
    await query(`INSERT INTO TB_CHAT_ROOM_MBR (ROOM_ID,USER_ID,ROOM_ROLE_CD,JOIN_DT,REG_USER_ID,MOD_USER_ID) VALUES (?,?,?,NOW(),'SYSTEM','SYSTEM')`, [R, ids[u], o]);
}
/** makeMembers + 1:1 대화방 (일정 시험) */
export async function makeTaskRooms() {
  await makeMembers();
  await query('UPDATE TB_USER SET NICK_NM=NULL');
  await query(`INSERT INTO TB_CHAT_ROOM (ROOM_ID,ROOM_TYPE_CD,DIRECT_KEY,REG_USER_ID,MOD_USER_ID) VALUES (?,'DIRECT','t4key','SYSTEM','SYSTEM')`, [R2]);
  for (const [r, u, o] of [
    [R2, 0, 'OWNER'],
    [R2, 1, 'MEMBER'],
  ])
    await query(`INSERT INTO TB_CHAT_ROOM_MBR (ROOM_ID,USER_ID,ROOM_ROLE_CD,JOIN_DT,REG_USER_ID,MOD_USER_ID) VALUES (?,?,?,NOW(),'SYSTEM','SYSTEM')`, [r, ids[u], o]);
}
/** makeMembers + 직원·직원 관리자 */
export async function makeStaff() {
  await makeMembers();
  await query("UPDATE TB_USER SET USER_TYPE_CD='STAFF',USER_ROLE_CD='ADMIN' WHERE USER_ID=?", [ids[4]]);
  await query("UPDATE TB_USER SET USER_TYPE_CD='STAFF' WHERE USER_ID=?", [ids[3]]);
}
/** makeStaff + 대화방 3종·그룹 3개 */
export async function makeRooms() {
  await makeStaff();
  const m = (r, u, o, d) =>
    query(`INSERT INTO TB_CHAT_ROOM_MBR (ROOM_ID,USER_ID,ROOM_ROLE_CD,JOIN_DT,REG_USER_ID,MOD_USER_ID) VALUES (?,?,?,DATE_SUB(NOW(),INTERVAL ? HOUR),'SYSTEM','SYSTEM')`, [
      r,
      ids[u],
      o,
      d,
    ]);
  await query(`UPDATE TB_CHAT_ROOM_MBR SET JOIN_DT=DATE_SUB(NOW(),INTERVAL 5 HOUR) WHERE ROOM_ID=? AND USER_ID=?`, [R, ids[2]]);
  await query(`INSERT INTO TB_CHAT_ROOM (ROOM_ID,ROOM_TYPE_CD,DIRECT_KEY,REG_USER_ID,MOD_USER_ID) VALUES (?,'DIRECT','t8key','SYSTEM','SYSTEM')`, [R2]);
  await m(R2, 0, 'OWNER', 3);
  await m(R2, 1, 'MEMBER', 2);
  await query(`INSERT INTO TB_CHAT_ROOM (ROOM_ID,ROOM_TYPE_CD,ROOM_NM,REG_USER_ID,MOD_USER_ID) VALUES (?,'STAFF','시험 상담방','SYSTEM','SYSTEM')`, [R3]);
  await m(R3, 3, 'OWNER', 3);
  await m(R3, 2, 'MEMBER', 2);
  const g = (id, nm, u, role, j) =>
    query(`INSERT INTO TB_MEMBER_GROUP (GRP_ID,USER_ID,GRP_NM,GRP_TYPE_CD,GRP_ROLE_CD,JOIN_STS_CD,REG_USER_ID,MOD_USER_ID) VALUES (?,?,?,'CLUB',?,?,'SYSTEM','SYSTEM')`, [
      id,
      ids[u],
      nm,
      role,
      j,
    ]);
  await g(G, '시험모임', 0, 'OWNER', 'ACCEPTED');
  await g(G, '시험모임', 1, 'MEMBER', 'ACCEPTED');
  await g(G, '시험모임', 2, 'MEMBER', 'REQUESTED');
  await g(G2, '시험혼자', 0, 'OWNER', 'ACCEPTED');
  await g(G3, '시험대기', 0, 'OWNER', 'REQUESTED');
  await g(G3, '시험대기', 1, 'MEMBER', 'ACCEPTED');
  await query(
    "INSERT INTO TB_CHAT_MSG (MSG_ID,ROOM_ID,SEND_USER_ID,MSG_TYPE_CD,MSG_CN,REG_USER_ID,MOD_USER_ID) VALUES ('M900000000001',?,?,'TEXT','비밀대화내용','SYSTEM','SYSTEM')",
    [R, ids[0]],
  );
  await query("UPDATE TB_CHAT_ROOM SET LAST_MSG_ID='M900000000001',LAST_MSG_DT=NOW() WHERE ROOM_ID=?", [R]);
}
/** 친구 관계 두 행 */
const addFriend = (a, b, sa, sb, src = 'CODE') =>
  Promise.all(
    [
      [a, b, sa],
      [b, a, sb],
    ]
      .filter((x) => x[2])
      .map(([x, y, s]) =>
        query(`INSERT INTO TB_USER_FRIEND (USER_ID,FRIEND_USER_ID,FRIEND_STS_CD,FRIEND_SRC_CD,REQ_DT,ACCEPT_DT,REG_USER_ID,MOD_USER_ID) VALUES (?,?,?,?,NOW(),?,?,?)`, [
          ids[x],
          ids[y],
          s,
          src,
          s === 'ACCEPTED' ? new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 19).replace('T', ' ') : null,
          ids[a],
          ids[a],
        ]),
      ),
  );
/** makeRooms + 친구·초대·오래된 가입 요청 */
export async function makeRelations() {
  await makeRooms();
  await addFriend(0, 1, 'ACCEPTED', 'ACCEPTED');
  await addFriend(0, 2, 'REQUESTED', 'REJECTED');
  await addFriend(0, 3, 'REQUESTED', 'BLOCKED');
  await addFriend(1, 2, 'ACCEPTED', 'ACCEPTED', 'INVITE');
  await addFriend(2, 4, 'ACCEPTED', 'ACCEPTED');
  const I = (n, u, t, s, d, j = null, r = null) =>
    query(
      `INSERT INTO TB_USER_INVITE (INVITE_ID,INVITE_CD,INVITER_USER_ID,INVITE_TYPE_CD,REF_ID,EXPIRE_DT,INVITE_STS_CD,JOIN_USER_ID,REG_USER_ID,MOD_USER_ID) VALUES (?,?,?,?,?,DATE_ADD(NOW(),INTERVAL ? DAY),?,?,?,?)`,
      ['IV900000000' + n, 'T9T9T9T' + n, ids[u], t, r, d, s, j, ids[u], ids[u]],
    );
  await I(1, 0, 'FRIEND', 'ISSUED', 5);
  await I(2, 0, 'GROUP', 'ISSUED', 5, null, G);
  await I(3, 0, 'FRIEND', 'ISSUED', -1);
  await I(4, 0, 'FRIEND', 'JOINED', 5, ids[1]);
  await I(5, 1, 'FRIEND', 'CANCELED', 5);
  const old = (g, u, d) =>
    query(
      "UPDATE TB_MEMBER_GROUP SET JOIN_STS_CD='REQUESTED',REG_USER_ID=?,MOD_USER_ID=?,MOD_DT=DATE_SUB(NOW(),INTERVAL ? DAY),REG_DT=DATE_SUB(NOW(),INTERVAL 40 DAY) WHERE GRP_ID=? AND USER_ID=?",
      [ids[0], ids[0], d, g, ids[u]],
    );
  await old(G, 2, 35);
  await old(G3, 1, 10);
  await query(
    `INSERT INTO TB_MEMBER_GROUP (GRP_ID,USER_ID,GRP_NM,GRP_TYPE_CD,GRP_ROLE_CD,JOIN_STS_CD,REG_USER_ID,MOD_USER_ID,MOD_DT) VALUES (?,?,'시험혼자','CLUB','MEMBER','REQUESTED',?,?,DATE_SUB(NOW(),INTERVAL 45 DAY))`,
    [G2, ids[1], ids[0], ids[0]],
  );
}
