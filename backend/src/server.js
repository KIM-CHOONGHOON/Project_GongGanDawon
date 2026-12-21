// 서버 시작 — 공통 인프라 (Node.js 서버 1개: REST API, Socket.IO 는 이후 추가)
import { env } from './common/env.js';
import { pingDb } from './common/db.js';
import { createApp } from './app.js';

async function main() {
  await pingDb();
  console.log('[DB] 연결 확인');
  const app = await createApp();
  app.listen(env.port, () => {
    console.log(`[SERVER] http://localhost:${env.port}`);
  });
}

main().catch((err) => {
  console.error('[SERVER] 시작 실패:', err && err.message ? err.message : err);
  process.exit(1);
});
