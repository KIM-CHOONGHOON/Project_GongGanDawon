// 약관 — 공통 인프라 (2027-01-01, D-61, docs/Design/15_COMMON_POLICY.md §2)
// 약관 버전 목록(TB_TERMS)은 각 화면 BE 가 자기 Query 로 읽고, 여기서는 상태 판정과 워드 원본 읽기만 합니다.
// - 초안은 TERMS_DRAFT_VISIBLE=true (개발 PC)일 때만 보입니다. 운영에서는 게시한 약관만 보이고, 필수 약관이 없으면 가입을 받지 않습니다.
// - 게시한 뒤 원본 파일이 바뀌면(해시 불일치) 보여 주지 않습니다. 회원이 동의한 내용과 달라질 수 있기 때문입니다.
import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import mammoth from 'mammoth';
import { env } from './env.js';
import { resolveStoredFile, storageDir } from './storage.js';

const DOCX_TYPE = { docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
const STYLE_MAP = ["p[style-name='Title'] => h2:fresh", "p[style-name='heading 1'] => h3:fresh", "p[style-name='heading 2'] => h4:fresh"];
const TAGS = new Set(['h2', 'h3', 'h4', 'p', 'ol', 'ul', 'li', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'strong', 'em', 'br', 'sup']);
/** 종류별 저장 폴더와 파일 이름 (docs/Design/15_COMMON_POLICY.md §2) */
const TERMS_FILE = {
  TERMS: ['Terms', '이용약관'],
  PRIVACY_POLICY: ['PrivacyPolicy', '개인정보처리방침'],
  PRIVACY: ['PrivacyConsent', '개인정보_수집이용_동의서'],
  MARKETING: ['MarketingConsent', '마케팅_정보_수신_동의서'],
};
// 게시하기 전에 실제 값으로 바꿔야 하는 글자
const TODO_WORDS = ['초안', '게시할 때 정함'];
const htmlCache = new Map(); // 파일 경로 → { key, html }

const byVer = (a, b) => b.termsVer.localeCompare(a.termsVer, 'en', { numeric: true });
const byEffect = (a, b) => b.effectDt.localeCompare(a.effectDt) || byVer(a, b);

/**
 * 한 종류의 버전들에 상태를 붙입니다 — CURRENT 시행 중 / UPCOMING 시행 예정 / PAST 지난 버전 / DRAFT 초안
 * @param {{ termsVer: string, termsStsCd: string, effectDt: string|null, todayDt: string }[]} rows
 */
export function withStatus(rows, draftVisible = env.termsDraftVisible) {
  const pub = rows.filter((r) => r.termsStsCd === 'PUBLISHED' && r.effectDt).sort(byEffect);
  const current = pub.find((r) => r.effectDt <= r.todayDt);
  const list = pub.map((r) => ({ ...r, statusCd: r === current ? 'CURRENT' : r.effectDt > r.todayDt ? 'UPCOMING' : 'PAST' }));
  return draftVisible ? [...rows.filter((r) => r.termsStsCd === 'DRAFT').sort(byVer).map((r) => ({ ...r, statusCd: 'DRAFT' })), ...list] : list;
}

/** 지금 보여 주고 동의받을 버전 — 시행 중인 것, 없으면(개발 PC에서만) 가장 최근 초안. 없으면 null */
export function currentOf(rows, draftVisible = env.termsDraftVisible) {
  const list = withStatus(rows, draftVisible);
  return list.find((r) => r.statusCd === 'CURRENT') ?? list.find((r) => r.statusCd === 'DRAFT') ?? null;
}

/** 새 버전의 저장 위치 — { savePath, saveFileNm } (2027-01-01, D-66) */
export function termsFileOf(termsTypeCd, termsVer) {
  const [dir, nm] = TERMS_FILE[termsTypeCd];
  return { savePath: `Provision/${dir}`, saveFileNm: `공간다원_${nm}_v${termsVer}.docx` };
}

/** 버전 비교 — '1.10' > '1.9' */
export const compareVer = (a, b) => a.localeCompare(b, 'en', { numeric: true });

/** 본문에 남아 있는 게시 전 글자 목록 */
export function todoWordsOf(html) {
  const text = String(html).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
  return TODO_WORDS.filter((w) => text.includes(w));
}

/** 정할 수 있는 가장 빠른 시행일 — 처음이면 오늘, 아니면 7일 뒤(회원에게 불리하거나 중요한 변경은 30일 뒤)이고 마지막 게시본의 시행일보다 뒤 */
export function minEffectDt({ todayDt, lastEffectDt = null, majorYn = 'N' }) {
  const plus = (dt, n) => new Date(Date.parse(dt) + n * 86400000).toISOString().slice(0, 10);
  if (!lastEffectDt) return todayDt;
  return [plus(todayDt, majorYn === 'Y' ? 30 : 7), plus(lastEffectDt, 1)].sort().at(-1);
}

/** 허용한 태그만 남기고 속성은 모두 지웁니다(칸 합치기만 유지) */
export function cleanHtml(html) {
  return String(html).replace(/<(\/?)([a-zA-Z0-9]+)([^>]*)>/g, (_, close, name, attrs) => {
    const tag = name.toLowerCase();
    if (!TAGS.has(tag)) return '';
    if (close) return `</${tag}>`;
    const span = (attrs.match(/\b(?:colspan|rowspan)="\d{1,2}"/g) ?? []).join(' ');
    return `<${tag}${span ? ` ${span}` : ''}>`;
  });
}

/** 원본 파일 — { absPath, buffer, fileNm } | null (없거나, 게시 뒤 바뀐 파일) */
export async function readTermsFile(row) {
  const file = await resolveStoredFile(storageDir('gonggandawon', ...String(row.savePath).split('/')), row.saveFileNm, DOCX_TYPE);
  if (!file) {
    console.error(`[TERMS] 원본 파일이 없습니다: ${row.termsTypeCd} ${row.termsVer}`);
    return null;
  }
  const buffer = await fs.readFile(file.absPath);
  const hash = createHash('sha256').update(buffer).digest('hex');
  if (row.termsStsCd === 'PUBLISHED' && hash !== row.fileHash) {
    console.error(`[TERMS] 게시한 뒤 원본 파일이 바뀌었습니다: ${row.termsTypeCd} ${row.termsVer}`);
    return null;
  }
  return { absPath: file.absPath, buffer, hash, contentType: file.contentType, fileNm: row.saveFileNm };
}

/** 올린 워드 파일의 본문 — 읽을 수 없거나 비었으면 null */
export async function docxHtml(buffer) {
  try {
    const { value } = await mammoth.convertToHtml({ buffer }, { styleMap: STYLE_MAP });
    const html = cleanHtml(value);
    return html.replace(/<[^>]*>/g, '').trim() ? html : null;
  } catch {
    return null;
  }
}

/** 화면용 글(HTML) — 원본을 못 쓰면 null */
export async function readTermsHtml(row) {
  const file = await readTermsFile(row);
  if (!file) return null;
  const hit = htmlCache.get(file.absPath);
  if (hit?.key === file.hash) return hit.html;
  const { value } = await mammoth.convertToHtml({ buffer: file.buffer }, { styleMap: STYLE_MAP });
  const html = cleanHtml(value);
  htmlCache.set(file.absPath, { key: file.hash, html });
  return html;
}
