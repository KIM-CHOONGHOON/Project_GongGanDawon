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
