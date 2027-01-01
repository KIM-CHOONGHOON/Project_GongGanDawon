// 복구 — npm run ops:restore -- <백업 파일> [--db 이름] [--storage 폴더] [--env-out 파일] [--list]   (2027-01-01, D-71)
// 비어 있는 DB 와 폴더에만 풉니다. 이미 자료가 있으면 멈추므로 지금 자료를 덮어쓰지 않습니다.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import mysql from 'mysql2/promise';
import { adminDb, ask, at, dbBin, die, ENV_FILE, listBackup, main, openFrom, readEnv, run, TAR } from './lib.mjs';

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(`--${name}`); return i < 0 ? null : args[i + 1]; };

main(async () => {
  const file = args.find((a) => a.endsWith('.gdwb')) ?? die('백업 파일(.gdwb)을 적어 주세요.');
  if (!fs.existsSync(file)) die(`파일이 없습니다: ${file}`);
  const cur = fs.existsSync(ENV_FILE) ? readEnv() : {};
  const password = cur.BACKUP_PASSWORD && !args.includes('--ask') ? cur.BACKUP_PASSWORD : await ask('백업 비밀번호', { hidden: true, envName: 'GDW_BACKUP_PASSWORD' });
  const files = await listBackup(file, password);
  console.log(`백업 확인: 손상 없음, 파일 ${files.length}개`);
  if (args.includes('--list')) { console.log(files.join('\n')); return; }

  fs.mkdirSync(at('run'), { recursive: true });
  const work = fs.mkdtempSync(at('run', 'restore-'));
  try {
    const t = spawn(TAR, ['-xf', '-', '-C', work], { stdio: ['pipe', 'ignore', 'pipe'], windowsHide: true });
    let err = '';
    t.stderr.on('data', (d) => { err += d; });
    const closed = new Promise((r) => { t.on('close', r); });
    await openFrom(file, password, t.stdin);
    if (await closed) die(`백업을 풀지 못했습니다.\n${err}`);

    const envOut = opt('env-out');
    if (envOut) {
      if (fs.existsSync(envOut)) die(`설정 파일이 이미 있습니다: ${envOut}`);
      fs.mkdirSync(path.dirname(path.resolve(envOut)), { recursive: true });
      fs.copyFileSync(path.join(work, 'server.env'), envOut);
      console.log(`설정 파일을 꺼냈습니다: ${envOut}`);
    }
    const dbName = opt('db');
    const storage = opt('storage');
    if (storage && fs.existsSync(path.join(storage, 'gonggandawon')) && fs.readdirSync(path.join(storage, 'gonggandawon')).length) die(`폴더가 비어 있지 않습니다: ${path.join(storage, 'gonggandawon')}`);
    if (dbName) {
      if (!/^\w{1,64}$/.test(dbName)) die('DB 이름은 영문·숫자·밑줄만 쓸 수 있습니다.');
      const saved = readEnv(path.join(work, 'server.env'));
      const admin = await adminDb({ ...saved, ...cur });
      const conn = await mysql.createConnection(admin).catch((e) => die(`DB 에 접속하지 못했습니다: ${e.code}`));
      const [[{ cnt }]] = await conn.query('SELECT COUNT(*) AS cnt FROM information_schema.TABLES WHERE TABLE_SCHEMA = ?', [dbName]);
      if (Number(cnt)) { await conn.end(); die(`DB '${dbName}' 에 이미 표가 있습니다. 비어 있는 새 DB 이름을 적어 주세요.`); }
      await conn.query(`CREATE DATABASE IF NOT EXISTS ${dbName} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
      await run(dbBin('mariadb', { ...saved, ...cur }), [`--host=${admin.host}`, `--port=${admin.port}`, `--user=${admin.user}`, '--default-character-set=utf8mb4', dbName], { env: { MYSQL_PWD: admin.password }, stdin: fs.createReadStream(path.join(work, 'db.sql')) });
      const [[t2]] = await conn.query('SELECT COUNT(*) AS cnt FROM information_schema.TABLES WHERE TABLE_SCHEMA = ?', [dbName]);
      const [[u]] = await conn.query(`SELECT COUNT(*) AS cnt FROM ${dbName}.TB_USER`);
      await conn.end();
      console.log(`DB 복구: ${dbName} (표 ${t2.cnt}개, 회원 ${u.cnt}명)`);
    }
    if (storage) {
      fs.cpSync(path.join(work, 'gonggandawon'), path.join(storage, 'gonggandawon'), { recursive: true });
      console.log(`파일 복구: ${path.join(storage, 'gonggandawon')}`);
    }
    if (!dbName && !storage && !envOut) console.log('확인만 했습니다. 복구하려면 --db, --storage, --env-out 을 적어 주세요.');
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
});
