// 사업자등록증 항목 추출 어댑터 — 공통 인프라 (common/ai, D-34)
// 회원이 올린 사업자등록증(이미지·PDF)을 Claude API로 읽어 항목만 돌려줍니다. 저장은 하지 않습니다.
// - 회원이 화면에서 "AI로 항목 읽기"에 동의했을 때만 부릅니다(대표자 이름·주소가 외부 AI로 전송됨).
// - 키(ANTHROPIC_API_KEY)는 .env 로만 받고, 요청·응답 내용은 로그에 남기지 않습니다.
// - 결과는 사람이 화면에서 확인·수정한 뒤 저장합니다(자동 저장 없음).
import Anthropic from '@anthropic-ai/sdk';
import { jsonSchemaOutputFormat } from '@anthropic-ai/sdk/helpers/json-schema';
import './../env.js';

const MODEL = process.env.BIZ_DOC_PARSER_MODEL || process.env.DLV_PARSER_MODEL || 'claude-opus-5-5';
const MEDIA_TYPE = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', pdf: 'application/pdf' };

const SCHEMA = {
  type: 'object',
  properties: {
    isBizRegCert: { type: 'boolean', description: '사업자등록증(또는 사업자등록증명)이 맞는지' },
    bizRegNo: { type: ['string', 'null'], description: '사업자등록번호, 숫자 10자리만 (하이픈 없이)' },
    bizNm: { type: ['string', 'null'], description: '상호(법인명)' },
    ceoNm: { type: ['string', 'null'], description: '대표자(성명)' },
    bizAddr: { type: ['string', 'null'], description: '사업장 소재지 전체 주소' },
    bizCondNm: { type: ['string', 'null'], description: '업태 (여러 개면 쉼표로)' },
    bizItemNm: { type: ['string', 'null'], description: '종목 (여러 개면 쉼표로)' },
  },
  required: ['isBizRegCert', 'bizRegNo', 'bizNm', 'ceoNm', 'bizAddr', 'bizCondNm', 'bizItemNm'],
  additionalProperties: false,
};

const PROMPT = `첨부한 문서가 한국 사업자등록증(또는 사업자등록증명)인지 확인하고, 문서에 적힌 그대로 항목을 뽑아 주세요.
- 사업자등록번호는 숫자 10자리만 (하이픈·공백 빼기).
- 문서에서 읽을 수 없거나 없는 항목은 null 로 두고, 추측해서 채우지 마세요.
- 주민등록번호·생년월일·전화번호 같은 다른 개인정보는 어떤 항목에도 넣지 마세요.
- 사업자등록증이 아니면 isBizRegCert 를 false 로 하고 나머지는 null.`;

/** 키가 설정되어 있는지 (값은 보지 않음) */
export function isConfigured() {
  return !!(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
}

let client = null;
function clientOf() {
  if (!client) client = new Anthropic({ timeout: 60_000, maxRetries: 1 });
  return client;
}

/**
 * 사업자등록증 항목 추출
 * @param {{ buffer: Buffer, ext: string }} file 파일 내용과 확장자(png/jpg/jpeg/webp/pdf)
 * @returns {Promise<{ status: 'OK'|'NOT_CONFIGURED'|'NOT_CERT'|'REFUSED'|'FAILED', fields?: object }>}
 */
export async function extractBizDoc({ buffer, ext }) {
  if (!isConfigured()) return { status: 'NOT_CONFIGURED' };
  const mediaType = MEDIA_TYPE[String(ext).toLowerCase()];
  if (!mediaType) return { status: 'FAILED' };
  const data = buffer.toString('base64');
  const fileBlock = mediaType === 'application/pdf'
    ? { type: 'document', source: { type: 'base64', media_type: mediaType, data } }
    : { type: 'image', source: { type: 'base64', media_type: mediaType, data } };
  try {
    const res = await clientOf().beta.messages.parse({
      model: MODEL,
      max_tokens: 4000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low', format: jsonSchemaOutputFormat(SCHEMA) },
      messages: [{ role: 'user', content: [fileBlock, { type: 'text', text: PROMPT }] }],
    });
    if (res.stop_reason === 'refusal') return { status: 'REFUSED' };
    const out = res.parsed_output;
    if (!out) return { status: 'FAILED' };
    if (!out.isBizRegCert) return { status: 'NOT_CERT' };
    const digits = typeof out.bizRegNo === 'string' ? out.bizRegNo.replace(/\D/g, '') : '';
    const clip = (v, n) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, n) : null);
    return {
      status: 'OK',
      fields: {
        bizRegNo: digits.length === 10 ? digits : null,
        bizNm: clip(out.bizNm, 100),
        ceoNm: clip(out.ceoNm, 50),
        bizAddr: clip(out.bizAddr, 300),
        bizCondNm: clip(out.bizCondNm, 100),
        bizItemNm: clip(out.bizItemNm, 100),
      },
    };
  } catch (err) {
    // 오류 종류만 남김 (문서 내용·키 없음)
    if (err instanceof Anthropic.AuthenticationError) console.error('[bizDoc] AI 인증 실패');
    else if (err instanceof Anthropic.RateLimitError) console.error('[bizDoc] AI 요청 한도 초과');
    else if (err instanceof Anthropic.APIError) console.error('[bizDoc] AI 오류', err.status);
    else console.error('[bizDoc] AI 호출 실패', err?.name);
    return { status: 'FAILED' };
  }
}
