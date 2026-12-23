// 문자 발송 어댑터 — 공통 인프라 (알리고, PROJECT_GUIDE.md §8.3, docs/Design/10_AUTH_MEMBER.md §3.1)
// 문자 발송은 이 파일로만 합니다. 받는 번호·문자 내용을 로그에 남기지 않습니다.
// SMS_API_KEY·SMS_USER_ID·SMS_SENDER_NO 가 없으면 발송하지 않고 NOT_CONFIGURED 를 돌려줍니다.
// SMS_TEST_MODE=Y 이면 알리고 테스트 모드(testmode_yn=Y)로 요청합니다 — 실제 문자는 가지 않고 요금도 없습니다.

const ALIGO_SEND_URL = 'https://apis.aligo.in/send/';

/** 실패 원인을 로그에 남김 — 번호·문구 없이 알리고 결과 코드·메시지만 */
function logFailure(reason, detail) {
  console.warn(`[SMS] 발송 실패 (${reason})${detail ? `: ${detail}` : ''}`);
}

/**
 * @param {{ to: string, text: string }} message to = 숫자만 (예: 01012345678)
 * @returns {Promise<{ ok: boolean, reason: string|null, testMode: boolean }>}
 */
export async function sendSms({ to, text }) {
  const provider = process.env.SMS_PROVIDER || 'ALIGO';
  const key = process.env.SMS_API_KEY;
  const userId = process.env.SMS_USER_ID;
  const sender = process.env.SMS_SENDER_NO;
  const testMode = process.env.SMS_TEST_MODE === 'Y';
  if (provider !== 'ALIGO' || !key || !userId || !sender) {
    logFailure('NOT_CONFIGURED', 'backend/.env 의 SMS_API_KEY·SMS_USER_ID·SMS_SENDER_NO 를 확인하세요');
    return { ok: false, reason: 'NOT_CONFIGURED', testMode };
  }

  const form = new URLSearchParams({
    key,
    user_id: userId,
    sender: sender.replace(/[^0-9]/g, ''),
    receiver: to,
    msg: text,
  });
  if (testMode) form.set('testmode_yn', 'Y');

  try {
    const response = await fetch(ALIGO_SEND_URL, {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(10000),
    });
    const result = await response.json();
    // 알리고: result_code 1 이상이면 성공, 0 이하는 실패(message 에 사유 — 인증 오류·미등록 IP·발신번호 등)
    if (Number(result && result.result_code) > 0) return { ok: true, reason: null, testMode };
    logFailure('PROVIDER', `result_code=${result && result.result_code} ${String((result && result.message) || '').slice(0, 100)}`);
    return { ok: false, reason: 'PROVIDER', testMode };
  } catch (err) {
    logFailure('NETWORK', err && err.name);
    return { ok: false, reason: 'PROVIDER', testMode };
  }
}
