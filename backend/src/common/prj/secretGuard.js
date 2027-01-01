// 비밀값·개인정보 검사 — 공통 인프라, DB 없는 순수 함수 (2027-01-01, D-52)
// 생성 프롬프트는 외부 AI 도구에 붙여 넣는 글이므로, 키·비밀번호·토큰·연락처로 보이는 내용이 들어가지 않게 막습니다.
// 모양으로 찾는 검사라 모든 비밀값을 잡지는 못합니다. 찾은 값은 결과·로그에 돌려주지 않고 종류만 알립니다.
const MASK = '[제외됨]';

const RULES = [
  { kind: '개인 키', re: /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/g },
  { kind: 'API 키', re: /\b(?:sk-[A-Za-z0-9_-]{16,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|xox[abprs]-[A-Za-z0-9-]{10,})/g },
  { kind: '토큰', re: /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}(?:\.[A-Za-z0-9_-]*)?/g },
  { kind: '접속 정보', re: /\b[a-z][a-z0-9+.-]*:\/\/[^\s/:@]+:[^\s/@]+@[^\s]+/gi },
  // .env 한 줄: 이름=값 (이름만 적은 것은 통과)
  { kind: '환경 변수 값', re: /\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+[ \t]*=[ \t]*[^\s,;]+/g },
  { kind: '비밀번호', re: /(?:비밀번호|패스워드|암호|password|passwd|pwd|secret|api[ _-]?key|token)[ \t]*[:=][ \t]*(?=[^\s,;]*[0-9!@#$%^&*])[\x21-\x7e]{6,}/gi },
  // 영문과 숫자가 섞인 32자 이상 연속 문자열 (해시·키)
  { kind: '키로 보이는 긴 문자열', re: /(?<![A-Za-z0-9+/_-])(?=[A-Za-z0-9+/_-]*[0-9])(?=[A-Za-z0-9+/_-]*[A-Za-z])[A-Za-z0-9+]{32,}={0,2}(?![A-Za-z0-9+/_-])/g },
  { kind: '휴대전화', re: /(?<!\d)01[016789][- .]?\d{3,4}[- .]?\d{4}(?!\d)/g },
  { kind: '이메일', re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g },
];

/** 글에서 찾은 종류 목록 (중복 없음) — ['API 키', '이메일'] */
export function findSecrets(text) {
  const s = String(text ?? '');
  return RULES.filter((r) => s.search(r.re) >= 0).map((r) => r.kind);
}

/** 찾은 부분을 [제외됨]으로 바꾼 글 */
export function maskSecrets(text) {
  return RULES.reduce((s, r) => s.replace(r.re, MASK), String(text ?? ''));
}

/**
 * 여러 입력 칸을 한 번에 검사
 * @param {Array<{ label: string, text: string }>} fields
 * @returns {Array<{ label: string, kinds: string[] }>} 걸린 칸만
 */
export function checkFields(fields) {
  return fields
    .map(({ label, text }) => ({ label, kinds: findSecrets(text) }))
    .filter((f) => f.kinds.length);
}

/** 환경 변수 이름 목록 읽기 — 쉼표·줄바꿈 구분, 이름이 아닌 것이 있으면 null */
export function parseEnvNames(value) {
  const names = String(value ?? '').split(/[\s,]+/).filter(Boolean);
  if (names.some((n) => !/^[A-Z][A-Z0-9_]{1,59}$/.test(n) || findSecrets(n).length)) return null;
  return [...new Set(names)];
}
