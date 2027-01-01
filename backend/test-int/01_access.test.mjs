// 모든 API의 접근 권한과 잘못된 입력 — npm run test:int 로 실행 (2027-01-01, D-69)
// 서버에 등록된 Route 를 그대로 읽어 하나도 빠뜨리지 않습니다. 새 화면을 만들면 자동으로 시험 대상이 됩니다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { H, ck, finish, login, loginAll } from './lib.mjs';
import { makeStaff } from './fixtures.mjs';

// 로그인 없이 쓰는 API — 늘리려면 이 목록에 이유와 함께 추가해야 합니다
const PUBLIC = [
  /^(GET|POST) \/api\/(?:web|android|ios)\/dawon\/aut\/sgn\/reg\/010000/, // 회원 가입
  /^POST \/api\/(?:web|android|ios)\/dawon\/aut\/lgn\/dtl\/020000(\/refresh)?$/, // 로그인·갱신
  /^(POST|PUT) \/api\/(?:web|android|ios)\/dawon\/aut\/lgn\/upd\/020100\/(sms|sms\/verify|find-email|reset)$/, // 이메일 찾기·재설정
  /^(GET|POST) \/api\/(?:web|android|ios)\/dawon\/hom\/plt\/(lst\/010000|dtl\/010100)/, // 공간다원 홈·플랫폼 상세
  /^GET \/api\/(?:web|android|ios)\/dawon\/hom\/trm\/lst\/040000/, // 약관 조회
];
const STAFF_ONLY = /^\/api\/(?:web|android|ios)\/dawon\/(prj|hom\/stf)\//; // 직원 전용 영역 (PGM_AREA_CD=STAFF)
const ADMIN = /^\/api\/web\/admin\//;

const root = fileURLToPath(new URL('../src/routes', import.meta.url));
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.js') ? [path.join(d, e.name)] : []));
const routes = [];
const appRoots = ['android', 'ios'].map((os) => fileURLToPath(new URL(`../../App/Dawon/${os}/router`, import.meta.url)));
for (const file of [root, ...appRoots].flatMap(walk)) {
  const { basePath, router } = await import(pathToFileURL(file).href);
  const api = file.replace(/([\\/])router([\\/])/, '$1restAPI$2').replace('Route_', 'RestApi_'); // 앱은 입력 확인이 restAPI 에 있음 (D-72)
  const src = fs.readFileSync(file, 'utf8') + (api !== file && fs.existsSync(api) ? fs.readFileSync(api, 'utf8') : '');
  const keys = new Set([...src.matchAll(/\b(?:b|q|body|query|params)\??\.(\w+)/g)].map((m) => m[1]));
  for (const m of src.matchAll(/const \{([^}]+)\} = req\.(?:body|query)/g)) m[1].split(',').forEach((k) => keys.add(k.split(/[:=]/)[0].trim()));
  for (const layer of router.stack) {
    if (layer.route) for (const method of Object.keys(layer.route.methods)) routes.push({ method: method.toUpperCase(), url: basePath + (layer.route.path === '/' ? '' : layer.route.path), keys: [...keys].filter(Boolean) });
  }
}

async function hit({ method, url }, token, { body, search = '' } = {}) {
  const r = await fetch(H + url + search, { method, headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}) }, body });
  return r.headers.get('content-type')?.includes('json') ? (await r.json()).code : `HTTP ${r.status}`;
}

let error;
try {
  await makeStaff();
  ck('Route 를 모두 읽음', routes.length > 200, routes.length);
  // 0. 로그인 쿠키와 실패 응답 (요청 한도를 쓰기 전에)
  const raw = await fetch(`${H}/api/web/dawon/aut/lgn/dtl/020000`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 't40@example.test', password: 'Test1234a', device: { deviceUuid: 'uuid-int-0000' } }) });
  const cookie = raw.headers.get('set-cookie') ?? '';
  ck('쿠키는 HttpOnly·Strict', /HttpOnly/i.test(cookie) && /SameSite=Strict/i.test(cookie), cookie.replace(/=[^;]+/, '=…'));
  ck('갱신 토큰을 본문에 넣지 않음', !(await raw.text()).includes('refreshToken'));
  const wrong = await login(1, 'Wrong1234');
  const nobody = await fetch(`${H}/api/web/dawon/aut/lgn/dtl/020000`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'nobody@example.test', password: 'Wrong1234', device: { deviceUuid: 'uuid-int-0009' } }) }).then((r) => r.json());
  ck('가입 여부를 알려 주지 않음', wrong.data?.detailCd === 'LOGIN_FAILED' && wrong.code === nobody.code && wrong.message === nobody.message && wrong.data?.detailCd === nobody.data?.detailCd, [wrong, nobody]);

  const [member, , , staff, admin] = await loginAll(5);
  // 1. 로그인 전 — 공개 목록 밖은 모두 4010, 가짜 토큰도 같음
  for (const r of routes) {
    const name = `${r.method} ${r.url}`;
    const open = PUBLIC.some((p) => p.test(name));
    if (!open) ck(`로그인 전 막힘 ${name}`, (await hit(r)) === '4010' && (await hit(r, 'not-a-token')) === '4010');
  }
  // 2. 일반 회원·관리자가 아닌 직원
  for (const r of routes) {
    const name = `${r.method} ${r.url}`;
    if (ADMIN.test(r.url)) {
      ck(`일반 회원 막힘 ${name}`, (await hit(r, member)) === '4030');
      ck(`관리자가 아닌 직원 막힘 ${name}`, (await hit(r, staff)) === '4030');
    } else if (STAFF_ONLY.test(r.url)) ck(`일반 회원 막힘 ${name}`, (await hit(r, member)) === '4030');
  }
  // 3. 잘못된 입력 — 어떤 값을 넣어도 서버 오류(5000)가 나면 안 됨
  const BAD = [{ a: 1 }, [1, { b: 2 }], "' OR '1'='1", -1, null, '가'.repeat(3000), '\u0000\u202e', true];
  const seen = {};
  for (const r of routes) {
    if (/\/logout$/.test(r.url)) continue; // 시험 중인 로그인이 끊기지 않게 함
    for (const v of BAD) {
      const code = r.method === 'GET'
        ? await hit(r, admin, { search: `?${r.keys.map((k) => (Array.isArray(v) ? `${k}=1&${k}=2` : v && typeof v === 'object' ? `${k}[a]=1` : `${k}=${encodeURIComponent(v)}`)).join('&')}`.slice(0, 12000) })
        : await hit(r, admin, { body: JSON.stringify(Object.fromEntries(r.keys.map((k) => [k, v]))) });
      seen[code] = (seen[code] ?? 0) + 1;
      ck(`서버 오류 없음 ${r.method} ${r.url} ${JSON.stringify(v).slice(0, 30)}`, !['5000', '4010'].includes(code) || (code === '4010' && PUBLIC.some((p) => p.test(`${r.method} ${r.url}`))), code);
    }
  }
  ck('입력 시험이 실제로 입력 확인까지 닿음', seen['4000'] > 300 && routes.filter((r) => r.keys.length).length > 150, [seen, routes.filter((r) => r.keys.length).length, routes.length]);
  // 4. 본문 형식
  const any = routes.find((r) => r.method === 'POST' && /mbr\/grp\/reg/.test(r.url));
  ck('깨진 JSON', (await hit(any, admin, { body: '{"a":' })) === '4000');
  ck('배열 본문', ['4000', '0000'].includes(await hit(any, admin, { body: '[]' })));
  ck('너무 큰 본문', (await hit(any, admin, { body: JSON.stringify({ a: 'x'.repeat(200 * 1024) }) })) === '4000');
  ck('잘못된 주소 글자', (await hit({ method: 'GET', url: '/api/common/dawon/symbol/%zz' })) === '4000');
  ck('없는 API', (await hit({ method: 'GET', url: '/api/web/dawon/none' })) === '4040');

  // 5. 보안 머리글·상태 확인
  const h = await fetch(`${H}/api/health`);
  ck('상태 확인', h.status === 200 && (await h.json()).data.status === 'UP');
  for (const [k, v] of [['x-content-type-options', 'nosniff'], ['x-frame-options', 'DENY'], ['content-security-policy', "default-src 'none'; frame-ancestors 'none'"], ['referrer-policy', 'strict-origin-when-cross-origin']]) ck(`머리글 ${k}`, h.headers.get(k) === v, h.headers.get(k));
  ck('서버 종류를 알리지 않음', !h.headers.get('x-powered-by'));
  const other = await fetch(`${H}/api/health`, { headers: { Origin: 'https://evil.example' } });
  ck('다른 사이트에 열지 않음', !other.headers.get('access-control-allow-origin'));
} catch (e) { error = e; }
await finish(error);
