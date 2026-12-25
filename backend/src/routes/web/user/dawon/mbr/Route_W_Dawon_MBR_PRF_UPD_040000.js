// Route_W_Dawon_MBR_PRF_UPD_040000 — 회원 정보·사업자 정보 (WEB 일반 사용자, D-34)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_PRF_UPD_040000 (회원 정보·사업자 정보).md §3
// 접근: requireAuth + requirePgmAuth. 본인 정보만 다룹니다(회원ID 는 토큰에서).
// 사업자등록증은 이 화면의 POST /file 에만 multipart(파일 1개, 10MB)를 허용합니다(메모리에만 받고 Service 가 내용으로 형식 확인).
import { Router } from 'express';
import multer from 'multer';
import { AppError, CODE, ok } from '../../../../../common/response.js';
import { requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/user/dawon/mbr/Service_W_Dawon_MBR_PRF_UPD_040000.js';

const PGM_ID = 'W_Dawon_MBR_PRF_UPD_040000';
export const basePath = '/api/web/dawon/mbr/prf/upd/040000';
export const router = Router();
router.use(requireAuth, requirePgmAuth(PGM_ID));

const bad = (msg, detailCd) => new AppError(CODE.BAD_REQUEST, msg, detailCd ? { detailCd } : undefined);
const FILE_MAX = 10 * 1024 * 1024;
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: FILE_MAX, files: 1, fields: 5, fieldSize: 100 } });
function uploadFile(req, res, next) {
  upload.single('file')(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) return next(bad(err.code === 'LIMIT_FILE_SIZE' ? '파일은 10MB 이하만 올릴 수 있습니다.' : '업로드 형식이 올바르지 않습니다.', 'BAD_UPLOAD'));
    return next(err);
  });
}

/** 글자 항목 — 비우면 null, 제어 문자 금지 */
function textOf(v, name, max) {
  if (v === undefined || v === null) return null;
  if (typeof v !== 'string') throw bad(`${name}이(가) 올바르지 않습니다.`);
  const s = v.trim();
  if (!s) return null;
  if ([...s].length > max) throw bad(`${name}은(는) ${max}자 이하로 입력해 주세요.`);
  if (/[\p{Cc}\p{Cf}]/u.test(s)) throw bad(`${name}에 쓸 수 없는 글자가 있습니다.`);
  return s;
}

/** 3.1 GET / — 내 정보 */
router.get('/', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getMyInfo({ auth: req.auth }));
});

/** 3.2 PUT / — 대화명·사업자 정보 저장 */
router.put('/', async (req, res) => {
  const b = req.body || {};
  if (!service.BIZ_TYPES.includes(b.userBizTypeCd)) throw bad('회원상세구분을 골라 주세요.');
  const bizRegNo = typeof b.bizRegNo === 'string' ? b.bizRegNo.replace(/[-\s]/g, '') : b.bizRegNo;
  if (bizRegNo && !/^\d{10}$/.test(bizRegNo)) throw bad('사업자등록번호는 숫자 10자리입니다.', 'BIZ_REG_NO');
  const input = {
    nickNm: textOf(b.nickNm, '기본 대화명', 20),
    userBizTypeCd: b.userBizTypeCd,
    bizRegNo: bizRegNo || null,
    ceoNm: textOf(b.ceoNm, '대표자', 50),
    bizAddr: textOf(b.bizAddr, '업장 주소', 300),
    bizAddrDtl: textOf(b.bizAddrDtl, '상세 주소', 200),
    bizCondNm: textOf(b.bizCondNm, '업태', 100),
    bizItemNm: textOf(b.bizItemNm, '업종', 100),
  };
  const data = await service.updateMyInfo({ auth: req.auth, input });
  return ok(res, data, data.waitYn === 'Y' ? '저장했습니다. 사업자 정보 확인을 요청했습니다.' : '저장했습니다.');
});

/** 3.3 POST /file — 사업자등록증 올리기 (multipart: file, aiAgreeYn) */
router.post('/file', uploadFile, async (req, res) => {
  const aiAgreeYn = req.body?.aiAgreeYn === 'Y' ? 'Y' : 'N';
  const data = await service.uploadBizFile({ auth: req.auth, file: req.file, aiAgreeYn });
  return ok(res, data, '사업자등록증을 저장했습니다.');
});

/** 3.4 GET /file — 내 사업자등록증 보기 */
router.get('/file', async (req, res) => {
  const file = await service.getBizFile({ auth: req.auth });
  if (!file) throw new AppError(CODE.NOT_FOUND, '올린 사업자등록증이 없습니다.');
  res.set('Content-Type', file.contentType);
  res.set('Cache-Control', 'private, no-store');
  res.set('X-Content-Type-Options', 'nosniff');
  return res.sendFile(file.absPath);
});
