// 배송 정보 전달 — 공통 인프라 (2026-12-27, D-49)
// 로그인한 기기에 푸시를 먼저 보내고, 하나도 성공하지 못하면 업체가 문자를 켰을 때만 문자 1건을 보냅니다(하루 한도 안).
// 배차 저장(커밋) 뒤에 부르며, 실패해도 배차에는 영향이 없습니다. 주소·전화번호·거래처 이름은 넣지 않고 결과는 TB_DLV_NOTI_LOG 에 남깁니다.
import { query, withTransactionRetry } from '../db.js';
import { nextId } from '../idGenerator.js';
import { decrypt } from '../crypto.js';
import { sendPush } from '../push/webPush.js';
import { sendSms } from '../sms/smsSender.js';

const LINK_PATH = '/web/dawon/dlv/wrk/lst/060000';
const SQL_TARGET = `
  SELECT C.COMPANY_NM AS companyNm, C.SMS_NOTI_YN AS smsNotiYn, C.SMS_DAY_LIMIT AS smsDayLimit, U.MOBILE_ENC AS mobileEnc,
         (SELECT COUNT(*) FROM TB_DLV_NOTI_LOG L
           WHERE L.COMPANY_ID = C.COMPANY_ID AND L.CHANNEL_CD = 'SMS' AND L.REG_DT >= CURDATE()) AS smsTodayCnt
    FROM TB_DLV_COMPANY C
    JOIN TB_USER U ON U.USER_ID = ? AND U.USER_STS_CD = 'ACTIVE' AND U.DEL_YN = 'N'
   WHERE C.COMPANY_ID = ?`;
const SQL_TOKENS = `
  SELECT SESSION_ID AS sessionId, PUSH_TOKEN AS pushToken
    FROM TB_USER_SESSION
   WHERE USER_ID = ? AND SESSION_STS_CD = 'ACTIVE' AND REFRESH_EXPIRE_DT > NOW() AND PUSH_TOKEN LIKE '{%'`;
const SQL_DROP_TOKEN = 'UPDATE TB_USER_SESSION SET PUSH_TOKEN = NULL WHERE SESSION_ID = ? AND PUSH_TOKEN = ?';
const SQL_LOG = `
  INSERT INTO TB_DLV_NOTI_LOG (NOTI_LOG_ID, COMPANY_ID, RCV_USER_ID, DLV_GROUP_ID, CHANNEL_CD, SEND_STS_CD, FAIL_REASON_CD, NOTI_TITLE, NOTI_CN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

async function deliver({ companyId, userId, dlvGroupId, title, body, by }) {
  const [t] = await query(SQL_TARGET, [userId, companyId]);
  if (!t) return null;
  let result = null;
  for (const s of await query(SQL_TOKENS, [userId])) {
    const r = await sendPush(s.pushToken, { title, body, url: LINK_PATH });
    if (r.ok) result = { channelCd: 'PUSH', reasonCd: null };
    else if (r.reason === 'GONE') await query(SQL_DROP_TOKEN, [s.sessionId, s.pushToken]);
  }
  if (!result) {
    const mobile = t.mobileEnc ? decrypt(t.mobileEnc) : null;
    if (t.smsNotiYn !== 'Y') result = { channelCd: 'NONE', reasonCd: 'SMS_OFF' };
    else if (Number(t.smsTodayCnt) >= t.smsDayLimit) result = { channelCd: 'NONE', reasonCd: 'DAY_LIMIT' };
    else if (!mobile) result = { channelCd: 'NONE', reasonCd: 'NO_MOBILE' };
    else {
      const base = (process.env.WEB_BASE_URL || '').replace(/\/$/, '');
      const sms = await sendSms({ to: mobile, text: `[공간톡] ${title}${base ? `\n${base}${LINK_PATH}` : ''}` });
      result = { channelCd: 'SMS', reasonCd: sms.ok ? null : sms.reason ?? 'PROVIDER' };
    }
  }
  const sendStsCd = result.reasonCd ? 'FAILED' : 'SENT';
  await withTransactionRetry(async (tx) => {
    const id = await nextId(tx, 'TB_DLV_NOTI_LOG');
    await tx.query(SQL_LOG, [id, companyId, userId, dlvGroupId ?? null, result.channelCd, sendStsCd, result.reasonCd, title.slice(0, 200), body.slice(0, 500), by, by]);
  });
  return { channelCd: result.channelCd, sendStsCd, failReasonCd: result.reasonCd };
}

let queue = Promise.resolve(); // 문자 한도를 정확히 지키려고 한 건씩 보냅니다 (서버 1대 전제)
/**
 * @param {{ companyId: string, userId: string, dlvGroupId?: string|null, title: string, body: string, by: string }} msg
 * @returns {Promise<{ channelCd: string, sendStsCd: string, failReasonCd: string|null } | null>} 던지지 않습니다
 */
export function notifyDelivery(msg) {
  const job = queue.then(() => deliver(msg)).catch((err) => {
    console.error('[DLV_NOTI] 배송 알림 전달 실패', err?.code ?? err?.message);
    return null;
  });
  queue = job;
  return job;
}
