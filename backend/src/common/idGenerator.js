// 제로패딩 PK 채번 — 공통 인프라 (PROJECT_GUIDE.md, TABLE_LIST.md §2)
// 등록 트랜잭션 안에서 SELECT MAX(PK) ... FOR UPDATE → 숫자부 +1 → 제로패딩.
// 테이블·컬럼 이름은 아래 표에 등록된 값만 씁니다(사용자 입력으로 SQL 을 만들지 않음).

const ID_RULES = {
  TB_HOM_SMS_LOG: { column: 'HOM_SMS_LOG_ID', prefix: 'HS', digits: 12 },
};

/**
 * @param {{ query: Function }} tx  withTransaction 의 tx
 * @param {keyof ID_RULES} table
 * @returns {Promise<string>} 예: HS000000000001
 */
export async function nextId(tx, table) {
  const rule = ID_RULES[table];
  if (!rule) throw new Error(`채번 규칙이 없는 테이블입니다: ${table}`);
  const { column, prefix, digits } = rule;
  // 식별자는 위 고정 표에서만 가져오므로 문자열 결합이 안전합니다. 값 바인딩은 없음.
  const rows = await tx.query(`SELECT MAX(${column}) AS maxId FROM ${table} FOR UPDATE`);
  const maxId = rows[0] && rows[0].maxId;
  const current = maxId ? Number(String(maxId).slice(prefix.length)) : 0;
  const next = current + 1;
  if (!Number.isSafeInteger(next) || String(next).length > digits) {
    throw new Error(`채번 범위를 넘었습니다: ${table}`);
  }
  return prefix + String(next).padStart(digits, '0');
}
