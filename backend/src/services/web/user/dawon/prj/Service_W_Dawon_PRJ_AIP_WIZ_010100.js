// Service_W_Dawon_PRJ_AIP_WIZ_010100 — AI 프롬프트 생성 마법사 (WEB 직원 전용, PRJ, 2027-01-01)
// 거래별 MD: docs/Web/Dawon/W_Dawon_PRJ_AIP_WIZ_010100 (AI 프롬프트 생성 마법사).md §3
// 자기 Query 파일만 호출합니다. 글 조립·비밀값 검사는 공통 인프라 common/prj 로만 합니다.
// 승인된(LOCKED) 버전은 바꾸지 않습니다. 승인 뒤 저장하면 새 버전 초안을 만듭니다.
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { CODE } from '../../../../../common/response.js';
import { badInput, msgError } from '../../../../../common/message.js';
import { emitToUser } from '../../../../../socket/socketServer.js';
import { checkFields, findSecrets, parseEnvNames } from '../../../../../common/prj/secretGuard.js';
import { buildPrompt, folderPlan, missingItems } from '../../../../../common/prj/promptBuilder.js';
import * as Q from '../../../../../queries/web/user/dawon/prj/Query_W_Dawon_PRJ_AIP_WIZ_010100.js';

const split = (v) => (v ? String(v).split(',').filter(Boolean) : []);

async function assertStaff(auth) {
  if (auth?.userTypeCd !== 'STAFF') throw await msgError(CODE.FORBIDDEN, 'COM_E_0006');
}
const namer = (codes) => (grp, cd) => codes.find((c) => c.grpCd === grp && c.dtlCd === cd)?.dtlNm ?? cd;
const toPrj = (r) => ({ ...r, envKeys: split(r.envKeyCn), authWebCds: split(r.authWebCds), authAppCds: split(r.authAppCds) });

/** 입력 칸별 비밀값 검사 결과 */
function scan({ prj, domains, gates }) {
  return checkFields([
    { label: '프로젝트 이름', text: prj.prjNm }, { label: '핵심 개념·방향', text: prj.conceptCn },
    { label: '루트 경로', text: prj.rootPath }, { label: '저장소 경로', text: prj.storagePath },
    { label: '화면 주소', text: prj.webUrl }, { label: 'API 주소', text: prj.apiUrl },
    ...domains.map((d, i) => ({ label: `업무 분류 ${i + 1}행`, text: [d.midNm, d.directionCn, d.focusCn].join('\n') })),
    ...gates.map((g) => ({ label: `${g.gateSeq}순위 통과 기준`, text: [g.gateNm, g.targetCn].join('\n') })),
  ]);
}
const describe = (found) => found.map((x) => `${x.label}(${x.kinds.join('·')})`).join(', ');

/** 입력 내용의 코드 확인 + 환경 변수 이름 정리 */
async function normalize(draft, codes) {
  const { prj, domains } = draft;
  const has = (grp, cd) => codes.some((c) => c.grpCd === grp && c.dtlCd === cd);
  for (const [grp, cd, label] of [
    ['PRJ_TYPE', prj.prjTypeCd, '유형'], ['STACK_WEB', prj.webStackCd, '웹 기술'], ['STACK_APP', prj.appStackCd, '앱 기술'],
    ['STACK_BACK', prj.backStackCd, '서버 기술'], ['STACK_DB', prj.dbCd, '데이터베이스'],
  ]) if (cd && !has(grp, cd)) throw await badInput('COM_E_0003', label);
  if (prj.authWebCds.some((c) => !has('AUTH_WEB', c)) || prj.authAppCds.some((c) => !has('AUTH_APP', c))) throw await badInput('COM_E_0003', '인증 방식');
  if (domains.some((d) => !has('PRJ_LRG', d.lrgCd))) throw await badInput('COM_E_0003', '대분류');
  const envKeys = parseEnvNames(prj.envKeyCn);
  if (!envKeys || envKeys.join(',').length > 1000) throw await badInput('PRJ_E_0013');
  return { ...draft, prj: { ...prj, envKeys } };
}

/** 3.1 프로젝트 선택 목록·코드 */
export async function getInit({ auth }) {
  await assertStaff(auth);
  const [projects, codes, approvers] = await Promise.all([
    query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000001), query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000002), query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000018, [auth.userId]),
  ]);
  return { projects, codes, approverCnt: approvers.length };
}

/** 3.2 프로젝트 한 건 (업무 분류·우선순위·버전) */
export async function getProject({ auth, prjId }) {
  await assertStaff(auth);
  const [row] = await query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000003, [prjId]);
  if (!row) throw await msgError(CODE.NOT_FOUND, 'PRJ_E_0001');
  const [domains, gates, versions, codes] = await Promise.all([
    query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000004, [prjId]), query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000005, [prjId]), query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000006, [prjId]), query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000002),
  ]);
  const prj = toPrj(row);
  const promptCn = buildPrompt({ prj, domains, gates, nameOf: namer(codes) });
  // 승인된 뒤 기본정보가 바뀌었는지 — 승인본과 지금 내용이 다르면 알려 줍니다
  let changedYn = 'N';
  if (versions[0]?.promptStsCd === 'LOCKED') {
    const [v] = await query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000022, [versions[0].promptId]);
    changedYn = v.promptCn === promptCn ? 'N' : 'Y';
  }
  return { project: prj, domains, gates, versions, changedYn, promptCn, folder: folderPlan(prj, domains), missing: missingItems(prj, domains) };
}

/** 3.3 미리보기 (저장하지 않음) — 걸린 부분은 가려서 돌려줌 */
export async function preview({ auth, draft }) {
  await assertStaff(auth);
  const codes = await query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000002);
  const envOk = parseEnvNames(draft.prj.envKeyCn) !== null;
  const d = await normalize(envOk ? draft : { ...draft, prj: { ...draft.prj, envKeyCn: '' } }, codes);
  const findings = scan(d);
  if (!envOk) findings.push({ label: '환경 변수 이름', kinds: ['이름이 아닌 값'] });
  return {
    promptCn: buildPrompt({ ...d, nameOf: namer(codes) }),
    folder: folderPlan(d.prj, d.domains),
    missing: missingItems(d.prj, d.domains),
    findings,
  };
}

async function lockEditable(tx, prjId, versionNo) {
  const [row] = await tx.query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000007, [prjId]);
  if (!row) throw await msgError(CODE.NOT_FOUND, 'PRJ_E_0001');
  if (row.prjStsCd === 'CLOSED') throw await msgError(CODE.CONFLICT, 'PRJ_E_0012');
  if (row.versionNo !== versionNo) throw await msgError(CODE.CONFLICT, 'COM_E_0005');
  const [prompt] = await tx.query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000012, [prjId]);
  return { row, prompt };
}

/** 3.4 초안 저장 */
export async function save({ auth, prjId, versionNo, draft }) {
  await assertStaff(auth);
  const codes = await query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000002);
  const d = await normalize(draft, codes);
  const found = scan(d);
  if (found.length) throw await badInput('PRJ_E_0005', describe(found));
  return withTransactionRetry(async (tx) => {
    const { row, prompt } = await lockEditable(tx, prjId, versionNo);
    if (prompt.promptStsCd === 'READY') throw await msgError(CODE.CONFLICT, 'PRJ_E_0004');
    const p = { ...d.prj, prjCd: row.prjCd };
    if (p.prjTypeCd === 'ORDER' && !row.clientNm) throw await badInput('PRJ_E_0011');
    await tx.query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000008, [
      p.prjNm, p.prjTypeCd, p.rootPath, p.storagePath, p.webUrl, p.apiUrl, p.conceptCn,
      p.webYn, p.appYn, p.iosYn, p.webStackCd, p.appStackCd, p.backStackCd, p.dbCd,
      p.envKeys.join(',') || null, p.authWebCds.join(',') || null, p.authAppCds.join(',') || null, auth.userId, prjId,
    ]);
    await tx.query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000009, [auth.userId, prjId]);
    for (const [i, x] of d.domains.entries()) {
      await tx.query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000010, [prjId, i + 1, x.lrgCd, x.midNm, x.directionCn, x.focusCn, x.promptYn, auth.userId, auth.userId]);
    }
    const before = await tx.query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000005, [prjId]);
    for (const g of d.gates) {
      const old = before.find((b) => b.gateSeq === g.gateSeq);
      if (!old || (old.gateNm === g.gateNm && (old.targetCn ?? null) === g.targetCn)) continue;
      await tx.query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000011, [g.gateNm, g.targetCn, auth.userId, prjId, g.gateSeq]);
      await tx.query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000021, [auth.userId, prjId, g.gateSeq]); // 기준이 바뀌면 다시 시험
    }
    const text = buildPrompt({ prj: p, domains: d.domains, gates: d.gates, nameOf: namer(codes) });
    let { verNo } = prompt;
    if (prompt.promptStsCd === 'LOCKED') {
      verNo += 1;
      await tx.query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000013, [await nextId(tx, 'TB_PRJ_PROMPT'), prjId, verNo, text, auth.userId, auth.userId]);
    } else {
      await tx.query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000014, [text, auth.userId, prompt.promptId]);
    }
    return { prjId, versionNo: versionNo + 1, verNo };
  });
}

/** 3.5 승인 요청 — 저장된 내용으로 글을 다시 만들어 고정 */
export async function requestApproval({ auth, prjId, versionNo }) {
  await assertStaff(auth);
  const codes = await query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000002);
  const saved = await withTransactionRetry(async (tx) => {
    const { prompt } = await lockEditable(tx, prjId, versionNo);
    if (prompt.promptStsCd === 'READY') throw await msgError(CODE.CONFLICT, 'PRJ_E_0004');
    if (prompt.promptStsCd === 'LOCKED') throw await msgError(CODE.CONFLICT, 'PRJ_E_0006', ['승인된 뒤 바뀐 내용']);
    const [row] = await tx.query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000003, [prjId]);
    const prj = toPrj(row);
    const domains = await tx.query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000004, [prjId]);
    const gates = await tx.query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000005, [prjId]);
    const missing = missingItems(prj, domains);
    if (missing.length) throw await badInput('PRJ_E_0006', missing.join(', '));
    const found = scan({ prj, domains, gates });
    if (found.length) throw await badInput('PRJ_E_0005', describe(found));
    await tx.query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000015, [buildPrompt({ prj, domains, gates, nameOf: namer(codes) }), auth.userId, auth.userId, prompt.promptId]);
    await tx.query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000017, [await nextId(tx, 'TB_PRJ_APPR'), prompt.promptId, 'REQUEST', auth.userId, auth.userId]);
    const title = `"${prj.prjNm}" 개발 프롬프트 v${prompt.verNo} 승인 요청`.slice(0, 200);
    const notices = [];
    for (const a of await tx.query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000018, [auth.userId])) {
      const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
      await tx.query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000019, [noticeId, a.userId, title, '프롬프트 승인·반려 화면에서 확인해 주세요.', prompt.promptId, auth.userId, auth.userId]);
      notices.push({ userId: a.userId, noticeId, noticeTitle: title });
    }
    return { notices, verNo: prompt.verNo };
  });
  saved.notices.forEach((n) => emitToUser(n.userId, 'notice:new', { noticeId: n.noticeId, noticeTitle: n.noticeTitle }));
  return { prjId, verNo: saved.verNo, approverCnt: saved.notices.length };
}

/** 3.6 승인 요청 취소 — 요청한 직원 또는 직원 관리자 */
export async function cancelRequest({ auth, prjId, versionNo }) {
  await assertStaff(auth);
  return withTransactionRetry(async (tx) => {
    const { prompt } = await lockEditable(tx, prjId, versionNo);
    if (prompt.promptStsCd !== 'READY') throw await msgError(CODE.CONFLICT, 'PRJ_E_0010');
    if (prompt.reqUserId !== auth.userId && auth.userRoleCd !== 'ADMIN') throw await msgError(CODE.FORBIDDEN, 'PRJ_E_0014');
    await tx.query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000016, [auth.userId, prompt.promptId]);
    await tx.query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000017, [await nextId(tx, 'TB_PRJ_APPR'), prompt.promptId, 'CANCEL', auth.userId, auth.userId]);
    return { prjId };
  });
}

/** 3.7 시험 결과 기록 — 앞 순위가 통과해야 통과로 표시, 통과가 풀리면 뒤 순위도 대기로 */
export async function saveGate({ auth, prjId, gateSeq, utStsCd, evidenceCn }) {
  await assertStaff(auth);
  if (utStsCd !== 'WAIT' && (evidenceCn ?? '').length < 10) throw await badInput('PRJ_E_0008');
  const kinds = findSecrets(evidenceCn);
  if (kinds.length) throw await badInput('PRJ_E_0005', `증빙(${kinds.join('·')})`);
  return withTransactionRetry(async (tx) => {
    const [row] = await tx.query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000007, [prjId]);
    if (!row) throw await msgError(CODE.NOT_FOUND, 'PRJ_E_0001');
    if (row.prjStsCd === 'CLOSED') throw await msgError(CODE.CONFLICT, 'PRJ_E_0012');
    const gates = await tx.query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000005, [prjId]);
    if (!gates.some((g) => g.gateSeq === gateSeq)) throw await badInput('COM_E_0003', '우선순위');
    if (utStsCd === 'PASSED' && gates.some((g) => g.gateSeq < gateSeq && g.utStsCd !== 'PASSED')) throw await msgError(CODE.CONFLICT, 'PRJ_E_0007');
    await tx.query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000020, [utStsCd, evidenceCn, auth.userId, auth.userId, prjId, gateSeq]);
    if (utStsCd !== 'PASSED') await tx.query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000021, [auth.userId, prjId, gateSeq + 1]);
    return { gates: await tx.query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000005, [prjId]) };
  });
}

/** 3.8 저장된 버전 본문 */
export async function getVersion({ auth, promptId }) {
  await assertStaff(auth);
  const [row] = await query(Q.Query_W_Dawon_PRJ_AIP_WIZ_010100_000022, [promptId]);
  if (!row) throw await msgError(CODE.NOT_FOUND, 'PRJ_E_0001');
  return row;
}
