// 설계 파일(CREATE_TABLES.sql)과 DB 비교 — 배포·점검 때 씀 (2027-01-01, D-71)
// 새 버전이 쓰는 표·칸·코드·메시지·화면 권한이 DB 에 없으면 알려 줍니다. DB 를 고치지는 않습니다.
import fs from 'node:fs';

/** DDL 글 → { tables: Map(표 → 칸 Set), codes, messages, programs } (순수 함수) */
export function parseDdl(text) {
  const t = text.replace(/\r/g, '');
  const tables = new Map();
  for (const m of t.matchAll(/^CREATE TABLE IF NOT EXISTS (\w+) \(\n([\s\S]*?)\n\)/gm)) {
    tables.set(m[1], new Set([...m[2].matchAll(/^ {4}([A-Z][A-Z0-9_]*)\s+(?:CHAR|VARCHAR|TEXT|MEDIUMTEXT|LONGTEXT|INT|BIGINT|SMALLINT|TINYINT|DECIMAL|DATETIME|DATE|TIME|JSON)\b/gm)].map((x) => x[1])));
  }
  const keys = (re) => new Set([...t.matchAll(re)].map((m) => m[1]));
  return { tables, codes: keys(/^\('(CD\d{8})',/gm), messages: keys(/^\('([A-Z]{3}_[EWI]_\d{4})',/gm), programs: keys(/^\('([AWI]_Dawon_\w+)', 'FE',/gm) };
}

/** DB 에 없는 것 목록 — 비어 있으면 그대로 배포할 수 있음 */
export async function missingInDb(query, ddlFile) {
  const want = parseDdl(fs.readFileSync(ddlFile, 'utf8'));
  const have = new Map();
  for (const r of await query('SELECT UPPER(TABLE_NAME) AS t, COLUMN_NAME AS c FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE()')) {
    if (!have.has(r.t)) have.set(r.t, new Set());
    have.get(r.t).add(r.c);
  }
  const out = [];
  for (const [t, cols] of want.tables) {
    if (!have.has(t)) out.push(`표 ${t}`); else for (const c of cols) if (!have.get(t).has(c)) out.push(`칸 ${t}.${c}`);
  }
  if (out.length) return out;
  const check = async (name, set, sql) => { const db = new Set((await query(sql)).map((r) => r.id)); for (const id of set) if (!db.has(id)) out.push(`${name} ${id}`); };
  await check('공통 코드', want.codes, 'SELECT CODE_DTL_ID AS id FROM TB_COMM_CODE_DTL');
  await check('메시지', want.messages, 'SELECT MSG_CD AS id FROM TB_MESSAGE_MASTER');
  await check('프로그램', want.programs, "SELECT PGM_ID AS id FROM TB_PGM_MGMT WHERE PGM_TYPE_CD = 'FE'");
  return out;
}
