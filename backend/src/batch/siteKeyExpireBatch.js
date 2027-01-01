// 사이트 키 만료 알림·만료 처리 — 공통 인프라 (2027-01-01, D-66, docs/Design/13_SYS_AUTH_SITE.md)
// 매일 09:00 과 서버를 켠 1분 뒤에 실행합니다. 만료 30·7·1일 전과 만료된 때 담당 직원과 직원 관리자에게 알립니다.
// 비밀값은 읽지 않습니다. 알림에는 사이트 이름, 키 이름, 만료 일시만 넣습니다.
import { query, withTransactionRetry } from '../common/db.js';
import { nextId } from '../common/idGenerator.js';
import { msg } from '../common/message.js';
import { dueAlert } from '../common/siteKeyRule.js';
import { emitNotices } from '../socket/socketServer.js';

const SQL_TARGETS = `
  SELECT K.SITE_KEY_ID AS siteKeyId
    FROM TB_SITE_KEY K
    JOIN TB_SITE S ON S.SITE_ID = K.SITE_ID AND S.DEL_YN = 'N'
   WHERE K.DEL_YN = 'N' AND K.KEY_STS_CD = 'ACTIVE' AND K.EXPIRE_DT IS NOT NULL
     AND K.EXPIRE_DT <= DATE_ADD(NOW(), INTERVAL K.ALERT_DAYS DAY)
   ORDER BY K.EXPIRE_DT`;
const SQL_LOCK = `
  SELECT K.KEY_NM AS keyNm, K.EXPIRE_DT AS expireDt, K.ALERT_DAYS AS alertDays, K.LAST_ALERT_DT AS lastAlertDt, NOW() AS nowDt,
         S.SITE_NM AS siteNm, S.MGR_USER_ID AS mgrUserId
    FROM TB_SITE_KEY K
    JOIN TB_SITE S ON S.SITE_ID = K.SITE_ID
   WHERE K.SITE_KEY_ID = ? AND K.DEL_YN = 'N' AND K.KEY_STS_CD = 'ACTIVE' AND K.EXPIRE_DT IS NOT NULL
     FOR UPDATE`;
const SQL_RECEIVERS = `
  SELECT USER_ID AS userId FROM TB_USER
   WHERE USER_TYPE_CD = 'STAFF' AND USER_STS_CD = 'ACTIVE' AND DEL_YN = 'N' AND (USER_ROLE_CD = 'ADMIN' OR USER_ID = ?)`;
const SQL_MARK = `
  UPDATE TB_SITE_KEY SET LAST_ALERT_DT = NOW(), KEY_STS_CD = ?, MOD_DT = MOD_DT WHERE SITE_KEY_ID = ?`;
const SQL_NOTICE = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, READ_YN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'SYSTEM', ?, ?, 'W_Dawon_SYS_SIT_MNG_520000', 'N', 'SYSTEM', 'SYSTEM')`;
const at = (dt) => Date.parse(`${dt.replace(' ', 'T')}+09:00`);

async function handle(siteKeyId) {
  return withTransactionRetry(async (tx) => {
    const [k] = await tx.query(SQL_LOCK, [siteKeyId]);
    const due = k ? dueAlert({ expireAt: at(k.expireDt), alertDays: Number(k.alertDays), lastAlertAt: k.lastAlertDt ? at(k.lastAlertDt) : null, now: at(k.nowDt) }) : null;
    if (due === null) return null;
    const title = due === 0 ? await msg('SYS_I_0009', k.keyNm) : await msg('SYS_I_0008', k.keyNm, due);
    const cn = await msg('SYS_I_0010', k.siteNm, k.keyNm, k.expireDt.slice(0, 16));
    const notices = [];
    for (const r of await tx.query(SQL_RECEIVERS, [k.mgrUserId])) {
      const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
      await tx.query(SQL_NOTICE, [noticeId, r.userId, title, cn]);
      notices.push({ userId: r.userId, noticeId, noticeTitle: title });
    }
    await tx.query(SQL_MARK, [due === 0 ? 'EXPIRED' : 'ACTIVE', siteKeyId]);
    return { expired: due === 0, notices };
  });
}

/** 한 번 실행 — { alertCnt, expiredCnt } */
export async function runSiteKeyExpire() {
  const out = { alertCnt: 0, expiredCnt: 0 };
  for (const { siteKeyId } of await query(SQL_TARGETS)) {
    const r = await handle(siteKeyId);
    if (!r) continue;
    if (r.expired) out.expiredCnt += 1; else out.alertCnt += 1;
    emitNotices(r.notices);
  }
  return out;
}

async function runSafely() {
  try {
    const { alertCnt, expiredCnt } = await runSiteKeyExpire();
    if (alertCnt || expiredCnt) console.log(`[SITE_KEY] 만료 예정 알림 ${alertCnt}건, 만료 처리 ${expiredCnt}건`);
  } catch (err) {
    console.error('[SITE_KEY] 만료 확인 실패:', err.code || err.message);
  }
}

/** 예약 시작 (server.js 에서 한 번) */
export function startSiteKeyExpire() {
  const wait = () => { const n = new Date(); const t = new Date(n); t.setHours(9, 0, 0, 0); if (t <= n) t.setDate(t.getDate() + 1); return t - n; };
  const daily = () => setTimeout(() => { runSafely().finally(daily); }, wait()).unref();
  setTimeout(runSafely, 60 * 1000).unref();
  daily();
}
