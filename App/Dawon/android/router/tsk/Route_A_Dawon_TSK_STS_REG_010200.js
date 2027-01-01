// Route_A_Dawon_TSK_STS_REG_010200 — 완료·지연·미완료 사유 및 증빙 등록 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_TSK_STS_REG_010200 (완료·지연·미완료 사유 및 증빙 등록).md §3
// 주소 연결과 로그인·권한만 둡니다. 상태 등록은 쓸 수 있는 사람인지 먼저 확인한 뒤에만 파일을 받습니다.
import { readFiles, requireAuth, requirePgmAuth, Router } from '../../backend/kit.js';
import * as api from '../../restAPI/tsk/RestApi_A_Dawon_TSK_STS_REG_010200.js';

export const basePath = '/api/android/dawon/tsk/sts/reg/010200';
export const router = Router();
router.use(requireAuth, requirePgmAuth('A_Dawon_TSK_STS_REG_010200'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 업무 정보·참석자·이력 */
router.get('/', api.getTask);
/** 3.2 상태·사유·증빙 등록 (multipart) */
router.post('/', api.checkWriter, readFiles, api.saveStatus);
/** 3.3 내 참석 확인 */
router.put('/confirm', api.confirm);
/** 3.4 증빙 파일 (사진은 미리보기 가능) */
router.get('/file', api.getFile);
