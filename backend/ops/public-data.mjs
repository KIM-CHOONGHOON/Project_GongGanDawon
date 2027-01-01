// 공개 자료 옮기기 — 개발 PC: npm run ops:public -- export 파일.tar · 운영 PC: npm run ops:public -- import 파일.tar   (2027-01-01, D-71)
// 플랫폼·영상·심볼과 게시한 약관만 옮깁니다. 회원·대화·일정은 옮기지 않습니다. 회원이 있는 DB 에는 --overwrite 를 적어야 넣습니다.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { at, die, ENV_FILE, main, REPO, run, TAR } from './lib.mjs';

const SETS = [
  ['TB_HOM_PLATFORM', "DEL_YN = 'N'"], ['TB_HOM_VIDEO', "DEL_YN = 'N'"], ['TB_SYMBOL', "DEL_YN = 'N'"], ['TB_TERMS', "TERMS_STS_CD = 'PUBLISHED'"],
];
const tailOf = (p) => { const s = String(p).replaceAll('\\', '/'); const i = s.lastIndexOf('/gonggandawon/'); return i < 0 ? s : s.slice(i + 14); };
/** 행이 가리키는 파일들 (gonggandawon 아래 상대 위치) */
function filesOf(table, r) {
  const pair = { TB_HOM_PLATFORM: [['LOGO_SAVE_PATH', 'LOGO_SAVE_FILE_NM'], ['QR_SAVE_PATH', 'QR_SAVE_FILE_NM']], TB_SYMBOL: [['SAVE_PATH', 'SAVE_FILE_NM'], ['SAVE_PATH', 'WEB_FILE_NM']], TB_TERMS: [['SAVE_PATH', 'SAVE_FILE_NM']] }[table] ?? [];
  return pair.filter(([d, f]) => r[d] && r[f]).map(([d, f]) => `${tailOf(r[d])}/${r[f]}`);
}

main(async () => {
  const [mode, file] = process.argv.slice(2);
  if (!['export', 'import'].includes(mode) || !file) die('사용법: npm run ops:public -- export|import 파일.tar');
  if (!process.env.GDW_ENV_FILE) process.env.GDW_ENV_FILE = mode === 'export' && !fs.existsSync(at('config', '.env')) ? path.join(REPO, 'backend', '.env') : ENV_FILE;
  const { query, withTransaction } = await import('../src/common/db.js');
  const { env } = await import('../src/common/env.js');
  const root = path.join(path.resolve(env.storageRoot), 'gonggandawon');
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'gdw-public-'));
  try {
    if (mode === 'export') {
      const data = {};
      let miss = 0;
      for (const [t, where] of SETS) {
        data[t] = (await query(`SELECT * FROM ${t} WHERE ${where}`)).map((r) => ({ ...r, REG_USER_ID: 'SYSTEM', MOD_USER_ID: 'SYSTEM' }));
        for (const rel of data[t].flatMap((r) => filesOf(t, r))) {
          const from = path.join(root, rel);
          if (!fs.existsSync(from)) { miss += 1; console.log(`  파일 없음(건너뜀): ${rel}`); continue; }
          fs.cpSync(from, path.join(work, 'files', rel));
        }
        console.log(`${t}: ${data[t].length}건`);
      }
      fs.mkdirSync(path.join(work, 'files'), { recursive: true });
      fs.writeFileSync(path.join(work, 'data.json'), JSON.stringify(data));
      await run(TAR, ['-cf', path.resolve(file), '-C', work, 'data.json', 'files']);
      if (!data.TB_TERMS.length) console.log('주의: 게시한 약관이 없습니다. 이대로 옮기면 운영에서 회원 가입이 열리지 않습니다.');
      console.log(`만들었습니다: ${path.resolve(file)}${miss ? ` (없는 파일 ${miss}개)` : ''}`);
      return;
    }
    await run(TAR, ['-xf', path.resolve(file), '-C', work]);
    const data = JSON.parse(fs.readFileSync(path.join(work, 'data.json'), 'utf8'));
    const [{ cnt }] = await query('SELECT COUNT(*) AS cnt FROM TB_USER');
    if (Number(cnt) && !process.argv.includes('--overwrite')) die(`이 DB 에는 회원이 ${cnt}명 있습니다. 관리 화면에서 고친 내용이 옮겨 온 값으로 바뀌므로, 괜찮다면 --overwrite 를 붙여 주세요.`);
    await withTransaction(async (tx) => {
      for (const [t] of SETS) {
        for (const r of data[t]) {
          if (t === 'TB_TERMS') {
            const [old] = await tx.query("SELECT FILE_HASH AS hash FROM TB_TERMS WHERE TERMS_TYPE_CD = ? AND TERMS_VER = ? AND TERMS_STS_CD = 'PUBLISHED'", [r.TERMS_TYPE_CD, r.TERMS_VER]);
            if (old) { if (old.hash !== r.FILE_HASH) die(`이미 게시한 약관과 내용이 다릅니다: ${r.TERMS_TYPE_CD} ${r.TERMS_VER}`); continue; }
            const buf = fs.readFileSync(path.join(work, 'files', filesOf(t, r)[0]));
            if (createHash('sha256').update(buf).digest('hex') !== r.FILE_HASH) die(`약관 파일이 게시한 내용과 다릅니다: ${r.SAVE_FILE_NM}`);
          }
          const cols = Object.keys(r);
          if (!cols.every((c) => /^\w+$/.test(c))) die('자료 형식이 올바르지 않습니다.');
          await tx.query(`INSERT INTO ${t} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')}) ON DUPLICATE KEY UPDATE ${cols.map((c) => `${c} = VALUES(${c})`).join(', ')}`, cols.map((c) => r[c]));
        }
        console.log(`${t}: ${data[t].length}건`);
      }
      fs.cpSync(path.join(work, 'files'), root, { recursive: true });
    });
    console.log('공개 자료를 넣었습니다.');
  } finally { fs.rmSync(work, { recursive: true, force: true }); }
});
