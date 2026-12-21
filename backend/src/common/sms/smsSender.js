// 문자 발송 어댑터 — 공통 인프라 (알리고, PROJECT_GUIDE.md §8.3)
// 문자 발송은 이 파일로만 합니다. 받는 번호·문자 내용을 로그에 남기지 않습니다.
// SMS_API_KEY·SMS_USER_ID·SMS_SENDER_NO 가 없으면 발송하지 않고 NOT_CONFIGURED 를 돌려줍니다.

const ALIGO_SEND_URL = 'https://apis.aligo.in/send/';

/**
 * @param {{ to: string, text: string }} message to = 숫자만 (예: 01012345678)
 * @returns {Promise<{ ok: boolean, reason: string|null }>}
 */
export async function sendSms({ to, text }) {
  const provider = process.env.SMS_PROVIDER || 'ALIGO';
  const key = process.env.SMS_API_KEY;
  const userId = process.env.SMS_USER_ID;
  const sender = process.env.SMS_SENDER_NO;
  if (provider !== 'ALIGO' || !key || !userId || !sender) {
    return { ok: false, reason: 'NOT_CONFIGURED' };
  }

  const form = new URLSearchParams({
    key,
    user_id: userId,
    sender,
    receiver: to,
    msg: text,
  });

  try {
    const response = await fetch(ALIGO_SEND_URL, {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(10000),
    });
    const result = await response.json();
    // 알리고: result_code 1 이상이면 성공
    return Number(result && result.result_code) > 0 ? { ok: true, reason: null } : { ok: false, reason: 'PROVIDER' };
  } catch {
    return { ok: false, reason: 'PROVIDER' };
  }
}
