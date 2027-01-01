// DB 연결 풀 — 공통 인프라 (MySQL 8 / MariaDB 10.6+)
// SQL 은 각 Query 파일의 이름 있는 상수만 쓰고, 값은 Placeholder(?) 로만 바인딩합니다.
import mysql from 'mysql2/promise';
import { requireEnv } from './env.js';

export const pool = mysql.createPool({
  host: requireEnv('DB_HOST'),
  port: Number(process.env.DB_PORT || 3306),
  database: requireEnv('DB_NAME'),
  user: requireEnv('DB_USER'),
  password: process.env.DB_PASSWORD || '',
  charset: 'utf8mb4',
  timezone: '+09:00',
  dateStrings: true, // 'YYYY-MM-DD HH:mm:ss' (KST) 그대로 반환
  connectionLimit: 10,
  waitForConnections: true,
  multipleStatements: false,
});

// 위 timezone 은 값을 바꿀 때만 쓰이므로 NOW()·기본 일시도 한국 시간이 되도록 접속마다 맞춤 (2027-01-01, D-71)
pool.on('connection', (conn) => conn.query("SET time_zone = '+09:00'"));

/** 단건 실행 (트랜잭션 밖) — rows 반환 */
export async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

/**
 * 트랜잭션 실행 — fn(conn) 이 끝나면 커밋, 오류면 롤백
 * conn.query(sql, params) 는 rows 를 반환합니다.
 */
export async function withTransaction(fn) {
  const conn = await pool.getConnection();
  const tx = {
    async query(sql, params = []) {
      const [rows] = await conn.execute(sql, params);
      return rows;
    },
  };
  try {
    await conn.beginTransaction();
    const result = await fn(tx);
    await conn.commit();
    return result;
  } catch (err) {
    try {
      await conn.rollback();
    } catch {
      // 롤백 실패는 원래 오류를 우선 전달
    }
    throw err;
  } finally {
    conn.release();
  }
}

/**
 * 트랜잭션 실행 + 동시 변경 재시도 (2026-12-26, D-38)
 * 교착(1213)·'읽은 뒤 바뀜'(1020, MariaDB 스냅샷 격리)으로 되돌려진 트랜잭션만 잠깐 뒤 다시 실행합니다(최대 3회).
 * fn 은 여러 번 불릴 수 있으므로 DB 작업만 두고, 소켓 발신 같은 바깥 동작은 커밋 뒤에 합니다.
 */
export async function withTransactionRetry(fn) {
  for (let i = 0; ; i += 1) {
    try {
      return await withTransaction(fn);
    } catch (err) {
      if (i >= 2 || (err?.errno !== 1213 && err?.errno !== 1020)) throw err;
      await new Promise((r) => setTimeout(r, 30 + Math.floor(Math.random() * 70)));
    }
  }
}

/** 서버 시작 시 연결 확인 */
export async function pingDb() {
  const conn = await pool.getConnection();
  try {
    await conn.ping();
  } finally {
    conn.release();
  }
}
