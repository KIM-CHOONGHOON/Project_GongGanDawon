// Service_W_Dawon_CHT_ROM_LST_010000 — 대화방 목록 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_LST_010000 (대화방 목록).md §3
// 자기 Query 파일만 호출합니다. 이 화면은 소켓 이벤트를 받기만 하고 보내지 않습니다.
import { query } from '../../../../../common/db.js';
import * as Q from '../../../../../queries/web/user/dawon/cht/Query_W_Dawon_CHT_ROM_LST_010000.js';

const TAB_OF = { PARTNER: 'WORK', COMPANY: 'WORK', DIRECT: 'PERSONAL', GROUP: 'PERSONAL', STAFF: 'STAFF' };

/** 최근 메시지 미리보기 — 파일·업무·배송은 글자 대신 표시 */
function previewOf(typeCd, cn) {
  if (!typeCd) return '';
  if (typeCd === 'FILE') return '[파일]';
  if (typeCd === 'TASK') return '[업무]';
  if (typeCd === 'DLV') return '[배송]';
  const text = String(cn ?? '').replace(/\s+/g, ' ').trim();
  return text.length > 50 ? `${text.slice(0, 50)}…` : text;
}

/** 방 표시 이름 — 1:1 은 상대 표시 이름, 그 밖에는 방 이름 */
function roomNameOf(r) {
  const isOneToOne = r.roomTypeCd === 'DIRECT' || (r.roomTypeCd === 'STAFF' && !r.roomNm);
  if (isOneToOne) return r.peerDispNm || '대화 상대 없음';
  return r.roomNm || '이름 없는 대화방';
}

/** 3. GET / — 내 대화방 목록 + 탭별 안 읽은 수 */
export async function getList({ auth, tabCd, keyword }) {
  const kw = keyword ? `%${keyword.replace(/[\\%_]/g, (c) => `\\${c}`)}%` : null;
  const isStaffYn = auth.userTypeCd === 'STAFF' ? 'Y' : 'N';
  const [rows, unreadRows] = await Promise.all([
    query(Q.Query_W_Dawon_CHT_ROM_LST_010000_000001, [
      auth.userId,
      tabCd, tabCd, tabCd, tabCd,
      kw, kw, kw, kw, isStaffYn, kw,
    ]),
    query(Q.Query_W_Dawon_CHT_ROM_LST_010000_000002, [auth.userId, auth.userId]),
  ]);

  const rooms = rows.map((r) => ({
    roomId: r.roomId,
    roomTypeCd: r.roomTypeCd,
    roomNm: roomNameOf(r),
    oneToOneYn: r.roomTypeCd === 'DIRECT' || (r.roomTypeCd === 'STAFF' && !r.roomNm) ? 'Y' : 'N',
    peerLeftYn: r.peerLeaveYn === 'Y' ? 'Y' : 'N',
    mbrCnt: Number(r.mbrCnt),
    lastMsgCn: previewOf(r.lastMsgTypeCd, r.lastMsgCn),
    lastMsgDt: r.lastMsgDt || r.regDt,
    unreadCnt: Number(r.unreadCnt),
    alertTaskCnt: Number(r.alertTaskCnt),
    notiLevelCd: r.notiLevelCd,
  }));

  const tabUnread = { ALL: 0, WORK: 0, PERSONAL: 0, STAFF: 0 };
  let totalUnreadMsgCnt = 0;
  for (const u of unreadRows) {
    const cnt = Number(u.roomCnt);
    tabUnread.ALL += cnt;
    const tab = TAB_OF[u.roomTypeCd];
    if (tab) tabUnread[tab] += cnt;
    totalUnreadMsgCnt += Number(u.msgCnt || 0);
  }
  return { tabCd, rooms, tabUnread, totalUnreadMsgCnt };
}
