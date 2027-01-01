// 운영 도구 공통 — 사무실 윈도우 PC 기준 (2027-01-01, D-71, docs/Design/17_OPERATION.md)
// 운영 폴더(GDW_HOME, 기본 C:\GongGanDaWon_Server): config(설정) · releases(버전별) · bin · run(상태) · logs · backup
import { spawn } from 'node:child_process';
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { createGunzip, createGzip } from 'node:zlib';
import dotenv from 'dotenv';

export const HOME = path.resolve(process.env.GDW_HOME || 'C:\\GongGanDaWon_Server');
export const at = (...p) => path.join(HOME, ...p);
export const ENV_FILE = process.env.GDW_ENV_FILE || at('config', '.env');
export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const DDL_FILE = path.join(REPO, 'docs', 'Table', 'CREATE_TABLES.sql');
export const TAR = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe'); // 윈도우에 들어 있는 bsdtar

/** 안내하고 끝낼 오류 (자세한 위치 없이 글만 보임) */
export class OpsError extends Error {}
export const die = (text) => { throw new OpsError(text); };
/** 도구 실행 틀 — 오류면 한글로 알리고 1로 끝냄 */
export async function main(fn) {
  try { await fn(); process.exit(0); } catch (e) {
    console.error(`\n실패: ${e instanceof OpsError ? e.message : e?.stack ?? e}`);
    process.exit(1);
  }
}

export function readEnv(file = ENV_FILE) {
  if (!fs.existsSync(file)) die(`설정 파일이 없습니다: ${file}\n먼저 npm run ops:init 을 실행해 주세요.`);
  return dotenv.parse(fs.readFileSync(file));
}
/** '20270102-153000' (한국 시간) */
export const stamp = (d = new Date()) => new Date(d.getTime() + 9 * 3600e3).toISOString().slice(0, 19).replace(/[-:]/g, '').replace('T', '-');

/** 프로그램 실행 → 표준 출력. stdin 에 파일·스트림을 넣을 수 있음. 실패하면 오류 */
export function run(cmd, args, { cwd, env, stdin, stdout, quiet = false, okCodes = [0] } = {}) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { cwd, env: { ...process.env, ...env }, stdio: [stdin ? 'pipe' : 'ignore', 'pipe', 'pipe'], windowsHide: true });
    let out = '';
    let err = '';
    const jobs = [];
    if (stdout) jobs.push(pipeline(p.stdout, stdout)); else p.stdout.on('data', (d) => { out += d; if (!quiet) process.stdout.write(d); });
    p.stderr.on('data', (d) => { err += d; });
    if (stdin) jobs.push(pipeline(stdin, p.stdin).catch((e) => { if (e.code !== 'EPIPE' && e.code !== 'EOF') throw e; }));
    p.on('error', reject);
    p.on('close', (code) => Promise.all(jobs).then(() => (okCodes.includes(code) ? resolve(out) : reject(new OpsError(`${path.basename(cmd)} 실행 실패 (${code})\n${(err || out).trim().slice(-1500)}`))), reject));
  });
}
const NPM_CLI = path.join(path.dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js');
export const npm = (args, cwd, env) => run(process.execPath, [NPM_CLI, ...args], { cwd, env, quiet: true });

/** MariaDB 실행 파일 — DB_BIN_DIR 이 없으면 Program Files 에서 가장 새 버전 */
export function dbBin(name, env = {}) {
  const base = process.env.ProgramFiles || 'C:\\Program Files';
  const dirs = env.DB_BIN_DIR ? [env.DB_BIN_DIR] : fs.readdirSync(base).filter((d) => /^MariaDB /.test(d)).sort((a, b) => b.localeCompare(a, 'en', { numeric: true })).map((d) => path.join(base, d, 'bin'));
  const hit = dirs.map((d) => path.join(d, `${name}.exe`)).find((f) => fs.existsSync(f));
  return hit ?? die(`${name}.exe 를 찾지 못했습니다. config\\.env 의 DB_BIN_DIR 에 MariaDB 의 bin 폴더를 적어 주세요.`);
}

/** 글자를 보이지 않게 입력받음 */
export async function ask(question, { hidden = false, envName } = {}) {
  if (envName && process.env[envName]) return process.env[envName];
  if (!process.stdin.isTTY) die(`입력이 필요합니다: ${question} (명령 창에서 직접 실행해 주세요)`);
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  process.stdout.write(`${question}: `);
  if (hidden) rl._writeToOutput = () => {}; // eslint-disable-line no-underscore-dangle
  const v = await new Promise((r) => { rl.question('', r); });
  rl.close();
  if (hidden) process.stdout.write('\n');
  return v.trim();
}

/** DB 관리자(root) 접속 정보 — 설치·복구 때만 쓰고 저장하지 않음 */
export async function adminDb(env) {
  return { host: env.DB_HOST || '127.0.0.1', port: Number(env.DB_PORT || 3306), user: process.env.GDW_DB_ADMIN_USER || 'root', password: await ask('MariaDB 관리자(root) 비밀번호', { hidden: true, envName: 'GDW_DB_ADMIN_PASSWORD' }) };
}

// ---------------------------------------------------------------------
// 백업 파일: 'GDWB1' + salt(16) + iv(12) + AES-256-GCM(gzip(tar)) + tag(16)
// ---------------------------------------------------------------------
const MAGIC = Buffer.from('GDWB1');
const HEAD = MAGIC.length + 28;
const TAG = 16;
const keyOf = (password, salt) => scryptSync(password, salt, 32, { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });

/** tar 스트림 → 암호화한 파일 (다 쓸 때까지 .partial) */
export function sealTo(file, password) {
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', keyOf(password, salt), iv);
  let first = true;
  const frame = new Transform({
    transform(chunk, _, cb) { if (first) { this.push(Buffer.concat([MAGIC, salt, iv])); first = false; } cb(null, chunk); },
    flush(cb) { this.push(cipher.getAuthTag()); cb(); },
  });
  return [createGzip({ level: 6 }), cipher, frame, fs.createWriteStream(file)];
}

/** 암호화한 파일 → tar 스트림을 sink 로. 비밀번호가 틀리거나 파일이 바뀌었으면 오류 */
export async function openFrom(file, password, sink) {
  const { size } = fs.statSync(file);
  const fd = fs.openSync(file, 'r');
  const head = Buffer.alloc(HEAD);
  const tag = Buffer.alloc(TAG);
  fs.readSync(fd, head, 0, HEAD, 0);
  if (size < HEAD + TAG || !head.subarray(0, MAGIC.length).equals(MAGIC)) { fs.closeSync(fd); die('공간다원 백업 파일이 아닙니다.'); }
  fs.readSync(fd, tag, 0, TAG, size - TAG);
  fs.closeSync(fd);
  const d = createDecipheriv('aes-256-gcm', keyOf(password, head.subarray(MAGIC.length, MAGIC.length + 16)), head.subarray(MAGIC.length + 16));
  d.setAuthTag(tag);
  try {
    await pipeline(fs.createReadStream(file, { start: HEAD, end: size - TAG - 1 }), d, createGunzip(), sink);
  } catch (e) {
    if (e instanceof OpsError) throw e;
    die('백업 파일을 열지 못했습니다. 백업 비밀번호가 다르거나 파일이 손상되었습니다.');
  }
}

/** 백업 파일의 목록 (전체를 풀어 보며 손상 여부까지 확인) → 파일 이름[] */
export async function listBackup(file, password) {
  const t = spawn(TAR, ['-tf', '-'], { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true });
  const chunks = [];
  t.stdout.on('data', (c) => chunks.push(c));
  t.stderr.resume();
  const closed = new Promise((r) => { t.on('close', r); });
  try { await openFrom(file, password, t.stdin); } catch (e) { t.kill(); throw e; }
  if (await closed) die('백업 파일 안의 목록을 읽지 못했습니다.');
  return Buffer.concat(chunks).toString('utf8').split(/\r?\n/).filter(Boolean);
}
