// 운영 도구 — 백업·복구·감시 프로그램·전용 계정 (D-71), npm run test:int 로 실행
// 운영 폴더를 임시로 만들어 실제 도구를 그대로 실행합니다. 윈도우 작업 스케줄러와 Caddy 는 쓰지 않습니다.
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import { PW, STORAGE, ck, finish, query, wait } from './lib.mjs';
import { ids, makeStaff } from './fixtures.mjs';
import { makeTermsFiles } from './terms.mjs';

const BACK = fileURLToPath(new URL('..', import.meta.url));
const E = process.env;
const home = fs.mkdtempSync(path.join(os.tmpdir(), 'gdw-home-'));
const at = (...p) => path.join(home, ...p);
const PORT = Number(E.PORT) + 100;
const URL_ = `http://127.0.0.1:${PORT}`;
const RDB = 'gdw_int_test_restore';
const [APP, BK] = ['gdw_int_app', 'gdw_int_backup'];
const CLEAN = { GDW_HOME: home, GDW_ENV_FILE: at('config', '.env'), GDW_DB_ADMIN_USER: E.DB_USER, GDW_DB_ADMIN_PASSWORD: E.DB_PASSWORD };
// 시험 실행기가 넘긴 값(DB 계정 등)이 설정 파일보다 앞서지 않도록 지우고 실행
const KEYS = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD', 'PORT', 'STORAGE_ROOT', 'JWT_SECRET', 'USER_DATA_ENC_KEY', 'USER_DATA_HASH_KEY', 'PWD_PEPPER', 'SITE_SECRET_ENC_KEY', 'CORS_ORIGIN', 'NODE_ENV', 'TERMS_DRAFT_VISIBLE', 'HOM_SMS_ENABLED', 'SMS_API_KEY', 'SMS_USER_ID', 'SMS_SENDER_NO'];
const envOf = (more = {}) => Object.fromEntries(Object.entries({ ...E, ...CLEAN, ...more }).filter(([k]) => !KEYS.includes(k)));
const ops = (name, args = [], more) => { const r = spawnSync(process.execPath, [path.join(BACK, 'ops', `${name}.mjs`), ...args], { cwd: BACK, env: envOf(more), encoding: 'utf8', timeout: 60000 }); return { code: r.status, out: r.stdout + r.stderr }; };
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const walk = (d, base = d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name), base) : [path.relative(base, path.join(d, e.name)).replaceAll('\\', '/')])).sort();
const until = async (fn, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await Promise.resolve(fn()).catch(() => false)) return true; await wait(150); } return false; };
const up = () => fetch(`${URL_}/api/health`).then((r) => r.ok, () => false);

let error;
const kids = [];
const root = await mysql.createConnection({ host: E.DB_HOST, port: Number(E.DB_PORT || 3306), user: E.DB_USER, password: E.DB_PASSWORD });
const dropAll = async () => { await root.query(`DROP DATABASE IF EXISTS ${RDB}`); for (const u of [APP, BK]) for (const h of ['localhost', '127.0.0.1']) await root.query(`DROP USER IF EXISTS '${u}'@'${h}'`); };
try {
  await dropAll();
  await makeStaff();
  await makeTermsFiles();
  fs.mkdirSync(`${STORAGE}Task/Evidence/202701`, { recursive: true });
  fs.writeFileSync(`${STORAGE}Task/Evidence/202701/증빙 사진.jpg`, Buffer.alloc(200000, 7));
  fs.mkdirSync(`${STORAGE}Backup`, { recursive: true });
  fs.writeFileSync(`${STORAGE}Backup/old.sql`, 'x');

  // 1. 설치 — 설정 파일을 만들고, 두 번째는 바꾸지 않음
  let r = ops('init', ['--storage', E.STORAGE_ROOT]);
  const made = fs.readFileSync(at('config', '.env'), 'utf8');
  const val = (k) => new RegExp(`^${k}=(.*)$`, 'm').exec(made)?.[1];
  ck('설정 파일 만들기', r.code === 0 && val('NODE_ENV') === 'production' && val('SMS_TEST_MODE') === 'N' && val('TERMS_DRAFT_VISIBLE') === 'false' && Buffer.from(val('USER_DATA_ENC_KEY'), 'base64').length === 32 && val('BACKUP_PASSWORD').length >= 30, r.out);
  ck('비밀값을 화면에 보이지 않음', !['DB_PASSWORD', 'JWT_SECRET', 'BACKUP_PASSWORD', 'USER_DATA_ENC_KEY'].some((k) => r.out.includes(val(k))));
  ck('다시 실행해도 그대로', ops('init').code === 0 && fs.readFileSync(at('config', '.env'), 'utf8') === made);
  ck('Caddy 설정과 감시 프로그램 복사', fs.existsSync(at('config', 'Caddyfile')) && fs.existsSync(at('bin', 'supervisor.mjs')));

  // 시험용 값으로 (암호화 키는 시험 DB 를 만든 것과 같아야 함)
  const copyDir = at('usb');
  const conf = { DB_HOST: E.DB_HOST, DB_PORT: E.DB_PORT || '3306', DB_NAME: E.DB_NAME, DB_USER: APP, DB_PASSWORD: 'int-App-pass-1', BACKUP_DB_USER: BK, BACKUP_DB_PASSWORD: 'int-Backup-pass-1', PORT, STORAGE_ROOT: E.STORAGE_ROOT, BACKUP_PASSWORD: 'int-test-backup-password-123', BACKUP_COPY_DIR: copyDir, BACKUP_KEEP_DAYS: 30, ...Object.fromEntries(['JWT_SECRET', 'USER_DATA_ENC_KEY', 'USER_DATA_HASH_KEY', 'PWD_PEPPER', 'SITE_SECRET_ENC_KEY'].map((k) => [k, E[k]])) };
  const writeConf = (more = {}) => fs.writeFileSync(at('config', '.env'), Object.entries({ ...conf, ...more }).map(([k, v]) => `${k}=${v}`).join('\n'));
  writeConf();

  // 2. 전용 계정
  r = ops('init', ['db']);
  const asApp = await mysql.createConnection({ host: E.DB_HOST, port: conf.DB_PORT, user: APP, password: conf.DB_PASSWORD, database: E.DB_NAME }).catch((e) => e);
  const denied = async (sql) => asApp.query(sql).then(() => false, (e) => /denied/i.test(e.message));
  ck('앱 계정은 읽고 쓰기만', r.code === 0 && (await asApp.query('SELECT COUNT(*) FROM TB_USER'))[0].length === 1 && await denied('DROP TABLE TB_NOTICE_MSG') && await denied('ALTER TABLE TB_USER ADD X INT') && await denied('SELECT * FROM mysql.user'), r.out);
  await asApp.end?.();

  // 3. 백업 — 바깥 드라이브가 없으면 실패를 알리고 관리자에게 알림
  r = ops('backup');
  ck('드라이브가 없으면 실패', r.code === 1 && r.out.includes('바깥 드라이브') && readJson(at('run', 'backup.json')).error, r.out);
  ck('관리자에게 백업 실패 알림', (await query("SELECT COUNT(*) c FROM TB_NOTICE_MSG WHERE RCV_USER_ID=? AND NOTICE_TITLE='백업에 실패했습니다'", [ids[4]]))[0].c === 1);
  fs.mkdirSync(copyDir);
  await wait(1100);
  r = ops('backup');
  const bj = readJson(at('run', 'backup.json'));
  ck('백업과 복사', r.code === 0 && bj.error === null && fs.readdirSync(copyDir).length === 1 && fs.readFileSync(bj.file).equals(fs.readFileSync(bj.copied)), r.out);
  const raw = fs.readFileSync(bj.file);
  ck('암호화됨', !raw.includes('CREATE TABLE') && !raw.includes('db.sql') && !fs.readdirSync(at('run')).some((f) => f.startsWith('backup-')));
  r = ops('restore', [bj.file, '--list']);
  ck('목록', r.code === 0 && r.out.includes('db.sql') && !r.out.includes('old.sql'), r.out);
  r = ops('restore', [bj.file, '--ask', '--list'], { GDW_BACKUP_PASSWORD: 'wrong-password-wrong-password' });
  ck('비밀번호가 다르면 열 수 없음', r.code === 1 && r.out.includes('열지 못했습니다'), r.out);
  const broken = Buffer.from(raw);
  broken[Math.floor(raw.length / 2)] ^= 1;
  fs.writeFileSync(at('broken.gdwb'), broken);
  ck('한 글자만 바뀌어도 알아챔', ops('restore', [at('broken.gdwb'), '--list']).code === 1);

  // 4. 복구 — 새 DB·새 폴더에 그대로
  const rest = at('restored');
  r = ops('restore', [bj.file, '--db', RDB, '--storage', rest, '--env-out', at('restored.env')]);
  ck('복구', r.code === 0 && r.out.includes('회원 5명'), r.out);
  const sums = async (db) => { const [t] = await root.query('SELECT TABLE_NAME n FROM information_schema.TABLES WHERE TABLE_SCHEMA=? ORDER BY LOWER(TABLE_NAME)', [db]); const out = {}; for (const { n } of t) out[n.toLowerCase()] = (await root.query(`CHECKSUM TABLE ${db}.${n}`))[0][0].Checksum; return out; };
  const [a, b] = [await sums(E.DB_NAME), await sums(RDB)];
  ck('모든 표의 내용이 같음', Object.keys(a).length === 55 && JSON.stringify(a) === JSON.stringify(b), Object.keys(a).filter((k) => a[k] !== b[k]));
  const [fa, fb] = [walk(STORAGE).filter((f) => !f.startsWith('Backup/')), walk(path.join(rest, 'gonggandawon'))];
  ck('파일이 모두 같음 (한글 이름 포함)', fa.length > 4 && JSON.stringify(fa) === JSON.stringify(fb) && fa.every((f) => fs.readFileSync(STORAGE + f).equals(fs.readFileSync(path.join(rest, 'gonggandawon', f)))), [fa, fb]);
  ck('설정 파일도 같음', fs.readFileSync(at('restored.env')).equals(fs.readFileSync(at('config', '.env'))));
  ck('자료가 있으면 덮어쓰지 않음', ops('restore', [bj.file, '--db', RDB]).out.includes('이미 표가 있습니다') && ops('restore', [bj.file, '--storage', rest]).out.includes('비어 있지 않습니다') && ops('restore', [bj.file, '--db', E.DB_NAME]).code === 1);

  // 5. 오래된 백업 정리 — 우리 이름만, 최근 7개는 남김
  const { prune } = await import('../ops/backup.mjs');
  const pd = at('prune');
  fs.mkdirSync(pd);
  for (let i = 1; i <= 12; i += 1) { const f = path.join(pd, `gdw_202601${String(i).padStart(2, '0')}-041000.gdwb`); fs.writeFileSync(f, ''); fs.utimesSync(f, 1, 1); }
  fs.writeFileSync(path.join(pd, '가족사진.zip'), '');
  ck('정리', prune(pd, 30) === 5 && fs.readdirSync(pd).length === 8 && fs.existsSync(path.join(pd, '가족사진.zip')));

  // 6. 감시 프로그램 — 실제 서버를 전용 계정으로 켬
  const rel = '20270101-000000_aaaaaaa';
  fs.mkdirSync(at('releases', rel, 'Web', 'Dawon', 'dist', 'assets'), { recursive: true });
  fs.symlinkSync(BACK, at('releases', rel, 'backend'), 'junction');
  fs.writeFileSync(at('releases', rel, 'Web', 'Dawon', 'dist', 'index.html'), '<!doctype html><title>화면</title>');
  fs.writeFileSync(at('releases', rel, 'Web', 'Dawon', 'dist', 'assets', 'a-123.js'), '1');
  fs.writeFileSync(at('current.txt'), rel);
  // 응답 확인 간격 3초 — 더 짧으면(예: 0.7초) 서버가 켜지는 데 4초만 걸려도 멈춘 것으로 보고 계속 다시 켜서 시험이 가끔 실패함 (2027-01-02)
  const supervise = () => { const c = spawn(process.execPath, [at('bin', 'supervisor.mjs')], { cwd: home, env: envOf({ GDW_NODE_ENV: 'test', GDW_CHECK_MS: '3000', GDW_BACKUP_AT: '99:99' }), stdio: 'ignore' }); c.done = new Promise((x) => { c.on('exit', x); }); kids.push(c); return c; };
  const st = () => readJson(at('run', 'status.json'));
  let s = supervise();
  ck('서버를 켬', await until(up), fs.readdirSync(at('logs')).map((f) => fs.readFileSync(at('logs', f), 'utf8').slice(-600)));
  const login = () => fetch(`${URL_}/api/web/dawon/aut/lgn/dtl/020000`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 't40@example.test', password: PW, device: { deviceUuid: 'uuid-ops-0001' } }) }).then((x) => x.json());
  ck('전용 계정으로 로그인까지 됨', (await login()).code === '0000');
  const page = await fetch(`${URL_}/web/dawon/mbr/prf/upd/040000`);
  ck('화면 주소는 index.html', page.status === 200 && (await page.text()).includes('<title>화면') && page.headers.get('content-security-policy').includes("script-src 'self' https://challenges.cloudflare.com") && page.headers.get('cache-control') === 'no-cache');
  const asset = await fetch(`${URL_}/assets/a-123.js`);
  ck('화면 조각은 오래 보관, 없는 조각은 404', asset.headers.get('cache-control').includes('immutable') && (await fetch(`${URL_}/assets/none.js`)).status === 404 && (await (await fetch(`${URL_}/api/none`)).json()).code === '4040' && !(await (await fetch(`${URL_}/..%2f..%2fbackend/package.json`)).text()).includes('gonggandawon-backend'));
  const dup = supervise();
  ck('두 번 켜지지 않음', (await dup.done) === 1 && await up());
  const first = st().server;
  process.kill(first);
  ck('꺼지면 다시 켬', await until(async () => st().server && st().server !== first && await up()) && st().restarts === 1, st());
  const second = st().server;
  fs.writeFileSync(at('run', 'command.txt'), 'restart');
  ck('명령으로 다시 켬', await until(async () => st().server && st().server !== second && await up()), st());
  const log = fs.readFileSync(at('logs', fs.readdirSync(at('logs')).find((f) => f.startsWith('server-'))), 'utf8');
  ck('정상 종료를 거침', log.includes('종료 (감시 프로그램)'));
  await wait(1100);
  fs.writeFileSync(at('run', 'command.txt'), 'backup');
  ck('감시 프로그램이 백업', await until(() => fs.readdirSync(copyDir).filter((f) => f.endsWith('.gdwb')).length === 2), fs.readdirSync(at('logs')));
  r = ops('check', ['--local']);
  ck('점검 명령', ['정상  접속', '정상  필요한 권한만 가진 계정', '정상  표와 기본 자료', '정상  서버 응답', '정상  화면 응답', '정상  최근 백업', '문제  약관 4종 게시'].every((x) => r.out.includes(x)) && !r.out.includes('int-App-pass'), r.out);
  s.kill();
  await s.done;
  ck('감시 프로그램이 강제로 꺼지면 서버도 끝남', await until(async () => !(await up())));
  s = supervise();
  await until(up);
  fs.writeFileSync(at('run', 'command.txt'), 'stop');
  ck('멈춤 명령', (await Promise.race([s.done, wait(15000).then(() => 'timeout')])) === 0 && !(await up()) && st().stoppedAt);

  // 7. 공개 자료 옮기기
  const file = at('public.tar');
  ck('약관을 게시하지 않았으면 알려 줌', ops('public-data', ['export', file]).out.includes('게시한 약관이 없습니다'));
  const { createHash } = await import('node:crypto');
  const [t] = await query("SELECT * FROM TB_TERMS WHERE TERMS_TYPE_CD='TERMS'");
  await query("UPDATE TB_TERMS SET TERMS_STS_CD='PUBLISHED', EFFECT_DT='2027-01-01', FILE_HASH=? WHERE TERMS_ID=?", [createHash('sha256').update(fs.readFileSync(`${STORAGE}${t.SAVE_PATH}/${t.SAVE_FILE_NM}`)).digest('hex'), t.TERMS_ID]);
  await query("UPDATE TB_HOM_PLATFORM SET SUMMARY_CN='바꾼 소개' WHERE PLATFORM_ID='HP00000001'");
  r = ops('public-data', ['export', file]);
  ck('내보내기', r.code === 0 && r.out.includes('TB_TERMS: 1건'), r.out);
  const store2 = at('store2');
  fs.mkdirSync(path.join(store2, 'gonggandawon'), { recursive: true });
  for (const h of ['localhost', '127.0.0.1']) await root.query(`GRANT SELECT, INSERT, UPDATE, DELETE ON ${RDB}.* TO '${APP}'@'${h}'`);
  writeConf({ DB_NAME: RDB, STORAGE_ROOT: store2 });
  ck('회원이 있으면 확인을 요구', ops('public-data', ['import', file]).out.includes('--overwrite'));
  r = ops('public-data', ['import', file, '--overwrite']);
  const [[got]] = await root.query(`SELECT (SELECT SUMMARY_CN FROM ${RDB}.TB_HOM_PLATFORM WHERE PLATFORM_ID='HP00000001') s, (SELECT TERMS_STS_CD FROM ${RDB}.TB_TERMS WHERE TERMS_ID=?) t`, [t.TERMS_ID]);
  ck('넣기', r.code === 0 && got.s === '바꾼 소개' && got.t === 'PUBLISHED' && fs.existsSync(path.join(store2, 'gonggandawon', t.SAVE_PATH, t.SAVE_FILE_NM)), [r.out, got]);

  // 8. 첫 관리자·설계 비교
  ck('관리자가 있으면 거절', ops('make-admin', [], { GDW_ADMIN_EMAIL: 't40@example.test' }).out.includes('이미 있습니다'));
  await root.query(`UPDATE ${RDB}.TB_USER SET USER_ROLE_CD='USER', USER_TYPE_CD='GENERAL'`);
  r = ops('make-admin', [], { GDW_ADMIN_EMAIL: 't40@example.test' });
  ck('첫 관리자 지정', r.code === 0 && (await root.query(`SELECT COUNT(*) c FROM ${RDB}.TB_USER WHERE USER_ROLE_CD='ADMIN' AND USER_TYPE_CD='STAFF' AND USER_ID=?`, [ids[0]]))[0][0].c === 1, r.out);
  const { missingInDb } = await import('../ops/schema.mjs');
  const ddl = fileURLToPath(new URL('../../docs/Table/CREATE_TABLES.sql', import.meta.url));
  await root.query(`USE ${RDB}`);
  const q = async (x) => (await root.query(x))[0];
  ck('설계와 DB 가 같음', (await missingInDb(q, ddl)).length === 0);
  await root.query(`DELETE FROM TB_MESSAGE_MASTER WHERE MSG_CD='MBR_E_0031'`);
  ck('없는 메시지를 찾음', (await missingInDb(q, ddl)).join() === '메시지 MBR_E_0031');
  await root.query('ALTER TABLE TB_USER DROP COLUMN WITHDRAW_PROC_CN');
  ck('없는 칸을 찾음', (await missingInDb(q, ddl)).join() === '칸 TB_USER.WITHDRAW_PROC_CN');
} catch (e) { error = e; } finally {
  kids.forEach((k) => k.kill());
  await wait(500);
  await dropAll();
  await root.end();
  try { execFileSync('cmd', ['/c', 'rmdir', at('releases', '20270101-000000_aaaaaaa', 'backend')], { stdio: 'ignore' }); } catch { /* 만들기 전에 끝난 경우 */ }
  if (!fs.existsSync(at('releases', '20270101-000000_aaaaaaa', 'backend'))) fs.rmSync(home, { recursive: true, force: true, maxRetries: 3 });
}
await finish(error);
