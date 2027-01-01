// 개발 프롬프트 조립기 — 공통 인프라, DB 없는 순수 함수 (2027-01-01, D-52)
// 미리보기·초안 저장·승인 요청이 같은 글을 만들도록 한 곳에 둡니다. 발주처·담당자 이름은 넣지 않습니다.
import { maskSecrets } from './secretGuard.js';

export const LAYERS = ['frontend', 'backend', 'router', 'service', 'restapi', 'query'];

/** 새 프로젝트의 기본 우선순위 5단계 */
export const DEFAULT_GATES = [
  { gateNm: '공통코드·메시지', targetCn: '공통 코드와 메시지를 DB에서 읽고, 없는 코드도 오류 없이 처리한다' },
  { gateNm: '회원등록', targetCn: '가입 입력 검증, 중복 확인, 약관 동의 저장을 확인한다' },
  { gateNm: '로그인', targetCn: '로그인 성공·실패·잠금과 토큰 갱신·만료를 확인한다' },
  { gateNm: '코어 업무', targetCn: '핵심 업무의 등록·조회·수정과 권한 없는 접근 차단을 확인한다' },
  { gateNm: '협업·유지보수', targetCn: '일정·대화 기능과 기존 기능의 회귀 시험을 확인한다' },
];

/** 사용할 채널 폴더 이름 — web / app(Android) / ios */
export function channelsOf(prj) {
  return [prj.webYn === 'Y' && 'web', prj.appYn === 'Y' && 'app', prj.iosYn === 'Y' && 'ios'].filter(Boolean);
}

/** 프로젝트 폴더 이름 — 루트 경로의 마지막 폴더, 없으면 project_{Git 스코프} */
export function rootFolderOf(prj) {
  const last = String(prj.rootPath ?? '').split(/[\\/]+/).filter(Boolean).pop();
  return (last || `project_${String(prj.prjCd ?? '').replace(/-/g, '_')}`).toLowerCase();
}

/** 폴더 미리보기 — { root, layers[], channels[], domains[] } */
export function folderPlan(prj, domains = []) {
  return {
    root: rootFolderOf(prj),
    layers: LAYERS,
    channels: channelsOf(prj),
    domains: [...new Set(domains.filter((d) => d.promptYn === 'Y').map((d) => String(d.lrgCd).toLowerCase()))], // 프롬프트에 반영하는 분류만
  };
}

/** 승인 요청 전에 비어 있으면 안 되는 항목 이름 목록 */
export function missingItems(prj, domains = []) {
  const channels = channelsOf(prj);
  const on = domains.filter((d) => d.promptYn === 'Y');
  return [
    !String(prj.conceptCn ?? '').trim() && '핵심 개념·방향',
    !channels.length && '개발 채널',
    channels.includes('web') && !prj.webStackCd && '웹 기술',
    (channels.includes('app') || channels.includes('ios')) && !prj.appStackCd && '앱 기술',
    !prj.backStackCd && '서버 기술',
    !prj.dbCd && '데이터베이스',
    !on.length && '프롬프트에 반영할 업무 분류',
    on.some((d) => !String(d.directionCn ?? '').trim()) && '업무 분류의 개발 방향',
  ].filter(Boolean);
}

const line = (label, value) => (value ? `- ${label}: ${value}` : null);
const oneLine = (v) => String(v ?? '').replace(/\s*\r?\n\s*/g, ' / ').trim();

/**
 * 개발 프롬프트 만들기
 * @param {object} prj      프로젝트 (camelCase)
 * @param {Array} domains   업무 분류 행 (promptYn='Y' 만 반영)
 * @param {Array} gates     우선순위·시험 기준
 * @param {(grpCd: string, dtlCd: string) => string} nameOf  공통 코드 이름
 */
export function buildPrompt({ prj, domains = [], gates = [], nameOf = (g, c) => c }) {
  const channels = channelsOf(prj);
  const names = (grp, cds) => (cds ?? []).map((c) => nameOf(grp, c)).join(', ');
  const hasApp = channels.includes('app') || channels.includes('ios');
  const plan = folderPlan(prj, domains);
  const on = domains.filter((d) => d.promptYn === 'Y');

  const sections = [
    [
      `# ${prj.prjNm} 개발 지시`,
      '당신은 이 프로젝트의 설계와 개발을 맡은 수석 개발자입니다. 아래 기준을 지켜 단계별로 작업하세요.',
    ],
    [
      '## [기본 개념]',
      line('프로젝트', `${prj.prjNm} (${nameOf('PRJ_TYPE', prj.prjTypeCd)})`),
      line('Git 스코프', prj.prjCd),
      line('루트 경로', prj.rootPath),
      line('자료 저장소', prj.storagePath),
      line('화면 주소', prj.webUrl),
      line('API 주소', prj.apiUrl),
      '',
      String(prj.conceptCn ?? '').trim() || '(핵심 개념·방향을 입력해 주세요)',
    ],
    [
      '## [기술 구성]',
      channels.includes('web') ? line('웹', nameOf('STACK_WEB', prj.webStackCd)) : null,
      hasApp ? line('앱', prj.appStackCd && `${nameOf('STACK_APP', prj.appStackCd)} (${channels.filter((c) => c !== 'web').join('와 ')} 폴더 분리)`) : null,
      line('서버', nameOf('STACK_BACK', prj.backStackCd)),
      line('데이터베이스', prj.dbCd && `${nameOf('STACK_DB', prj.dbCd)} 하나만 사용`),
      prj.envKeys?.length ? line('환경 변수 이름', prj.envKeys.join(', ')) : null,
      '- 환경 변수의 값은 .env 에만 두고 코드·문서·대화에 적지 않습니다.',
    ],
    [
      '## [대분류·중분류 중점 관리]',
      ...(on.length
        ? on.flatMap((d, i) => [
          `${i + 1}. ${d.lrgCd}(${nameOf('PRJ_LRG', d.lrgCd)}) > ${oneLine(d.midNm)}`,
          `   - 개발 방향: ${oneLine(d.directionCn) || '(입력 필요)'}`,
          oneLine(d.focusCn) ? `   - 중점 관리: ${oneLine(d.focusCn)}` : null,
        ])
        : ['(프롬프트에 반영할 업무 분류가 없습니다)']),
    ],
    [
      '## [폴더 구조]',
      `${plan.root}/{${LAYERS.join(',')}}/{${channels.join(',') || '채널'}}/{${plan.domains.join(',') || '업무구분'}}`,
    ],
    [
      '## [인증]',
      prj.authWebCds?.length ? line('공통·웹', names('AUTH_WEB', prj.authWebCds)) : null,
      hasApp && prj.authAppCds?.length ? line('앱 전용', names('AUTH_APP', prj.authAppCds)) : null,
      hasApp && prj.authAppCds?.length ? '- 생체 인증은 iOS와 Android 코드를 나눠 작성합니다.' : null,
    ],
    [
      '## [우선순위와 시험 통과 기준]',
      ...gates.map((g) => `${g.gateSeq}순위 ${oneLine(g.gateNm)}${oneLine(g.targetCn) ? ` — ${oneLine(g.targetCn)}` : ''}`),
      '- 앞 순위의 단위 시험(UT)이 모두 통과하기 전에는 다음 순위를 시작하지 않습니다.',
      '- 시험을 실행한 명령과 결과를 그대로 보고합니다.',
    ],
    [
      '## [작업 규칙]',
      '- 먼저 바꿀 파일과 영향을 보고하고, 승인을 받은 뒤 수정합니다.',
      '- 사용자에게 보이는 문구는 TB_MESSAGE_MASTER 의 메시지 코드를 씁니다.',
      '- SQL은 값을 바인딩해서 실행하고, 문자열로 이어 붙이지 않습니다.',
      '- 비밀번호·키·토큰과 회원 개인정보를 코드, 로그, 문서에 남기지 않습니다.',
    ],
  ];

  const text = sections
    .map((s) => s.filter((l) => l !== null && l !== undefined))
    .filter((s) => s.length > 1)
    .map((s) => s.join('\n'))
    .join('\n\n');
  return maskSecrets(text);
}
