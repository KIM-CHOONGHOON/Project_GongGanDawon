// Service_W_Dawon_MBR_PRF_DEL_040100 — 회원 탈퇴 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_PRF_DEL_040100 (회원 탈퇴).md §3 · 2027-01-01 작성 (D-70)
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { CODE } from '../../../../../common/response.js';
import { badInput, msgError } from '../../../../../common/message.js';
import { codesOf } from '../../../../../common/code.js';
import { verifyPassword } from '../../../../../common/crypto.js';
import { checkWithdraw, emitWithdrawn, withdrawMember } from '../../../../../common/mbr/withdraw.js';
import * as Q from '../../../../../queries/web/user/dawon/mbr/Query_W_Dawon_MBR_PRF_DEL_040100.js';

const MAX_PWD_FAIL = 5; // 로그인과 같은 횟수를 함께 셈
const LOCK_MIN = 10;

/** 3.1 탈퇴 전 확인 */
export async function getInfo({ auth }) {
  const [info, reasons] = await Promise.all([checkWithdraw(query, auth.userId), codesOf('WITHDRAW_REASON')]);
  return { ...info, groups: info.groups.map(({ grpNm, otherCnt }) => ({ grpNm, otherCnt })), canYn: info.staffYn === 'N' && !info.groups.length ? 'Y' : 'N', reasons };
}

/** 본인 비밀번호 확인 — 틀린 횟수는 커밋해야 하므로 오류를 돌려주고 커밋 뒤에 던짐. 4010 은 로그인 만료로 처리되므로 쓰지 않음 */
async function checkPassword(tx, userId, password) {
  const locked = (min) => msgError(CODE.FORBIDDEN, 'AUT_E_0022', [min], { lockRemainMin: min });
  const [user] = await tx.query(Q.Query_W_Dawon_MBR_PRF_DEL_040100_000001, [userId]);
  if (!user) return msgError(CODE.NOT_FOUND, 'COM_E_0015');
  if (Number(user.lockRemainSec) > 0) return locked(Math.ceil(Number(user.lockRemainSec) / 60));
  if (await verifyPassword(password, user.pwdHash)) return null;
  await tx.query(Q.Query_W_Dawon_MBR_PRF_DEL_040100_000002, [userId, userId]);
  const remainCnt = MAX_PWD_FAIL - Number(user.loginFailCnt) - 1;
  return remainCnt > 0 ? msgError(CODE.BAD_REQUEST, 'AUT_E_0021', [remainCnt], { remainCnt }) : locked(LOCK_MIN);
}

/** 3.2 탈퇴 */
export async function withdraw({ auth, password, reasonCd }) {
  if (reasonCd && !(await codesOf('WITHDRAW_REASON')).some((c) => c.dtlCd === reasonCd)) throw await badInput('COM_E_0003', '탈퇴 이유');
  const r = await withTransactionRetry(async (tx) => {
    const error = await checkPassword(tx, auth.userId, password);
    if (error) return { error };
    const info = await checkWithdraw(tx.query, auth.userId);
    if (info.staffYn === 'Y') throw await msgError(CODE.FORBIDDEN, 'MBR_E_0031');
    if (info.groups.length) throw await msgError(CODE.CONFLICT, 'MBR_E_0032', [info.groups[0].grpNm]);
    return withdrawMember(tx, { userId: auth.userId, actorId: auth.userId, reasonCd });
  });
  if (r.error) throw r.error;
  await emitWithdrawn(r);
  return { withdrawnYn: 'Y' };
}
