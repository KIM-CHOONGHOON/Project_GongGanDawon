// Service_W_Dawon_PRJ_INF_REG_010150 — 프로젝트 기본정보 등록 (WEB 직원 전용, PRJ, 2027-01-01)
// 거래별 MD: docs/Web/Dawon/W_Dawon_PRJ_INF_REG_010150 (프로젝트 기본정보 등록).md §3
// 자기 Query 파일만 호출합니다. 등록하면 기본 우선순위 5단계와 프롬프트 버전 1 초안을 함께 만듭니다.
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { CODE } from '../../../../../common/response.js';
import { badInput, msgError } from '../../../../../common/message.js';
import { checkFields } from '../../../../../common/prj/secretGuard.js';
import { buildPrompt, DEFAULT_GATES } from '../../../../../common/prj/promptBuilder.js';
import * as Q from '../../../../../queries/web/user/dawon/prj/Query_W_Dawon_PRJ_INF_REG_010150.js';

async function assertStaff(auth) {
  if (auth?.userTypeCd !== 'STAFF') throw await msgError(CODE.FORBIDDEN, 'COM_E_0006');
}

/** 코드·연결 값과 비밀값 확인 */
async function validate(f) {
  const [codes, platforms, staffs] = await Promise.all([
    query(Q.Query_W_Dawon_PRJ_INF_REG_010150_000001), query(Q.Query_W_Dawon_PRJ_INF_REG_010150_000002), query(Q.Query_W_Dawon_PRJ_INF_REG_010150_000003),
  ]);
  const has = (grp, cd) => codes.some((c) => c.grpCd === grp && c.dtlCd === cd);
  if (!has('PRJ_TYPE', f.prjTypeCd)) throw await badInput('COM_E_0003', '유형');
  if (!has('PRJ_STS', f.prjStsCd)) throw await badInput('COM_E_0003', '진행 상태');
  if (f.platformId && !platforms.some((p) => p.platformId === f.platformId)) throw await badInput('COM_E_0003', '홈페이지 플랫폼');
  if (f.pmUserId && !staffs.some((s) => s.userId === f.pmUserId)) throw await badInput('COM_E_0003', '담당자');
  if (f.prjTypeCd === 'ORDER' && !f.clientNm) throw await badInput('PRJ_E_0011');
  const found = checkFields([
    { label: '프로젝트 이름', text: f.prjNm }, { label: '발주처', text: f.clientNm },
    { label: '루트 경로', text: f.rootPath }, { label: '저장소 경로', text: f.storagePath },
    { label: '화면 주소', text: f.webUrl }, { label: 'API 주소', text: f.apiUrl },
  ]);
  if (found.length) throw await badInput('PRJ_E_0005', found.map((x) => `${x.label}(${x.kinds.join('·')})`).join(', '));
  return (grp, cd) => codes.find((c) => c.grpCd === grp && c.dtlCd === cd)?.dtlNm ?? cd;
}

/** 3.1 화면 초기 정보 — prjId 가 있으면 수정 대상 포함 */
export async function getInit({ auth, prjId }) {
  await assertStaff(auth);
  const [codes, platforms, staffs, rows] = await Promise.all([
    query(Q.Query_W_Dawon_PRJ_INF_REG_010150_000001), query(Q.Query_W_Dawon_PRJ_INF_REG_010150_000002), query(Q.Query_W_Dawon_PRJ_INF_REG_010150_000003),
    prjId ? query(Q.Query_W_Dawon_PRJ_INF_REG_010150_000004, [prjId]) : [],
  ]);
  if (prjId && !rows.length) throw await msgError(CODE.NOT_FOUND, 'PRJ_E_0001');
  return { codes, platforms, staffs, project: rows[0] ?? null };
}

/** 3.2 프로젝트 등록 */
export async function create({ auth, fields: f }) {
  await assertStaff(auth);
  const nameOf = await validate(f);
  try {
    return await withTransactionRetry(async (tx) => {
      if ((await tx.query(Q.Query_W_Dawon_PRJ_INF_REG_010150_000005, [f.prjCd])).length) throw await msgError(CODE.CONFLICT, 'PRJ_E_0002');
      const prjId = await nextId(tx, 'TB_PRJ');
      await tx.query(Q.Query_W_Dawon_PRJ_INF_REG_010150_000006, [
        prjId, f.prjCd, f.prjNm, f.prjTypeCd, f.prjStsCd, f.platformId, f.clientNm, f.pmUserId,
        f.rootPath, f.storagePath, f.webUrl, f.apiUrl, auth.userId, auth.userId,
      ]);
      const gates = DEFAULT_GATES.map((g, i) => ({ ...g, gateSeq: i + 1 }));
      for (const g of gates) {
        await tx.query(Q.Query_W_Dawon_PRJ_INF_REG_010150_000007, [prjId, g.gateSeq, g.gateNm, g.targetCn, auth.userId, auth.userId]);
      }
      const promptId = await nextId(tx, 'TB_PRJ_PROMPT');
      await tx.query(Q.Query_W_Dawon_PRJ_INF_REG_010150_000008, [promptId, prjId, buildPrompt({ prj: { ...f, webYn: 'Y' }, gates, nameOf }), auth.userId, auth.userId]);
      return { prjId };
    });
  } catch (err) {
    if (err?.errno === 1062) throw await msgError(CODE.CONFLICT, 'PRJ_E_0002'); // 같은 스코프 동시 등록
    throw err;
  }
}

/** 3.3 기본정보 수정 (Git 스코프는 바꾸지 않음) */
export async function update({ auth, prjId, versionNo, fields: f }) {
  await assertStaff(auth);
  await validate(f);
  return withTransactionRetry(async (tx) => {
    const [row] = await tx.query(Q.Query_W_Dawon_PRJ_INF_REG_010150_000009, [prjId]);
    if (!row) throw await msgError(CODE.NOT_FOUND, 'PRJ_E_0001');
    if (row.versionNo !== versionNo) throw await msgError(CODE.CONFLICT, 'COM_E_0005');
    const [prompt] = await tx.query(Q.Query_W_Dawon_PRJ_INF_REG_010150_000010, [prjId]);
    if (prompt?.promptStsCd === 'READY') throw await msgError(CODE.CONFLICT, 'PRJ_E_0004');
    await tx.query(Q.Query_W_Dawon_PRJ_INF_REG_010150_000011, [
      f.prjNm, f.prjTypeCd, f.prjStsCd, f.platformId, f.clientNm, f.pmUserId,
      f.rootPath, f.storagePath, f.webUrl, f.apiUrl, auth.userId, prjId,
    ]);
    return { prjId, versionNo: versionNo + 1 };
  });
}
