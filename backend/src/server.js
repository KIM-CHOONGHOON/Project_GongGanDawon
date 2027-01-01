// 서버 시작 — 공통 인프라 (Node.js 서버 1개: REST API + Socket.IO)
// 2026-12-25: 소켓 서버(socket/socketServer.js)를 같은 HTTP 서버에 붙임 (대화방 CHT_ROM, D-32)
import http from 'node:http';
import { env } from './common/env.js';
import { pingDb, pool } from './common/db.js';
import { assertProductionEnv } from './common/security.js';
import { createApp } from './app.js';
import { startAuthCleanup } from './batch/authCleanupBatch.js';
import { startFileExpire } from './batch/fileExpireBatch.js';
import { startSiteKeyExpire } from './batch/siteKeyExpireBatch.js';
import { closeSocketServer, initSocketServer } from './socket/socketServer.js';

let server;
let stopping = false;

/** 안전한 종료 — 새 요청을 막고, 처리 중인 요청을 끝낸 뒤 DB 연결을 닫음. 10초가 넘으면 바로 끝냄 (2027-01-01, D-69) */
function shutdown(reason, code = 0) {
  if (stopping) return;
  stopping = true;
  console.log(`[SERVER] 종료 (${reason})`);
  setTimeout(() => process.exit(code || 1), 10 * 1000).unref();
  const end = () => pool.end().catch(() => {}).finally(() => process.exit(code));
  if (!server?.listening) { end(); return; }
  closeSocketServer(); // HTTP 서버도 함께 닫기 시작함
  server.close(end);
  server.closeIdleConnections();
  setTimeout(() => server.closeAllConnections(), 5 * 1000).unref(); // 5초 안에 끝나지 않은 접속은 끊음
}
['SIGTERM', 'SIGINT'].forEach((s) => process.on(s, () => shutdown(s)));
process.on('message', (m) => { if (m === 'shutdown') shutdown('감시 프로그램'); }); // 윈도우는 종료 신호를 보낼 수 없어 감시 프로그램(ops/supervisor.mjs)이 글로 알림 (D-71)
process.on('disconnect', () => shutdown('감시 프로그램 연결 끊김')); // 감시 프로그램이 강제로 꺼지면 함께 끝내 포트를 비움
// 처리하지 못한 오류 뒤에는 상태를 믿을 수 없으므로 기록하고 끝냄 — 운영에서는 프로세스 관리자가 다시 켬
['uncaughtException', 'unhandledRejection'].forEach((s) => process.on(s, (err) => {
  console.error(`[ERROR] ${s}`, err && err.stack ? err.stack : err);
  shutdown(s, 1);
}));

async function main() {
  assertProductionEnv();
  await pingDb();
  console.log('[DB] 연결 확인');
  const app = await createApp();
  server = http.createServer(app);
  initSocketServer(server);
  server.listen(env.port, () => {
    console.log(`[SERVER] http://localhost:${env.port}`);
    startAuthCleanup(); // 보관 기간이 지난 기록 삭제 (2027-01-01, D-62)
    startFileExpire(); // 15일이 지난 파일 삭제 (2027-01-01, D-63)
    startSiteKeyExpire(); // 사이트 키 만료 알림 (2027-01-01, D-66)
  });
}

main().catch((err) => {
  console.error('[SERVER] 시작 실패:', err && err.message ? err.message : err);
  process.exit(1);
});
