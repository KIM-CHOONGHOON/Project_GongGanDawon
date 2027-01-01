// 안드로이드 앱 만들기 (윈도우) — npm run apk [-- --release] [-- --abi x86_64]
// 윈도우는 경로가 260자를 넘으면 C++ 컴파일이 실패합니다. 이 저장소 경로가 길어, 짧은 작업 폴더(기본 C:\gdwapp)에 복사해 만들고 결과(apk)만 가져옵니다.
// Expo 는 CMake 의 긴 이름 줄이기를 꺼 두므로(기본 1024) cmakeObjectPathMax=0 으로 다시 켭니다.
// 작업 폴더는 언제든 지워도 됩니다. 처음에는 10분쯤, 다음부터는 바뀐 부분만 다시 만듭니다.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const src = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const work = process.env.APK_WORK_DIR || 'C:\\gdwapp';
const args = process.argv.slice(2);
const release = args.includes('--release');
const abi = args.includes('--abi') ? args[args.indexOf('--abi') + 1] : 'arm64-v8a,x86_64';
const sdk = process.env.ANDROID_HOME || path.join(process.env.LOCALAPPDATA ?? '', 'Android', 'Sdk');
const fail = (msg) => { console.error(msg); process.exit(1); };
if (process.platform !== 'win32') fail('윈도우용입니다. 다른 PC에서는 npx expo run:android 를 쓰세요.');
if (!fs.existsSync(sdk)) fail(`안드로이드 SDK가 없습니다: ${sdk}`);

const MARK = path.join(work, '.gdw-build');
if (fs.existsSync(work) && fs.readdirSync(work).length && !fs.existsSync(MARK)) fail(`${work} 에 다른 파일이 있습니다. APK_WORK_DIR 로 다른 빈 폴더를 정해 주세요.`);
fs.mkdirSync(work, { recursive: true });
if (!fs.existsSync(MARK)) fs.writeFileSync(MARK, '');
const run = (cmd, a, cwd, okMax = 0) => {
  const r = spawnSync(cmd, a, { cwd, stdio: ['ignore', 'inherit', 'inherit'], shell: cmd.endsWith('.bat') || cmd === 'npx', env: { ...process.env, ANDROID_HOME: sdk, EXPO_NO_TELEMETRY: '1', CI: '1' } });
  if (r.status === null || r.status > okMax) fail(`실패: ${cmd} (${r.status ?? r.error?.message})`);
};
// 소스는 바뀐 것만, node_modules 는 package-lock.json 이 바뀌었을 때만 복사 (만들다 남은 것을 다시 쓰려고)
const copy = (from, to, skip) => run('robocopy', [from, to, '/MIR', '/MT:16', '/NFL', '/NDL', '/NJH', '/NP', '/XD', ...skip, '/XF', '.gdw-build'], src, 7);
copy(src, work, [src, work].flatMap((d) => ['android', 'node_modules', 'dist', '.expo'].map((n) => path.join(d, n))));
const lock = createHash('sha256').update(fs.readFileSync(path.join(src, 'package-lock.json'))).digest('hex');
if (fs.readFileSync(MARK, 'utf8') !== lock) {
  copy(path.join(src, 'node_modules'), path.join(work, 'node_modules'), ['.cxx']);
  fs.writeFileSync(MARK, lock);
}
run('npx', ['expo', 'prebuild', '--platform', 'android', '--no-install'], work);
run('.\\gradlew.bat', [release ? ':app:assembleRelease' : ':app:assembleDebug', `-PreactNativeArchitectures=${abi}`, '-Pexpo.android.cmakeObjectPathMax=0', '--console=plain'], path.join(work, 'android'));
const kind = release ? 'release' : 'debug';
const out = path.join(src, 'dist');
fs.mkdirSync(out, { recursive: true });
fs.copyFileSync(path.join(work, 'android', 'app', 'build', 'outputs', 'apk', kind, `app-${kind}.apk`), path.join(out, `gonggantalk-${kind}.apk`));
console.log(`완료: ${path.join(out, `gonggantalk-${kind}.apk`)}`);
