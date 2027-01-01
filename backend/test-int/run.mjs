// 통합 시험 실행 — npm run test:int [파일 이름 일부 …]   (2027-01-01, D-69)
// 시험 파일마다 새 DB(gdw_int_test_*)·새 저장 폴더·새 서버를 만들고 끝나면 지웁니다. 개발 DB와 C:\GongGanDaWon_Storage 는 쓰지 않습니다.
// DB 접속 정보만 backend/.env 에서 읽고, 암호화 키는 시험용으로 새로 만들며, 문자·AI·봇 확인 키는 비워서 바깥으로 아무것도 보내지 않습니다.
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';

const here = path.dirname(fileURLToPath(import.meta.url));
const backend = path.resolve(here, '..');
const DDL = path.resolve(backend, '..', 'docs', 'Table', 'CREATE_TABLES.sql');
const PREFIX = 'gdw_int_test_';
const PARALLEL = 3;
const FIRST_PORT = 4110;
const LIMIT_MS = 120 * 1000;

const own = dotenv.parse(fs.readFileSync(path.join(backend, '.env')));
const key32 = () => randomBytes(32).toString('base64');
const BLANK = [
  'SMS_API_KEY',
  'SMS_USER_ID',
  'SMS_SENDER_NO',
  'ANTHROPIC_API_KEY',
  'ANTHROPIC_AUTH_TOKEN',
  'TURNSTILE_SECRET_KEY',
  'CORS_ORIGIN',
  'R2_ACCOUNT_ID',
  'R2_ACCESS_KEY_ID',
  'R2_SECRET_ACCESS_KEY',
  'R2_BUCKET',
];
const KEYS = { JWT_SECRET: key32(), USER_DATA_ENC_KEY: key32(), USER_DATA_HASH_KEY: key32(), PWD_PEPPER: key32(), SITE_SECRET_ENC_KEY: key32() };
const wait = (ms) =>
  new Promise((r) => {
    setTimeout(r, ms);
  });
const connect = () =>
  mysql.createConnection({
    host: own.DB_HOST,
    port: Number(own.DB_PORT || 3306),
    user: own.DB_USER,
    password: own.DB_PASSWORD || '',
    charset: 'utf8mb4',
    multipleStatements: true,
  });

/** 자식 프로세스 실행 → { code, out } */
function run(args, env, onSpawn) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, args, { cwd: backend, env, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    child.stdout.on('data', (d) => {
      out += d;
    });
    child.stderr.on('data', (d) => {
      out += d;
    });
    child.on('exit', (code) => resolve({ code, out }));
    onSpawn?.(child);
  });
}

async function runFile(file, index, appOs = '') {
  const name = path.basename(file, '.test.mjs') + (appOs && `@${appOs}`);
  const db = `${PREFIX}${name.replace(/[^a-z0-9]/gi, '_')}`;
  const port = FIRST_PORT + index;
  const storage = fs.mkdtempSync(path.join(os.tmpdir(), 'gdw-int-'));
  const env = {
    ...process.env,
    ...Object.fromEntries(BLANK.map((k) => [k, ''])),
    ...KEYS,
    DB_NAME: db,
    PORT: String(port),
    STORAGE_ROOT: storage,
    HOM_SMS_ENABLED: 'false',
    TERMS_DRAFT_VISIBLE: 'true',
    NODE_ENV: 'test',
    TEST_APP_OS: appOs,
    TEST_URL: `http://127.0.0.1:${port}`,
  };
  const conn = await connect();
  let server;
  let serverDone;
  const started = Date.now();
  try {
    await conn.query(`DROP DATABASE IF EXISTS ${db}; CREATE DATABASE ${db} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; USE ${db}`);
    await conn.query(fs.readFileSync(DDL, 'utf8'));
    serverDone = run(['src/server.js'], env, (c) => {
      server = c;
    });
    for (let i = 0; ; i += 1) {
      if (i > 100 || server.exitCode !== null) throw new Error(`시험 서버가 시작되지 않았습니다.\n${(await Promise.race([serverDone, wait(10)]))?.out ?? ''}`);
      if (
        await fetch(`${env.TEST_URL}/api/health`).then(
          (r) => r.ok,
          () => false,
        )
      )
        break;
      await wait(100);
    }
    let timer;
    const r = await run([file], env, (c) => {
      timer = setTimeout(() => c.kill(), LIMIT_MS);
    });
    clearTimeout(timer);
    server.kill();
    const log = (await serverDone).out.split('\n').filter((l) => l.startsWith('[ERROR]'));
    return { name, ok: r.code === 0, sec: (Date.now() - started) / 1000, out: r.out.trim(), log };
  } catch (e) {
    return { name, ok: false, sec: (Date.now() - started) / 1000, out: e.stack, log: [] };
  } finally {
    server?.kill();
    await serverDone;
    await conn.query(`DROP DATABASE IF EXISTS ${db}`);
    await conn.end();
    fs.rmSync(storage, { recursive: true, force: true, maxRetries: 3 });
  }
}

const picks = process.argv.slice(2);
const files = fs
  .readdirSync(here)
  .filter((f) => f.endsWith('.test.mjs') && (!picks.length || picks.some((p) => f.includes(p))))
  .sort();
// 업무 흐름 시험은 앱 서버로도 한 번 더 (D-72) — 그 앱에 대화 화면이 생긴 뒤부터
const APP_TESTS = ['02_flow.test.mjs', '04_task.test.mjs', '05_friend.test.mjs', '11_withdraw.test.mjs', '14_my.test.mjs'];
const apps = ['android', 'ios'].filter((o) => fs.existsSync(path.resolve(backend, '..', 'App', 'Dawon', o, 'router', 'cht')));
const jobs = files.flatMap((f) => [[f, ''], ...(APP_TESTS.includes(f) ? apps.map((o) => [f, o]) : [])]);
const results = [];
let next = 0;
await Promise.all(
  Array.from({ length: PARALLEL }, async () => {
    while (next < jobs.length) {
      const i = next;
      next += 1;
      const r = await runFile(path.join(here, jobs[i][0]), i, jobs[i][1]);
      results.push(r);
      console.log(`${r.ok ? '통과' : '실패'}  ${r.name}  (${r.sec.toFixed(1)}초)  ${r.out.split('\n').at(-1)}`);
      if (!r.ok) console.log(r.out);
      if (r.log.length) console.log(`  서버 오류 기록 ${r.log.length}건\n  ${r.log.slice(0, 5).join('\n  ')}`);
    }
  }),
);
const bad = results.filter((r) => !r.ok || r.log.length);
const total = results.reduce((n, r) => n + Number(/통과 (\d+)/.exec(r.out.split('\n').at(-1))?.[1] ?? 0), 0);
console.log(`\n파일 ${results.length}개 · 통과한 확인 ${total}건 · 문제 있는 파일 ${bad.length}개`);
process.exit(bad.length || !results.length ? 1 : 0);
