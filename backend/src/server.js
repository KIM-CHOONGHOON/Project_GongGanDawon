// 서버 시작 — 공통 인프라 (Node.js 서버 1개: REST API + Socket.IO)
// 2026-12-25: 소켓 서버(socket/socketServer.js)를 같은 HTTP 서버에 붙임 (대화방 CHT_ROM, D-32)
import http from 'node:http';
import { env } from './common/env.js';
import { pingDb } from './common/db.js';
import { createApp } from './app.js';
import { initSocketServer } from './socket/socketServer.js';
import { runFileExpire } from './batch/fileExpireBatch.js';
import { kickGeoFill } from './batch/geoFillBatch.js';

/** 매시 배치 (2026-12-27) — 배송 사진 만료 정리(D-47)·좌표 채우기(D-48). 시작하고 1분 뒤 처음 실행 */
function startBatches() {
  const run = () => {
    runFileExpire().catch((err) => console.error('[BATCH] 배송 사진 정리 실패', err?.code ?? err?.message));
    kickGeoFill();
  };
  setTimeout(run, 60 * 1000).unref();
  setInterval(run, 60 * 60 * 1000).unref();
}

async function main() {
  await pingDb();
  console.log('[DB] 연결 확인');
  const app = await createApp();
  const server = http.createServer(app);
  initSocketServer(server);
  server.listen(env.port, () => {
    console.log(`[SERVER] http://localhost:${env.port}`);
    startBatches();
  });
}

main().catch((err) => {
  console.error('[SERVER] 시작 실패:', err && err.message ? err.message : err);
  process.exit(1);
});
