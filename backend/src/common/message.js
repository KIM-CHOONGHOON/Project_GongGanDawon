// 공통 메시지 — 공통 인프라 (2027-01-01, D-51)
// 문구의 원본은 TB_MESSAGE_MASTER 입니다. 새로 만드는 화면은 오류·안내 문구를 코드에 직접 쓰지 않고 메시지 코드로 부릅니다.
// 문구는 1분 동안 메모리에 두고, DB에서 못 읽으면 일반 문구로 대신합니다(요청 처리는 막지 않음).
import { query } from './db.js';
import { AppError, CODE } from './response.js';

const TTL_MS = 60 * 1000;
const FALLBACK = '요청을 처리하지 못했습니다.';
const SQL_MESSAGES = `
SELECT MSG_CD AS msgCd,
       MSG_CN AS msgCn
  FROM TB_MESSAGE_MASTER
 WHERE USE_YN = 'Y'`;

let cache = new Map();
let loadedAt = 0;
let loading = null;
let version = 0; // 비울 때마다 +1 — 비우기 전에 시작한 읽기가 옛 문구를 다시 넣지 않게 함

async function load() {
  if (Date.now() - loadedAt < TTL_MS) return cache;
  if (!loading) {
    const startedVer = version;
    loading = query(SQL_MESSAGES)
      .then((rows) => { cache = new Map(rows.map((r) => [r.msgCd, r.msgCn])); loadedAt = startedVer === version ? Date.now() : 0; })
      .catch((err) => { console.error('[MESSAGE] 메시지를 읽지 못했습니다:', err.code || err.message); })
      .finally(() => { loading = null; });
  }
  await loading;
  return cache;
}

/** 문구를 고친 뒤 바로 다시 읽게 합니다 — 메시지 관리 화면이 커밋 뒤에 부름 (2027-01-01, D-60) */
export function clearMessageCache() {
  version += 1;
  loadedAt = 0;
}

/** '{0}을(를) 입력해 주세요.' + ['이름'] → '이름을(를) 입력해 주세요.' (값이 없는 자리는 비움) */
export function formatMessage(text, args = []) {
  return String(text).replace(/\{(\d)\}/g, (_, i) => (args[i] === undefined || args[i] === null ? '' : String(args[i])));
}

/** 메시지 코드 → 문구 */
export async function msg(msgCd, ...args) {
  const text = (await load()).get(msgCd);
  return text ? formatMessage(text, args) : FALLBACK;
}

/** 메시지 코드로 업무 오류 만들기 — throw await msgError(CODE.BAD_REQUEST, 'PRJ_E_0001') */
export async function msgError(code, msgCd, args = [], data = null) {
  return new AppError(code, await msg(msgCd, ...args), { detailCd: msgCd, data });
}

/** 입력 오류(4000) 줄임 */
export const badInput = (msgCd, ...args) => msgError(CODE.BAD_REQUEST, msgCd, args);
