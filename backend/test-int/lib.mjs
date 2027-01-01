// 통합 시험 공통 도구 — run.mjs 가 만든 시험 DB·시험 서버에만 붙습니다 (2027-01-01, D-69)
import fs from 'node:fs';
import { createRequire } from 'node:module';

if (!/^gdw_int_test_/.test(process.env.DB_NAME ?? '')) throw new Error('통합 시험은 npm run test:int 로만 실행합니다 (시험 DB가 아닙니다).');

const requireFrom = (p) => createRequire(new URL(p, import.meta.url));
export const { query, withTransaction, pool } = await import('../src/common/db.js');
export const C = await import('../src/common/crypto.js');
export const { nextId } = await import('../src/common/idGenerator.js');
const { io: connectSocket } = requireFrom('../../Web/Dawon/package.json')('socket.io-client');

// 같은 시험을 앱 서버로 한 번 더 — run.mjs 가 TEST_APP_OS 를 정해 주면, 앱에 있는 화면의 호출을 앱 주소와 앱 소켓으로 바꿉니다 (D-72)
const APP_OS = process.env.TEST_APP_OS || '';
const APP_CH = { android: 'A', ios: 'I' }[APP_OS];
const appHas = new Map();
/** 시험이 실제로 앱 주소를 부른 횟수 */
export let appCalls = 0;
function toApp(path) {
  const m = /^\/api\/web\/dawon\/((?:mbr|cht|tsk|hom)\/\w{3}\/\w{3}\/\d{6})/.exec(path);
  if (!APP_CH || !m) return path;
  if (!appHas.has(m[1])) {
    const id = m[1].toUpperCase().replaceAll('/', '_');
    appHas.set(m[1], fs.existsSync(new URL(`../../App/Dawon/${APP_OS}/router/${m[1].slice(0, 3)}/Route_${APP_CH}_Dawon_${id}.js`, import.meta.url)));
  }
  if (!appHas.get(m[1])) return path;
  appCalls += 1;
  return path.replace('/api/web/', `/api/${APP_OS}/`);
}
export const io = (url, opt) => connectSocket(url, APP_CH ? { ...opt, auth: { ...opt.auth, channel: APP_OS.toUpperCase() } } : opt);
export const sharp = requireFrom('../package.json')('sharp');
export const JSZip = createRequire(requireFrom('../package.json').resolve('mammoth'))('jszip');
export const H = process.env.TEST_URL;
export const STORAGE = `${process.env.STORAGE_ROOT.replaceAll('\\', '/')}/gonggandawon/`;
export const PW = 'Test1234a';
export const wait = (ms) =>
  new Promise((r) => {
    setTimeout(r, ms);
  });
export const day = (n) => new Date(Date.now() + 9 * 36e5 + n * 864e5).toISOString().slice(0, 10);
export const cd = (r) => r.data?.detailCd;

let pass = 0;
let bad = 0;
/** 확인 한 건 — 틀리면 이름과 실제 값을 출력 */
export function ck(name, ok, actual) {
  if (ok) {
    pass += 1;
    return;
  }
  bad += 1;
  if (bad <= 15) console.log('실패:', name, JSON.stringify(actual)?.slice(0, 700) ?? '');
}
/** 시험 끝 — 마지막 줄을 run.mjs 가 읽음 */
export async function finish(error) {
  if (error) {
    bad += 1;
    console.log('오류:', error);
  }
  if (APP_CH) ck('앱 주소를 실제로 시험함', appCalls > 0, appCalls);
  console.log(`통과 ${pass} · 실패 ${bad}`);
  await pool.end();
  process.exit(bad ? 1 : 0);
}

/** API 호출 — b 가 FormData 면 그대로, 파일 응답이면 { code: 'FILE', type, cd, buf } */
export async function call(method, path, body, token) {
  const form = body instanceof FormData;
  const r = await fetch(H + toApp(path), {
    method,
    headers: { ...(form || !body ? {} : { 'Content-Type': 'application/json' }), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: form ? body : body ? JSON.stringify(body) : undefined,
  });
  if (!r.headers.get('content-type')?.includes('json'))
    return { code: 'FILE', type: r.headers.get('content-type'), cd: r.headers.get('content-disposition'), buf: Buffer.from(await r.arrayBuffer()) };
  return r.json();
}
export const login = (i, pw = PW, uuid = 'uuid-int-000') =>
  call('POST', '/api/web/dawon/aut/lgn/dtl/020000', { email: `t4${i}@example.test`, password: pw, device: { deviceUuid: uuid + i } });
export const loginAll = async (n) => {
  const t = [];
  for (let i = 0; i < n; i += 1) t.push((await login(i)).data.accessToken);
  return t;
};
/** 소켓 접속 — s.ev 에 받은 이벤트 [이름, 내용] 이 쌓임 */
export const socket = (token) =>
  new Promise((resolve, reject) => {
    const s = io(H, { path: '/api/socket.io', transports: ['websocket'], auth: { token, channel: 'WEB' }, reconnection: false });
    s.ev = [];
    s.onAny((e, p) => s.ev.push([e, p]));
    s.on('connect', () => resolve(s));
    s.on('connect_error', reject);
  });
