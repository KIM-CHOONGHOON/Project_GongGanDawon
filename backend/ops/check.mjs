// 운영 점검 — npm run ops:check (2027-01-01, D-71). 아무것도 바꾸지 않고 확인만 합니다. 값은 보이지 않고 이름만 알립니다.
import fs from 'node:fs';
import path from 'node:path';
import mysql from 'mysql2/promise';
import { at, DDL_FILE, main, readEnv } from './lib.mjs';
import { missingInDb } from './schema.mjs';
import { productionProblems } from '../src/common/security.js';

main(async () => {
  let bad = 0;
  const good = (t) => console.log(`  정상  ${t}`);
  const warn = (t) => console.log(`  확인  ${t}`);
  const fail = (t) => { bad += 1; console.log(`  문제  ${t}`); };
  const yes = (ok, t, why, soft = false) => { if (ok) good(t); else (soft ? warn : fail)(`${t} — ${why}`); };
  const env = readEnv();

  console.log('\n[설정]');
  const problems = productionProblems(env);
  if (problems.length) problems.forEach(fail); else good('운영 설정');
  yes(env.BACKUP_PASSWORD?.length >= 20, '백업 비밀번호', 'BACKUP_PASSWORD 가 비었거나 짧습니다');
  yes(env.BACKUP_COPY_DIR && fs.existsSync(env.BACKUP_COPY_DIR), '백업을 복사할 바깥 드라이브', 'BACKUP_COPY_DIR 이 비었거나 드라이브가 연결되지 않았습니다');

  console.log('\n[DB]');
  const conn = await mysql.createConnection({ host: env.DB_HOST, port: Number(env.DB_PORT || 3306), user: env.DB_USER, password: env.DB_PASSWORD, database: env.DB_NAME }).catch((e) => { fail(`접속하지 못함 (${e.code})`); return null; });
  if (conn) {
    const q = async (s, p) => (await conn.query(s, p))[0];
    good('접속');
    const grants = (await q('SHOW GRANTS')).map((r) => Object.values(r)[0]).join('\n');
    yes(!/ALL PRIVILEGES|DROP|ALTER|CREATE|SUPER/i.test(grants.replace(/IDENTIFIED BY.*/g, '')), '필요한 권한만 가진 계정', '표를 지우거나 바꿀 수 있는 계정입니다. npm run ops:init -- db 로 전용 계정을 만드세요');
    const [v] = await q("SHOW VARIABLES LIKE 'bind_address'");
    yes(['127.0.0.1', 'localhost', '::1'].includes(v?.Value), '다른 PC 에서 DB 접속 막기', 'my.ini 의 [mysqld] 에 bind-address=127.0.0.1 을 적고 MariaDB 를 다시 켜세요');
    const missing = await missingInDb(q, DDL_FILE);
    yes(!missing.length, '표와 기본 자료', `없는 것 ${missing.length}개: ${missing.slice(0, 5).join(', ')}`);
    const [{ terms }] = await q("SELECT COUNT(DISTINCT TERMS_TYPE_CD) AS terms FROM TB_TERMS WHERE TERMS_STS_CD = 'PUBLISHED' AND EFFECT_DT <= DATE(DATE_ADD(UTC_TIMESTAMP(), INTERVAL 9 HOUR))");
    yes(Number(terms) === 4, '약관 4종 게시', `시행 중인 약관이 ${terms}종입니다. 필수 약관이 없으면 회원 가입이 열리지 않습니다`);
    const [{ admins }] = await q("SELECT COUNT(*) AS admins FROM TB_USER WHERE USER_ROLE_CD = 'ADMIN' AND USER_TYPE_CD = 'STAFF' AND USER_STS_CD = 'ACTIVE' AND DEL_YN = 'N'");
    yes(Number(admins) >= 2, '직원 관리자 2명 이상', `지금 ${admins}명입니다`, Number(admins) === 1);
    await conn.end();
  }

  console.log('\n[파일]');
  const store = path.join(env.STORAGE_ROOT || '', 'gonggandawon');
  yes(env.STORAGE_ROOT && fs.existsSync(store), '저장 폴더', `없음: ${store}`);
  for (const d of [...new Set([env.STORAGE_ROOT, at(), env.BACKUP_COPY_DIR].filter((x) => x && fs.existsSync(x)))]) {
    const s = fs.statfsSync(d);
    const gb = (s.bavail * s.bsize) / 1024 ** 3;
    yes(gb >= 10, `남은 공간 ${d}`, `${gb.toFixed(1)}GB 만 남았습니다`, gb >= 3);
  }

  console.log('\n[서버]');
  const st = fs.existsSync(at('run', 'status.json')) ? JSON.parse(fs.readFileSync(at('run', 'status.json'), 'utf8')) : {};
  yes(st.server && !st.stoppedAt, `감시 프로그램과 서버 (버전 ${st.release ?? '없음'}, 다시 켠 횟수 ${st.restarts ?? 0})`, '꺼져 있습니다. 작업 스케줄러의 GongganDawon 을 확인하세요');
  const get = (u) => fetch(u, { signal: AbortSignal.timeout(8000), redirect: 'manual' }).then((r) => r.status, () => 0);
  yes(await get(`http://127.0.0.1:${env.PORT || 4000}/api/health`) === 200, '서버 응답', '대답이 없거나 DB 가 끊겼습니다');
  yes(await get(`http://127.0.0.1:${env.PORT || 4000}/`) === 200, '화면 응답', '빌드한 화면이 없습니다');
  const site = (env.CORS_ORIGIN || '').split(',')[0].trim();
  if (site.startsWith('https://') && !process.argv.includes('--local')) yes(await get(`${site}/api/health`) === 200, `밖에서 접속 ${site}`, '도메인 연결, 공유기 포트(80·443), Caddy 를 확인하세요');

  console.log('\n[백업]');
  const b = fs.existsSync(at('run', 'backup.json')) ? JSON.parse(fs.readFileSync(at('run', 'backup.json'), 'utf8')) : {};
  const hours = b.okAt ? (Date.now() - Date.parse(b.okAt)) / 36e5 : Infinity;
  yes(hours < 30, `최근 백업${b.okAt ? ` ${Math.round(hours)}시간 전` : ''}`, b.error ? `마지막 실패: ${b.error.split('\n')[0]}` : '백업한 적이 없습니다');
  console.log(bad ? `\n문제 ${bad}개를 고쳐 주세요.` : '\n문제가 없습니다.');
  if (bad) process.exit(1);
});
