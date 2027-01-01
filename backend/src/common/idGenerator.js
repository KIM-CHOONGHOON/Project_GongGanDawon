// 제로패딩 PK 채번 — 공통 인프라 (PROJECT_GUIDE.md, TABLE_LIST.md §2)
// 등록 트랜잭션 안에서 SELECT MAX(PK) ... FOR UPDATE → 숫자부 +1 → 제로패딩.
// 테이블·컬럼 이름은 아래 표에 등록된 값만 씁니다(사용자 입력으로 SQL 을 만들지 않음).

const ID_RULES = {
  TB_HOM_SMS_LOG: { column: 'HOM_SMS_LOG_ID', prefix: 'HS', digits: 12 },
  TB_HOM_PLATFORM: { column: 'PLATFORM_ID', prefix: 'HP', digits: 8 }, // 홈페이지 (2027-01-01, D-65)
  TB_HOM_VIDEO: { column: 'VIDEO_ID', prefix: 'HV', digits: 10 },
  TB_HOM_NOTICE: { column: 'HOM_NOTICE_ID', prefix: 'HN', digits: 10 },
  TB_AUTH_SMS: { column: 'SMS_AUTH_ID', prefix: 'SA', digits: 10 },
  TB_USER: { column: 'USER_ID', prefix: '', digits: 15 }, // 회원번호만 접두사 없는 숫자 15자리
  TB_USER_AGREE: { column: 'AGREE_ID', prefix: 'AG', digits: 10 },
  TB_USER_PWD_HIST: { column: 'PWD_HIST_ID', prefix: 'PH', digits: 10 },
  TB_USER_SESSION: { column: 'SESSION_ID', prefix: 'SS', digits: 12 },
  TB_NOTICE_MSG: { column: 'NOTICE_ID', prefix: 'N', digits: 11 },
  TB_CHAT_ROOM: { column: 'ROOM_ID', prefix: 'R', digits: 9 }, // 대화방 (2026-12-25, 대화방 개설)
  TB_CHAT_MSG: { column: 'MSG_ID', prefix: 'M', digits: 12 }, // 대화 메시지 (2026-12-25, 업무 방 입장 시스템 메시지)
  TB_SYMBOL: { column: 'SYMBOL_ID', prefix: 'SY', digits: 8 }, // 공간톡 심볼 (2026-12-25)
  TB_PRJ: { column: 'PRJ_ID', prefix: 'PJ', digits: 8 }, // 프로젝트 (2027-01-01, D-50)
  TB_PRJ_PROMPT: { column: 'PROMPT_ID', prefix: 'PP', digits: 10 },
  TB_PRJ_APPR: { column: 'APPR_ID', prefix: 'PA', digits: 10 },
  TB_TERMS: { column: 'TERMS_ID', prefix: 'TR', digits: 8 }, // 약관 (2027-01-01, D-61)
  TB_SITE: { column: 'SITE_ID', prefix: 'ST', digits: 8 }, // 사이트·키 (2027-01-01, D-66)
  TB_SITE_KEY: { column: 'SITE_KEY_ID', prefix: 'SK', digits: 10 },
  TB_SITE_KEY_LOG: { column: 'SITE_LOG_ID', prefix: 'SL', digits: 12 },
  TB_TASK_ITEM: { column: 'TASK_ID', prefix: 'T', digits: 9 }, // 일정·업무·팀·파일 (2027-01-01, D-63)
  TB_TASK_STATUS_LOG: { column: 'STS_LOG_ID', prefix: 'S', digits: 11 },
  TB_CHAT_ROOM_TEAM: { column: 'TEAM_ID', prefix: 'TM', digits: 8 },
  TB_COMM_FILE: { column: 'FILE_ID', prefix: 'C', digits: 11 },
  TB_USER_INVITE: { column: 'INVITE_ID', prefix: 'IV', digits: 10 }, // 초대·신고 (2027-01-01, D-64)
  TB_USER_REPORT: { column: 'REPORT_ID', prefix: 'RP', digits: 10 },
  TB_COMM_CODE_DTL: { column: 'CODE_DTL_ID', prefix: 'CD', digits: 8 }, // 공통 코드 항목 (2027-01-01, D-60)
  TB_MEMBER_GROUP: { column: 'GRP_ID', prefix: 'G', digits: 9 }, // 그룹 마스터 겸 매핑 — GRP_ID 기준 MAX (2026-12-25)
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
