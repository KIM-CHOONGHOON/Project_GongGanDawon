// 배포 — npm run ops:deploy (지금 받아 둔 소스) · npm run ops:deploy -- --rollback (바로 앞 버전으로)   (2027-01-01, D-71)
// 순서: 새 버전 폴더 만들기 → 설치·시험·화면 빌드 → DB 비교 → 백업 → 바꿔 켜기 → 응답 확인. 실패하면 쓰던 버전을 그대로 두거나 되돌립니다.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import mysql from 'mysql2/promise';
import { at, die, ENV_FILE, main, npm, readEnv, REPO, run, stamp, TAR } from './lib.mjs';

const KEEP = 5;
const RE = /^\d{8}-\d{6}_[0-9a-f]{7}$/;
const current = () => (fs.existsSync(at('current.txt')) ? fs.readFileSync(at('current.txt'), 'utf8').trim() : null);
const releases = () => fs.readdirSync(at('releases')).filter((d) => RE.test(d) && fs.existsSync(at('releases', d, '.ready'))).sort();
const status = () => { try { return JSON.parse(fs.readFileSync(at('run', 'status.json'), 'utf8')); } catch { return {}; } };
const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const supervised = () => { const s = status(); return Boolean(s.pid && !s.stoppedAt && alive(s.pid)); };

/** 버전을 바꾸고 새 버전이 대답할 때까지 기다림 (최대 60초) */
async function switchTo(release, port) {
  const { server: before, restarts = 0 } = status();
  fs.writeFileSync(at('current.txt'), release);
  if (!supervised()) { console.log('감시 프로그램이 꺼져 있어 버전만 바꿨습니다. 작업 스케줄러의 GongganDawon 을 실행하면 이 버전으로 켜집니다.'); return true; }
  fs.writeFileSync(at('run', 'command.txt'), 'restart');
  for (let i = 0; i < 120; i += 1) {
    await wait(500);
    const s = status();
    if (s.release === release && s.restarts - restarts >= 3) return false; // 켜자마자 계속 꺼짐 — 끝까지 기다리지 않음
    if (s.release === release && s.server && s.server !== before && await fetch(`http://127.0.0.1:${port}/api/health`, { signal: AbortSignal.timeout(3000) }).then((r) => r.ok, () => false)) {
      await wait(3000); // 켜지자마자 꺼지는 경우를 거름
      if (status().server === s.server) return true;
    }
  }
  return false;
}

async function gitOut(...a) { return (await run('git', ['-C', REPO, ...a], { quiet: true })).trim(); }

main(async () => {
  const env = readEnv();
  const port = Number(env.PORT || 4000);
  fs.mkdirSync(at('releases'), { recursive: true });
  const prev = current();

  if (process.argv.includes('--rollback')) {
    const target = releases().filter((r) => r < prev).at(-1) ?? die('되돌릴 이전 버전이 없습니다.');
    console.log(`되돌리기: ${prev} → ${target}`);
    if (!(await switchTo(target, port))) die('이전 버전이 켜지지 않았습니다. logs 폴더의 server 기록을 확인해 주세요.');
    console.log('되돌렸습니다. DB 는 바꾸지 않았습니다.');
    return;
  }

  if (await gitOut('status', '--porcelain', '--untracked-files=no')) die(`소스에 저장하지 않은 변경이 있습니다: ${REPO}`);
  const commit = await gitOut('rev-parse', 'HEAD');
  const release = `${stamp()}_${commit.slice(0, 7)}`;
  const dir = at('releases', release);
  fs.mkdirSync(dir);
  console.log(`1/6 새 버전 폴더: ${release}`);
  let switched = false;
  try {
    const tar = spawn(TAR, ['-xf', '-', '-C', dir], { stdio: ['pipe', 'ignore', 'inherit'], windowsHide: true });
    const closed = new Promise((r) => { tar.on('close', r); });
    const APP_DIRS = ['android', 'ios'].flatMap((o) => ['package.json', 'backend', 'router', 'restAPI', 'service', 'Query'].map((d) => `App/Dawon/${o}/${d}`)); // 앱은 서버 소스만 (D-72)
    // 실행에 필요한 폴더만 (문서는 빼서 한글 파일 이름 문제도 피함)
    await run('git', ['-C', REPO, 'archive', '--format=tar', commit, 'backend', 'Web/Dawon', ...APP_DIRS, 'docs/Table/CREATE_TABLES.sql'], { stdout: tar.stdin });
    if (await closed) die('소스를 풀지 못했습니다.');

    console.log('2/6 설치와 단위 시험');
    const be = path.join(dir, 'backend');
    await npm(['ci', '--omit=dev', '--no-fund', '--no-audit'], be);
    await npm(['test'], be, { GDW_ENV_FILE: ENV_FILE });
    console.log('3/6 화면 빌드');
    const web = path.join(dir, 'Web', 'Dawon');
    if (fs.existsSync(at('config', 'web.env'))) fs.copyFileSync(at('config', 'web.env'), path.join(web, '.env'));
    await npm(['ci', '--no-fund', '--no-audit'], web);
    await npm(['run', 'build'], web);
    fs.rmSync(path.join(web, 'node_modules'), { recursive: true, force: true }); // 빌드가 끝나면 쓰지 않음

    console.log('4/6 DB 비교');
    const { missingInDb } = await import('./schema.mjs');
    const conn = await mysql.createConnection({ host: env.DB_HOST, port: Number(env.DB_PORT || 3306), user: env.DB_USER, password: env.DB_PASSWORD, database: env.DB_NAME });
    const missing = await missingInDb(async (s) => (await conn.query(s))[0], path.join(dir, 'docs', 'Table', 'CREATE_TABLES.sql')).finally(() => conn.end());
    if (missing.length) die(`DB 에 없는 것이 ${missing.length}개 있어 멈췄습니다. 설계 파일 아래쪽의 변경 안내대로 먼저 적용해 주세요.\n - ${missing.slice(0, 20).join('\n - ')}`);

    console.log('5/6 백업');
    if (process.argv.includes('--no-backup')) console.log('  (--no-backup: 건너뜀)');
    else await run(process.execPath, [path.join(be, 'ops', 'backup.mjs')], { cwd: be, env: { GDW_ENV_FILE: ENV_FILE, GDW_RELEASE: prev ?? '' } });

    fs.writeFileSync(path.join(dir, '.ready'), commit);
    fs.mkdirSync(at('bin'), { recursive: true });
    const sup = fs.readFileSync(path.join(be, 'ops', 'supervisor.mjs'));
    const supFile = at('bin', 'supervisor.mjs');
    const plain = (b) => b.toString('utf8').replace(/\r/g, ''); // 줄바꿈 차이는 바뀐 것으로 보지 않음
    const supChanged = fs.existsSync(supFile) && plain(fs.readFileSync(supFile)) !== plain(sup);
    fs.writeFileSync(supFile, sup);

    console.log('6/6 새 버전으로 바꾸기');
    switched = true;
    if (!(await switchTo(release, port))) {
      if (!prev) die('새 버전이 켜지지 않았습니다. logs 폴더의 server 기록을 확인해 주세요.');
      console.log(`새 버전이 대답하지 않아 ${prev} 로 되돌립니다.`);
      const back = await switchTo(prev, port);
      fs.rmSync(path.join(dir, '.ready'));
      die(back ? '배포하지 못해 쓰던 버전으로 되돌렸습니다. logs 폴더의 server 기록을 확인해 주세요.' : '새 버전과 이전 버전이 모두 켜지지 않았습니다. logs 폴더를 확인해 주세요.');
    }
    if (supChanged) console.log('감시 프로그램도 바뀌었습니다. 한가한 때 PC 를 다시 켜거나 작업 스케줄러에서 GongganDawon 을 다시 실행해 주세요.');
  } catch (e) {
    if (!switched) fs.rmSync(dir, { recursive: true, force: true });
    throw e;
  }
  const all = fs.readdirSync(at('releases')).filter((d) => RE.test(d)).sort();
  for (const d of all.slice(0, -KEEP)) if (d !== current()) fs.rmSync(at('releases', d), { recursive: true, force: true });
  console.log(`배포 완료: ${release}`);
});
