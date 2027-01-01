// 공통 코드 이름 — 공통 인프라 (2027-01-01, D-60)
// 원본은 TB_COMM_CODE_GRP·TB_COMM_CODE_DTL 입니다. 새로 만드는 화면은 코드 이름을 직접 적지 않고 여기서 읽습니다.
// 1분 동안 메모리에 두고, 공통 코드 관리 화면이 저장하면 바로 비웁니다. DB 를 못 읽으면 코드값을 그대로 보여 줍니다.
import { query } from './db.js';

const TTL_MS = 60 * 1000;
const SQL_CODES = `
SELECT G.GRP_CD AS grpCd,
       D.DTL_CD AS dtlCd,
       D.DTL_NM AS dtlNm,
       CASE WHEN G.USE_YN = 'Y' AND D.USE_YN = 'Y' THEN 'Y' ELSE 'N' END AS useYn
  FROM TB_COMM_CODE_DTL D
  JOIN TB_COMM_CODE_GRP G ON G.CODE_GRP_ID = D.CODE_GRP_ID
 ORDER BY G.GRP_CD, D.SORT_ORD, D.CODE_DTL_ID`;

let cache = new Map();
let loadedAt = 0;
let loading = null;
let version = 0;

async function load() {
  if (Date.now() - loadedAt < TTL_MS) return cache;
  if (!loading) {
    const startedVer = version;
    loading = query(SQL_CODES)
      .then((rows) => {
        const next = new Map();
        for (const r of rows) {
          if (!next.has(r.grpCd)) next.set(r.grpCd, []);
          next.get(r.grpCd).push({ dtlCd: r.dtlCd, dtlNm: r.dtlNm, useYn: r.useYn });
        }
        cache = next;
        loadedAt = startedVer === version ? Date.now() : 0; // 읽는 동안 바뀌었으면 다음에 다시 읽음
      })
      .catch((err) => { console.error('[CODE] 공통 코드를 읽지 못했습니다:', err.code || err.message); })
      .finally(() => { loading = null; });
  }
  await loading;
  return cache;
}

/** 고를 수 있는 항목 — 사용 중인 것만 [{ dtlCd, dtlNm }] */
export async function codesOf(grpCd) {
  return ((await load()).get(grpCd) ?? []).filter((c) => c.useYn === 'Y').map(({ dtlCd, dtlNm }) => ({ dtlCd, dtlNm }));
}

/** 이름 찾기 함수 — 예전 자료도 보이도록 사용 중지한 항목까지 찾습니다. 없으면 코드값 그대로 */
export async function codeNamer(grpCd) {
  const map = new Map(((await load()).get(grpCd) ?? []).map((c) => [c.dtlCd, c.dtlNm]));
  return (dtlCd) => map.get(dtlCd) ?? dtlCd;
}

/** 저장한 이름을 바로 쓰게 비우기 (커밋 뒤) */
export function clearCodeCache() {
  version += 1;
  loadedAt = 0;
}
