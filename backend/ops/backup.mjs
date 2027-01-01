// 백업 — npm run ops:backup (감시 프로그램이 매일 새벽 4시 10분에도 실행, 2027-01-01, D-71)
// DB 전체 + 저장 파일 + 설정 파일(.env)을 한 파일로 묶어 BACKUP_PASSWORD 로 암호화하고, 바로 다시 풀어 확인한 뒤 바깥 드라이브에 복사합니다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { pipeline } from 'node:stream/promises';
import { at, dbBin, die, ENV_FILE, listBackup, main, readEnv, run, sealTo, stamp, TAR } from './lib.mjs';

const NAME_RE = /^gdw_\d{8}-\d{6}\.gdwb$/;
const MIN_KEEP = 7; // 오래됐어도 이만큼은 남김

/** DB 를 파일로 — 내용이 끝까지 나왔는지 확인 */
async function dumpDb(env, file) {
  await run(dbBin('mariadb-dump', env), [
    `--host=${env.DB_HOST}`, `--port=${env.DB_PORT || 3306}`, `--user=${env.BACKUP_DB_USER || env.DB_USER}`,
    '--default-character-set=utf8mb4', '--single-transaction', '--quick', '--hex-blob', '--skip-triggers', '--skip-lock-tables', env.DB_NAME,
  ], { env: { MYSQL_PWD: env.BACKUP_DB_PASSWORD || env.DB_PASSWORD }, stdout: fs.createWriteStream(file) });
  const { size } = fs.statSync(file);
  const tail = Buffer.alloc(Math.min(200, size));
  const fd = fs.openSync(file, 'r');
  fs.readSync(fd, tail, 0, tail.length, size - tail.length);
  fs.closeSync(fd);
  if (!tail.toString().includes('Dump completed')) die('DB 내보내기가 끝까지 되지 않았습니다.');
}

async function pack(env, work, out) {
  const t = spawn(TAR, ['-cf', '-', '--exclude', 'gonggandawon/Backup', '-C', work, 'db.sql', 'server.env', 'manifest.json', '-C', env.STORAGE_ROOT, 'gonggandawon'], { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
  let err = '';
  t.stderr.on('data', (d) => { err += d; });
  const closed = new Promise((r) => { t.on('close', r); });
  await pipeline(t.stdout, ...sealTo(out, env.BACKUP_PASSWORD));
  if (await closed) die(`파일을 묶지 못했습니다.\n${err.slice(-800)}`);
}

/** 보관 기간이 지난 백업 지우기 — 우리가 만든 이름만, 최근 MIN_KEEP 개는 남김 */
export function prune(dir, days, now = Date.now()) {
  const all = fs.readdirSync(dir).filter((f) => NAME_RE.test(f)).sort().reverse();
  const old = all.slice(MIN_KEEP).filter((f) => now - fs.statSync(path.join(dir, f)).mtimeMs > days * 864e5);
  old.forEach((f) => fs.rmSync(path.join(dir, f)));
  return old.length;
}

export async function backup(env) {
  if (!env.BACKUP_PASSWORD || env.BACKUP_PASSWORD.length < 20) die('config\\.env 의 BACKUP_PASSWORD 가 비었거나 20자보다 짧습니다.');
  if (!env.STORAGE_ROOT || !fs.existsSync(path.join(env.STORAGE_ROOT, 'gonggandawon'))) die('STORAGE_ROOT 의 gonggandawon 폴더가 없습니다.');
  const dir = env.BACKUP_DIR || at('backup');
  fs.mkdirSync(dir, { recursive: true });
  fs.mkdirSync(at('run'), { recursive: true });
  const work = fs.mkdtempSync(at('run', 'backup-'));
  const name = `gdw_${stamp()}.gdwb`;
  const partial = path.join(dir, `${name}.partial`);
  try {
    await dumpDb(env, path.join(work, 'db.sql'));
    fs.copyFileSync(ENV_FILE, path.join(work, 'server.env'));
    fs.writeFileSync(path.join(work, 'manifest.json'), JSON.stringify({ made: new Date().toISOString(), db: env.DB_NAME, release: process.env.GDW_RELEASE || null }));
    await pack(env, work, partial).catch(() => pack(env, work, partial)); // 묶는 사이 파일이 지워진 경우 한 번 더
    const files = await listBackup(partial, env.BACKUP_PASSWORD);
    if (!['db.sql', 'server.env', 'manifest.json'].every((f) => files.includes(f))) die('백업 안에 빠진 파일이 있습니다.');
    fs.renameSync(partial, path.join(dir, name));
    const keep = Number(env.BACKUP_KEEP_DAYS || 30);
    prune(dir, keep);
    let copied = null;
    if (env.BACKUP_COPY_DIR) {
      if (!fs.existsSync(env.BACKUP_COPY_DIR)) die(`백업은 만들었지만 바깥 드라이브(BACKUP_COPY_DIR)를 찾지 못해 복사하지 못했습니다: ${env.BACKUP_COPY_DIR}`);
      copied = path.join(env.BACKUP_COPY_DIR, name);
      fs.copyFileSync(path.join(dir, name), `${copied}.partial`);
      if (fs.statSync(`${copied}.partial`).size !== fs.statSync(path.join(dir, name)).size) die('바깥 드라이브에 복사한 크기가 다릅니다.');
      fs.renameSync(`${copied}.partial`, copied);
      prune(env.BACKUP_COPY_DIR, keep);
    }
    return { file: path.join(dir, name), copied, fileCnt: files.length, size: fs.statSync(path.join(dir, name)).size };
  } finally {
    fs.rmSync(work, { recursive: true, force: true }); // 암호화하지 않은 DB 파일을 남기지 않음
    fs.rmSync(partial, { force: true });
  }
}

/** 마지막 결과 기록 — 감시 프로그램과 점검 명령이 읽음 */
function record(patch) {
  const file = at('run', 'backup.json');
  const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  fs.writeFileSync(file, JSON.stringify({ ...old, ...patch }, null, 2));
}

/** 직원 관리자에게 알림 (하루에 한 번) — 알림을 남기지 못해도 백업 결과에는 영향 없음 */
async function notifyFail(reason) {
  process.env.GDW_ENV_FILE = ENV_FILE;
  const { withTransaction } = await import('../src/common/db.js');
  const { nextId } = await import('../src/common/idGenerator.js');
  const { msg } = await import('../src/common/message.js');
  await withTransaction(async (tx) => {
    const title = await msg('SYS_I_0011');
    const [{ cnt }] = await tx.query('SELECT COUNT(*) AS cnt FROM TB_NOTICE_MSG WHERE NOTICE_TITLE = ? AND REG_DT > DATE_SUB(NOW(), INTERVAL 20 HOUR)', [title]);
    if (Number(cnt)) return;
    for (const a of await tx.query("SELECT USER_ID AS id FROM TB_USER WHERE USER_ROLE_CD = 'ADMIN' AND USER_TYPE_CD = 'STAFF' AND USER_STS_CD = 'ACTIVE' AND DEL_YN = 'N'")) {
      await tx.query("INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, READ_YN, REG_USER_ID, MOD_USER_ID) VALUES (?, ?, 'SYSTEM', ?, ?, 'N', 'SYSTEM', 'SYSTEM')", [await nextId(tx, 'TB_NOTICE_MSG'), a.id, title, (await msg('SYS_I_0012', reason.split('\n')[0])).slice(0, 1000)]);
    }
  });
}

// 직접 실행했을 때만 (연결된 폴더를 거쳐도 알아보도록 실제 위치로 비교)
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  main(async () => {
    try {
      const r = await backup(readEnv());
      record({ okAt: new Date().toISOString(), file: r.file, copied: r.copied, size: r.size, error: null });
      console.log(`백업 완료: ${r.file} (${(r.size / 1048576).toFixed(1)}MB, 파일 ${r.fileCnt}개)${r.copied ? `\n바깥 드라이브 복사: ${r.copied}` : '\n주의: BACKUP_COPY_DIR 이 없어 이 PC 에만 있습니다.'}`);
    } catch (e) {
      record({ failAt: new Date().toISOString(), error: e.message });
      await notifyFail(e.message).catch((x) => console.error('알림을 남기지 못했습니다:', x.message));
      throw e;
    }
  });
}
