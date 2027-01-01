// 처음 설치 — npm run ops:init (폴더와 설정 파일) · npm run ops:init -- db (DB 와 전용 계정)   (2027-01-01, D-71)
// 만든 키와 비밀번호는 config\.env 에만 적고 화면에 보이지 않습니다. 이미 있는 설정 파일과 DB 는 바꾸지 않습니다.
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import mysql from 'mysql2/promise';
import { adminDb, at, DDL_FILE, die, ENV_FILE, HOME, main, readEnv, REPO } from './lib.mjs';

const secret = (n = 32) => randomBytes(n).toString('base64');
const word = (n = 30) => randomBytes(n).toString('base64url');

function makeFolders() {
  ['config', 'bin', 'releases', 'run', 'logs', 'backup'].forEach((d) => fs.mkdirSync(at(d), { recursive: true }));
  const caddy = at('config', 'Caddyfile');
  if (!fs.existsSync(caddy)) fs.copyFileSync(path.join(REPO, 'deploy', 'windows', 'Caddyfile'), caddy);
  fs.copyFileSync(path.join(REPO, 'backend', 'ops', 'supervisor.mjs'), at('bin', 'supervisor.mjs'));
}

/** .env.example 을 바탕으로 운영 설정 — 키는 새로 만들고, 사람이 넣을 값은 비워 둠 */
export function makeEnv(example, storage) {
  const set = {
    NODE_ENV: 'production', DB_HOST: '127.0.0.1', DB_NAME: 'gonggandawon', DB_USER: 'gdw_app', DB_PASSWORD: word(), BACKUP_DB_USER: 'gdw_backup', BACKUP_DB_PASSWORD: word(),
    CORS_ORIGIN: 'https://gonggandawon.kr', JWT_SECRET: secret(48), USER_DATA_ENC_KEY: secret(), USER_DATA_HASH_KEY: secret(), PWD_PEPPER: secret(), SITE_SECRET_ENC_KEY: secret(),
    SMS_TEST_MODE: 'N', HOM_SMS_ENABLED: 'false', TERMS_DRAFT_VISIBLE: 'false', STORAGE_ROOT: storage, BACKUP_PASSWORD: word(24), BACKUP_KEEP_DAYS: '30', BACKUP_COPY_DIR: '',
  };
  const seen = new Set();
  let out = example.replace(/\r/g, '').replace(/^([A-Z0-9_]+)=.*$/gm, (line, k) => { seen.add(k); return k in set ? `${k}=${set[k]}` : line; });
  const rest = Object.keys(set).filter((k) => !seen.has(k));
  if (rest.length) out += `\n# --- 운영 전용 ---\n${rest.map((k) => `${k}=${set[k]}`).join('\n')}\n`;
  return out;
}

async function initFiles() {
  makeFolders();
  const i = process.argv.indexOf('--storage');
  const storage = path.resolve(i > 0 ? process.argv[i + 1] : 'C:\\GongGanDaWon_Storage');
  fs.mkdirSync(path.join(storage, 'gonggandawon'), { recursive: true });
  if (fs.existsSync(ENV_FILE)) console.log(`설정 파일이 이미 있어 그대로 둡니다: ${ENV_FILE}`);
  else {
    fs.writeFileSync(ENV_FILE, makeEnv(fs.readFileSync(path.join(REPO, 'backend', '.env.example'), 'utf8'), storage), { flag: 'wx' });
    console.log(`설정 파일을 만들었습니다: ${ENV_FILE}`);
    console.log('메모장으로 열어 SMS_API_KEY · SMS_USER_ID · SMS_SENDER_NO · BACKUP_COPY_DIR 을 채워 주세요.');
    console.log('BACKUP_PASSWORD 는 이 PC 밖에 따로 적어 두세요. 잃으면 백업을 열 수 없습니다.');
  }
  console.log(`운영 폴더: ${HOME}`);
}

const ident = (v) => (/^\w{1,64}$/.test(v) ? v : die(`쓸 수 없는 이름입니다: ${v}`));
/** DB 와 계정 — 앱 계정은 자료 읽기·쓰기만(표를 바꾸거나 지울 수 없음), 백업 계정은 읽기만 */
async function initDb() {
  const env = readEnv();
  const db = ident(env.DB_NAME);
  const conn = await mysql.createConnection({ ...(await adminDb(env)), charset: 'utf8mb4', multipleStatements: true }).catch((e) => die(`DB 에 접속하지 못했습니다: ${e.code}`));
  try {
    const [[{ cnt }]] = await conn.query('SELECT COUNT(*) AS cnt FROM information_schema.TABLES WHERE TABLE_SCHEMA = ?', [db]);
    const hasTables = Number(cnt) > 0;
    if (!hasTables && !process.argv.includes('--accounts-only')) {
      await conn.query(`CREATE DATABASE IF NOT EXISTS ${db} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; USE ${db}`);
      await conn.query(fs.readFileSync(DDL_FILE, 'utf8'));
      console.log(`DB 를 만들고 표를 넣었습니다: ${db}`);
    } else console.log(`DB '${db}' 의 표는 그대로 두고 계정만 맞춥니다.`);
    for (const [user, pwd, grants] of [[env.DB_USER, env.DB_PASSWORD, 'SELECT, INSERT, UPDATE, DELETE'], [env.BACKUP_DB_USER, env.BACKUP_DB_PASSWORD, 'SELECT, SHOW VIEW, LOCK TABLES']]) {
      if (!user || user === 'root' || !pwd) die('config\\.env 의 DB_USER·BACKUP_DB_USER 와 비밀번호를 확인해 주세요 (root 는 쓸 수 없습니다).');
      for (const host of ['localhost', '127.0.0.1']) {
        await conn.query(`CREATE USER IF NOT EXISTS ?@? IDENTIFIED BY ?`, [user, host, pwd]);
        await conn.query(`ALTER USER ?@? IDENTIFIED BY ?`, [user, host, pwd]);
        await conn.query(`GRANT ${grants} ON ${db}.* TO ?@?`, [user, host]);
      }
      console.log(`계정: ${user} (${grants})`);
    }
  } finally { await conn.end(); }
}

main(() => (process.argv[2] === 'db' ? initDb() : initFiles()));
