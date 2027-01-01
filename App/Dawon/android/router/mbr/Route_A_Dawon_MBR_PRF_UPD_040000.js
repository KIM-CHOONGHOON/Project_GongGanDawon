// Route_A_Dawon_MBR_PRF_UPD_040000 — 회원 정보·사업자 정보 (안드로이드, 2027-01-02 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_PRF_UPD_040000 (회원 정보·사업자 정보).md §3
// 주소 연결과 로그인·권한만 둡니다. 입력 확인은 restAPI, 업무 처리는 service.
import { readFile, requireAuth, requirePgmAuth, Router } from '../../backend/kit.js';
import * as api from '../../restAPI/mbr/RestApi_A_Dawon_MBR_PRF_UPD_040000.js';

export const basePath = '/api/android/dawon/mbr/prf/upd/040000';
export const router = Router();
router.use(requireAuth, requirePgmAuth('A_Dawon_MBR_PRF_UPD_040000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 내 정보 */
router.get('/', api.getMyInfo);
/** 3.2 대화명·사업자 정보 저장 */
router.put('/', api.updateMyInfo);
/** 3.3 사업자등록증 올리기 (권한을 확인한 뒤에만 파일을 받음, 10MB) */
router.post('/file', readFile(10 * 1024 * 1024, 'MBR_E_0035'), api.uploadBizFile);
/** 3.4 내 사업자등록증 보기 */
router.get('/file', api.getBizFile);
