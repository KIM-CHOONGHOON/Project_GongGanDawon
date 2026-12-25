// Route_W_Dawon_SYS_SYM_MNG_530000 — 공간톡 심볼 관리 (WEB 관리자 전용, SYS)
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_SYM_MNG_530000 (공간톡 심볼 관리).md §3
// 접근: requireAuth + requireAdmin(ADMIN·STAFF) + requirePgmAuth + Service 직원 재확인
// 이미지 업로드는 이 화면의 등록·교체 API 에만 multipart(파일 1개, 10MB)를 허용합니다(메모리에만 받고 Service 가 형식 확인).
import { Router } from 'express';
import multer from 'multer';
import { AppError, CODE, ok } from '../../../../../common/response.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { SYMBOL_ORG_MAX_BYTES } from '../../../../../common/symbol.js';
import * as service from '../../../../../services/web/admin/dawon/sys/Service_W_Dawon_SYS_SYM_MNG_530000.js';

const PGM_ID = 'W_Dawon_SYS_SYM_MNG_530000';
export const basePath = '/api/web/admin/dawon/sys/sym/mng/530000';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth(PGM_ID));

const bad = (msg, detailCd) => new AppError(CODE.BAD_REQUEST, msg, detailCd ? { detailCd } : undefined);
const SYMBOL_ID_RE = /^SY\d{8}$/;
const SYMBOL_CD_RE = /^[A-Z][A-Z0-9_]{1,29}$/;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: SYMBOL_ORG_MAX_BYTES, files: 1, fields: 20, fieldSize: 2000 },
});
/** multipart 파일 1개(image) 받기 — 크기·개수 초과는 4000 */
function uploadImage(req, res, next) {
  upload.single('image')(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      return next(bad(err.code === 'LIMIT_FILE_SIZE' ? '이미지는 10MB 이하만 올릴 수 있습니다.' : '업로드 형식이 올바르지 않습니다.', 'BAD_UPLOAD'));
    }
    return next(err);
  });
}

function readSymbolId(v) {
  if (typeof v !== 'string' || !SYMBOL_ID_RE.test(v)) throw bad('심볼을 선택해 주세요.');
  return v;
}
function readReason(value) {
  const s = typeof value === 'string' ? value.trim() : '';
  if (s.length < 10 || s.length > 500) throw bad('변경 사유는 10~500자로 입력해 주세요.');
  return s;
}
function text(v, name, max, required = true) {
  const s = typeof v === 'string' ? v.trim() : '';
  if (required && !s) throw bad(`${name}을(를) 입력해 주세요.`);
  if (s.length > max) throw bad(`${name}은(는) ${max}자 이하입니다.`);
  return s || null;
}
/** 편집 항목 (JSON·multipart 공통, multipart 는 모두 문자열) */
function readFields(b) {
  const toneCd = b.toneCd ?? 'NORMAL';
  if (!['NORMAL', 'ALERT'].includes(toneCd)) throw bad('문구 색 값이 올바르지 않습니다.');
  const useYn = b.useYn ?? 'Y';
  if (!['Y', 'N'].includes(useYn)) throw bad('사용 여부 값이 올바르지 않습니다.');
  const sortOrd = Number(b.sortOrd ?? 0);
  if (!Number.isInteger(sortOrd) || sortOrd < 0 || sortOrd > 9999) throw bad('정렬 순서는 0~9999 입니다.');
  return {
    symbolNm: text(b.symbolNm, '심볼 이름', 50),
    symbolTxt: text(b.symbolTxt, '그림 글자', 20, false),
    meaningCn: text(b.meaningCn, '의미', 200),
    useSituCn: text(b.useSituCn, '쓰는 상황', 500),
    altTxt: text(b.altTxt, '대체 문구', 50),
    toneCd,
    sortOrd,
    useYn,
  };
}

/** 3.1 GET / — 심볼 목록 */
router.get('/', async (req, res) => {
  const data = await service.getList({ auth: req.auth });
  res.set('Cache-Control', 'no-store');
  return ok(res, data);
});

/** 3.2 GET /image?symbolId= — 미리보기 (사용 중지 포함) */
router.get('/image', async (req, res) => {
  const symbolId = readSymbolId(req.query.symbolId);
  const file = await service.getImageFile({ auth: req.auth, symbolId });
  if (!file) throw new AppError(CODE.NOT_FOUND, '이미지가 없습니다.');
  res.set('Content-Type', file.contentType);
  res.set('Cache-Control', 'private, max-age=60');
  res.set('X-Content-Type-Options', 'nosniff');
  return res.sendFile(file.absPath);
});

/** 3.3 POST / — 심볼 등록 (multipart: 항목 + symbolCd + reasonCn + image) */
router.post('/', uploadImage, async (req, res) => {
  const b = req.body || {};
  const symbolCd = typeof b.symbolCd === 'string' ? b.symbolCd.trim().toUpperCase() : '';
  if (!SYMBOL_CD_RE.test(symbolCd)) throw bad('심볼 코드는 영문 대문자로 시작하는 대문자·숫자·밑줄 2~30자입니다.');
  const fields = { ...readFields(b), symbolCd };
  const reasonCn = readReason(b.reasonCn);
  const data = await service.create({ auth: req.auth, fields, file: req.file, reasonCn });
  return ok(res, data, '심볼을 등록했습니다.');
});

/** 3.4 PUT / — 심볼 정보 수정 (JSON) */
router.put('/', async (req, res) => {
  const b = req.body || {};
  const symbolId = readSymbolId(b.symbolId);
  const fields = readFields(b);
  const reasonCn = readReason(b.reasonCn);
  const data = await service.update({ auth: req.auth, symbolId, fields, reasonCn });
  return ok(res, data, '심볼 정보를 수정했습니다.');
});

/** 3.5 PUT /image — 이미지 교체 (multipart: symbolId + reasonCn + image) */
router.put('/image', uploadImage, async (req, res) => {
  const b = req.body || {};
  const symbolId = readSymbolId(b.symbolId);
  const reasonCn = readReason(b.reasonCn);
  const data = await service.replaceImage({ auth: req.auth, symbolId, file: req.file, reasonCn });
  return ok(res, data, '이미지를 교체했습니다.');
});

/** 3.6 PUT /delete — 심볼 삭제 (JSON) */
router.put('/delete', async (req, res) => {
  const b = req.body || {};
  const symbolId = readSymbolId(b.symbolId);
  const reasonCn = readReason(b.reasonCn);
  const data = await service.remove({ auth: req.auth, symbolId, reasonCn });
  return ok(res, data, '심볼을 삭제했습니다.');
});
