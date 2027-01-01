// 서버 시작 — 공통 인프라 (Node.js 서버 1개: REST API + Socket.IO)
// 2026-12-25: 소켓 서버(socket/socketServer.js)를 같은 HTTP 서버에 붙임 (대화방 CHT_ROM, D-32)
import http from 'node:http';
import { env } from './common/env.js';
import { pingDb } from './common/db.js';
import { createApp } from './app.js';
import { startAuthCleanup } from './batch/authCleanupBatch.js';
import { startFileExpire } from './batch/fileExpireBatch.js';
import { startSiteKeyExpire } from './batch/siteKeyExpireBatch.js';
import { initSocketServer } from './socket/socketServer.js';

async function main() {
  await pingDb();
  console.log('[DB] 연결 확인');
  const app = await createApp();
  const server = http.createServer(app);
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
