// 감시 프로그램 — 윈도우 작업 스케줄러가 PC 를 켤 때 실행 (2027-01-01, D-71, docs/Design/17_OPERATION.md)
// 서버와 Caddy(HTTPS)를 켜고, 꺼지거나 응답이 없으면 다시 켜고, 매일 백업하고, 기록을 날짜별로 남깁니다.
// 버전 폴더가 바뀌어도 그대로 쓰도록 운영 폴더의 bin 에 복사해 씁니다. 그래서 Node.js 기본 기능만 쓰고 다른 파일을 읽지 않습니다.
import { execFileSync, fork, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';

const HOME = path.resolve(process.env.GDW_HOME || 'C:\\GongGanDaWon_Server');
const at = (...p) => path.join(HOME, ...p);
const ENV_FILE = at('config', '.env');
const DELAYS = [1, 2, 5, 10, 30]; // 다시 켜기까지 기다리는 초 (계속 꺼지면 점점 길게)
const LOG_DAYS = 30;
const BACKUP_AT = process.env.GDW_BACKUP_AT || '04:10';
const CHECK_MS = Number(process.env.GDW_CHECK_MS || 30 * 1000);
const kst = () => new Date(Date.now() + 9 * 3600e3).toISOString();
['run', 'logs'].forEach((d) => fs.mkdirSync(at(d), { recursive: true }));

function log(name, text) {
  const day = kst().slice(0, 10);
  const lines = String(text).split(/\r?\n/).filter(Boolean).map((l) => `${kst().slice(11, 19)} ${l}\n`).join('');
  if (lines) fs.appendFileSync(at('logs', `${name}-${day}.log`), lines);
}
const say = (t) => { console.log(t); log('supervisor', t); };
const readJson = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return {}; } };
const portOf = () => Number(/^\s*PORT\s*=\s*"?(\d+)/m.exec(fs.readFileSync(ENV_FILE, 'utf8'))?.[1] ?? 4000);

const state = { pid: process.pid, startedAt: new Date().toISOString(), release: null, server: null, caddy: null, restarts: 0 };
const save = () => fs.writeFileSync(at('run', 'status.json'), JSON.stringify(state, null, 2));
let stopping = false;
const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });

/** 계속 켜 두는 프로그램 하나 */
function keep(name, start, stop) {
  const me = { child: null, fails: 0, timer: null, upAt: 0 };
  me.up = () => {
    clearTimeout(me.timer);
    if (stopping || me.child) return;
    const child = start();
    if (!child) return;
    me.child = child;
    me.upAt = Date.now();
    state[name] = child.pid;
    save();
    child.stdout?.on('data', (d) => log(name, d));
    child.stderr?.on('data', (d) => log(name, d));
    child.on('error', (e) => say(`[${name}] 실행하지 못함: ${e.message}`));
    child.on('close', (code) => {
      me.child = null;
      state[name] = null;
      if (stopping || me.holding) { save(); return; }
      me.fails = Date.now() - me.upAt > 60 * 1000 ? 0 : me.fails + 1;
      const sec = DELAYS[Math.min(me.fails, DELAYS.length - 1)];
      state.restarts += 1;
      save();
      say(`[${name}] 꺼짐(${code}) — ${sec}초 뒤 다시 켬`);
      me.timer = setTimeout(me.up, sec * 1000);
    });
  };
  /** 끄고 기다림 — 12초 안에 끝나지 않으면 강제로 */
  me.down = async () => {
    clearTimeout(me.timer);
    const { child } = me;
    if (!child) return;
    me.holding = true;
    const closed = new Promise((r) => { child.on('close', r); });
    stop(child);
    const late = setTimeout(() => child.kill(), 12 * 1000);
    await closed;
    clearTimeout(late);
    me.holding = false;
  };
  me.restart = async () => { await me.down(); me.fails = 0; me.up(); };
  return me;
}

const server = keep('server', () => {
  const release = fs.existsSync(at('current.txt')) ? fs.readFileSync(at('current.txt'), 'utf8').trim() : '';
  const dir = at('releases', release);
  if (!release || !fs.existsSync(path.join(dir, 'backend', 'src', 'server.js'))) { say('배포한 버전이 없습니다. npm run ops:deploy 를 실행해 주세요.'); return null; }
  state.release = release;
  say(`[server] 켬 — ${release}`);
  return fork(path.join(dir, 'backend', 'src', 'server.js'), [], {
    cwd: path.join(dir, 'backend'), silent: true, windowsHide: true,
    env: { ...process.env, NODE_ENV: process.env.GDW_NODE_ENV || 'production', GDW_ENV_FILE: ENV_FILE, GDW_RELEASE: release, WEB_DIST: path.join(dir, 'Web', 'Dawon', 'dist') },
  });
}, (c) => { if (c.connected) c.send('shutdown'); else c.kill(); });

const caddyExe = at('bin', 'caddy.exe');
const caddy = keep('caddy', () => {
  if (!fs.existsSync(caddyExe) || !fs.existsSync(at('config', 'Caddyfile'))) return null;
  say('[caddy] 켬');
  return spawn(caddyExe, ['run', '--config', at('config', 'Caddyfile')], { cwd: HOME, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, XDG_DATA_HOME: at('config', 'caddy'), XDG_CONFIG_HOME: at('config', 'caddy') } });
}, (c) => c.kill());

/** 지난번에 강제로 꺼져 남은 Caddy 정리 — 우리가 켠 번호이고 이름이 caddy.exe 일 때만 */
function killOldCaddy(pid) {
  if (!pid) return;
  try {
    const out = execFileSync('tasklist', ['/FI', `PID eq ${Number(pid)}`, '/FI', 'IMAGENAME eq caddy.exe', '/FO', 'CSV', '/NH'], { encoding: 'utf8', windowsHide: true });
    if (out.includes('caddy.exe')) process.kill(Number(pid));
  } catch { /* 이미 없음 */ }
}

/** 응답 확인 — 켠 지 1분이 지났는데 세 번 연속 대답이 없으면 멈춘 것으로 보고 다시 켬. DB 만 끊긴 경우(500 응답)는 서버가 스스로 다시 붙으므로 두고 봄 */
let silent = 0;
async function watch() {
  if (!server.child || Date.now() - server.upAt < 2 * CHECK_MS) { silent = 0; return; }
  const ok = await fetch(`http://127.0.0.1:${portOf()}/api/health`, { signal: AbortSignal.timeout(10 * 1000) }).then(() => true, () => false);
  silent = ok ? 0 : silent + 1;
  if (silent < 3) return;
  silent = 0;
  say('[server] 응답이 없어 다시 켬');
  state.restarts += 1;
  await server.restart();
}

/** 백업 — 정한 시각이 지났고 오늘 성공한 적이 없으면 실행. 실패하면 한 시간 뒤 다시. PC 가 꺼져 있었으면 켜진 뒤에 실행 */
let backingUp = null;
let triedAt = 0;
function backup(force = false) {
  if (backingUp || !state.release) return backingUp;
  const last = readJson(at('run', 'backup.json')).okAt;
  const lastDay = last ? new Date(Date.parse(last) + 9 * 3600e3).toISOString().slice(0, 10) : '';
  if (!force && (kst().slice(11, 16) < BACKUP_AT || lastDay === kst().slice(0, 10) || Date.now() - triedAt < 3600e3)) return null;
  triedAt = Date.now();
  say('[backup] 시작');
  const dir = at('releases', state.release, 'backend');
  const c = spawn(process.execPath, [path.join(dir, 'ops', 'backup.mjs')], { cwd: dir, windowsHide: true, env: { ...process.env, GDW_HOME: HOME, GDW_ENV_FILE: ENV_FILE, GDW_RELEASE: state.release } });
  c.stdout.on('data', (d) => log('backup', d));
  c.stderr.on('data', (d) => log('backup', d));
  backingUp = new Promise((r) => { c.on('close', (code) => { say(`[backup] ${code ? '실패' : '완료'}`); backingUp = null; r(); }); });
  return backingUp;
}

function cleanLogs() {
  for (const f of fs.readdirSync(at('logs'))) {
    if (/^[a-z]+-\d{4}-\d{2}-\d{2}\.log$/.test(f) && Date.now() - fs.statSync(at('logs', f)).mtimeMs > LOG_DAYS * 864e5) fs.rmSync(at('logs', f));
  }
}

async function stopAll(reason) {
  if (stopping) return;
  stopping = true;
  say(`종료 (${reason})`);
  await Promise.all([server.down(), caddy.down()]);
  state.stoppedAt = new Date().toISOString();
  save();
  process.exit(0);
}

/** 명령 파일(run\command.txt) — 배포 도구가 restart·stop·backup 을 적음 */
async function command() {
  const file = at('run', 'command.txt');
  if (!fs.existsSync(file)) return;
  const cmd = fs.readFileSync(file, 'utf8').trim();
  fs.rmSync(file, { force: true });
  say(`명령: ${cmd}`);
  if (cmd === 'restart') await server.restart();
  else if (cmd === 'stop') await stopAll('명령');
  else if (cmd === 'backup') backup(true);
}

// 같은 운영 폴더에서 두 개가 켜지지 않게 함
const lock = net.createServer();
lock.on('error', () => { console.error('감시 프로그램이 이미 켜져 있습니다.'); process.exit(1); });
lock.listen(`\\\\.\\pipe\\gdw-${createHash('sha1').update(HOME.toLowerCase()).digest('hex').slice(0, 16)}`, async () => {
  say(`감시 프로그램 시작 (${process.pid})`);
  killOldCaddy(readJson(at('run', 'status.json')).caddy);
  fs.rmSync(at('run', 'command.txt'), { force: true });
  cleanLogs();
  server.up();
  caddy.up();
  save();
  ['SIGINT', 'SIGTERM', 'SIGBREAK'].forEach((s) => process.on(s, () => stopAll(s)));
  setInterval(cleanLogs, 864e5);
  setInterval(() => backup(), 60 * 1000);
  (async () => { while (!stopping) { await command().catch((e) => say(`명령 오류: ${e.message}`)); await wait(500); } })();
  (async () => { while (!stopping) { await wait(CHECK_MS); await watch().catch((e) => say(`확인 오류: ${e.message}`)); } })();
});
process.on('uncaughtException', (e) => { say(`감시 프로그램 오류: ${e.stack}`); });
