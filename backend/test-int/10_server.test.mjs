// 서버 시작·종료 — npm run test:int 로 실행 (2027-01-01, D-69)
import { fork } from 'node:child_process';
import net from 'node:net';
import { fileURLToPath } from 'node:url';
import { ck, finish, io, wait } from './lib.mjs';

const PORT = Number(process.env.PORT) + 100;
const URL_ = `http://127.0.0.1:${PORT}`;
// 윈도우에서는 다른 프로세스에 종료 신호를 보낼 수 없으므로, 시험 서버 안에서 같은 신호를 일으킴
const HOOK = `data:text/javascript,${encodeURIComponent("process.on('message',(m)=>{if(m==='stop')process.emit('SIGTERM','SIGTERM');else Promise.reject(new Error('시험용 오류'))})")}`;
function start(env = {}) {
  const child = fork(fileURLToPath(new URL('../src/server.js', import.meta.url)), [], { execArgv: ['--import', HOOK], env: { ...process.env, PORT: String(PORT), ...env }, silent: true });
  child.out = '';
  child.stdout.on('data', (d) => { child.out += d; });
  child.stderr.on('data', (d) => { child.out += d; });
  child.done = new Promise((r) => { child.on('exit', r); });
  return child;
}
const up = async () => { for (let i = 0; i < 60; i += 1) { if (await fetch(`${URL_}/api/health`).then((r) => r.ok, () => false)) return true; await wait(100); } return false; };
const ended = (child) => Promise.race([child.done, wait(12000).then(() => 'timeout')]);

let error;
const kids = [];
try {
  // 1. 종료 신호 — 접속이 남아 있어도 정상 종료
  let s = start();
  kids.push(s);
  ck('서버 시작', await up(), s.out);
  const sock = io(URL_, { path: '/api/socket.io', transports: ['websocket'], auth: { token: 'x', channel: 'WEB' }, reconnection: false });
  const idle = net.connect(PORT, '127.0.0.1');
  idle.on('error', () => {});
  await wait(300);
  const t = Date.now();
  s.send('stop');
  const code = await ended(s);
  ck('종료 신호에 정상 종료(0)', code === 0, [code, Date.now() - t, s.out]);
  ck('종료를 기록', s.out.includes('[SERVER] 종료 (SIGTERM)'));
  sock.close();
  idle.destroy();

  // 2. 처리하지 못한 오류 — 기록하고 1로 끝냄 (프로세스 관리자가 다시 켬)
  s = start();
  kids.push(s);
  await up();
  s.send('boom');
  ck('처리하지 못한 오류는 1로 종료', (await ended(s)) === 1 && s.out.includes('unhandledRejection') && s.out.includes('시험용 오류'), s.out);

  // 3. 운영 설정이 잘못되면 시작하지 않음, 비밀값은 출력하지 않음
  s = start({ NODE_ENV: 'production', SMS_TEST_MODE: 'Y' });
  kids.push(s);
  ck('잘못된 운영 설정은 시작 거부', (await ended(s)) === 1 && s.out.includes('TERMS_DRAFT_VISIBLE') && s.out.includes('SMS_TEST_MODE') && !s.out.includes(process.env.JWT_SECRET), s.out);
} catch (e) { error = e; } finally { kids.forEach((k) => k.kill()); }
await finish(error);
