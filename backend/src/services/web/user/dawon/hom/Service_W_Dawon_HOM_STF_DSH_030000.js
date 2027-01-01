// Service_W_Dawon_HOM_STF_DSH_030000 — 직원 전용 홈 (WEB 직원 전용 영역)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_STF_DSH_030000 (직원 전용 홈).md §3
// 자기 Query 파일만 호출합니다. 조회만 하므로 트랜잭션을 쓰지 않습니다.
import { query } from '../../../../../common/db.js';
import { AppError, CODE } from '../../../../../common/response.js';
import * as Q from '../../../../../queries/web/user/dawon/hom/Query_W_Dawon_HOM_STF_DSH_030000.js';

const USER_TYPES = ['GENERAL', 'STAFF', 'PLATFORM_PARTNER'];
const SMS_DAYS = 7;

/** 'YYYY-MM-DD' 에 days 를 더한 날짜 (UTC 계산이라 시간대 영향 없음) */
function addDays(ymd, days) {
  const d = new Date(`${ymd}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** 지금 시각 (KST) 'YYYY-MM-DD HH:mm:ss' */
export function nowKst() {
  return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 19).replace('T', ' ');
}

/** 3.1 직원 전용 홈 — auth: req.auth, baseDt: 'YYYY-MM-DD' */
export async function getStaffHome({ auth, baseDt }) {
  // Service 재확인 — 화면 권한과 별개로 공간다원 직원만 (MD §1 접근 권한)
  if (auth?.userTypeCd !== 'STAFF') {
    throw new AppError(CODE.FORBIDDEN, '공간다원 직원만 볼 수 있습니다.', { detailCd: 'STAFF_ONLY' });
  }

  const [memberRows, smsRows, keyRows, notices, unassignedRows] = await Promise.all([
    query(Q.Query_W_Dawon_HOM_STF_DSH_030000_000001, [baseDt, baseDt]),
    query(Q.Query_W_Dawon_HOM_STF_DSH_030000_000002, [baseDt, baseDt]),
    query(Q.Query_W_Dawon_HOM_STF_DSH_030000_000003),
    query(Q.Query_W_Dawon_HOM_STF_DSH_030000_000004),
    query(Q.Query_W_Dawon_HOM_STF_DSH_030000_000005),
  ]);

  const byType = USER_TYPES.map((userTypeCd) => {
    const row = memberRows.find((r) => r.userTypeCd === userTypeCd);
    return { userTypeCd, cnt: Number(row?.cnt ?? 0) };
  });
  const todayJoinCnt = memberRows.reduce((sum, r) => sum + Number(r.todayJoinCnt ?? 0), 0);

  // 빈 날짜는 0 으로 채워 7일을 모두 돌려줍니다 (오래된 날부터)
  const days = [];
  for (let i = SMS_DAYS - 1; i >= 0; i -= 1) {
    const dt = addDays(baseDt, -i);
    const row = smsRows.find((r) => r.dt === dt);
    days.push({
      dt,
      sentCnt: Number(row?.sentCnt ?? 0),
      failedCnt: Number(row?.failedCnt ?? 0),
      blockedCnt: Number(row?.blockedCnt ?? 0),
    });
  }

  const k = keyRows[0] ?? {};
  return {
    baseDt,
    serverDt: nowKst(),
    members: { byType, todayJoinCnt },
    sms: { days },
    keys: {
      expire30Cnt: Number(k.expire30Cnt ?? 0),
      expire7Cnt: Number(k.expire7Cnt ?? 0),
      expiredCnt: Number(k.expiredCnt ?? 0),
    },
    unassignedPgmCnt: Number(unassignedRows[0]?.cnt ?? 0),
    notices: notices.map((n) => ({
      homNoticeId: n.homNoticeId,
      noticeTitle: n.noticeTitle,
      noticeCn: n.noticeCn,
      postStartDt: n.postStartDt,
      pinYn: n.pinYn,
    })),
  };
}
