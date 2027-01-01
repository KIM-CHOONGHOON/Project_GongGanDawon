// Express 앱 구성 — 공통 인프라
// Route 파일은 직접 import 하지 않고 src/routes 아래 Route_*.js 를 찾아 자동으로 붙입니다.
// 각 Route 파일은 { basePath, router } 를 export 합니다(다른 ID 영역 파일을 고치지 않고 추가 가능).
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import express from 'express';
import cors from 'cors';
import { env } from './common/env.js';
import { errorHandler, fail, CODE, notFoundHandler, ok } from './common/response.js';
import { pingDb } from './common/db.js';
import { mountWebApp } from './common/webApp.js';
import { securityHeaders } from './common/security.js';
import { symbolBasePath, symbolRouter } from './common/symbol.js';
import { platformImageBasePath, platformImageRouter } from './common/hom/platformImage.js';

const srcDir = path.dirname(fileURLToPath(import.meta.url));
const routesDir = path.join(srcDir, 'routes');
const appDir = path.join(srcDir, '..', '..', 'App', 'Dawon'); // 안드로이드·iOS 앱의 서버 소스 (2027-01-01, D-72)

/** 앱별 router 폴더 — App/Dawon/{android|ios}/backend/index.js 가 알려 줌 */
export async function appRouterDirs() {
  const dirs = [];
  for (const os of ['android', 'ios']) dirs.push((await import(pathToFileURL(path.join(appDir, os, 'backend', 'index.js')).href)).routerDir);
  return dirs;
}

async function findRouteFiles(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await findRouteFiles(full)));
    else if (/^Route_.+\.js$/.test(entry.name)) files.push(full);
  }
  return files.sort();
}

export async function createApp() {
  const app = express();

  app.disable('x-powered-by');
  // 개발: Vite 프록시(같은 PC)의 X-Forwarded-For 를 믿음. 운영 프록시가 다른 서버면 .env TRUST_PROXY 에 그 주소를 적음 (D-69)
  app.set('trust proxy', env.trustProxy);
  app.use(securityHeaders);

  app.use(
    cors({
      origin: env.corsOrigins.length ? env.corsOrigins : false,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '100kb' }));

  // 서버 상태 확인 — 프록시·감시 도구용. DB까지 연결되면 200, 아니면 500 (2027-01-01, D-69)
  app.get('/api/health', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    try {
      await pingDb();
      return ok(res, { status: 'UP' });
    } catch {
      return fail(res, CODE.SERVER_ERROR, '', { data: { status: 'DB_DOWN' } });
    }
  });

  // 공통 인프라 공개 경로 — 공간톡 심볼 이미지 (모든 화면 공통, 2026-12-25 D-31)
  app.use(symbolBasePath, symbolRouter);
  app.use(platformImageBasePath, platformImageRouter); // 플랫폼 로고·QR (2027-01-01, D-65)

  const routeFiles = [];
  for (const dir of [routesDir, ...(await appRouterDirs())]) routeFiles.push(...(await findRouteFiles(dir)));
  for (const file of routeFiles) {
    const mod = await import(pathToFileURL(file).href);
    if (!mod.basePath || !mod.router) {
      throw new Error(`Route 파일에 basePath·router export 가 없습니다: ${path.relative(srcDir, file)}`);
    }
    app.use(mod.basePath, mod.router);
    console.log(`[ROUTE] ${mod.basePath}  (${path.basename(file)})`);
  }

  app.use('/api', notFoundHandler);
  mountWebApp(app, env.webDist);
  app.use(errorHandler);
  return app;
}
