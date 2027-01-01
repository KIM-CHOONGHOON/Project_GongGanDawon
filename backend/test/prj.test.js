// 프로젝트 관리 공통 함수 시험 (2027-01-01) — 실행: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { checkFields, findSecrets, maskSecrets, parseEnvNames } from '../src/common/prj/secretGuard.js';
import { buildPrompt, DEFAULT_GATES, folderPlan, missingItems } from '../src/common/prj/promptBuilder.js';
import { formatMessage } from '../src/common/message.js';

const fakeHex = 'a1b2c3d4'.repeat(4);

test('비밀값으로 보이는 글을 찾는다', () => {
  const cases = [
    ['API 키', `키는 sk-${'a1'.repeat(12)}`],
    ['API 키', `AKIA${'A1B2'.repeat(4)}`],
    ['토큰', `eyJhbGciOiJI.${'abc123XY'}.zzz`],
    ['접속 정보', 'mysql://root:pw1234@localhost/db'],
    ['환경 변수 값', 'DB_PASSWORD=hello'],
    ['환경 변수 값', 'GEO_API_KEY = abcd'],
    ['비밀번호', '비밀번호: test1234!'],
    ['키로 보이는 긴 문자열', `값 ${fakeHex} 입니다`],
    ['개인 키', '-----BEGIN RSA PRIVATE KEY-----\nabc\n-----END RSA PRIVATE KEY-----'],
    ['휴대전화', '연락처 010-1234-5678'],
    ['이메일', 'owner@example.com 으로'],
  ];
  for (const [kind, text] of cases) {
    assert.ok(findSecrets(text).includes(kind), `${kind}: ${text}`);
    assert.deepEqual(findSecrets(maskSecrets(text)), [], `가린 뒤: ${kind}`);
  }
});

test('평범한 개발 설명은 막지 않는다', () => {
  for (const text of [
    '환경 변수 DB_PASSWORD, JWT_SECRET 은 .env 에서 읽는다',
    '비밀번호: 8자 이상, 영문과 숫자를 함께 사용',
    'project_gonggandawon/{frontend,backend,router,service,restapi,query}/{web,app,ios}',
    'C:\\GongGanDaWon_Full_Project\\Project_GongGanDawon',
    'https://api.gonggandawon.kr/api/web/dawon/prj/inf/lst/010000',
    '@gonggandawon 계정으로 배포하고 W_Dawon_PRJ_AIP_WIZ_010100 화면을 쓴다',
    '사업 기간 2027-01-01 ~ 2027-12-31, 예산 12,000,000원',
    'token: 만료 30분, password 재설정은 문자 인증',
  ]) assert.deepEqual(findSecrets(text), [], text);
});

test('걸린 입력 칸의 이름만 돌려준다', () => {
  const r = checkFields([{ label: '개념', text: 'API_KEY=zzz' }, { label: '방향', text: '정상' }]);
  assert.deepEqual(r, [{ label: '개념', kinds: ['환경 변수 값'] }]);
});

test('환경 변수는 이름만 받는다', () => {
  assert.deepEqual(parseEnvNames('DB_HOST, DB_PORT\nDB_HOST'), ['DB_HOST', 'DB_PORT']);
  assert.deepEqual(parseEnvNames(''), []);
  assert.equal(parseEnvNames('DB_HOST=127.0.0.1'), null);
  assert.equal(parseEnvNames('db_host'), null);
});

const prj = {
  prjNm: '시험 플랫폼', prjCd: 'test-app', prjTypeCd: 'OWN', clientNm: '비밀 발주처', conceptCn: '핵심 개념입니다',
  webYn: 'Y', appYn: 'Y', iosYn: 'Y', webStackCd: 'NEXT_TS', appStackCd: 'RN_EXPO_TS', backStackCd: 'NODE', dbCd: 'MARIADB',
  envKeys: ['DB_HOST'], authWebCds: ['EMAIL'], authAppCds: ['PIN6'],
};
const domains = [
  { lrgCd: 'COM', midNm: '인증', directionCn: '공통 인증', focusCn: '잠금 정책', promptYn: 'Y' },
  { lrgCd: 'CHT', midNm: '대화', directionCn: '빠진 분류', focusCn: '', promptYn: 'N' },
];
const gates = DEFAULT_GATES.map((g, i) => ({ ...g, gateSeq: i + 1 }));

test('프롬프트에 개념과 켜 둔 업무 분류만 들어간다', () => {
  const text = buildPrompt({ prj, domains, gates });
  for (const s of ['[기본 개념]', '핵심 개념입니다', '[대분류·중분류 중점 관리]', '공통 인증', '잠금 정책', '1순위 공통코드·메시지', '5순위 협업·유지보수', 'app와 ios']) {
    assert.ok(text.includes(s), s);
  }
  assert.ok(!text.includes('빠진 분류'));
  assert.ok(!text.includes('비밀 발주처'), '발주처는 넣지 않음');
});

test('프롬프트 안의 비밀값은 가려진다', () => {
  const text = buildPrompt({ prj: { ...prj, conceptCn: 'DB_PASSWORD=zzz1' }, domains, gates });
  assert.ok(!text.includes('zzz1'));
  assert.ok(text.includes('[제외됨]'));
});

test('폴더 계획은 채널과 반영 분류를 따른다', () => {
  const plan = folderPlan({ ...prj, iosYn: 'N', rootPath: 'C:\\Work\\Project_Test\\' }, domains);
  assert.equal(plan.root, 'project_test');
  assert.deepEqual(plan.channels, ['web', 'app']);
  assert.deepEqual(plan.domains, ['com']);
  assert.equal(folderPlan(prj).root, 'project_test_app');
});

test('승인 요청 전에 빠진 항목을 알려 준다', () => {
  assert.deepEqual(missingItems(prj, domains), []);
  const miss = missingItems({ ...prj, conceptCn: ' ', dbCd: null }, []);
  assert.deepEqual(miss, ['핵심 개념·방향', '데이터베이스', '프롬프트에 반영할 업무 분류']);
});

test('메시지의 자리를 채운다', () => {
  assert.equal(formatMessage('{0}은(는) {1}자 이하', ['이름', 50]), '이름은(는) 50자 이하');
  assert.equal(formatMessage('{0} 없음'), ' 없음');
});
