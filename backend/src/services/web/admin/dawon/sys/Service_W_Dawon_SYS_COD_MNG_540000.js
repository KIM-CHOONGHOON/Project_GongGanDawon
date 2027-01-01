// Service_W_Dawon_SYS_COD_MNG_540000 — 공통 코드 관리 (WEB 관리자 전용, SYS)
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_COD_MNG_540000 (공통 코드 관리).md §3
// 코드값(DTL_CD)은 서버 규칙과 저장된 자료가 함께 쓰므로 바꾸거나 지울 수 없습니다.
// 항목 추가·사용 중지는 EXT_YN='Y' 인 그룹(서버가 값을 직접 비교하지 않는 목록)만 됩니다.
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { CODE } from '../../../../../common/response.js';
import { badInput, msgError } from '../../../../../common/message.js';
import { clearCodeCache } from '../../../../../common/code.js';
import { emitNotices } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/admin/dawon/sys/Query_W_Dawon_SYS_COD_MNG_540000.js';

// 프로젝트 업무 대분류는 폴더 이름으로도 쓰여 3자로 맞춥니다
const CODE_LEN = { PRJ_LRG: 3 };

async function assertStaff(auth) {
  if (auth?.userTypeCd !== 'STAFF') throw await msgError(CODE.FORBIDDEN, 'COM_E_0006');
}

/** 다른 직원 관리자에게 변경 내용을 남김 → 커밋 뒤 보낼 알림 목록 */
async function notifyAdmins(tx, auth, title, cn) {
  const sent = [];
  for (const a of await tx.query(Q.Query_W_Dawon_SYS_COD_MNG_540000_000008, [auth.userId])) {
    const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
    const noticeTitle = title.slice(0, 200);
    await tx.query(Q.Query_W_Dawon_SYS_COD_MNG_540000_000009, [noticeId, a.userId, noticeTitle, cn.slice(0, 1000), auth.userId, auth.userId]);
    sent.push({ userId: a.userId, noticeId, noticeTitle });
  }
  return sent;
}

async function lockGroup(tx, grpCd) {
  const [grp] = await tx.query(Q.Query_W_Dawon_SYS_COD_MNG_540000_000004, [grpCd]);
  if (!grp) throw await msgError(CODE.NOT_FOUND, 'SYS_E_0001');
  return { grp, items: await tx.query(Q.Query_W_Dawon_SYS_COD_MNG_540000_000005, [grp.codeGrpId]) };
}

/** 3.1 코드 그룹 목록 */
export async function getGroups({ auth, keyword }) {
  await assertStaff(auth);
  const like = keyword ? `%${keyword}%` : null;
  const rows = await query(Q.Query_W_Dawon_SYS_COD_MNG_540000_000001, [like, like, like, like, like]);
  return { list: rows.map((r) => ({ ...r, dtlCnt: Number(r.dtlCnt), stopCnt: Number(r.stopCnt) })) };
}

/** 3.2 그룹의 항목 */
export async function getDetail({ auth, grpCd }) {
  await assertStaff(auth);
  const [[group], list] = await Promise.all([
    query(Q.Query_W_Dawon_SYS_COD_MNG_540000_000002, [grpCd]),
    query(Q.Query_W_Dawon_SYS_COD_MNG_540000_000003, [grpCd]),
  ]);
  if (!group) throw await msgError(CODE.NOT_FOUND, 'SYS_E_0001');
  return { group: { ...group, codeLen: CODE_LEN[grpCd] ?? null }, list };
}

/** 3.3 항목 수정 — 이름·순서, 허용 그룹은 사용 여부도 */
export async function updateItem({ auth, grpCd, codeDtlId, dtlNm, sortOrd, useYn, modDt, reasonCn }) {
  await assertStaff(auth);
  const notices = await withTransactionRetry(async (tx) => {
    const { grp, items } = await lockGroup(tx, grpCd);
    const cur = items.find((i) => i.codeDtlId === codeDtlId);
    if (!cur) throw await msgError(CODE.NOT_FOUND, 'SYS_E_0001');
    if (cur.modDt !== modDt) throw await msgError(CODE.CONFLICT, 'COM_E_0005');
    if (cur.dtlNm === dtlNm && Number(cur.sortOrd) === sortOrd && cur.useYn === useYn) throw await msgError(CODE.CONFLICT, 'COM_E_0007');
    if (cur.useYn !== useYn) {
      if (grp.extYn !== 'Y') throw await msgError(CODE.CONFLICT, 'SYS_E_0002');
      if (useYn === 'N' && items.filter((i) => i.useYn === 'Y').length <= 1) throw await msgError(CODE.CONFLICT, 'SYS_E_0006');
    }
    await tx.query(Q.Query_W_Dawon_SYS_COD_MNG_540000_000006, [dtlNm, sortOrd, useYn, auth.userId, codeDtlId]);
    const diff = [
      cur.dtlNm !== dtlNm && `이름 "${cur.dtlNm}" → "${dtlNm}"`,
      Number(cur.sortOrd) !== sortOrd && `순서 ${cur.sortOrd} → ${sortOrd}`,
      cur.useYn !== useYn && (useYn === 'Y' ? '다시 사용' : '사용 중지'),
    ].filter(Boolean).join(', ');
    return notifyAdmins(tx, auth, `[공통 코드] ${grp.grpNm} ${cur.dtlCd} 변경`, `${diff}\n사유: ${reasonCn}`);
  });
  clearCodeCache();
  emitNotices(notices);
  return { codeDtlId };
}

/** 3.4 항목 추가 — 허용 그룹만 */
export async function addItem({ auth, grpCd, dtlCd, dtlNm, sortOrd, reasonCn }) {
  await assertStaff(auth);
  const len = CODE_LEN[grpCd];
  if (len && !new RegExp(`^[A-Z]{${len}}$`).test(dtlCd)) throw await badInput('SYS_E_0005', len);
  const saved = await withTransactionRetry(async (tx) => {
    const { grp, items } = await lockGroup(tx, grpCd);
    if (grp.extYn !== 'Y') throw await msgError(CODE.CONFLICT, 'SYS_E_0002');
    if (items.some((i) => i.dtlCd === dtlCd)) throw await msgError(CODE.CONFLICT, 'SYS_E_0003', [dtlCd]);
    const codeDtlId = await nextId(tx, 'TB_COMM_CODE_DTL');
    await tx.query(Q.Query_W_Dawon_SYS_COD_MNG_540000_000007, [codeDtlId, grp.codeGrpId, dtlCd, dtlNm, sortOrd, auth.userId, auth.userId]);
    return { codeDtlId, notices: await notifyAdmins(tx, auth, `[공통 코드] ${grp.grpNm}에 ${dtlCd} 추가`, `${dtlNm}\n사유: ${reasonCn}`) };
  });
  clearCodeCache();
  emitNotices(saved.notices);
  return { codeDtlId: saved.codeDtlId };
}
