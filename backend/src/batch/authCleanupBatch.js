// 기록 자동 삭제 배치 — 공통 인프라 (2027-01-01, D-62, docs/Design/10_AUTH_MEMBER.md §7.3)
// 보관 기간이 지난 인증·로그인·알림 기록을 매일 새벽에 영구 삭제합니다. 대화·일정·회원 정보는 다루지 않습니다.
// 기간을 바꾸면 개인정보처리방침(Provision\PrivacyPolicy)과 설계서도 함께 바꿉니다.
// 서버가 새벽에 꺼져 있었을 수 있어 시작하고 1분 뒤에도 한 번 실행합니다. 로그에는 건수만 남깁니다.
import { pool } from '../common/db.js';

const RUN_HOUR = 3;
const RUN_MIN = 30; // 매일 03:30 (서버 시각)
const START_DELAY_MS = 60 * 1000;
const CHUNK = 1000; // 한 번에 지우는 행 수 (긴 잠금 방지)
const LOCK_NM = 'dawon_auth_cleanup';

// 끝난 지 1년 지난 로그인 기록
const OLD_SESSION = "SESSION_STS_CD <> 'ACTIVE' AND COALESCE(END_DT, REFRESH_EXPIRE_DT) < DATE_SUB(NOW(), INTERVAL 1 YEAR)";

/** 순서대로 실행 — 로그인 기록은 비밀번호 이력이 가리키므로 연결을 먼저 끊습니다 */
export const CLEANUP_STEPS = [
  {
    nm: '기한이 지난 로그인 만료 처리',
    sql: `UPDATE TB_USER_SESSION SET SESSION_STS_CD = 'EXPIRED', END_DT = REFRESH_EXPIRE_DT, END_REASON = '90일 동안 사용하지 않음', PUSH_TOKEN = NULL, MOD_USER_ID = 'SYSTEM'
           WHERE SESSION_STS_CD = 'ACTIVE' AND REFRESH_EXPIRE_DT <= NOW()`,
  },
  {
    nm: '비밀번호 이력의 로그인 연결 해제 (1년)',
    sql: `UPDATE TB_USER_PWD_HIST SET SESSION_ID = NULL, MOD_USER_ID = 'SYSTEM'
           WHERE SESSION_ID IN (SELECT SESSION_ID FROM TB_USER_SESSION WHERE ${OLD_SESSION})`,
  },
  { nm: '로그인 기록 삭제 (1년)', sql: `DELETE FROM TB_USER_SESSION WHERE ${OLD_SESSION}` },
  {
    nm: '비밀번호 이력의 암호값 삭제 (1년)',
    sql: `UPDATE TB_USER_PWD_HIST SET PWD_HASH = NULL, MOD_USER_ID = 'SYSTEM'
           WHERE PWD_HASH IS NOT NULL AND CHG_DT < DATE_SUB(NOW(), INTERVAL 1 YEAR)`,
  },
  { nm: '비밀번호 이력 삭제 (3년)', sql: 'DELETE FROM TB_USER_PWD_HIST WHERE CHG_DT < DATE_SUB(NOW(), INTERVAL 3 YEAR)' },
  { nm: '인증번호 기록 삭제 (90일)', sql: 'DELETE FROM TB_AUTH_SMS WHERE REG_DT < DATE_SUB(NOW(), INTERVAL 90 DAY)' },
  { nm: '앱 링크 문자 이력 삭제 (1년)', sql: 'DELETE FROM TB_HOM_SMS_LOG WHERE REG_DT < DATE_SUB(NOW(), INTERVAL 1 YEAR)' },
  { nm: '알림 삭제 (1년)', sql: 'DELETE FROM TB_NOTICE_MSG WHERE REG_DT < DATE_SUB(NOW(), INTERVAL 1 YEAR)' },
];

/** 한 번 실행 — { 단계 이름: 건수 }. 다른 서버가 실행 중이면 null */
export async function runAuthCleanup() {
  const conn = await pool.getConnection();
  try {
    const [[lock]] = await conn.query('SELECT GET_LOCK(?, 0) AS ok', [LOCK_NM]);
    if (Number(lock.ok) !== 1) return null;
    try {
      const counts = {};
      for (const { nm, sql } of CLEANUP_STEPS) {
        counts[nm] = 0;
        let cnt;
        do {
          const [res] = await conn.query(`${sql} LIMIT ${CHUNK}`);
          cnt = res.affectedRows;
          counts[nm] += cnt;
        } while (cnt === CHUNK);
      }
      return counts;
    } finally {
      await conn.query('SELECT RELEASE_LOCK(?)', [LOCK_NM]);
    }
  } finally {
    conn.release();
  }
}

/** 다음 03:30 까지 남은 밀리초 */
export function msUntilNextRun(now = new Date()) {
  const next = new Date(now);
  next.setHours(RUN_HOUR, RUN_MIN, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);
  return next - now;
}

async function runSafely() {
  try {
    const counts = await runAuthCleanup();
    const done = Object.entries(counts ?? {}).filter(([, n]) => n > 0).map(([nm, n]) => `${nm} ${n}건`);
    if (done.length) console.log(`[CLEANUP] ${done.join(', ')}`);
  } catch (err) {
    console.error('[CLEANUP] 기록 삭제 실패:', err.code || err.message);
  }
}

/** 예약 시작 (server.js 에서 한 번) */
export function startAuthCleanup() {
  const daily = () => setTimeout(() => { runSafely().finally(daily); }, msUntilNextRun()).unref();
  setTimeout(runSafely, START_DELAY_MS).unref();
  daily();
}
