// 관리자 화면 입력 확인 — 공통 인프라 (2027-01-01, D-66)
// 페이지·기간·사유·날짜처럼 관리자 Route 가 똑같이 확인하는 값만 둡니다. 업무 규칙은 각 Service 가 확인합니다.
import { CODE } from './response.js';
import { badInput, msgError } from './message.js';

const DAY_MS = 86400 * 1000;
/** 한국 날짜 'YYYY-MM-DD' — offset 일 뒤 */
export const kstDay = (offset = 0) => new Date(Date.now() + 9 * 3600 * 1000 + offset * DAY_MS).toISOString().slice(0, 10);

/** 직원 재확인 (Service 첫 줄) */
export async function assertStaff(auth) {
  if (auth?.userTypeCd !== 'STAFF') throw await msgError(CODE.FORBIDDEN, 'COM_E_0006');
}

/** 한 줄·여러 줄 글 — 제어 문자를 지우고 길이 확인. 비었으면 null */
export async function readText(v, name, max, { required = true, multiline = false } = {}) {
  const raw = typeof v === 'string' ? v.replace(/\r\n?/g, '\n') : '';
  const s = (multiline ? raw.replace(/[^\P{Cc}\n]/gu, '') : raw.replace(/\p{Cc}/gu, ' ')).trim();
  if (required && !s) throw await badInput('COM_E_0001', name);
  if ([...s].length > max) throw await badInput('COM_E_0002', name, max);
  return s || null;
}

/** 허용한 값만 — 비었으면 null (required 면 오류) */
export async function readPick(v, allowed, name, required = false) {
  if (v === undefined || v === null || v === '') {
    if (required) throw await badInput('COM_E_0001', name);
    return null;
  }
  if (typeof v !== 'string' || !(allowed instanceof RegExp ? allowed.test(v) : allowed.includes(v))) throw await badInput('COM_E_0003', name);
  return v;
}

/** 사유 10~500자 */
export async function readReason(v) {
  const s = typeof v === 'string' ? v.replace(/\r\n?/g, '\n').replace(/[^\P{Cc}\n]/gu, '').trim() : '';
  if ([...s].length < 10 || [...s].length > 500) throw await badInput('COM_E_0004');
  return s;
}

/** 실제로 있는 날짜 'YYYY-MM-DD' — 비었으면 fallback */
export async function readDay(v, name, fallback = null) {
  if (v === undefined || v === null || v === '') return fallback;
  const d = typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(`${v}T00:00:00Z`) : null;
  if (!d || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== v) throw await badInput('COM_E_0003', name);
  return v;
}

/** 조회 기간 — 주지 않으면 최근 days 일, 최대 90일 */
export async function readPeriod(q, days = 30, maxDays = 90) {
  const toDt = await readDay(q.toDt, '종료일', kstDay());
  const fromDt = await readDay(q.fromDt, '시작일', kstDay(1 - days));
  const cnt = (Date.parse(toDt) - Date.parse(fromDt)) / DAY_MS + 1;
  if (cnt < 1) throw await badInput('COM_E_0003', '기간');
  if (cnt > maxDays) throw await badInput('COM_E_0016', maxDays);
  return { fromDt, toDt };
}

/** 기간의 모든 날짜 (그래프에서 빈 날도 0 으로 보이게) */
export function daysBetween(fromDt, toDt) {
  const out = [];
  for (let t = Date.parse(fromDt); t <= Date.parse(toDt); t += DAY_MS) out.push(new Date(t).toISOString().slice(0, 10));
  return out;
}

export async function readPaging(q) {
  const page = Number(q.page ?? 1);
  const size = Number(q.size ?? 20);
  if (!Number.isInteger(page) || page < 1 || page > 10000) throw await badInput('COM_E_0003', 'page');
  if (![20, 50, 100].includes(size)) throw await badInput('COM_E_0003', 'size');
  return { page, size };
}
/** LIMIT ? OFFSET ? 바인딩 값 */
export const limitOf = ({ page, size }) => [String(size), String((page - 1) * size)];

export const readUserId = (v, required = true) => readPick(v, /^\d{15}$/, '회원', required);

/** 회원 검색 조건 — 이메일·휴대전화는 본문으로만 받고 전체 값이어야 함 */
export async function readUserSearch(b) {
  const keyword = await readText(b.keyword, '이름', 50, { required: false });
  const email = await readText(b.email, '이메일', 254, { required: false });
  const mobile = await readText(b.mobileNo, '휴대전화', 20, { required: false });
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw await badInput('COM_E_0003', '이메일(전체 주소)');
  if (mobile && !/^01\d-?\d{3,4}-?\d{4}$/.test(mobile)) throw await badInput('COM_E_0003', '휴대전화(전체 번호)');
  return { keyword, email, mobile, ...(await readPaging(b)) };
}
